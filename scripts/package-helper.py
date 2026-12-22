#!/usr/bin/env python3
"""Package the optional theme helper; does not install or modify desktop settings."""
import argparse
import json
from pathlib import Path
import zipfile
ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'browser/manifest.json').read_text())['version']

def build(destination):
    destination.mkdir(parents=True, exist_ok=True)
    archive = destination / f'relay-omarchy-helper-{VERSION}.zip'
    files = [('README.md', ROOT / 'docs/OMARCHY-HELPER.md'),
             ('LICENSE', ROOT / 'LICENSE'),
             ('native/install.py', ROOT / 'browser/native/install.py'),
             ('native/theme_host.py', ROOT / 'browser/native/theme_host.py')]
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as output:
        for name, source in files:
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o100755 if name.endswith('.py') else 0o100644) << 16
            output.writestr(info, source.read_bytes())
    return archive

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'releases/browser' / VERSION)
    print(build(parser.parse_args().output))
