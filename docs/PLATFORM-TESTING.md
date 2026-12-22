# Browser platform testing

Commands use the current repository layout and run from the repository root. Historical test observations below refer to their recorded versions; see [current release notes](releases/BROWSER-RELEASE-1.5.2.md) for submission status.

Supported design targets: Windows, macOS and Omarchy, on Chromium/Chrome and Firefox desktop. Other Linux desktops and Firefox for Android are not release targets. Android and iOS native apps remain separate unfinished work.

## Build and install the candidate

Run `python3 scripts/package.py` to create the Chromium and Firefox ZIPs under `releases/browser/<version>/`. Packaging uses an explicit runtime-file allowlist and deterministic archive metadata. No signing, installation or publication occurs. The `browser/` source directory remains loadable in Chromium.

- Chrome/Chromium 111+: extract the Chromium ZIP, open `chrome://extensions`, enable Developer mode, choose Load unpacked and select the extracted directory.
- Firefox 140+: open `about:debugging`, choose This Firefox → Load Temporary Add-on and select the Firefox ZIP. This unsigned development installation lasts until Firefox restarts. Normal public installation requires Mozilla signing.
- Windows/macOS: no Python or native helper is needed to use the extension. The browser supplies system colours, menu font and light/dark/forced-colour behaviour. Browser privacy settings can prevent exact OS accent-colour exposure.
- Omarchy: optional local setup uses `python3 browser/native/install.py --browser firefox`, or `python3 browser/native/install.py --browser chromium`. The default Chromium registration assumes the source directory is loaded unpacked. For a different unpacked directory or store build, obtain its actual ID from the browser and pass `--extension-id ID`. Use `--dry-run` to inspect the registration. Existing differing registrations are not overwritten. The helper stays outside browser-store archives.

## Windows/Mac tester checklist

Use a clean profile and record OS/browser versions. No private browsing screenshots are needed.

1. Open the popup on a video you may use. Check language names, full title wrapping, format controls and keyboard focus at normal and enlarged browser text/zoom settings.
2. Change the OS appearance light → dark → light with the popup open. It should follow the browser-exposed preference without reinstallation. No Omarchy setup warning should appear.
3. On Windows, check Contrast Themes/high-contrast mode. Controls, focus and disabled states must remain distinguishable. Browser preferences may override OS light/dark; record that configuration.
4. Download TXT, JSON, SRT and VTT from the same track; compare text and timings. Confirm files appear in the browser’s default download folder without a forced location prompt, and the temporary save tab closes after success. With the browser’s ask-where-to-save setting enabled, confirm the chooser appears and cancellation leaves a clear retry option.
5. Queue a download while loading; select another language before completion. Old data must not be saved. Try navigation to another video while loading.
6. Visit a page with no captions and a non-YouTube site. Confirm transparent errors and grey/disabled toolbar state respectively. Navigate back to YouTube and confirm restoration.
7. Reload the extension/restart the browser; repeat a download. For Firefox, remember temporary installations disappear on restart.

Report pass/fail per item, exact error text, and a screenshot only if it contains no private content. Native Windows/macOS tests are required before claiming those platforms verified.

## Automated checks

Run the README test commands. `node browser/tests/platform.mjs` verifies platform routing, bridge changes/reset, timeout/closure, package reproducibility and native-registration dry runs. `node browser/tests/firefox-browser.mjs` optionally launches installed Firefox in a disposable profile; it uses local intercepted responses and a test-only host grant in a temporary copy. The release archive never receives that grant. No personal profile is used. It reserves local port 19321; close conflicting test processes first. Requires Firefox, Node and Python, and local subprocess/network permission.

Observed during development: real Firefox 158 accepted the archive; metadata injection, isolated caption extraction and ready-state routing passed with intercepted fixtures. System light/dark and forced-colour rendering were exercised in Chromium 155 on Linux. These do not replace real Windows/macOS checks or prove live YouTube availability. Browser automation could not capture the privileged Firefox popup screenshot; DOM/runtime assertions were used instead. The 1.3.1 regression also verifies all four actual downloaded files after their creating pages close; a temporary save tab retains the Blob until completion.

## Remaining release work

Windows and Mac owner testing, real user-click permission/save-dialog flows, store accounts/signing/listing review, live YouTube compatibility checks, Omarchy marketplace companion, mobile caption-acquisition feasibility and Android/iOS apps. Audio transcription remains deferred. Do not update the portfolio to imply these are complete.

For the Windows Firefox horizontal-scrollbar regression, run `node browser/tests/firefox-layout.mjs`. It launches a clean Firefox profile and checks constrained viewports with a reserved vertical scrollbar gutter, long labels and both system and Omarchy font modes. This is Gecko layout coverage on Linux, not Windows-native validation.

## Appearance regression (1.3.4)

On Windows and macOS, switch system light/dark mode while the popup or save page is open, with the browser configured to follow the system. Check readable native buttons and selects, keyboard focus, disabled controls and no horizontal scrolling. The browser owns outer popup corners; there is no fixed Windows/macOS corner radius in the extension. In Firefox, also apply/remove a custom browser theme with popup colours; verify the popup follows it and returns to system appearance after removal. Windows forced-colour/high-contrast mode must remain readable. Omarchy should still use its live palette and square controls.

Browser settings can override the OS light/dark preference. CSS system accents may be privacy-restricted. Firefox exposes browser-theme colours, not arbitrary OS palettes; Chrome has no matching public palette API. Native Windows/macOS visual confirmation remains a manual check.
