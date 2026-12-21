# Transcript Download — mobile app

Status: first utility implementation, **awaiting device acceptance; not store-ready**. The tested browser release stays at 1.3.9 on `feature/platform-support`; mobile work is isolated on `feature/mobile-feasibility`.

## Current utility

React Native + Expo SDK 58 / TypeScript provides shared Android/iOS code. Paste a YouTube link → automatically retrieve existing captions → Share, Copy, Download or Share file. The Android native build also registers as a text-sharing target; Expo Go does not.

- Copied/shared TXT includes the video title, canonical source URL and caption language/type. Very long text shares use a TXT attachment to avoid Android intent-size limits.
- Files support TXT/SRT/VTT/JSON through the existing browser formatters. Plain text has optional timestamps.
- Language defaults to the device locale, preferring manual captions within that language. Explicit track selection is available after retrieval and remembers the language preference.
- The last successful result is retained locally until replaced or cleared; preferences are local too. Cancelling retrieval preserves the previous result.
- Native Android downloads use the system Downloads folder without a picker, through a local Expo module backed by MediaStore (Android 10+). Auto-download uses the same destination and remains opt-in, OFF by default. Expo Go cannot load custom native code and retains the granted-folder fallback for testing. The iOS Save to Files action opens the system file share sheet; iOS auto-download is not implemented yet.
- No accounts, analytics, cloud sync, developer backend, audio transcription or summaries. Clearing the latest result does not remove exported files.

The app uses a visible, temporary YouTube WebView. It reads exposed player data and requests existing captions. An empty successful response triggers one alternate player request matching the selected language/type, with omitted credentials. HTTP refusals, rate limits and malformed responses stop extraction. The bridge validates bounded full transcripts; signed caption URLs are not transferred or retained. Incognito mode is requested; native privacy behaviour still needs device verification.

YouTube sees normal connection/session information. Normal consent may need completing in the visible page. Restricted videos, missing captions, timeouts and empty responses are reported honestly. No proxies, challenge solving, third-party transcription services or retry loops are used. Retrieval relies on undocumented YouTube behaviour and can break; the official captions.download API requires permission to edit the video's captions.

## Evidence and remaining tests

On 2026-12-21 the owner confirmed that the utility works, but requested default-folder downloads and will supply a new UI design. Sharing opened new chats in the tested receiving app; Copy and attaching an exported file remain the routes for existing conversations. No visual redesign is included in the Downloads change.

The owner previously confirmed **577 English segments retrieved on Android** through the alternate request on 2026-12-20. That establishes feasibility for the tested video, not acceptance of the new export/persistence UI or all videos. The historical desktop probe in `feasibility/probe-desktop.json` returned an empty caption body; it remains unchanged.

Automated checks:

```sh
node mobile/feasibility/test.mjs
cd mobile/app
npm run typecheck
npm run lint
npx expo export --platform android --platform ios
npx expo config --type introspect
```

Tests cover safe shared-link parsing, response caps, endpoint validation, refusal handling, alternate language/type matching, full cue timing, manual/regional language preferences, source headers, four export formats and exclusion of signed URLs. Android/iOS JavaScript bundles compile. Native config introspection confirms Android's text/plain SEND filter; Expo autolinking resolves the local TranscriptDownloads module. The Kotlin writer has not yet been compiled or device-tested; it inserts only app-owned rows, publishes after successful writing, and removes its incomplete row if writing fails. It requests no broad storage permission. **These are not APK/IPA builds or device acceptance tests.**

Device checklist:

1. Paste a known captioned video and tap Get transcript. Extraction starts after the page loads; Retry captions is available after normal consent/playback if needed.
2. Share transcript to an agent app, Copy into a chat, and Share file. Verify title/source/language and complete text.
3. In the Android APK, Download and find the file in Downloads without a folder prompt. Test all formats, duplicate filenames (no overwrite), timestamps and write failure cleanup. In Expo Go, the folder-picker fallback still applies.
4. Enable auto-download, retrieve another video and confirm one file in Downloads in the native APK (the granted folder in Expo Go). Disable it and confirm no automatic save.
5. Switch languages and manual/automatic tracks. Restart and verify the latest result persists; clear it and verify it stays cleared.
6. Test no captions, restricted video, network loss, cancellation and opening another video during a request. Previous results must not masquerade as the current video's transcript.
7. Test light/dark mode, large text and rotation. Repeat paste/outgoing sharing on iPhone.
8. In a native Android APK, test YouTube → Share → Transcript Download both from a cold start and while the app is already running.

## Run on Hestia

```sh
cd mobile/app
npm ci
npx expo start --tunnel ngrok --port 8088
```

Scan the terminal QR with Expo Go. The temporary public tunnel is needed for the current phone connection; stop it when testing ends. Alternatively use `npm start -- --lan --port 8087` where LAN access works. No paid store account is needed for Expo Go.

Android follows system light/dark with a contrasting palette: native host-theme attributes were invisible on the owner's Expo Go test. iOS uses semantic system colours. Exact Android accent matching remains pending standalone-device testing.

## Native build and incoming sharing

Android's raw incoming text is validated as one YouTube link before retrieval. Cold/warm startup handlers and the native receiver configuration are implemented but not APK-tested. `app/eas.json` has an internal preview APK profile. After configuring an Expo account/project:

```sh
cd mobile/app
npx eas-cli@latest build --platform android --profile preview
```

An EAS build does not require a Google Play account. No cloud project, credentials or build has been created by this change. Hestia has no detected adb/Java toolchain and cannot build iOS locally.

Incoming iOS sharing is disabled: Expo SDK 58 documents that its experimental extension opens the main target in an Apple-unsupported way. A supported iOS Share Extension remains required for YouTube → app parity. Paste and outgoing sharing use the shared code. iOS incoming sharing, iOS automatic saving, native acceptance, branding assets, signing and marketplace submissions remain unfinished.

## Dependencies

Versions are locked using Expo-compatible installation. The audit reports five moderate findings including Expo tooling and the development-only ngrok helper. Review before release; do not accept npm's suggested forced downgrade to SDK 52. The Expo template's MIT notice remains in `app/LICENSE`; the repository's MIT license remains unchanged.

## Primary references (checked 2026-12-20)

- https://docs.expo.dev/versions/v58.0.0/sdk/sharing/
- https://docs.expo.dev/versions/v58.0.0/sdk/filesystem-legacy/
- https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/
- https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/
- https://reactnative.dev/docs/share
- https://docs.expo.dev/build/introduction/
- https://developers.google.com/youtube/v3/docs/captions/download

Native Downloads reference: https://developer.android.com/training/data-storage/shared/media
