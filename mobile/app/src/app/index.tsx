import {useEffect,useMemo,useState} from 'react';
import {ActivityIndicator,FlatList,Image,KeyboardAvoidingView,Platform,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import {DownloadConfirmation} from '../components/download-confirmation';
import {Entrance,CentreSpacer} from '../components/motion';
import {useRelay} from '../model';
import {Button,ChoiceSheet,Icon,IconButton,usePalette} from '../components/ui';
import {formats} from '../../preferences';
import {exportText,type Format} from '../../transcript';
function DelayedSpinner({color}:{color:string}){const [visible,setVisible]=useState(false);useEffect(()=>{const timer=setTimeout(()=>setVisible(true),500);return()=>clearTimeout(timer);},[]);return visible?<ActivityIndicator color={color}/>:null;}
export default function Main(){
  const m=useRelay(),p=usePalette();const [menu,setMenu]=useState<'format'|'language'|'share'|null>(null);
  const neutral=m.phase==='empty';
  const [availableHeight,setAvailableHeight]=useState(0),[contentHeight,setContentHeight]=useState(0);
  const loading=m.phase==='loading',success=m.phase==='success'&&!!m.result;
  const preview=useMemo(()=>{
    if(!m.result)return [];
    const lines=exportText(m.result,m.format,m.prefs.timestamps).replace(/\r\n/g,'\n').split('\n');
    const chunks:string[]=[];
    for(let i=0;i<lines.length;i+=30)chunks.push(lines.slice(i,i+30).join('\n'));
    return chunks;
  },[m.result,m.format,m.prefs.timestamps]);
  const track=m.result?.captionTracks.find(t=>t.index===m.result?.selectedIndex);
  const disabled=loading||!m.ready;
  return <SafeAreaView style={[s.screen,{backgroundColor:p.bg}]}><KeyboardAvoidingView pointerEvents={m.working?'none':'auto'} style={s.screen} behavior={Platform.OS==='ios'?'padding':undefined}>
    <View style={s.header}><Image source={require('../../assets/relay-logo.png')} style={s.logo} accessibilityLabel="Relay logo"/><Text accessibilityRole="header" style={[s.heading,{color:p.fg}]}>Relay</Text><IconButton name="settings" label="Settings" onPress={()=>router.push('/settings')}/></View>
    <ScrollView style={success?s.topSuccess:s.topEmpty} onLayout={event=>setAvailableHeight(event.nativeEvent.layout.height)} contentContainerStyle={s.topContent} keyboardShouldPersistTaps="handled">
      <CentreSpacer centred={neutral||m.phase==='error'} available={availableHeight} content={contentHeight}/>
      <View onLayout={event=>setContentHeight(event.nativeEvent.layout.height)} style={{gap:12}}>
      <View style={[s.inputRow,{borderColor:p.border}]}><Icon name="link" color={p.muted}/><TextInput accessibilityLabel="Video URL" style={[s.input,{color:p.fg}]} value={m.input} onChangeText={m.setInput} placeholder="Paste a video URL" placeholderTextColor={p.muted} autoCapitalize="none" autoCorrect={false} keyboardType="url" multiline={false} maxLength={8192} disableFullscreenUI editable={!disabled}/><IconButton name="clipboard" label="Paste from clipboard" disabled={disabled} onPress={()=>void m.paste()}/>{!!m.input&&<IconButton name="x" label="Clear URL" disabled={!m.ready} onPress={()=>m.setInput('')}/>}</View>
      <Button label="Get transcript" primary disabled={disabled||!m.input.trim()} onPress={()=>{m.open(m.input);}}/>
      {loading&&<View style={s.loading}><DelayedSpinner color={p.accent}/><Text style={{color:p.muted,flex:1}}>Retrieving transcript…</Text><IconButton name="x" label="Cancel retrieval" onPress={m.cancel}/></View>}
      {!!m.message&&!success&&<Text accessibilityLiveRegion="polite" style={[s.message,{color:m.phase==='error'?p.error:p.muted}]}>{m.message}</Text>}
      {neutral&&!m.input.trim()&&m.canRestore&&<Button label="Restore previous transcript" icon="rotate-ccw" onPress={m.restorePrevious}/>}
      {m.phase==='empty'&&!m.message&&<Text style={[s.message,{color:p.muted}]}>Paste a video URL to retrieve its existing captions.</Text>}
      {success&&m.result&&<View style={[s.metadata,{borderColor:p.border}]}>
        {!!m.result.title&&<Text selectable style={[s.title,{color:p.fg}]}>{m.result.title}</Text>}
        <View style={s.metaRow}><Text style={{color:p.muted,fontSize:15,flex:1}}>{m.result.cues.length} segments</Text><Button endIcon="chevron-down" label={`${track?.label||m.result.language}${track?.automatic&&!/auto/i.test(track.label)?' · automatic':''}`} onPress={()=>setMenu('language')} style={{borderWidth:0,flexShrink:1}}/></View>
      </View>}
      </View>
    </ScrollView>
    {success&&<>
      <Entrance style={{flex:1,minHeight:60}}>
      <FlatList key={m.format} style={[s.preview,{backgroundColor:p.panel}]} contentContainerStyle={{padding:12}} data={preview} keyExtractor={(_,i)=>String(i)} initialNumToRender={5} maxToRenderPerBatch={5} renderItem={({item})=><Text selectable style={{fontSize:16,lineHeight:24,color:p.fg,fontFamily:m.format==='txt'?undefined:Platform.OS==='ios'?'Menlo':'monospace'}}>{item}</Text>} accessibilityLabel="Transcript preview"/>
      </Entrance>
      <View style={s.footer}><View style={s.metaRow}><Text style={{color:p.muted,fontSize:16,flex:1}}>Format</Text><Button endIcon="chevron-down" label={formats.find(f=>f.value===m.format)!.label} onPress={()=>setMenu('format')}/></View>
        <View style={s.exports}><Button label="Copy" busy={m.actionKind==='copy'} icon="copy" primary onPress={()=>void m.copy()} style={s.export}/><Button label="Download" busy={m.actionKind==='download'} icon="download" primary onPress={()=>void m.download()} style={s.export}/><Button label="Share" busy={m.actionKind==='share'} icon="share-2" onPress={()=>setMenu('share')} style={s.export}/></View>
        {!!m.message&&<Text accessibilityLiveRegion="polite" style={{color:p.muted,fontSize:13,lineHeight:18}}>{m.message}</Text>}
      </View>
    </>}
    {m.downloadReceipt&&<DownloadConfirmation receipt={m.downloadReceipt} onClose={m.dismissDownloadReceipt}/>}
    {menu&&<ChoiceSheet title={menu==='format'?'Export format':menu==='language'?'Caption language':'Share transcript'} value={menu==='format'?m.format:menu==='language'?String(m.result?.selectedIndex):undefined} choices={menu==='format'?formats:menu==='language'?(m.result?.captionTracks.map(t=>({value:String(t.index),label:t.label+(t.automatic&&!/auto/i.test(t.label)?' · automatic':'')}))||[]):[{value:'text',label:'Share as text'},{value:'file',label:'Share as file'}]} onClose={()=>setMenu(null)} onSelect={value=>{if(menu==='format')m.setFormat(value as Format);else if(menu==='language'){m.chooseTrack(Number(value));}else void m.share(value as 'text'|'file');}}/>}
  </KeyboardAvoidingView></SafeAreaView>;
}
const s=StyleSheet.create({screen:{flex:1,minHeight:0},header:{flexDirection:'row',alignItems:'center',paddingHorizontal:16,minHeight:56,gap:10},heading:{fontSize:20,fontWeight:'600',flex:1},logo:{width:28,height:28},topSuccess:{flexGrow:0,flexShrink:1,maxHeight:'43%'},topEmpty:{flex:1},topContent:{paddingHorizontal:16,gap:12,paddingTop:8},inputRow:{flexDirection:'row',alignItems:'center',borderWidth:1,borderRadius:8,paddingLeft:12,gap:8,height:56,overflow:'hidden'},input:{flex:1,flexShrink:1,fontSize:16,height:48,minWidth:0},message:{fontSize:14,lineHeight:20},loading:{flexDirection:'row',alignItems:'center',gap:8},metadata:{borderTopWidth:1,paddingTop:16,gap:6,marginTop:4},title:{fontSize:18,lineHeight:25},metaRow:{flexDirection:'row',alignItems:'center',gap:8},preview:{flex:1,minHeight:60,marginHorizontal:16,borderRadius:8},footer:{paddingHorizontal:16,paddingTop:8,gap:8},exports:{flexDirection:'row',gap:8},export:{flex:1,minHeight:76,paddingHorizontal:4},privacy:{fontSize:12,lineHeight:17,textAlign:'center',paddingHorizontal:16,paddingVertical:12}});
