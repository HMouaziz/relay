import {useState} from 'react';
import {Platform,Pressable,ScrollView,StyleSheet,Switch,Text,TextInput,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import Constants from 'expo-constants';
import {useRelay,privacy} from '../model';
import {Button,ChoiceSheet,Icon,IconButton,usePalette} from '../components/ui';
import {Entrance} from '../components/motion';
import {formats,folderLabel,type Appearance} from '../../preferences';
import type {Format} from '../../transcript';
import {destination} from '../../storage';
function Row({label,value,onPress,children,expanded}:{label:string;value?:string;onPress?:()=>void;children?:React.ReactNode;expanded?:boolean}){
 const p=usePalette();
 return <Pressable accessibilityRole={onPress?'button':undefined} accessibilityLabel={onPress?`${label}${value?' '+value:''}`:undefined} accessibilityState={expanded===undefined?undefined:{expanded}} onPress={onPress} disabled={!onPress} style={[s.row,{borderColor:p.border}]}>
   <View style={{flex:1,gap:6}}><Text style={[s.label,{color:p.fg}]}>{label}</Text>{value!==undefined&&<Text style={[s.value,{color:p.muted}]}>{value}</Text>}</View>
   {children||(onPress?<Icon name={expanded?'chevron-up':'chevron-right'} color={p.muted}/>:null)}
 </Pressable>;
}
export default function Settings(){
 const m=useRelay(),p=usePalette();
 const [menu,setMenu]=useState<'format'|'language'|'appearance'|null>(null);
 const [custom,setCustom]=useState(''),[customError,setCustomError]=useState(''),[details,setDetails]=useState(false);
 const languages=[{value:'auto',label:'Automatic (device language)'},{value:'en',label:'English'},{value:'fr',label:'French'},{value:'ar',label:'Arabic'},{value:'es',label:'Spanish'},{value:'de',label:'German'},{value:'pt',label:'Portuguese'},{value:'it',label:'Italian'},{value:'ja',label:'Japanese'},{value:'ko',label:'Korean'},{value:'zh',label:'Chinese'},{value:'hi',label:'Hindi'}];
 const languageLabel=languages.find(l=>l.value===m.prefs.language)?.label||m.prefs.language;
 const themes=[{value:'system',label:'System'},{value:'light',label:'Light'},{value:'dark',label:'Dark'}];
 return <SafeAreaView style={[s.screen,{backgroundColor:p.bg}]}>
   <View style={s.header}><IconButton label="Back" name="arrow-left" onPress={()=>router.back()}/><Text accessibilityRole="header" style={{fontSize:20,color:p.fg}}>Settings</Text></View>
   <ScrollView contentContainerStyle={{paddingHorizontal:16,paddingBottom:32}} keyboardShouldPersistTaps="handled">
     <Text style={[s.section,{color:p.muted}]}>Export</Text>
     <Row label="Default output format" value={formats.find(f=>f.value===m.prefs.format)!.label} onPress={()=>setMenu('format')}/>
     <Row label="Include timestamps">
       <Switch style={{minHeight:48,minWidth:48}} accessibilityLabel="Include timestamps" value={m.prefs.timestamps} onValueChange={timestamps=>m.updatePrefs({timestamps})} thumbColor={m.prefs.timestamps?p.accent:p.muted} trackColor={{false:p.border,true:p.accentTrack}} ios_backgroundColor={p.border}/>
     </Row>
     <Row label="Preferred caption language" value={languageLabel} onPress={()=>setMenu('language')}/>
     <View style={[s.row,{borderColor:p.border,flexDirection:'column',alignItems:'stretch'}]}>
       <Text style={[s.label,{color:p.fg}]}>Download location</Text>
       <Text style={[s.value,{color:p.muted}]}>{Platform.OS==='ios'?'Choose Save to Files when exporting':folderLabel(m.prefs.folder)}</Text>
       {Platform.OS==='android'&&<View style={{gap:8}}>
         <Button label="Change location" icon="folder" disabled={m.working} onPress={()=>void m.changeFolder()}/>
         {m.prefs.folder&&<Button label="Use default Downloads/Relay" onPress={()=>m.updatePrefs({folder:null})}/>}
       </View>}
     </View>
     <Text style={[s.section,{color:p.muted}]}>Appearance</Text>
     <Row label="Theme" value={themes.find(t=>t.value===m.prefs.appearance)!.label} onPress={()=>setMenu('appearance')}/>
     <Text style={[s.section,{color:p.muted}]}>About</Text>
     <Row label="Relay" value={`Version ${Constants.expoConfig?.version||'0.2.0'}\nBy Halim Mouaziz`}/>
     <Row label="Privacy and help" expanded={details} onPress={()=>setDetails(value=>!value)}/>
     {details&&<Entrance style={{paddingTop:16,gap:12}}>
       <Text style={[s.help,{color:p.muted}]}>{privacy}</Text>
       <Text style={[s.help,{color:p.muted}]}>Preferences stay on this device. The last successful transcript stays in memory so an accidental clear can be undone. No transcript history is stored.</Text>
       <Text style={[s.help,{color:p.muted}]}>New downloads use unique names; existing files are kept.</Text>
       {Platform.OS==='android'&&destination==='picker'&&<Text style={[s.help,{color:p.muted}]}>Choose a folder once for this Expo Go test. The installed Android app can save directly to Downloads/Relay.</Text>}
     </Entrance>}
     {!!m.message&&<Text accessibilityLiveRegion="polite" style={{color:p.muted,paddingTop:16}}>{m.message}</Text>}
   </ScrollView>
   {menu&&<ChoiceSheet title={menu==='format'?'Default output format':menu==='language'?'Preferred caption language':'Theme'} choices={menu==='format'?formats:menu==='language'?languages:themes} value={menu==='format'?m.prefs.format:menu==='language'?m.prefs.language:m.prefs.appearance} onClose={()=>setMenu(null)} onSelect={value=>{if(menu==='format')m.updatePrefs({format:value as Format});else if(menu==='language')m.updatePrefs({language:value});else m.updatePrefs({appearance:value as Appearance});}}>
     {menu==='language'&&<View style={[s.row,{borderColor:p.border,flexDirection:'column',alignItems:'stretch'}]}>
       <Text style={[s.label,{color:p.fg}]}>Other language</Text>
       <Text style={{color:p.muted,fontSize:14}}>Use a language code, such as en-GB or nl.</Text>
       <View style={{flexDirection:'row',gap:8}}>
         <TextInput accessibilityLabel="Preferred language code" placeholder="Language code" placeholderTextColor={p.muted} value={custom} onChangeText={setCustom} autoCapitalize="none" style={{flex:1,minHeight:48,borderWidth:1,borderRadius:8,borderColor:p.border,color:p.fg,padding:10}}/>
         <Button label="Apply" disabled={!custom.trim()} onPress={()=>{const code=custom.trim();if(!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(code)){setCustomError('Enter a valid language code, for example en-GB.');return;}m.updatePrefs({language:code});setCustomError('');setCustom('');setMenu(null);}}/>
       </View>
       {!!customError&&<Text style={{color:p.error}}>{customError}</Text>}
     </View>}
   </ChoiceSheet>}
 </SafeAreaView>;
}
const s=StyleSheet.create({screen:{flex:1},header:{flexDirection:'row',alignItems:'center',paddingHorizontal:8,minHeight:56,gap:4},section:{fontSize:16,marginTop:24,marginBottom:4},row:{minHeight:76,paddingVertical:20,borderBottomWidth:StyleSheet.hairlineWidth,flexDirection:'row',alignItems:'center',gap:12},label:{fontSize:17},value:{fontSize:16,lineHeight:24},help:{fontSize:14,lineHeight:21}});
