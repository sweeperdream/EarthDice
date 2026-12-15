"""Build both public archives from a fixed list, without source-machine metadata."""
import base64
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import zipfile

VERSION = "1.0.0"
COMPLETED = "2026-12-14"
AUTHOR = "sweeperdream"
COPYRIGHT_YEAR = 2026
RELEASE_DATE = (2026, 12, 14, 0, 0, 0)
root = Path(__file__).resolve().parent.parent

notice_files = ('LICENSE', 'LICENSE-CC-BY-4.0.txt', 'NOTICE.md')
game_files = ('DATA.md', '游玩说明.txt', *notice_files)

# No recursive collection. Internal notes, test output and saves stay local.
source_files = (
    'index.html',
    'README.md',
    '.gitignore',
    *game_files,
    'src/licenses.js',
    'src/about.js',
    'src/explore.js',
    'tests/about.py',
    'src/atlas.js',
    'src/engine.js',
    'src/english.js',
    'src/placenames.js',
    'src/language.js',
    'tools/build_english.py',
    'tests/english.cjs',
    'tests/bilingual.py',
    'src/app.js',
    'src/drawings.js',
    'src/portraits.js',
    'src/game.css',
    'src/globe.js',
    'tools/build_atlas.py',
    'tools/place_names.py',
    'tools/pack.py',
    'tests/engine.cjs',
    'tests/history.cjs',
    'tests/history.py',
    'tests/geography.cjs',
    'tests/explore.py',
    'tests/explore.cjs',
    'tests/browser.py',
    'tests/storage.py',
    'tests/release.py',
    'docs/preview.png',
    'src/cloud.png',
    'src/fieldbook.js',
    'src/collection.js',
    'docs/fieldbook.png',
)

def checked_path(name):
    path = root / name
    if path.resolve() != path or not path.is_relative_to(root) or path.is_symlink():
        raise ValueError('Unexpected project path: ' + name)
    return path


def license_script(files):
    """Bundle the same legal text in both editions without any runtime file access."""
    def body(name):
        return files[name].decode('utf-8').replace('\r\n', '\n').replace('\r', '\n')

    mit = body('LICENSE')
    if f'Copyright (c) {COPYRIGHT_YEAR} {AUTHOR}' not in mit:
        raise ValueError("Check the MIT copyright line and author")
    # Keep the offline viewer and both archives on the same CLDR notice.
    blocks = re.findall(r'^```text\n(UNICODE LICENSE V3\n.*?SPDX-License-Identifier: Unicode-3\.0\n)```$',
                        body('NOTICE.md'), re.M | re.S)
    if len(blocks) != 1:
        raise ValueError("Expected one Unicode CLDR license in NOTICE.md")
    payload = dict(version=VERSION, completed=COMPLETED, owner=AUTHOR, year=COPYRIGHT_YEAR,
                   mit=mit, cc=body('LICENSE-CC-BY-4.0.txt'), unicode=blocks[0])
    data = json.dumps(payload, ensure_ascii=True, separators=(',', ':')).replace('<', '\\u003c')
    return ('// Generated from LICENSE, LICENSE-CC-BY-4.0.txt and NOTICE.md by tools/pack.py.\n'
            'const EarthLicense = Object.freeze(' + data + ');\n').encode('utf-8')


def refresh_licenses():
    script = checked_path('src/licenses.js')
    data = license_script({name: checked_path(name).read_bytes() for name in notice_files})
    if not script.exists() or script.read_bytes() != data:
        script.write_bytes(data)


def check_guide(text):
    """Keep the editable bilingual guide in sync with the game before writing a ZIP."""
    day = date.fromisoformat(COMPLETED)
    zh = f'{day.year}年{day.month}月{day.day}日'
    en = f'{day.day} {day:%B %Y}'
    if (text.splitlines()[:1] != [f'地球掷骰   /   Earth Dice   /   {VERSION}']
            or f'本版本开发完成日期　{zh}' not in text.splitlines()
            or f'Development completed on {en}.' not in text.splitlines()):
        raise ValueError(f'Update 游玩说明.txt for Earth Dice {VERSION} ({COMPLETED}) before packaging.')


def public_files():
    if __package__:
        from .build_english import checked_pairs
    else:
        from build_english import checked_pairs
    checked_pairs()
    files = {}
    for name in source_files:
        path = checked_path(name)
        if not path.is_file():
            raise ValueError('Missing project file: ' + name)
        files[name] = path.read_bytes()
    check_guide(files['游玩说明.txt'].decode('utf-8'))
    return files


def build_page(files):
    def load(name):
        return files[name].decode('utf-8').replace('\r\n', '\n').replace('\r', '\n')

    hashes = []

    def inline(match):
        body = '\n' + load(match[1]) + '\n'
        if '</script' in body.lower():
            raise ValueError('Unexpected closing tag in ' + match[1])
        digest = hashlib.sha256(body.encode('utf-8')).digest()
        hashes.append("'sha256-" + base64.b64encode(digest).decode('ascii') + "'")
        return '<script>' + body + '</script>'

    page = load('index.html').replace('<link rel="stylesheet" href="src/game.css">',
                                     '<style>\n' + load('src/game.css') + '\n</style>')
    page = re.sub(r'<script src="(src/[a-z]+\.js)"></script>', inline, page)
    if not hashes or page.count("script-src 'self';") != 1:
        raise ValueError('Missing scripts or script policy')
    page = page.replace("script-src 'self';", 'script-src ' + ' '.join(hashes) + ';')
    page = page.replace("img-src data: 'self';", 'img-src data:;')
    page = page.replace("style-src 'self' 'unsafe-inline';", "style-src 'unsafe-inline';")
    art = 'src/cloud.png'
    png = files[art]
    if not png.startswith(b'\x89PNG\r\n\x1a\n') or page.count(art) != 1:
        raise ValueError('Missing or invalid mascot')
    page = page.replace(art, 'data:image/png;base64,' + base64.b64encode(png).decode('ascii'))
    if 'src="src/' in page or 'href="src/' in page:
        raise ValueError('Unbundled file reference')
    return page.encode('utf-8')


def write_zip(target, files):
    with zipfile.ZipFile(target, 'w') as archive:
        for name, data in files.items():
            entry = zipfile.ZipInfo(name, RELEASE_DATE)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=8)
    print(target.name, target.stat().st_size)


def main():
    refresh_licenses()
    files = public_files()
    page = build_page(files)
    out = checked_path('地球掷骰.html')
    game_zip = checked_path(f'EarthDice-{VERSION}.zip')
    source = checked_path(f'dist/EarthDice-{VERSION}-source.zip')
    source.parent.mkdir(exist_ok=True)
    out.write_bytes(page)
    print(out.name, len(page))
    write_zip(game_zip, {out.name: page, **{name: files[name] for name in game_files}})
    write_zip(source, files)


if __name__ == '__main__':
    main()
