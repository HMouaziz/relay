import {createContext,useContext,useEffect,useState,type PropsWithChildren} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,type StyleProp,type ViewStyle} from 'react-native';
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
