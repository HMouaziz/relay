#!/usr/bin/env python3
"""Render the existing vector logo with Android adaptive-mask breathing room.
Requires librsvg's rsvg-convert. Does not redraw or modify the logo paths.
"""
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
logo = ET.fromstring((ROOT / 'browser/icons/transcript.svg').read_text())
# A 544px viewport is 15% smaller than the previous 640px placement.
# Offset compensates for the artwork's asymmetric bounding box (the arrow).
logo.set('x', '225')
logo.set('y', '236')
logo.set('width', '544')
logo.set('height', '544')
svg = ET.Element('svg', xmlns='http://www.w3.org/2000/svg', width='1024', height='1024', viewBox='0 0 1024 1024')
svg.append(logo)
subprocess.run(['rsvg-convert', '--output', str(ROOT / 'mobile/app/assets/relay-adaptive.png')], input=ET.tostring(svg), check=True)
