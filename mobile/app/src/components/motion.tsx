import {createContext,useContext,useEffect,useState,type PropsWithChildren} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,View,type StyleProp,type ViewStyle} from 'react-native';
const MotionContext=createContext(true);
export function MotionProvider({children}:PropsWithChildren){
 const [reduced,setReduced]=useState(true);
 useEffect(()=>{let active=true;void AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(active)setReduced(value);}).catch(()=>{});const listener=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{active=false;listener.remove();};},[]);
 return <MotionContext.Provider value={reduced}>{children}</MotionContext.Provider>;
}
export const useReducedMotion=()=>useContext(MotionContext);
export function Entrance({children,style,changeKey}:{children:React.ReactNode;style?:StyleProp<ViewStyle>;changeKey?:string}){
 const reduced=useReducedMotion(),[progress]=useState(()=>new Animated.Value(1));
 useEffect(()=>{if(reduced){progress.setValue(1);return;}progress.setValue(0);const animation=Animated.timing(progress,{toValue:1,duration:150,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'});animation.start();return()=>animation.stop();},[progress,reduced,changeKey]);
 return <Animated.View style={[style,{opacity:progress,transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[8,0]})}]}]}>{children}</Animated.View>;
}
export function usePressMotion(){
 const reduced=useReducedMotion(),[scale]=useState(()=>new Animated.Value(1));
 function move(toValue:number){scale.stopAnimation();Animated.timing(scale,{toValue:reduced?1:toValue,duration:toValue===1?100:65,useNativeDriver:Platform.OS!=='web'}).start();}
 return {scale,onPressIn:()=>move(0.97),onPressOut:()=>move(1)};
}
export function CentreSpacer({centred,available,content}:{centred:boolean;available:number;content:number}){
 const reduced=useReducedMotion(),[height]=useState(()=>new Animated.Value(0));
 const target=centred?Math.max(0,(available-content)/2-8):0,measured=available>0&&content>0;
 useEffect(()=>{if(!measured)return;const animation=Animated.timing(height,{toValue:target,duration:reduced?0:180,easing:Easing.out(Easing.cubic),useNativeDriver:false});animation.start();return()=>animation.stop();},[target,measured,height,reduced]);
 return <Animated.View style={{height}}/>;
}

export function Collapse({open,children,onExpanded}:{open:boolean;children:React.ReactNode;onExpanded?:()=>void}){
 const reduced=useReducedMotion(),[height,setHeight]=useState(0),[progress]=useState(()=>new Animated.Value(0));
 useEffect(()=>{const animation=Animated.timing(progress,{toValue:open?height:0,duration:reduced?0:180,easing:Easing.inOut(Easing.quad),useNativeDriver:false});animation.start(({finished})=>{if(finished&&open&&height>0)onExpanded?.();});return()=>animation.stop();},[open,height,reduced,progress,onExpanded]);
 return <Animated.View pointerEvents={open?'auto':'none'} accessibilityElementsHidden={!open} importantForAccessibility={open?'auto':'no-hide-descendants'} aria-hidden={!open} style={{height:progress,overflow:'hidden'}}><View onLayout={e=>setHeight(e.nativeEvent.layout.height)} style={{position:'absolute',left:0,right:0,paddingTop:16,gap:12}}>{children}</View></Animated.View>;
}
