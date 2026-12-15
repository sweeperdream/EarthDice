"""Offline checks of shipping artifacts. Run after tools/pack.py."""
import base64
from hashlib import sha256
from pathlib import Path
import re
import struct
import sys
from urllib.parse import quote
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from tools import pack


def png_chunks(blob):
    assert blob.startswith(b'\x89PNG\r\n\x1a\n')
    offset = 8
    while offset < len(blob):
        length, kind = struct.unpack_from('>I4s', blob, offset)
        offset += 12 + length
        yield kind
        if kind == b'IEND':
            break
    assert offset == len(blob)


def check_zip(path, expected):
    with ZipFile(path) as z:
        assert z.testzip() is None and not z.comment
        assert len(z.namelist()) == len(expected) and set(z.namelist()) == expected
        for item in z.infolist():
            name = item.filename
            assert item.date_time == pack.RELEASE_DATE and not item.comment and not item.extra
            assert not name.startswith(('/', '.env', 'raw/', 'test/', 'dist/'))
            assert not set(Path(name).parts).intersection({'.git', '..', '.venv', '__pycache__'})
            assert name in {'.gitignore','LICENSE'} or Path(name).suffix in {
                '.html', '.js', '.css', '.py', '.cjs', '.png', '.md', '.txt'}
            data = z.read(item)
            assert (ROOT / name).read_bytes() == data, name
            if name.endswith('.png'):
                # Keep signed provenance. Prompt/EXIF/text chunks require review.
                allowed = {b'IHDR', b'IDAT', b'IEND', b'caBX', b'sRGB', b'gAMA', b'pHYs'}
                assert set(png_chunks(data)) <= allowed, name
                continue
            text = data.decode('utf-8')
            assert not re.search(r'(?i)(?<!\w)[a-z]:[\\/](?!/)|file:/{3}|/(?:home|Users)/[^/\s]+/', text), name
            assert not re.search(r'\b(?:sk-[\w-]{25,}|gh[pousr]_\w{25,}|github_pat_\w{30,}|AKIA[A-Z0-9]{16})', text), name
            assert not re.search(r'(?i)\b[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)+\b', text), name
    print('PASS', path.name, len(expected), 'files, checksums, metadata and common private markers')


def policy(html):
    match = re.search(r'http-equiv="Content-Security-Policy" content="([^"]+)"', html)
    assert match
    directives = dict()
    for part in match[1].split(';'):
        key, *values = part.strip().split()
        directives[key] = set(values)
    for name in ['default-src', 'connect-src', 'object-src', 'base-uri', 'form-action']:
        assert directives[name] == {"'none'"}
    return directives


