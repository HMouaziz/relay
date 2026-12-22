# Relay — shared browser-store listing

Maintained source for Firefox Add-ons and Chrome Web Store. Last updated: 2026-12-22.

Use the common copy below for both stores. Platform-specific fields and reviewer details follow it. Update this file when features, permissions, appearance, privacy, contacts or release artifacts change. Mobile-only CSV, native sharing, planned lyrics support and audio transcription are not browser features.

## Release and publisher

| Field | Shared value |
| --- | --- |
| Product name | Relay |
| Publisher | mouaziz.dev |
| Attribution | Relay by mouaziz.dev |
| Publisher mark | /// mouaziz.dev |
| Source | https://github.com/HMouaziz/relay |
| Publisher website | https://mouaziz.dev |
| Support email | relay@mouaziz.dev |
| Support URL | https://github.com/HMouaziz/relay/issues |
| Product homepage | https://github.com/HMouaziz/relay until a Relay page is published on mouaziz.dev |
| Privacy policy | https://github.com/HMouaziz/relay/blob/main/PRIVACY.md |
| Licence | MIT — see [LICENSE](LICENSE) |
| Listing language | English |
| Price | Free; no Relay account or subscription |
| Current prepared browser version | 1.5.3 — corrected arrow artwork; retrieval/UI logic unchanged |

Use mouaziz.dev publicly, not a personal-name byline. Verify delivery and replies from the support inbox before publication; setup has not yet been confirmed here. Store acceptance/publication is not established by a GitHub release.

### Upload files

| Destination | Local file relative to repository root |
| --- | --- |
| Chrome Web Store | `releases/browser/1.5.3/relay-chromium-1.5.3.zip` |
| Firefox Add-ons | `releases/browser/1.5.3/relay-firefox-1.5.3.zip` |
| Firefox source attachment | `releases/browser/1.5.3/relay-browser-source-1.5.3.zip` |
| Optional Omarchy helper, distributed on GitHub only | `releases/browser/1.5.3/relay-omarchy-helper-1.5.3.zip` |

Do not upload a source archive or the helper as a browser extension. Existing 1.5.2 release assets remain unchanged. If a store submission is still on 1.5.2, use that version's matching source and [historical reproduction instructions](docs/releases/BROWSER-RELEASE-1.5.2.md); do not attach 1.5.3 source to 1.5.2 binaries. The 1.5.2 source layout builds to `dist/`; 1.5.3 uses the current layout below.

## Shared short description

Copy or download YouTube captions as text or subtitles, ready for your AI chats, notes and research.

Firefox: paste this as the summary. Chrome: its short description comes from the uploaded manifest; version 1.5.3 uses this same wording.

## Shared detailed description — paste into either store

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

## Prepared graphics

Upload-ready files and their dimensions are listed in [docs/store-assets/README.md](docs/store-assets/README.md). Chrome and Firefox screenshots use their respective owner-supplied Windows captures. The full original captures stay local under `.local/references/store-screenshots/`; only popup crops appear in the published layouts.

The owner’s Chrome dashboard was still on **1.5.2** when these fields were recorded. Upload the 1.5.3 Chromium ZIP to update the version and shared manifest summary. Screenshots were supplied by the owner; their exact installed version was not independently verified. Do not claim that a screenshot proves a specific package version.

## Shared screenshot and branding brief

Use the same Relay logo and publisher identity in both listings. Keep actual application screenshots specific to the browser being listed. Do not use mobile screenshots to advertise browser features.

Suggested captures: a completed transcript in light and dark appearance, with a readable video title, available caption language, format, Copy and Download controls. Use the same public video/language across browsers. Optional Omarchy captures show the same popup under two different palettes. Avoid personal tabs, account details and bookmarks. Keep original captures before adding explanatory framing.

Store icon: `browser/icons/icon-128.png`. Source artwork: `browser/icons/transcript.svg`. Generate all browser/mobile variants with `python3 scripts/render-icons.py`.

Chrome requires a 128 × 128 icon and at least one 1280 × 800 or 640 × 400 screenshot, with up to five screenshots. Promotional video and tiles are optional; tile sizes are 440 × 280 and 1400 × 560. Firefox accepts PNG or JPG, with a maximum/recommended canvas of 2400 × 1800 according to the supplied dashboard. Our Firefox layouts are 1280 × 960 (4:3, within that limit), avoiding unnecessary enlargement of the supplied capture. Chrome screenshot and promo exports are 24-bit RGB PNGs without alpha.

