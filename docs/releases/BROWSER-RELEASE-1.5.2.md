# Relay browser 1.5.2

Source: tag `v1.5.2`. GitHub prerelease for Windows testing.

Replaces the 7rem title region with a two-line title area and small balanced .15rem gaps. Title centring is between the header divider and language label, superseding 1.5.1's dropdown alignment. Status reserves one line instead of two; the progress gap is .35rem. The larger title font, full logo-green completed bar and native browser controls remain unchanged.

Chromium renderer/clipboard checks cover balanced title gaps, a gap smaller than one line of title text, a closely adjacent progress bar, long titles, Copy formats, completion persistence and errors. Firefox layout and native-popup checks cover overflow and stable loading geometry. Owner accepted the browser version on 21 December 2026 and plans marketplace submission. The owner explicitly chose to skip a new macOS test.

Build with `python3 scripts/package.py`. Published ZIPs are reproduced from the accompanying source archive before upload. No permissions, identifiers, extraction or serialization changes.
