import {requireOptionalNativeModule} from 'expo';
import {downloadDestination,transcriptMime} from './download-policy';
import * as FS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {Platform} from 'react-native';
import {exportName,exportText,type Transcript,type Format,validTranscript} from './transcript';
type DownloadsModule={supported:boolean;saveAsync(name:string,mimeType:string,text:string):Promise<string>};
const downloads=Platform.OS==='android'?requireOptionalNativeModule<DownloadsModule>('TranscriptDownloads'):null;
export const destination=downloadDestination(Platform.OS,downloads?.supported===true);
const latest=FS.documentDirectory+'latest-transcript.json';
let writes:Promise<unknown>=Promise.resolve();
// Serialize replace/clear operations so an older write cannot resurrect a cleared result.
export function retain(result:Transcript|null) {
  writes=writes.catch(()=>{}).then(()=>result?FS.writeAsStringAsync(latest,JSON.stringify(result)):FS.deleteAsync(latest,{idempotent:true}));
  return writes;
}
export async function restore():Promise<Transcript|null> {
  const info=await FS.getInfoAsync(latest);
  if(!info.exists)return null;
  if(info.size>8*1024*1024)throw Error('Saved transcript is too large.');
  const value=JSON.parse(await FS.readAsStringAsync(latest));
  if(!validTranscript(value))throw Error('Saved transcript could not be read.');
  return value;
}
export async function chooseFolder():Promise<string|null> {
  const permission=await FS.StorageAccessFramework.requestDirectoryPermissionsAsync();
  return permission.granted?permission.directoryUri:null;
}
export async function shareFile(result:Transcript,format:Format,timestamps:boolean) {
  if(!await Sharing.isAvailableAsync())throw Error('File sharing is unavailable on this device.');
  const directory=FS.cacheDirectory+'exports/';
  await FS.makeDirectoryAsync(directory,{intermediates:true});
  // Clear only previous exports owned by this app before starting another share.
  for(const name of await FS.readDirectoryAsync(directory))await FS.deleteAsync(directory+name,{idempotent:true});
  const uri=directory+encodeURIComponent(exportName(result,format));
  await FS.writeAsStringAsync(uri,exportText(result,format,timestamps));
  await Sharing.shareAsync(uri,{dialogTitle:'Share transcript',...(Platform.OS==='android'?{mimeType:format==='json'?'application/json':'text/plain'}:{})});
}
export async function saveFile(result:Transcript,format:Format,timestamps:boolean,folder:string|null) {
  if(destination==='share'){await shareFile(result,format,timestamps);return false;}
  if(destination==='downloads'&&downloads){
    await downloads.saveAsync(exportName(result,format),transcriptMime(format),exportText(result,format,timestamps));
    return true;
  }
  if(!folder)throw Error('This Expo Go test needs a folder. Direct Downloads saving is available in the native Android build.');
  const uri=await FS.StorageAccessFramework.createFileAsync(folder,exportName(result,format),format==='json'?'application/json':'text/plain');
  try{await FS.writeAsStringAsync(uri,exportText(result,format,timestamps));}catch(error){await FS.deleteAsync(uri,{idempotent:true}).catch(()=>{});throw error;}
  return true;
}
