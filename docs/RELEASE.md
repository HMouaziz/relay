# 1.5.2 browser prerelease — compact spacing

Removes the oversized title area and spare status line. The title is centred between the header divider and the caption-language label with small, balanced gaps. The completed green progress bar sits directly beneath status. Two title lines remain reserved to prevent loading-related popup resizing.

Release: https://github.com/HMouaziz/relay/releases/tag/v1.5.2

# 1.5.1 browser prerelease — title and completed progress

Larger left-aligned video title, vertically centred between the header divider and the top of the language dropdown (including its label in the space). Two-line titles retain stable popup geometry. Caption progress remains full in the logo green after completion, Copy and Download; it resets for new requests and does not show success on unavailable captions. Loading still uses the delayed indeterminate indicator. Native Chromium outer popup corners remain browser-controlled.

Windows/macOS owner confirmation is pending. Release: https://github.com/HMouaziz/relay/releases/tag/v1.5.1

# 1.5.0 browser prerelease — layout and Copy

Matches the supplied popup layout: full-width header/footer dividers, equal-width Copy/Download actions, separate status and segment count, progress below, and Mouaziz.dev attribution opposite About Relay. Copy exports the complete cached transcript in the selected format with no additional permissions or clipboard reads. Existing theme matching and queued downloads are preserved. Published for owner testing: https://github.com/HMouaziz/relay/releases/tag/v1.5.0 . Windows/macOS acceptance remains pending.

# Relay releases

