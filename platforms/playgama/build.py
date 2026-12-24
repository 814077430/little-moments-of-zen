"""Package the Playgama edition from the repository root and platform overrides."""
from pathlib import Path
import re
import tempfile
import shutil
import zipfile

platform = Path(__file__).resolve().parent
root = platform.parent.parent
out = root / 'Little-Moments-of-Zen-Playgama-v9.zip'
with tempfile.TemporaryDirectory() as tmp:
    stage = Path(tmp)
    for p in root.iterdir():
        if p.is_file() and p.suffix in ('.html', '.js', '.css', '.webp', '.jpg', '.mp3') and p.name != 'site-start.js':
            shutil.copy2(p, stage / p.name)
    shutil.copytree(root / 'thumbs', stage / 'thumbs')
    shell = re.sub(r'<script\b[^>]*></script>', '', (root / 'index.html').read_text())
    (stage / 'game-shell.html').write_text(shell)
    for p in platform.iterdir():
        if p.suffix in ('.js', '.html', '.json'):
            shutil.copy2(p, stage / p.name)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(stage.rglob('*')):
            if p.is_file():
                z.write(p, p.relative_to(stage))
print(out)

