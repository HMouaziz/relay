import {browserApi} from './api.js';
import {formatTranscript,filename} from './format.js';
export function downloadPayload(data,format,saveAs=true) {
  if(!['txt','json','srt','vtt'].includes(format))throw Error('Unsupported transcript format.');
  return {text:formatTranscript(data.segments,format),mime:{txt:'text/plain',json:'application/json',srt:'application/x-subrip',vtt:'text/vtt'}[format],
    filename:filename(data.title,data.id,data.language,format),saveAs};
}
export async function saveTranscript(data,format,{api=browserApi,saveAs=true}={}) {
  const result=await api.runtime.sendMessage({type:'start-transcript-download',payload:downloadPayload(data,format,saveAs)});
  if(result?.error)throw Error(result.error);
  return result;
}
