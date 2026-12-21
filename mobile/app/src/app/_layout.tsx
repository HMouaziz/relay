import {MotionProvider,useReducedMotion} from '../components/motion';
import {Stack} from 'expo-router';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {ModelProvider} from '../model';
import {usePalette} from '../components/ui';
function Routes(){const p=usePalette(),reduced=useReducedMotion();return <><StatusBar style={p.dark?'light':'dark'}/><Stack screenOptions={{headerShown:false,animation:reduced?'none':'fade',animationDuration:150,contentStyle:{backgroundColor:p.bg}}}><Stack.Screen name="index"/><Stack.Screen name="settings"/></Stack></>;}
export default function Layout(){return <SafeAreaProvider><MotionProvider><ModelProvider><Routes/></ModelProvider></MotionProvider></SafeAreaProvider>;}
