// Firefox exposes promise APIs through browser; modern Chromium uses chrome.
export const browserApi = globalThis.browser || globalThis.chrome;
