# Transcript Download — mobile feasibility

Status: investigation and device-test scaffold, **not a finished mobile app**. The desktop release stays at 1.3.9 on `feature/platform-support`; this work is isolated on `feature/mobile-feasibility`. Owner confirmed Windows Chrome/Firefox and macOS testing of the browser version. Android is the first phone target; iPhone is available for follow-up.

## Framework choice

Use **React Native + Expo with TypeScript** for a shared Android/iOS application. It keeps our existing JavaScript TXT/JSON/SRT/VTT formatters reusable, exposes native system colours, supports WebView and native file-sharing modules, and provides an optional hosted iOS build path without a local Mac. The scaffold was created from the official SDK 58 blank TypeScript template and has a committed dependency lockfile.

Flutter is viable but would introduce Dart and duplicate or bridge the existing formatters. Capacitor would reuse more HTML/CSS, but React Native is a better fit for the requested native appearance. These are project-fit judgments, not claims that either alternative cannot implement the product.

## What has actually been tested

- `node mobile/feasibility/test.mjs`: supported YouTube links, unsafe/unsupported link rejection, bounded JSON extraction, caption endpoint validation, existing four-format exports and injected-page checks using synthetic data.
- `npm run typecheck` in `mobile/app`: TypeScript checks.
- Expo exports for Android and iOS: JavaScript bundles compile. These are **not APK/IPA builds**, nor proof of native/device behaviour.
- `feasibility/probe-desktop.json`: one public YouTube demo video, requested from desktop Node without cookies or authentication. The watch page returned HTTP 200 and two English caption tracks. The caption endpoint returned HTTP 200 with **zero bytes**. This does not prove all videos fail, or predict a phone's WebView session. It does disprove assuming that exposed track URLs alone establish retrieval success in this test.

YouTube's official captions.download method requires permission to edit the video's captions; it is not a general solution for public videos. The IFrame player API is not a documented transcript-export API. The first Android device test also found visible tracks but empty primary responses. The probe now deliberately mirrors the existing extension’s one-shot alternate player request after an empty successful response, using its explicit ANDROID client context and no credentials. This is an undocumented integration, not an official API or a device-success claim. Do not add third-party services, proxies, challenge bypasses or retry loops to manufacture success.

## Device experiment

`app/` is a visible, temporary YouTube WebView with a pasted-link field and a Check captions button. It reads exposed player data, then requests one existing caption track in that page's own session. Only if that returns no segments does it request alternate player metadata once and fetch a matching language/type track without credentials. HTTP refusals, rate limits and malformed responses stop the check. It sends only a bounded outcome/count back to the app, not transcript text or signed URLs. It does not run a developer backend, persist transcript history, export files, transcribe audio, or alter a user's external browser session. Incognito mode is requested; native privacy behaviour still needs device validation.

Network requests are made directly to YouTube, which sees normal request/session information. Navigate and complete any normal YouTube consent yourself. Login/age restrictions, empty responses, missing player data, timeouts and request refusals are test outcomes, not reasons to bypass restrictions. The test view blocks external navigation. Android Expo Go initially showed invisible text/input on the owner device; the prototype now follows the system light/dark selection with an explicit contrasting Android palette instead of host-theme colour attributes. iOS retains semantic colours. Native Android palette matching remains pending standalone-device verification.

To start on Hestia:

```sh
cd mobile/app
npm ci
npm start -- --lan --port 8087
```

Use current Expo Go on Android, on the same network as Hestia, and scan the terminal QR. If LAN access is blocked, `npx expo start --tunnel ngrok --port 8088` uses the project-local development-only tunnel helper. Its URL is temporary and exposes the development server through ngrok; stop it when testing ends. No paid app-store account is needed for this Expo Go experiment. A standalone APK and real share-target registration require a development/native build. Do not equate an Expo Go pass with store approval.

1. Paste a public video link with known captions; Open video.
2. Let the visible page finish loading, then Check captions. If needed play briefly and retry once.
3. Record the displayed outcome, device model/OS and whether page consent was needed. Do not send account cookies or signed caption URLs.
4. Repeat with manual captions, automatic captions, a no-captions video, a restricted/unavailable video and network loss.
5. Repeat on iPhone. Check light/dark changes, large text and screen rotation on both.

A page/session approach remains experimental. If it succeeds, assess whether requiring a visible page is an acceptable experience before building the full export flow. If it fails, record the result and reconsider scope; do not present a mocked export as retrieval success.

## Planned product after retrieval is proven

Paste a link → choose available language → save/share TXT, JSON, SRT or VTT. Reuse `format.js` and language preference behaviour. Native semantic colours, system typography and native controls; consistent product icon and “By Halim Mouaziz” identity. No audio transcription in v1.

Incoming sharing needs deliberate platform work: current Expo sharing docs mark receiving as experimental and warn that their iOS mechanism opens the main app in an Apple-unsupported way. Start with paste input; Android share intents can follow, and use a supported iOS share-extension design rather than relying on that shortcut for release. Outgoing file sharing is separate and does not have the same stated incoming-share limitation.

This workstation currently has no detected `adb`, Java or Flutter executables, and cannot run a local iOS build. Expo Go gives the quickest Android feasibility test; install native toolchains or configure cloud signing only when needed. Paid accounts, native build signing, store submissions and portfolio claims remain separate steps.

## Dependency note

The initial template audit reports three moderate findings through Expo → @expo/fingerprint → minimatch. npm's suggested automatic remediation downgrades Expo to SDK 52; it was not applied. This is a development-tooling dependency chain to review before release, not a reason to silently change the framework version. The app is a local feasibility build.

## Primary references (checked 2026-12-20)

- Expo shared Android/iOS workflow: https://docs.expo.dev/workflow/overview/
- Native semantic colours: https://reactnative.dev/docs/platformcolor
- Expo WebView support: https://docs.expo.dev/versions/latest/sdk/webview/
- File APIs: https://docs.expo.dev/versions/latest/sdk/filesystem/
- Sharing and incoming iOS limitation: https://docs.expo.dev/versions/latest/sdk/sharing/
- Hosted Android/iOS builds: https://docs.expo.dev/build/introduction/
- YouTube caption authorization: https://developers.google.com/youtube/v3/docs/captions/download
- YouTube IFrame API: https://developers.google.com/youtube/iframe_api_reference
