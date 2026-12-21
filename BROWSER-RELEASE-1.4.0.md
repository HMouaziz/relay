# Relay browser 1.4.0 handoff

Source commit: `e4a53bfc555c639d343449a28b50334410e22f6e`. Branch: `feature/platform-support`. Unpublished candidate.

## Packages

- `dist/transcript-download-chromium-1.4.0.zip` — SHA-256 `753fb1d9c0de7b5cbb135e257c9c72d4b186b713df3cf99bfd64428056e74040`
- `dist/transcript-download-firefox-1.4.0.zip` — SHA-256 `a4ab7ef4553ef731f5ddaeb09a0975adb431a61161ef053ec27f418d980056ae`

## Reproduce

```sh
git checkout e4a53bfc555c639d343449a28b50334410e22f6e
python3 scripts/package.py
```

Automated format/extraction/failure/toolbar/progress/popup/platform/theme checks pass. Real Firefox intercepted-response retrieval, four-format downloads, live theme updates, layout and native-popup stability checks pass. Branding was visually inspected. These do not replace a final live owner check on Windows/macOS/Omarchy.

## Before submission

- Create and test the owner-confirmed relay@mouaziz.dev shared inbox. GitHub Issues remains the support website; portfolio URL is optional and unconfirmed.
- Final owner smoke test of 1.4.0: name/icon, caption language, download, theme and About disclosure.
- Attach source matching the commit above when requested by the store.
- Stable Firefox ID and native host identifiers are intentionally unchanged.
- No stores or GitHub releases were published by this preparation.