## Firefox-only fields

Categories:

- [x] Download Management
- [x] Photos, Music & Videos

Leave other categories unchecked. Use the shared summary, description, support details, MIT licence and privacy-policy URL above.

**Source-code processing question: Yes.** The Python packager generates the Firefox manifest. JavaScript remains readable and unbundled, but the manifest is processed. Attach the matching source ZIP and the reproduction instructions below.

Firefox's packaged manifest declares browsingActivity and websiteContent transmission to YouTube. No developer-operated collection endpoint exists. Firefox additionally uses the `theme` permission and omits Chromium's `declarativeContent` permission.

## Chrome-only fields

- Recommended category: **Tools**.
- Language: **English**.
- Mature content: **No** — this is a general-purpose caption utility.
- Official URL: **https://mouaziz.dev**, after verifying ownership. Until then, use the ordinary homepage field and publisher display name.
- Use the shared detailed description above; name and short description come from the package manifest.
- Global promo video: leave blank unless a real product demo is available.
- Item support: enable it and monitor incoming support requests.
- Visibility: use Public for the intended public launch; Draft is the current submission state, not evidence of publication.
- If Official URL shows no registered URLs, leave it unset until domain verification. The ordinary Homepage and Support URL fields can still be supplied.

### Single purpose — paste

Retrieve existing captions from the YouTube video the user opens and let the user copy or download them as text, JSON or subtitle files.

### Permission justifications — paste each into its corresponding field

| Permission | Justification |
| --- | --- |
| activeTab | Grants temporary access to the selected YouTube tab when the user invokes Relay, so it can read the video's caption metadata and retrieve the selected captions without persistent site access. |
| scripting | Runs packaged extension functions in the invoked YouTube tab to read video and caption metadata and retrieve caption data. No downloaded executable code is injected. |
| downloads | Saves the user-requested transcript file through Chrome's download manager and monitors that download until completion so its temporary file URL can be safely released. |
| tabs | Reads tab URLs on navigation, tab switching and startup to enable the Relay action on supported YouTube pages and disable it elsewhere. These checks are local; Relay does not retain a browsing log or send these URLs to the developer. |
| nativeMessaging | Communicates with an optional, separately installed local Omarchy appearance helper to read colours and font settings. It is not needed for caption retrieval, and no transcript data is sent to the helper. Windows and macOS do not use it. |
| declarativeContent | Removes persisted toolbar visibility rules left by earlier unpacked versions, preventing those rules from overriding the current explicit enabled/disabled state. Relay uses it for this legacy cleanup only. |

Maintainer note: the legacy-only `declarativeContent` permission may attract a minimum-permissions question for a first store release. Do not claim it is needed to retrieve captions. Removing it requires a separately checked package change.

### Remote code

Select **No, I am not using remote code**.

Explanation if requested:

All executable JavaScript is included in the extension package. YouTube responses are parsed as video metadata and caption data; they are not evaluated as executable code.

### Data usage

For this implementation, disclose **Web history** (tab/video URLs) and **Website content** (video metadata and captions). This maps the implementation to the dashboard categories; it does not mean the developer receives the data. Chrome's disclosure rules also cover local processing.

Tab URLs are examined locally for toolbar availability. Selected video/caption requests go to YouTube; captions remain local until the user copies or downloads them. Relay has no developer-operated collection endpoint, tracking or sale of data. The browser may attach its existing YouTube session to the primary request; Relay does not read/export cookie values or collect passwords. Do not claim there are no data transmissions.

The three certifications about no prohibited sale/transfer, no unrelated use/transfer, and no use for creditworthiness or lending apply to the current implementation. Read the actual dashboard wording before affirming them and revisit these answers when implementation changes.

### Chrome field limits and test instructions

Recorded from the owner’s dashboard:

| Field | Maximum characters |
| --- | --- |
| Description | 16,000 |
| Single purpose | 1,000 |
| Each permission justification | 1,000 |
| Homepage / support / privacy policy URL | 2,048 each |
| Test username / password | 100 each |
| Additional test instructions | 500 |

Credentials: leave Username and Password empty. Relay does not require its own account. Do not provide personal YouTube credentials.

Paste this into **Additional instructions** (rather than the longer shared reviewer notes):

> Open a public YouTube video with captions. Click Relay, wait for Transcript ready, then test Copy and Download in TXT, JSON, SRT and VTT. Change caption language if another track is available. Downloads follow browser settings; a temporary save tab closes on completion. No Relay account, login or payment is needed. The optional Omarchy theme helper is not required. Missing captions and request failures appear in the popup.

