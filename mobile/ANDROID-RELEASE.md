# Relay Android releases

Latest public preview: **[Android 0.2.2](https://github.com/HMouaziz/relay/releases/tag/android-v0.2.2)**, versionCode 4. Download the APK from GitHub; Expo sign-in is not required.

Project: https://expo.dev/accounts/hmouaziz/projects/relay

Package identity remains `com.hmouaziz.transcriptdownload`; public name and launcher label are Relay. Existing icon and URL scheme remain intact. APK preview and AAB production profiles use EAS remote version codes. EAS holds the generated Android signing key; do not replace it for later updates.

First standalone APK build (version 0.2.0, versionCode 2):
https://expo.dev/accounts/hmouaziz/projects/relay/builds/1f7c36b3-cb7b-4b60-892b-141570946662

Status: **build finished successfully**; installation/device acceptance pending.

Local APK: `releases/android/0.2.0/relay-android-0.2.0-2.apk` (about 90 MB).

SHA-256: `3bc8c4d84e37bb56998c2290cfeefb5bc5642b0d742de6eadca73a10592e48c2`.

Install-page QR: `/tmp/relay-android-install.png`. The Expo page may require signing into the owning Expo account; direct unauthenticated artifact download was rejected, while `eas build:download --build-id 1f7c36b3-cb7b-4b60-892b-141570946662 --non-interactive` succeeded.

Artifact inspection confirmed package/version, Relay launcher label, embedded JavaScript bundle, text/plain SEND registration, and the Downloads module name in compiled DEX. ZIP integrity passed. This is not a substitute for installation/device testing.

## Install

Open the completed build page on Android, download the APK and open it. Android may request permission for that browser/file manager to install unknown apps. This preview contains its own JavaScript bundle and does not require Expo Go or Hestia to remain running.

## Device acceptance

- [ ] Launcher name/icon are Relay.
- [ ] Launch with Expo Go closed and the development tunnel stopped; paste/retrieve captions.
- [ ] YouTube → Share → Relay, both from a closed app and while already running, retrieves automatically.
- [ ] Download writes to Downloads/Relay without choosing a folder.
- [ ] Repeated downloads report Already downloaded without creating another file; delete the file and download again.
- [ ] Chosen folder persists across restart; revoked access produces actionable guidance.
- [ ] Copy and text/file Share match all selected formats; cancellation returns to a responsive app.
- [ ] Language selection, dark/light/system appearance and settings persist.

## Google Play next

After APK acceptance, build the production AAB with `npx eas-cli@latest build --platform android --profile production` from mobile/app. Google Play developer account setup, listing/data disclosures, testing requirements and submission are separate steps. Nothing has been submitted to Google Play. iOS packaging is intentionally deferred until Android submission.

The repository-root `.easignore` excludes browser files, dependencies, development output and credentials while preserving the shared formatter/parser and local Android Downloads module. The archive was inspected before upload.

## 0.2.1 download feedback update

A short centred confirmation replaces persistent Saved text. Native MediaStore and SAF name checks prevent repeated exports; legacy numbered names count as an existing file. Native operations are serialised to cover rapid repeated calls. No existing file is overwritten or deleted. Selected-directory failures remain actionable and never fall back elsewhere.

Updated APK build: https://expo.dev/accounts/hmouaziz/projects/relay/builds/f3f5eb6d-aed5-45e3-ac6d-73fef43f516d (0.2.1, versionCode 3, source `af6ab97`; same package/signing key). Status: **build succeeded**. Local APK: `releases/android/0.2.1/relay-android-0.2.1-3.apk`. SHA-256: `17b66de828961b911b520e221de84ef2a89298d23e59467503a1a94071891f08`. Install QR: `/tmp/relay-android-0.2.1-install.png`. Artifact integrity, package/version, embedded bundle and native `saveOnceAsync` presence verified. Device acceptance: default folder and custom folder, repeat tapping, app restart, existing 0.2.0 numbered exports, delete then retry, format/timestamp changes, and inaccessible folder. Downloads owned by other apps or left after uninstall may be invisible under scoped storage; no broad storage permission is requested. This does not change iOS Save to Files behaviour.

## 0.2.2 export feedback refinement

Copy and Download retain the screen appearance while the action lock prevents repeated operations. Only the active export button shows a spinner after 300 ms. Navigation theme values remain stable during exports. Download confirmation has no close icon; backdrop tap, Android back and the accessibility-aware timeout dismiss it. Typecheck, lint, UI browser regression, native text, download feedback and iOS handoff checks pass. Native Android visual acceptance remains pending.

APK build: https://expo.dev/accounts/hmouaziz/projects/relay/builds/62891bc7-4752-4c7f-9ec8-fca2dbd1ca3d (0.2.2, versionCode 4, source `5fc4cc1`; existing signing key). Build succeeded. APK ZIP integrity, package/version, embedded bundle and native saveOnceAsync presence verified. Public APK: `relay-android-0.2.2-4.apk`; SHA-256 `83257f204ba62d5f2ebcc9ba397694d90393adb90f91cd64c409ad7e5b879a9b`. The 0.2.1 APK does not contain these fixes. Delayed clipboard UI regression also passes (`df4fb78`).

## 0.2.3 launcher padding

Owner accepted the app functionality on 21 December 2026 and requested more space around the Android launcher logo. The adaptive foreground now uses the unchanged SVG at 85% of its previous scale, centred by artwork bounds. Background, package ID and signing credentials are retained. `python3 scripts/render-android-icon.py` reproduces it with librsvg. Build completed; device acceptance of the adjusted icon is pending.

The owner reported Play Protect's “hasn't seen an app for this developer before” warning. This is an unfamiliar-developer warning, not evidence of an unsigned APK. Retain the existing EAS-managed signing key for updates. Google Play Protect also scans apps distributed outside Google Play: https://support.google.com/googleplay/answer/2812853 . Developer registration and store review are separate and cannot guarantee removal of every sideload warning.

0.2.3 APK build (versionCode 5, source `149afc0`): https://expo.dev/accounts/hmouaziz/projects/relay/builds/2510fb3b-4673-4364-a756-ccf302afbe79 . Build finished successfully. Local APK: `releases/android/0.2.3/relay-android-0.2.3-5.apk`. SHA-256: `88da13f097329b2f93f65cf26cfcfc4412e3939e1d8f95ecbdcc0e92fece4677`. ZIP integrity, embedded bundle and native save method verified. This APK has not yet been published as a GitHub release; the earlier APK does not contain the icon change. Typecheck/lint and workbench fixture checks pass. The circular-mask before/after preview was visually inspected.

## Shared arrow refinement after 0.2.3

The browser 1.5.3 artwork correction is also regenerated in mobile source. The already-built Android 0.2.3 APK remains unchanged; a future native build is required for its launcher icon to include the pointed arrow. Adaptive foreground padding is preserved.
