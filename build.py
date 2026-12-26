"""Bundle src/ into one self-contained index.html.  Run: python3 build.py"""
import re
from pathlib import Path
root = Path(__file__).parent
src = root / 'src'
html = (src / 'index.html').read_text()
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + (src / m[1]).read_text() + '</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (src / m[1]).read_text() + '</script>', html)
(root / 'index.html').write_text(html)
print('index.html', len(html) // 1024, 'KB')
