// Pure routing policy keeps Expo Go fallback distinct from the native default.
export function downloadDestination(platform:string,nativeSupported:boolean):'downloads'|'picker'|'share' {
  return platform!=='android'?'share':nativeSupported?'downloads':'picker';
}
export function transcriptMime(format:string):string {
  switch(format){case 'csv':return 'text/csv';case 'json':return 'application/json';case 'vtt':return 'text/vtt';case 'srt':return 'application/x-subrip';default:return 'text/plain';}
}
