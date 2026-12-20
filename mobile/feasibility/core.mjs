// Small, dependency-free feasibility helpers; not yet a mobile retrieval adapter.
export function youtubeLink(input) {
  if(typeof input!=='string'||input.length>4096)throw Error('Paste a YouTube video link.');
  let url;try{url=new URL(input.trim());}catch{throw Error('Paste a full YouTube video link.');}
  if(url.protocol!=='https:'||url.username||url.password||url.port)throw Error('Use a secure YouTube video link.');
  let id;
  if(url.hostname==='youtu.be')id=/^\/([\w-]{11})\/?$/.exec(url.pathname)?.[1];
  else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname)){
    if(url.pathname==='/watch')id=url.searchParams.get('v');
    else id=/^\/(?:shorts|live|embed)\/([\w-]{11})\/?$/.exec(url.pathname)?.[1];
  }
  if(!/^[\w-]{11}$/.test(id||''))throw Error('This is not a supported YouTube video link.');
  return {id,url:`https://www.youtube.com/watch?v=${id}`};
}

export function initialPlayer(html) {
  // Parse data, never evaluate JavaScript from a fetched page.
  const marker=/(?:\bytInitialPlayerResponse\s*=|["']ytInitialPlayerResponse["']\s*\]\s*=)\s*(\{)/g;
  for(const match of html.matchAll(marker)){
    const start=match.index+match[0].length-1;
    let depth=0,quoted=false,escaped=false;
    for(let i=start;i<html.length;i++){
      const c=html[i];
      if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
      if(c==='"'){quoted=true;continue;}
      if(c==='{')depth++;
      if(c==='}'&&--depth===0){try{return JSON.parse(html.slice(start,i+1));}catch{break;}}
    }
  }
  return null;
}

export function captionAddress(value) {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.port||!['www.youtube.com','youtube.com'].includes(url.hostname)||url.pathname!=='/api/timedtext')throw Error('Unsupported caption endpoint.');
  url.searchParams.set('fmt','json3');return url.href;
}

export async function boundedText(response,limit=8*1024*1024) {
  if(!response.body)throw Error('Empty response body.');
  const reader=response.body.getReader();const decoder=new TextDecoder();let text='',bytes=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>limit)throw Error('Response exceeded size limit.');text+=decoder.decode(value,{stream:true});}
    return text+decoder.decode();
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
