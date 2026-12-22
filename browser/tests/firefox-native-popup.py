# Optional real toolbar-popup test, isolated profile and synthetic caption data.
# Linux native shell timing is not Windows/macOS validation.
import socket,json,subprocess,tempfile,time,os,zipfile
from pathlib import Path
repo=Path(__file__).resolve().parents[2];p=Path(tempfile.mkdtemp(prefix='popup-native-'))
subprocess.run(['python3','-B',str(repo/'scripts/package.py'),'--browser','firefox','--output',str(p)],check=True,capture_output=True)
with zipfile.ZipFile(next(p.glob('*.zip'))) as z:d={n:z.read(n) for n in z.namelist()}
m=json.loads(d['manifest.json']);m['background']['scripts'].append('test-open.js');d['manifest.json']=json.dumps(m).encode();d['test-open.js']=b"setTimeout(async()=>{const [tab]=await browser.tabs.query({active:true,currentWindow:true});await browser.action.enable(tab.id);await browser.action.setPopup({tabId:tab.id,popup:'popup.html'});await browser.action.openPopup();},1500);"
# Force the non-Omarchy route in this isolated copy to exercise system fonts/palette.
d['theme.js']=d['theme.js'].replace(b"platform.os !== 'linux'",b"true")
js=d['popup.js'].decode();a=js.index('  async readMetadata(){');b=js.index('  cancel:',a)
js=js[:a]+"  async readMetadata(){return {id:'fixture0001',title:'This is a synthetic popup sizing fixture',tracks:[{language:'en',name:'English (auto-generated) (automatic)'}]};},\n  fetchTrack:async()=>{await new Promise(r=>setTimeout(r,350));return {id:'fixture0001',title:'Fixture',language:'en',segments:[{text:'Test',start:0,duration:1}]};},\n"+js[b:];d['popup.js']=js.encode()
with zipfile.ZipFile(p/'fixture.zip','w') as z:
 for n,v in d.items():z.writestr(n,v)
(p/'user.js').write_text('user_pref("marionette.port", 28317);\n')
proc=subprocess.Popen(['/usr/bin/firefox','--headless','--no-remote','--remote-allow-system-access','--profile',str(p),'--marionette','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
s=None
try:
 for _ in range(100):
  try:s=socket.create_connection(('127.0.0.1',28317),timeout=1);break
  except OSError:time.sleep(.1)
 if s is None:raise RuntimeError('No Marionette')
 s.settimeout(20)
 def recv():
  b=b''
  while not b.endswith(b':'):b+=s.recv(1)
  n=int(b[:-1]);b=b''
  while len(b)<n:b+=s.recv(n-len(b))
  return json.loads(b)
 print('handshake',recv());seq=0
 def call(cmd,params={}):
  global seq
  seq+=1;b=json.dumps([0,seq,cmd,params]).encode();s.sendall(str(len(b)).encode()+b':'+b);r=recv()
  if r[2]:raise RuntimeError(str(r))
  return r[3]
 call('WebDriver:NewSession',{'capabilities':{'alwaysMatch':{'acceptInsecureCerts':True}}})
 call('Marionette:SetContext',{'value':'chrome'})
 script='''const done=arguments[arguments.length-1];(async()=>{const {AddonManager}=ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");const f=Cc["@mozilla.org/file/local;1"].createInstance(Ci.nsIFile);f.initWithPath(arguments[0]);await AddonManager.installTemporaryAddon(f);const w=Services.wm.getMostRecentWindow("navigator:browser");w.gBrowser.selectedBrowser.fullZoom=1.1;const samples=[];const start=Date.now();const timer=w.setInterval(()=>{for(const panel of w.document.querySelectorAll("panel")){if(panel.state==="open"||panel.state==="showing"){const r=panel.getBoundingClientRect();samples.push({t:Date.now()-start,id:panel.id,state:panel.state,w:r.width,h:r.height});}}},10);w.setTimeout(()=>{w.clearInterval(timer);done(samples);},4500);})().catch(e=>done({error:String(e)}));'''
 result=call('WebDriver:ExecuteAsyncScript',{'script':script,'args':[str(p/'fixture.zip')],'scriptTimeout':10000,'newSandbox':False})
 (p/'samples.json').write_text(json.dumps(result,indent=2));samples=result.get('value',[]);unique=[]
 for sample in samples:
  key=(sample['w'],sample['h'],sample['state'])
  if not unique or key!=unique[-1][1]:unique.append((sample['t'],key))
 opened=[sample for sample in samples if sample['state']=='open']
 assert opened, 'Native popup did not open'
 assert len({(sample['w'],sample['h']) for sample in opened})==1, unique
 print('PASS: native Firefox toolbar popup size stayed stable across synthetic caption completion.',unique);print('EVIDENCE',p)
finally:
 if s:s.close()
 proc.terminate()
