# Relay

Bring YouTube captions to your AI chats, notes and research. By mouaziz.dev.

The browser extension and mobile app share the Relay name and existing document/download logo. Browser controls follow the browser or optional Omarchy theme; mobile uses the logo’s sage accent. See [brand guidelines](docs/BRAND.md).

A small, MIT-licensed Chrome/Chromium and Firefox desktop extension that copies or saves YouTube captions as TXT, JSON, SRT, or VTT, with optional automatic Omarchy theme matching. Independent community project; not affiliated with YouTube or Omarchy.

## Repository layout

| Directory | Contents |
| --- | --- |
| [`browser/`](browser/) | Chromium-loadable extension source, icons, optional Omarchy helper and browser tests. |
| [`mobile/`](mobile/) | Expo Android/iOS app, native download module and mobile tests. |
| [`scripts/`](scripts/) | Reproducible browser packaging and Android icon rendering. |
| [`docs/`](docs/) | Brand guidelines, platform testing and historical release notes. |
| `releases/browser/<version>/` | Local browser ZIPs and matching source archives; ignored by Git. |
| `releases/android/<version>/` | Local APKs and source archives; ignored by Git. |

Both browser and mobile source are in this repository. Installable artifacts are published separately under [GitHub Releases](https://github.com/HMouaziz/relay/releases). The mobile app imports the shared export formatter from `browser/format.js`.

On Hestia the canonical checkout is `/home/hm/Projects/relay`. Local-only workbench evidence, the original prototype and design references are retained under `.local/`, excluded from Git and mobile build uploads. See [repository maintenance](docs/REPOSITORY.md).

## Browser 1.5.3 prerelease

Version 1.5.3 corrects the logo arrow tip, aligns the shared store summary and adds a separately downloadable Omarchy theme helper. Caption functionality is unchanged. See the [shared Chrome/Firefox listing](STORE-LISTING.md).

Browser 1.5 adds Copy in the selected TXT, JSON, SRT or VTT format and a rearranged popup with side-by-side actions and separate status/segment count. Copy uses the complete cached transcript and an explicit click; no clipboard-read or additional extension permission is requested. The existing download flow and theme matching are preserved. Version 1.5.2 enlarges and vertically centres the video title between the header divider and language label with compact spacing, and keeps completed caption progress fully filled in the logo green.

## Downloads

Get the installable packages from [GitHub Releases](https://github.com/HMouaziz/relay/releases):

| Platform | Package | Installation |
| --- | --- | --- |
| Chrome / Chromium | `relay-chromium-1.5.3.zip` | Extract, open `chrome://extensions`, enable Developer mode, then Load unpacked. |
| Firefox | `relay-firefox-1.5.3.zip` | Extract, open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on, then select `manifest.json`. Reload after restarting Firefox. |
| Android | `relay-android-0.2.2-4.apk` | Download on your phone and open to install. Allow installation from that browser/file manager if Android asks. |
| iOS | Source only | Testing through Expo Go; a distributable iOS build is not available yet. |

These are prereleases. Firefox packages are unsigned test builds; permanent installation through Mozilla Add-ons and Chrome Web Store/Google Play distribution are still being prepared. The Android APK runs independently of Expo Go or a development server. It updates the previous Relay APK using the same package identity and signing key.

The [mobile app](mobile/README.md) supports TXT, JSON, CSV, SRT and VTT, with Copy, Download and native Share. Browser extensions support TXT, JSON, SRT and VTT. Both retrieve existing captions directly from YouTube; neither generates transcripts or sends content to an AI service automatically.

Omarchy uses the same browser package. The optional local helper below adds exact Omarchy theme matching; it is not a separate extension.

## Install from source

```bash
git clone https://github.com/HMouaziz/relay.git
cd relay
```

1. Open `chrome://extensions` in Chromium.
2. Enable **Developer mode**.
3. Choose **Load unpacked**, then select the `browser/` directory.
4. Open a YouTube video, click the extension, choose a language and format, and download.

The pinned icon is coloured and enabled on HTTPS YouTube pages (`youtube.com`, `www.youtube.com`, and `m.youtube.com`). Elsewhere the extension explicitly uses a grey icon and disables its action; clicking the disabled icon opens Chromium's extension menu. Pinning remains under your control. After updating, reload the extension in `chrome://extensions`.

No server, API key, or build step. The extension only accesses the current tab when invoked. It uses the browser’s configured download folder (or prompts if your browser is set to ask) and retrieves existing captions directly from YouTube. It does not send data to another service.

## Appearance on Windows, macOS and Linux

Windows and macOS use browser-provided system colours, the system menu font and live light/dark changes without a helper. Windows forced-colour settings are respected. Controls retain the browser’s native corners, borders and interaction states; the browser owns the outer popup shape. Firefox additionally follows exposed browser popup colours and live theme changes, falling back to system colours when no complete palette is available. Chromium has no equivalent public theme-palette API. Exact OS accent colours may be limited by the browser; no Windows/macOS helper is installed. Other Linux distributions use the same browser/system appearance fallback. Omarchy adds optional exact local theme matching. Other distributions have not yet received native desktop acceptance testing.

Build per-browser archives with `python3 scripts/package.py`; output goes to `releases/browser/<version>/`. Firefox 140+ uses the Firefox archive; Chrome/Chromium requires 111+. See [platform installation and testing](docs/PLATFORM-TESTING.md) for temporary Firefox installation and the platform test checklist.

### Follow the Omarchy theme

Download the [optional helper ZIP](https://github.com/HMouaziz/relay/releases/download/v1.5.3/relay-omarchy-helper-1.5.3.zip) and follow the [install/update/remove guide for people and AI agents](docs/OMARCHY-HELPER.md). No separate Omarchy plugin is required.

For a source checkout, register the local theme bridge once using system Python 3.11 or later:

```bash
python3 browser/native/install.py --browser chromium
# Or, for Firefox:
python3 browser/native/install.py --browser firefox
```

Reload the extension in `chrome://extensions` after updating it. The popup reads the active Omarchy palette, fontconfig monospace family, and shell font size on opening and every two seconds while open. Light and dark themes are supported. The bridge exits when the popup closes; no daemon, hook, network service, or system-theme edits are needed.

The installer writes `~/.config/chromium/NativeMessagingHosts/local.omarchy.youtube_theme.json`. The bridge accepts only a fixed `get-theme` request and returns selected appearance values; it cannot execute requested commands or read requested paths. Access is restricted to this unpacked extension's ID. If you move the extension directory, update the registration for its new ID after inspecting the old manifest. A custom Chromium user-data directory can be specified with `--user-data-dir PATH`.

On Linux, a missing or disconnected bridge quietly restores the browser palette (Firefox) or system colours (Chromium); downloads still work. Windows/macOS never attempt the bridge. Native messaging requires the additional `nativeMessaging` permission. To remove the integration, remove its single native-host registration file.

Opening the popup immediately reads available languages and starts fetching the selected track. The default matches your browser’s preferred languages (including regional variants), preferring manual captions within a matching language. Without a match, it uses the first manual track, or the first available track. The popup shows receiving progress as YouTube sends captions, without displaying transcript text. **Download when ready** queues a save after the full response is validated; partial text is never downloaded. A temporary extension tab owns the file until the download finishes and closes automatically after the download completes. Keep that save tab open; cancelling or failing the save leaves a retry option there. Format changes reuse the loaded transcript. Changing language cancels the previous request; closing the popup discards its cache and attempts to cancel loading. Requests time out after 30 seconds.

The popup distinguishes no caption tracks from access restrictions, rate limits, connection problems and unreadable or empty responses. When YouTube does not explain a failure, it says so. This retrieves existing YouTube captions only; it does not generate transcripts.

Prefetching reduces the wait after clicking Download, but cannot make YouTube respond faster. Some responses arrive in one chunk, so receiving progress may be brief. Captions must be available on the video. YouTube may block timed-caption requests; errors are shown in the popup. YouTube's internal player interface can change, so this extension may need updates. Keep the popup open while fetching.

Permissions: `activeTab` for the selected video, `scripting` to read its caption metadata, `downloads` to save a file, `nativeMessaging` for the local read-only theme bridge, `tabs` to check the hostname on navigation and tab switching, and `declarativeContent` to remove the old toolbar rules during upgrades. Tab URLs are checked locally and are not stored or sent to the developer. No persistent site access. The Firefox package additionally uses `theme` to read its browser palette and listen for changes; it never changes the browser theme.

## Tests

Requires Node.js and Python 3.11 or later. No dependency installation is needed.

```bash
node browser/tests/check.mjs
node browser/tests/failures.mjs
node browser/tests/toolbar.mjs
node browser/tests/progress.mjs
node browser/tests/popup.mjs
node browser/tests/platform.mjs
python3 browser/tests/theme_test.py
python3 browser/tests/helper-package.py
```

See [release notes and planned improvements](docs/RELEASE.md), [store listing and submission reference](STORE-LISTING.md), [privacy](PRIVACY.md), and the [MIT licence](LICENSE).

## Omarchy distribution model

There is one extension per browser, not a separate Omarchy edition. Installing through the browser gives the same caption functionality on every desktop. Exact Omarchy theme matching requires the optional local read-only helper; a store extension cannot install that native executable or its registration itself.

The helper is distributed as a GitHub release asset, not an Omarchy marketplace plugin. Prefer the regular browser-store extension and its normal updates. Chromium helper registration must use the actual installed extension ID; Firefox uses its existing stable add-on ID. See [OMARCHY-HELPER.md](docs/OMARCHY-HELPER.md) for agent-friendly setup and removal.
