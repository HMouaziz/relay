"""Exercise the distributed helper with isolated HOME and no real registrations."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[2]
with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    command = ['python3', str(ROOT / 'scripts/package-helper.py'), '--output', str(tmp)]
    archive = Path(subprocess.check_output(command, text=True).strip())
    original = archive.read_bytes()
    subprocess.run(command, check=True, capture_output=True)
    assert archive.read_bytes() == original
    install_root = tmp / 'helper'
    with zipfile.ZipFile(archive) as z:
        assert set(z.namelist()) == {'README.md', 'LICENSE', 'native/install.py', 'native/theme_host.py'}
        z.extractall(install_root)
    env = {**os.environ, 'HOME': str(tmp / 'home')}
    host = install_root / 'native/theme_host.py'
    for browser, extra in [('chromium', ['--extension-id', 'a' * 32]), ('firefox', [])]:
        cmd = ['python3', str(install_root / 'native/install.py'), '--browser', browser, *extra]
        preview = json.loads(subprocess.check_output([*cmd, '--dry-run'], env=env, text=True))
        destination = Path(preview['destination'])
        assert destination.is_relative_to(tmp / 'home')
        assert preview['manifest']['path'] == str(host)
        assert not destination.exists()
        subprocess.run(cmd, env=env, check=True, capture_output=True)
        assert json.loads(destination.read_text()) == preview['manifest']
        subprocess.run(cmd, env=env, check=True, capture_output=True)
        before = destination.read_bytes()
        refused = subprocess.run([*cmd, '--extension-id', 'b' * 32], env=env, capture_output=True)
        assert refused.returncode != 0
        assert destination.read_bytes() == before
    assert os.access(host, os.X_OK)
print('PASS reproducible helper archive, standalone extraction, dry-run, browser IDs, idempotent installation and refusal to overwrite unrelated registrations.')
