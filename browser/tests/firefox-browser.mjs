// Optional real Firefox smoke test. Test-only host grant replaces a toolbar click.
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawn,execFileSync} from 'node:child_process';
import {mkdtemp,writeFile,readFile} from 'node:fs/promises';
const root=fileURLToPath(new URL('../..',import.meta.url));
const profile=await mkdtemp(join(tmpdir(),'transcript-firefox-'));
execFileSync('python3',['-B',join(root,'scripts/package.py'),'--browser','firefox','--output',profile]);
execFileSync('python3',['-B','-c',`
import sys,zipfile,json
from pathlib import Path
p=next(Path(sys.argv[1]).glob('*.zip'))
with zipfile.ZipFile(p) as z: d={n:z.read(n) for n in z.namelist()}
m=json.loads(d['manifest.json']);m['host_permissions']=['https://www.youtube.com/*'];m['background']['scripts'].append('test-open.js');d['manifest.json']=json.dumps(m).encode()
d['test-open.js']=b"setTimeout(()=>browser.tabs.create({url:browser.runtime.getURL('popup.html')}),500);"
with zipfile.ZipFile(Path(sys.argv[1])/'fixture.zip','w') as z:
 for n,v in d.items(): z.writestr(n,v)
`,profile]);
await writeFile(profile+'/user.js',`user_pref("browser.download.folderList",2);
user_pref("browser.download.dir",${JSON.stringify(profile)});
user_pref("browser.download.useDownloadDir",true);`);
const process=spawn('/usr/bin/firefox',['--headless','--remote-allow-system-access','--no-remote','--profile',profile,'--remote-debugging-port','19321','about:blank'],{stdio:['ignore','ignore','pipe']});
let ws;let log='';process.stderr.on('data',d=>{log+=d;});
try{
 for(let i=0;i<60;i++){try{ws=new WebSocket('ws://127.0.0.1:19321/session');await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});break;}catch{ws=null;await new Promise(r=>setTimeout(r,200));}}
 if(!ws)throw Error(log.slice(-1000));
 let onEvent=()=>{};let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.type==='error'?p.reject(Error(JSON.stringify(m))):p.resolve(m.result);}else onEvent(m);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const session=await send('session.new',{capabilities:{}});console.log('Firefox',session.capabilities.browserVersion);

 await send('session.subscribe',{events:['network.beforeRequestSent']});
 await send('network.addIntercept',{phases:['beforeRequestSent'],urlPatterns:[{type:'pattern',hostname:'www.youtube.com'}]});
 const player={videoDetails:{videoId:'fixture0001',title:'Firefox integration fixture'},playabilityStatus:{status:'OK'},captions:{playerCaptionsTracklistRenderer:{captionTracks:[{baseUrl:'https://www.youtube.com/api/timedtext?v=fixture0001',languageCode:'en',name:{simpleText:'English'}}]}}};
 const html='<div id="movie_player"></div><script>document.getElementById("movie_player").getPlayerResponse=()=>('+JSON.stringify(player)+');<\/script>';
 onEvent=m=>{if(m.method==='network.beforeRequestSent'&&m.params.isBlocked){const caption=m.params.request.url.includes('/api/timedtext');void send('network.provideResponse',{request:m.params.request.request,statusCode:200,headers:[{name:'content-type',value:{type:'string',value:caption?'application/json':'text/html'}}],body:{type:'string',value:caption?JSON.stringify({events:[{tStartMs:0,dDurationMs:1000,segs:[{utf8:'Firefox caption fixture.'}]}]}):html}}).catch(e=>console.error(e.message));}};
 console.log('install',JSON.stringify(await send('webExtension.install',{extensionData:{type:'path',path:join(profile,'fixture.zip')}})));
 await new Promise(r=>setTimeout(r,1000));
 const context=(await send('browsingContext.getTree',{})).contexts.find(c=>c.url.startsWith('moz-extension://')).context;
 const evaluate=async expression=>{const r=await send('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(JSON.stringify(r));return r.result.value;};
 await new Promise(r=>setTimeout(r,500));
 console.log('popup',await evaluate(`JSON.stringify({text:document.body.innerText,source:document.documentElement.dataset.themeSource,width:document.body.getBoundingClientRect().width})`));
 console.log('toolbar',await evaluate(`(async()=>{const tabs=await browser.tabs.query({});return JSON.stringify(await Promise.all(tabs.map(async t=>({url:t.url,enabled:await browser.action.isEnabled({tabId:t.id})}))));})()`));

 await evaluate(`browser.tabs.create({url:'https://www.youtube.com/watch?v=fixture0001',active:true}).then(t=>t.id)`);
 await new Promise(r=>setTimeout(r,700));
 await evaluate('location.reload();true');await new Promise(r=>setTimeout(r,1500));
 const status=await evaluate(`document.querySelector('#status').textContent`);
 if(!status.includes('Transcript ready'))throw Error('Firefox extraction failed: '+status);
 if(await evaluate(`document.querySelector('#progress').position`)!==1)throw Error('Completed progress must stay full');
 if(await evaluate(`getComputedStyle(document.querySelector('#progress'),'::-moz-progress-bar').backgroundColor`)!=='rgb(166, 206, 110)')throw Error('Completed progress must use the logo green');
 console.log('PASS: Firefox MAIN metadata injection, ISOLATED caption fetch, message/result routing and popup ready state with network-intercepted fixture. Test-only host grant replaces user activeTab click.');

 await evaluate(`browser.tabs.getCurrent().then(t=>browser.tabs.update(t.id,{active:true})).then(()=>true)`);
 await evaluate(`window.originalWrite=navigator.clipboard.writeText.bind(navigator.clipboard);navigator.clipboard.writeText=async text=>{await window.originalWrite(text);window.copiedText=text;};true`);
 const {formatTranscript:formatCopied}=await import('../format.js');
 for(const format of ['txt','json','srt','vtt']){
   await evaluate(`document.querySelector('#format').value=${JSON.stringify(format)};document.querySelector('#format').dispatchEvent(new Event('change'));true`);
   await send('script.evaluate',{target:{context},awaitPromise:false,userActivation:true,expression:`document.querySelector('#copy').click();true`});
   await new Promise(r=>setTimeout(r,200));
   if(await evaluate(`document.querySelector('#status').textContent`)!=='Copied to clipboard')throw Error('Clipboard write failed for '+format+': '+await evaluate(`document.querySelector('#status').textContent`));
   if(await evaluate('window.copiedText')!==formatCopied([{text:'Firefox caption fixture.',start:0,duration:1}],format))throw Error('Copied format differs: '+format);
 }
 console.log('PASS: four real Firefox clipboard writes with user activation, with selected-format bytes and no clipboard permissions.');
 const {formatTranscript,filename}=await import('../format.js');
 const data={title:'Firefox download fixture',id:'fixture0001',language:'en',segments:[{text:'Hello 🌍 — مرحبا & <tag>',start:.125,duration:1.75}]};
 for(const format of ['txt','json','srt','vtt']){
   await evaluate(`browser.tabs.create({url:browser.runtime.getURL('popup.html'),active:false}).then(t=>t.id)`);
   await new Promise(r=>setTimeout(r,250));
   const sender=(await send('browsingContext.getTree',{})).contexts.find(c=>c.context!==context&&c.url.startsWith('moz-extension://'));
   if(!sender)throw Error('Missing download sender');
   await send('script.evaluate',{target:{context:sender.context},awaitPromise:false,expression:`void(async()=>{const tab=await browser.tabs.getCurrent();const {saveTranscript}=await import('./download.js');try{await saveTranscript(${JSON.stringify(data)},${JSON.stringify(format)});}catch(error){document.body.textContent='SAVE ERROR: '+error.message;return;}await browser.tabs.remove(tab.id);})()`});
   const expectedName=filename(data.title,data.id,data.language,format);
   let entry;
   for(let attempt=0;attempt<50;attempt++){
     await new Promise(r=>setTimeout(r,100));
     const items=JSON.parse(await evaluate(`browser.downloads.search({}).then(items=>JSON.stringify(items.map(({filename,state,error})=>({filename,state,error}))))`));
     entry=items.find(i=>i.filename.endsWith(expectedName));
     if(entry?.state==='interrupted')throw Error('Download interrupted: '+entry.error);
     if(entry?.state==='complete')break;
   }
   if(entry?.state!=='complete'){const debug=await send('script.evaluate',{target:{context:sender.context},awaitPromise:true,expression:'document.body.innerText'}).catch(e=>({error:e.message}));throw Error('Download did not complete: '+format+' '+JSON.stringify(debug));}
   if(await readFile(entry.filename,'utf8')!==formatTranscript(data.segments,format))throw Error('Downloaded bytes differ: '+format);
 }
 console.log('PASS: all four real Firefox downloads completed with matching Unicode bytes after their creating extension pages closed. Production defaults respected the isolated browser’s configured download folder.');
 // Exercise the real Firefox theme API without changing the user's profile.
 await evaluate(`(async()=>{window.dispatchEvent(new Event('pagehide'));const {followBrowserTheme}=await import('./theme.js');window.stopTestTheme=followBrowserTheme({api:browser,root:document.documentElement,events:window});await browser.theme.update({colors:{popup:'#123456',popup_text:'#eeeeee'}});return true;})()`);
 await new Promise(r=>setTimeout(r,200));
 const themeResult=JSON.parse(await evaluate(`JSON.stringify({source:document.documentElement.dataset.themeSource,background:getComputedStyle(document.documentElement).backgroundColor,scheme:getComputedStyle(document.documentElement).colorScheme,appearance:getComputedStyle(document.querySelector('button')).appearance})`));
 if(themeResult.source!=='browser'||themeResult.background!=='rgb(18, 52, 86)'||themeResult.scheme!=='dark'||themeResult.appearance!=='auto')throw Error('Theme integration failed: '+JSON.stringify(themeResult));
 await evaluate(`browser.theme.reset().then(()=>true)`);
 await new Promise(r=>setTimeout(r,200));
 if(await evaluate(`document.documentElement.dataset.themeSource`)!=='system')throw Error('Theme removal did not restore system appearance');
 await evaluate('window.stopTestTheme();true');
 console.log('PASS: real Firefox theme permission/API, live palette application and reset, native control appearance in isolated Linux profile.');
 await writeFile(join(profile,'browser.log'),log);
}finally{ws?.close();process.kill();}
