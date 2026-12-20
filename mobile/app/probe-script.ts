// Injected only after the user opens a supported YouTube video and taps Check.
export function probeScript(videoId: string, requestId: number) {
  return `void (async () => {
    const requestId = ${JSON.stringify(requestId)};
    const send = result => window.ReactNativeWebView.postMessage(JSON.stringify({requestId, ...result}));
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 15000);
    try {
      let page;
      try { page = new URL(location.href); } catch { throw Error('The video page address is not ready. Reopen the video and try again.'); }
      if (!['www.youtube.com','m.youtube.com','youtube.com'].includes(page.hostname)) throw Error('Open the YouTube video first.');
      const id = page.searchParams.get('v') || page.pathname.match(/^\\/(?:shorts|live)\\/([\\w-]{11})/)?.[1];
      if (id !== ${JSON.stringify(videoId)}) throw Error('The video changed. Paste its link and open it again.');
      const player = document.getElementById('movie_player')?.getPlayerResponse?.() || window.ytInitialPlayerResponse;
      if (!player || player.videoDetails?.videoId !== id) throw Error('Video details are not exposed yet. Play the video briefly and try again.');
      if (player.playabilityStatus?.status !== 'OK') throw Error('YouTube reports that this video is unavailable in this session.');
      const tracks = player.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
      if (!tracks.length) { send({ok:false, message:'YouTube exposes no caption tracks for this video in this session.'}); return; }
      const track = tracks.find(t => t.languageCode === 'en' && t.kind !== 'asr') || tracks.find(t => t.languageCode === 'en') || tracks[0];
      async function responseText(response) {
        if (!response.ok) throw Error('YouTube refused the request (HTTP '+response.status+').');
        const reader=response.body?.getReader(); if (!reader) throw Error('No response body.');
        let body='',bytes=0;const decoder=new TextDecoder();
        try { while(true) { const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>8*1024*1024)throw Error('Response exceeds this test’s size limit.');body+=decoder.decode(chunk.value,{stream:true}); } body+=decoder.decode(); }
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
        return parsed.events.filter(e=>e.segs?.some(s=>typeof s.utf8==='string'&&s.utf8.trim())).length;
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
      send({ok:segments>0,message:segments?(route==='alternate'?'Captions are readable using the alternate request.':'Captions are readable in this device session.'):'Both requests returned no caption text. YouTube did not explain why.',tracks:tracks.length,language:String(track.languageCode).slice(0,24),segments});
    } catch(error) { send({ok:false,message:error.name==='AbortError'?'Caption check timed out.':String(error.message).slice(0,250)}); }
    finally { clearTimeout(timer); }
  })(); true;`;
}