if __name__ == '__main__':
    check_zip(ROOT / f'EarthDice-{pack.VERSION}.zip', {'地球掷骰.html','DATA.md','游玩说明.txt','LICENSE','LICENSE-CC-BY-4.0.txt','NOTICE.md'})
    check_zip(ROOT / 'dist' / f'EarthDice-{pack.VERSION}-source.zip', set(pack.source_files))
    assert policy((ROOT / 'index.html').read_text('utf8'))['script-src'] == {"'self'"}
    page = (ROOT / '地球掷骰.html').read_bytes()
    files = pack.public_files()
    assert page == pack.build_page(files)
    assert files['src/licenses.js'].replace(b'\r\n', b'\n') == pack.license_script(files)
    # Exact Unicode-3.0 data notice, CLDR repository revision 04675a30359e.
    notice = files['NOTICE.md'].replace(b'\r\n', b'\n')
    blocks = re.findall(rb'^```text\n(UNICODE LICENSE V3\n.*?)^```$', notice, re.M | re.S)
    assert len(blocks) == 1 and b'CLDR 49' in notice
    assert sha256(blocks[0]).hexdigest() == 'af1b11d40bef10a4b8627e425439754ebf44b0355f7b7a7a8cf1ede635b1a630'
    for name, digest in (
        ('LICENSE','388daa90cc3fb65cc7b969ae6cd4d24dcb1a50a240070d79c9a6f6e27c60bcb1'),
        ('LICENSE-CC-BY-4.0.txt','9e5f1b3c610b9c2da5c313bf81d577a7d1acec686bdb0384edefa6df0f90cd94'),
    ):
        assert sha256(files[name].replace(b'\r\n', b'\n')).hexdigest() == digest, name
    # Keep the offline game and plain-text guide restricted to the project repository.
    repo = 'https://github.com/sweeperdream/EarthDice'
    for name, count in [('NOTICE.md', 0), ('游玩说明.txt', 2), ('src/about.js', 1)]:
        text = files[name].decode('utf8')
        links = re.findall(r"""[^\s("'<>]*github\.com/[^\s)"'<>]*""", text, re.I)
        assert links == [repo] * count, name

    # Check the text links and both rows of badges, including the exact image URLs.
    readme = files['README.md'].decode('utf8')
    lumio_cn = 'https://lumiogames.cn/g/earthdice'
    lumio_en = 'https://lumio.games/g/earthdice'
    sites = 'https://earthdice.sweeperdream.chatgpt.site/'
    download = f'{repo}/releases/download/v{pack.VERSION}/EarthDice-{pack.VERSION}.zip'
    issues = f'{repo}/issues'
    destinations = [
        ('Lumio Games 中文站', lumio_cn),
        ('Lumio Games International', lumio_en),
        ('ChatGPT Sites', sites),
        ('下载游戏本体 / Download Game', download),
        ('获取源代码 / Source Code', repo),
        ('提交 Issue', issues),
        ('open an issue', issues),
    ]
    for label, url in destinations:
        assert readme.count(f'[{label}]({url})') == 1, label
    expected_urls = [url for _, url in destinations]
    badges = [
        ('在线游玩', 'Lumio_Games-2563EB', 'gamepad', lumio_cn),
        ('在线游玩', 'ChatGPT_Sites-087F68', '', sites),
        ('下载游戏本体', 'GitHub-C95414', 'github', download),
        ('Play_Online', 'Lumio_Games-2563EB', 'gamepad', lumio_en),
        ('Play_Online', 'ChatGPT_Sites-087F68', '', sites),
        ('Download_Game', 'GitHub-C95414', 'github', download),
    ]
    for label, platform, logo, target in badges:
        image = f'https://img.shields.io/badge/{quote(label)}-{platform}?style=for-the-badge'
        if logo:
            image += f'&logo={logo}&logoColor=white'
        assert readme.count(f']({image})]({target})') == 1, target
        expected_urls.extend((image, target))
    urls = re.findall(r"""https?://[^\s)"'<>]+""", readme, re.I)
    assert sorted(urls) == sorted(expected_urls), urls
    assert '待填链接' not in readme
    print('PASS bilingual README badges and links for both Lumio sites, ChatGPT Sites, game ZIP, source and issues')
    for name in ('NOTICE.md','README.md','游玩说明.txt'):
        content = files[name].decode('utf8')
        assert all(s in content for s in ('sweeperdream','MIT','CC BY 4.0')), name
    for name in ('README.md','游玩说明.txt'):
        text = files[name].decode('utf8')
        for phrase in ('地球掷骰——一款基于骰子的地理模拟游戏。', 'Earth Dice — A Dice-Based Geographical Simulation Game',
                       '掷出骰子，随机降落地球，试图找到人类。', 'Roll the dice. Land somewhere on Earth. Try to find humanity.',
                       '一款关于概率、空间分布，以及人类在统计学上令人失望的存在感的地理模拟游戏。',
                       'A geographical simulation game about probability, spatial distribution, and the statistically disappointing presence of humans.',
                       '此后发生的事情，骰子并不知情。', 'The dice have not been informed of subsequent events.'):
            assert phrase in text, (name, phrase)
    print('PASS license texts, attribution, bilingual descriptions and offline copies')
    html = page.decode('utf8')
    assert f'"completed":"{pack.COMPLETED}"' in html
    assert f'"version":"{pack.VERSION}"' in html
    assert f'EarthDice-{pack.VERSION}.zip' in files['README.md'].decode('utf8')
    for document in (files['index.html'].decode('utf8'), html):
        assert '<meta http-equiv="x-dns-prefetch-control" content="off">' in document
        assert not re.search(r'<link\b[^>]*\b(?:dns-prefetch|prefetch|preconnect|prerender)\b', document, re.I)
    assert pack.COMPLETED == '%04d-%02d-%02d' % pack.RELEASE_DATE[:3]
    assert not any(token in html for token in ('demoRaw', 'applyDemo', 'calcKey'))
    rules = policy(html)
    contents = re.findall(r'<script>(.*?)</script>', html, re.S)
    hashes = {"'sha256-" + base64.b64encode(sha256(s.encode('utf8')).digest()).decode() + "'"
              for s in contents}
    assert hashes and hashes == rules['script-src']
    assert rules['img-src'] == {'data:'}
    # The only external destination is a user-activated link, never a resource.
    anchor = f'<a href="{repo}" target="_blank" rel="noopener noreferrer"'
    assert html.count(anchor) == 1
    assert not re.search(r'<(?:iframe|form|object|embed)\b|(?:src|href)\s*=\s*["\'](?:https?:|//)',
                         html.replace(anchor, '<a'), re.I)
    assert not re.search(r'\b(?:fetch|sendBeacon|XMLHttpRequest|WebSocket|EventSource|importScripts)\s*\(', html)
    print('PASS standalone HTML matches source, script hashes verified, offline policy checked')
