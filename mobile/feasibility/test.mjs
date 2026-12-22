import assert from 'node:assert/strict';
import {youtubeLink,initialPlayer,captionAddress,boundedText} from './core.mjs';
import {formatTranscript,filename} from '../../browser/format.js';
const id='M7lc1UVf-VE';
for(const url of [`https://youtu.be/${id}?si=tracking`,`https://www.youtube.com/watch?v=${id}&list=ignored`,`https://m.youtube.com/shorts/${id}`,`https://youtube.com/live/${id}`])assert.deepEqual(youtubeLink(url),{id,url:`https://www.youtube.com/watch?v=${id}`});
for(const url of [`http://youtube.com/watch?v=${id}`,`https://youtube.com.evil.test/watch?v=${id}`,`https://youtube.com@evil.test/watch?v=${id}`,`https://www.youtube.com:8443/watch?v=${id}`,'https://youtube.com/playlist?list=example','javascript:alert(1)','not a link'])assert.throws(()=>youtubeLink(url));
const player={videoDetails:{videoId:id,title:'A } brace and "quote"'},playabilityStatus:{status:'OK'}};
assert.deepEqual(initialPlayer('<script>var ytInitialPlayerResponse = '+JSON.stringify(player)+';</script>'),player);
assert.deepEqual(initialPlayer('window["ytInitialPlayerResponse"] = '+JSON.stringify(player)),player);
assert.equal(initialPlayer('ytInitialPlayerResponse = {broken}'),null);
assert.equal(initialPlayer('consent or challenge page'),null);
assert.throws(()=>captionAddress('https://example.com/api/timedtext'));
assert.throws(()=>captionAddress('https://youtube.com@evil.test/api/timedtext'));
assert.equal(new URL(captionAddress('https://www.youtube.com/api/timedtext?v='+id)).searchParams.get('fmt'),'json3');
await assert.rejects(boundedText(new Response('too big'),3),/size limit/);
assert.equal(await boundedText(new Response('Hello 🌍')), 'Hello 🌍');
const cues=[{text:'Hello 🌍 — مرحبا',start:1.25,duration:2}];
for(const format of ['txt','json','srt','vtt']){
 const text=formatTranscript(cues,format);assert(text.includes(cues[0].text));assert(filename('Mobile / fixture',id,'en',format).endsWith('.'+format));
}
console.log('PASS: supported mobile links, unsafe-link rejection, bounded data parsing, endpoint validation and shared four-format exports. No mobile-device or network claim.');

const {runInNewContext}=await import('node:vm');
const {probeScript}=await import('../app/probe-script.ts');
async function inPage({selectedIndex=-1,preferredLanguage='en',captionTracks,primaryStatus=200,alternateStatus=200,alternatePlayability='OK',alternateVideo=id,alternateLanguage='en',alternateKind='',alternateUrl='https://www.youtube.com/api/timedtext?v='+id,alternateBody,baseUrl='https://www.youtube.com/api/timedtext?v='+id,status='OK',tracks=true,body,video=id,url='https://www.youtube.com/watch?v='+id}={}){
 let requests=0,resolve;
 const received=new Promise(r=>resolve=r);
 const player={videoDetails:{videoId:video},playabilityStatus:{status},captions:{playerCaptionsTracklistRenderer:{captionTracks:tracks?(captionTracks||[{languageCode:'en',baseUrl}]):[]}}};
 const context={URL,AbortController,TextDecoder,setTimeout,clearTimeout,location:{href:url},document:{getElementById:()=>({getPlayerResponse:()=>player})},window:{ReactNativeWebView:{postMessage:data=>resolve(JSON.parse(data))}},fetch:async(address,options)=>{
   requests++;assert.equal(options.redirect,'error');
   const success=JSON.stringify({events:[{segs:[{utf8:'Authored fixture'}]}]});
   if(address.includes('/youtubei/v1/player')){
     assert.equal(options.credentials,'omit');assert.equal(options.method,'POST');assert.equal(JSON.parse(options.body).videoId,id);
     return new Response(JSON.stringify({playabilityStatus:{status:alternatePlayability},videoDetails:{videoId:alternateVideo},captions:{playerCaptionsTracklistRenderer:{captionTracks:[{baseUrl:alternateUrl,languageCode:alternateLanguage,kind:alternateKind}]}}}),{status:alternateStatus});
   }
   assert.equal(options.credentials,requests===1?'include':'omit');
   return new Response(requests===1?(body??success):(alternateBody??body??success),{status:requests===1?primaryStatus:200});
 }};
 runInNewContext(probeScript(id,7,selectedIndex,preferredLanguage),context);
 const result=await received;assert.equal(result.requestId,7);return {result,requests};
}
assert.equal((await inPage()).result.segments,1);
assert.equal((await inPage({body:''})).result.ok,false);
assert.equal((await inPage({tracks:false})).requests,0);
assert.equal((await inPage({status:'LOGIN_REQUIRED'})).requests,0);
assert.equal((await inPage({url:'https://example.com/watch?v='+id})).requests,0);
assert.equal((await inPage({video:'different01'})).requests,0);
console.log('PASS: injected device probe reports readable/empty/unavailable captions and refuses changed videos or off-site pages without fetching.');

