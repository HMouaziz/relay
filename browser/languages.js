const normalized=value=>String(value||'').replaceAll('_','-').toLowerCase();
export function preferredTrack(tracks,languages=[]) {
  if(!tracks.length)return 0;
  const best=indices=>indices.find(i=>tracks[i].kind!=='asr')??indices[0];
  for(const preference of languages){
    const language=normalized(preference);if(!language)continue;
    const exact=tracks.flatMap((t,i)=>normalized(t.language)===language?[i]:[]);
    if(exact.length)return best(exact);
    const related=tracks.flatMap((t,i)=>normalized(t.language).split('-')[0]===language.split('-')[0]?[i]:[]);
    if(related.length)return best(related);
  }
  // No language match: preserve the provider's order, preferring authored captions.
  return tracks.findIndex(t=>t.kind!=='asr')<0?0:tracks.findIndex(t=>t.kind!=='asr');
}
