# Repacks the games that are already on the menu: run `python3 pack.py` after changing a page in games/.
# It needs nothing installed beyond Python 3. Use build.mjs (needs Node) to add a game or change the menu.
# The strings and steps here mirror build.mjs; change both together.
import base64
import hashlib
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
GAMES, ASSETS, DOCS = HERE / 'games', HERE / 'assets', HERE / 'docs'
FONTS = {'Baloo+2': ('Baloo 2', 'baloo2.woff2'), 'Grandstander': ('Grandstander', 'grandstander.woff2')}
LIBS = {'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js': 'three-r128.min.js'}
BAR = '<div class="bar">'
GAMES_BUTTON = '<button class="quiet" onclick="location.href=\'../\'">Games</button>'
HEAD = (
    '<meta name="robots" content="noindex,nofollow">'
    '<meta name="apple-mobile-web-app-capable" content="yes">'
    '<meta name="mobile-web-app-capable" content="yes">'
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
    '<meta name="apple-mobile-web-app-title" content="Our Games">'
    '<link rel="apple-touch-icon" href="../icon-180.png">'
    '<link rel="manifest" href="../manifest.json">'
)
ONLINE = re.compile(
    r'''(?:src|href)="https?:[^"]+"|url\(["']?https?:[^)]+\)|@import[^;]+|fetch\(["'`]https?:[^)]+''')


def pack(name, page):
    def font(m):
        if m[1] not in FONTS:
            raise SystemExit(f'{name}: add font {m[1]} to assets/ and FONTS')
        family, file = FONTS[m[1]]
        data = base64.b64encode((ASSETS / file).read_bytes()).decode('ascii')
        return (f'<style>@font-face{{font-family:"{family}";font-weight:600 800;'
                f'src:url(data:font/woff2;base64,{data}) format("woff2")}}</style>')

    def library(m):
        if m[1] not in LIBS:
            raise SystemExit(f'{name}: add library {m[1]} to assets/ and LIBS')
        code = (ASSETS / LIBS[m[1]]).read_bytes().decode('utf-8')
        code = re.sub(r'</script', lambda _: '<\\/script', code, flags=re.I | re.A)
        return f'<script>{code}</script>'

    page = re.sub(r'<link[^>]+fonts\.googleapis\.com/css2\?family=([^:&"]+)[^>]*>', font, page)
    page = re.sub(r'<script src="(https?:[^"]+)"></script>', library, page)
    if BAR not in page:
        raise SystemExit(f'{name}: no top bar for the Games button')
    page = page.replace(BAR, BAR + GAMES_BUTTON, 1).replace('</head>', HEAD + '</head>', 1)
    bad = ONLINE.search(page)
    if bad:
        raise SystemExit(f'{name} still needs the internet: {bad[0][:120]}')
    return page.encode('utf-8')


# Work everything out first, so an error leaves docs/ untouched.
packed = {}
for source in sorted(GAMES.glob('*.html')):
    if not (DOCS / source.stem).is_dir():
        raise SystemExit(f'{source.stem} is not on the menu yet: use build.mjs to add it')
    packed[f'{source.stem}/index.html'] = pack(source.stem, source.read_bytes().decode('utf-8'))

files = {f.relative_to(DOCS).as_posix(): f for f in DOCS.rglob('*') if f.is_file() and f.name != '.DS_Store'}
del files['sw.js']
version = hashlib.sha256()
for path in sorted(files):
    version.update(path.encode('utf-8'))
    version.update(packed[path] if path in packed else files[path].read_bytes())
worker, changed = re.subn(rb"'our-games-[0-9a-f]{12}'", b"'our-games-%s'" % version.hexdigest()[:12].encode(),
                          (DOCS / 'sw.js').read_bytes(), count=1)
if changed != 1:
    raise SystemExit('docs/sw.js: no cache name to update')

for path, data in packed.items():
    (DOCS / path).write_bytes(data)
(DOCS / 'sw.js').write_bytes(worker)
print('packed', ', '.join(packed))
