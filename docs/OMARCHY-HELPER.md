# Relay — optional Omarchy theme helper

Relay by mouaziz.dev. MIT licensed.

This helper lets the ordinary Relay browser extension follow the active Omarchy palette and font. It does not retrieve captions, process transcripts or run continuously. Without it, Relay still works with browser/system appearance. This is not an Omarchy shell plugin.

## Install — humans and AI agents

Prerequisites: Linux with Omarchy, Python 3.11+, and the Relay browser extension already installed. Python uses only its standard library. `fc-match` (fontconfig) is used when available to resolve the font.

1. Download `relay-omarchy-helper-1.5.3.zip` and `SHA256SUMS.txt` from the [v1.5.3 release](https://github.com/HMouaziz/relay/releases/tag/v1.5.3). Verify the helper ZIP against the corresponding SHA-256 line. The checksums detect a damaged/mismatched download; they are not a separate signature.
2. Extract the ZIP into a persistent user-owned directory, for example `~/.local/share/relay-omarchy-helper/`. Keep the `native/` directory and its files together. Do not run it from Downloads or a temporary directory and then delete it: the registration points to this executable.
3. For Chromium/Chrome, read the actual Relay extension ID from `chrome://extensions` with Developer mode enabled. A store installation and an unpacked installation can have different IDs. Never infer the store ID from a filesystem path. Firefox uses Relay's stable add-on ID automatically.
4. Preview the registration, then run the matching install command below. No root privileges are needed.
5. Reopen the Relay popup. Change the Omarchy theme and verify the popup follows it. Verify caption copying/downloading still works independently of the helper.

Run from the extracted helper directory:

```sh
# Firefox
python3 native/install.py --browser firefox --dry-run
python3 native/install.py --browser firefox

# Chromium: replace ACTUAL_RELAY_ID with the ID shown in the browser.
python3 native/install.py --browser chromium --extension-id ACTUAL_RELAY_ID --dry-run
python3 native/install.py --browser chromium --extension-id ACTUAL_RELAY_ID

# Google Chrome uses a different profile root.
python3 native/install.py --browser chromium --extension-id ACTUAL_RELAY_ID --user-data-dir "$HOME/.config/google-chrome" --dry-run
python3 native/install.py --browser chromium --extension-id ACTUAL_RELAY_ID --user-data-dir "$HOME/.config/google-chrome"
```

For another Chromium profile root, pass its actual path through `--user-data-dir`. Do not register browsers the user has not requested. The browser profile root is the directory containing `Default`/other profiles, not the `Default` subdirectory itself.

For a source checkout, the same installer is at `browser/native/install.py`. A helper archive is not itself a loadable browser extension.

## Existing registration / update

The installer is idempotent for an identical registration and refuses to overwrite a different one. If it refuses, inspect the named JSON file and compare its executable path and allowed extension ID with the dry-run output. Preserve a backup. Replace that specific registration only when the user has authorized migration; do not delete other native-host files or browser settings.

For an update at the same helper location, close Relay popups, back up the helper directory and replace its files from the chosen release. Rerun the dry run and installer. A changed location or extension ID needs the explicit registration migration above. Do not alter the browser's extension ID or install a duplicate extension just to make it match the helper.

## Remove

Close Relay popups. Remove only the `local.omarchy.youtube_theme.json` registration that points to this helper:

- Chromium: `~/.config/chromium/NativeMessagingHosts/local.omarchy.youtube_theme.json`.
- Google Chrome: `~/.config/google-chrome/NativeMessagingHosts/local.omarchy.youtube_theme.json`.
- Firefox: `~/.mozilla/native-messaging-hosts/local.omarchy.youtube_theme.json`.

Custom browser roots use their corresponding `NativeMessagingHosts` directory. After no registrations reference the helper, delete its directory. Do not remove the browser extension; it will fall back to browser/system appearance.

## Agent boundaries

Inspect the actual browser ID, profile root and existing registration before writing. Use the dry run first. Limit changes to this helper directory and its explicitly requested native-host registrations. Never edit Omarchy's packaged files, browser launch flags, unrelated configuration or the user's theme. No daemon, shell plugin, login service or network listener is needed. If the store extension ID is unavailable, report that missing input rather than inventing one.

## What it reads

The executable responds only to a fixed `get-theme` native-messaging request. It reads the active Omarchy theme and selected font settings and returns appearance values to the extension. It makes no network requests and accepts no arbitrary paths or commands from the extension.
