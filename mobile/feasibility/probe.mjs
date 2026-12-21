// Run manually against one public video; no cookies, credentials, proxy or retries.
import {youtubeLink,initialPlayer,captionAddress,boundedText} from './core.mjs';
const target=youtubeLink(process.argv[2]);
const evidence={at:new Date().toISOString(),runtime:process.version,platform:process.platform,videoId:target.id,scope:'Desktop Node HTTP probe, NOT Android/iOS verification',cookies:false};
async function request(url){return fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'TranscriptDownload-MobileFeasibility/0.1','Accept':'text/html,application/json'}});}
try{
  const response=await request(target.url);evidence.pageStatus=response.status;
  if(!response.ok)throw Error('Page request refused or redirected; stopped.');
  const player=initialPlayer(await boundedText(response));
  if(!player){evidence.result='PLAYER_METADATA_NOT_EXPOSED';}
  else{
    evidence.playability=player.playabilityStatus?.status||'unknown';
    if(evidence.playability!=='OK'){evidence.result='ACCESS_UNAVAILABLE';}
    else if(player.videoDetails?.videoId!==target.id){evidence.result='VIDEO_ID_MISMATCH';}
    else{
      const tracks=player.captions?.playerCaptionsTracklistRenderer?.captionTracks||[];
      evidence.tracks=tracks.map(t=>({language:t.languageCode,automatic:t.kind==='asr'}));
      if(!tracks.length)evidence.result='NO_TRACKS_IN_RESPONSE';
      else{
        const selected=tracks.find(t=>t.languageCode==='en')||tracks[0];
        const captions=await request(captionAddress(selected.baseUrl));evidence.captionStatus=captions.status;
        if(!captions.ok)throw Error('Caption request refused or redirected; stopped.');
        const text=await boundedText(captions);evidence.captionBytes=Buffer.byteLength(text);
        if(!text.trim())evidence.result='EMPTY_CAPTION_RESPONSE';
        else{
          let data;try{data=JSON.parse(text);}catch{throw Error('Caption response is not JSON.');}
          evidence.segments=(data.events||[]).filter(e=>e.segs?.some(s=>typeof s.utf8==='string'&&s.utf8.trim())).length;
          evidence.result=evidence.segments?'CAPTIONS_RETRIEVED':'NO_SEGMENTS';
        }
      }
    }
  }
}catch(error){evidence.result='REQUEST_FAILED';evidence.error=error.message;evidence.cause=error.cause?.code;}
// Never print caption text, signed caption URLs, response HTML or session data.
console.log(JSON.stringify(evidence,null,2));
