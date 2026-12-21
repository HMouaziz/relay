// Bounded extraction in the user-opened YouTube session. No third-party service.
export function probeScript(videoId: string, requestId: number, selectedIndex = -1, preferredLanguage = 'en', waitForPlayer = false) {
  return `void (async () => {
    const requestId = ${JSON.stringify(requestId)};
    const send = result => window.ReactNativeWebView.postMessage(JSON.stringify({requestId, ...result}));
    window.__transcriptAbort?.abort();
    const abort = new AbortController();
    window.__transcriptAbort=abort;
    const timer = setTimeout(() => abort.abort(), 15000);
    try {
      let page;
      try { page = new URL(location.href); } catch { throw Error('The video page address is not ready. Reopen the video and try again.'); }
      if (!['www.youtube.com','m.youtube.com','youtube.com'].includes(page.hostname)) throw Error('Open the YouTube video first.');
      const id = page.searchParams.get('v') || page.pathname.match(/^\\/(?:shorts|live)\\/([\\w-]{11})/)?.[1];
      if (id !== ${JSON.stringify(videoId)}) throw Error('The video changed. Paste its link and open it again.');
      let player = document.getElementById('movie_player')?.getPlayerResponse?.() || window.ytInitialPlayerResponse;
      if (${JSON.stringify(waitForPlayer)}) {
        for(let attempt=0;attempt<20 && (!player || player.videoDetails?.videoId!==id);attempt++){
          await new Promise(resolve=>setTimeout(resolve,250));
          if(abort.signal.aborted)throw Error('Caption request cancelled.');
          player=document.getElementById('movie_player')?.getPlayerResponse?.() || window.ytInitialPlayerResponse;
        }
      }
      if (!player || player.videoDetails?.videoId !== id) throw Error('Video details are not available in this session. Retry or try another video.');
      if (player.playabilityStatus?.status !== 'OK') throw Error('YouTube reports that this video is unavailable in this session.');
      const tracks = player.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
      if (!tracks.length) { send({ok:false, message:'YouTube exposes no caption tracks for this video in this session.'}); return; }
      const preferred=${JSON.stringify(preferredLanguage)}.toLowerCase();
      const matches=t=>String(t.languageCode).toLowerCase()===preferred || String(t.languageCode).toLowerCase().split('-')[0]===preferred.split('-')[0];
      const exact=t=>String(t.languageCode).toLowerCase()===preferred;
      const track = tracks[${JSON.stringify(selectedIndex)}] || tracks.find(t=>exact(t)&&t.kind!=='asr') || tracks.find(exact) || tracks.find(t=>matches(t)&&t.kind!=='asr') || tracks.find(matches) || tracks.find(t=>t.kind!=='asr') || tracks[0];
      let cues=[];
      async function responseText(response) {
        if (!response.ok) throw Error('YouTube refused the request (HTTP '+response.status+').');
        const reader=response.body?.getReader(); if (!reader) throw Error('No response body.');
        let body='',bytes=0;const decoder=new TextDecoder();
        try { while(true) { const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>8*1024*1024)throw Error('Response exceeds the 8 MB size limit.');body+=decoder.decode(chunk.value,{stream:true}); } body+=decoder.decode(); }
        finally { await reader.cancel().catch(()=>{});reader.releaseLock(); }
        return body;
      }
      async function countCaptions(selected,credentials) {
        if (typeof selected.baseUrl !== 'string' || !selected.baseUrl.trim()) throw Error('YouTube lists captions but does not expose a caption download URL in this mobile session.');
        let url;
        try { url = new URL(selected.baseUrl, page.origin); } catch { throw Error('YouTube returned a malformed caption URL. This mobile response is not supported yet.'); }
        if (url.protocol !== 'https:' || url.username || url.password || url.port || !['www.youtube.com','m.youtube.com','youtube.com'].includes(url.hostname) || url.pathname !== '/api/timedtext') throw Error('Unsupported caption endpoint.');
        url.searchParams.set('fmt','json3');
        const body=await responseText(await fetch(url.href,{credentials,redirect:'error',signal:abort.signal}));
        if (!body.trim()) return 0;
        let parsed;try {parsed=JSON.parse(body);}catch {throw Error('YouTube returned an unreadable caption response.');}
        if(!Array.isArray(parsed.events))throw Error('YouTube returned an unexpected caption response.');
        cues=parsed.events.flatMap(e=>{
          const text=Array.isArray(e.segs)?e.segs.map(s=>typeof s.utf8==='string'?s.utf8:'').join('').trim():'';
          if(!text)return [];
          return [{text,start:Math.max(0,Number(e.tStartMs)||0)/1000,duration:Math.max(0,Number(e.dDurationMs)||0)/1000}];
        });
        if(cues.length>50000)throw Error('Transcript exceeds the segment limit.');
        return cues.length;
      }
      let segments=await countCaptions(track,'include');
      let route='page';
      if (!segments) {
        route='alternate';
        const response=await fetch(new URL('/youtubei/v1/player',page.origin).href,{
          method:'POST',credentials:'omit',redirect:'error',signal:abort.signal,
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({context:{client:{clientName:'ANDROID',clientVersion:'20.10.38'}},videoId:id})
        });
        const alternateBody=await responseText(response);
        let alternate;try {alternate=JSON.parse(alternateBody);}catch {throw Error('YouTube returned an unreadable alternate player response.');}
        if(alternate.playabilityStatus?.status!=='OK')throw Error('YouTube reports that this video is unavailable through the alternate request.');
        if(alternate.videoDetails?.videoId!==id)throw Error('YouTube returned details for a different video.');
        const matching=alternate.captions?.playerCaptionsTracklistRenderer?.captionTracks?.find(t=>t.languageCode===track.languageCode&&(t.kind||'')===(track.kind||''));
        if(!matching)throw Error('The alternate response has no matching caption language and type.');
        segments=await countCaptions(matching,'omit');
      }
      if(location.href!==page.href)throw Error('The page changed during the check. Reopen the video and try again.');
      send({ok:segments>0,message:segments?(route==='alternate'?'Captions are readable using the alternate request.':'Captions are readable in this device session.'):'Both requests returned no caption text. YouTube did not explain why.',videoId:id,title:String(player.videoDetails.title||'').slice(0,500),cues,selectedIndex:tracks.indexOf(track),captionTracks:tracks.slice(0,300).map((t,index)=>({index,language:String(t.languageCode).slice(0,24),automatic:t.kind==='asr',label:String(t.name?.simpleText||t.name?.runs?.map(r=>r.text).join('')||t.languageCode).slice(0,120)})),tracks:tracks.length,language:String(track.languageCode).slice(0,24),segments});
    } catch(error) { send({ok:false,message:error.name==='AbortError'?'Caption check timed out.':(/^(YouTube |Video |Open |The |Both |Unsupported |Response |No response|Caption )/.test(String(error.message))?String(error.message).slice(0,250):'Could not retrieve captions. Check your connection and try again.')}); }
    finally { clearTimeout(timer); }
  })(); true;`;
}
