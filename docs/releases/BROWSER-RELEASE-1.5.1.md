# Relay browser 1.5.1

Source: tag `v1.5.1`. GitHub prerelease for Windows/macOS owner testing; stores remain pending.

The video title is larger, left-aligned, and centred between the header separator and the top of the language dropdown. The language label sits above the dropdown without moving that centre point. One/two-line titles occupy stable geometry.

Completed caption progress stays at 100% using the existing logo colour `#a6ce6e`, including after Copy, Download and export failures with captions still cached. New requests remove the completed value; unavailable captions do not retain a full bar. Only the indeterminate loading indicator has the existing half-second reveal delay. Forced-colour mode uses its system highlight instead.

Chrome owns the outer extension popup frame. Chromium's ExtensionPopup constructor explicitly calls `set_use_round_corners(false)`; no CSS corner imitation or OS-theme changes are introduced. Source inspected: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/views/extensions/extension_popup.cc .

The earlier 1.5.0 Copy functionality, serialization, browser permissions and native host IDs are unchanged. Tests cover Chromium clipboard/format reuse, exact short/long title centring, progress persistence/reset/error states, and light/dark/Omarchy rendering; Firefox clipboard/download integration and completed bar colour; Firefox overflow and stable native popup dimensions. These Linux checks do not establish native Windows/macOS acceptance.

Build with `python3 scripts/package.py`. Assets: `relay-chromium-1.5.1.zip`, `relay-firefox-1.5.1.zip`, `relay-browser-source-1.5.1.zip` and checksums. Both browser ZIPs are reproduced from the release source before publication.