assert.equal((await inPage({baseUrl:'/api/timedtext?v='+id,url:'https://m.youtube.com/watch?v='+id})).result.segments,1);
assert.equal((await inPage({baseUrl:'//www.youtube.com/api/timedtext?v='+id})).result.segments,1);
for(const baseUrl of [null,'',{},'https://[broken','https://evil.test/api/timedtext','javascript:alert(1)','https://youtube.com@evil.test/api/timedtext','https://www.youtube.com:8443/api/timedtext','/not-captions']) {
 const result=await inPage({baseUrl});assert.equal(result.requests,0);assert.equal(result.result.ok,false);assert(!result.result.message.includes('Failed to construct'));
}
console.log('PASS: mobile relative caption links resolve safely; missing, malformed and off-site URLs produce readable errors without network requests.');

const fallbackSuccess=await inPage({body:'',alternateBody:JSON.stringify({events:[{segs:[{utf8:'Fallback fixture'}]}]})});
assert.equal(fallbackSuccess.result.segments,1);assert.equal(fallbackSuccess.requests,3);
for(const primaryStatus of [401,403,429,500])assert.equal((await inPage({primaryStatus})).requests,1);
for(const options of [{alternateStatus:429},{alternatePlayability:'LOGIN_REQUIRED'},{alternateVideo:'different01'},{alternateLanguage:'fr'},{alternateKind:'asr'},{alternateUrl:'https://evil.test/api/timedtext'}]) {
 const outcome=await inPage({body:'',...options});assert.equal(outcome.result.ok,false);assert.equal(outcome.requests,2);
}
assert.equal((await inPage({body:'not JSON'})).requests,1);
console.log('PASS: one-shot empty-response fallback matches video/language/type, omits credentials, rejects unsafe endpoints and stops on refusals/rate limits.');

const {sharedVideo,validTranscript,exportText,exportName}=await import('../app/transcript.ts');
assert.equal(sharedVideo(`Video title\nhttps://youtu.be/${id}?si=ignored`).id,id);
assert.throws(()=>sharedVideo(`https://youtu.be/${id}\nhttps://youtu.be/abcdefghijk`));
assert.throws(()=>sharedVideo('https://youtube.com.evil.test/watch?v='+id));
const complete=(await inPage()).result;
assert(validTranscript(complete,id));
assert(!validTranscript(complete,'abcdefghijk'));
assert(!validTranscript({...complete,cues:[{text:'x',start:Infinity,duration:0}]}));
assert(!validTranscript({...complete,selectedIndex:999}));
assert(exportText(complete).includes('https://www.youtube.com/watch?v='+id));
assert(exportText(complete).includes('Authored fixture'));
assert(exportText(complete,'txt',true).includes('[00:00:00.000]'));
assert(exportText(complete,'vtt').startsWith('WEBVTT'));
assert.equal(JSON.parse(exportText(complete,'json'))[0].text,'Authored fixture');
assert(exportName(complete,'txt').endsWith('.en.txt'));
assert(!JSON.stringify(complete).includes('baseUrl'));
assert(!JSON.stringify(complete).includes('/api/timedtext'));
console.log('PASS: full mobile transcript validation, shared-link parsing, source headers, timestamps, export formats and exclusion of signed caption URLs.');

