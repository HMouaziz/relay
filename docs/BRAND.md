# Relay identity

Relay is a utility by mouaziz.dev, across Chromium, Firefox, Omarchy integration and mobile.

- Product name: **Relay**. Use YouTube only as a description of the currently supported source.
- Positioning: **Bring context to your AI chats, notes and research.** This describes export use, not an AI integration or summary service.
- Logo: preserve the existing document/download artwork in `browser/icons/transcript.svg` and its raster variants. Mobile launcher assets derive from it. Never substitute a generic caption or AI icon.
- Attribution: **By mouaziz.dev**, quietly placed in the browser About area and mobile Settings.
- Appearance: keep native platform controls and theme support. The sage logo is the stable visual anchor; it need not override browser/Omarchy accent colours. Mobile uses sage with light/dark contrast variants.
- Labels: Caption language; Output format; Plain text (.txt), JSON (.json), SubRip (.srt), WebVTT (.vtt). CSV is currently mobile-only. Keep functional differences explicit.
- Voice: short, practical sentence case. Put privacy/context explanations in About/Settings, not persistent main-screen warnings. Errors stay visible and actionable.

Keep extension IDs, native host names, package IDs and existing URL schemes stable during the public-name change. Internal legacy names are not a second product. The optional Omarchy helper only adds theme sync; it is not a separate Relay edition.

The arrow is a single filled outline with a pointed tip. Generate browser and mobile raster variants using `python3 scripts/render-icons.py`; do not independently redraw them.
