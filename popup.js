import {browserApi} from './api.js';
import {readCaptions,cancelCaptionRequest} from './captions.js';
import {saveTranscript,downloadPayload} from './download.js';
import {followSystemTheme} from './theme.js';
import {createPopupController} from './popup-state.js';
followSystemTheme();
const $=id=>document.getElementById(id);
let tabId, renderedMetadata;
async function inject(func,args,world='ISOLATED') {
  const [injection]=await browserApi.scripting.executeScript({target:{tabId},world,func,args});
  return injection?.result || {error:'Cannot read this tab. Open a YouTube video.',code:'NOT_VIDEO'};
}
const controller=createPopupController({
  languages:navigator.languages,
  async readMetadata(){
    if(!tabId){const [tab]=await browserApi.tabs.query({active:true,currentWindow:true});tabId=tab.id;}
    const tab=await browserApi.tabs.get(tabId);
    if(!/^https:\/\/(www\.|m\.)?youtube\.com\//.test(tab.url||''))return {code:'NOT_VIDEO',error:'Open a YouTube video, then click this extension.'};
    return inject(readCaptions,[],'MAIN');
  },
  fetchTrack:(index,metadata,requestId)=>inject(readCaptions,[index,metadata.id,{metadata,requestId}]),
  cancel:requestId=>{if(tabId)void inject(cancelCaptionRequest,[requestId]).catch(()=>{});},
  copy:(data,format)=>navigator.clipboard.writeText(downloadPayload(data,format).text),
  async save(data,format){
    // Recheck the video before exporting a cached result after navigation.
    const current=await inject(readCaptions,[],'MAIN');
    if(current.error||current.id!==data.id)throw Error('The video changed. Use Check again before downloading.');
    await saveTranscript(data,format);
  },
  render(state){
    if(state.metadata!==renderedMetadata){
      renderedMetadata=state.metadata;$('language').replaceChildren();
      state.metadata?.tracks.forEach((t,i)=>$('language').add(new Option(t.name,i)));
    }
    $('video-title').textContent=state.metadata?.title || (state.stage==='metadata'?'Reading video details…':'YouTube transcript');
    $('video').title=state.metadata?.title || '';
    $('language').value=String(state.selection);
    const exporting=['saving','copying'].includes(state.stage);
    $('language').disabled=!state.metadata||exporting;
    $('format').disabled=exporting;
    $('copy').disabled=!state.data||exporting;
    const loading=['metadata','connecting','receiving','fallback','parsing'].includes(state.stage);
    $('progress').hidden=!loading&&!state.data;
    if(state.data){$('progress').max=1;$('progress').value=1;$('progress').setAttribute('aria-label','Transcript loaded');}
    else{$('progress').removeAttribute('value');$('progress').setAttribute('aria-label','Loading transcript');}
    document.querySelector('main').dataset.loading=String(loading && !state.queued);
    $('download').disabled=!state.metadata||state.stage==='error'||state.queued||exporting;
    $('download').textContent='Download';
    const messages={metadata:'Checking available caption languages…',connecting:'Requesting captions…',
      receiving:`Receiving captions · ${(state.bytes/1024).toFixed(1)} KB`,
      fallback:'YouTube returned an empty response. Trying its alternate caption endpoint…',parsing:'Checking the complete transcript…',
      ready:'Transcript ready',copying:'Copying…',copied:'Copied to clipboard',saving:'Starting download…',saved:'Save opened in a separate tab.'};
    $('segments').textContent=state.received?`${state.received} ${state.received===1?'segment':'segments'}`:'';
    $('status').textContent=state.error?`${state.error.title}. ${state.error.detail}`:(messages[state.stage]||'');
    if(state.queued)$('status').textContent+=' Keep this popup open to save when ready.';
    $('retry').hidden=state.stage!=='error' && !state.error;
    $('retry').textContent=state.error?.retryable?'Try again':'Check again';
  }
});
browserApi.runtime.onMessage.addListener((message,sender)=>{
  if(sender.id===browserApi.runtime.id&&sender.tab?.id===tabId&&message?.type==='transcript-progress')controller.progress(message);
});
$('copy').addEventListener('click',()=>controller.copy());
$('download').addEventListener('click',()=>controller.download());
$('retry').addEventListener('click',()=>controller.retry());
$('language').addEventListener('change',()=>controller.select(Number($('language').value)));
$('format').addEventListener('change',()=>controller.format($('format').value));
window.addEventListener('pagehide',()=>controller.dispose(),{once:true});
void controller.load();
