"""Put finished pictures into the game: scenes.js and the three pictures inside index.html.

  python3 tools/art/loading/pack.py <folder of finished .png>
"""
import base64, io, pathlib, re, sys
from PIL import Image

src = pathlib.Path(sys.argv[1])
root = pathlib.Path(__file__).resolve().parents[3]


def webp(name, most, size=None):  # the best quality, up to q 90, that stays under a weight in KB
    im = Image.open(src / f'{name}.png').convert('RGB')
    if size:
        im = im.resize(size, Image.LANCZOS)
    for q in range(90, 30, -4):
        b = io.BytesIO()
        im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= most * 1024:
            break
    print(name, im.size, 'q', q, b.tell() // 1024, 'KB')
    return base64.b64encode(b.getvalue()).decode()


FINE = {16: 86, 26: 116}  # all leaves and twigs: these turn to mush at the usual weight
p = root / 'scenes.js'
body = ',\n'.join("'" + webp(f'{i:02d}', FINE.get(i, 62)) + "'" for i in range(30))
p.write_text('// Slack Water: thirty places, shown while the streets are being painted. Built and lit by tools/art/loading (scenes.py), packed by pack.py.\n'
             'const SCENES = [\n' + body + '\n];\n', encoding='utf-8')

p = root / 'index.html'
h = p.read_text(encoding='utf-8')
new = iter([webp('covertall', 170), webp('cover', 260), webp('studio', 75)])
h, n = re.subn(r'(data:image/webp;base64,)[A-Za-z0-9+/=]*', lambda m: m.group(1) + next(new), h)
assert n == 3, n
p.write_text(h, encoding='utf-8')
