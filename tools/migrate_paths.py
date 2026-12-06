#!/usr/bin/env python3
"""One-time change: makes the code ask for pictures and sounds by name (artPath, sfxPath) instead of by folder,
so tools/sort_assets.py can sort files into folders without breaking anything. Safe to run more than once."""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
DYN = re.compile(r'art/((?:[A-Za-z0-9_]|\$\{[^}]+\})+)\.webp')


def dyn(m):
    g = m.group(1)
    if '${' not in g:
        return m.group(0)
    whole = re.fullmatch(r'\$\{([^}]+)\}', g)
    return '${artPath(' + whole.group(1) + ')}' if whole else '${artPath(`' + g + '`)}'


for f in sorted(glob.glob('js/**/*.js', recursive=True)):
    if f.endswith('assets.js'):
        continue
    s = open(f, encoding='utf-8').read()
    t = DYN.sub(dyn, s).replace("'art/' + n + '.webp'", 'artPath(n)').replace("'sfx/' + n + '.mp3'", 'sfxPath(n)')
    if t != s:
        open(f, 'w', encoding='utf-8').write(t)
for f in ('css/game.css', 'css/school.css'):
    s = open(f, encoding='utf-8').read()
    for name in ('ft_', 'pip_sketch', 'ch1_mirror'):
        s = s.replace(f"[style*='art/{name}']", f"[style*='/{name}']")
    open(f, 'w', encoding='utf-8').write(s)
s = open('index.html', encoding='utf-8').read()
if 'js/engine/assets.js' not in s:
    s = re.sub(r'(<script src="js/engine/core\.js\?v=([A-Za-z0-9]+)"></script>)', r'<script src="js/engine/assets.js?v=\2"></script>\n\1', s, count=1)
    open('index.html', 'w', encoding='utf-8').write(s)
print('code now asks for files by name')
