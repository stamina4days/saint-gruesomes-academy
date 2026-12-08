#!/usr/bin/env python3
"""Keeps the game's files sorted and its file lists up to date.

GitHub runs this automatically (see .github/workflows/assets.yml) whenever art, music, or sound files are uploaded.
It can also be run by hand from the top folder of the game: python3 tools/sort_assets.py

What it does:
  1. Moves any picture uploaded into art/ (or any sound uploaded into sfx/) into its folder, based on the start of
     its name (see the rules below), even if it was uploaded into the wrong folder. A file with the same name as one
     already in a folder replaces it, so uploading a new d_beck.webp swaps out the old one.
  2. Writes js/engine/assets.js, the list the game uses to find every file by name.
  3. Writes the offline list in sw.js, and changes its cache name whenever any picture or song changes,
     so players always get the newest art.
  4. Updates any fixed file paths written in the code (like url(../art/menu_bg.webp) in the styles) to the new folders,
     and bumps the ?v= tags in index.html when it changes code, so browsers load the new versions.

Pictures keep their names when they move, and the code only ever asks for a file by name, so moving a file never breaks the game.
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# ---------- where each kind of picture goes ----------
# characters: d_ (talking portraits), p_ (small portraits), m_ (monster-form talking portraits), sp_ (full-body sprites), one folder per person
CHAR_PREFIXES = ('d_', 'p_', 'm_', 'sp_')
# a few portrait names that belong in someone else's folder
CHAR_ALIAS = {'sloanec': 'sloane', 'gorgon': 'tamsin'}
# everything else, by the start of the name (checked in order; the first match wins)
ART_RULES = [
    ('bg_', 'backgrounds'),
    ('ft_', 'scenes'),
    ('polaroid', 'scenes'),
    ('pip_sketch', 'scenes'),
    ('ch1_mirror', 'scenes'),
    ('op_', 'cutscenes/opening'),
    ('cx_', 'cutscenes/portal'),
    ('rt_', 'cutscenes/portal'),
    ('x_', 'cutscenes/portal'),
    ('i_', 'items'),
    ('ov_', 'items'),
    ('tg_', 'ui'),
    ('hb_', 'ui'),
    ('menu_', 'ui'),
    ('paper_', 'ui'),
    ('stamp', 'ui'),
    ('cl_', 'ui'),  # the claw machine: cabinet, claw, and prizes
]
CARD = re.compile(r'^ch\d+_card$')  # chapter select cards
SFX_RULES = [('amb_', 'ambient'), ('ui_', 'ui')]
SFX_DEFAULT = 'story'
ART_EXT = ('.webp', '.png', '.jpg', '.jpeg')
AUDIO_EXT = ('.mp3', '.ogg', '.wav', '.m4a')


def art_folder(stem):
    for p in CHAR_PREFIXES:
        if stem.startswith(p):
            who = stem[len(p):].split('_')[0]
            return 'characters/' + CHAR_ALIAS.get(who, who)
    if CARD.match(stem):
        return 'ui'
    for p, folder in ART_RULES:
        if stem.startswith(p):
            return folder
    return None  # unknown kind of picture: it stays where it was uploaded


def sfx_folder(stem):
    for p, folder in SFX_RULES:
        if stem.startswith(p):
            return folder
    return SFX_DEFAULT


def walk(top, exts):
    out = []
    for d, _, files in os.walk(top):
        for f in files:
            if f.lower().endswith(exts):
                out.append(os.path.join(d, f).replace(os.sep, '/'))
    return sorted(out)


def stem_of(path):
    return os.path.splitext(os.path.basename(path))[0]


notes = []


def sort_top(top, exts, folder_for):
    """Move every file that isn't in its folder into it: files uploaded straight into top/,
    and files uploaded into the wrong folder. The misplaced copy is the newer upload, so it replaces the one already in place."""
    if not os.path.isdir(top):
        return
    for src in walk(top, exts):
        f = os.path.basename(src)
        folder = folder_for(stem_of(f))
        if not folder:
            if os.path.dirname(src) == top:
                notes.append(f'left {src} where it is (no folder rule for that name)')
            continue
        dest_dir = f'{top}/{folder}'
        if os.path.dirname(src) == dest_dir:
            continue
        os.makedirs(dest_dir, exist_ok=True)
        for old in walk(top, exts):
            if old != src and stem_of(old) == stem_of(f):
                os.remove(old)
                notes.append(f'replaced {old}')
        os.replace(src, f'{dest_dir}/{f}')
        notes.append(f'moved {src} to {dest_dir}/{f}')


if '--lists-only' not in sys.argv:  # --lists-only rebuilds the lists without moving anything
    sort_top('art', ART_EXT, art_folder)
    sort_top('sfx', AUDIO_EXT, sfx_folder)

# ---------- the name list ----------
def index(top, exts):
    found = {}
    for p in walk(top, exts):
        s = stem_of(p)
        if s in found:
            notes.append(f'two files are named {s}: {found[s]} and {p} (the game uses {found[s]})')
            continue
        found[s] = p
    return dict(sorted(found.items()))


ART = index('art', ART_EXT)
MUSIC = index('music', AUDIO_EXT)
SFX = index('sfx', AUDIO_EXT)

ASSETS_JS = (
    "/* Where every picture, song, and sound effect lives, looked up by name.\n"
    "   This file is written automatically by tools/sort_assets.py whenever files are uploaded, so don't edit it by hand. */\n"
    f"const ASSET_PATHS = {{\n  art: {json.dumps(ART, separators=(',', ':'))},\n"
    f"  music: {json.dumps(MUSIC, separators=(',', ':'))},\n"
    f"  sfx: {json.dumps(SFX, separators=(',', ':'))}\n}};\n"
    "const artPath = n => ASSET_PATHS.art[n] || `art/${n}.webp`;\n"
    "const musicPath = n => ASSET_PATHS.music[n] || `music/${n}.mp3`;\n"
    "const sfxPath = n => ASSET_PATHS.sfx[n] || `sfx/${n}.mp3`;\n"
)

changed_code = []


def write(path, text):
    old = open(path, encoding='utf-8').read() if os.path.exists(path) else None
    if old != text:
        with open(path, 'w', encoding='utf-8') as fh:
            fh.write(text)
        return True
    return False


if write('js/engine/assets.js', ASSETS_JS):
    changed_code.append('js/engine/assets.js')

# ---------- fixed paths written in the code ----------
LITERAL = re.compile(r'((?:\.\./)?)((?:art|music|sfx)/[A-Za-z0-9_\-/]+\.(?:webp|png|jpe?g|mp3|ogg|wav|m4a))')
LOOKUP = {'art': ART, 'music': MUSIC, 'sfx': SFX}


def fix(m):
    pre, path = m.group(1), m.group(2)
    kind = path.split('/')[0]
    new = LOOKUP[kind].get(stem_of(path))
    return pre + new if new else m.group(0)


code_files = ['index.html'] + walk('css', ('.css',)) + walk('js', ('.js',))
for path in code_files:
    if path == 'js/engine/assets.js':
        continue
    text = open(path, encoding='utf-8').read()
    if write(path, LITERAL.sub(fix, text)):
        changed_code.append(path)

# ---------- the offline list ----------
media = list(ART.values()) + list(SFX.values()) + list(MUSIC.values())
h = hashlib.sha1()
for p in sorted(list(ART.values()) + list(MUSIC.values()) + walk('icons', ART_EXT)):
    h.update(p.encode())
    h.update(open(p, 'rb').read())
sw = open('sw.js', encoding='utf-8').read()
sw = re.sub(r"const CACHE='[^']*';", f"const CACHE='sg-offline-{h.hexdigest()[:8]}';", sw, count=1)
sw = re.sub(r'const ASSETS=\[.*?\];', 'const ASSETS=' + json.dumps(media, separators=(',', ':')) + ';', sw, count=1, flags=re.S)
write('sw.js', sw)

# ---------- cache tags ----------
if changed_code:
    tag = hashlib.sha1(''.join(open(p, encoding='utf-8').read() for p in changed_code).encode()).hexdigest()[:6]
    html = open('index.html', encoding='utf-8').read()
    write('index.html', re.sub(r'\?v=[A-Za-z0-9]+', '?v=g' + tag, html))

for n in notes:
    print(n)
print(f'{len(ART)} pictures, {len(MUSIC)} songs, {len(SFX)} sound effects')
