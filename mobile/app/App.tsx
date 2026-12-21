import {useCallback,useEffect,useRef,useState} from 'react';
import {ActivityIndicator,AppState,Button,Keyboard,Linking,Platform,PlatformColor,ScrollView,Share,StyleSheet,Switch,Text,TextInput,View,useColorScheme} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {WebView} from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import {probeScript} from './probe-script';
import {sharedVideo,validTranscript,exportText,type Transcript,type Format} from './transcript';
import {restore,retain,chooseFolder,shareFile,saveFile,destination} from './storage';

type Preferences={language:string;timestamps:boolean;autoDownload:boolean;folder:string|null;format:Format};
const defaults:Preferences={language:Intl.DateTimeFormat().resolvedOptions().locale||'en',timestamps:false,autoDownload:false,folder:null,format:'txt'};
function allowed(address:string) {
  try{const u=new URL(address);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['www.youtube.com','m.youtube.com','youtube.com','consent.youtube.com'].includes(u.hostname);}catch{return false;}
}
export default function App(){
  const dark=useColorScheme()==='dark';
  const background=Platform.OS==='ios'?PlatformColor('systemBackground'):(dark?'#121212':'#ffffff');
  const foreground=Platform.OS==='ios'?PlatformColor('label'):(dark?'#f5f5f5':'#171717');
  const secondary=Platform.OS==='ios'?PlatformColor('secondaryLabel'):(dark?'#c4c4c4':'#555555');
  const styles=makeStyles(background,foreground,secondary);
  const [ready,setReady]=useState(false);
  const [input,setInput]=useState('');
  const [video,setVideo]=useState<{id:string;url:string;session:number}|null>(null);
  const [result,setResult]=useState<Transcript|null>(null);
  const [prefs,setPrefs]=useState(defaults);
  const [status,setStatus]=useState('Paste a YouTube link to get its existing captions.');
  const [busy,setBusy]=useState(false);
  const [working,setWorking]=useState(false);
  const [spinner,setSpinner]=useState(false);
  const [settings,setSettings]=useState(false);
  const [languages,setLanguages]=useState(false);
  const web=useRef<WebView<object>>(null);
  const request=useRef(0);
  const pending=useRef(false);
  const autoStarted=useRef(false);
  const wantedTrack=useRef(-1);
  const deadline=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const alive=useRef(true);
  const cancel=useCallback(()=>{web.current?.injectJavaScript('window.__transcriptAbort?.abort(); true;');request.current++;pending.current=false;clearTimeout(deadline.current);setBusy(false);setSpinner(false);},[]);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;pending.current=false;clearTimeout(deadline.current);};},[]);
  useEffect(()=>{
    let active=true;
    void (async()=>{
      try{
        const [saved,raw]=await Promise.all([restore(),AsyncStorage.getItem('preferences-v1')]);
        if(!active)return;
        if(saved){setResult(saved);setStatus('Latest transcript restored.');}
        if(raw){const p=JSON.parse(raw);setPrefs({language:typeof p.language==='string'?p.language.slice(0,24):'en',timestamps:p.timestamps===true,autoDownload:Platform.OS==='android'&&p.autoDownload===true,folder:typeof p.folder==='string'?p.folder:null,format:['txt','srt','vtt','json'].includes(p.format)?p.format:'txt'});}
      }catch{if(active)setStatus('Could not restore saved data. You can still get a new transcript.');}
      finally{if(active)setReady(true);}
    })();
    return()=>{active=false;};
  },[]);
  useEffect(()=>{if(ready)void AsyncStorage.setItem('preferences-v1',JSON.stringify(prefs)).catch(()=>setStatus('Settings could not be saved.'));},[prefs,ready]);
  useEffect(()=>{if(!busy)return;const timer=setTimeout(()=>setSpinner(true),500);return()=>clearTimeout(timer);},[busy]);
  const open=useCallback((text:string,index=-1)=>{
    if(!ready)return;
    try{
      const next=sharedVideo(text);cancel();wantedTrack.current=index;autoStarted.current=false;setLanguages(false);
      setInput(next.url);setVideo({...next,session:request.current});setBusy(true);setStatus('Opening video…');Keyboard.dismiss();
      deadline.current=setTimeout(()=>{cancel();setStatus('YouTube took too long to load. Retry when the connection is available.');},25000);
    }catch(error){setStatus((error as Error).message);}
  },[cancel,ready]);
  useEffect(()=>{
    if(!ready||Platform.OS!=='android')return;
    const receive=()=>{
      try{
        const payloads=Sharing.getSharedPayloads();
        if(!payloads.length)return;
        Sharing.clearSharedPayloads();
        const text=payloads.filter(p=>p.shareType==='text'||p.shareType==='url').map(p=>p.value).join('\n');
        open(text);
      }catch{/* Expo Go does not register this app as a native share target. */}
    };
    receive();
    const state=AppState.addEventListener('change',value=>{if(value==='active')receive();});
    const link=Linking.addEventListener('url',receive);
    return()=>{state.remove();link.remove();};
  },[ready,open]);
  function check(index=wantedTrack.current){
    if(!video||!web.current||pending.current)return;
    cancel();const id=request.current;pending.current=true;setBusy(true);setStatus('Getting captions…');
    deadline.current=setTimeout(()=>{cancel();setStatus('Caption request timed out. You can retry.');},22000);
    web.current.injectJavaScript(probeScript(video.id,id,index,prefs.language,true));
  }
  async function action(task:()=>Promise<unknown>){
    if(working)return;setWorking(true);
    try{await task();}catch(error){setStatus((error as Error).message||'The action failed. Please try again.');}
    finally{if(alive.current)setWorking(false);}
  }
  async function download(value:Transcript,automatic=false){
    let folder=prefs.folder;
    if(destination==='picker'&&!folder){
      if(automatic)throw Error('Auto-download needs a download folder. Choose one in settings.');
      folder=await chooseFolder();if(!folder){setStatus('Download cancelled.');return;}
      setPrefs(p=>({...p,folder}));
    }
    if(await saveFile(value,prefs.format,prefs.timestamps,folder))setStatus(destination==='downloads'?'Transcript saved to Downloads.':'Transcript saved to your selected folder.');
  }
  const available=!!result&&!busy&&!working&&ready;
  return <SafeAreaProvider><SafeAreaView style={styles.screen}>
    <StatusBar style={dark?'light':'dark'}/>
    <ScrollView style={styles.controls} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Transcript Download</Text>
      <Text style={styles.secondary}>By Halim Mouaziz</Text>
      <TextInput accessibilityLabel="YouTube video link" style={styles.input} value={input} onChangeText={setInput} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="Paste a YouTube link" placeholderTextColor={secondary} editable={ready&&!working}/>
      <Button title="Get transcript" onPress={()=>open(input)} disabled={!ready||working||!input.trim()}/>
      <View style={styles.status}>{spinner&&<ActivityIndicator/>}<Text accessibilityLiveRegion="polite" style={styles.text}>{status}</Text></View>
      {busy&&<Button title="Cancel" onPress={()=>{cancel();setVideo(null);setStatus('Cancelled.');}}/>}
      {result&&<View style={styles.section}>
        <Text style={styles.title}>{result.title}</Text>
        <Text style={styles.secondary}>{result.language} · {result.cues.length} segments{busy?' · previous result':''}</Text>
        <Button title="Share transcript" disabled={!available} onPress={()=>void action(async()=>{
          const text=exportText(result,'txt',prefs.timestamps);
          // Large Android intent payloads can exceed the platform transaction limit.
          if(text.length>100000){await shareFile(result,'txt',prefs.timestamps);return;}
          await Share.share({message:text,title:result.title});
        })}/>
        <View style={styles.actions}>
          <Button title="Copy" disabled={!available} onPress={()=>void action(async()=>{await Clipboard.setStringAsync(exportText(result,'txt',prefs.timestamps));setStatus('Transcript copied with its source link.');})}/>
          <Button title={Platform.OS==='ios'?'Save to Files':'Download'} disabled={!available} onPress={()=>void action(()=>download(result))}/>
          <Button title="Share file" disabled={!available} onPress={()=>void action(()=>shareFile(result,prefs.format,prefs.timestamps))}/>
        </View>
        <Button title={languages?'Hide languages':'Caption language'} disabled={!available} onPress={()=>setLanguages(v=>!v)}/>
        {languages&&result.captionTracks.map(track=><Button key={track.index} title={`${track.index===result.selectedIndex?'✓ ':''}${track.label}${track.automatic?' · automatic':''}`} disabled={!available} onPress={()=>{
          setPrefs(p=>({...p,language:track.language}));setLanguages(false);
          if(video?.id===result.videoId)check(track.index);
          else open(`https://www.youtube.com/watch?v=${result.videoId}`,track.index);
        }}/>)}
        <Button title="Clear latest transcript" disabled={busy||working} onPress={()=>void action(async()=>{cancel();setVideo(null);await retain(null);setResult(null);setStatus('Latest transcript cleared. Exported files are kept.');})}/>
      </View>}
      {video&&!busy&&<View style={styles.actions}><Button title="Retry captions" disabled={working} onPress={()=>check()}/><Button title="Close video" onPress={()=>{cancel();setVideo(null);}}/></View>}
      <Button title={settings?'Hide settings':'Settings'} disabled={!ready||working||busy} onPress={()=>setSettings(v=>!v)}/>
      {settings&&<View style={styles.section}>
        <Text style={styles.label}>Download / file format</Text>
        <View style={styles.actions}>{(['txt','srt','vtt','json'] as Format[]).map(format=><Button key={format} title={`${prefs.format===format?'✓ ':''}${format.toUpperCase()}`} onPress={()=>setPrefs(p=>({...p,format}))}/>)}</View>
        <View style={styles.actions}><Text style={styles.text}>Timestamps in text</Text><Switch accessibilityLabel="Timestamps in text" value={prefs.timestamps} onValueChange={timestamps=>setPrefs(p=>({...p,timestamps}))}/></View>
        {Platform.OS==='android'&&<>
          {destination==='picker'&&<Button title={prefs.folder?'Change download folder (Expo Go)':'Choose download folder (Expo Go)'} onPress={()=>void action(async()=>{const folder=await chooseFolder();if(folder)setPrefs(p=>({...p,folder}));})}/>}
          <View style={styles.actions}><Text style={styles.text}>Auto-download</Text><Switch accessibilityLabel="Auto-download" value={prefs.autoDownload} onValueChange={value=>void action(async()=>{let folder=prefs.folder;if(value&&destination==='picker'&&!folder)folder=await chooseFolder();setPrefs(p=>({...p,folder,autoDownload:value&&(destination==='downloads'||!!folder)}));})}/></View>
        </>}
        <Text style={styles.secondary}>The latest transcript and preferences stay on this device. Clearing the latest transcript does not delete files you downloaded or shared.</Text>
      </View>}
      <Text style={styles.secondary}>Downloads existing captions; automatic captions may contain mistakes. Nothing is sent to the developer.</Text>
    </ScrollView>
    {video&&<WebView<object> key={video.session} ref={web} style={styles.web} source={{uri:video.url}} incognito sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} mediaPlaybackRequiresUserAction allowsFullscreenVideo={false} setSupportMultipleWindows={false}
      originWhitelist={['https://youtube.com','https://*.youtube.com']}
      onShouldStartLoadWithRequest={event=>allowed(event.url)}
      onLoadEnd={()=>{if(!autoStarted.current){autoStarted.current=true;check();}}}
      onError={()=>{autoStarted.current=true;cancel();setStatus('Could not load YouTube. Check your connection and reopen the link.');}}
      onMessage={event=>{
        if(!pending.current||event.nativeEvent.data.length>8*1024*1024||!allowed(event.nativeEvent.url))return;
        try{
          const data=JSON.parse(event.nativeEvent.data);
          if(data.requestId!==request.current||typeof data.message!=='string')return;
          if(data.ok&&!validTranscript(data,video.id))throw Error('YouTube returned an invalid transcript.');
          cancel();
          if(!data.ok){setStatus(data.message.slice(0,250));return;}
          const next:Transcript={videoId:data.videoId,title:data.title,language:data.language,selectedIndex:data.selectedIndex,captionTracks:data.captionTracks,cues:data.cues};
          setResult(next);setStatus(`Transcript ready · ${next.cues.length} segments.`);
          void retain(next).catch(()=>setStatus('Transcript ready, but it could not be retained on this device.'));
          if(prefs.autoDownload)void action(()=>download(next,true));
        }catch{cancel();setStatus('Could not read the transcript response. Please retry.');}
      }}/>}
  </SafeAreaView></SafeAreaProvider>;
}
function makeStyles(background:import('react-native').ColorValue,foreground:import('react-native').ColorValue,secondary:import('react-native').ColorValue){return StyleSheet.create({screen:{flex:1,backgroundColor:background},controls:{flex:1},content:{padding:20,gap:12},heading:{fontSize:24,fontWeight:'600',color:foreground},title:{fontSize:18,fontWeight:'600',color:foreground},label:{fontSize:16,color:foreground},text:{fontSize:16,color:foreground,flexShrink:1},secondary:{fontSize:14,color:secondary},input:{minHeight:48,backgroundColor:background,borderWidth:1,borderColor:secondary,padding:12,fontSize:16,color:foreground},actions:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8},status:{flexDirection:'row',gap:8,alignItems:'center',minHeight:24},section:{gap:12,borderTopWidth:StyleSheet.hairlineWidth,borderColor:secondary,paddingTop:12},web:{height:180,flex:0}});}
