import {MotionProvider,useReducedMotion} from '../components/motion';
import {Stack,ThemeProvider,DarkTheme,DefaultTheme} from 'expo-router';
import {useEffect,useMemo} from 'react';
import {View} from 'react-native';
import * as SystemUI from 'expo-system-ui';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {ModelProvider} from '../model';
import {usePalette} from '../components/ui';
function Routes(){
 const p=usePalette(),reduced=useReducedMotion(),base=p.dark?DarkTheme:DefaultTheme;
 useEffect(()=>{void SystemUI.setBackgroundColorAsync(p.bg).catch(()=>{});},[p.bg]);
 const theme=useMemo(()=>({...base,colors:{...base.colors,background:p.bg,card:p.bg,text:p.fg,border:p.border,primary:p.accent}}),[base,p.bg,p.fg,p.border,p.accent]);
 return <ThemeProvider value={theme}><View style={{flex:1,backgroundColor:p.bg}}><StatusBar style={p.dark?'light':'dark'}/><Stack screenOptions={{headerShown:false,animation:reduced?'none':'slide_from_right',animationDuration:180,contentStyle:{backgroundColor:p.bg}}}><Stack.Screen name="index"/><Stack.Screen name="settings"/></Stack></View></ThemeProvider>;
}
export default function Layout(){return <SafeAreaProvider><MotionProvider><ModelProvider><Routes/></ModelProvider></MotionProvider></SafeAreaProvider>;}
