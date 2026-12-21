import assert from 'node:assert/strict';
import {createPopupController,availabilityMessage} from '../popup-state.js';
const metadata={id:'video',title:'Test',tracks:[{name:'English'},{name:'French'}]};
const frames=[],requests=[],cancelled=[],saved=[];let serial=0;
const controller=createPopupController({readMetadata:async()=>metadata,
 fetchTrack:(index,m,requestId)=>new Promise(resolve=>requests.push({index,requestId,resolve})),
 cancel:id=>cancelled.push(id),save:async(data,format)=>saved.push({data,format}),render:s=>frames.push(s),newId:()=>String(++serial)});
const current=()=>frames.at(-1);
await controller.load();
assert.equal(requests.length,1);assert.equal(current().metadata.title,'Test');assert.equal(current().stage,'connecting');
controller.progress({requestId:'1',videoId:'video',phase:'receiving',bytes:100,segments:1,preview:[{text:'First'}]});
assert.equal(current().preview[0].text,'First');assert(!current().data);
controller.download();assert.equal(saved.length,0);assert(current().queued);
controller.format('vtt');
const selecting=controller.select(1);assert(cancelled.includes('1'));assert(!current().queued);
controller.progress({requestId:'1',videoId:'video',phase:'receiving',bytes:200,preview:[{text:'stale'}]});
assert.equal(current().preview.length,0);
requests[0].resolve({id:'video',segments:[{text:'wrong language'}]});await new Promise(r=>setTimeout(r,0));assert.equal(saved.length,0);
controller.download();requests[1].resolve({id:'video',segments:[{text:'Bonjour'}]});await selecting;
assert.equal(saved.length,1);assert.equal(saved[0].format,'vtt');assert.equal(saved[0].data.segments[0].text,'Bonjour');
controller.format('json');await controller.download();assert.equal(saved.length,2);assert.equal(requests.length,2,'Changing format reuses completed data');
await controller.retry();assert.equal(requests.length,3);
controller.download();requests[2].resolve({code:'EMPTY_RESPONSE',error:"We couldn't determine why.",retryable:true});await new Promise(r=>setTimeout(r,0));
assert.equal(current().stage,'error');assert(!current().queued);assert.equal(saved.length,2);assert.equal(current().preview.length,0);
assert.notEqual(availabilityMessage({code:'EMPTY_RESPONSE'}).title,availabilityMessage({code:'NO_CAPTIONS'}).title);
await controller.retry();controller.dispose();requests[3].resolve({id:'video',segments:[{text:'closed'}]});await new Promise(r=>setTimeout(r,0));assert.equal(saved.length,2);assert(cancelled.includes('4'));
console.log('PASS: metadata before completion, speculative fetch, live preview, queued complete-only save, language cancellation, stale results, cached format exports, retry and disposal.');

const chosen=[];
const preferenceController=createPopupController({languages:['en-GB'],readMetadata:async()=>({id:'x',tracks:[{language:'ar',kind:'asr'},{language:'en',kind:'asr'},{language:'en',kind:''}]}),fetchTrack:async i=>{chosen.push(i);return {segments:[{text:'English'}]};},cancel:()=>{},save:()=>{},render:()=>{}});
await preferenceController.load();assert.deepEqual(chosen,[2]);preferenceController.dispose();
console.log('PASS: initial prefetch uses the browser-language selection rather than track zero.');

// Copy uses only complete cached captions and calls the writer in the click turn.
const copyFrames=[],copies=[];let resolveFetch,resolveCopy,failCopy=false;
const copyController=createPopupController({readMetadata:async()=>metadata,fetchTrack:()=>new Promise(r=>resolveFetch=r),cancel:()=>{},save:async()=>{},render:s=>copyFrames.push(s),copy:(data,format)=>{copies.push({data,format});if(failCopy)throw Error('private error');return new Promise(r=>resolveCopy=r);}});
await copyController.load();await copyController.copy();assert.equal(copies.length,0,'Partial captions must not be copied');
const complete={segments:[{text:'Hello 🌍',start:0,duration:1}]};resolveFetch(complete);await new Promise(r=>setTimeout(r,0));
for(const format of ['txt','json','srt','vtt']){
 copyController.format(format);const pendingCopy=copyController.copy();
 assert.equal(copies.at(-1).format,format,'Writer must run before returning to preserve user activation');
 assert.equal(copies.at(-1).data,complete);const count=copies.length;await copyController.copy();assert.equal(copies.length,count,'Repeated click while copying must not write again');
 resolveCopy();await pendingCopy;assert.equal(copyFrames.at(-1).stage,'copied');
}
failCopy=true;await copyController.copy();assert.equal(copyFrames.at(-1).error.code,'COPY_FAILED');assert.equal(copyFrames.at(-1).data,complete,'Clipboard failure must preserve the transcript');
failCopy=false;const pendingCopy=copyController.copy();const frameCount=copyFrames.length;copyController.dispose();resolveCopy();await pendingCopy;assert.equal(copyFrames.length,frameCount);
console.log('PASS: Copy requires completed data, preserves click activation, reuses all four formats, prevents concurrent writes and handles failure/disposal.');
