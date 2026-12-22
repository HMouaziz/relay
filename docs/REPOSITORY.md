# Repository maintenance

Relay has one canonical checkout on Hestia: `/home/hm/Projects/relay`.
Browser source lives in `browser/`; the mobile application lives in `mobile/app/`.
Run browser test and packaging commands from the repository root.

## Releases

`python3 scripts/package.py` builds the browser archives into `releases/browser/<manifest version>/`.
Use `--output PATH` for a disposable verification build. The script packages browser runtime files and root LICENSE/PRIVACY.md; it never packages mobile dependencies or local evidence.

Preserve published release archives, checksums and source snapshots. Historical release notes under `docs/releases/` retain the commands and paths valid at their pinned commits. The 1.5.2 reviewer source attachment predates this reorganization and still builds to `dist/`. New source snapshots should document the current layout.

Android APKs belong in `releases/android/<app version>/`. EAS builds run from `mobile/app/`; `.easignore` excludes release artifacts and local archives while retaining the shared formatter at `browser/format.js`.

## Hestia compatibility paths

The old `/home/hm/Work/plugins/youtube-transcripts-chromium` path links to `browser/`. Chromium and both native-host registrations still use that old path, so keep this link until the installed extension and registrations have been deliberately migrated. Do not reload it from another directory without checking the Chromium extension ID and native-host allowed origins.

The former `relay-release` and `transcript-download-mobile` paths link to the canonical checkout. `dist/` is a local compatibility view of preserved release files, not a second artifact store. New work should use `releases/` directly.

`.local/migration/inventory.json` records each original artifact path, checksum and destination. Identical duplicate files were consolidated; different same-name files were preserved in `.local/archive/artifact-conflicts/`.

The historical workbench was moved intact to `.local/workbench/`, with its old location linked for reference. Its old declarations and evidence are historical, not verification of the new layout. Do not rewrite immutable records to make them look current. A future workbench run needs a new layout-aware workstream/profile.

The early Codex plugin prototype is in `.local/archive/codex-plugin-prototype/`; owner mockups and the portfolio brief are in `.local/references/`. These are local records, not application runtime or public source.

The old Expo development servers were stopped during consolidation. To start a fresh session, use the commands in `mobile/README.md` from the canonical checkout; old development QR codes may no longer be valid.
