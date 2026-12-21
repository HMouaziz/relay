// Exercise the installed WebView dispatcher, not just Relay's URL predicate.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createRequire}=require('node:module');
const req=createRequire(require('node:path').resolve(__dirname,'../app/package.json'));
(async()=>{
 const {allowedNavigation}=await import('../app/navigation-policy.ts');
 const {dismissalCoordinator}=await import('../app/modal-dismissal.ts');
 const source=fs.readFileSync(req.resolve('react-native-webview/src/WebViewShared.tsx'),'utf8').split('const defaultRenderLoading')[0]+'\nexport {createOnShouldStartLoadWithRequest};';
 const js=req('typescript').transpileModule(source,{compilerOptions:{module:req('typescript').ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 let external=0;const exports={};
 new Function('require','exports',js)(name=>name==='react-native'?{Linking:{canOpenURL:async()=>{external++;return true;},openURL:async()=>{external++;}}}:name==='react'?{}:name==='./WebView.styles'?{}:req(name),exports);
 const decisions=[];
 const handler=exports.createOnShouldStartLoadWithRequest(value=>decisions.push(value),['*'],event=>allowedNavigation(event.url));
 const accepted=['https://www.youtube.com/watch?v=M7lc1UVf-VE','https://m.youtube.com/watch?v=M7lc1UVf-VE','https://consent.youtube.com/m'];
 const rejected=['http://m.youtube.com/','youtube://watch?v=M7lc1UVf-VE','intent://watch/','https://example.com/','https://youtube.com.evil.test/','https://youtube.com@evil.test/','https://www.youtube.com:8443/','about:blank','javascript:void(0)','not a URL'];
 for(const url of accepted)handler({nativeEvent:{url,lockIdentifier:1}});
 for(const url of rejected)handler({nativeEvent:{url,lockIdentifier:1}});
 await Promise.resolve();
 assert.deepEqual(decisions,[...accepted.map(()=>true),...rejected.map(()=>false)]);assert.equal(external,0);
 const dismissal=dismissalCoordinator(),events=[];
 assert(dismissal.begin(()=>events.push('share')));assert(!dismissal.begin(()=>events.push('duplicate')));
 assert.deepEqual(events,[],'Native share must not start before dismissal');
 dismissal.finish();dismissal.finish();assert.deepEqual(events,['share']);
 assert(dismissal.begin(()=>events.push('next')));dismissal.finish();assert.deepEqual(events,['share','next']);
 console.log('PASS installed WebView navigation rejects external URLs without launching Linking; modal actions wait for dismissal and run once. Native iPhone acceptance remains required.');
})();
