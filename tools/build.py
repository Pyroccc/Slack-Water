"""Make the release: every script, both fonts and the page in one file, dist/index.html.

  python3 tools/build.py          the release. Leaves out the test room (lab.js)
  python3 tools/build.py --lab    the same, with the test room
  python3 tools/build.py --test   also writes dist/test.html, the release plus one hook that lets tests/run.js see inside

The load order is the one in index.html. Later files wrap earlier functions, so it must not be sorted.
"""
import base64, datetime, hashlib, json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
read = lambda p: (root / p).read_text(encoding='utf-8')
LEFT_OUT = [] if '--lab' in sys.argv else ['lab.js']
LATIN = ('U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,'
         'U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')
FONTS = [('Barlow', '400', 'barlow-400'), ('Barlow', '600', 'barlow-600'), ('Barlow', '700', 'barlow-700'),
         ('Rokkitt', '700 800', 'rokkitt-700-800')]


def stop(why):
    sys.exit('build stopped: ' + why)


html = read('index.html')
tags = re.compile(r'<script src="([\w.-]+\.js)"></script>\s*')
order = tags.findall(html)
files = [f for f in order if f not in LEFT_OUT]
groups = json.loads(read('tools/modules.json'))
placed = [n + '.js' for g in groups.values() for n in g]
if sorted(placed) != sorted(order):
    stop(f'tools/modules.json and index.html disagree about {sorted(set(placed) ^ set(order)) or "a file listed twice"}')

# one shared scope: a second file declaring the same name silently replaces the first
owner = {}
for f in order:
    for name in re.findall(r'^(?:async )?function (\w+)', read(f), re.M):
        if owner.setdefault(name, f) != f:
            stop(f'{f} and {owner[name]} both declare {name}()')

body = ''
for f in files:
    text = read(f)
    if '</script' in text or '<!--' in text:
        stop(f + ' holds text that would end the script early')
    body += f'\n/* ==================== {f} ==================== */\n{text.strip()}\n;'

patch = re.search(r"PATCH = 'Patch ([\d.]+)'", read('tips.js')).group(1)
if re.search(r"NEWS = \[\s*\[\s*'([\d.]+)'", read('news.js')).group(1) != patch:
    stop(f'the newest patch note is not for {patch}')

# the page
link = re.compile(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>')
if len(link.findall(html)) != 1:
    stop('expected one link to the web fonts')
face = ''.join(
    f"@font-face{{font-family:'{n}';font-weight:{w};font-display:block;unicode-range:{LATIN};"
    f"src:url(data:font/woff2;base64,{base64.b64encode((root / f'tools/fonts/{f}.woff2').read_bytes()).decode()}) format('woff2')}}"
    for n, w, f in FONTS)
html = link.sub(lambda m: f'<style>{face}</style>', html)
first = tags.search(html).start()
html = html[:first].rstrip() + '\n@@GAME@@\n' + tags.sub('', html[first:]).lstrip()

lines = [f'  {g}: {len(k)} files, {hashlib.sha256("".join(read(f) for f in k).encode()).hexdigest()[:10]}'
         for g, k in ((g, [n + '.js' for n in v if n + '.js' in files]) for g, v in groups.items())]
head = f"""<!--
  Slack Water, patch {patch}
  Built {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d} by tools/build.py from {len(files)} files
  Screen: fills the window. Checked at 1600 by 900 and at 915 by 412 (phone)
  To change a number: search this file for "const TUNING"
  Fonts: Barlow (c) 2017 The Barlow Project Authors, Rokkitt (c) 2016 The Rokkitt Project Authors, SIL Open Font License 1.1
  Modules:
{chr(10).join(lines)}
-->"""
html = html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + head, 1)


def write(name, hook=''):
    out = html.replace('@@GAME@@', '<script>\n(() => {' + body + hook + '\n})();\n</script>')
    (root / 'dist').mkdir(exist_ok=True)
    (root / 'dist' / name).write_text(out, encoding='utf-8')
    print(f'dist/{name}: patch {patch}, {len(files)} files, {len(out.encode()) / 1e6:.1f} MB')


write('index.html')
if '--test' in sys.argv:
    write('test.html', '\nwindow.__inside = code => eval(code);')
