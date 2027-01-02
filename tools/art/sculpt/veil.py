# Puffs of the Silt Veil: six billowing heads of silt worked out in the round and lit from the upper left, like everything else.
#   python3 tools/art/sculpt/veil.py out.json     writes the sheet as base64 webp under "veil"
# Density is a rounded body swollen by three sizes of bump; each point is shaded by how much silt lies between it and the sky.
import base64, io, json, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

N, KINDS, D = 176, 6, 96  # picture size, how many puffs, steps through each one
SUN = np.array([-0.5, -0.78, 0.38])
SUN /= np.linalg.norm(SUN)
DARK, MID, PALE = np.array([62, 62, 40.0]), np.array([134, 132, 86.0]), np.array([226, 216, 158.0])


def billow(p, cells, rng):
    # distance to the nearest of a scatter of points, one to a cell: round heads with creases between them
    q = p * cells
    c = np.floor(q).astype(int)
    f = q - c
    m = 64
    J = rng.random((m, m, m, 3)).astype(np.float32)
    best = np.full(p.shape[:-1], 9.0, np.float32)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                o = np.array([dx, dy, dz])
                k = (c + o) % m
                best = np.minimum(best, ((o + J[k[..., 0], k[..., 1], k[..., 2]] - f) ** 2).sum(-1))
    return 1 - np.sqrt(best)


def puff(i):
    rng = np.random.default_rng(40 + i)
    n = N // 2
    g = ((np.arange(n) + 0.5) / n * 2 - 1).astype(np.float32)
    z = ((np.arange(D) + 0.5) / D * 2 - 1).astype(np.float32)
    V, U, Z = np.meshgrid(g, g, z, indexing='ij')
    p = np.stack([U, V, Z], -1)
    sw = 0.27 * billow(p, 1.7, rng) + 0.19 * billow(p, 3.9, rng) + 0.11 * billow(p, 8.5, rng)
    r = np.sqrt(U * U + (V * 1.1) ** 2 + Z * Z)
    d = np.clip((0.64 + sw - r) / 0.5, 0, 1) ** 1.8 * np.clip((0.97 - np.maximum(np.hypot(U, V), np.abs(Z))) / 0.16, 0, 1)
    # silt between each point and the light
    shade = np.zeros_like(d)
    step = 0.085
    for s in range(1, 9):
        o = SUN * step * s
        a = np.clip(np.round((V + o[1] + 1) / 2 * n - 0.5), 0, n - 1).astype(int)
        b = np.clip(np.round((U + o[0] + 1) / 2 * n - 0.5), 0, n - 1).astype(int)
        c = np.clip(np.round((Z + o[2] + 1) / 2 * D - 0.5), 0, D - 1).astype(int)
        shade += d[a, b, c] * step
    sun = np.exp(-shade * 7.5)
    sky = 0.5 - 0.5 * V
    light = np.clip(0.9 * sun + 0.36 * sky, 0, 1)
    lo = np.clip(light * 2, 0, 1)[..., None]
    hi = np.clip(light * 2 - 1, 0, 1)[..., None]
    col = (DARK + (MID - DARK) * lo) * (1 - hi) + PALE * hi
    T = np.ones((n, n), np.float32)
    out = np.zeros((n, n, 3), np.float32)
    for k in range(D - 1, -1, -1):  # from the eye inward
        a = 1 - np.exp(-d[..., k] * 2 / D * 7)
        out += (T * a)[..., None] * col[:, :, k]
        T *= 1 - a
    A = 1 - T
    rgb = out / np.maximum(A, 1e-3)[..., None]
    im = Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), A[..., None] * 255], -1).astype(np.uint8), 'RGBA')
    return im.resize((N, N), Image.LANCZOS)


if __name__ == '__main__':
    sheet = Image.new('RGBA', (N * KINDS, N))
    with Pool() as pool:
        for i, im in enumerate(pool.map(puff, range(KINDS))):
            sheet.paste(im, (i * N, 0))
    b = io.BytesIO()
    sheet.save(b, 'WEBP', quality=82, method=6, alpha_quality=88)
    json.dump({'veil': base64.b64encode(b.getvalue()).decode()}, open(sys.argv[1], 'w'))
    print(len(b.getvalue()), 'bytes')
    if len(sys.argv) > 2:
        bg = Image.new('RGBA', sheet.size, (70, 70, 64, 255))
        bg.alpha_composite(sheet)
        bg.save(sys.argv[2])
