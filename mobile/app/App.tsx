import {useEffect, useRef, useState} from 'react';
import {Button, Platform, PlatformColor, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {WebView} from 'react-native-webview';
import {youtubeLink} from '../feasibility/core.mjs';
import {probeScript} from './probe-script';

const background=Platform.OS==='ios'?PlatformColor('systemBackground'):PlatformColor('?android:attr/colorBackground');
const foreground=Platform.OS==='ios'?PlatformColor('label'):PlatformColor('?android:attr/textColorPrimary');
const secondary=Platform.OS==='ios'?PlatformColor('secondaryLabel'):PlatformColor('?android:attr/textColorSecondary');
function allowed(address:string) {
  try {const u=new URL(address);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['www.youtube.com','m.youtube.com','youtube.com','consent.youtube.com'].includes(u.hostname);}catch{return false;}
}
export default function App() {
  const scheme=useColorScheme();
  const [input,setInput]=useState('');
  const [video,setVideo]=useState<{id:string;url:string}|null>(null);
  const [status,setStatus]=useState('Paste a public YouTube link to test caption access on this phone.');
  const [busy,setBusy]=useState(false);
  const web=useRef<WebView<object>>(null);
  const request=useRef(0);
  const deadline=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const cancel=()=>{request.current++;clearTimeout(deadline.current);setBusy(false);};
  useEffect(()=>()=>{request.current++;clearTimeout(deadline.current);},[]);
  function open() {
    cancel();
    try {const next=youtubeLink(input);setVideo(null);setVideo(next);setStatus('Use the visible YouTube page normally, then tap Check captions.');}
    catch(error){setStatus((error as Error).message);}
  }
  function check() {
    if(!video||!web.current)return;
    cancel();const id=request.current;setBusy(true);setStatus('Checking caption access…');
    deadline.current=setTimeout(()=>{request.current++;setBusy(false);setStatus('No response from the page. Wait for the video to load and try again.');},18000);
    web.current.injectJavaScript(probeScript(video.id,id));
  }
  return <SafeAreaProvider><SafeAreaView style={styles.screen}>
    <StatusBar style={scheme==='dark'?'light':'dark'}/>
    <ScrollView style={styles.controls} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Transcript Download Lab</Text>
      <Text style={styles.secondary}>By Halim Mouaziz · device feasibility test</Text>
      <Text style={styles.label}>YouTube video link</Text>
      <TextInput accessibilityLabel="YouTube video link" style={styles.input} value={input} onChangeText={setInput} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://youtu.be/…" placeholderTextColor={secondary}/>
      <View style={styles.actions}><Button title="Open video" onPress={open}/><Button title="Check captions" onPress={check} disabled={!video||busy}/></View>
      <Text accessibilityLiveRegion="polite" style={styles.text}>{status}</Text>
      <Text style={styles.secondary}>This test reads existing captions directly from YouTube. It does not export files or generate transcripts yet. Nothing is sent to the developer.</Text>
      {video&&<Button title="Close video" onPress={()=>{cancel();setVideo(null);setStatus('Video session closed.');}}/>}
    </ScrollView>
    {video&&<WebView<object> key={video.url} ref={web} style={styles.web} source={{uri:video.url}} incognito sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} mediaPlaybackRequiresUserAction allowsFullscreenVideo={false} setSupportMultipleWindows={false}
      originWhitelist={['https://youtube.com','https://*.youtube.com']}
      onShouldStartLoadWithRequest={event=>allowed(event.url)}
      onError={()=>{cancel();setStatus('Could not load YouTube. Check the connection and retry.');}}
      onMessage={event=>{
        if(event.nativeEvent.data.length>4096||!allowed(event.nativeEvent.url))return;
        try {const data=JSON.parse(event.nativeEvent.data);if(data.requestId!==request.current||typeof data.message!=='string')return;clearTimeout(deadline.current);request.current++;setBusy(false);setStatus(data.message.slice(0,250)+(data.ok&&Number.isInteger(data.segments)?` ${data.segments} segments (${String(data.language).slice(0,24)}).`:''));}catch{/* Ignore unrelated page messages. */}
      }}/> }
  </SafeAreaView></SafeAreaProvider>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:background},controls:{flexGrow:0,maxHeight:'55%'},content:{padding:20,gap:12},heading:{fontSize:24,fontWeight:'600',color:foreground},label:{fontSize:16,color:foreground},text:{fontSize:16,color:foreground},secondary:{fontSize:14,color:secondary},input:{borderWidth:1,borderColor:secondary,padding:12,fontSize:16,color:foreground},actions:{flexDirection:'row',justifyContent:'space-between',gap:12},web:{flex:1}});
