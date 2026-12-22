# Store submission maintenance

The field-and-content sheet is [STORE-LISTING.md](../STORE-LISTING.md). Keep operational guidance here, not in the copy sheet.

## Pending items

- Verify delivery/replies for relay@mouaziz.dev; setup is not yet confirmed.
- Official URL stays blank until mouaziz.dev domain ownership is verified in the dashboard. A future Relay product page can replace the GitHub homepage URL.
- Chrome's last supplied dashboard showed draft 1.5.2. The current prepared package is 1.5.3; uploading it supplies the shared summary from its manifest.
- The checklist selections in the copy sheet describe intended submission answers, not confirmation that the owner has submitted or certified them. The publisher must review the actual certifications.
- Verified CRX uploads remain off until signed-CRX packaging and a secure independent key backup are ready. Existing release packages are ZIPs.
- GitHub publication does not establish browser-store approval. Record store URLs/status when available.

## Version and source matching

Use the source ZIP matching the browser package. Historical 1.5.2 binaries and their source remain unchanged; that source builds to `dist/`. Version 1.5.3 source builds to `releases/browser/1.5.3/`. See [1.5.2 release notes](releases/BROWSER-RELEASE-1.5.2.md) and [1.5.3 release notes](releases/BROWSER-RELEASE-1.5.3.md).

Packaging copies readable JavaScript unchanged and generates the per-browser manifest. This is why Firefox's source-processing question is Yes. No Node dependencies or icon rendering are needed to reproduce the ZIPs.

## Permission and privacy rationale

The `declarativeContent` permission only removes legacy toolbar rules. Its necessity for a first store release may be questioned; removing it requires a separately checked package change. Do not describe it as necessary for caption retrieval.

Web history and Website content reflect tab/video URL handling and metadata/caption processing, even though most processing is local. Requests go directly to YouTube; no developer collection service exists. The browser may attach the existing YouTube session, but Relay does not read/export cookie values or collect passwords. No location lookup or interaction logging is implemented. Ordinary requests expose network metadata to YouTube. Keep disclosures consistent with [PRIVACY.md](../PRIVACY.md) and revisit them before changing data handling.

Firefox's manifest declares browsingActivity and websiteContent transmission, adds theme, and omits declarativeContent. Chrome's theme appearance follows system/browser-provided CSS rather than Firefox's theme API.

## Graphics

See [asset inventory and capture provenance](store-assets/README.md). Full owner captures remain local; only popup crops appear in published layouts. Their exact installed version was not independently verified. Shared graphic assets do not prove platform/device acceptance.

Use browser-specific captures. Mobile CSV/sharing, planned lyrics and audio transcription are not browser features. Brand identity and publisher remain Relay by mouaziz.dev.

## Field limits

| Chrome field | Maximum characters |
| --- | --- |
| Summary (manifest) | 132 |
| Description | 16,000 |
| Single purpose | 1,000 |
| Each permission justification | 1,000 |
| Homepage / support / privacy URL | 2,048 each |
| Test username / password | 100 each |
| Additional test instructions | 500 |

## Omarchy helper

No Omarchy marketplace listing is planned. The helper is a GitHub release asset, separate from the regular browser extensions. See [helper instructions](OMARCHY-HELPER.md). Its Chromium registration needs the actual installed extension ID, including the store ID when available.

## References

Checked 2026-12-22:

- [Chrome listing fields and images](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)
- [Chrome categories](https://developer.chrome.com/docs/webstore/best-practices#choose-your-extensions-category-well)
- [Chrome privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [Chrome local-data disclosures](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- [Mozilla source submission](https://extensionworkshop.com/documentation/publish/source-code-submission/)
- [Mozilla add-on policies](https://extensionworkshop.com/documentation/publish/add-on-policies/)

- [Chrome listing quality guidance](https://developer.chrome.com/docs/webstore/best-listing)
