import {requireOptionalNativeModule} from 'expo';
import {downloadDestination,transcriptMime} from './download-policy';
import * as FS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {Platform} from 'react-native';
import {exportName,exportText,type Transcript,type Format} from './transcript';
export type DownloadReceipt={name:string;uri:string;existing:boolean};
type DownloadsModule={supported:boolean;saveOnceAsync?:(name:string,mimeType:string,text:string,folder:string|null)=>Promise<DownloadReceipt>};
const downloads=Platform.OS==='android'?requireOptionalNativeModule<DownloadsModule>('TranscriptDownloads'):null;
export const destination=downloadDestination(Platform.OS,downloads?.supported===true);
export class ExportError extends Error {}
export async function removeLegacyTranscript(){
  if(Platform.OS!=='web')await FS.deleteAsync(FS.documentDirectory+'latest-transcript.json',{idempotent:true});
}
export async function chooseFolder():Promise<string|null> {
  const permission=await FS.StorageAccessFramework.requestDirectoryPermissionsAsync();
  return permission.granted?permission.directoryUri:null;
}
export async function shareFile(result:Transcript,format:Format,timestamps:boolean) {
  if(!await Sharing.isAvailableAsync())throw new ExportError('File sharing is unavailable on this device. Try Copy instead.');
  const directory=FS.cacheDirectory+'exports/';
  await FS.makeDirectoryAsync(directory,{intermediates:true});
  // Cache files expire with OS cache cleanup; unique names avoid replacing an in-use share.
  const uri=directory+Date.now()+'-'+encodeURIComponent(exportName(result,format));
  await FS.writeAsStringAsync(uri,exportText(result,format,timestamps));
  await Sharing.shareAsync(uri,{dialogTitle:'Share transcript',...(Platform.OS==='android'?{mimeType:transcriptMime(format)}:{})});
}
export async function saveFile(result:Transcript,format:Format,timestamps:boolean,folder:string|null):Promise<DownloadReceipt|null> {
  if(Platform.OS!=='android'){await shareFile(result,format,timestamps);return null;}
  if(!downloads?.saveOnceAsync)throw new ExportError('Install the updated Relay APK to save with duplicate protection. Copy and Share are still available.');
  if(!folder&&destination!=='downloads')throw new ExportError('Choose a download folder in Settings for this Android version.');
  const base=exportName(result,format);
  const name=timestamps&&(format==='txt'||format==='csv')?base.replace(/(\.[^.]+)$/, ' - timestamps$1'):base;
  try{return await downloads.saveOnceAsync(name,transcriptMime(format),exportText(result,format,timestamps),folder);}
  catch{throw new ExportError(folder?'Could not save to this folder. Check access and free space, or choose a folder again in Settings.':'Could not save to Downloads/Relay. Check free space or choose another folder in Settings.');}
}
