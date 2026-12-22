#!/usr/bin/env python3
"""Render Relay's SVG artwork for browsers and mobile; requires rsvg-convert."""
from pathlib import Path
import shutil
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ICONS = ROOT / 'browser/icons'
ASSETS = ROOT / 'mobile/app/assets'
for prefix, source, sizes in [('icon', 'transcript.svg', [16, 32, 48, 128]),
                              ('disabled', 'transcript-disabled.svg', [16, 32])]:
    for size in sizes:
        subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size),
                        str(ICONS / source), '-o', str(ICONS / f'{prefix}-{size}.png')], check=True)
shutil.copyfile(ICONS / 'icon-128.png', ASSETS / 'relay-logo.png')
# Preserve the existing opaque launcher canvas and 640px artwork viewport.
svg = ET.Element('svg', xmlns='http://www.w3.org/2000/svg', width='1024', height='1024', viewBox='0 0 1024 1024')
ET.SubElement(svg, 'rect', width='1024', height='1024', fill='#111214')
logo = ET.fromstring((ICONS / 'transcript.svg').read_text())
for key, value in {'x':'192', 'y':'192', 'width':'640', 'height':'640'}.items():
    logo.set(key, value)
svg.append(logo)
subprocess.run(['rsvg-convert', '-o', str(ASSETS / 'relay-icon.png')], input=ET.tostring(svg), check=True)
subprocess.run(['python3', str(ROOT / 'scripts/render-android-icon.py')], check=True)
