import {createContext,useCallback,useContext,useEffect,useRef,useState,type PropsWithChildren} from 'react';
import {AppState,Keyboard,Linking,Platform,Share,View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import {WebView} from 'react-native-webview';
import {router} from 'expo-router';
import {allowedNavigation as allowed} from '../navigation-policy';
import {probeScript} from '../probe-script';
import {sharedVideo,validTranscript,exportText,type Transcript,type Format} from '../transcript';
import {chooseFolder,removeLegacyTranscript,saveFile,shareFile,ExportError,type DownloadReceipt} from '../storage';
import {defaults,readPreferences,type Preferences} from '../preferences';
type Phase='empty'|'loading'|'success'|'error';

function useModel(){
  const [prefs,setPrefs]=useState(defaults),[ready,setReady]=useState(false);
  const [input,setInput]=useState(''),[result,setResult]=useState<Transcript|null>(null);
  const [phase,setPhase]=useState<Phase>('empty'),[message,setMessage]=useState(''),[working,setWorking]=useState(false);
  const [format,setFormat]=useState<Format>('txt');
  const [video,setVideo]=useState<{id:string;url:string;session:number;index:number}|null>(null);
  const [canRestore,setCanRestore]=useState(false);
  const [downloadReceipt,setDownloadReceipt]=useState<(DownloadReceipt&{location:string})|null>(null);
  const dismissDownloadReceipt=useCallback(()=>setDownloadReceipt(null),[]);
  const [actionKind,setActionKind]=useState<string|null>(null);
  const cached=useRef<{result:Transcript;format:Format;language:string}|null>(null);
  useEffect(()=>{if(result&&phase==='success')cached.current={result,format,language:cached.current?.result===result?cached.current.language:prefs.language};},[result,phase,format,prefs.language]);
  const web=useRef<WebView<object>>(null),generation=useRef(0),pending=useRef(false),started=useRef(false),locked=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const preferenceWrites=useRef<Promise<unknown>>(Promise.resolve());
  useEffect(()=>{let active=true;void(async()=>{
    try{
      const raw=await AsyncStorage.getItem('preferences-v2')??await AsyncStorage.getItem('preferences-v1');
      const loaded=readPreferences(raw?JSON.parse(raw):null);
      await removeLegacyTranscript();
      if(active){setPrefs(loaded);setFormat(loaded.format);}
    }catch{if(active)setMessage('Some saved settings could not be restored.');}
    finally{if(active)setReady(true);}
  })();return()=>{active=false;clearTimeout(timer.current);};},[]);
  useEffect(()=>{if(!ready)return;
    preferenceWrites.current=preferenceWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem('preferences-v2',JSON.stringify(prefs))).catch(()=>setMessage('Preferences could not be saved on this device.'));
  },[ready,prefs]);
  const updatePrefs=useCallback((patch:Partial<Preferences>)=>setPrefs(p=>({...p,...patch})),[]);
  const cancel=useCallback(()=>{generation.current++;pending.current=false;clearTimeout(timer.current);web.current?.injectJavaScript('window.__transcriptAbort?.abort(); true;');setVideo(null);setPhase('empty');setMessage('');},[]);
  const open=useCallback((text:string,index=-1)=>{
    if(!ready||locked.current)return;
    cancel();setInput(text);
    try{
      const next=sharedVideo(text);
      const previous=cached.current;
      if(previous&&previous.result.videoId===next.id&&(index===previous.result.selectedIndex||(index===-1&&previous.language===prefs.language))){
        setInput(next.url);setResult(previous.result);setFormat(previous.format);setPhase('success');setMessage('');Keyboard.dismiss();return;
      }
      setResult(null);
      if(Platform.OS==='web'){setPhase('error');setMessage('Caption retrieval runs in the Android or iOS app.');return;}
      started.current=false;setInput(next.url);if(index===-1)setFormat(prefs.format);setVideo({...next,session:generation.current,index});setPhase('loading');setMessage('');Keyboard.dismiss();
      timer.current=setTimeout(()=>{pending.current=false;generation.current++;setVideo(null);setPhase('error');setMessage('YouTube took too long to respond. Check your connection and try again.');},25000);
    }catch{setPhase('error');setMessage('Paste one supported YouTube video URL, then try again.');}
  },[cancel,ready,prefs.format,prefs.language]);
  useEffect(()=>{
    if(!ready||Platform.OS!=='android')return;
    const receive=()=>{try{
      const data=Sharing.getSharedPayloads();if(!data.length)return;
      if(locked.current)return; // Keep the payload until the current system export returns.
      Sharing.clearSharedPayloads();
      const text=data.filter(p=>p.shareType==='text'||p.shareType==='url').map(p=>p.value).join('\n');
      router.replace('/');open(text);
    }catch{/* Expo Go does not register the native receiver. */}};
    receive();const state=AppState.addEventListener('change',v=>{if(v==='active')receive();});const link=Linking.addEventListener('url',receive);
    return()=>{state.remove();link.remove();};
  },[ready,open,working]);
  function check(){
    if(!video||video.session!==generation.current||!web.current||started.current)return;
    started.current=true;pending.current=true;
    const language=prefs.language==='auto'?(Intl.DateTimeFormat().resolvedOptions().locale||'en'):prefs.language;
    web.current.injectJavaScript(probeScript(video.id,video.session,video.index,language,true));
  }
  async function action(kind:string,task:()=>Promise<void>){
    if(locked.current)return;locked.current=true;setWorking(true);setActionKind(kind);setMessage('');
    try{await task();}catch(error){setMessage(error instanceof ExportError?error.message:'The action could not be completed. Please try again.');}
    finally{locked.current=false;setWorking(false);setActionKind(null);}
  }
  const editInput=(text:string)=>{if(locked.current)return;if(text.length>8192){setMessage('Paste a video link rather than the full text.');return;}setInput(text.replace(/[\r\n]+/g,' '));if(!text.trim()){setCanRestore(!!cached.current);cancel();}};
  const restorePrevious=()=>{const previous=cached.current;if(previous)open(`https://www.youtube.com/watch?v=${previous.result.videoId}`,previous.result.selectedIndex);};
  const paste=async()=>{
    if(locked.current)return;
    try{
      const text=await Clipboard.getStringAsync();
      if(!text.trim()){setMessage('The clipboard is empty.');return;}
      if(text.length>8192){setMessage('Paste a video link rather than the full text.');return;}
      let url:string;try{url=sharedVideo(text).url;}catch{setMessage('The clipboard does not contain one supported YouTube video link.');return;}
      editInput(url);setMessage('');Keyboard.dismiss();
    }catch{setMessage('Could not read the clipboard. Paste a video link into the field instead.');}
  };
  const copy=()=>action('copy',async()=>{if(!result)return;await Clipboard.setStringAsync(exportText(result,format,prefs.timestamps));});
  const download=()=>action('download',async()=>{if(!result)return;const saved=await saveFile(result,format,prefs.timestamps,prefs.folder);if(saved)setDownloadReceipt({...saved,location:prefs.folder?'your selected folder':'Downloads/Relay'});});
  const share=(method:'text'|'file')=>action('share',async()=>{
    if(!result)return;
    if(method==='file'){await shareFile(result,format,prefs.timestamps);return;}
    const text=exportText(result,format,prefs.timestamps);
    if(new TextEncoder().encode(text).length>200000)throw new ExportError('This transcript is too long to share as text. Choose Share as file instead.');
    await Share.share({message:text,title:result.title});
  });
  const changeFolder=()=>action('folder',async()=>{try{const folder=await chooseFolder();if(folder)updatePrefs({folder});}catch{throw new ExportError('The folder picker could not open. Please try again.');}});
  const chooseTrack=(index:number)=>{if(result)open(`https://www.youtube.com/watch?v=${result.videoId}`,index);};
  const engine=video&&Platform.OS!=='web'?<View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{position:'absolute',width:'100%',height:600,opacity:0,zIndex:-1,overflow:'hidden'}}>
    <WebView<object> key={video.session} ref={web} source={{uri:video.url}} incognito sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} mediaPlaybackRequiresUserAction allowsFullscreenVideo={false} setSupportMultipleWindows={false}
      injectedJavaScriptBeforeContentLoaded={"document.addEventListener('play',event=>{event.target.pause?.();},true); true;"}
      // Route every navigation through our strict allowlist: WebView's originWhitelist
      // otherwise delegates rejected URLs to Linking.openURL before our callback.
      originWhitelist={['*']}
      onOpenWindow={()=>{ /* Caption retrieval never opens a new window. */ }}
      onShouldStartLoadWithRequest={e=>allowed(e.url)} onLoadEnd={check}
      onError={()=>{if(video.session!==generation.current)return;cancel();setPhase('error');setMessage('Could not connect to YouTube. Check your connection and try again.');}}
      onMessage={e=>{
        if(!pending.current||e.nativeEvent.data.length>8*1024*1024||!allowed(e.nativeEvent.url))return;
        try{
          const data=JSON.parse(e.nativeEvent.data);if(data.requestId!==generation.current||typeof data.message!=='string')return;
          if(data.ok&&!validTranscript(data,video.id))throw Error();
          pending.current=false;clearTimeout(timer.current);setVideo(null);
          if(!data.ok){setPhase('error');setMessage(data.message.slice(0,250));return;}
          setResult({videoId:data.videoId,title:data.title,language:data.language,selectedIndex:data.selectedIndex,captionTracks:data.captionTracks,cues:data.cues});
          setCanRestore(true);setPhase('success');setMessage('');
        }catch{cancel();setPhase('error');setMessage('The caption response could not be read. Please try again.');}
      }}/>
  </View>:null;
  return {downloadReceipt,dismissDownloadReceipt,prefs,updatePrefs,ready,input,setInput:editInput,canRestore,restorePrevious,result,phase,message,working,actionKind,format,setFormat,open,cancel,paste,copy,download,share,changeFolder,chooseTrack,engine};
}
type Model=ReturnType<typeof useModel>;
const Context=createContext<Model|null>(null);
export function ModelProvider({children}:PropsWithChildren){const model=useModel();return <Context.Provider value={model}>{children}{model.engine}</Context.Provider>;}
export function useRelay(){const model=useContext(Context);if(!model)throw Error('Relay provider missing');return model;}
