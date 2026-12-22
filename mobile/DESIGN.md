# Relay mobile interface

Owner design accepted 2026-12-21. The mockup uses the previous name “Transcript Download”; the agreed cross-platform name is Relay. Preserve the existing document-and-download-arrow logo from `browser/icons/transcript.svg` without redesigning it.

## Product and layout

A utility for existing captions, not a transcript library, editor, audio transcription service or AI client. Two Expo Router screens: main and Settings. Menus use lightweight modal sheets. There is no bottom navigation, onboarding or in-app video player.

Main: existing logo + Relay + Settings; editable URL with explicit clipboard paste and clear; Get transcript; actual title/segment count/available language; selectable virtualized export preview; current export format; fixed Copy, Download, Share actions. 16 dp horizontal padding, system typography, 8 dp corners, subtle borders, minimum 48 dp controls. Fixed sage accent derived from the existing logo, with contrasting light/dark variants. Empty/loading/error states omit unusable export controls. Progress appears only after 500 ms.

Settings: default format; optional text/CSV timestamps; preferred language (Automatic or language code); persistent custom directory or default Downloads/Relay; System/Light/Dark; app version, Halim Mouaziz attribution and privacy notice.

## Behaviour

- Existing extraction and alternate-request fallback remain, hosted in a non-interactive WebView. Media playback is blocked. Consent/access failures are reported; no access bypass is introduced.
- Android cold/warm share intents route to the main screen and valid links start retrieval automatically. Expo Go cannot register the app as a share target.
- TXT/JSON/CSV/SRT/VTT reuse existing formatters where applicable. CSV uses RFC 4180 escaping. Copy, Download and both share methods use the selected format. Preview uses the same serializer as export and follows the selected format and timestamp preference.
- TXT and CSV support optional timestamps. Existing JSON cue timing is preserved. SRT/VTT always retain required timing.
- A language switch reuses the chosen output format. Changing format never retrieves captions.
- New manual/shared links start with the Settings default output format.
- Text sharing rejects oversized intent payloads with guidance to use file sharing; it never silently changes the selected method.
- Native Android default saves go to Downloads/Relay through MediaStore. A chosen SAF folder takes precedence and remains selected across restarts. Normal downloads never open a directory picker or silently fall back to another destination.
- Android downloads use stable filenames. The native writer checks destination names, including prior numbered copies, before writing and returns an existing-file receipt instead of duplicating. Failed newly created files are removed; existing files are never opened for overwrite. Optional timestamps get distinct TXT/CSV filenames.
- Duplicate-protected Android downloads require the updated installed APK because Expo Go cannot load the native destination checker. Copy/Share still work in Expo Go. iOS uses its existing file-sharing sheet for saving.
- Preferences persist. Current transcript remains in memory only. The earlier prototype's saved latest-transcript file is removed on upgrade. Auto-download from the earlier prototype is not exposed in this supplied design.

## Branding assets

Header uses a copy of existing `browser/icons/icon-128.png`. Launcher/adaptive assets are rasterizations of `browser/icons/transcript.svg` with unchanged geometry, proportions and stroke colour, centred on square canvases with platform-safe padding. Feather icons are used only for interface controls, never as replacement branding. The launcher label/icon also supply Android's share-target identity after an APK rebuild.

## Acceptance evidence and limits

- Offline tests: retrieval validation/failures, language preferences, complete cue timing, five export formats, CSV Unicode/quote/newline cases, timestamp behaviour and preference validation.
- Typecheck and lint pass; Android and iOS JS bundle exports compile.
- Rendered web UI with synthetic captions: dark/light screens, phone 390×844 and 320×568, landscape 844×390, fixed export actions, formatted preview while CSV is selected, actual CSV clipboard output, persisted theme/default format, safe invalid-URL message and no transcript restored after restart.
- Web rendering is UI evidence only. It does not establish native WebView behaviour, clipboard behaviour on phones, APK compilation, launcher/share icon rendering, Android cold/warm share intents or persistent SAF permissions.
- APK/device acceptance is still required: retrieval with the non-interactive WebView, all file formats, duplicate names, folder access revocation, low disk space, app restart, native theme changes and large OS font sizes. iOS incoming sharing remains intentionally disabled pending a supported Share Extension design.

## Owner feedback — 2026-12-21

- URL entry stays vertically centred for reachability while typing or pasting, until Get transcript starts retrieval. Clearing (including deleting all text) returns to this neutral state and cancels any pending request.
- One successful result is cached in memory. Restore previous transcript and submitting the same video reuse it without fetching. Different selected tracks and changed language preferences do not reuse mismatched results. Cache disappears on app restart.
- Accent selection is removed; old saved accent choices are ignored. Timestamp switch thumb uses sage, with a muted sage track.
- Settings explanatory/privacy text lives under an initially collapsed Privacy and help row. Important export failures remain visible when an action fails.
- Language-menu bare whitespace was a native-only error; a JSX text-child regression check now covers all UI files.
- Settings and transcript entrance use 150 ms transitions; button presses use brief compression/release; drawers slide in and out; URL entry recentres over 180 ms when cleared. All honour Reduce Motion. The timestamp switch only slides its thumb horizontally over 140 ms, without scaling or entrance animation.

- Settings slides horizontally with themed navigation and native root backgrounds. Privacy and help animates expansion and collapse over 180 ms. URL input is a bounded single line; clipboard paste extracts one supported video URL, reports invalid/oversized content, and leaves existing input intact on failure. Android blank-screen and transition appearance still require phone confirmation.

- Privacy and help scrolls into view after expansion. Copy is limited to a brief privacy explanation and cache-restoration tip; the main screen has no disclaimer footer. Caption accuracy and privacy details live in the expandable Settings section.

- Copy has no persistent success notice; failures still show actionable feedback. The preview displays the selected export format (TXT, JSON, CSV, SRT or VTT), resets to its start on format changes, and does not refetch captions.

- Retrieval errors centre the URL form with its error message, preserving the URL for correction or retry.

- iOS QA follow-up: strict WebView navigation is handled before any external URL dispatch; new-window requests are discarded. iOS menu actions wait for native modal dismissal before presenting share sheets. Download-location settings are Android-only. See `IOS-QA.md` for evidence and outstanding native acceptance checks.

- Android save feedback uses a centred confirmation modal for about 2.5 seconds (extended by Android accessibility timeout settings), dismissible immediately. Saved/already-existing filenames are displayed; permanent success text is removed. Duplicate checks inspect only names visible through scoped storage or the user-granted folder, not transcript contents, and do not add a transcript history.