Data categories for this implementation:

- [x] Web history — local tab/video URL handling.
- [x] Website content — video metadata and captions.
- [ ] Personally identifiable information.
- [ ] Health information.
- [ ] Financial and payment information.
- [ ] Authentication information — no passwords or cookie values are read/exported; the browser may attach the existing YouTube session to requests as described in the privacy policy.
- [ ] Personal communications.
- [ ] Location — no location feature or IP lookup; ordinary direct requests expose network metadata to YouTube.
- [ ] User activity — no click, scroll, keystroke or interaction logging.

These answers describe current functionality, not speculative future features. Revisit them before adding data handling. The three policy certifications above must be checked only after the publisher has reviewed and can affirm the statements.

## Shared reviewer notes — paste into either store

This extension retrieves existing YouTube captions and copies or downloads TXT, JSON, SRT or VTT. It does not generate captions or summaries.

To test, open a public YouTube video with captions, invoke Relay, select a caption language and output format, then Copy or Download. Copy requires completed retrieval and an explicit click. Download uses the browser's normal save settings; a temporary extension tab owns the file until completion and then closes. Missing captions and retrieval failures are shown in the popup. No Relay login or payment is required.

Requests go directly to YouTube over HTTPS using its internal player/caption endpoints. The primary request may use the existing YouTube session. An empty primary response can trigger an alternate player request with credentials omitted. No developer-operated service receives the transcript.

The Omarchy appearance helper is optional, installed separately and not included in the browser ZIP. Caption retrieval, copying and downloading work without it. Other desktop environments use browser-provided system appearance.

All executable JavaScript is supplied as readable source. There is no minification, bundling, transpilation or remote executable code. The Python packaging script generates the per-browser manifest and copies runtime files unchanged.

### Firefox reviewer addendum

The Firefox package uses `theme` to read its browser palette and follow changes; it never changes the browser theme. The nativeMessaging permission supports the optional local Omarchy helper. Firefox's data declarations describe the video/caption requests to YouTube, not developer telemetry.

### Source reproduction — version 1.5.3

Use `relay-browser-source-1.5.3.zip` from the matching [GitHub release](https://github.com/HMouaziz/relay/releases/tag/v1.5.3), or check out tag `v1.5.3`. Extract it and run from the repository root with Python 3 (no third-party Python packages, Node dependencies or network access required):

```sh
python3 scripts/package.py --browser firefox
# For Chromium:
python3 scripts/package.py --browser chromium
```

Outputs:

- `releases/browser/1.5.3/relay-firefox-1.5.3.zip`
- `releases/browser/1.5.3/relay-chromium-1.5.3.zip`

Compare with the matching release checksums. The source attachment includes `browser/`, `scripts/package.py`, LICENSE and PRIVACY.md. Mobile dependencies and local `.local/` files are not needed or included. The icon PNGs are supplied in the source archive; packaging does not rerender them or require librsvg.

## Omarchy distribution — GitHub companion only

No separate Omarchy marketplace listing is planned. Users install the ordinary browser extension, then optionally the theme helper from the same GitHub release. See [agent-friendly install, update and removal instructions](docs/OMARCHY-HELPER.md).

The helper must register the actual installed Chromium extension ID, including the eventual Chrome Web Store ID. Firefox has a stable add-on ID. The helper ZIP is not a browser ZIP or an Omarchy shell plugin.

## Submission checklist

- [ ] Verify relay@mouaziz.dev can receive messages and send replies.
- [ ] Upload the intended browser version and its matching screenshots.
- [ ] Verify listing and privacy answers match that package.
- [ ] Firefox: attach matching source and reproduction instructions.
- [ ] Chrome: complete every permission, remote-code and data-use field.
- [ ] Record each store URL and review status when available.
- [ ] After the Chrome ID is assigned, use it when testing helper registration for the store installation.

## References

Checked 2026-12-22:

- [Chrome listing fields and images](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)
- [Chrome categories](https://developer.chrome.com/docs/webstore/best-practices#choose-your-extensions-category-well)
- [Chrome privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [Chrome local-data disclosures](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Mozilla source submission](https://extensionworkshop.com/documentation/publish/source-code-submission/)
- [Mozilla add-on policies](https://extensionworkshop.com/documentation/publish/add-on-policies/)

- [Chrome listing quality guidance](https://developer.chrome.com/docs/webstore/best-listing)
