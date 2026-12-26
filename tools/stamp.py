"""Mark every file link with a fingerprint so browsers fetch what changed. Run before each commit:

    python3 tools/stamp.py
"""
import glob, hashlib, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
mark = lambda paths: hashlib.sha1(b''.join(open(p, 'rb').read() for p in sorted(paths))).hexdigest()[:8]
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'((?:src|href)=")((?:js|vendor)/[\w.]+|style\.css|skins/[\w.]+)(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={mark([m[2]])}"', s)
art = mark(p for p in glob.glob('skins/**/*', recursive=True) if os.path.isfile(p) and not p.endswith('.md'))
s = re.sub(r'<html lang="en"(?: data-art="\w+")?>', f'<html lang="en" data-art="{art}">', s)
open('index.html', 'w', encoding='utf-8').write(s)
print('stamped', art)