Browser **[v1.4.0](https://github.com/HMouaziz/relay/releases/tag/v1.4.0)** and Android **[android-v0.2.2](https://github.com/HMouaziz/relay/releases/tag/android-v0.2.2)** are distributed separately from [HMouaziz/relay](https://github.com/HMouaziz/relay/releases). Both are prereleases pending final device checks. Store publication is separate and remains pending.

# 1.4.0 Relay browser prerelease

Renames the browser package, popup, toolbar tooltip and save tab to Relay. Reuses the existing logo, aligns export labels with mobile, adds quiet Halim Mouaziz attribution and moves the caption/privacy explanation into expandable About Relay. Browser/Omarchy theme behaviour and extension/native-host identities stay intact. Includes the previously committed generic-Linux appearance fallback. No caption or download implementation changes and no new permissions.

Previous 1.3.9 Windows/macOS browser tests were owner-confirmed. The 1.4.0 branding candidate still needs a final owner smoke test before store submission. Support email, confirmed portfolio URL and store publication remain pending.

# Release readiness — 26 October 2026

Initial open-source repository release under the MIT licence. Installation currently uses Chromium’s Load unpacked control; an Omarchy installer and Web Store distribution remain possible future improvements.

## 1.3.2 Firefox layout fix — Windows test candidate

Firefox no longer forces a viewport-width minimum that includes reserved scrollbar space. The root fits the usable width, including when a smaller Omarchy font arrives; Chromium sizing is unchanged. A real Gecko layout fixture verifies no horizontal overflow at 320, 420 and 480 CSS-pixel viewports, with a reserved scrollbar gutter, long labels and system/Omarchy fonts. Native Windows confirmation of this fix remains pending. The owner reported 1.3.1 functional success in Windows Firefox and Chrome; macOS testing remains pending.

## 1.3.1 Firefox test fixes — unpublished

A temporary extension tab now owns download bytes through completion, avoiding Firefox invalidating popup Blob URLs when its save dialog opens. It closes after success and offers retry after failure. Real Firefox tests saved all four formats with exact Unicode contents after closing the creating pages; the native picker is bypassed only in automation. Tests also cover completion/interruption resource cleanup and sender-bound one-time handoff.

Initial language selection follows browser preferences and favours manual captions within a match. Popup content fills the retained viewport after a smaller Omarchy font arrives. No permissions were added.

## 1.3.0 platform candidate — unpublished

Browser-native Windows/macOS appearance, live system light/dark and forced colours, optional Omarchy bridge with timeout/reset, Firefox API/manifest compatibility and deterministic per-browser archives. Firefox native-host registration is supported separately. Runtime browser permissions are unchanged for Chromium; Firefox omits declarativeContent and declares direct YouTube data transmission for AMO. Minimum versions are Chrome/Chromium 111 and Firefox 140.

Platform fixtures and real Firefox intercepted-response integration pass. Windows/macOS hardware testing, store submission, Omarchy marketplace companion and native mobile apps remain incomplete. See PLATFORM-TESTING.md. These are development results, not a published cross-platform release.

## 1.2.0 candidate — availability and progress

YouTube-only scope. Language metadata is shown before text retrieval; the selected track is prefetched and receiving progress is shown without a transcript preview. Downloads can be queued but require full response validation. Format changes reuse the completed result. Language changes cancel old requests and stale results are ignored. Unavailability and retrieval errors have distinct messages, including provider reasons when supplied. The compact popup uses theme-relative spacing and retains theme-controlled fonts and colours. Permission and theme boundaries are unchanged.

Controlled stream tests cover early UTF-8 previews, malformed final data, cancellation and typed errors. Popup state tests cover immediate metadata, queued saves, stale results, retries and reuse. These fixtures demonstrate responsiveness, not faster YouTube server response times. This candidate has not been published.

## Verified

- Real caption retrieval in isolated Chromium during initial development.
- Native theme bridge reading the installed Last Horizon palette and font.
- An open popup following a dark-to-light fixture theme change without changing the desktop theme.
- TXT, JSON, SRT and VTT formatting, Unicode, timestamps, filename path sanitization and byte limits.
- No captions, unsupported sites, stale player metadata, invalid track selection, untrusted caption URL rejection, HTTP 429 without retry, timeout, malformed response, and matching language/type in the fallback.
- Native-message framing, UTF-8 responses, unsupported-operation rejection and shell font-size overrides.

Run the automated checks:

```sh
node browser/tests/check.mjs
node browser/tests/failures.mjs
python3 browser/tests/theme_test.py
```

The live-browser checks were development smoke tests, not a portable CI suite. Failure cases above mostly use fixtures. They do not prove compatibility across YouTube clients, accounts, or video categories.

## Planned improvements

- Give the extension a stable public-key-based ID. The current native registration derives its ID from the absolute unpacked path; coordinate migration so existing installations keep working.
- Add a user-level installer and uninstaller that preserve unrelated Chromium flags and native hosts. Test clean installation, upgrades, relocation and removal.
- Bring browser smoke tests into the repository; exercise actual save/cancel flows and popup closure during requests.
- Test manual and automatic captions, multiple languages including RTL, Shorts, long videos, disabled captions, signed-out use, and unavailable/restricted videos. Stop on access restrictions.
- Verify live automatic-caption segments for rolling-text duplication and overlapping cues.
- Check Chromium versions, popup size/keyboard navigation, missing Python/native host, theme changes, and malformed theme files.
- Keep generated transcripts, private keys, browser profiles and caches out of the source release.

## Omarchy integration

The inspected Omarchy installation loads its Chromium extensions using `--load-extension` in chromium-flags.conf. Copy URL and Download Video also register native messaging hosts and have stable manifest keys. These are Chromium extensions, not Quickshell plugins.

A community installer can use a user-owned extension directory and preserve the existing extension list. Do not write to `/usr/share/omarchy`. Bundling with Omarchy itself would require maintainer acceptance. The new icon is original SVG artwork using the bundled extensions' green monochrome visual style; it does not imply official endorsement.

## Distribution and legal review

- YouTube's [UK Terms](https://www.youtube.com/static?template=terms&gl=GB), Permissions and Restrictions, constrain downloading and automated access, with stated exceptions. Current code uses internal caption/player endpoints and an Android-client fallback, not the official caption-download API. Review that implementation before a public release; working access is not proof of permission.
- The [official caption download API](https://developers.google.com/youtube/data/reference/rest/v3/captions/download) requires authorization and permission to edit the video, so switching to it changes the product's scope.
- Copyright in the transcript's content is separate from the extension's code license. The UK IPO's [exceptions guidance](https://www.gov.uk/guidance/exceptions-to-copyright) describes conditional, limited uses; private study is not blanket permission to reproduce or redistribute full works.
- The Web Store's [IP and impersonation rules](https://developer.chrome.com/docs/webstore/program-policies/impersonation-and-intellectual-property) prohibit infringement and false endorsement. Use independent branding and explain compatibility with YouTube/Omarchy without claiming affiliation.
- The [user-data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) requires disclosure even for locally handled data. A store listing needs accurate privacy disclosures and permission justifications.
- The [native messaging host](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging) needs a separate OS registration. A store install alone would not install our theme bridge; make that integration optional and disclose setup requirements.

Repository distribution avoids Web Store review, not copyright or contractual concerns. This is a release-risk assessment, not legal clearance; obtain jurisdiction-specific advice before a consequential commercial launch.
