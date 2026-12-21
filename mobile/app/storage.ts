import {requireOptionalNativeModule} from 'expo';
import {downloadDestination,transcriptMime} from './download-policy';
import * as FS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {Platform} from 'react-native';
import {exportName,exportText,type Transcript,type Format} from './transcript';
type DownloadsModule={supported:boolean;saveAsync(name:string,mimeType:string,text:string):Promise<string>};
const downloads=Platform.OS==='android'?requireOptionalNativeModule<DownloadsModule>('TranscriptDownloads'):null;
export const destination=downloadDestination(Platform.OS,downloads?.supported===true);
export class ExportError extends Error {}
let sequence=0;
export function uniqueDownloadName(name:string):string {const dot=name.lastIndexOf('.');return `${name.slice(0,dot)} (${Date.now()}-${++sequence})${name.slice(dot)}`;}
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
export async function saveFile(result:Transcript,format:Format,timestamps:boolean,folder:string|null):Promise<string> {
  const name=uniqueDownloadName(exportName(result,format)),text=exportText(result,format,timestamps);
  if(Platform.OS!=='android'){await shareFile(result,format,timestamps);return '';}
  if(folder){
    let uri:string|undefined;
    try{
      // SAF providers create a new document and handle collisions; no existing file is opened for writing.
      await FS.StorageAccessFramework.readDirectoryAsync(folder);
      uri=await FS.StorageAccessFramework.createFileAsync(folder,name,transcriptMime(format));
      await FS.writeAsStringAsync(uri,text);
      return name;
    }catch{
      if(uri)await FS.deleteAsync(uri,{idempotent:true}).catch(()=>{});
      throw new ExportError('Could not save to this folder. Check available space or choose a folder again in Settings.');
    }
  }
  if(destination==='downloads'&&downloads){
    try{await downloads.saveAsync(name,transcriptMime(format),text);return name;}
    catch{throw new ExportError('Could not save to Downloads/Relay. Check free space or choose another folder in Settings.');}
  }
  throw new ExportError('Choose a download folder in Settings for this test build. Direct Downloads saving needs the installed Android app.');
}
