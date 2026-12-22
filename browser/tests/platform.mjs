import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {followSystemTheme,applyTheme,resetTheme} from '../theme.js';
function fixture(os){
 const styles=new Map();const root={style:{setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k)},dataset:{}};
 const indicator={hidden:false,textContent:''};const events={addEventListener:(name,fn)=>events[name]=fn};
 const timers=new Map();let counter=0,connections=0,messages=0,disconnects=0;
 const clock={setTimeout:f=>{timers.set(++counter,f);return counter;},clearTimeout:id=>timers.delete(id),setInterval:f=>{timers.set(++counter,f);return counter;},clearInterval:id=>timers.delete(id)};
 const port={onMessage:{addListener:f=>port.message=f},onDisconnect:{addListener:f=>port.disconnected=f},postMessage:()=>messages++,disconnect:()=>{disconnects++;port.disconnected?.();}};
 const api={runtime:{getPlatformInfo:async()=>({os}),connectNative:()=>{connections++;return port;}}};
 return {root,styles,indicator,events,clock,api,port,timers,counts:()=>({connections,messages,disconnects})};
}
for(const os of ['win','mac','android','openbsd']){
 const f=fixture(os);const dispose=await followSystemTheme(f);assert.equal(f.counts().connections,0);assert(f.indicator.hidden);assert.equal(f.root.dataset.themeSource,'system');dispose();assert.equal(f.timers.size,0);
}
const palette={background:'#101010',foreground:'#eeeeee',accent:'#aa0000',selection:'#222222',font:'Example Mono',fontSize:14,mode:'dark',name:'fixture'};
const f=fixture('linux');const dispose=await followSystemTheme(f);assert.equal(f.counts().connections,1);assert.equal(f.counts().messages,1);
f.port.message({theme:palette});assert.equal(f.root.dataset.themeSource,'omarchy');assert(f.indicator.hidden);
f.port.message({theme:{...palette,background:'#ffffff',foreground:'#111111',mode:'light'}});assert.equal(f.root.style.colorScheme,'light');assert.equal(f.styles.get('--background'),'#ffffff');
f.port.message({theme:{...palette,accent:'invalid'}});assert.equal(f.root.dataset.themeSource,'system');assert(!f.styles.has('--background'));assert(f.indicator.hidden);
f.port.message({theme:palette});f.port.disconnected();assert.equal(f.timers.size,0);assert(!f.styles.has('--font'));assert.equal(f.root.dataset.themeSource,'system');dispose();
const hung=fixture('linux');await followSystemTheme(hung);[...hung.timers.values()][1]();assert.equal(hung.counts().disconnects,1);assert.equal(hung.timers.size,0);
const late=fixture('linux');let resolve;late.api.runtime.getPlatformInfo=()=>new Promise(r=>resolve=r);const p=followSystemTheme(late);late.events.pagehide();resolve({os:'linux'});await p;assert.equal(late.counts().connections,0);

const folder=mkdtempSync(join(tmpdir(),'transcript-packages-'));
try{
 execFileSync('python3',['-B','scripts/package.py','--output',folder]);
 execFileSync('python3',['-B','-c',`
import json,zipfile,sys,subprocess
from pathlib import Path
folder=Path(sys.argv[1]);base=json.loads(Path('browser/manifest.json').read_text())
for browser in ['chromium','firefox']:
 p=next(folder.glob('*'+browser+'*.zip'));first=p.read_bytes()
 with zipfile.ZipFile(p) as z:
  assert z.testzip() is None
  m=json.loads(z.read('manifest.json'));names=z.namelist()
  assert 'api.js' in names and not any(n.startswith(('native/','tests/','.git')) for n in names)
  assert not m.get('host_permissions') and not m.get('content_scripts') and not m.get('optional_permissions')
  if browser=='firefox':
   assert 'service_worker' not in m['background']
   assert set(m['permissions'])==(set(base['permissions'])-{'declarativeContent'})|{'theme'}
   assert m['browser_specific_settings']['gecko']['strict_min_version']=='140.0'
  else: assert m==base
 subprocess.run([sys.executable,'-B','scripts/package.py','--browser',browser,'--output',str(folder)],check=True,capture_output=True)
 assert p.read_bytes()==first
preview=json.loads(subprocess.check_output([sys.executable,'-B','browser/native/install.py','--browser','firefox','--dry-run']))
assert preview['manifest']['allowed_extensions']==['transcript-download@hmouaziz.github.io']
assert 'allowed_origins' not in preview['manifest']
assert '.mozilla/native-messaging-hosts/' in preview['destination']
`,folder]);
}finally{rmSync(folder,{recursive:true,force:true});}
console.log('PASS: platform routing, dynamic bridge theme/reset, timeout and lifecycle, reproducible browser manifests/packages, Firefox native registration dry run.');

