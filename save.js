import {browserApi} from './api.js';
import {followSystemTheme} from './theme.js';
import {downloadBlob} from './download-jobs.js';
void followSystemTheme();
const status=document.getElementById('save-status');
const retry=document.getElementById('save-retry');
let payload;
async function save() {
  retry.hidden=true;status.textContent='Choose where to save your transcript…';
  try {
    await downloadBlob(payload,browserApi);
    status.textContent='Transcript saved.';
    const tab=await browserApi.tabs.getCurrent();
    await browserApi.tabs.remove(tab.id);
  } catch(error) {status.textContent='Could not save the transcript: '+error.message;retry.hidden=false;}
}
retry.addEventListener('click',()=>void save());
try {
  payload=await browserApi.runtime.sendMessage({type:'take-transcript-download',token:location.hash.slice(1)});
  if(!payload||payload.error)throw Error(payload?.error||'Save request unavailable.');
  document.getElementById('file').textContent=payload.filename;
  void save();
} catch(error) {status.textContent=error.message;}
