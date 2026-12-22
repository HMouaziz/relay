# Relay — store listing

## Shared fields

| Field | Content |
| --- | --- |
| Name / Title | Relay |
| Version | 1.5.3 |
| Publisher | mouaziz.dev |
| Language | English |
| Licence | MIT |
| Price | Free |
| Support email | relay@mouaziz.dev |
| Support URL | https://github.com/HMouaziz/relay/issues |
| Homepage URL | https://github.com/HMouaziz/relay |
| Privacy policy URL | https://github.com/HMouaziz/relay/blob/main/PRIVACY.md |

### Summary

Copy or download YouTube captions as text or subtitles, ready for your AI chats, notes and research.

### Description

Copy or download YouTube captions for your AI chats, notes and research.

Relay turns a video's existing captions into useful text or subtitle files. Open a YouTube video, click Relay, choose a caption language and format, then copy the transcript or download it.

- Copy or download plain text (.txt), JSON (.json), SubRip (.srt) or WebVTT (.vtt).
- Choose from the video's available caption languages, with an initial selection based on your browser preferences.
- Save using your browser's normal download settings.
- Use a compact interface that follows your browser's light or dark appearance.
- Add exact Omarchy theme matching with the optional local helper available from the GitHub releases.

Paste the result into your preferred AI chat, keep it as research material or use it in a subtitle workflow. Relay does not send transcripts to an AI service automatically.

Relay downloads existing captions; it does not transcribe audio or generate summaries. Availability depends on the video, and automatic captions may contain mistakes.

Caption requests go directly to YouTube. Transcripts are processed locally, with no developer-operated backend, analytics or advertising. No Relay account or subscription is required.

Free and open source under the MIT licence.
Relay by mouaziz.dev. Not affiliated with or endorsed by YouTube or Google.

## Firefox Add-ons

| Field | Content |
| --- | --- |
| Distribution | On this site |
| Contributions URL | Blank |
| Categories | Download Management; Photos, Music & Videos |
| Source code processing | Yes |
| Extension package | `releases/browser/1.5.3/relay-firefox-1.5.3.zip` |
| Source code attachment | `releases/browser/1.5.3/relay-browser-source-1.5.3.zip` |
| Icon | `browser/icons/icon-128.png` |
| Screenshot 1 | `docs/store-assets/firefox/01-ready.png` |
| Screenshot 1 caption | Copy or download YouTube captions for your AI chats, notes and research. |
| Screenshot 2 | `docs/store-assets/firefox/02-formats.png` |
| Screenshot 2 caption | Export captions as plain text, JSON, SRT or VTT to suit your workflow. |

### Notes to reviewer

This extension retrieves existing YouTube captions and copies or downloads TXT, JSON, SRT or VTT. It does not generate captions or summaries.

To test, open a public YouTube video with captions, invoke Relay, select a caption language and output format, then Copy or Download. Copy requires completed retrieval and an explicit click. Download uses the browser's normal save settings; a temporary extension tab owns the file until completion and then closes. Missing captions and retrieval failures are shown in the popup. No Relay login or payment is required.

Requests go directly to YouTube over HTTPS using its internal player/caption endpoints. The primary request may use the existing YouTube session. An empty primary response can trigger an alternate player request with credentials omitted. No developer-operated service receives the transcript.

The Omarchy appearance helper is optional, installed separately and not included in the browser ZIP. Caption retrieval, copying and downloading work without it. Other desktop environments use browser-provided system appearance.

All executable JavaScript is supplied as readable source. There is no minification, bundling, transpilation or remote executable code. The Python packaging script generates the per-browser manifest and copies runtime files unchanged.

The Firefox package uses `theme` to read its browser palette and follow changes; it never changes the browser theme. The nativeMessaging permission supports the optional local Omarchy helper. Firefox's data declarations describe the video/caption requests to YouTube, not developer telemetry.

Build instructions for version 1.5.3: extract relay-browser-source-1.5.3.zip and run `python3 scripts/package.py --browser firefox` from the extracted repository root. Python 3 is required; no third-party packages, Node dependencies or network access are needed. Output: `releases/browser/1.5.3/relay-firefox-1.5.3.zip`. Icon PNGs are supplied; packaging does not rerender them.

## Chrome Web Store

| Field | Content |
| --- | --- |
| Category | Tools |
| Official URL | Blank |
| Global promo video | Blank |
| Mature content | No |
| Item support | On |
| Visibility | Public |
| Verified CRX uploads | Off |
| Extension package | `releases/browser/1.5.3/relay-chromium-1.5.3.zip` |
| Store icon | `docs/store-assets/chrome/store-icon.png` |
| Screenshot 1 | `docs/store-assets/chrome/01-ready.png` |
| Screenshot 2 | `docs/store-assets/chrome/02-formats.png` |
| Small promo tile | `docs/store-assets/chrome/promo-small.png` |
| Marquee promo tile | `docs/store-assets/chrome/promo-marquee.png` |

### Single purpose description

Retrieve existing captions from the YouTube video the user opens and let the user copy or download them as text, JSON or subtitle files.

### Permission justifications

| Permission | Content |
| --- | --- |
| activeTab | Grants temporary access to the selected YouTube tab when the user invokes Relay, so it can read the video's caption metadata and retrieve the selected captions without persistent site access. |
| scripting | Runs packaged extension functions in the invoked YouTube tab to read video and caption metadata and retrieve caption data. No downloaded executable code is injected. |
| downloads | Saves the user-requested transcript file through Chrome's download manager and monitors that download until completion so its temporary file URL can be safely released. |
| tabs | Reads tab URLs on navigation, tab switching and startup to enable the Relay action on supported YouTube pages and disable it elsewhere. These checks are local; Relay does not retain a browsing log or send these URLs to the developer. |
| nativeMessaging | Communicates with an optional, separately installed local Omarchy appearance helper to read colours and font settings. It is not needed for caption retrieval, and no transcript data is sent to the helper. Windows and macOS do not use it. |
| declarativeContent | Removes persisted toolbar visibility rules left by earlier unpacked versions, preventing those rules from overriding the current explicit enabled/disabled state. Relay uses it for this legacy cleanup only. |

### Remote code

No, I am not using remote code.

### Remote code justification

All executable JavaScript is included in the extension package. YouTube responses are parsed as video metadata and caption data; they are not evaluated as executable code.

### Data usage

- [ ] Personally identifiable information
- [ ] Health information
- [ ] Financial and payment information
- [ ] Authentication information
- [ ] Personal communications
- [ ] Location
- [x] Web history
- [ ] User activity
- [x] Website content

### Data-use certifications

- [x] I do not sell or transfer user data to third parties, outside of the approved use cases.
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes.

### Test credentials

| Field | Content |
| --- | --- |
| Username | Blank |
| Password | Blank |

### Additional instructions

Open a public YouTube video with captions.Click Relay, wait for Transcript ready, then test Copy and Download in TXT, JSON, SRT and VTT. Change caption language if another track is available. Downloads follow browser settings; a temporary save tab closes on completion. No Relay account, login or payment is needed. The optional Omarchy theme helper is not required. Missing captions and request failures appear in the popup.
