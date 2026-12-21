# Relay Android release preparation

Project: https://expo.dev/accounts/hmouaziz/projects/relay

Package identity remains `com.hmouaziz.transcriptdownload`; public name and launcher label are Relay. Existing icon and URL scheme remain intact. APK preview and AAB production profiles use EAS remote version codes. EAS holds the generated Android signing key; do not replace it for later updates.

First standalone APK build (version 0.2.0, versionCode 2):
https://expo.dev/accounts/hmouaziz/projects/relay/builds/1f7c36b3-cb7b-4b60-892b-141570946662

Status: submitted; installation/device acceptance pending.

## Install

Open the completed build page on Android, download the APK and open it. Android may request permission for that browser/file manager to install unknown apps. This preview contains its own JavaScript bundle and does not require Expo Go or Hestia to remain running.

## Device acceptance

- [ ] Launcher name/icon are Relay.
- [ ] Launch with Expo Go closed and the development tunnel stopped; paste/retrieve captions.
- [ ] YouTube → Share → Relay, both from a closed app and while already running, retrieves automatically.
- [ ] Download writes to Downloads/Relay without choosing a folder.
- [ ] Repeated downloads use unique filenames.
- [ ] Chosen folder persists across restart; revoked access produces actionable guidance.
- [ ] Copy and text/file Share match all selected formats; cancellation returns to a responsive app.
- [ ] Language selection, dark/light/system appearance and settings persist.

## Google Play next

After APK acceptance, build the production AAB with `npx eas-cli@latest build --platform android --profile production` from mobile/app. Google Play developer account setup, listing/data disclosures, testing requirements and submission are separate steps. Nothing has been submitted to Google Play. iOS packaging is intentionally deferred until Android submission.

The repository-root `.easignore` excludes browser files, dependencies, development output and credentials while preserving the shared formatter/parser and local Android Downloads module. The archive was inspected before upload.
