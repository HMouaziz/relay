# Relay browser extension — privacy

To keep its toolbar icon enabled only on supported sites, the extension reads tab URLs on navigation, tab switching and startup. These checks run locally; URLs are not logged, stored or transmitted by the toolbar logic.

The extension reads the current YouTube video's ID, title, caption languages and caption text when you invoke it. Opening the popup automatically fetches the initially selected caption track; selecting another language requests that track. Caption data is held in popup memory. When you request a save, the exported text is handed to a temporary extension tab and retained there until completion or until you close that tab. Downloading requires a click; a queued download starts the save handoff only after caption retrieval completes while the popup remains open. The save tab then keeps the file alive independently of the popup. Caption requests go directly from your browser to YouTube over HTTPS. The web-player caption request may include your existing YouTube session credentials; the mobile-player fallback omits credentials. The extension does not export browser cookies to the developer or another service.

Clicking Copy writes the complete transcript in the selected export format to your system clipboard. Relay does not read clipboard contents. Your operating system or clipboard manager may retain copied content according to its own settings. Copy is available only after caption retrieval completes and uses the explicit click without requesting additional clipboard permissions.

Transcripts are processed locally and saved through your browser to its configured download folder, or to a location you select if your browser is set to ask. Saved files remain until you delete them. The extension has no developer-operated backend, analytics, advertising, telemetry or transcript history.

Optional Omarchy theme integration reads selected local appearance settings: theme name, colours, monospace font and shell font size. These values pass through a local native-messaging connection to the popup and are not sent to YouTube or the developer. The bridge runs only while the popup is open.

YouTube receives the requests needed to retrieve captions and handles them under its own privacy policy. Your browser manages download history and permissions under your browser settings. Removing the extension does not delete previously downloaded files; the optional native-host registration can be removed separately as described in the README.

Windows and macOS appearance follows browser system preferences without a native connection. On Linux, the extension attempts the optional Omarchy bridge. OS identity is read locally using the extension platform API and is not sent to the developer.

The Firefox package declares browsing-activity and website-content transmission because fetching captions sends the selected video identifier and caption request data to YouTube, potentially with the current YouTube session. This does not introduce telemetry or transmission to a developer-operated service. The Firefox package omits the Chromium-only declarativeContent migration permission and adds `theme` to read the current browser popup palette and follow theme changes. Appearance values remain local and are neither stored nor transmitted. The extension never changes the browser theme.

Browser language preferences are read locally to choose the initial caption track. They are not stored by the extension or sent to the developer. Only the selected caption request goes to YouTube.
