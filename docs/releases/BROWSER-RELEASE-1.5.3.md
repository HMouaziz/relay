# Browser 1.5.3

Relay by mouaziz.dev. Source tag: `v1.5.3`.

Corrects the logo arrow by replacing overlapping stroked segments with a single pointed outline. Browser icon variants and mobile source artwork derive from the same SVG. Caption retrieval, exports, popup layout and permissions are unchanged. The manifest summary now matches the shared store listing.

Adds a standalone optional Omarchy theme-helper ZIP with agent-friendly install, update and removal instructions. No Omarchy shell plugin or marketplace submission is planned.

Build from the repository root:

```sh
python3 scripts/render-icons.py  # Only needed to regenerate supplied PNGs; requires librsvg.
python3 scripts/package.py
python3 scripts/package-helper.py
```

Outputs are under `releases/browser/1.5.3/`. The source attachment includes browser source, packaging scripts and supplied icons; no mobile dependencies are needed to reproduce browser packages. Store review and device acceptance of this artwork revision remain separate from automated checks. Previously released ZIPs/APKs are unchanged.

Validation: browser core/failure/toolbar/progress/popup/platform suites, native theme tests, helper archive reproducibility and isolated-home installation tests passed. Mobile TypeScript and lint passed. The revised 128px arrow was visually inspected.
