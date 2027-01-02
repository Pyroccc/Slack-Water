"""Carves every box in boxes.c and writes them into ../../../boxart.js.
   python3 bake-boxes.py [sheet.png] [only, by the start of the name]   needs gcc and Pillow"""
import base64, io, os, subprocess, sys, tempfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TMP = tempfile.mkdtemp()
EXE, RAW = os.path.join(TMP, 'boxes'), os.path.join(TMP, 'out.raw')
subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-o', EXE, os.path.join(HERE, 'boxes.c'), '-lm', '-lpthread'], check=True)
PINE, SHIP, AMMO, ROW, PILE, BIN, RUBBLE, SLAB, BERM, CAN = range(10)
PX = 3  # picture pixels to a world pixel

# name: kind, variant, long side turned the other way, length, seed, half the width it may need, height above its middle, below it
LIST = {}
for i, s in enumerate((3, 8, 14)): LIST[f'pine{i}'] = (PINE, i, 0, 24, s, 32, 40, 22)
for i, s in enumerate((5, 21)): LIST[f'ship{i}'] = (SHIP, i, 0, 24, s, 32, 40, 22)
for t in (0, 1): LIST[f'trunk{t}'] = (AMMO, 0, t, 31, 4 + t, 36, 34, 22)
for t in (0, 1):
    a = 'xy'[t]
    for i, s in enumerate((11, 26)):
        LIST[f'row{a}{i}'] = (ROW, i, t, 46, s, 42, 46, 28)
        LIST[f'rowl{a}{i}'] = (ROW, i, t, 58, s + 50, 48, 50, 30)
    LIST[f'binl{a}'] = (BIN, t, t, 58, 7 + t, 50, 56, 32)
    LIST[f'bin{a}'] = (BIN, 1 - t, t, 44, 17 + t, 42, 52, 28)
    for i in range(3): LIST[f'rub{a}{i}'] = (RUBBLE, i, t, 48, 2 + i * 3 + t, 48, 46, 32)
    for i in range(2): LIST[f'slab{a}{i}'] = (SLAB, i, t, 46, 4 + i * 5 + t, 48, 50, 32)
    for i in range(2): LIST[f'berm{a}{i}'] = (BERM, i, t, 50, 3 + i * 6 + t, 52, 44, 34)
for i, s in enumerate((6, 12, 19, 25)): LIST[f'can{i}'] = (CAN, i, 0, 24, s, 32, 46, 20)
for i in (0, 1): LIST[f'pile{i}'] = (PILE, i, 0, 46, 31 + i * 9, 48, 52, 32)

sheet, only = (sys.argv[1:] + ['', ''])[:2]
out, pics = [], []
for name, (kind, var, turn, length, seed, half, top, low) in LIST.items():
    if not name.startswith(tuple(only.split(','))): continue
    size = subprocess.run([EXE, RAW] + [str(q) for q in (kind, var, turn, length, seed, PX, half * 2, top + low, half, top)], capture_output=True, text=True, check=True).stdout.split()
    im = Image.frombytes('RGBA', (int(size[0]), int(size[1])), open(RAW, 'rb').read())
    L, T, R, B = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    im = im.crop((L, T, R, B))
    data = io.BytesIO()
    im.save(data, 'WEBP', quality=84, alpha_quality=80, method=6)
    nums = [round(half - L / PX, 2), round(top - T / PX, 2), round(im.width / PX, 2), round(im.height / PX, 2)]
    out.append(f"  {name}: [{', '.join(map(str, nums))}, '{base64.b64encode(data.getvalue()).decode()}']")
    pics.append((name, im))
if not only:
    with open(os.path.join(HERE, '..', '..', '..', 'boxart.js'), 'w') as f:
        f.write('// Slack Water: crates, trunks, rows, piles, dumpsters and rubble, carved by tools/art/sculpt/boxes.c. Written by bake-boxes.py; do not edit by hand.\n')
        f.write('// name: how far its middle is from the left and the top, width, height (world pixels), picture\n')
        f.write('const BOXART = {\n' + ',\n'.join(out) + '\n};\n')
if sheet:
    cols, cw, ch = 6, max(i.width for _, i in pics) + 12, max(i.height for _, i in pics) + 12
    im = Image.new('RGB', (cols * cw, -(-len(pics) // cols) * ch), (84, 82, 78))
    for i, (_, p) in enumerate(pics): im.paste(p, (i % cols * cw + (cw - p.width) // 2, i // cols * ch + ch - p.height - 4), p)
    im.save(sheet)
print(len(pics), 'pictures,', sum(map(len, out)) // 1024, 'KB')
