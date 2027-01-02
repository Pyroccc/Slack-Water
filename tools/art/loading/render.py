# python render.py <scene number or name> <out dir> [width] [samples]   draws one loading picture
import sys, os, time, math, warnings; warnings.filterwarnings('ignore')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, OpenEXR
from scipy.ndimage import gaussian_filter, median_filter
import kit, scenes
def render(name, out, W=1600, spp=96):
    fn, asp = scenes.ALL[name]; t0 = time.time(); g = fn(); o = scenes.GRADE; grade = {**o, **(g or {})}; s = bpy.context.scene; H = int(round(W / asp)); t1 = time.time()
    r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; c = s.cycles; c.device = 'CPU'; c.samples = grade.get('spp', 1) * spp; c.use_adaptive_sampling = grade.get('spp', 1) == 1; c.adaptive_min_samples = 24; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transparent_max_bounces = 10; c.transmission_bounces = 4; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 0; c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = True; c.pixel_filter_type = 'BLACKMAN_HARRIS'; c.sampling_pattern = 'TABULATED_SOBOL'
    s.view_layers[0].use_pass_z = True; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('T', 4)); i = r.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '32'; r.filepath = f'{out}/{name}.exr'; r.use_persistent_data = False
    bpy.ops.render.render(write_still=True); print('TIME', name, 'build', round(t1 - t0, 1), 'render', round(time.time() - t1, 1), flush=True)
    cam = s.camera; np.savez(f'{out}/{name}.npz', m=np.array(cam.matrix_world), fov=cam.data.angle_y, halos=np.array([(*p, k, *c, h) for p, k, c, h in kit.S['halos']]).reshape(-1, 8), grade=np.array([grade], dtype=object), moon=np.array(kit.S['moon']))
    develop(name, out)
def develop(name, out):
    f = OpenEXR.File(f'{out}/{name}.exr'); ch = {k: v for q in f.parts for k, v in q.channels.items()}; K = list(ch); k = [q for q in K if 'Combined' in q][0]; I = np.array(ch[k].pixels)[..., :3].astype(np.float32); z = [q for q in K if 'Depth' in q][0]; Z = np.array(ch[z].pixels).astype(np.float32); Z = Z[..., 0] if Z.ndim == 3 else Z
    d = np.load(f'{out}/{name}.npz', allow_pickle=True); g = d['grade'][0]; H, W = I.shape[:2]; M = d['m']; k = math.tan(float(d['fov']) / 2); u = ((np.arange(W) + .5) / W * 2 - 1) * k * W / H; w = (1 - (np.arange(H) + .5) / H * 2) * k
    U, V = np.meshgrid(u, w); D = np.stack([U, V, -np.ones_like(U)], -1); L = np.linalg.norm(D, axis=-1); T = Z * L; D = (D / L[..., None]) @ M[:3, :3].T; T = np.minimum(T, 900); E = M[:3, 3]
    for h in d['halos']:  # a lamp lights the damp air around itself: the exact integral along each line of sight, stopped by whatever is in front
        q = h[:3] - E; b = D @ q; r2 = np.maximum((q * q).sum() - b * b, 1e-5); r = np.sqrt(r2 + (.025 + max(0, h[7] - 1)) ** 2); a = (np.arctan((T - b) / r) + np.arctan(b / r)) / r; a = gaussian_filter(median_filter(np.maximum(a, 0), 5), 1.6 * H / 900); I = I + (a * h[3] * .05)[..., None] * h[4:7]
    I = np.nan_to_num(np.maximum(I, 0)); m = H / 900; B = np.zeros_like(I); hot = np.minimum(I, 24)
    for s, wt in ((2.5, .35), (9, .28), (32, .22), (110, .15)): B += wt * np.stack([gaussian_filter(hot[..., c], s * m) for c in range(3)], -1)
    I = I * (1 - g['bloom']) + B * g['bloom']; I *= g['exp'] * 1.2
    l = I @ np.array([.25, .62, .13], np.float32); I = l[..., None] + (I - l[..., None]) * g['sat']
    I *= np.array(g['tint']); X = np.maximum(I, 0); X = X * (2.51 * X + .03) / (X * (2.43 * X + .59) + .14); X = np.clip(X, 0, 1)
    lx = (X @ np.array([.25, .62, .13]))[..., None]; X = X + (1 - lx) ** 6 * np.array(g['shadow']) + lx ** 2 * np.array(g['light']) * (1 - X)
    yy, xx = np.mgrid[0:H, 0:W]; rr = ((xx / W - .5) ** 2 * 1.5 + (yy / H - .5) ** 2 * 1.3); X *= (1 - g['vig'] * np.clip(rr * 1.5, 0, 1))[..., None]; X = np.clip(X, 0, 1) ** (1 / 2.2)
    X = np.clip(X + (X - .5) * (1 - np.abs(X * 2 - 1)) * g['con'], 0, 1); S = X + (X - np.stack([gaussian_filter(X[..., c], 1.1 * m) for c in range(3)], -1)) * .35
    from PIL import Image; n = np.random.RandomState(1).normal(0, .6, S.shape[:2])[..., None]; Image.fromarray(np.uint8(np.clip(S * 255 + n + .5, 0, 255))).save(f'{out}/{name}.png')
if __name__ == '__main__':
    o = sys.argv[2]; os.makedirs(o, exist_ok=True)
    for n in sys.argv[1].split(','):
        try: develop(n, o) if len(sys.argv) > 3 and sys.argv[3] == 'dev' else render(n, o, int(sys.argv[3]) if len(sys.argv) > 3 else 1600, int(sys.argv[4]) if len(sys.argv) > 4 else 96)
        except Exception: import traceback; traceback.print_exc()
