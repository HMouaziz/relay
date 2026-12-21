const assert=require('node:assert/strict'),fs=require('node:fs'),{createRequire}=require('node:module');
const req=createRequire(require('node:path').resolve(__dirname,'../app/package.json'));
(async()=>{
 const transcript=await import('../app/transcript.ts'),policy=await import('../app/download-policy.ts');
 const calls=[],files=new Map();let platform='android',moduleAvailable=true,fail=false;
 const native={supported:true,async saveOnceAsync(name,mime,text,folder){calls.push({name,mime,text,folder});if(fail)throw Error('permission revoked');const key=(folder||'Downloads/Relay')+'/'+name;const existing=files.has(key);files.set(key,text);return {name,uri:key,existing};}};
 const code=req('typescript').transpileModule(fs.readFileSync(require('node:path').join(__dirname,'../app/storage.ts'),'utf8'),{compilerOptions:{module:req('typescript').ModuleKind.CommonJS}}).outputText;
 function load(){const e={};new Function('require','exports',code)(name=>({expo:{requireOptionalNativeModule:()=>moduleAvailable?native:null},'./download-policy':policy,'./transcript':transcript,'expo-file-system/legacy':{},'expo-sharing':{},'react-native':{Platform:{OS:platform}}})[name],e);return e;}
 const result={videoId:'M7lc1UVf-VE',title:'A transcript',language:'en',selectedIndex:0,captionTracks:[{index:0,language:'en',label:'English',automatic:false}],cues:[{text:'Hello 🌍',start:2,duration:3}]};
 let s=load();let first=await s.saveFile(result,'txt',false,null);assert(!first.existing);
 assert((await s.saveFile(result,'txt',false,null)).existing);assert.equal(files.size,1);
 s=load();assert((await s.saveFile(result,'txt',false,null)).existing,'No JS session cache is required');
 assert(!(await s.saveFile(result,'txt',true,null)).existing);assert.match(calls.at(-1).name,/ - timestamps\.txt$/);
 assert(!(await s.saveFile(result,'json',false,null)).existing);assert((await s.saveFile(result,'json',true,null)).existing,'JSON timing is mandatory, so optional timestamps do not create another file');
 assert(!(await s.saveFile(result,'txt',false,'content://folder')).existing);assert((await s.saveFile(result,'txt',false,'content://folder')).existing);
 files.delete(first.uri);assert(!(await s.saveFile(result,'txt',false,null)).existing,'Deleted exports can be saved again');
 assert.equal(calls[0].text,transcript.exportText(result,'txt',false));
 fail=true;await assert.rejects(s.saveFile(result,'csv',false,'content://folder'),/Check access/);fail=false;
 moduleAvailable=false;s=load();await assert.rejects(s.saveFile(result,'txt',false,null),/updated Relay APK/);
 console.log('PASS stable export names, timing variants, native receipt propagation, repeat/restart/deleted-file scenarios via simulated native store, custom destinations and failures. Real MediaStore/SAF duplication requires device acceptance.');
})();
