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
f.port.message({theme:{...palette,accent:'invalid'}});assert.equal(f.root.dataset.themeSource,'system');assert(!f.styles.has('--background'));assert(!f.indicator.hidden);
f.port.message({theme:palette});f.port.disconnected();assert.equal(f.timers.size,0);assert(!f.styles.has('--font'));assert.equal(f.root.dataset.themeSource,'system');dispose();
const hung=fixture('linux');await followSystemTheme(hung);[...hung.timers.values()][1]();assert.equal(hung.counts().disconnects,1);assert.equal(hung.timers.size,0);
const late=fixture('linux');let resolve;late.api.runtime.getPlatformInfo=()=>new Promise(r=>resolve=r);const p=followSystemTheme(late);late.events.pagehide();resolve({os:'linux'});await p;assert.equal(late.counts().connections,0);

const folder=mkdtempSync(join(tmpdir(),'transcript-packages-'));
try{
 execFileSync('python3',['-B','scripts/package.py','--output',folder]);
 execFileSync('python3',['-B','-c',`
import json,zipfile,sys,subprocess
from pathlib import Path
folder=Path(sys.argv[1]);base=json.loads(Path('manifest.json').read_text())
for browser in ['chromium','firefox']:
 p=next(folder.glob('*'+browser+'*.zip'));first=p.read_bytes()
 with zipfile.ZipFile(p) as z:
  assert z.testzip() is None
  m=json.loads(z.read('manifest.json'));names=z.namelist()
  assert 'api.js' in names and not any(n.startswith(('native/','tests/','.git')) for n in names)
  assert not m.get('host_permissions') and not m.get('content_scripts') and not m.get('optional_permissions')
  if browser=='firefox':
   assert 'service_worker' not in m['background']
   assert set(m['permissions'])==set(base['permissions'])-{'declarativeContent'}
   assert m['browser_specific_settings']['gecko']['strict_min_version']=='140.0'
  else: assert m==base
 subprocess.run([sys.executable,'-B','scripts/package.py','--browser',browser,'--output',str(folder)],check=True,capture_output=True)
 assert p.read_bytes()==first
preview=json.loads(subprocess.check_output([sys.executable,'-B','native/install.py','--browser','firefox','--dry-run']))
assert preview['manifest']['allowed_extensions']==['transcript-download@hmouaziz.github.io']
assert 'allowed_origins' not in preview['manifest']
assert '.mozilla/native-messaging-hosts/' in preview['destination']
`,folder]);
}finally{rmSync(folder,{recursive:true,force:true});}
console.log('PASS: platform routing, dynamic bridge theme/reset, timeout and lifecycle, reproducible browser manifests/packages, Firefox native registration dry run.');
