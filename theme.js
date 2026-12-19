import {browserApi} from './api.js';

const properties = ['--background','--foreground','--accent','--selection','--font','--font-size'];
export function resetTheme(root = document.documentElement) {
  for (const key of properties) root.style.removeProperty(key);
  root.style.removeProperty('color-scheme');
  delete root.dataset.theme;
  root.dataset.themeSource = 'system';
}
export function applyTheme(theme, root = document.documentElement) {
  if (!theme || !['background','foreground','accent','selection'].every(key => /^#[\da-f]{6}$/i.test(theme[key] || ''))) return false;
  resetTheme(root);
  for (const key of ['background','foreground','accent','selection']) root.style.setProperty(`--${key}`, theme[key]);
  root.style.colorScheme = theme.mode === 'light' ? 'light' : 'dark';
  root.style.setProperty('--font', typeof theme.font === 'string' ? `${JSON.stringify(theme.font)}, monospace` : 'monospace');
  root.style.setProperty('--font-size', Number.isFinite(theme.fontSize) ? `${Math.max(10,Math.min(24,theme.fontSize))}px` : '1rem');
  root.dataset.themeSource = 'omarchy';
  root.dataset.theme = String(theme.name || 'omarchy');
  return true;
}

export async function followSystemTheme({api=browserApi,root=document.documentElement,indicator=document.getElementById('theme-status'),events=window,clock=globalThis} = {}) {
  let port, interval, deadline, disposed=false;
  const clear = () => {clock.clearInterval(interval);clock.clearTimeout(deadline);interval=deadline=undefined;};
  const fallback = () => {
    clear();resetTheme(root);
    indicator.hidden=false;
    indicator.textContent='Using system appearance. Omarchy theme bridge unavailable.';
  };
  const dispose = () => {disposed=true;clear();port?.disconnect();};
  events.addEventListener('pagehide',dispose,{once:true});
  resetTheme(root);indicator.hidden=true;
  let platform;
  try {platform=await api.runtime.getPlatformInfo();} catch {return dispose;}
  if (disposed || platform.os !== 'linux') return dispose;
  try {
    port=api.runtime.connectNative('local.omarchy.youtube_theme');
    const request = () => {
      if(disposed || deadline!==undefined)return;
      deadline=clock.setTimeout(()=>{fallback();port.disconnect();},3000);
      try {port.postMessage({type:'get-theme'});} catch {fallback();port.disconnect();}
    };
    port.onMessage.addListener(message=>{
      if(disposed)return;
      clock.clearTimeout(deadline);deadline=undefined;
      if(applyTheme(message?.theme,root))indicator.hidden=true;
      else {resetTheme(root);indicator.hidden=false;indicator.textContent='Using system appearance. Omarchy theme temporarily unavailable.';}
    });
    port.onDisconnect.addListener(()=>{void api.runtime.lastError;if(!disposed)fallback();});
    interval=clock.setInterval(request,2000);request();
  } catch {fallback();}
  return dispose;
}
