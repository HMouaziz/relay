// Optional Gecko layout regression; uses only synthetic content in a fresh profile.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const profile=await mkdtemp(join(tmpdir(),'transcript-layout-'));
const child=spawn('/usr/bin/firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','19322','about:blank'],{stdio:'ignore'});
const css=await readFile(new URL('../popup.css',import.meta.url),'utf8');
const popup=await readFile(new URL('../popup.html',import.meta.url),'utf8');
let ws;
try{
 for(let i=0;i<60;i++){try{ws=new WebSocket('ws://127.0.0.1:19322/session');await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});break;}catch{ws=null;await new Promise(r=>setTimeout(r,100));}}
 if(!ws)throw Error('Firefox did not start');
 let seq=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.type==='error'?p.reject(Error(JSON.stringify(m))):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 await send('session.new',{capabilities:{}});
 const context=(await send('browsingContext.create',{type:'tab'})).context;
 const evaluate=async expression=>{const r=await send('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(JSON.stringify(r));return JSON.parse(r.result.value);};
 for(const width of [320,420,480,720]){
  await send('browsingContext.setViewport',{context,viewport:{width,height:420}});
  for(const theme of ['system','omarchy']){
   const html=popup.replace('<html lang="en">',`<html lang="en" data-theme-source="${theme}">`).replace('<link rel="stylesheet" href="popup.css">',`<style>${css}\nhtml{scrollbar-gutter:stable;overflow-y:scroll;--font:monospace;--font-size:12px} main{min-height:150vh}</style>`).replace(/<script[^>]*>[\s\S]*?<\/script>/g,'').replace('<select id="language" disabled></select>','<select id="language"><option>English (United Kingdom) — automatic captions with a long label</option></select>');
   await send('browsingContext.navigate',{context,url:'data:text/html;charset=utf-8,'+encodeURIComponent(html),wait:'complete'});
   const metrics=await evaluate(`JSON.stringify({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,viewport:innerWidth,right:document.querySelector('main').getBoundingClientRect().right})`);
   assert(metrics.client<metrics.viewport,'Fixture must reserve a vertical scrollbar gutter');
   assert(metrics.scroll<=metrics.client,JSON.stringify({width,theme,...metrics}));
   assert(metrics.right<=metrics.client+.1,JSON.stringify(metrics));
   assert(Math.abs(metrics.right-metrics.client)<1,'Every theme must fill retained width: '+JSON.stringify({width,theme,...metrics}));
   assert(await evaluate(`JSON.stringify(document.querySelector('.byline').getBoundingClientRect().right<=document.querySelector('summary').getBoundingClientRect().left)`),'Footer labels must not overlap');
   console.log('PASS',JSON.stringify({width,theme,...metrics}));
  }
 }
 // Actual popup markup: initial loading and a long-title ready state share geometry.
 const fixture=popup.replace('<link rel="stylesheet" href="popup.css">','<style>'+css+'</style>').replace(/<script[^>]*>[\s\S]*?<\/script>/g,'');
 await send('browsingContext.setViewport',{context,viewport:{width:480,height:600}});
 await send('browsingContext.navigate',{context,url:'data:text/html;charset=utf-8,'+encodeURIComponent(fixture),wait:'complete'});
 const geometry=()=>evaluate(`JSON.stringify({height:document.querySelector('main').getBoundingClientRect().height,button:document.querySelector('#download').getBoundingClientRect().top,footer:document.querySelector('.about').getBoundingClientRect().top})`);
 const loading=await geometry();
 await evaluate(`(()=>{document.querySelector('#video-title').textContent='Long title '.repeat(40);document.querySelector('#progress').max=1;document.querySelector('#progress').value=1;document.querySelector('#status').textContent='Transcript ready';document.querySelector('#segments').textContent='500 segments';document.querySelector('main').dataset.loading='false';return JSON.stringify(true);})()`);
 assert.deepEqual(await geometry(),loading,'Metadata and ready transitions must preserve popup geometry');
 console.log('PASS: actual Firefox popup loading/long-title/ready geometry stays stable.');
}finally{ws?.close();child.kill();}
