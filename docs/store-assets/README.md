# Relay store graphics

Prepared from owner-provided Windows Chrome and Firefox screenshots on 2026-12-22. The actual popup content is preserved, cropped and scaled to 150%; surrounding tabs, account controls and unrelated page content are excluded. Firefox's existing rounded boundary is clipped to exclude the background at its corners. The logo outside the screenshot is rendered directly from the current SVG.

## Upload mapping

| Store field | File | Dimensions |
| --- | --- | --- |
| Chrome screenshot 1 | [chrome/01-ready.png](chrome/01-ready.png) | 1280 × 800 |
| Chrome screenshot 2 | [chrome/02-formats.png](chrome/02-formats.png) | 1280 × 800 |
| Chrome small promo tile | [chrome/promo-small.png](chrome/promo-small.png) | 440 × 280 |
| Chrome optional marquee | [chrome/promo-marquee.png](chrome/promo-marquee.png) | 1400 × 560 |
| Chrome store icon | [chrome/store-icon.png](chrome/store-icon.png) | 128 × 128 |
| Firefox screenshot 1 | [firefox/01-ready.png](firefox/01-ready.png) | 1280 × 960 |
| Firefox screenshot 2 | [firefox/02-formats.png](firefox/02-formats.png) | 1280 × 960 |

All exports are opaque 24-bit RGB PNGs. Firefox files are 4:3 and below the supplied 2400 × 1800 maximum; they are deliberately not enlarged to the maximum since the original popup is only 362 × 300 pixels. A higher-resolution original capture would improve popup text sharpness; the renderer does not invent or replace UI text.

These are two screenshots of the same ready state with different explanatory framing, not evidence of two separate interactions. No theme, format or language was changed in the supplied capture. Exact extension version in the captures is unverified. Chrome's pasted dashboard still showed draft 1.5.2; upload 1.5.3 if submitting the current package.

## Regenerate

Keep full original screenshots private/local:

- `.local/references/store-screenshots/Relay-chrome-full.PNG`
- `.local/references/store-screenshots/Relay-ff-full.PNG`

The originals are also unchanged in the owner's Downloads directory. They are not committed. The generator expects 1920 × 1080 originals with the popup coordinates in the script; adjust these when taking new captures.

Install Playwright in a separate tools directory and use the installed Chromium:

```sh
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node scripts/render-store-assets.cjs
```

Set `RELAY_SCREENSHOTS` to a different input directory if required. The renderer uses HTML/CSS for the layout and embeds the original captures at runtime. No AI-generated UI, retouched controls, gradients or replacement logo are used.

Common copy, dashboard fields and reviewer instructions: [STORE-LISTING.md](../../STORE-LISTING.md).
