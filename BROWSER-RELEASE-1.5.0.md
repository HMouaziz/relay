# Relay browser 1.5.0 prerelease

Release source: tag `v1.5.0`. [GitHub prerelease](https://github.com/HMouaziz/relay/releases/tag/v1.5.0) for Windows/macOS owner testing. Browser-store submission remains pending.

Matches the owner's Relay browser UI mockup. The header/footer rules span the popup; Copy and Download share a row; status and segment count are separated above progress; Mouaziz.dev attribution sits opposite About Relay. Colours, fonts, control corners, delayed progress and stable loading geometry remain theme/browser controlled.

Copy is available only for complete cached captions, uses the selected TXT/JSON/SRT/VTT serialization, and calls the Clipboard API directly within user activation. No clipboard reads, new permissions or extension/native-host ID changes. Clipboard denial is actionable and retains the transcript. Queued downloads still validate complete captions before saving.

## Checks

Caption/format/failure/toolbar/progress/popup/platform/theme fixtures pass. Real Firefox user-activated clipboard writes and existing downloads pass in all four formats. Actual Firefox popup markup fits 320/420/480/720px layouts; native toolbar popup size stays stable during synthetic caption completion. Chromium clipboard writes, formatting, cached reuse, failure recovery, light/dark/Omarchy layouts and footer expansion pass with mocked caption APIs. Screenshots visually inspected. These Linux checks do not replace owner Windows/macOS acceptance.

## Build

Run `python3 scripts/package.py` from this source. Outputs are `dist/relay-chromium-1.5.0.zip` and `dist/relay-firefox-1.5.0.zip`. Load unpacked in Chromium; load the extracted Firefox manifest as a temporary add-on. Existing 1.4.0 public releases remain unchanged.
