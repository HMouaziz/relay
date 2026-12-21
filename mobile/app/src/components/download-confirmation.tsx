import {useEffect} from 'react';
import {AccessibilityInfo,Modal,Platform,Pressable,Text,View} from 'react-native';
import {useReducedMotion} from './motion';
import {Icon,IconButton,usePalette} from './ui';
import type {DownloadReceipt} from '../../storage';
export function DownloadConfirmation({receipt,onClose}:{receipt:DownloadReceipt&{location:string};onClose:()=>void}){
 const p=usePalette(),reduced=useReducedMotion();
 const title=receipt.existing?'Already downloaded':'Downloaded';
 useEffect(()=>{
   let active=true,timer:ReturnType<typeof setTimeout>|undefined;
   const delay=Platform.OS==='android'?AccessibilityInfo.getRecommendedTimeoutMillis(2500):Promise.resolve(2500);
   void delay.catch(()=>2500).then(ms=>{if(active)timer=setTimeout(onClose,ms);});
   AccessibilityInfo.announceForAccessibility(`${title}. ${receipt.name}`);
   return()=>{active=false;clearTimeout(timer);};
 },[receipt,onClose,title]);
 return <Modal transparent visible animationType={reduced?'none':'fade'} onRequestClose={onClose}>
   <View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'#0006'}}>
     <Pressable accessibilityLabel="Dismiss download confirmation" onPress={onClose} style={{position:'absolute',inset:0}}/>
     <View accessibilityViewIsModal style={{backgroundColor:p.bg,borderColor:p.border,borderWidth:1,borderRadius:8,padding:20,gap:12,width:'100%',maxWidth:420,alignSelf:'center'}}>
       <View style={{flexDirection:'row',alignItems:'center',gap:12}}><Icon name={receipt.existing?'check-circle':'download'} color={p.accent}/><Text accessibilityRole="header" style={{color:p.fg,fontSize:20,fontWeight:'600',flex:1}}>{title}</Text><IconButton name="x" label="Close download confirmation" onPress={onClose}/></View>
       <Text numberOfLines={3} style={{color:p.fg,fontSize:16,lineHeight:23}}>{receipt.name}</Text>
       <Text style={{color:p.muted,fontSize:14}}>{receipt.existing?'Already in':'Saved to'} {receipt.location}</Text>
     </View>
   </View>
 </Modal>;
}