const {preferredTrack}=await import('../languages.js');
const tracks=[{language:'ar',kind:'asr'},{language:'en',kind:'asr'},{language:'fr',kind:''},{language:'en',kind:''}];
assert.equal(preferredTrack(tracks,['en-GB','fr']),3);
assert.equal(preferredTrack(tracks,['ar','en']),0);
assert.equal(preferredTrack(tracks,['fr-CA']),2);
assert.equal(preferredTrack(tracks,['de']),2);
assert.equal(preferredTrack([{language:'en-GB',kind:'asr'},{language:'en-US',kind:''}],['en-GB']),0);
const {downloadPayload}=await import('../download.js');
const {formatTranscript}=await import('../format.js');
const data={title:'A sample',id:'fixture0001',language:'en',segments:[{text:'Hello 🌍 — مرحبا & <tag>',start:.125,duration:1.75}]};
for(const format of ['txt','json','srt','vtt']){
 const options=downloadPayload(data,format);
 assert(!Object.hasOwn(options,'saveAs'));
 assert.equal(options.text,formatTranscript(data.segments,format));
}
assert.doesNotThrow(()=>downloadPayload({...data,segments:[{text:'unpaired \ud800',start:0,duration:1}]},'txt'));
console.log('PASS: preferred browser languages, manual-track tie break, Unicode export payloads for persistent save tabs.');

const {downloadBlob,registerDownloadJobs}=await import('../download-jobs.js');
for(const state of ['complete','interrupted']){
 let listener,revoked=false,removed=false,resolveSearch;
 const mock={downloads:{onChanged:{addListener:f=>listener=f,removeListener:()=>removed=true},download:async options=>{assert(!Object.hasOwn(options,'saveAs'));return 7;},search:()=>new Promise(r=>resolveSearch=r)}};
 const promise=downloadBlob({text:'Hello',mime:'text/plain',filename:'test.txt',saveAs:true},mock,{createObjectURL:()=> 'blob:fixture',revokeObjectURL:()=>revoked=true});
 await new Promise(r=>setTimeout(r,0));assert(!revoked);
 resolveSearch([{id:7,state:'in_progress'}]);await new Promise(r=>setTimeout(r,0));assert(!revoked);
 listener({id:9,state:{current:'complete'}});assert(!revoked);
 listener({id:7,state:{current:state},error:state==='interrupted'?{current:'USER_CANCELED'}:undefined});
 if(state==='complete')assert.equal(await promise,7);else await assert.rejects(promise,/USER_CANCELED/);
 assert(revoked);assert(removed);
}
let handler,created;
const api={runtime:{id:'own',getURL:p=>'moz-extension://own/'+p,onMessage:{addListener:f=>handler=f}},tabs:{create:async options=>{created=options;}}};
registerDownloadJobs(api);
const payload={text:'Hello',mime:'text/plain',filename:'test.txt',saveAs:true};
let reply;
handler({type:'start-transcript-download',payload},{id:'foreign',url:api.runtime.getURL('popup.html')},r=>reply=r);assert.equal(created,undefined);
handler({type:'start-transcript-download',payload:{...payload,filename:'../bad'}},{id:'own',url:api.runtime.getURL('popup.html')},r=>reply=r);assert(reply.error);assert.equal(created,undefined);
handler({type:'start-transcript-download',payload},{id:'own',url:api.runtime.getURL('popup.html')},r=>reply=r);
await new Promise(r=>setTimeout(r,0));assert(reply.started);assert(created.active);
const token=created.url.split('#')[1];
handler({type:'take-transcript-download',token},{id:'own',url:created.url},r=>reply=r);assert.equal(reply.text,'Hello');
handler({type:'take-transcript-download',token},{id:'own',url:created.url},r=>reply=r);assert(reply.error);
console.log('PASS: Blob survives until terminal download state; cancellation cleanup and one-time sender-bound save handoff.');

