# Relay — store listing and submission reference

Last updated: 2026-12-22.

This is the maintained source for browser-store listing copy and reviewer information. Update it whenever the product name, supported features, permissions, privacy behaviour, support details or release build changes. Keep claims specific to the browser extension; mobile-only features and planned lyrics support are not current extension features.

## Submission status

- Public name: **Relay**.
- Publisher / developer display name: **mouaziz.dev**.
- Product attribution: **Relay by mouaziz.dev**.
- Current release candidate: **1.5.2**, named **Relay** in the manifest and interface. GitHub prerelease, owner accepted for marketplace submission on 21 December 2026. A new macOS test was explicitly skipped. Store review/approval remains pending.
- Previous hardware-tested package: **1.3.9**, source `250863eedd1dbdd8c7cae7e45c9299a739839b30`. The prior 1.4.0 packages are recorded in docs/releases/BROWSER-RELEASE-1.4.0.md; the current candidate is described in docs/releases/BROWSER-RELEASE-1.5.2.md.
- Support email: **relay@mouaziz.dev** (owner-confirmed address; shared inbox creation and delivery test pending).
- Publisher website: **https://mouaziz.dev**.
- Issue tracker: **https://github.com/HMouaziz/relay/issues**.
- Privacy policy wording now covers both browsers.
- Store publication and approval are not complete.

## Publisher identity

Use **mouaziz.dev** as the public publisher across browser-store listings. The shared publisher mark is **/// mouaziz.dev**; Relay retains its own name and logo. Public attribution should read **Relay by mouaziz.dev**, without a personal-name byline. GitHub remains **@hmouaziz**.

## Summary

Copy or download YouTube captions as text or subtitles, ready for your AI chats, notes and research.

## Description

Bring context to your AI with Relay.

Relay copies or downloads existing captions from YouTube videos so you can add them to an AI conversation, keep research material or work with subtitles.

- Copy or download plain text, SRT, VTT or JSON.
- Choose from the video’s available caption languages.
- Start with a language selected from your browser preferences.
- Save through your browser’s normal download settings.
- Follow your browser’s appearance, with optional Omarchy theme integration.

Relay retrieves existing captions; it does not generate transcripts, download video or produce AI summaries. Caption availability depends on the video, and automatic captions may contain mistakes. Files are not automatically sent to an AI service.

Caption requests go directly to YouTube. Transcripts are processed locally, with no developer-operated backend, analytics or advertising.

Free and open source. Relay by mouaziz.dev. Not affiliated with or endorsed by YouTube or Google.

## Chrome Web Store — 1.5.2

Upload: `releases/browser/1.5.2/relay-chromium-1.5.2.zip`. Do not upload the Firefox or source archive as the Chrome extension package.

### Product details

- Name: **Relay** (taken from the uploaded manifest).
- Publisher: **mouaziz.dev**.
- Recommended category: **Tools**.
- Language: **English**.
- Mature content: **No**; Relay is a general-purpose caption utility.
- Licence: **MIT**.
- Homepage: **https://github.com/HMouaziz/relay** until the portfolio has a Relay product page; then use that page on **https://mouaziz.dev**.
- Publisher website / official URL: **https://mouaziz.dev**; select as an official URL only after domain verification.
- Support URL: **https://github.com/HMouaziz/relay/issues**.
- Support email: **relay@mouaziz.dev** (test the inbox before publication).
- Privacy policy: **https://github.com/HMouaziz/relay/blob/main/PRIVACY.md**.

Short description already supplied by the 1.5.2 manifest:

> Bring YouTube captions to your AI chats, notes and research. Export text, JSON or subtitles.

### Detailed description — paste into Chrome

Copy or download YouTube captions for your AI chats, notes and research.

Relay turns a video's existing captions into useful text or subtitle files. Open a YouTube video, click Relay, choose a caption language and format, then copy the transcript or download it.

- Copy or download plain text (.txt), JSON (.json), SubRip (.srt) or WebVTT (.vtt).
- Choose from the video's available caption languages, with an initial selection based on your browser preferences.
- Save using your browser's normal download settings.
- Use a compact interface that follows the browser's light or dark appearance.
- Add exact Omarchy theme matching with the optional local helper.

Paste the result into your preferred AI chat, keep it as research material or use it in a subtitle workflow. Relay does not send transcripts to an AI service automatically.

Relay downloads existing captions; it does not transcribe audio or generate summaries. Availability depends on the video, and automatic captions may contain mistakes.

