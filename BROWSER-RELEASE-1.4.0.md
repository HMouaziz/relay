# Relay browser 1.4.0 handoff

Release source: tag `v1.4.0` in [HMouaziz/relay](https://github.com/HMouaziz/relay). GitHub prerelease; store submission remains pending. Browser archive contents are unchanged from the checked branding candidate `e4a53bf`.

## Packages

- `dist/relay-chromium-1.4.0.zip` — SHA-256 `753fb1d9c0de7b5cbb135e257c9c72d4b186b713df3cf99bfd64428056e74040`
- `dist/relay-firefox-1.4.0.zip` — SHA-256 `a4ab7ef4553ef731f5ddaeb09a0975adb431a61161ef053ec27f418d980056ae`

## Reproduce

```sh
git checkout v1.4.0
python3 scripts/package.py
```

Automated format/extraction/failure/toolbar/progress/popup/platform/theme checks pass. Real Firefox intercepted-response retrieval, four-format downloads, live theme updates, layout and native-popup stability checks pass. Branding was visually inspected. These do not replace a final live owner check on Windows/macOS/Omarchy.

## Before submission

- Create and test the owner-confirmed relay@mouaziz.dev shared inbox. GitHub Issues remains the support website; portfolio URL is optional and unconfirmed.
- Final owner smoke test of 1.4.0: name/icon, caption language, download, theme and About disclosure.
- Attach source matching the commit above when requested by the store.
- Stable Firefox ID and native host identifiers are intentionally unchanged.
- GitHub prerelease publication does not imply store approval.
