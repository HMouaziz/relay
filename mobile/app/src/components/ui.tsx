import {Modal,Pressable,ScrollView,StyleSheet,Text,View,useColorScheme,type ViewStyle} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import {useRelay} from '../model';
export function usePalette(){
  const {prefs}=useRelay(),system=useColorScheme();const dark=prefs.appearance==='system'?system==='dark':prefs.appearance==='dark';
  const accent={neutral:dark?'#dedfe3':'#25272b',sage:dark?'#a6ce6e':'#365b20',blue:dark?'#a7c7ff':'#254c8c',amber:dark?'#ebc980':'#795619'}[prefs.accent];
  return {dark,bg:dark?'#111214':'#fafafa',panel:dark?'#1c1e21':'#f0f1f3',fg:dark?'#eeeeef':'#202124',muted:dark?'#b0b2b7':'#5c6068',border:dark?'#34363a':'#d7d9df',accent,onAccent:dark?'#17191c':'#ffffff',error:dark?'#f1aba9':'#a32c29'};
}
export function Icon({name,color,size=20}:{name:React.ComponentProps<typeof Feather>['name'];color:string;size?:number}){return <Feather name={name} size={size} color={color}/>;}
export function Button({label,onPress,icon,endIcon,primary=false,disabled=false,style}:{label:string;onPress:()=>void;icon?:React.ComponentProps<typeof Feather>['name'];endIcon?:React.ComponentProps<typeof Feather>['name'];primary?:boolean;disabled?:boolean;style?:ViewStyle}){
  const p=usePalette();return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,{borderColor:p.border,backgroundColor:primary?p.accent:'transparent',opacity:disabled?0.4:pressed?0.7:1},endIcon?{flexDirection:'row'}:undefined,style]}>
    {icon&&<Icon name={icon} color={primary?p.onAccent:p.fg}/>}<Text style={{fontSize:16,color:primary?p.onAccent:p.fg,textAlign:'center'}}>{label}</Text>{endIcon&&<Icon name={endIcon} color={primary?p.onAccent:p.fg} size={16}/>}
  </Pressable>;
}
export function IconButton({label,name,onPress,disabled=false}:{label:string;name:React.ComponentProps<typeof Feather>['name'];onPress:()=>void;disabled?:boolean}){const p=usePalette();return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({pressed})=>({width:48,minHeight:48,alignItems:'center',justifyContent:'center',opacity:disabled?0.4:pressed?0.6:1})}><Icon name={name} color={p.fg}/></Pressable>;}
export type Choice={value:string;label:string};
export function ChoiceSheet({title,choices,value,onSelect,onClose,children}:{children?:React.ReactNode;title:string;choices:Choice[];value?:string;onSelect:(v:string)=>void;onClose:()=>void}){
 const p=usePalette();return <Modal visible transparent animationType="none" onRequestClose={onClose}>
   <View style={styles.overlay}><Pressable accessibilityLabel="Dismiss menu" onPress={onClose} style={StyleSheet.absoluteFill}/><View accessibilityViewIsModal style={[styles.sheet,{backgroundColor:p.bg,borderColor:p.border}]}>
     <View style={styles.row}><Text accessibilityRole="header" style={{fontSize:19,fontWeight:'600',color:p.fg,flex:1}}>{title}</Text><IconButton label="Close menu" name="x" onPress={onClose}/></View>
     <ScrollView keyboardShouldPersistTaps="handled">{choices.map(c=><Pressable key={c.value} accessibilityRole="radio" accessibilityState={{checked:c.value===value}} onPress={()=>{onSelect(c.value);onClose();}} style={[styles.option,{borderColor:p.border}]}><Text style={{fontSize:17,color:p.fg,flex:1}}>{c.label}</Text>{value===c.value&&<Icon name="check" color={p.accent}/>}</Pressable>)}</ScrollView>{children}
   </View></View>
 </Modal>;
}
export const styles=StyleSheet.create({button:{minHeight:48,borderWidth:1,borderRadius:8,paddingHorizontal:12,paddingVertical:12,alignItems:'center',justifyContent:'center',gap:8},row:{flexDirection:'row',alignItems:'center',gap:8},overlay:{flex:1,backgroundColor:'#0008',justifyContent:'flex-end'},sheet:{maxHeight:'80%',borderTopLeftRadius:8,borderTopRightRadius:8,borderWidth:1,paddingHorizontal:16,paddingBottom:32},option:{minHeight:52,paddingVertical:14,borderBottomWidth:StyleSheet.hairlineWidth,flexDirection:'row',alignItems:'center',gap:16}});
