"""Carves the cars, tents and watchtower in camp.c and writes them into ../../../campart.js.
   python3 bake-camp.py [sheet.png]   needs gcc, Pillow and numpy"""
import base64, io, math, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TMP = tempfile.mkdtemp()
EXE, RAW = os.path.join(TMP, 'camp'), os.path.join(TMP, 'out.raw')
subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-o', EXE, os.path.join(HERE, 'camp.c'), '-lm', '-lpthread'], check=True)
KINDS = ['sedan', 'wagon', 'pickup', 'van']
TURNS = [q + a for q in (0, 90, 180, 270) for a in (-3, 3, 22, 45, 68)]  # the same list as CARTURN in cars.js


def carve(kind, var, yaw, op, px, box):
    subprocess.run([EXE, RAW, *map(str, (kind, var, yaw, op, 3 + kind, px, *box))], check=True)
    return np.fromfile(RAW, np.uint8).reshape(int(box[1] * px), int(box[0] * px), 4).copy()


def pack(a, px, box, q):
    """crops to what is there; gives [foot x, foot y, width, height, picture], in street units"""
    a[a[..., 3] < 3] = 0
    ys, xs = np.where(a[..., 3] > 0)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    f = io.BytesIO()
    Image.fromarray(a[y0:y1, x0:x1]).save(f, 'webp', quality=q, alpha_quality=60, method=6)
    r = [round(v, 2) for v in (box[2] - x0 / px, box[3] - y0 / px, (x1 - x0) / px, (y1 - y0) / px)]
    return r, base64.b64encode(f.getvalue()).decode()


out, sheet = {}, []
for k, n in enumerate(KINDS):
    for i, t in enumerate(TURNS):
        px, box = 2.5, (130, 106, 62, 66)
        a, b = (carve(k, 0, math.radians(t), o, px, box) for o in (0, 1))
        out[f'{n}{i}'], sheet = pack(a, px, box, 74), sheet + [a]
        out[f'{n}{i}o'], sheet = pack(b, px, box, 74), sheet + [b]
for v in (0, 1):
    px, box = 3, (130, 116, 62, 74)
    a = carve(4, v, 0, 0, px, box)
    out[f'tent{v}'] = pack(a, px, box, 80)
box = (116, 176, 55, 140)
out['tower'] = pack(carve(5, 0, 0, 0, 3, box), 3, box, 80)
with open(os.path.join(HERE, '../../../campart.js'), 'w') as f:
    f.write('// Slack Water: pictures of the cars, the tents and the watchtower, written by tools/art/sculpt/bake-camp.py. x and y of the foot, size in street units, picture.\nconst CAMPART = {\n')
    f.writelines(f"{n}: [{', '.join(map(str, r))}, '{s}'],\n" for n, (r, s) in out.items())
    f.write('};\n')
print({n: len(s) for n, (r, s) in out.items() if n[-1] in '0wo1r'}, sum(len(s) for _, s in out.values()))
if len(sys.argv) > 1:
    h, w = sheet[0].shape[:2]
    S = Image.new('RGBA', (w * 10, h * 16), (92, 88, 80, 255))
    for i, a in enumerate(sheet):
        S.alpha_composite(Image.fromarray(a), (i % 10 * w, i // 10 * h))
    S.convert('RGB').save(sys.argv[1])