Caption requests go directly to YouTube. Transcripts are processed locally, with no developer-operated backend, analytics or advertising. No Relay account or subscription is required.

Free and open source under the MIT licence.
Relay by mouaziz.dev. Not affiliated with or endorsed by YouTube or Google.

### Privacy practices — single purpose

> Retrieve existing captions from the YouTube video the user opens and let the user copy or download them as text, JSON or subtitle files.

### Permission justifications — paste into the corresponding fields

| Permission | Justification |
| --- | --- |
| activeTab | Grants temporary access to the selected YouTube tab when the user invokes Relay, so it can read the video's caption metadata and retrieve the selected captions without persistent site access. |
| scripting | Runs packaged extension functions in the invoked YouTube tab to read video and caption metadata and retrieve caption data. No downloaded executable code is injected. |
| downloads | Saves the user-requested transcript file through Chrome's download manager and monitors that download until completion so its temporary file URL can be safely released. |
| tabs | Reads tab URLs on navigation, tab switching and startup to enable the Relay action on supported YouTube pages and disable it elsewhere. These checks are local; Relay does not retain a browsing log or send these URLs to the developer. |
| nativeMessaging | Communicates with an optional, separately installed local Omarchy appearance helper to read colours and font settings. It is not needed for caption retrieval, and no transcript data is sent to the helper. Windows and macOS do not use it. |
| declarativeContent | Removes persisted toolbar visibility rules left by earlier unpacked versions, preventing those rules from overriding the current explicit enabled/disabled state. Version 1.5.2 uses it for this legacy cleanup only. |

Maintainer note: the `declarativeContent` explanation describes the actual submitted package. Its legacy-only role may attract a minimum-permissions question for a first store release. Do not claim it is needed to extract captions; removing it would require a separately reviewed package change, not a listing edit.

### Remote code

Select **No, I am not using remote code**.

Explanation, if requested:

> All executable JavaScript is included in the extension package. YouTube responses are parsed as video metadata and caption data; they are not evaluated as executable code.

### Data usage

For this implementation, disclose **Web history** (tab/video URLs) and **Website content** (video metadata and captions). This is a mapping of the code's behaviour to the dashboard categories, not a claim that the developer receives this data. Chrome's disclosure rules also cover local processing.

Tab URLs are examined locally for toolbar availability. Selected video/caption requests go to YouTube; captions remain local until the user copies or downloads them. Relay has no developer-operated collection endpoint, tracking or sale of data. The browser may attach its existing YouTube session to the primary request; Relay does not read/export cookie values or collect passwords. Do not describe the extension as making no data transmissions.

The three data-use certifications about no prohibited sale/transfer, no unrelated use/transfer, and no use for creditworthiness or lending apply to the current implementation. Read the dashboard wording before affirming them; update these notes if the implementation changes.

### Reviewer testing notes

> Open a public YouTube video with captions and invoke Relay. Select a language and TXT, JSON, SRT or VTT. Copy writes the completed transcript in the selected format; Download saves through Chrome's normal download settings. A temporary extension tab keeps the download alive and closes after successful completion. Missing captions and request failures are shown in the popup. No Relay login or payment is required.
>
> Caption requests go directly to YouTube. The primary request may use the existing YouTube session. An empty primary response can trigger an alternate player request with credentials omitted. No developer-operated service receives the transcript.
>
> The Omarchy native helper is optional and is not bundled in the browser ZIP. Caption retrieval, copying and downloading work without it. Other desktop environments use browser-provided system appearance.

### Store graphics

- Existing 128 × 128 icon: `browser/icons/icon-128.png`.
- Supply at least one actual browser screenshot at 1280 × 800 or 640 × 400; up to five are supported. Use the submitted version and exclude personal browsing information.
- Promotional video and promotional tiles are optional. Tile sizes, if used: 440 × 280 (small) and 1400 × 560 (marquee).