const choices=[{languageCode:'fr',baseUrl:'/api/timedtext',kind:'asr'}, {languageCode:'en',baseUrl:'/api/timedtext',kind:'asr'}, {languageCode:'en',baseUrl:'/api/timedtext'}];
assert.equal((await inPage({captionTracks:choices,preferredLanguage:'en-GB'})).result.selectedIndex,2);
assert.equal((await inPage({captionTracks:choices,selectedIndex:1})).result.selectedIndex,1);
assert.equal((await inPage({captionTracks:choices,preferredLanguage:'fr'})).result.selectedIndex,0);
const timed=await inPage({body:JSON.stringify({events:[{tStartMs:1250,dDurationMs:2500,segs:[{utf8:'Hello '},{utf8:'world'}]},{segs:[{utf8:'  '}]}]})});
assert.deepEqual(timed.result.cues,[{text:'Hello world',start:1.25,duration:2.5}]);
console.log('PASS: regional language preference, manual-caption preference, explicit automatic-track selection and complete cue timing.');

const {downloadDestination,transcriptMime}=await import('../app/download-policy.ts');
assert.equal(downloadDestination('android',true),'downloads');
assert.equal(downloadDestination('android',false),'picker');
assert.equal(downloadDestination('ios',true),'share');
assert.equal(transcriptMime('vtt'),'text/vtt');
assert.equal(transcriptMime('srt'),'application/x-subrip');
assert.equal(transcriptMime('json'),'application/json');
assert.equal(transcriptMime('txt'),'text/plain');
console.log('PASS: native Android default Downloads, Expo Go fallback and iOS share routing. Native writer still requires APK/device acceptance.');

const {readPreferences,defaults}=await import('../app/preferences.ts');
assert.deepEqual(readPreferences(null),defaults);
assert.equal(readPreferences({format:'csv',appearance:'dark',language:'en-GB',folder:'content://provider/tree/folder'}).format,'csv');
assert.deepEqual(readPreferences({format:'html',appearance:'invalid',language:'<script>',folder:'file:///etc'}),defaults);
const csvFixture={...complete,cues:[{text:'Comma, quote " and\nUnicode 🌍',start:1.25,duration:2}]};
assert.equal(exportText(csvFixture,'csv',false),'"text"\r\n"Comma, quote "" and\nUnicode 🌍"\r\n');
assert.equal(exportText(csvFixture,'csv',true),'"start_seconds","duration_seconds","text"\r\n"1.25","2","Comma, quote "" and\nUnicode 🌍"\r\n');
assert.equal(exportText(csvFixture,'srt',false),exportText(csvFixture,'srt',true));
assert.equal(exportText(csvFixture,'vtt',false),exportText(csvFixture,'vtt',true));
const {previewCue}=await import('../app/transcript.ts');
assert.equal(previewCue(csvFixture.cues[0],false),csvFixture.cues[0].text);
assert(previewCue(csvFixture.cues[0],true).startsWith('[00:00:01.250]'));
assert.equal(transcriptMime('csv'),'text/csv');
console.log('PASS: five-format serialization, CSV quoting/newlines/Unicode, mandatory subtitle times, preview timestamps and validated persistent preferences.');
assert.equal((await inPage({captionTracks:[{languageCode:'en-US',baseUrl:'/api/timedtext'},{languageCode:'en-GB',kind:'asr',baseUrl:'/api/timedtext'}],preferredLanguage:'en-GB'})).result.selectedIndex,1);
console.log('PASS: exact preferred language takes precedence over regional fallback.');
