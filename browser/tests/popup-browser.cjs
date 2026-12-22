// Renderer/clipboard fixture in Chromium; caption APIs are mocked, clipboard writes are real.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=createServer(async(req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep))throw Error();const body=await readFile(file);res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.png')?'image/png':'text/html');res.end(body);}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:480,height:600},colorScheme:'dark'});
 const page=await context.newPage();
 const data={id:'fixture0001',title:'A research interview with a clear, readable title',language:'en',segments:[{text:'Hello 🌍 — مرحبا & <tag>',start:.125,duration:1.75}]};
 await page.addInitScript(data=>{window.fixture=data;window.fetches=0;window.browser={runtime:{id:'fixture',getPlatformInfo:async()=>({os:'win'}),onMessage:{addListener(){}},sendMessage:async()=>({})},tabs:{query:async()=>[{id:1}],get:async()=>({url:'https://www.youtube.com/watch?v=fixture0001'})},scripting:{executeScript:async({args})=>{if(args.length){window.fetches++;if(window.holdFetch)return new Promise(resolve=>window.releaseFetch=()=>resolve([{result:window.fixture}]));return [{result:window.fixture}];}return [{result:{id:window.fixture.id,title:window.fixture.title,tracks:[{name:'English',language:'en'}]}}];}}};},data);
 const url=`http://127.0.0.1:${server.address().port}/popup.html`;
 await page.goto(url);await page.getByText('Transcript ready',{exact:true}).waitFor();
 assert(await page.locator('#progress').isVisible());
 assert.equal(await page.locator('#progress').evaluate(el=>el.position),1);
 const {formatTranscript}=await import('../format.js');
 await page.evaluate(()=>{window.clipboardWrite=navigator.clipboard.writeText.bind(navigator.clipboard);navigator.clipboard.writeText=async text=>{await window.clipboardWrite(text);window.copied=text;};});
 for(const format of ['txt','json','srt','vtt']){await page.selectOption('#format',format);await page.click('#copy');await page.getByText('Copied to clipboard',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.copied),formatTranscript(data.segments,format));assert.equal(await page.locator('#progress').evaluate(el=>el.position),1);}
 assert.equal(await page.evaluate(()=>window.fetches),1,'Changing export format must reuse captions');
 for(const appearance of ['dark','light','omarchy']){
  if(appearance==='omarchy')await page.evaluate(async()=>{const {applyTheme}=await import('./theme.js');applyTheme({background:'#111111',foreground:'#eeeeee',accent:'#a6ce6e',selection:'#334422',font:'monospace',fontSize:14,mode:'dark'});});
  else await page.emulateMedia({colorScheme:appearance});
  await page.selectOption('#format','txt');
  assert.equal(await page.locator('#progress').evaluate(el=>getComputedStyle(el).getPropertyValue('--logo-color').trim()),'#a6ce6e');
  const titleGeometry=await page.evaluate(()=>{const title=document.querySelector('#video-title').getBoundingClientRect(),header=document.querySelector('header').getBoundingClientRect(),language=document.querySelector('label[for=language]').getBoundingClientRect();return {centre:title.y+title.height/2,expected:(header.bottom+language.top)/2,gap:title.top-header.bottom,height:title.height};});
  assert(Math.abs(titleGeometry.centre-titleGeometry.expected)<1,'Title must be centred between divider and label');
  assert(titleGeometry.gap<titleGeometry.height,'Title padding must stay smaller than a single title line');
  assert(await page.evaluate(()=>{const s=document.querySelector('#status').getBoundingClientRect(),p=document.querySelector('#progress').getBoundingClientRect();return p.top-s.bottom<=parseFloat(getComputedStyle(document.documentElement).fontSize)*.4;}),'Progress must sit close beneath status');
  const g=await page.evaluate(()=>{const rect=id=>{const r=document.querySelector(id).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,right:r.right};};return {copy:rect('#copy'),download:rect('#download'),status:rect('#status'),segments:rect('#segments'),header:rect('header'),footer:rect('.about'),main:rect('main'),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};});
  assert.equal(g.copy.y,g.download.y);assert(Math.abs(g.copy.width-g.download.width)<1);assert(g.segments.x>g.status.x);assert.equal(g.header.x,g.footer.x);assert.equal(g.header.width,g.footer.width);assert(!g.overflow);
  const previousTitle=await page.locator('#video-title').textContent();await page.locator('#video-title').evaluate(el=>el.textContent='Long title '.repeat(40));
  assert(await page.evaluate(()=>{const t=document.querySelector('#video-title').getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect(),d=document.querySelector('#language').getBoundingClientRect(),l=document.querySelector('label[for=language]').getBoundingClientRect();return Math.abs(t.y+t.height/2-(h.bottom+l.top)/2)<1&&t.bottom<l.top;}),'Long title must stay centred without overlapping the label');
  await page.locator('#video-title').evaluate((el,title)=>el.textContent=title,previousTitle);
  await page.locator('main').screenshot({path:`/tmp/relay-browser-${appearance}.png`});
  await page.locator('summary').click();assert(await page.getByText('Bring context to your AI chats, notes and research.').isVisible());await page.locator('summary').click();
 }
 await page.evaluate(()=>{window.holdFetch=true;});await page.selectOption('#language','0');assert.equal(await page.locator('#progress').getAttribute('value'),null);await page.waitForTimeout(550);assert(await page.locator('#progress').isVisible());await page.evaluate(()=>{window.holdFetch=false;window.releaseFetch();});await page.getByText('Transcript ready',{exact:true}).waitFor();assert.equal(await page.locator('#progress').evaluate(el=>el.position),1);
 await page.click('#download');await page.getByText('Save opened in a separate tab.',{exact:true}).waitFor();assert.equal(await page.locator('#progress').evaluate(el=>el.position),1);
 await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked');};});await page.click('#copy');await page.getByText(/Clipboard access was blocked/).waitFor();assert(await page.locator('#copy').isEnabled());assert(await page.locator('#download').isEnabled());
 await page.evaluate(()=>{window.fixture={code:'NO_CAPTIONS',error:'No captions',retryable:false};});await page.selectOption('#language','0');await page.getByText(/No transcript available/).waitFor();assert.equal(await page.locator('#progress').getAttribute('value'),null);assert.equal(await page.locator('#progress').getAttribute('hidden'),'');
 console.log('PASS Chromium user-click clipboard writes for four formats, cached reuse, themed alignment, expandable footer and clipboard failure recovery. Caption requests mocked; native popup sizing tested separately in Firefox.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})();
