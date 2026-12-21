# Relay mobile app

Shared React Native / Expo SDK 58 app in the Relay repository, alongside the browser extensions. See [DESIGN.md](DESIGN.md) for the current UI contract and acceptance limits.

Download the standalone Android APK from [Relay releases](https://github.com/HMouaziz/relay/releases/tag/android-v0.2.2). iOS packaging is not yet available.

## Current flow

Paste a YouTube URL → Get transcript → preview → Copy, Download or Share. In a native Android build, sharing a supported link to Relay automatically starts retrieval. The application retrieves existing captions, not audio transcription. Its logo is reused from the browser extension.

The main screen keeps export actions visible. Settings persist the default format, timestamps, preferred language, destination, appearance. The accent is fixed sage. TXT, JSON, CSV, SRT and VTT are supported; Copy and Share use the selected format. Transcripts stay in memory only, without history. Clearing the URL returns to the centred empty state; restoring or resubmitting the same video reuses the last successful in-memory result. Explicit Copy and file attachment are useful for existing AI conversations; the OS share sheet does not promise selection of an existing chat.

Native Android saves default to Downloads/Relay without a picker, using a local MediaStore module. Settings can select a different SAF directory and retain permission. The native writer prevents repeated exports with the same filename, including legacy numbered copies. Saving after deleting the file is allowed. The updated APK is required for this check; Expo Go retains Copy and Share. iOS currently saves through the system file-sharing sheet.

## Run and check

```sh
cd mobile/app
npm ci
npx expo start --tunnel ngrok --port 8088
```

Scan with Expo Go. The temporary public tunnel exposes the development server; stop it when testing ends. LAN can be used instead where reachable. Changes to launcher assets/native modules require rebuilding the APK, not hot reload.

```sh
node mobile/feasibility/test.mjs
cd mobile/app
npm run typecheck
npm run lint
node ../tests/native-text.cjs
npx expo export --platform android --platform ios
npx expo config --type introspect
npx expo-modules-autolinking resolve --platform android --json
```

Optional UI-only browser check: run `npx expo start --web --port 8090` from `mobile/app`, install Playwright in a temporary test directory, then run `PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node mobile/tests/ui-browser.cjs` from the repository root. It uses `/usr/bin/chromium` and synthetic in-memory captions; it does not test native extraction or native share/directory APIs.

## Native build

`mobile/app/eas.json` contains an internal APK preview profile. The personal Expo project is `@hmouaziz/relay`. Its preview profile builds a standalone release APK (no Expo Go or Metro connection required):

```sh
cd mobile/app
npx eas-cli@latest build --platform android --profile preview
```

The first standalone APK build completed on 21 December 2026: https://expo.dev/accounts/hmouaziz/projects/relay/builds/1f7c36b3-cb7b-4b60-892b-141570946662 . EAS manages its generated Android signing key. Build completion and installation are tracked in ANDROID-RELEASE.md. Hestia does not need a local Android SDK. The production profile generates an AAB for Google Play; preview APKs are for direct installation.

Android raw incoming text is validated before retrieval; text/plain native receiver registration is configured. iOS incoming sharing stays disabled because Expo's experimental implementation opens the main target using an Apple-unsupported mechanism. A supported iOS Share Extension remains future native work.

## Privacy and extraction limits

No accounts, analytics, developer backend or cloud sync. Caption requests go directly to YouTube; its internal endpoints are undocumented and can change. Primary caption requests may use the WebView session, while the bounded alternate request omits credentials. Restrictions, missing captions, network failure and empty responses are reported. No proxies, challenge solving or audio transcription services are used. See the historical desktop probe under `feasibility/` and the tests for the request boundaries.

The earlier saved latest-transcript file is removed during migration. Preferences remain local; exported/shared files remain where the user saved them. Privacy and caption-accuracy information lives in the expandable Privacy and help section; no disclaimer footer appears on the main screen.

## Release limitations

Native retrieval, directory revocation/restart behaviour, duplicate prevention, launcher/share icon and incoming shares require APK/device tests. The owner confirmed iOS Expo Go retesting passed after the fixes in IOS-QA.md. iOS incoming sharing and standalone packaging remain deferred until after Android submission. Branding/store preparation continues separately. The dependency audit currently reports five moderate findings in development/tooling dependencies; review before release without forcing an SDK downgrade. The template MIT notice is preserved in `app/LICENSE`.

Primary documentation checked during implementation:

- https://docs.expo.dev/versions/v58.0.0/sdk/router/
- https://docs.expo.dev/versions/v58.0.0/sdk/sharing/
- https://docs.expo.dev/versions/v58.0.0/sdk/filesystem-legacy/
- https://developer.android.com/training/data-storage/shared/media
