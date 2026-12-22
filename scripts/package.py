#!/usr/bin/env python3
"""Build reviewable browser archives, without installing or publishing anything."""
import argparse
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
BROWSER = ROOT / 'browser'
FIREFOX_ID = 'transcript-download@hmouaziz.github.io'
FILES = ('api.js','download.js','download-jobs.js','save.js','save.html','save.css','languages.js','background-v2.js','captions.js','format.js','popup-state.js','popup.js','popup.html','popup.css','theme.js','LICENSE','PRIVACY.md')

def browser_manifest(browser):
    manifest = json.loads((BROWSER/'manifest.json').read_text())
    if browser == 'firefox':
        manifest.pop('minimum_chrome_version',None)
        manifest['background'] = {'scripts':['background-v2.js'],'type':'module'}
        manifest['permissions'].remove('declarativeContent')
        manifest['permissions'].append('theme')
        manifest['browser_specific_settings'] = {'gecko':{
            'id':FIREFOX_ID,'strict_min_version':'140.0',
            # Caption requests transmit video URLs and session-bound request data to YouTube.
            'data_collection_permissions':{'required':['browsingActivity','websiteContent']}}}
    return manifest

def build(browser, destination):
    destination.mkdir(parents=True,exist_ok=True)
    manifest = browser_manifest(browser)
    archive = destination/f'relay-{browser}-{manifest["version"]}.zip'
    names = list(FILES)+sorted(str(p.relative_to(BROWSER)) for p in (BROWSER/'icons').glob('*.png'))
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as output:
        for name,data in [('manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())]+[(name,((ROOT if name in ('LICENSE','PRIVACY.md') else BROWSER)/name).read_bytes()) for name in names]:
            info=zipfile.ZipInfo(name,(2026,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16
            output.writestr(info,data)
    return archive

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser',choices=['chromium','firefox','all'],default='all')
    parser.add_argument('--output',type=Path,default=ROOT/'releases'/'browser'/browser_manifest('chromium')['version'])
    args=parser.parse_args()
    for browser in (['chromium','firefox'] if args.browser=='all' else [args.browser]):print(build(browser,args.output))