Chrome references checked 2026-12-22: [listing fields and graphics](https://developer.chrome.com/docs/webstore/cws-dashboard-listing), [categories](https://developer.chrome.com/docs/webstore/best-practices#choose-your-extensions-category-well), [privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy), [local-data disclosures](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq).

## Firefox categories

- [x] Download Management
- [x] Photos, Music & Videos

Leave the other categories, including “My add-on doesn't fit into any of the categories”, unchecked.

## Support

- **Email:** relay@mouaziz.dev — create and test the shared inbox before publication.
- **Website:** https://mouaziz.dev
- **Issue tracker:** https://github.com/HMouaziz/relay/issues

## Licence

**MIT**. See [LICENSE](LICENSE), included in both browser packages.

## Privacy policy

Canonical repository document: [PRIVACY.md](PRIVACY.md).

Current public link:
https://github.com/HMouaziz/relay/blob/main/PRIVACY.md

The policy covers direct caption requests to YouTube, possible use of the existing YouTube session, local transcript processing, download lifetime, tab URL checks, browser language preferences and optional local Omarchy appearance integration. Do not describe the extension as transmitting no data: caption requests necessarily transmit data to YouTube, even though there is no developer-operated collection service.

Prefer a stable published policy URL once the Relay release is ready. Keep store data disclosures consistent with the policy and Firefox manifest declarations.

## Reviewer notes — Firefox 1.5.2 candidate

Update the version, source reference and output filename below whenever preparing a different submission. These notes describe the current browser extension, not the mobile app.

> This extension retrieves existing YouTube captions and copies or downloads TXT, SRT, VTT or JSON. It does not generate captions or summaries.
>
> To test, open a public YouTube video with captions, click the extension, select a caption language and download format, then download. No extension account is required. Missing captions and retrieval failures are reported in the popup.
>
> Requests go directly to YouTube over HTTPS using its internal player/caption endpoints. The primary request may use the existing YouTube session. An empty primary response can trigger an alternate player request using an Android client context with credentials omitted. No developer-operated service receives the data.
>
> Permissions: activeTab and scripting access the invoked video page; tabs supports toolbar availability checks; downloads saves exports; theme reads Firefox’s appearance; nativeMessaging supports an optional, separately installed Omarchy appearance bridge. The bridge is not required for caption downloads.
>
> Copy writes the selected export format to the clipboard only when clicked after retrieval completes. It never reads the clipboard and adds no permissions.
>
> A temporary extension tab owns the download while it completes, allowing the popup to close safely.
>
> All executable JavaScript is supplied as readable source. There is no minification, bundling, transpilation or remote executable code. A Python packaging script generates the Firefox-specific manifest and copies the extension files unchanged.

### Reproduction instructions to include with source submission

These instructions apply to the **original 1.5.2 source attachment**, whose layout remains unchanged. Current `main` now keeps extension source in `browser/` and writes packages to `releases/browser/1.5.2/`; do not replace the original submission source archive with an arbitrary newer checkout.

1. Use the recorded release commit for version 1.5.2 (see docs/releases/BROWSER-RELEASE-1.5.2.md). Supply the matching source archive with the submission; a repository link alone is not the source attachment.
2. Install Python 3. Packaging was verified with Python **3.14.8 on Linux**. No third-party Python packages, Node dependencies or network access are needed for packaging.
3. From the extracted repository root, run:

   ```sh
   python3 scripts/package.py --browser firefox
   ```

4. The result is `dist/relay-firefox-1.5.2.zip`.

The 1.5.2 packages were reproduced byte-for-byte from the matching release source archive before GitHub upload. Repeat the comparison against the actual upload after any release change. The script uses a fixed file list, timestamps and permissions; compare extracted file names and contents as well when build environments differ.

The source attachment must include `scripts/package.py`, the root manifest, every file referenced by its packaging file list and the PNG icons. A source archive of the pinned browser commit includes these. The mobile worktree and its dependencies are not needed to build browser packages.

## Release maintenance checklist

- [x] Apply Relay branding to the extension itself and prepare the intended release version.
- [ ] Create/test relay@mouaziz.dev shared inbox. Address and publisher website confirmed; inbox delivery/reply test still pending.
- [ ] Review privacy text and store data disclosures against the actual package.
- [x] Update reviewer version, pinned source revision and archive filename.
- [x] Rebuild from the supplied source and compare with the published GitHub release archives.
- [ ] Attach matching source and reproduction instructions.
- [ ] Check listing screenshots and claims describe the submitted browser build.
- [ ] After publishing, record the store URLs and replace temporary branch links where appropriate.

## Policy references

Checked 2026-12-21; recheck before submission because requirements can change.

- [Mozilla source-code submission](https://extensionworkshop.com/documentation/publish/source-code-submission/)
- [Mozilla add-on policies](https://extensionworkshop.com/documentation/publish/add-on-policies/)