const {applyBrowserTheme,followBrowserTheme}=await import('../theme.js');
const themed=fixture('mac');
const browserPalette={colors:{popup:'#123',popup_text:'rgb(240, 241, 242)',popup_highlight:[20,80,130],popup_highlight_text:'#ffffff'}};
assert(applyBrowserTheme(browserPalette,themed.root));
assert.equal(themed.styles.get('--background'),'rgb(17, 34, 51)');
assert.equal(themed.root.style.colorScheme,'dark');
assert.equal(themed.root.dataset.themeSource,'browser');
assert(applyBrowserTheme({colors:{popup:'#fff',popup_text:'#111'}},themed.root));
assert.equal(themed.root.style.colorScheme,'light');
assert(!themed.styles.has('--selection'));
for(const palette of [{},{colors:{popup:'#123'}},{colors:{popup:'var(--untrusted)',popup_text:'#fff'}},{colors:{popup:[999,0,0],popup_text:'#fff'}}]){
 assert(!applyBrowserTheme(palette,themed.root));assert.equal(themed.root.dataset.themeSource,'system');assert(!themed.styles.has('--background'));
}
let listener,removed=false,mediaListener,mediaRemoved=false;
const requests=[];
themed.api.windows={getCurrent:async()=>({id:7})};
themed.api.theme={getCurrent:id=>{assert.equal(id,7);return new Promise((resolve,reject)=>requests.push({resolve,reject}));},onUpdated:{addListener:f=>listener=f,removeListener:f=>{assert.equal(f,listener);removed=true;}}};
themed.events.matchMedia=()=>({addEventListener:(_,f)=>mediaListener=f,removeEventListener:(_,f)=>{assert.equal(f,mediaListener);mediaRemoved=true;}});
const stopTheme=followBrowserTheme(themed);
await new Promise(r=>setTimeout(r,0));assert.equal(requests.length,1);
listener({windowId:8});assert.equal(requests.length,1);
listener({windowId:7});assert.equal(requests.length,2);
requests[1].resolve(browserPalette);await new Promise(r=>setTimeout(r,0));
requests[0].resolve({});await new Promise(r=>setTimeout(r,0));assert.equal(themed.root.dataset.themeSource,'browser');
listener({});requests[2].resolve({});await new Promise(r=>setTimeout(r,0));assert.equal(themed.root.dataset.themeSource,'system');
mediaListener();requests[3].reject(Error('unavailable'));await new Promise(r=>setTimeout(r,0));assert.equal(themed.root.dataset.themeSource,'system');
listener({});stopTheme();requests[4].resolve(browserPalette);await new Promise(r=>setTimeout(r,0));assert.equal(themed.root.dataset.themeSource,'system');assert(removed && mediaRemoved);
console.log('PASS: browser palette validation, live changes, per-window routing, stale responses, removal, failure and cleanup.');

// Generic Linux retains Firefox browser colours when the optional Omarchy host is absent.
const linuxBrowser=fixture('linux');let browserListener;
linuxBrowser.api.windows={getCurrent:async()=>({id:1})};
linuxBrowser.api.theme={getCurrent:async()=>({colors:{popup:'#202020',popup_text:'#eeeeee'}}),onUpdated:{addListener:f=>browserListener=f,removeListener:()=>{browserListener=undefined;}}};
const disposeLinux=await followSystemTheme(linuxBrowser);
linuxBrowser.port.disconnected();await new Promise(r=>setTimeout(r,0));
assert.equal(linuxBrowser.root.dataset.themeSource,'browser');assert(linuxBrowser.indicator.hidden);assert(browserListener);
disposeLinux();assert.equal(browserListener,undefined);
console.log('PASS: generic Linux uses the Firefox browser palette silently without the Omarchy helper.');
