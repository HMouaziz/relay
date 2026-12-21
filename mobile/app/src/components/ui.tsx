import {useEffect,useState} from 'react';
import {ActivityIndicator,Animated,Easing,Platform,Modal,Pressable,ScrollView,StyleSheet,Text,View,useColorScheme,type ViewStyle} from 'react-native';
import {usePressMotion,useReducedMotion} from './motion';
import Feather from '@expo/vector-icons/Feather';
import {useRelay} from '../model';
import {dismissalCoordinator} from '../../modal-dismissal';
const AnimatedPressable=Animated.createAnimatedComponent(Pressable);
export function usePalette(){
  const {prefs}=useRelay(),system=useColorScheme();const dark=prefs.appearance==='system'?system==='dark':prefs.appearance==='dark';
  const accent=dark?'#a6ce6e':'#43672c';
  return {dark,bg:dark?'#111214':'#fafafa',panel:dark?'#1c1e21':'#f0f1f3',fg:dark?'#eeeeef':'#202124',muted:dark?'#b0b2b7':'#5c6068',border:dark?'#34363a':'#d7d9df',accent,accentTrack:dark?'#3b5130':'#c6d8b7',onAccent:dark?'#17191c':'#ffffff',error:dark?'#f1aba9':'#a32c29'};
}
export function Icon({name,color,size=20}:{name:React.ComponentProps<typeof Feather>['name'];color:string;size?:number}){return <Feather name={name} size={size} color={color}/>;}
function BusyIcon({name,color}:React.ComponentProps<typeof Icon>){const [visible,setVisible]=useState(false);useEffect(()=>{const timer=setTimeout(()=>setVisible(true),300);return()=>clearTimeout(timer);},[]);return visible?<ActivityIndicator size={20} color={color}/>:<Icon name={name} color={color}/>;}
export function Button({label,onPress,icon,endIcon,primary=false,disabled=false,busy=false,style}:{label:string;onPress:()=>void;icon?:React.ComponentProps<typeof Feather>['name'];endIcon?:React.ComponentProps<typeof Feather>['name'];primary?:boolean;disabled?:boolean;busy?:boolean;style?:ViewStyle}){
  const p=usePalette(),motion=usePressMotion();return <AnimatedPressable onPressIn={motion.onPressIn} onPressOut={motion.onPressOut} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled:disabled||busy,busy}} disabled={disabled||busy} onPress={onPress} style={[styles.button,{borderColor:p.border,backgroundColor:primary?p.accent:'transparent',opacity:disabled?0.4:1,transform:[{scale:motion.scale}]},endIcon?{flexDirection:'row'}:undefined,style]}>
    {icon&&(busy?<BusyIcon name={icon} color={primary?p.onAccent:p.fg}/>:<Icon name={icon} color={primary?p.onAccent:p.fg}/>)}<Text style={{fontSize:16,color:primary?p.onAccent:p.fg,textAlign:'center'}}>{label}</Text>{endIcon&&<Icon name={endIcon} color={primary?p.onAccent:p.fg} size={16}/>}
  </AnimatedPressable>;
}
export function IconButton({label,name,onPress,disabled=false}:{label:string;name:React.ComponentProps<typeof Feather>['name'];onPress:()=>void;disabled?:boolean}){const p=usePalette(),motion=usePressMotion();return <AnimatedPressable onPressIn={motion.onPressIn} onPressOut={motion.onPressOut} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={{width:48,minHeight:48,alignItems:'center',justifyContent:'center',opacity:disabled?0.4:1,transform:[{scale:motion.scale}]}}><Icon name={name} color={p.fg}/></AnimatedPressable>;}
export type Choice={value:string;label:string};
export function ChoiceSheet({title,choices,value,onSelect,onClose,children}:{children?:React.ReactNode|((close:()=>void)=>React.ReactNode);title:string;choices:Choice[];value?:string;onSelect:(v:string)=>void;onClose:()=>void}){
 const p=usePalette(),reduced=useReducedMotion(),[progress]=useState(()=>new Animated.Value(0)),[closing,setClosing]=useState(false),[visible,setVisible]=useState(true);
 const [dismissal]=useState(dismissalCoordinator);
 function finishDismissal(){dismissal.finish();}
 useEffect(()=>{const animation=Animated.timing(progress,{toValue:1,duration:reduced?0:160,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'});animation.start();return()=>animation.stop();},[progress,reduced]);
 function close(after?:()=>void){if(closing||!dismissal.begin(()=>{onClose();after?.();}))return;setClosing(true);progress.stopAnimation();Animated.timing(progress,{toValue:0,duration:reduced?0:120,easing:Easing.in(Easing.quad),useNativeDriver:Platform.OS!=='web'}).start(({finished})=>{if(finished){if(Platform.OS==='ios')setVisible(false);else finishDismissal();}});}
 return <Modal visible={visible} transparent animationType="none" onDismiss={finishDismissal} onRequestClose={()=>close()}>
   <View style={[styles.overlay,{backgroundColor:'transparent'}]}>
     <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:'#0008',opacity:progress}]}/>
     <Pressable accessibilityLabel="Dismiss menu" onPress={()=>close()} style={StyleSheet.absoluteFill}/>
     <Animated.View style={[styles.sheet,{backgroundColor:p.bg,borderColor:p.border,opacity:progress,transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[32,0]})}]}]}>
       <View style={styles.row}><Text accessibilityRole="header" style={{fontSize:19,fontWeight:'600',color:p.fg,flex:1}}>{title}</Text><IconButton label="Close menu" name="x" onPress={()=>close()}/></View>
       <ScrollView keyboardShouldPersistTaps="handled">{choices.map(c=><Pressable key={c.value} accessibilityRole="radio" accessibilityState={{checked:c.value===value}} onPress={()=>close(()=>onSelect(c.value))} style={[styles.option,{borderColor:p.border}]}><Text style={{fontSize:17,color:p.fg,flex:1}}>{c.label}</Text>{value===c.value&&<Icon name="check" color={p.accent}/>}</Pressable>)}{typeof children==='function'?children(()=>close()):children}</ScrollView>
     </Animated.View>
   </View>
 </Modal>;
}
export function SageSwitch({value,onChange}:{value:boolean;onChange:(value:boolean)=>void}){
 const p=usePalette(),reduced=useReducedMotion(),[position]=useState(()=>new Animated.Value(value?20:0));
 useEffect(()=>{const animation=Animated.timing(position,{toValue:value?20:0,duration:reduced?0:140,easing:Easing.inOut(Easing.quad),useNativeDriver:Platform.OS!=='web'});animation.start();return()=>animation.stop();},[position,value,reduced]);
 return <Pressable accessibilityRole="switch" aria-checked={value} accessibilityLabel="Include timestamps" accessibilityState={{checked:value}} onPress={()=>onChange(!value)} style={{width:48,height:48,alignItems:'center',justifyContent:'center'}}>
   <View style={{width:44,height:24,borderRadius:12,backgroundColor:value?p.accentTrack:p.border}}>
     <Animated.View style={{position:'absolute',left:2,top:2,width:20,height:20,borderRadius:10,backgroundColor:value?p.accent:p.muted,transform:[{translateX:position}]}}/>
   </View>
 </Pressable>;
}
export const styles=StyleSheet.create({button:{minHeight:48,borderWidth:1,borderRadius:8,paddingHorizontal:12,paddingVertical:12,alignItems:'center',justifyContent:'center',gap:8},row:{flexDirection:'row',alignItems:'center',gap:8},overlay:{flex:1,backgroundColor:'#0008',justifyContent:'flex-end'},sheet:{maxHeight:'80%',borderTopLeftRadius:8,borderTopRightRadius:8,borderWidth:1,paddingHorizontal:16,paddingBottom:32},option:{minHeight:52,paddingVertical:14,borderBottomWidth:StyleSheet.hairlineWidth,flexDirection:'row',alignItems:'center',gap:16}});
