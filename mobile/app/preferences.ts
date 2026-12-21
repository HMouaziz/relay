import type {Format} from './transcript';
export type Appearance='system'|'light'|'dark';
export type Accent='neutral'|'sage'|'blue'|'amber';
export type Preferences={format:Format;timestamps:boolean;language:string;folder:string|null;appearance:Appearance;accent:Accent};
export const defaults:Preferences={format:'txt',timestamps:false,language:'auto',folder:null,appearance:'system',accent:'neutral'};
export const formats: {value:Format;label:string}[]=[{value:'txt',label:'Plain text (.txt)'},{value:'json',label:'JSON (.json)'},{value:'csv',label:'CSV (.csv)'},{value:'srt',label:'SubRip (.srt)'},{value:'vtt',label:'WebVTT (.vtt)'}];
export function readPreferences(raw:unknown):Preferences {
  const p=raw&&typeof raw==='object'?raw as Partial<Preferences>:{};
  return {format:formats.some(f=>f.value===p.format)?p.format!:'txt',timestamps:p.timestamps===true,
    language:typeof p.language==='string'&&/^(auto|[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*)$/.test(p.language)?p.language:'auto',
    folder:typeof p.folder==='string'&&p.folder.startsWith('content://')?p.folder:null,
    appearance:['system','light','dark'].includes(p.appearance||'')?p.appearance!:'system',
    accent:['neutral','sage','blue','amber'].includes(p.accent||'')?p.accent!:'neutral'};
}
export function folderLabel(folder:string|null):string {
  if(!folder)return 'Downloads/Relay';
  try {return decodeURIComponent(folder.split('/tree/')[1]||folder).replace(/^primary:/,'');}catch{return 'Selected folder';}
}
