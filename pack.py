# Repacks changed games into docs/ (python3 pack.py). To add a game or edit the menu, use build.mjs.
import base64, hashlib, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent
A, D = R / 'assets', R / 'docs'
FONTS = {'Baloo+2': ('Baloo 2', 'baloo2.woff2'), 'Grandstander': ('Grandstander', 'grandstander.woff2')}
LIBS = {'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js': 'three-r128.min.js'}
BAR = '<div class="bar">'
menu = (D / 'index.html').read_bytes().decode()
HEAD = re.search(r'<meta name="robots".*?[<]link rel="manifest"[^>]*>', menu).group(0).replace('href="', 'href="../')

def font(m):
    name, f = FONTS[m.group(1)]
    b = base64.b64encode((A / f).read_bytes()).decode()
    return '<' + f'style>@font-face{{font-family:"{name}";font-weight:600 800;src:url(data:font/woff2;base64,{b}) format("woff2")}}</style>'

def lib(m):
    return '<' + 'script>' + re.sub('</script', r'<\\/script', (A / LIBS[m.group(1)]).read_bytes().decode(), flags=re.I) + '</script>'

packed = {}
for src in sorted((R / 'games').glob('*.html')):
    h = src.read_bytes().decode()
    h = re.sub(r'[<]link[^>]+fonts\.googleapis\.com/css2\?family=([^:&"]+)[^>]*>', font, h)
    h = re.sub(r'[<]script src="(https?:[^"]+)"></script>', lib, h)
    if BAR not in h or not (D / src.stem / 'index.html').exists():
        sys.exit(f'{src.stem}: no top bar, or a new game (use build.mjs)')
    h = h.replace(BAR, BAR + '''<button class="quiet" onclick="location.href='../'">Games</button>''', 1).replace('</head>', HEAD + '</head>', 1)
    bad = re.search(r'''(?:src|href)="https?:[^"]+"|url\(["']?https?:[^)]+\)|@import[^;]+|fetch\(["'`]https?:[^)]+''', h)
    if bad:
        sys.exit(f'{src.stem} still needs the internet: {bad.group(0)[:120]}')
    packed[D / src.stem / 'index.html'] = h
BESIDE = (('voices', 'voice'), ('voices', 'voice2'), ('sounds', 'sounds'), ('art', 'rider-art'), ('art', 'horse-art'))  # files that sit beside a page
missing = [f'{folder}/{f.parent.name}.{kind}.js' for f, h in packed.items() for folder, kind in BESIDE
           if f'{kind}.js' in h and not (R / folder / f'{f.parent.name}.{kind}.js').exists()]
if missing:
    sys.exit('Missing: ' + ', '.join(missing) + '. Nothing was changed.')
for f, h in packed.items():
    f.write_bytes(h.encode())
    for folder, kind in BESIDE:
        v, o = R / folder / f'{f.parent.name}.{kind}.js', f.parent / f'{kind}.js'
        if f'{kind}.js' in h:
            o.write_bytes(v.read_bytes())
        elif o.exists():
            o.unlink()
(D / 'licenses.txt').write_bytes((A / 'licenses.txt').read_bytes())
skip = ('sw.js', 'licenses.txt', '.DS_Store')
files = [f.relative_to(D).as_posix() for f in D.rglob('*') if f.is_file() and f.suffix != '.html' and f.name not in skip]
listed = '["./",' + ','.join(f'"{x}"' for x in sorted(files + [p.parent.name + '/' for p in packed])) + ']'
menu = re.sub(r'need=\[[^\]]*\]', lambda m: 'need=' + listed, menu)
(D / 'index.html').write_bytes(menu.encode())
v = hashlib.sha256()
for k in sorted(f.relative_to(D).as_posix() for f in D.rglob('*') if f.is_file() and f.name not in ('sw.js', '.DS_Store')):
    v.update(k.encode() + (D / k).read_bytes())
sw = re.sub(r',F=\[[^\]]*\]', lambda m: ',F=' + listed, (D / 'sw.js').read_bytes().decode())
(D / 'sw.js').write_bytes(re.sub(r'our-games-[0-9a-f]{12}', 'our-games-' + v.hexdigest()[:12], sw).encode())
print('packed', len(packed), 'games')
