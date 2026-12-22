import {youtubeLink} from '../feasibility/core.mjs';
// The browser and mobile app deliberately use the same export implementation.
import {formatTranscript, filename, timestamp} from '../../browser/format.js';
export type Segment={text:string;start:number;duration:number};
export type Track={index:number;language:string;label:string;automatic:boolean};
export type Transcript={videoId:string;title:string;language:string;selectedIndex:number;captionTracks:Track[];cues:Segment[]};
export type Format='txt'|'srt'|'vtt'|'json'|'csv';
export function sharedVideo(text:string) {
  if(typeof text!=='string'||text.length>8192)throw Error('Share or paste one YouTube video link.');
  try{return youtubeLink(text);}catch{/* Shared text can include a video title. */}
  const matches=text.match(/https:\/\/[^\s<>]+/g)||[];
  const videos=matches.flatMap(value=>{try{return [youtubeLink(value.replace(/[),.!]+$/,''))];}catch{return [];}});
  const unique=[...new Map(videos.map(v=>[v.id,v])).values()];
  if(unique.length!==1)throw Error('Share or paste one YouTube video link.');
  return unique[0];
}
export function validTranscript(value:unknown,expectedId?:string):value is Transcript {
  if(!value||typeof value!=='object')return false;
  const v=value as Transcript;
  return typeof v.videoId==='string'&&/^[\w-]{11}$/.test(v.videoId)&&(!expectedId||v.videoId===expectedId)
    &&typeof v.title==='string'&&v.title.length<=500&&typeof v.language==='string'&&v.language.length<=24
    &&Number.isInteger(v.selectedIndex)&&Array.isArray(v.captionTracks)&&v.captionTracks.length>0&&v.captionTracks.length<=300
    &&v.captionTracks.every(t=>Number.isInteger(t.index)&&t.index>=0&&typeof t.language==='string'&&t.language.length<=24&&typeof t.label==='string'&&t.label.length<=120&&typeof t.automatic==='boolean')
    &&v.captionTracks.some(t=>t.index===v.selectedIndex&&t.language===v.language)
    &&Array.isArray(v.cues)&&v.cues.length>0&&v.cues.length<=50000
    &&v.cues.every(s=>typeof s.text==='string'&&s.text.length>0&&s.text.length<=100000&&Number.isFinite(s.start)&&s.start>=0&&Number.isFinite(s.duration)&&s.duration>=0);
}
export function exportText(result:Transcript,format:Format='txt',timestamps=false):string {
  if(format==='csv'){
    // RFC 4180 escaping preserves commas, quotes, multiline text and Unicode.
    const quote=(value:string|number)=>'"'+String(value).replace(/"/g,'""')+'"';
    const rows=timestamps?[['start_seconds','duration_seconds','text'],...result.cues.map(s=>[s.start,s.duration,s.text])]:[['text'],...result.cues.map(s=>[s.text])];
    return rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
  }
  if(format!=='txt')return formatTranscript(result.cues,format);
  const track=result.captionTracks.find(t=>t.index===result.selectedIndex);
  const header=`${result.title}\nhttps://www.youtube.com/watch?v=${result.videoId}\nCaptions: ${result.language}${track?.automatic?' (automatic)':''}\n\n`;
  return header+(timestamps?result.cues.map(s=>`[${timestamp(s.start,'.')}] ${s.text}`).join('\n')+'\n':formatTranscript(result.cues,'txt'));
}
export function exportName(result:Transcript,format:Format):string {return filename(result.title,result.videoId,result.language,format);}

export function previewCue(cue:Segment,timestamps:boolean):string {return (timestamps?`[${timestamp(cue.start,'.')}] `:'')+cue.text;}
