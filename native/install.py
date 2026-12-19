#!/usr/bin/env python3
"""Register the read-only bridge for this unpacked Chromium extension."""
import argparse
import hashlib
import json
import re
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser', choices=['chromium','firefox'], default='chromium')
    parser.add_argument('--user-data-dir', type=Path, help='Chromium profile root; not used for Firefox')
    parser.add_argument('--extension-id', help='Store ID or custom unpacked Chromium ID')
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    digest = hashlib.sha256(str(root).encode()).hexdigest()[:32]
    extension_id = ''.join(chr(ord('a') + int(c, 16)) for c in digest)
    host = root / 'native/theme_host.py'
    if args.browser == 'firefox' and args.user_data_dir:
        parser.error('--user-data-dir is Chromium-only')
    extension_id = args.extension_id or ('transcript-download@hmouaziz.github.io' if args.browser == 'firefox' else extension_id)
    if args.browser == 'chromium' and not re.fullmatch('[a-p]{32}',extension_id):
        parser.error('Chromium extension ID must be 32 letters a-p')
    if args.browser == 'firefox' and (len(extension_id)>255 or not re.fullmatch(r'[A-Za-z0-9@._{}-]+',extension_id)):
        parser.error('Invalid Firefox extension ID')
    manifest = {
        'name': 'local.omarchy.youtube_theme',
        'description': 'Read active Omarchy theme for YouTube Transcript Download',
        'path': str(host), 'type': 'stdio',
        'allowed_origins': [f'chrome-extension://{extension_id}/'],
    }
    if args.browser == 'firefox':
        manifest.pop('allowed_origins')
        manifest['allowed_extensions']=[extension_id]
        destination=Path.home()/'.mozilla/native-messaging-hosts/local.omarchy.youtube_theme.json'
    else:
        destination=(args.user_data_dir or Path.home()/'.config/chromium').expanduser()/'NativeMessagingHosts/local.omarchy.youtube_theme.json'
    if args.dry_run:
        print(json.dumps({'destination':str(destination),'manifest':manifest},indent=2))
        return
    host.chmod(0o755)
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() and json.loads(destination.read_text()) != manifest:
        raise SystemExit(f'Refusing to overwrite a different registration: {destination}')
    if not destination.exists():
        with destination.open('x') as handle:
            json.dump(manifest, handle, indent=2)
            handle.write('\n')
    print(f'Registered {destination}\nExtension ID: {extension_id}')


if __name__ == '__main__':
    main()
