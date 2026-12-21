import {registerDownloadJobs} from './download-jobs.js';
import {browserApi} from './api.js';
export function isSupported(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname);
  } catch { return false; }
}

// Serialize updates per tab so an older navigation cannot overwrite a newer one.
const updates = new Map();
export function refreshTab(tabId) {
  const previous = updates.get(tabId) || Promise.resolve();
  const next = previous.catch(() => {}).then(async () => {
    try {
      const tab = await browserApi.tabs.get(tabId);
      const supported = isSupported(tab.pendingUrl || tab.url);
      await browserApi.action.disable(tabId);
      await browserApi.action.setIcon({tabId, path: supported
        ? {16:'icons/icon-16.png', 32:'icons/icon-32.png'}
        : {16:'icons/disabled-16.png', 32:'icons/disabled-32.png'}});
      await browserApi.action.setPopup({tabId, popup: supported ? 'popup.html' : ''});
      await browserApi.action.setTitle({tabId, title: supported ? 'Relay — YouTube captions' : 'Relay — available on YouTube only'});
      if (supported) await browserApi.action.enable(tabId);
    } catch (error) { console.warn('Toolbar update failed:', error.message); }
  });
  updates.set(tabId, next);
  next.finally(() => { if (updates.get(tabId) === next) updates.delete(tabId); });
  return next;
}

async function initialize() {
  await browserApi.action.disable();
  // Remove persisted rules from v1.1.2; they must not override explicit states.
  if (browserApi.declarativeContent?.onPageChanged) {
    await new Promise(resolve => browserApi.declarativeContent.onPageChanged.removeRules(undefined, resolve));
  }
  const tabs = await browserApi.tabs.query({});
  await Promise.all(tabs.map(tab => refreshTab(tab.id)));
}
browserApi.runtime.onInstalled.addListener(initialize);
browserApi.runtime.onStartup.addListener(initialize);
browserApi.tabs.onUpdated.addListener((tabId, change) => {
  if (change.url !== undefined || change.status) return refreshTab(tabId);
});
browserApi.tabs.onActivated.addListener(({tabId}) => refreshTab(tabId));
browserApi.tabs.onCreated.addListener(tab => refreshTab(tab.id));
browserApi.tabs.onReplaced?.addListener(tabId => refreshTab(tabId));

registerDownloadJobs(browserApi);
