// A real extension tab owns each Blob until completion. An MV3 event page cannot.
export function registerDownloadJobs(api) {
  const jobs=new Map();
  api.runtime.onMessage.addListener((message,sender,reply)=>{
    if(sender.id!==api.runtime.id)return;
    if(message?.type==='start-transcript-download'&&sender.url===api.runtime.getURL('popup.html')){
      const p=message.payload;
      if(!p||typeof p.text!=='string'||p.text.length>40*1024*1024||typeof p.filename!=='string'||/[\\/\x00-\x1f]/.test(p.filename)||!['text/plain','application/json','application/x-subrip','text/vtt'].includes(p.mime)){
        reply({error:'Invalid transcript export.'});return;
      }
      const token=crypto.randomUUID();
      const timer=setTimeout(()=>jobs.delete(token),60000);
      jobs.set(token,{payload:{...p,saveAs:p.saveAs!==false},timer});
      api.tabs.create({url:api.runtime.getURL('save.html')+'#'+token,active:true}).then(()=>reply({started:true}),error=>{
        clearTimeout(timer);jobs.delete(token);reply({error:error.message});
      });
      return true;
    }
    if(message?.type==='take-transcript-download'&&sender.url===api.runtime.getURL('save.html')+'#'+message.token){
      const job=jobs.get(message.token);
      if(job){clearTimeout(job.timer);jobs.delete(message.token);reply(job.payload);}
      else reply({error:'This save request expired. Open the video popup and try again.'});
    }
  });
}

export async function downloadBlob(payload,api,urls=URL) {
  const url=urls.createObjectURL(new Blob([payload.text],{type:payload.mime+';charset=utf-8'}));
  let id,finish;
  const terminal=new Promise(resolve=>{finish=resolve;});
  const check=item=>{
    if(item?.state==='complete')finish(null);
    else if(item?.state==='interrupted')finish(item.error||'Download interrupted.');
  };
  const listener=delta=>{if(delta.id===id)check({state:delta.state?.current,error:delta.error?.current});};
  api.downloads.onChanged.addListener(listener);
  try {
    id=await api.downloads.download({url,filename:payload.filename,saveAs:payload.saveAs,conflictAction:'uniquify'});
    // Covers completion that raced with the download() promise resolving.
    const [item]=await api.downloads.search({id});check(item);
    const error=await terminal;if(error)throw Error(error);
    return id;
  } finally {api.downloads.onChanged.removeListener(listener);urls.revokeObjectURL(url);}
}
