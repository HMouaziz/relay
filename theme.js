import {browserApi} from './api.js';

const properties = ['--background','--foreground','--accent','--selection','--selection-text','--font','--font-size'];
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
  root.style.setProperty('--selection-text', theme.foreground);
  root.dataset.themeSource = 'omarchy';
  root.dataset.theme = String(theme.name || 'omarchy');
  return true;
}

export async function followSystemTheme({api=browserApi,root=document.documentElement,indicator=document.getElementById('theme-status'),events=window,clock=globalThis} = {}) {
  let port, interval, deadline, browserDispose, disposed=false;
  const clear = () => {clock.clearInterval(interval);clock.clearTimeout(deadline);interval=deadline=undefined;};
  const fallback = () => {
    clear();resetTheme(root);
    indicator.hidden=false;
    indicator.textContent='Using system appearance. Omarchy theme bridge unavailable.';
  };
  const dispose = () => {disposed=true;clear();browserDispose?.();port?.disconnect();};
  events.addEventListener('pagehide',dispose,{once:true});
  resetTheme(root);indicator.hidden=true;
  let platform;
  try {platform=await api.runtime.getPlatformInfo();} catch {return dispose;}
  if (disposed) return dispose;
  if (platform.os !== 'linux') {
    browserDispose = followBrowserTheme({api,root,events});
    return dispose;
  }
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

// Firefox returns theme colours as CSS rgb()/hex values (or RGB arrays).
// Copy only concrete RGB colours; never stylesheet fragments or theme images.
function themeColor(value) {
  let channels;
  if (Array.isArray(value) && value.length === 3) channels = value;
  else if (typeof value === 'string') {
    const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value);
    if (hex) {
      const digits = hex[1].length === 3 ? [...hex[1]].map(x=>x+x).join('') : hex[1];
      channels = [0,2,4].map(i=>parseInt(digits.slice(i,i+2),16));
    } else {
      const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(value);
      if (rgb) channels = rgb.slice(1).map(Number);
    }
  }
  if (!channels?.every(x=>Number.isInteger(x) && x>=0 && x<=255)) return null;
  return {css:`rgb(${channels.join(', ')})`,channels};
}

export function applyBrowserTheme(theme, root = document.documentElement) {
  resetTheme(root);
  const colors = theme?.colors;
  const background = themeColor(colors?.popup);
  const foreground = themeColor(colors?.popup_text);
  // A partial palette cannot guarantee a readable foreground/background pair.
  if (!background || !foreground) return false;
  root.style.setProperty('--background',background.css);
  root.style.setProperty('--foreground',foreground.css);
  const linear = background.channels.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});
  root.style.colorScheme = linear[0]*.2126+linear[1]*.7152+linear[2]*.0722 > .179 ? 'light' : 'dark';
  const selection = themeColor(colors.popup_highlight);
  const selectionText = themeColor(colors.popup_highlight_text);
  if (selection && selectionText) {
    root.style.setProperty('--selection',selection.css);
    root.style.setProperty('--selection-text',selectionText.css);
  }
  root.dataset.themeSource = 'browser';
  return true;
}

export function followBrowserTheme({api,root,events}) {
  if (!api.theme?.getCurrent || !api.theme?.onUpdated || !api.windows?.getCurrent) return ()=>{};
  let disposed=false, revision=0, windowId;
  const media = events.matchMedia?.('(prefers-color-scheme: dark)');
  const refresh = async () => {
    const request = ++revision;
    try {
      if (windowId === undefined) windowId = (await api.windows.getCurrent()).id;
      if (disposed || request !== revision) return;
      const theme = await api.theme.getCurrent(windowId);
      if (!disposed && request === revision) applyBrowserTheme(theme,root);
    } catch {
      if (!disposed && request === revision) resetTheme(root);
    }
  };
  const updated = info => {
    if (info.windowId === undefined || windowId === undefined || info.windowId === windowId) void refresh();
  };
  api.theme.onUpdated.addListener(updated);
  media?.addEventListener('change',refresh);
  void refresh();
  return () => {
    disposed=true;revision++;
    api.theme.onUpdated.removeListener(updated);
    media?.removeEventListener('change',refresh);
  };
}
