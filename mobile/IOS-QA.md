# iOS QA — 21 December 2026

Owner device report: first retrieval and every caption-language change opened an external browser; Share froze the app; unsupported download-location setting appeared. Subsequent retrieval, downloads, format switching, general settings and dark mode passed.

## Implemented changes

- **IOS-001 / IOS-003:** The installed WebView dispatches URLs outside `originWhitelist` through `Linking.openURL` before invoking Relay's callback. All navigation now reaches Relay's existing strict HTTPS YouTube-host check; rejected URLs are cancelled, never handed to another app. New-window requests are discarded. This confirms an external-opening code path, not the exact URL involved in the tester's session.
- **IOS-002:** Share previously began immediately after requesting unmount of the choice modal. iOS now keeps that modal mounted with `visible=false` and waits for native `onDismiss` before calling the selected action. Completion is one-shot. Text and file sharing use the existing serializers/APIs. This addresses a native presentation race; the owner subsequently reported the iOS retest passed.
- **IOS-004:** Download-location settings render only on Android. The existing iOS Download → native file share / Save to Files path is unchanged.

## Verification

`node mobile/tests/ios-handoffs.cjs` exercises the installed WebView dispatcher with allowed HTTPS hosts, rejected HTTP/external/custom schemes, credentials and ports. None call Linking. It also checks deferred and one-shot modal action execution. JSX text checks, retrieval/export fixtures, UI browser regression checks, TypeScript and lint cover existing behaviour. These checks do not substitute for native iOS presentation tests.

## Retest result

On 21 December 2026, after fixes in `6d39098`, the owner reported: “ok no problems its all good”. Record IOS-001 through IOS-004 as passed in the Expo Go iPhone retest. This is owner-reported acceptance, not an independently observed per-step test log.

Standalone builds and incoming share integration remain outside this acceptance. Android regression acceptance was not included in this iOS report.

## Checklist for future release regression

- [ ] Force-close/reopen, retrieve captions: no browser opens.
- [ ] Retrieve another video; switch language more than once: no browser opens.
- [ ] Share as text; dismiss; repeat: native sheet opens and Relay stays responsive.
- [ ] Share as file; dismiss; repeat: native sheet opens and Relay stays responsive.
- [ ] Download still offers Save to Files with the selected format.
- [ ] Download-location setting absent on iOS; retained on Android.
- [ ] Formats, settings and dark mode still work.
- [ ] Android retrieval, menus and export still work.
