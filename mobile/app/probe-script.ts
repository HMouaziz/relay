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
      if (typeof track.baseUrl !== 'string' || !track.baseUrl.trim()) throw Error('YouTube lists captions but does not expose a caption download URL in this mobile session.');
      let url;
      try { url = new URL(track.baseUrl, page.origin); } catch { throw Error('YouTube returned a malformed caption URL. This mobile response is not supported yet.'); }
      if (url.protocol !== 'https:' || url.username || url.password || url.port || !['www.youtube.com','m.youtube.com','youtube.com'].includes(url.hostname) || url.pathname !== '/api/timedtext') throw Error('Unsupported caption endpoint.');
      url.searchParams.set('fmt','json3');
      const response = await fetch(url.href,{credentials:'include',redirect:'error',signal:abort.signal});
      if (!response.ok) throw Error('YouTube refused the caption request (HTTP '+response.status+').');
      const reader=response.body?.getReader(); if (!reader) throw Error('No caption response body.');
      let body='',bytes=0;const decoder=new TextDecoder();
      try { while(true) { const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>8*1024*1024)throw Error('Caption response exceeds this test’s size limit.');body+=decoder.decode(chunk.value,{stream:true}); } body+=decoder.decode(); }
      finally { await reader.cancel().catch(()=>{});reader.releaseLock(); }
      if (!body.trim()) {send({ok:false,message:'Caption tracks are visible, but YouTube returned an empty caption response.',tracks:tracks.length});return;}
      const parsed=JSON.parse(body);
      const segments=(parsed.events||[]).filter(e=>e.segs?.some(s=>typeof s.utf8==='string'&&s.utf8.trim())).length;
      send({ok:segments>0,message:segments?'Captions are readable in this device session.':'The response contained no caption text.',tracks:tracks.length,language:String(track.languageCode).slice(0,24),segments});
    } catch(error) { send({ok:false,message:error.name==='AbortError'?'Caption check timed out.':String(error.message).slice(0,250)}); }
    finally { clearTimeout(timer); }
  })(); true;`;
}
