# the thirty loading pictures and the two title pictures, each a small set built and lit for one camera
from kit import *
GRADE = dict(exp=1.0, sat=.92, bloom=.10, tint=(1, 1, 1), shadow=(.002, .004, .006), light=(.0, .0, .0), vig=.55, con=.25)
ALL = {}
def scene(name, asp=16 / 9):
    def d(f): ALL[name] = (f, asp); return f
    return d
TEAL = (.045, .066, .074); DUSK = (.105, .068, .046); PLUM = (.062, .057, .070); GRN = (.048, .062, .046); AMB = (.115, .080, .042); GREY = (.062, .064, .066)
def puddled(a=.5, sc=.13, s=0, wl=0.):  # rolling ground that dips under the water here and there
    return lambda x, y: a * (fbm(x * sc, y * sc, 4, s) - .47) * 2 + a * .16 * (fbm(x * 1.3, y * 1.3, 4, s + 9) - .5) * 2 + .02 * (fbm(x * 9, y * 9, 3, s + 20) - .5) + wl

@scene('06')
def oakwood():  # Oakwood Cemetery
    reset(6, (.10, 1, .36), TEAL, (.006, .011, .016), (.86, .95, 1.), fog=.030, fogh=.22, far=.002)
    H = lambda x, y: .55 * (fbm(x * .09, y * .09, 4, 3) - .5) * 2 + .05 * (fbm(x * 1.2, y * 1.2, 4, 5) - .5) + .0016 * np.maximum(y, 0) ** 1.6 - .22 * np.exp(-((x - .5 - .6 * np.sin(y * .1)) / 1.3) ** 2)
    h = lambda x, y: float(H(np.array(x), np.array(y)))
    ground('soil', (.060, .050, .036), (.035, .036, .020), green=.7, wl=-9); land(S['mats']['soil'], H, -70, 70, -3, 120)
    st = [stone('grave', (.20, .195, .18), .75, moss=.6, bev=.012), stone('grave2', (.13, .13, .125), .6, moss=.4, bev=.012), stone('marble', (.30, .295, .275), .85, moss=.3, bev=.01)]; N = ['grave', 'grave2', 'marble']
    g = Geo(); R = np.random.RandomState(4)
    for j in range(1, 24):
        for i in range(-13, 14):
            x = i * 2.5 + R.normal(0, .25); y = 2.2 + j * 2.9 + R.normal(0, .3)
            if abs(x - .5 - .6 * math.sin(y * .1)) < 1.25 or R.rand() < .28: continue
            z = h(x, y) - .05; m = N[R.randint(3)]; w = R.uniform(.26, .42); t = R.uniform(.05, .085); hh = R.uniform(.55, 1.15); g.at((x, y, z), R.normal(0, .12), R.normal(0, .07), R.normal(0, .06)); k = R.rand()
            if k < .62:
                a = np.linspace(0, math.pi, 11); top = [(w * math.cos(q), hh + (w * .8 if k < .4 else w * .35) * math.sin(q)) for q in a]; P = [(w, -.3)] + top + [(-w, -.3)]; n = len(P); g.put(m, [(p[0], s * t, p[1]) for s in (-1, 1) for p in P], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(q, n + q, n + (q + 1) % n, (q + 1) % n) for q in range(n)]); g.box(m, (0, 0, .02), (w + .10, t + .09, .09))
            elif k < .76: g.box(m, (0, 0, .18), (.42, .34, .2)); g.box(m, (0, 0, .45), (.32, .26, .1)); g.box(m, (0, 0, 1.05 + hh * .6), (.19, .19, .65 + hh * .6), taper=.72); g.box(m, (0, 0, 1.78 + hh * 1.2), (.14, .14, .10), taper=.05)
            elif k < .88: g.box(m, (0, 0, .1), (.3, .2, .16)); g.box(m, (0, 0, .85), (.085, .06, .75)); g.box(m, (0, 0, 1.15), (.34, .058, .085))
            else: g.box(m, (0, 0, .28), (.55, .28, .34)); g.box(m, (0, 0, .66), (.64, .36, .05))
    g.at(); cx, cy = -.2, 47; z = h(cx, cy); stone('chapel', (.16, .155, .14), .7, .34); plain('slate', (.030, .032, .036), .7); house_mats(); gable(g, (cx, cy, z), 0, 3.2, 5, 4.2, 3.9, 'chapel', 'slate', 0, 2, (.34, 1.0), 1.9); g.box('chapel', (cx, cy - 4.4, z + 8.6), (.42, .42, .9)); g.rod('iron', (cx, cy - 4.4, z + 9.4), (cx, cy - 4.4, z + 11), .05); g.box('iron', (cx, cy - 4.4, z + 10.5), (.36, .035, .04))
    L = (.55, 8.2); lantern(g, (L[0], L[1], h(*L) + .0), 26, 1.25, .5); g.out(smooth=['lmet', 'lglass', 'flame'])
    for x, y, q, s in ((-5.4, 12, 13, 1), (7.6, 20, 15, 5), (-11, 30, 14, 9), (3.9, 41, 12, 12), (13, 42, 13, 21), (-5.2, 52, 12, 31)): tree((x, y, h(x, y) - .2), q, s, lean=(.05 * (-1) ** s, 0))
    P = scatter(95000, H, -44, 44, -1.5, 46, 2, 2.0); grass(P, .17, lean=.7, w=.0045); litter(H, 2600, -30, 30, -1, 30)
    far_trees(190, 17, 9, 2); shot((-.9, -1.1, h(-.9, -1.1) + 1.45), (.45, 24, 4.1), 46)
    return dict(exp=1.15)

@scene('26')
def greenhouse():  # the Becalmed greenhouse: moon through old glass, one lamp on the bench, and what they have kept alive
    reset(27, (-.13, 1, .40), (.046, .062, .052), (.006, .011, .012), (.88, 1., .90), fog=.010, fogh=.10, far=.004, ambient=3.4, moonlight=2.4, cloud=.8, glow=.9, fill=.9)
    R = np.random.RandomState(3); metal('rib', (.17, .18, .16), .55, .55, .3); pane(); stone('kerb', (.17, .15, .13), .5, .22, moss=.7); brick('bk', (.14, .06, .045), (.09, .042, .034)); wood('bench', (.13, .10, .072), 'y', pl=.16, wet=.5); wood('leg', (.10, .078, .056), 'z'); metal('zinc', (.20, .21, .21), .35, .4, .8)
    ground('grit', (.070, .060, .046), (.045, .040, .030), stones=.9, green=.35, wl=-.03, rough=.98); water('wet', (.004, .006, .005), .015)
    H = lambda x, y: .05 * (fbm(x * .7, y * .7, 4, 2) - .42) + .01 * (fbm(x * 9, y * 9, 3, 4) - .5) + .02; land(S['mats']['grit'], H, -14, 14, -3, 60, 260, 320); rawmesh('wet', [(-1.2, -3, -.002), (1.2, -3, -.002), (1.2, 60, -.002), (-1.2, 60, -.002)], [(0, 1, 2, 3)], S['mats']['wet'], False)
    g = Geo(); W = 4.3; hz = 1.9; n = 15; Y = 40
    arch = lambda a: (W * math.cos(a), hz + 2.9 * math.sin(a))
    for i in range(int(Y / 2) + 2):
        y = -2 + i * 2; P = [(W, y, .7)] + [(arch(a)[0], y, arch(a)[1]) for a in np.linspace(0, math.pi, 30)] + [(-W, y, .7)]; g.tube('rib', P, .042, 8); g.tube('rib', [(x * .955, y, hz + (z - hz) * .955 if z > hz else z) for x, y, z in P], .016, 6)
    for a in np.linspace(0, math.pi, n): x, z = arch(a); g.rod('rib', (x, -2, z), (x, Y, z), .022 if abs(a - math.pi / 2) > .01 else .05, None, 6)
    for s in (-1, 1): g.rod('rib', (s * W, -2, 1.3), (s * W, Y, 1.3), .02); g.box('bk', (s * W, Y / 2 - 1, .30), (.14, Y / 2 + 1, .42)); g.box('kerb', (s * W, Y / 2 - 1, .74), (.19, Y / 2 + 1, .05)); g.box('kerb', (s * 1.18, Y / 2 - 1, .03), (.07, Y / 2 + 1, .07))
    A = [(W, .7), (W, 1.3)] + [arch(a) for a in np.linspace(0, math.pi, n)] + [(-W, 1.3), (-W, .7)]
    for i in range(int(Y / 1)):
        for (x0, z0), (x1, z1) in zip(A, A[1:]):
            if R.rand() < .07: continue
            j = R.normal(0, .004, 4); y0 = -2 + i + .01; y1 = y0 + .98
            if R.rand() < .05: m = R.uniform(.2, .8); g.poly('pane', [(x0, y0, z0), (x1, y0, z1), (x0 * (1 - m) + x1 * m, y0 + .5, z0 * (1 - m) + z1 * m), (x0, y1 - R.rand() * .5, z0)]); continue
            g.quad('pane', (x0 + j[0], y0, z0 + j[1]), (x1 + j[2], y0, z1 + j[3]), (x1 + j[0], y1, z1 + j[1]), (x0 + j[2], y1, z0 + j[3]))
    for s in (-1, 1):  # two long benches, and a deep bed under the glass behind each
        for k in range(6): g.box('bench', (s * (1.72 + k * .19), 18, .86 + R.normal(0, .004)), (.088, 20, .022))
        for i in range(21): y = -1 + i * 1.95; [g.box('leg', (s * x, y, .42), (.045, .045, .42)) for x in (1.72, 2.62)]; g.box('leg', (s * 2.17, y, .78), (.52, .035, .05)); g.box('leg', (s * 2.17, y, .24), (.5, .03, .04))
        g.box('bench', (s * 2.17, 18, .27), (.46, 20, .015))
    g.box('rib', (0, Y, 2.2), (.04, .04, 2.6)); [g.box('rib', (x, Y, 1.6), (.04, .04, 1.6)) for x in (-.9, .9, -2.6, 2.6)]; g.box('rib', (0, Y, 2.3), (W, .05, .05))
    p = Plants(8); H0 = .885
    for s in (-1, 1):
        y = .55 if s > 0 else 1.0
        while y < 30:
            k = R.rand(); x = s * R.uniform(1.95, 2.5); sp = .5; near = y < 9
            if (s < 0 and 2.55 < y < 3.2) or (s > 0 and 9.3 < y < 9.9): y += .3; continue  # the lamp's place
            if k < .34: q = p.pot((x, y, H0), R.uniform(.13, .17), .26); p.tomato(q, R.uniform(.75, 1.2), 5); sp = .52
            elif k < .52: q = p.pot((x, y, H0), .15, .20); p.fern(q, R.uniform(.42, .62), 15 if near else 10); sp = .62
            elif k < .72: q = p.pot((x, y, H0), .16, .24); p.broad(q, R.uniform(.45, .65), 8, size=R.uniform(.26, .36)); sp = .62
            elif k < .86: p.tray((x - s * .05, y + .1, H0), 9, 7); sp = .72
            else: q = p.pot((x, y, H0), .13, .22); p.flowers(q, 3, .7); sp = .45
            y += sp * R.uniform(.8, 1.0) * (1 if near else 1.1)
        for i in range(15):  # the tall things behind, rooted in the ground
            y = 1.2 + i * 1.9 + R.uniform(-.4, .4); x = s * R.uniform(3.2, 3.8); k = R.rand()
            if k < .5: p.strap((x, y, .05), R.uniform(1.6, 2.4), 10, .085)
            else: p.tomato((x, y, .1), R.uniform(1.8, 2.3), 8)
        for i in range(9): y = 1.5 + i * 3.1; p.fern((s * R.uniform(1.35, 1.5), y, .04), .34, 11)
    for i in range(13):  # vines along the ribs, letting go here and there
        y = 2 + 2 * R.randint(0, 11); a0 = R.uniform(.35, 1.1) if R.rand() < .5 else math.pi - R.uniform(.35, 1.1); a1 = a0 + R.uniform(-.25, .9) * (1 if a0 < 1.57 else -1); q = np.linspace(a0, a1, 14); C = [(arch(a)[0] * .95, y + .05 * math.sin(a * 9), arch(a)[1] - .05) for a in q]; p.vine(C, .12, .05); e = np.array(C[-1]); L = R.uniform(.5, 1.3); p.vine([e + (.05 * math.sin(t * 6), .05 * math.cos(t * 5), -t * L) for t in np.linspace(0, 1, 9)], .10, .05)
    p.out()
    g.lathe('zinc', [(0, 0), (.13, 0), (.13, .24), (.11, .27), (.05, .28)], (1.46, 3.0, .03), 28); g.rod('zinc', (1.33, 3.0, .12), (1.06, 2.9, .36), .018, .014, 10); g.lathe('zinc', [(.012, 0), (.045, .05), (0, .055)], (1.05, 2.9, .36), 16); g.tube('zinc', [(1.46 + .13 * math.cos(a), 3.0, .22 + .17 * math.sin(a)) for a in np.linspace(0, 3.1, 12)], .008, 6)
    lantern(g, (-1.90, 2.9, H0), 32, 1.0, .14); lantern(g, (1.78, 9.6, H0), 32, 1.0, .25); litter(H, 500, -2.4, 2.4, -1, 14, L=.06, z=.02); g.out(smooth=['zinc', 'lmet', 'lglass', 'flame', 'rib']); far_trees(160, 10, 8, 3)
    shot((.10, -1.15, 1.62), (-.12, 12, 1.78), 52); return dict(exp=1.45)

# ---------------------------------------------------------------- the drowned streets
def flooded(s, moon, hz, ze=(.006, .010, .016), fog=.013, litp=.0, gh=.75, far=.002, wl=.18, seed=3, bridge=150, half=7.5, mc=(1, .95, .86), ambient=3.4, **k):
    reset(s, moon, hz, ze, mc, fog=fog, fogh=.09, far=far, ambient=ambient, **k); S['wl'] = wl; house_mats(2.6); ghost(); ghostp(); g = Geo(); water(amp=.035); sheet(S['mats']['water'], wl)
    street(g, seed, half, 17, -14, litp, 1.0, gh=gh); liftbridge(g, bridge, -19, 21, 10, 36, far=60) if bridge else 0; far_trees(430, 20, 16, s)
    return g
def over_wires(g, R, ys, zs=(8, 11.5), half=7.5):
    metal('wireb', (.01, .01, .01), .1, .7, 0)
    for y in ys: a, b = R.uniform(*zs, 2); wire(g, 'wireb', (-half - .2, y + R.normal(0, 2), a), (half + .2, y + R.normal(0, 2), b), R.uniform(.5, 1.3), .022, 24)
@scene('00')
def bridge():  # the Green Island bridge, from the water
    reset(2, (.19, 1, .155), TEAL, (.006, .012, .018), (.90, .97, 1.), fog=.010, fogh=.05, far=.0016, ambient=2., cloud=.8, glow=1.25); g = Geo(); house_mats(); water(amp=.07, sc=.8); sheet(S['mats']['water']); liftbridge(g, 96, -18, 24, 11, 40, far=110); far_trees(360, 17, 20, 2, jag=4)
    R = np.random.RandomState(3)
    for i in range(40): x = -150 + i * 7.6 + R.normal(0, 1.5); k = R.uniform(4, 11); g.box('brick%d' % R.randint(4), (x, 300 + R.normal(0, 10), k / 2), (R.uniform(3, 7), 6, k / 2 + 1))
    wood('pile', (.085, .066, .048), 'z', bev=0); [pile(g, x, y, t, .17) for x, y, t in ((-6.2, 11, 1.5), (-5.7, 11.5, 1.15), (-6.0, 12.1, 1.8), (-5.9, 19, 1.2), (-5.6, 27, 1.35), (-5.8, 36, .9), (-5.6, 46, 1.2))]
    g.out(smooth=['pile', 'wireb']); sailboat((7.5, 27, -.35), 2.5, 1, roll=.42, pitch=-.08, mast=9); shot((-2.5, -2, 1.9), (1.5, 96, 14.5), 34); return dict(exp=1.35)
@scene('01')
def riverstreet():  # River Street at the waterline
    g = flooded(4, (-.045, 1, .235), (.080, .074, .070), fog=.015, seed=5, bridge=150); R = np.random.RandomState(2); over_wires(g, R, (13, 22, 34, 50, 70)); metal('iron'); [lamp_post(g, (x, y, .2), 3.9) for x, y in ((-6.2, 15), (6.1, 23), (-6.2, 39), (6.1, 51))]
    wood('plank', (.15, .115, .082), 'x'); [g.box('plank', (R.uniform(-5, 5), y, .19), (R.uniform(.5, 1.3), .09, .02), rz=R.rand() * 3) for y in R.uniform(6, 30, 12)]; g.out(smooth=['iron', 'globe', 'wireb']); car((-3.5, 14, -.20), .95, (.30, .31, .29), 1, .3, (.04, .07)); car((3.9, 31, -.42), 1.75, (.16, .05, .04), 2, .4, (-.07, .0)); car((-4.3, 47, -.35), 1.5, (.12, .14, .10), 3, .4)
    shot((1.5, 1.5, .95), (-.5, 46, 4.3), 48); return dict(exp=1.35)
@scene('03')
def roofs():  # Second Street from the roofs
    g = flooded(7, (.08, 1, .13), (.095, .072, .054), fog=.016, seed=8, litp=.02, far=.003); R = np.random.RandomState(6); over_wires(g, R, (14, 24, 33, 46, 62), (9, 12))
    dock(g, 4.6, 7.3, 19, 21.6, .62); [pile(g, x, y, 1.7) for x in (4.6, 7.2) for y in (19, 21.5)]; lantern(g, (4.9, 19.4, .65), 60, 1.4, 1.6); metal('tin', (.10, .10, .10), .55, .5, .5, ribs=('y', .42, .05)); stone('cap', (.17, .16, .145), .6)
    g.box('cap', (-4.6, -5.2, 12.0), (5, .35, .22)); g.box('brick1', (-4.6, -5.2, 11.2), (4.9, .28, .8)); g.out(smooth=['pile', 'wireb', 'lmet', 'lglass', 'flame', 'iron']); car((-2.6, 25, -.38), 1.3, (.13, .13, .12), 1, .5, (.05, .05)); car((3., 43, -.35), 1.7, (.13, .05, .04), 2, .5)
    shot((-2.4, -8.5, 14.6), (1.4, 36, 2.2), 46); return dict(exp=1.5)
@scene('04')
def landing():  # the landing on First
    g = flooded(5, (-.10, 1, .33), (.060, .082, .084), fog=.021, seed=11, mc=(.88, 1, 1.)); R = np.random.RandomState(1); over_wires(g, R, (15, 26, 38), (8, 11)); dock(g, 1.3, 7.4, 3.3, 8.6, .62, 'y', .2, 3)
    for x, y, t in ((1.35, 3.3, 1.75), (1.35, 8.5, 1.9), (4.4, 8.6, 1.75), (7.2, 8.6, 1.95), (1.3, 5.9, 1.2)): pile(g, x, y, t, .13)
    for z in (1.15, 1.6): g.rod('pile', (1.35, 8.5, z), (7.2, 8.6, z + .02), .05, .045, 8)
    g.rod('pile', (4.4, 8.6, .5), (4.4, 8.6, 3.05), .075, .06, 10); g.rod('pile', (4.4, 8.6, 2.85), (3.75, 8.5, 2.95), .035, .03, 8); lantern(g, (3.8, 8.5, 2.40), 46, 1.15, .55, True); metal('chain', (.06, .06, .06), .5); g.tube('chain', [(1.35, 3.35, 1.5), (1.34, 4.2, 1.02), (1.33, 5.1, .98), (1.3, 5.9, 1.12)], .018, 6)
    g.tube('tail_', [(0, 0, 0), (0, 0, .01)], .01) if 0 else None; wood('crate', (.16, .12, .08), 'x'); g.box('crate', (6.1, 6.9, .92), (.42, .34, .28), rz=.3); g.box('crate', (6.2, 6.9, 1.42), (.3, .28, .2), rz=-.2); cloth('rope', (.16, .13, .09), 2.); [g.tube('rope', [(2.5 + (.22 + .012 * k) * math.cos(a), 7.4 + (.22 + .01 * k) * math.sin(a), .67 + .035 * k) for a in np.linspace(0, 6.28, 26)], .02, 7, False) for k in range(4)]
    g.out(smooth=['pile', 'wireb', 'lmet', 'lglass', 'flame', 'iron', 'chain', 'rope']); car((-3.6, 16, -.20), 1.0, (.28, .30, .29), 1, .3, (.05, .06)); shot((.55, .2, 1.85), (1.55, 20, 2.75), 46); return dict(exp=1.35)
def title(tall):
    g = flooded(3, (.045 if not tall else .02, 1, .205 if not tall else .29), (.064, .076, .082), (.006, .010, .015), fog=.013, seed=5, mc=(.97, .97, .93), cloud=.8, glow=1.2, fill=.6); R = np.random.RandomState(2); over_wires(g, R, (16, 27, 40, 58), (8.5, 11.5)); dock(g, .75, 7.4, 3.2, 6.4, .62, 'y', .2, 3)
    for x, y, t in ((.8, 3.2, 1.55), (.8, 6.35, 1.75), (3.1, 6.4, 1.60), (7.0, 6.4, 1.8), (5.2, 3.1, 1.25)): pile(g, x, y, t, .12)
    g.rod('pile', (.8, 6.35, 1.48), (3.1, 6.4, 1.42), .045, .04, 8); g.rod('pile', (3.05, 6.4, .5), (3.05, 6.4, 3.0), .075, .055, 10); g.rod('pile', (3.05, 6.4, 2.82), (2.45, 6.3, 2.90), .033, .028, 8); lantern(g, (2.5, 6.28, 2.33), 60, 1.15, .32, True)
    wood('crate', (.16, .12, .08), 'x'); g.box('crate', (4.1, 5.6, .9), (.40, .32, .26), rz=.25); g.out(smooth=['pile', 'wireb', 'lmet', 'lglass', 'flame', 'iron']); wanderer((1.75, 5.0, .65), .12); car((-3.6, 15.5, -.20), .95, (.30, .31, .29), 1, .3, (.04, .07)); car((-4.1, 36, -.35), 1.5, (.12, .07, .06), 3, .4)
    (shot((-.95, -1.6, 2.15), (.95, 22, 3.55), 40) if not tall else shot((.35, -3.6, 2.35), (1.25, 22, 5.6), 62)); return dict(exp=1.45)
scene('cover')(lambda: title(False)); scene('covertall', 1000 / 1778)(lambda: title(True))

@scene('02')
def lockkeeper():  # a Lockkeeper on watch, lit by the lamp they set down
    reset(3, (.62, 1, .5), (.050, .066, .076), (.006, .011, .018), (.85, .95, 1.), fog=.018, fogh=.08, far=.003, ambient=3., moonlight=3.); S['wl'] = .1; house_mats(2.6); ghost(); ghostp(); g = Geo(); water(amp=.035); sheet(S['mats']['water'], .1); street(g, 9, 7.5, 12, -6, .0, 1., gh=.5); dock(g, -1.6, 1.8, .1, 3.0, .6); wood('pile', (.085, .066, .048), 'z', bev=0); pile(g, 1.05, 2.4, 1.95, .12); pile(g, -1.5, 2.8, 1.9, .12); g.rod('pile', (1.15, .95, 1.42), (-1.5, 2.8, 1.38), .05, .045, 8) if 0 else None
    g.box('pile', (-.66, .55, 1.72), (.26, .22, .05)); g.box('pile', (-.66, .6, 1.1), (.08, .08, .6)); lantern(g, (-.64, .56, 1.77), 30, 1.15, .07); k = dict(loc=(.02, 1.15, .62), rz=math.pi - .10)
    co = cloth('oil', (.115, .080, .030), .8, .55); hd = cloth('oild', (.075, .055, .026), 1., .6); rb = plain('mask', (.050, .046, .042), .42, **{'Specular IOR Level': .6}); metal('brass', (.30, .20, .08), .35, .32, .9); plain('lens', (.012, .012, .010), .05, **{'Specular IOR Level': 1., 'Coat Weight': 1., 'Coat Roughness': .02}); plain('strapm', (.055, .032, .018), .6)
    def coat(P):
        z = P[..., 2]; r = np.interp(z, [.5, .95, 1.15, 1.35, 1.5], [.30, .25, .26, .25, .14]); q = np.hypot(P[..., 0] / 1.16, P[..., 1] * 1.15); d = np.maximum(q - r, np.maximum(.45 - z, z - 1.54)) * .8; d = vmin(d, vell(P, (0, 0, 1.42), (.275, .15, .12)), .07) + folds(P, 3.4, 1.6, .022, 4)
        for s in (-1, 1): e = (s * .37, -.02, 1.08); h = (s * .24, .24, .92); A = vmin(vcap(P, (s * .24, 0, 1.40), e, .095, .080), vcap(P, e, h, .078, .068), .03); d = vmin(d, A + .016 * (fbm(P[..., 2] * 11 + P[..., 0] * 4, P[..., 1] * 11, 4, 6) - .5) * 2, .04)
        d = np.minimum(d, np.maximum(np.abs(np.hypot(P[..., 0] / 1.1, P[..., 1]) - .175) - .012, np.abs(z - 1.50 + P[..., 1] * .18) - .065)); return d + .004 * (fbm(P[..., 0] * 30, z * 30 + P[..., 1] * 20, 3, 7) - .5)
    carve('coat', coat, (-.5, -.4, .5), (.5, .4, 1.64), .0085, co, **k)
    c = np.array((0, .02, 1.66)); hood = lambda P: np.maximum(np.maximum(vmin(vell(P, (0, -.03, 1.69), (.142, .165, .168)), vcap(P, (0, -.03, 1.50), (0, -.02, 1.60), .165, .14), .06) + .012 * (fbm(P[..., 0] * 12 + P[..., 1] * 6, P[..., 2] * 12, 4, 8) - .5) * 2, -vell(P, (0, .13, 1.675), (.098, .15, .125))), -vell(P, (0, .0, 1.66), (.118, .14, .145))); carve('hood', hood, (-.24, -.3, 1.38), (.24, .22, 1.92), .0055, hd, **k)
    face = lambda P: vmin(vmin(vell(P, (0, .0, 1.665), (.095, .115, .135)), vell(P, (0, .085, 1.625), (.060, .062, .060)), .03), vcap(P, (0, .10, 1.60), (0, .165, 1.575), .036, .036), .018); carve('face', face, (-.14, -.16, 1.48), (.14, .24, 1.84), .004, rb, **k)
    g.out(smooth=['pile', 'lmet', 'lglass', 'flame', 'iron']); g.at(k['loc'], k['rz'])
    for s in (-1, 1):  # round eyepieces in brass rims, and the filter to one side
        M1 = g.M.copy(); g.M = M1 @ Matrix.Translation((s * .045, .088, 1.685)) @ Matrix.Rotation(-s * .34, 4, 'Z') @ Matrix.Rotation(.05, 4, 'X'); g.lathe('brass', [(.030, 0), (.040, 0), (.041, .020), (.037, .026), (.032, .024), (.031, .014)], n=40, axis='y'); g.lathe('lens', [(.032, .014), (.026, .0195), (.014, .0225), (0, .0235)], n=36, axis='y'); g.M = M1
    M1 = g.M.copy(); g.M = M1 @ Matrix.Translation((0, .155, 1.580)) @ Matrix.Rotation(-.38, 4, 'X'); g.lathe('brass', [(.036, 0), (.041, .004), (.041, .016), (.037, .020)], n=32, axis='y'); g.lathe('strapm', [(.037, .02), (.052, .024), (.054, .030), (.054, .075), (.050, .080), (.036, .081), (.034, .074), (0, .074)], n=40, axis='y'); [g.lathe('brass', [(.0545, z), (.0565, z + .003), (.0545, z + .006)], n=40, axis='y') for z in (.036, .050, .064)]; g.M = M1
    g.tube('strapm', [(-.095, .07, 1.66), (-.118, -.02, 1.67)], .009, 6); g.tube('strapm', [(.095, .07, 1.66), (.118, -.02, 1.67)], .009, 6)
    for s in (-1, 1): g.tube('strapm', [(s * .135, .02, 1.545), (s * .14, .125, 1.44), (s * .135, .225, 1.28), (s * .125, .245, 1.06), (s * .12, .23, .92)], .017, 6); g.box('brass', (s * .136, .232, 1.27), (.024, .006, .020), rx=-.15)
    g.box('strapm', (0, .255, 1.02), (.23, .012, .026)); [g.box('strapm', (x, .275, .97), (.055, .035, .06)) for x in (-.13, .13)]; metal('steelw', (.12, .12, .12), .4, .35, .9); g.out(smooth='all')
    g.at(); metal('wheelm', (.16, .05, .03), .45, .5, .4); w = np.array((.80, 1.9, 1.75)); g.tube('wheelm', [w + (.36 * math.cos(a), -.10 * math.cos(a), .36 * math.sin(a)) for a in np.linspace(0, 6.2832, 40)], .020, 8, False); [g.rod('wheelm', w, w + (.35 * math.cos(a), -.10 * math.cos(a), .35 * math.sin(a)), .014, None, 6) for a in np.linspace(0, 6.28, 7)[:-1]]; g.rod('iron', w, w + (.1, .5, 0), .04); g.box('iron', (w[0] + .1, w[1] + .5, .9), (.09, .09, .5)); g.out(smooth=['wheelm', 'iron'])
    shot((-.40, -.62, 2.12), (.06, 1.2, 2.13), 42, 1.75, 2.8); return dict(exp=1.5)

# ---------------------------------------------------------------- open country
def country(s, moon, hz, ze, mc, fog=.010, fogh=.10, far=.0024, H=None, grassn=70000, gh_=.28, gcol=None, wl=0., soil=None, ambient=2.4, trees=380, keep=None, gx=46, gy=46, litn=900, eye=0, **k):
    reset(s, moon, hz, ze, mc, fog=fog, fogh=fogh, far=far, ambient=ambient, **k); ground('soil', *(soil or ((.075, .060, .042), (.040, .034, .024))), green=.5, wl=wl); land(S['mats']['soil'], H, -130, 130, -4, 260); water(amp=.025); sheet(S['mats']['water'], wl)
    if grassn: P = scatter(grassn, H, -gx, gx, -2, gy, s, 2., lambda x, y, z: (z > wl + .015) & (fbm(x * .5, y * .5, 3, s + 70) > .36) & (keep(x, y) if keep else True), eye); grass(P, gh_, gcol, lean=.75, w=.0042)
    if litn: litter(H, litn, -30, 30, -1, 26, s, eye=eye)
    far_trees(trees, 13, 15, s) if trees else 0; return Geo()
def hz_(H): return lambda x, y: float(H(np.array(float(x)), np.array(float(y))))
@scene('05')
def approach():  # the Approach: the stone stair up to the college
    reset(8, (-.17, 1, .52), PLUM, (.010, .009, .016), (.96, .92, 1.), fog=.008, fogh=.05, far=.0025, ambient=3., cloud=.9, fill=.5); house_mats(); g = Geo(); st = .40; ri = .165; n = 92; y0 = 5.5; R = np.random.RandomState(2); stone('step', (.085, .08, .075), .6, 0, bev=0, moss=.5); stone('tread', (.30, .285, .26), .3, 0, bev=.02, moss=.35, rough=.6); stone('wallst', (.18, .17, .155), .75, .45, bev=.03, moss=.5); Hs = lambda y: np.clip((y - y0) / st, 0, n) * ri
    for i in range(n):
        m = 4; g.box('step', (0, y0 + i * st + 2, (i + 1) * ri - .55), (6.5, 2, .5)); [g.box('tread', ((j + .5 - m / 2) * 13 / m + R.normal(0, .006), y0 + i * st + 1.95, (i + 1) * ri - .025 + R.normal(0, .004)), (13 / m / 2 - .006, 2, .025), rx=R.normal(0, .0006)) for j in range(m)]
    for s in (-1, 1):
        for k in range(8):
            y = y0 + k * st * 11.5 + 2.2; z = float(Hs(y)); g.box('wallst', (s * 7.4, y, z + .1), (.85, 2.3, 1.45)); g.box('step', (s * 7.4, y, z + 1.62), (1.0, 2.42, .10))
            if k in (0, 2, 4, 6): g.box('wallst', (s * 7.4, y - 1.2, z + 2.0), (.55, .55, .34)); lamp_post(g, (s * 7.4, y - 1.2, z + 2.3), 2.5, 0 if not (s > 0 and k == 2) else .55)
    H = lambda x, y: Hs(y) - .35 + .5 * (fbm(x * .2, y * .2, 4, 3) - .5) * np.clip((np.abs(x) - 7) / 3, 0, 1) - 3 * (np.abs(x) < 7.6) * (y > y0 - .2); h = hz_(H); ground('soil', (.060, .050, .036), (.040, .042, .022), green=.7, wl=-9); land(S['mats']['soil'], H, -70, 70, -4, 70); P = scatter(70000, H, -40, 40, -3, 44, 1, 1.5, lambda x, y, z: np.abs(x) > 8.3); grass(P, .22)
    ground('flag', (.13, .125, .115), (.085, .08, .07), stones=.15, wl=-.01, rough=.75); rawmesh('flag', [(-9, -8, -.02), (9, -8, -.02), (9, y0, -.02), (-9, y0, -.02)], [(0, 1, 2, 3)], S['mats']['flag'], False)
    yt = y0 + n * st; zt = n * ri; rowm = [(0, 9, 11), (-19, 8, 8), (19, 8, 8)]; stone('temple', (.20, .185, .16), .6, .5); g.box('temple', (0, yt + 16, zt + 6), (13, 7, 6.2)); g.box('corn', (0, yt + 16, zt + 12.4), (13.8, 7.8, .5)); g.poly('temple', [(-13.8, yt + 8.2, zt + 12.8), (13.8, yt + 8.2, zt + 12.8), (0, yt + 8.2, zt + 17.3)]); [g.lathe('temple', [(.85, 0), (.85, .5), (.66, .7), (.56, 10.8), (.8, 11.2), (.8, 11.9)], (x, yt + 7.8, zt), 18) for x in np.linspace(-11.6, 11.6, 8)]; [g.box('lit' if x == 1 else 'glass', ((x - 2.5) * 3.3, yt + 8.95, zt + 5), (.75, .03, 2.2)) for x in range(6)]
    metal('hand', (.07, .07, .07), .5, .4, .8); [g.rod('hand', (x, y0 - .2, .95), (x, yt, zt + .95), .025, None, 8) for x in (-2.2, 2.2)]; [g.rod('hand', (x, y0 + i * st * 6, i * 6 * ri), (x, y0 + i * st * 6, i * 6 * ri + 1.), .02, None, 6) for x in (-2.2, 2.2) for i in range(15)]
    lantern(g, (-3.2, y0 + .15, ri), 30, 1.3, .35); g.out(smooth=['temple', 'globe', 'globel', 'iron', 'lmet', 'lglass', 'flame', 'hand'])
    for x, y, q, s in ((-12.5, 11, 10, 1), (12.8, 15, 11, 5), (-15, 24, 11, 9), (15, 29, 10, 12), (-12, 37, 9, 3), (13, 40, 9, 8)): tree((x, y, h(x, y) - .3), q, s)
    litter(lambda x, y: np.ceil(np.clip((y - y0 + .02) / st, 0, n)) * ri, 1300, -13, 13, -2, 26, L=.085, pw=1.5); shot((-.6, -2.6, 1.7), (.25, 24, 8.7), 50); return dict(exp=1.5)
@scene('07')
def watertower():  # the blue water tower, Brunswick
    H = puddled(.34, .11, 4, .12); h = hz_(H); g = country(9, (-.16, 1, .24), DUSK, (.014, .012, .014), (1., .86, .68), fog=.008, H=H, grassn=90000, gh_=.5); tx, ty = 8.5, 46; metal('blue', (.045, .17, .36), .30, .5, .15); metal('bluer', (.045, .14, .28), .45, .55, .2)
    zb = 23; g.lathe('blue', [(0, zb - 3.4), (2.2, zb - 3.1), (4.6, zb - 1.9), (6.0, zb), (6.35, zb + .2), (6.35, zb + 3.9), (6.1, zb + 4.3), (4.6, zb + 6.0), (2.3, zb + 7.1), (.5, zb + 7.5), (0, zb + 7.5)], (tx, ty, 0), 56); g.lathe('bluer', [(6.3, zb + .1), (7.3, zb + .1), (7.3, zb + .25), (6.3, zb + .25)], (tx, ty, 0), 56); g.lathe('blue', [(.9, 0), (.9, zb - 3)], (tx, ty, 0), 24); g.lathe('bluer', [(.5, zb + 7.4), (.5, zb + 8.1), (.1, zb + 8.4), (.05, zb + 10)], (tx, ty, 0), 12)
    N = 8; P = lambda i, z: (tx + math.cos(i * 6.2832 / N + .2) * (8.3 - 2.0 * z / zb), ty + math.sin(i * 6.2832 / N + .2) * (8.3 - 2.0 * z / zb), z)
    for i in range(N):
        g.rod('blue', P(i, -.5), P(i, zb + .3), .24, .22, 10); stone('conc', (.19, .18, .165), .6); g.box('conc', (*P(i, 0)[:2], .1), (.6, .6, .5)); [g.rod('bluer', P(i, z), P(i + 1, z), .09, None, 6) for z in (7.5, 15)]; [(g.rod('bluer', P(i, a), P(i + 1, b), .035, None, 5), g.rod('bluer', P(i + 1, a), P(i, b), .035, None, 5)) for a, b in ((.3, 7.5), (7.5, 15), (15, zb - .5))]; a = (i + .5) * .785
    for i in range(44): a = i * 6.2832 / 44; c, s_ = math.cos(a) * 7.25, math.sin(a) * 7.25; g.rod('bluer', (tx + c, ty + s_, zb + .2), (tx + c, ty + s_, zb + 1.3), .025, None, 4)
    [g.tube('bluer', [(tx + 7.25 * math.cos(a), ty + 7.25 * math.sin(a), zb + z) for a in np.linspace(0, 6.2832, 50)], .03, 5, False) for z in (.75, 1.3)]; q = P(5, 0); w = P(5, zb); [g.rod('bluer', (q[0] + k, q[1] - .5, 0), (w[0] + k, w[1] - .5, zb), .03, None, 4) for k in (-.22, .22)]; [g.rod('bluer', (q[0] + (w[0] - q[0]) * t - .22, q[1] + (w[1] - q[1]) * t - .5, zb * t), (q[0] + (w[0] - q[0]) * t + .22, q[1] + (w[1] - q[1]) * t - .5, zb * t), .018, None, 4) for t in np.linspace(.02, .99, 60)]
    plain('redl', (.4, .02, .01), emit=(1., .06, .02), es=30); g.lathe('redl', [(0, zb + 10), (.14, zb + 10.1), (.14, zb + 10.4), (0, zb + 10.5)], (tx, ty, 0), 12); S['halos'].append(((tx, ty - .3, zb + 10.2), .9, (1., .10, .03), 1))
    polesline(g, [(-5.5, 9, h(-5.5, 9)), (-2.2, 30, h(-2.2, 30)), (1.0, 51, h(1, 51)), (4.2, 72, h(4.2, 72)), (7.4, 93, 0)], 8.8, 3); fence(g, lambda x: (11 + .05 * x, h(x, 11 + .05 * x)), -24, 26, 2.5, 4); g.out(smooth='all')
    for x, y, q, s in ((-9.5, 24, 9, 2), (-13, 31, 11, 7), (21, 40, 8, 11)): tree((x, y, h(x, y) - .2), q, s)
    shot((-.8, -2, h(-.8, -2) + 1.5), (2.0, 30, 10.6), 54); return dict(exp=1.45)
@scene('08')
def silos():  # the grain silos
    H = puddled(.30, .12, 14, .10); h = hz_(H); g = country(12, (-.21, 1, .20), AMB, (.016, .013, .010), (1., .84, .58), fog=.010, H=H, grassn=90000, gh_=.55, gcol=leafm('wheat', (.10, .078, .036), (.17, .125, .055), .3, .7, False, .1) if 0 else None); metal('galv', (.20, .20, .19), .35, .45, .6, ribs=('z', .34, .05)); metal('galvr', (.16, .08, .05), .7, .55, .4, ribs=('z', .34, .05)); metal('galvp', (.22, .22, .21), .4, .45, .6); house_mats(); brick('barnw', (.10, .035, .025), (.07, .026, .02)); wood('siding', (.13, .052, .036), 'z', pl=.24, bev=0); metal('tinr', (.13, .125, .12), .6, .5, .5, ribs=('y', .3, .03))
    for i, (x, y, r, H_) in enumerate(((1.5, 40, 2.9, 15), (8.2, 42, 2.9, 17), (14.9, 40, 3.1, 20), (21.8, 43, 3.1, 21))):
        g.lathe('galvr' if i == 2 else 'galv', [(r, -.5), (r, H_)], (x, y, 0), 48); g.lathe('galvp', [(r + .12, H_ - .05), (r * .55, H_ + 1.35), (.45, H_ + 2.0), (.45, H_ + 2.4), (0, H_ + 2.5)], (x, y, 0), 48); [g.lathe('galvp', [(r + .03, z), (r + .06, z + .04), (r + .03, z + .08)], (x, y, 0), 48) for z in np.arange(1.7, H_, 1.7)]; a = -1.9; c, s_ = math.cos(a) * (r + .18), math.sin(a) * (r + .18); [g.rod('iron', (x + c + k, y + s_, .5), (x + c + k, y + s_, H_), .025, None, 4) for k in (-.2, .2)]; [g.rod('iron', (x + c - .2, y + s_, z), (x + c + .2, y + s_, z), .015, None, 4) for z in np.arange(.8, H_, .4)]
    g.box('siding', (11.5, 41, 25.2), (14, 1.0, 1.1)); g.box('tinr', (11.5, 41, 26.5), (14.4, 1.35, .10)); lattice(g, 'iron', (-2.8, 41, 0), 1.0, .9, 28, 11, .06); g.box('siding', (-2.8, 41, 28.8), (1.5, 1.4, 1.6)); [g.rod('iron', (x, 41, 24.2), (x, 41, H_ + 2.3), .22, None, 10) for x, H_ in ((1.5, 15), (8.2, 17), (14.9, 20), (21.8, 21))]; g.rod('iron', (-2.4, 41, 27), (1.5, 40.4, 17.8), .16, None, 8)
    gable(g, (-14, 31, h(-14, 31)), .28, 5, 7.5, 4.4, 4.3, 'siding', 'tinr', .28, 4, (.5, .75), 2.4); fence(g, lambda x: (10.5 - .04 * x, h(x, 10.5 - .04 * x)), -24, 26, 2.5, 7); g.out(smooth=['galv', 'galvr', 'galvp', 'post', 'fwire', 'iron'])
    tree((27.5, 36, h(27, 36) - .2), 12, 4); tree((-23, 40, 0), 13, 15); car((-5.6, 24, h(-5.6, 24) - .03), 2.7, (.10, .11, .08), 5, .6, kind='wagon'); shot((.2, -2, h(.2, -2) + 1.5), (2.4, 30, 8.0), 52); return dict(exp=1.45)
@scene('09')
def gorge():  # Poestenkill Gorge
    reset(15, (-.05, 1, .56), GRN, (.007, .012, .011), (.88, 1., .90), fog=.012, fogh=.09, far=.003, ambient=4., moonlight=.22, fill=1.5); import mathutils.noise as mn; stone('shale', (.115, .118, .108), .45, .13, bev=0, moss=.8, rough=.75); water(amp=.05, sc=1.4); sheet(S['mats']['water'], 0.)
    for s in (-1, 1):  # cliffs in broken ledges
        ny, nz = 420, 260; V = np.zeros((nz, ny, 3)); yy = -4 + 50 * np.linspace(0, 1, ny) ** 1.7; zz = np.linspace(-1.5, 24, nz)
        Y, Z = np.meshgrid(yy, zz); dip = Z + Y * .10; lay = np.floor(dip * 1.5 + 1.6 * fbm(Y * .2, Z * .05, 3, 5)); led = _h(lay.astype(np.int64), np.int64(3 + s) * np.ones_like(lay, np.int64), 9) if 0 else vnoise(lay * 1.7, lay * 0 + s, 9); bl = vnoise(np.floor(Y * .55 + 7 * vnoise(lay * .9, lay * 0, 3)) * 1.3, lay * 1.9, 31)
        w = 6.6 + 1.5 * np.clip((9 - Y) / 9, 0, 1) + 2.4 * (fbm(Y * .09, Z * .05, 3, 11 + s) - .5) * 2 + .075 * Z - 1.1 * led - .9 * bl - .9 * (fbm(Y * .5, Z * .7, 5, 21 + s) - .5) * 2 - .22 * (fbm(Y * 2.6, Z * 3.4, 4, 41 + s) - .5) * 2 - 1.5 * np.clip((1.4 - Z) / 2, 0, 1); cx = 1.6 * np.sin(Y * .08); V = np.stack([cx + s * np.maximum(w, 1.2), Y, Z], -1).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(ny - 1), np.arange(nz - 1)); a = (j * ny + i).ravel(); rawmesh('cliff', V, np.stack([a, a + 1, a + ny + 1, a + ny], 1), S['mats']['shale'], sharp=32); E = V.reshape(nz, ny, 3)[-1]
        for k in range(0, ny, 28):
            if mn.noise(Vector((k * .1, s, 0))) > -.25 and 8 < E[k][1]: tree((E[k][0] + s * 1.2, E[k][1], 23.5), 7 + (k % 5), k + 3 + s, lean=(-s * .22, 0), lev=4)
    fy = 36; R = np.random.RandomState(4); x = np.linspace(-8, 11, 190); z = np.linspace(-.5, 15.5, 130); X, Zz = np.meshgrid(x, z); st_ = np.floor(Zz / 1.7); st_ = np.floor((Zz + 1.6 * vnoise(X * .45, X * 0, 12)) / 2.3); Yf = fy + st_ * 1.1 + 3.2 * (fbm(X * .28, Zz * .12, 3, 16) - .5) + 1.1 * (vnoise(X * .9, st_ * 3.1, 6) - .5) + .10 * (X - 1) ** 2 * .6 + .25 * (fbm(X * 2, Zz * 2, 4, 8) - .5); ni = len(x); i, j = np.meshgrid(np.arange(ni - 1), np.arange(len(z) - 1)); a = (j * ni + i).ravel(); rawmesh('fallrock', np.stack([X, Yf, Zz], -1).reshape(-1, 3), np.stack([a, a + 1, a + ni + 1, a + ni], 1), S['mats']['shale'], sharp=30)
    def foam(t):
        P = t.pos(); x, y, z = t.xyz(P); a = t.noise(t.vec(t.mul(x, 9.), t.mul(z, .6), 0.), 1., 7., .65, .4); b = t.noise(t.vec(t.mul(x, 1.3), t.mul(z, .15), 3.), 1., 3., .5); k = t.mul(t.ss(a, .36, .58), t.ss(b, .42, .54)); return t.n('MixShader', _0=t.mul(k, .97), _1=t.n('BsdfTransparent').outputs[0], _2=t.n('MixShader', _0=.5, _1=t.n('BsdfDiffuse', Color=(.85, .90, .88)).outputs[0], _2=t.n('BsdfTranslucent', Color=(.85, .90, .88)).outputs[0]).outputs[0]).outputs[0]
    mat('foam', foam); [rawmesh('foam', np.stack([X, Yf - .10 - .10 * q, Zz], -1).reshape(-1, 3) + np.array([q * .37, 0, 0]), np.stack([a, a + 1, a + ni + 1, a + ni], 1), S['mats']['foam']) for q in (0, 1)]; S['halos'].append(((2.5, fy - 2.0, .9), 2.2, (.36, .46, .42), 3.0)); stone('wetrock', (.085, .088, .082), .4, 0, bev=0, moss=.7, rough=.75)
    P = [(-2.3, 6.5, -.05), (1.9, 5.0, -.15), (-.9, 10, -.1), (2.9, 11.5, 0), (-3, 15, .05), (.9, 17, -.1), (3.3, 19, 0), (-1.5, 22, 0), (1.9, 26, .1), (-3, 30, .1), (3.5, 34, .2), (0, 38, 0)] + [(s * R.uniform(2.9, 4.3) + 1.6 * math.sin(y * .08), y, R.uniform(-.1, .2)) for y in np.arange(8, 46, 1.0) for s in (-1, 1)]
    rocks(P, [.85, 1.0, .6, .9, .8, .5, .9, .7, 1., .9, 1., .8] + list(R.uniform(.25, .7, 76)), S['mats']['wetrock'], 2); g = Geo(); wood('drift', (.10, .085, .065), 'x'); g.tube('drift', [(-4.4, 12, .9), (-1.5, 10.6, .55), (.8, 9.9, .4), (2.6, 9.5, .05)], [.2, .17, .13, .07], 12); g.out(smooth='all'); shot((.35, -.6, 1.35), (.75, 30, 6.4), 54); return dict(exp=2.1, con=.4)
@scene('10')
def lock():  # the Federal Lock
    reset(16, (.02, 1, .30), (.052, .070, .084), (.006, .012, .019), (.88, .95, 1.), fog=.012, fogh=.10, far=.002, ambient=2.8, cloud=.85); house_mats(); S['wl'] = 0; g = Geo(); water(amp=.022); sheet(S['mats']['water']); stone('lockw', (.20, .195, .18), .85, 1.25, bev=.03, moss=.6); stone('deck', (.18, .172, .155), .5, 0, bev=.03); metal('gate', (.055, .065, .062), .55, .55, .4); metal('iron'); wood('timb', (.095, .072, .05), 'x'); metal('yell', (.30, .20, .03), .45, .5, .1)
    for s in (-1, 1):
        g.box('lockw', (s * 12.5, 45, .7), (6, 52, 1.9)); g.box('deck', (s * 12.4, 45, 2.68), (6, 52, .10)); [g.box('timb', (s * 6.44, y, .7), (.07, .11, 1.8)) for y in np.arange(3, 32, 2.6)]; [g.lathe('iron', [(.22, 2.7), (.20, 2.85), (.15, 3.0), (.15, 3.2), (.24, 3.28), (.22, 3.38), (0, 3.42)], (s * 7.2, y, 0), 18) for y in np.arange(2, 90, 7)]; [g.rod('iron', (s * 7.9, y, 2.7), (s * 7.9, y, 3.75), .028, None, 6) for y in np.arange(-3, 90, 2.1)]; [g.rod('iron', (s * 7.9, -6, z), (s * 7.9, 90, z), .022, None, 6) for z in (3.25, 3.75)]; [g.box('iron', (s * 6.47, 9.5 + k, z), (.02, .16 if k == 0 else 0, .016)) for z in np.arange(.1, 2.6, .28) for k in (0,)]; [g.rod('iron', (s * 6.42, 9.5 + k, -.5), (s * 6.42, 9.5 + k, 2.8), .018, None, 5) for k in (-.17, .17)]
        a = -s * .33; M0 = g.M.copy(); g.at((s * 6.5, 33, 0), a); L = 6.95; c = -s * L / 2; g.box('gate', (c, 0, 1.0), (L / 2, .12, 2.6)); [g.box('gate', (c, -.2, z), (L / 2, .13, .07)) for z in np.arange(-.4, 3.6, .55)]; [g.box('gate', (c + (k - 3) * L / 6.4, -.2, 1.0), (.06, .12, 2.6)) for k in range(7)]; g.box('deck', (c, -.25, 3.68), (L / 2, .38, .05)); [g.rod('yell', (c + (k - 4) * L / 8.3, -.58, 3.7), (c + (k - 4) * L / 8.3, -.58, 4.7), .022, None, 6) for k in range(9)]; [g.rod('yell', (c - L / 2, -.58, z), (c + L / 2, -.58, z), .022, None, 6) for z in (4.2, 4.7)]; g.box('timb', (s * 2.6, 0, 3.95), (4.6, .2, .18)); g.at()
    gable(g, (-11.6, 40, 2.75), 0, 2.5, 3.6, 2.9, 1.9, 'brick0', 'roofm', .9, 4, (.45, .6), 1.9); lamp_post(g, (10.6, 17, 2.75), 5.6, 0); lamp_post(g, (-9.4, 30, 2.75), 4.8, .8)
    g.box('conc', (0, 150, 3), (200, 2.2, 3)); [g.box('conc', (x, 148, 4.5), (1, 2, 4.5)) for x in range(-196, 200, 14)]; g.box('conc', (0, 149, 9.3), (200, 2.6, .5)); [pile(g, x, y, t, .2) for x, y, t in ()]; g.out(smooth=['iron', 'globe', 'globel', 'yell']); far_trees(330, 19, 14, 6); shot((.6, -3.2, 3.55), (.1, 34, 4.3), 48); return dict(exp=1.4)

@scene('cartest')
def cartest():
    reset(1, (.4, 1, .5), TEAL, moonlight=2., fill=1.2, ambient=4.); ground('soil'); rawmesh('p', [(-40, -40, 0), (40, -40, 0), (40, 90, 0), (-40, 90, 0)], [(0, 1, 2, 3)], S['mats']['soil'], False); car((-2.4, 5, 0), -2.2, (.14, .16, .17), 1, .45); car((2.6, 6, 0), .6, (.16, .05, .04), 2, .4); car((0, 12, 0), .1, kind='wagon', seed=4); shot((0, -2, 1.7), (0, 8, .7), 40); return dict(exp=2.)

# ---------------------------------------------------------------- old works and halls
def tram(loc, rz, c, seed, lit_=0):  # a Troy streetcar, retired
    nm = f'tram{seed}'; paint(nm, c, .5, .5); paint('cream', (.26, .22, .14), .45, .5); glass(); metal('under_', (.03, .03, .03), .6); metal('roof_', (.07, .07, .07), .6); house_mats(); g = Geo(); W = 1.25; L = 5.6
    g.box(nm, (0, 0, 1.15), (W, L, .55)); g.box('cream', (0, 0, 1.74), (W + .03, L + .03, .05)); g.box('cream', (0, 0, .62), (W + .02, L + .02, .05)); g.box('cream', (0, 0, 2.72), (W + .01, L + .01, .14)); n = 9
    for s in (-1, 1):
        g.quad('glass', (s * (W - .05), -L, 1.78), (s * (W - .05), L, 1.78), (s * (W - .05), L, 2.6), (s * (W - .05), -L, 2.6)); [g.box(nm, (s * W, -L + .1 + i * (2 * L - .2) / n, 2.2), (.03, .09, .46)) for i in range(n + 1)]; [g.box(nm, (s * W, 0, 2.33), (.02, L, .02))]
        g.quad('glass', (-W + .05, s * (L - .03), 1.78), (W - .05, s * (L - .03), 1.78), (W - .05, s * (L - .03), 2.6), (-W + .05, s * (L - .03), 2.6)); [g.box(nm, (x, s * L, 2.2), (.06, .03, .46)) for x in (-W + .05, -.42, .42, W - .05)]; g.lathe('chrome' if 'chrome' in S['mats'] else 'under_', [(.14, 0), (.15, .08), (.11, .12), (0, .10)], (0, s * L - (.12 if s < 0 else 0), 1.32), 20, 'y'); g.box('under_', (0, s * (L + .18), .55), (.95, .06, .09))
    V = [(x * (W + .08), y, 2.86 + .34 * (1 - abs(x) ** 2.4)) for y in (-L - .12, L + .12) for x in np.linspace(-1, 1, 13)]; g.grid('roof_', V, 13, 2); g.poly('roof_', V[:13]); g.box('roof_', (0, 0, 3.28), (.55, L * .8, .14)); g.rod('under_', (0, .5, 3.4), (.1, L + 1.4, 4.9), .025, None, 6)
    for y in (-3.3, 3.3): g.box('under_', (0, y, .42), (.9, 1.2, .14)); [g.lathe('under_', [(0, -.06), (.33, -.06), (.33, .06), (0, .06)], (s * .72, y + k, .36), 20, 'x') for s in (-1, 1) for k in (-.75, .75)]
    O = g.out(smooth=['roof_', 'under_']); e = link(bpy.data.objects.new('tram', None)); e.location = loc; e.rotation_euler = (0, 0, rz)
    for o in O: o.parent = e
@scene('11')
def trolleybarn():  # the old trolley barn: moonlight through what is left of the roof
    reset(20, (.16, 1, 1.15), AMB, (.010, .010, .009), (1., .90, .72), fog=0, far=0, ambient=3.4, moonlight=8, fill=.02, disc=1.); house_mats(0); brick('bw', (.15, .070, .046), (.09, .045, .034), wet=.8); metal('iron'); R = np.random.RandomState(3); g = Geo(); W = 11; Y = 62; ez = 7.6
    H = lambda x, y: .035 * (fbm(x * .5, y * .5, 4, 2) - .44) * 2 + .008 * fbm(x * 9, y * 9, 2, 3); ground('floor', (.075, .062, .048), (.040, .034, .028), stones=.5, wl=.0); land(S['mats']['floor'], H, -40, 40, -4, 66, 300, 340); water('pud', amp=.006); rawmesh('pud', [(-W, -4, -.012), (W, -4, -.012), (W, Y, -.012), (-W, Y, -.012)], [(0, 1, 2, 3)], S['mats']['pud'], False)
    for s in (-1, 1):
        g.M = Matrix.Translation((s * W, 29, 0)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Z'); ho = [((i - 5.5) * 5.4, 4.4, 1.0, 1.7) for i in range(12)]; wall_holes(g, 'bw', -33, 33, -1, ez, ho, deep=.35); [window(g, x, z, w, h, 'pane2', 'iron', .22, (4, 6)) for x, z, w, h in ho]; [g.box('bw', ((i - 6) * 5.4, -.15, ez / 2), (.38, .18, ez / 2)) for i in range(13)]; g.at()
    mat('pane2', lambda t: t.n('MixShader', _0=t.ss(t.noise(t.pos(), 1.6, 6., .65), .4, .6, .15, .8), _1=t.n('BsdfTransparent').outputs[0], _2=t.n('BsdfTranslucent', Color=(.3, .26, .17)).outputs[0]).outputs[0], False); rh = 4.0
    for i in range(13):
        y = -3 + i * 5.4; [g.rod('iron', (s * W, y, ez), (0, y, ez + rh), .11, None, 4) for s in (-1, 1)]; g.rod('iron', (-W, y, ez), (W, y, ez), .09, None, 4); xs = np.linspace(-W, W, 9); zt = lambda x: ez + rh * (1 - abs(x) / W)
        for a, b in zip(xs[1:-1], xs[2:]): g.rod('iron', (a, y, ez), (a, y, zt(a)), .05, None, 4); g.rod('iron', (a, y, zt(a)) if a < 0 else (a, y, ez), (b, y, ez) if a < 0 else (b, y, zt(b)), .045, None, 4)
    tin = metal('tin', (.10, .095, .085), .75, .6, .3, ribs=('y', .25, .03))
    for s in (-1, 1):
        for k in np.linspace(0, 1, 9): x = s * W * (1 - k); g.box('iron', (x, 29, ez + rh * k + .10), (.06, 33, .07))
        for i in range(30):
            for k in range(7):
                y = -3 + i * 2.2; q = fbm(np.array(i * .30 + s * 9), np.array(k * .33), 3, 12); 
                if q > .55 or R.rand() < .06: continue
                a, b = k / 7, (k + 1) / 7; j = R.normal(0, .05); g.quad('tin', (s * W * (1 - a), y, ez + rh * a + .2), (s * W * (1 - b), y + j, ez + rh * b + .2 + abs(j)), (s * W * (1 - b), y + 2.24 + j, ez + rh * b + .2), (s * W * (1 - a), y + 2.24, ez + rh * a + .2))
    dm = [(-W, Y, 0), (W, Y, 0)]; M0 = g.M.copy(); g.at((0, Y, 0)); wall_holes(g, 'bw', -W, W, -1, ez, [(x, 2.6, 1.7, 2.6) for x in (-6.4, 0, 6.4)], deep=.4); g.poly('bw', [(-W, 0, ez), (W, 0, ez), (0, 0, ez + rh)]); g.at()
    for x in (-6, 0, 6): rail(g, x, -4, Y, -.06, ties=False)
    wood('beam', (.11, .085, .06), 'x'); [g.box('beam', (R.uniform(-9, 9), y, .12 + R.rand() * .1), (R.uniform(.8, 2.2), .09, .07), rz=R.rand() * 3, ry=R.normal(0, .05)) for y in R.uniform(5, 40, 20)]; [g.quad('tin', *[(x + a * math.cos(r) - b * math.sin(r), y + a * math.sin(r) + b * math.cos(r), .06 + .05 * R.rand()) for a, b in ((-1, -.5), (1, -.5), (1, .5), (-1, .5))]) for x, y, r in zip(R.uniform(-9, 9, 16), R.uniform(4, 40, 16), R.rand(16) * 3)]; rocks([(x, y, .04) for x, y in zip(R.uniform(-10, 10, 120), R.uniform(2, 45, 120))], .09, S['mats']['bw'], 3)
    lantern(g, (-2.6, 7.6, .02), 110, 1.35, .5); g.out(smooth=['lmet', 'lglass', 'flame']); tram((-6, 16.5, 0), 0, (.20, .050, .025), 1); tram((6, 21, 0), 0, (.035, .085, .11), 2); tram((-6, 31, 0), 0, (.10, .11, .05), 3); tram((0, 44, 0), 0, (.18, .05, .03), 4)
    for x, y in ((3.0, 12.5), (9.2, 15), (-9.3, 9.5)): Pq = np.stack([R.normal(x, .6, 260), R.normal(y, .6, 260), 0 * R.rand(260)], 1); grass(Pq, .35)
    air((0, 29, 6), (W - .1, 33, 6.2), .020, .55, (1., .93, .82)); shot((.9, -2.4, 1.75), (-.45, 22, 3.9), 56); return dict(exp=1.0, spp=2)
def smokestack(g, x, y, H, r=1.9, lean=0): g.lathe('bw', [(r * 1.25, -.5), (r * 1.25, 2.4), (r * 1.08, 2.7), (r * .62, H - 1.6), (r * .78, H - 1.3), (r * .80, H - .5), (r * .66, H), (r * .5, H), (r * .5, H - 3)], (x, y, 0), 28)
@scene('12')
def ironworks():  # the Ironworks, one furnace still lit
    H = puddled(.24, .15, 24, .06); h = hz_(H); g = country(21, (.23, 1, .27), DUSK, (.014, .012, .013), (1., .86, .68), fog=.011, H=H, grassn=26000, gh_=.3, soil=((.070, .054, .042), (.036, .030, .026)), keep=lambda x, y: np.abs(x) > 3); house_mats(0); brick('bw', (.15, .062, .042), (.09, .040, .030), wet=1.); metal('tinr', (.10, .095, .09), .75, .55, .4, ribs=('y', .3, .03)); metal('rustt', (.13, .06, .035), .9, .6, .3)
    for x, y, H_ in ((-15, 54, 31), (-5.5, 62, 27), (4.5, 50, 29), (12, 64, 25)): smokestack(g, x, y, H_)
    gable(g, (-9.5, 34, 0), 0, 7.5, 12, 7.2, 4.6, 'bw', 'tinr', .0, 4, (.55, 1.7), 2.4, False); gable(g, (10.5, 39, 0), 0, 6.5, 10, 6.0, 4.0, 'bw', 'tinr', .0, 9, (.5, 1.5), 2.4, False)
    plain('fire', (.5, .2, .05), emit=(1., .33, .06), es=7.); mat('fireg', lambda t: t.n('Emission', Color=(1., .36, .08), Strength=t.mul(t.ss(t.noise(t.pos(), .9, 4., .6), .25, .75, .2, 1.), 7.)).outputs[0]); g.box('fireg', (-9.5, 21.95, 2.4), (2.3, .04, 2.4)); [g.box('iron', (-9.5 + x, 21.86, 2.4), (.05, .05, 2.4)) for x in np.linspace(-2.3, 2.3, 10)]; [g.box('iron', (-9.5, 21.84, z), (2.3, .05, .05)) for z in (1.2, 2.6, 4.0)]; g.box('trim', (-9.5, 21.8, 5.1), (2.9, .2, .28)); [g.box('trim', (-9.5 + s * 2.6, 21.8, 2.4), (.28, .2, 2.5)) for s in (-1, 1)]
    L = bpy.data.lights.new('a', 'AREA'); L.energy = 420; L.color = (1., .36, .09); L.size = 4.2; o = link(bpy.data.objects.new('a', L)); o.location = (-9.5, 21.6, 2.4); o.rotation_euler = (-math.pi / 2 * 1., 0, 0); S['halos'].append(((-9.5, 21.0, 2.4), 2.6, (1., .34, .08), 3.0))
    lattice(g, 'iron', (1.2, 31, 0), 1.7, 1.5, 16, 7, .11); g.lathe('rustt', [(0, 15.9), (1.2, 16.0), (2.6, 16.9), (2.6, 21.2), (2.75, 21.3), (.2, 23.0), (0, 23.0)], (1.2, 31, 0), 36); [g.lathe('iron', [(2.62, z), (2.68, z + .08), (2.62, z + .16)], (1.2, 31, 0), 36) for z in (17.2, 18.6, 20)]; g.rod('rustt', (-1, 31.5, 15), (-7.5, 33, 10.8), .42, None, 14); g.rod('rustt', (3, 32, 14), (8.5, 36, 9.0), .5, None, 14)
    rail(g, 4.6, -4, 60, .06, seed=3); M0 = g.M.copy(); g.at((4.6, 17, .2)); g.box('rustt', (0, 0, 1.35), (1.25, 2.3, .6), taper=1.15); g.box('iron', (0, 0, .68), (1.0, 2.4, .1)); [g.lathe('iron', [(0, -.07), (.36, -.07), (.40, 0), (.36, .07), (0, .07)], (s * .72, y, .36), 20, 'x') for s in (-1, 1) for y in (-1.4, 1.4)]; rocks([(4.6 + x, 17 + y, 2.1 + .35 * (1 - x * x)) for x, y in np.random.RandomState(2).uniform((-1.1, -2), (1.1, 2), (60, 2))], .22, plain('coal', (.014, .013, .013), .45), 5); g.M = M0
    polesline(g, [(-20, 16, 0), (-19, 44, 0)], 8.5, 2, False); g.out(smooth=['bw', 'rustt', 'iron', 'pole']); R = np.random.RandomState(5); rocks([(x, y, h(x, y)) for x, y in zip(R.uniform(-12, 14, 90), R.uniform(5, 24, 90))], .14, S['mats']['bw'], 6); tree((-21, 27, 0), 10, 6); shot((-.6, -2, 1.75), (-.4, 31, 9.3), 52); return dict(exp=1.4)
@scene('13')
def gasholder():  # the gasholder house
    H = puddled(.22, .16, 31, .07); h = hz_(H); g = country(22, (.05, 1, .47), PLUM, (.011, .009, .016), (.95, .92, 1.), fog=.011, H=H, grassn=52000, gh_=.3, soil=((.066, .058, .052), (.036, .032, .032))); house_mats(0); brick('bw', (.17, .068, .048), (.105, .045, .035), wet=1.2); cx, cy, rr, n = 4.5, 40, 15, 16; stone('trim2', (.17, .155, .135), .6)
    for i in range(n):
        a = (i + .5) * 2 * math.pi / n; L = rr * math.tan(math.pi / n); g.M = Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -rr, 0)); ho = [(0, 4.3, .85, 1.5), (0, 9.7, .85, 1.5)]; wall_holes(g, 'bw', -L - .05, L + .05, -1, 13.6, ho, deep=.35); R = np.random.RandomState(i)
        for x, z, w, q in ho: window(g, x, z, w, q, 'glass', 'frame', .26, (2, 4)); g.tube('trim2', [(w * 1.12 * math.cos(t), -.05, z + q + .05 + .5 * math.sin(t)) for t in np.linspace(0, math.pi, 12)], .13, 6); g.box('bw', (0, -.0 + .05, z + q + .2), (w, .06, .22)); g.box('trim2', (0, -.08, z - q - .08), (w + .2, .14, .09))
        for s in (-1,): g.box('bw', (s * L, -.16, 6.3), (.55, .30, 7.3)); g.box('trim2', (s * L, -.2, 13.4), (.68, .42, .16))
        g.box('bw', (0, -.10, 12.5), (L, .12, .25)); g.box('trim2', (0, -.28, 13.8), (L + .1, .42, .20)); [g.box('bw', (x, -.15, 13.25), (.12, .18, .22)) for x in np.linspace(-L + .5, L - .5, 7)]; g.at()
    metal('dome', (.075, .085, .085), .5, .5, .5); g.lathe('dome', [(15.5, 14), (14.6, 15.0), (11, 17.0), (6, 18.5), (2.1, 19.1), (2.1, 20.6), (2.5, 20.7), (.2, 22.3), (0, 23.4)], (cx, cy, 0), 64); [g.tube('dome', [(cx + r * math.cos(a), cy + r * math.sin(a), z + .05) for r, z in ((15.4, 14), (14.6, 15.0), (11, 17.0), (6, 18.5), (2.1, 19.1))], .05, 4) for a in np.linspace(0, 6.28, 33)[:-1]]
    polesline(g, [(-4.9, 6, h(-4.9, 6)), (-8.2, 27, 0), (-12, 48, 0)], 8.8, 5); lantern(g, (-1.3, 9.5, h(-1.3, 9.5) + .02), 60, 1.3, .55); g.out(smooth=['pole', 'dome', 'trim2', 'lmet', 'lglass', 'flame', 'wireb']); car((-4.0, 14.2, h(-4, 14.2)), -.55, (.20, .17, .10), 6, .65); tree((-11, 24, 0), 11, 8); tree((22, 24, 0), 10, 14); shot((-.9, -2, 1.7), (1.2, 30, 7.6), 53); return dict(exp=1.45)
@scene('14')
def monument():  # Monument Square
    reset(23, (-.13, 1, .47), TEAL, (.006, .011, .018), (.88, .96, 1.), fog=.012, fogh=.08, far=.003, ambient=3.2, cloud=.85); house_mats(.8); g = Geo(); S['wl'] = 0
    def cob(t):
        P = t.pos(); x, y, z = t.xyz(P); b = t.n('TexBrick', dict(offset=.5), Vector=t.vec(x, y, 0.), Scale=1., Mortar_Size=.014, Mortar_Smooth=.9, Brick_Width=.23, Row_Height=.125, Color1=(1, 1, 1), Color2=(.55, .55, .55), Mortar=(.16, .15, .13)); a = t.noise(P, .45, 6., .62); n = t.noise(P, 24., 5., .6); wet = t.ss(a, .47, .60); col = t.mix(1., t.scale((.135, .125, .115), t.add(.5, n)), b.outputs[0], 'MULTIPLY'); return {'Base Color': t.mix(t.mul(wet, .5), col, (.015, .015, .015)), 'Roughness': t.m('SUBTRACT', .72, t.mul(wet, .55)), 'Normal': t.bump(t.add(t.mul(b.outputs[1], -1.), t.mul(n, .25)), .75, .018)}
    mat('cob', cob); land(S['mats']['cob'], lambda x, y: .07 * (fbm(x * .15, y * .15, 3, 4) - .5) * 2, -60, 60, -4, 140, 200, 240)
    for s in (-1, 1): g.box('conc', (s * 12.2, 40, .02), (2.6, 60, .12))
    street(g, 15, 14.3, 12, -7, .035, .9); 
    for i in range(8): rowhouse(g, ((i - 3.5) * 6.6, 84, 0), 0, 6.6, 3 + (i * 7) % 2, 60 + i, .05, .9)
    cx, cy = .9, 31; stone('gran', (.22, .215, .20), .6, .6, bev=.03, moss=.25)
    for k, (w, z) in enumerate(((5.0, .2), (4.4, .55), (3.8, .9), (3.2, 1.25))): g.box('gran', (cx, cy, z), (w, w, .2))
    g.box('gran', (cx, cy, 3.0), (1.9, 1.9, 1.7)); g.box('gran', (cx, cy, 4.85), (2.2, 2.2, .18)); stone('shaft', (.23, .22, .205), .6, 0, moss=.1); g.lathe('shaft', [(1.45, 5), (1.45, 5.5), (1.12, 5.9), (1.05, 6.2), (.86, 19.8), (1.05, 20.1), (1.3, 20.7), (1.35, 21)], (cx, cy, 0), 36); g.box('gran', (cx, cy, 21.2), (1.55, 1.55, .25)); g.box('gran', (cx, cy, 21.8), (.7, .7, .4)); metal('bronze', (.06, .10, .085), .1, .5, .5)
    sol = lambda P: np.minimum(vmin(vmin(vmin(vcap(P, (0, 0, 2.1), (0, 0, 1.2), .24, .30), vcap(P, (0, 0, 1.2), (0, 0, .0), .32, .48) + folds(P, 4, .5, .05, 2), .12), vell(P, (0, 0, 2.62), (.17, .19, .22)), .07), vmin(vcap(P, (.24, 0, 2.1), (.52, .0, 2.75), .09, .07), vcap(P, (.52, 0, 2.75), (.60, 0, 3.35), .07, .05), .04), .06), vcap(P, (-.26, 0, 2.05), (-.42, -.25, 1.3), .10, .07)); carve('bronze', sol, (-.8, -.7, -.1), (.9, .7, 3.5), .03, S['mats']['bronze'], (cx, cy, 22.2), math.pi); g.rod('bronze', (cx - .60, cy, 24.9), (cx - .72, cy, 27.2), .03); metal('iron')
    for i in range(20): a = i * 6.2832 / 20; g.lathe('iron', [(.07, .1), (.06, .8), (.09, .86), (0, .98)], (cx + 6.4 * math.cos(a), cy + 6.4 * math.sin(a), 0), 10); b = a + .314; wire(g, 'iron', (cx + 6.4 * math.cos(a), cy + 6.4 * math.sin(a), .78), (cx + 6.4 * math.cos(b), cy + 6.4 * math.sin(b), .78), .22, .018, 10)
    [lamp_post(g, p, 4.0, on) for p, on in (((-8.8, 12, .1), 0), ((9.0, 15, .1), .7), ((-8.8, 32, .1), 0), ((9, 38, .1), 0))]; lantern(g, (cx - 1.4, cy - 4.6, .42), 90, 1.5, 1.2); g.out(smooth=['shaft', 'iron', 'globe', 'globel', 'bronze', 'lmet', 'lglass', 'flame']); car((-5.4, 16.5, 0), .25, (.07, .09, .12), 7, .4); car((5.6, 24, 0), 1.75, (.11, .11, .10), 8, .5); litter(lambda x, y: 0 * x + .01, 1600, -26, 26, -2, 30, L=.09, pw=1.5); R = np.random.RandomState(3); rocks([(x, y, .02) for x, y in zip(R.uniform(-12, 12, 60), R.uniform(3, 30, 60))], .045, S['mats']['brick0'], 4); shot((-1.0, -2, 1.65), (.5, 30, 9.0), 54); return dict(exp=1.4)
@scene('15')
def school():  # the school on the hill
    hill = lambda x, y: 3.2 * np.exp(-((y - 44) / 17.) ** 2 - ((x - 1) / 34.) ** 2)
    H = lambda x, y: hill(x, y) + puddled(.22, .14, 33, .05)(x, y) - .12 * np.exp(-((x - 1.0 * np.sin(y * .07)) / 1.2) ** 2); h = hz_(H); g = country(24, (.10, 1, .40), PLUM, (.010, .009, .015), (.95, .93, 1.), fill=.6, fog=.012, H=H, grassn=95000, gh_=.22, keep=lambda x, y: np.abs(x - np.sin(y * .07)) > 1.25, litn=1800); house_mats(0); stone('ash', (.20, .188, .168), .65, .42, bev=.02, moss=.25); plain('slate', (.032, .034, .040), .6); z = 2.9; cx, cy = 1.2, 44
    g.box('ash', (cx, cy, z + 8), (3.0, 3.0, 9)); M0 = g.M.copy(); g.at((cx, cy - 3.02, z)); g.lathe if 0 else None
    for x in (-.95, .95): g.box('lit2', (x, .0, 11.6), (.42, .03, 2.5)); [g.box('ash', (x + k * .48, -.10, 11.6), (.09, .14, 2.7)) for k in (-1, 1)]; g.box('ash', (x, -.05, 11.6), (.05, .08, 2.5)); [g.box('ash', (x, -.05, 9.9 + k * 1.15), (.42, .08, .05)) for k in range(4)]; g.tube('ash', [(x + .48 * math.cos(t), -.12, 14.1 + .75 * math.sin(t)) for t in np.linspace(0, math.pi, 10)], .11, 6)
    g.box('door', (0, .0, 1.6), (.95, .06, 1.7)); g.tube('ash', [(1.1, -.15, 0), (1.1, -.15, 2.6), (.75, -.15, 3.5), (0, -.15, 4.1), (-.75, -.15, 3.5), (-1.1, -.15, 2.6), (-1.1, -.15, 0)], .17, 8); g.box('glass', (0, -.0, 6.6), (.8, .04, 1.2)); [g.box('ash', (0, -.12, k), (3.15, .16, .14)) for k in (5.0, 8.4, 15.1, 17.1)]; g.at()
    for sx in (-1, 1):
        for sy in (-1, 1): x, y = cx + sx * 3.0, cy + sy * 3.0; g.box('ash', (x, y, z + 8.4), (.55, .55, 9.6)); g.box('ash', (x, y, z + 18.9), (.42, .42, 1.1)); g.box('ash', (x, y, z + 21.4), (.46, .46, 1.5), taper=.04)
    for k in range(-2, 3): g.box('ash', (cx + k * 1.15, cy - 3.0, z + 17.7), (.34, .2, .5)); g.box('ash', (cx - 3, cy + k * 1.15, z + 17.7), (.2, .34, .5)); g.box('ash', (cx + 3, cy + k * 1.15, z + 17.7), (.2, .34, .5))
    for s in (-1, 1):
        x = cx + s * 9.6; M0 = Matrix.Translation((x, cy + 1, z - .3)); R = np.random.RandomState(4 + s); g.M = M0 @ Matrix.Translation((0, -3.2, 0)); ho = [((i - 2.5) * 2.15, 3.6, .55, 1.9) for i in range(6)]; wall_holes(g, 'ash', -6.8, 6.8, -2, 6.8, ho, deep=.4)
        for hx, hz, w, q in ho: window(g, hx, hz, w, q, 'lit' if R.rand() < .28 else 'glass', 'frame', .3, (2, 5)); g.box('ash', (hx, -.06, hz - q - .08), (w + .15, .14, .09)); g.box('ash', (hx, -.05, hz + q + .12), (w + .15, .11, .13))
        for i in range(7): g.box('ash', ((i - 3) * 2.15, -.3, 2.6), (.24, .38, 3.0), taper=.92)
        g.M = M0; g.box('ash', (0, 3, 2.2), (6.8, 5.9, 4.5)); t = math.atan2(4.2, 6.6); [g.box('slate', (0, q * 3.3, 8.75), (7.1, 3.95, .09), rx=-q * t * .95) for q in (-1, 1)]; [g.poly('ash', [(k * 6.8, -3.2, 6.7), (k * 6.8, 3.2, 6.7), (k * 6.8, 0, 10.6)]) for k in (-1, 1)]; [g.box('ash', (dx, .2, 11.1), (.42, .42, 1.1)) for dx in (-4, 4)]; g.at()
    for i, y in enumerate((7, 13.5, 20, 27, 34)):
        for s in (-1, 1): x = s * 2.5 + math.sin(y * .07); lamp_post(g, (x, y, h(x, y)), 3.1, .7 if (i, s) in ((1, -1), (3, 1)) else 0)
    g.out(smooth=['iron', 'globe', 'globel']); [tree((x, y, h(x, y) - .25), q, s) for x, y, q, s in ((-9.5, 22, 12, 3), (11, 25, 12, 19), (-19, 37, 12, 8), (21, 38, 11, 10), (-15, 14, 11, 23))]; shot((-.7, -2, h(-.7, -2) + 1.6), (1.0, 30, 7.4), 52); return dict(exp=1.45)
@scene('16')
def orchard():  # the Drowned Orchard: rows standing in still water, and a ladder that goes up to nothing
    reset(25, (.05, 1, .27), (.078, .068, .066), (.012, .011, .014), (1., .93, .88), fog=.020, fogh=.07, far=.004, ambient=3., cloud=.55); S['wl'] = 0; g = Geo(); water(amp=.010, sc=.8); sheet(S['mats']['water']); T = [tree((0, -900 - 40 * i, 0), 6.2 + (i % 3) * .5, 40 + i, 1.15, low=.34, lev=5, lean=(.12 * (-1) ** i, .06)) for i in range(7)]; R = np.random.RandomState(6); P = {i: [] for i in range(7)}
    for r in range(-6, 6):
        for k in range(20):
            x = (r + .5) * 5.4 + R.normal(0, .25); y = 6.5 + k * 5.0 + R.normal(0, .3) + (1.5 if r in (-1, 0) else 0)
            if R.rand() < .07: continue
            P[R.randint(7)].append(((x, y, -.45), R.rand() * 6.28, R.uniform(.85, 1.15)))
    for i, o in enumerate(T): copies(o, P[i])
    wood('lad', (.16, .125, .088), 'z', bev=0); x, y = .75, 11.5
    for s in (-1, 1): g.rod('lad', (x + s * .25, y, -1), (x + s * .20 + .06, y + .5, 5.6), .032, .026, 8)
    for i in range(17): t = (i + 2.6) / 20.; g.rod('lad', (x - .25 + .05 * t + .06 * t, y + .5 * t, -1 + 6.6 * t), (x + .25 - .05 * t + .06 * t, y + .5 * t, -1 + 6.6 * t + R.normal(0, .01)), .017, None, 7)
    lantern(g, (x - .02, y + .36, 3.62), 42, 1.15, .6, True); wood('crate', (.19, .15, .10), 'x'); M0 = g.M.copy(); g.at((-2.3, 8.2, .02), .5, .12, .05); [g.box('crate', (0, s * .22, .06 + k * .13), (.32, .012, .055)) for s in (-1, 1) for k in range(3)]; [g.box('crate', (s * .31, 0, .06 + k * .13), (.012, .22, .055)) for s in (-1, 1) for k in range(3)]; g.box('crate', (0, 0, -.02), (.32, .22, .012)); g.at()
    plain('apple', (.20, .022, .012), .3); pr = [(r_ * math.sin(a), -r_ * math.cos(a)) for r_ in (.045,) for a in np.linspace(0, math.pi, 8)]
    for ax, ay in zip(R.uniform(-4, 3, 46), 4 + 12 * R.rand(46) ** 1.3): g.lathe('apple', pr, (ax, ay, .005), 10)
    g.out(smooth=['lad', 'lmet', 'lglass', 'flame', 'apple']); n = 2200; yy = 2 + 24 * R.rand(n) ** 1.6; xx = R.normal(0, 1, n) * (1.5 + yy * .35); kp = fbm(xx * .45, yy * .45, 3, 5) > .5; xx, yy = xx[kp], yy[kp]; a = R.rand(len(xx)) * 6.28; leafm('dead', (.11, .060, .022), (.19, .115, .04), .15, .6, True, .5); leaves(np.stack([xx, yy, xx * 0 + .004], 1), np.tile([0, 0, 1.], (len(xx), 1)), np.stack([np.cos(a), np.sin(a), 0 * a], 1), R.uniform(.05, .10, len(xx)), .028, S['mats']['dead'], 3, .05, .05, nu=2, nv=4); far_trees(260, 9, 7, 5); shot((-.35, -1.6, 1.35), (.25, 24, 3.6), 48); return dict(exp=1.35)
@scene('17')
def sink():  # Haymaker's Sink: a farm going down into its own field
    reset(26, (-.06, 1, .21), (.118, .088, .046), (.016, .013, .010), (1., .86, .60), fog=.013, fogh=.09, far=.0028, ambient=3.); S['wl'] = 0; house_mats(0); wood('siding', (.17, .060, .040), 'z', pl=.24, bev=0); metal('tinr', (.14, .135, .125), .65, .5, .5, ribs=('y', .3, .03)); metal('galv', (.20, .20, .19), .35, .45, .6, ribs=('z', .34, .05)); H = lambda x, y: 1.0 * (fbm(x * .07, y * .07, 4, 36) - .5) * 2 + .02 * np.maximum(y - 34, 0) - 1.35 * np.exp(-((x - 3) / 17.) ** 2 - ((y - 21) / 15.) ** 2) + .12 * (fbm(x, y, 3, 5) - .5) - .05; h = hz_(H)
    ground('soil', (.095, .072, .042), (.050, .040, .024), green=.3, wl=0); land(S['mats']['soil'], H, -130, 130, -4, 240); water(amp=.018); sheet(S['mats']['water']); P = scatter(90000, H, -46, 46, -2, 60, 4, 1.7, lambda x, y, z: (z > .0) & (fbm(x * .4, y * .4, 3, 9) > .40)); leafm('hay', (.16, .125, .055), (.24, .18, .085), .3, .7, False, .1); grass(P, .55, S['mats']['hay'], lean=.8, w=.005)
    g = Geo(); g.M = Matrix.Translation((7.5, 30, -1.9)) @ Matrix.Rotation(.20, 4, 'Y') @ Matrix.Rotation(-.10, 4, 'X'); gable(g, (0, 0, 0), .32, 5.6, 8.5, 5.4, 4.8, 'siding', 'tinr', .55, 12, (.5, .95), 2.3, False); g.M = Matrix.Translation((16.5, 37, -1)) @ Matrix.Rotation(.10, 4, 'Y'); g.lathe('galv', [(2.4, -2), (2.4, 14), (2.1, 15.2), (1.2, 16.1), (0, 16.5)], n=40); g.at()
    M0 = Matrix.Translation((-5.2, 23, -.5)) @ Matrix.Rotation(.055, 4, 'Y'); g.M = M0; lattice(g, 'iron', (0, 0, 0), 1.25, .22, 12.5, 10, .05); g.M = M0 @ Matrix.Translation((0, -.45, 12.9)) @ Matrix.Rotation(.35, 4, 'Z')
    for i in range(18):
        if i in (4, 11): continue
        a = i * 6.2832 / 18; c, s_ = math.cos(a), math.sin(a); q = .17; g.quad('galv', (c * .55 - s_ * .10, .05, s_ * .55 + c * .10), (c * .55 + s_ * .10, -.05, s_ * .55 - c * .10), (c * 1.75 + s_ * .26, -.10, s_ * 1.75 - c * .26), (c * 1.75 - s_ * .26, .12, s_ * 1.75 + c * .26))
    [g.tube('iron', [(r * math.cos(a), 0, r * math.sin(a)) for a in np.linspace(0, 6.2832, 40)], .022, 5, False) for r in (.6, 1.45)]; g.lathe('iron', [(0, -.2), (.16, -.2), (.16, .25), (0, .25)], n=12, axis='y'); g.rod('iron', (0, .1, 0), (0, 2.1, 0), .03); g.quad('galv', (0, 1.6, -.1), (0, 2.8, -.5), (0, 2.8, .5), (0, 1.6, .1)); g.at()
    fence(g, lambda x: (8.2 + .35 * math.sin(x * .2), max(h(x, 8.2), -.45) - .1), -24, 26, 2.4, 13, 1.35); cloth('hayb', (.21, .155, .07), 1.5); [g.lathe('hayb', [(0, -.6), (.66, -.6), (.72, -.5), (.72, .5), (.66, .6), (0, .6)], (x, y, z), 30, 'x') for x, y, z in ((12.0, 17, .15), (-11, 27, .35))]; g.out(smooth=['galv', 'iron', 'post', 'fwire', 'hayb']); tree((-15, 30, 0), 10, 14); tree((26, 33, 0), 11, 21); shot((.1, -2, 1.85), (2.0, 30, 5.9), 50); return dict(exp=1.35)
def pylon(g, x, y, z, H=34, w=3.4, rz=0.):
    metal('pyl', (.075, .078, .08), .45, .5, .6); M0 = g.M.copy(); g.at((x, y, z), rz); lattice(g, 'pyl', (0, 0, -.5), w, 1.0, H * .62, 8, .15); lattice(g, 'pyl', (0, 0, H * .62 - .5), 1.0, .35, H * .38, 7, .10); E = []
    for k, (zz, L) in enumerate(((H * .66, 6.6), (H * .79, 5.4), (H * .92, 4.2))):
        for s in (-1, 1):
            [g.rod('pyl', (s * .7, q * .7, zz - .1), (s * L, 0, zz + .5), .07, None, 4) for q in (-1, 1)]; g.rod('pyl', (s * .6, 0, zz + 1.7), (s * L, 0, zz + .5), .06, None, 4); [g.rod('pyl', (s * (.7 + (L - .7) * t), 0, zz + .6 * t), (s * (.7 + (L - .7) * (t + .12)), 0, zz + 1.7 - 1.2 * (t + .12)), .035, None, 4) for t in (.15, .4, .65)]; e = g.M @ Vector((s * L, 0, zz - .9)); E.append(tuple(e)); plain('insul', (.05, .035, .025), .25); g.lathe('insul', [(.02, 0), *[(r, -i * .12 - (.03 if r > .05 else 0)) for i in range(11) for r in (.05, .13, .05)], (.02, -1.4)], (s * L, 0, zz + .5), 10)
    g.M = M0; return E
@scene('18')
def flats():  # the Cinder Flats
    H = puddled(.42, .12, 38, .06); h = hz_(H); cind = ((.050, .042, .036), (.022, .020, .019)); g = country(27, (.155, 1, .17), (.108, .072, .052), (.016, .012, .012), (1., .84, .66), fog=.011, H=H, grassn=16000, gh_=.35, soil=cind, litn=0); E = [pylon(g, x, y, h(x, y), 33, 3.2, -.14) for x, y in ((-6.5, 27), (1.2, 66), (8.6, 104), (16, 142))]; metal('wireb', (.01, .01, .01), .1, .7, 0); E0 = [(e[0] - 7, e[1] - 42, e[2]) for e in E[0]]
    for A, B in zip([E0] + E, E): [wire(g, 'wireb', a, b, 2.4, .028, 26) for a, b in zip(A, B)]
    R = np.random.RandomState(4); metal('scrap', (.06, .05, .045), .9, .7, .3); [g.tube('scrap', [(x, y, h(x, y) - .2), (x + R.normal(0, .5), y + R.normal(0, .4), h(x, y) + R.uniform(.3, 1.2)), (x + R.normal(0, 1), y + R.normal(0, .8), h(x, y) + R.uniform(.1, 1.6))], .03, 6) for x, y in zip(R.uniform(-12, 14, 16), R.uniform(6, 26, 16))]; g.lathe('scrap', [(0, 0), (.29, 0), (.30, .28), (.29, .3), (.30, .58), (.29, .6), (.30, .88), (.28, .88), (.28, .7), (0, .7)], (-3.1, 7.6, h(-3.1, 7.6) - .1), 28); g.out(smooth=['scrap', 'insul', 'wireb']); rocks([(x, y, h(x, y)) for x, y in zip(R.uniform(-16, 18, 420), 2 + 34 * R.rand(420) ** 1.5)], .10, plain('clink', (.030, .026, .024), .8), 8); car((4.9, 15, h(4.9, 15) - .18), 2.85, (.13, .12, .10), 9, .9, (.03, .04)); tree((20, 40, 0), 9, 27); shot((-.7, -2, h(-.7, -2) + 1.55), (.9, 30, 7.2), 52); return dict(exp=1.45)
@scene('19')
def tunnel():  # the cut under the tracks
    reset(28, (.0, 1, .12), (.085, .10, .10), (.03, .036, .04), (.92, 1., 1.), fog=0, far=0, ambient=5., moonlight=.0, fill=0., cloud=.2, disc=0., glow=2.6); house_mats(0); g = Geo(); brick('tb', (.13, .062, .046), (.080, .042, .034), (.15, .14, .125), 1.1, 1.4); stone('ring', (.20, .19, .17), .8, 0, bev=.03, moss=.5); W = 3.6; hs_ = 2.1; Y = 58; R = np.random.RandomState(2)
    ys = np.linspace(-3, Y, 200); an = np.linspace(0, math.pi, 46); pf = [(W, -.5), (W, .8)] + [(W * math.cos(a), hs_ + W * math.sin(a) * .95) for a in an] + [(-W, .8), (-W, -.5)]; V = [(x * (1 + .012 * (vnoise(y * 1.3, z * 2, 3) - .5)), y, z) for y in ys for x, z in pf]; g.grid('tb', V, len(pf), len(ys))
    for y in np.arange(5, Y, 6.5): g.tube('ring', [(x * .985, y, z if z < hs_ else hs_ + (z - hs_) * .985) for x, z in pf], .17, 4, False)
    H = lambda x, y: .07 * (fbm(x * .8, y * .5, 4, 4) - .48) * 2 - .05 * (np.abs(np.abs(x) - 2.6) < .5); ground('ball', (.085, .078, .068), (.045, .042, .037), stones=1., wl=-.03); land(S['mats']['ball'], H, -10, 10, -3, Y, 260, 320); water('pud', amp=.006); rawmesh('pud', [(-W, -4, -.045), (W, -4, -.045), (W, Y, -.045), (-W, Y, -.045)], [(0, 1, 2, 3)], S['mats']['pud'], False); rail(g, .45, -3, 90, .06, .72, True, 3)
    rocks([(x, y, .0) for x, y in zip(R.uniform(-3.2, 3.2, 1500), -1 + 26 * R.rand(1500) ** 1.5)], .045, S['mats']['ball'], 4); metal('pipe', (.07, .065, .06), .7, .5, .5); [g.rod('pipe', (-W * .93, -3, z), (-W * .93, Y, z + .0), r, None, 12) for z, r in ((3.2, .07), (2.85, .045))]; [g.box('iron', (-W * .95, y, 3.0), (.10, .03, .32)) for y in np.arange(1, Y, 3.2)]; wire(g, 'pipe', (2.2, -3, 4.9), (2.0, 20, 4.85), .35, .018, 20); wire(g, 'pipe', (2.0, 20, 4.85), (2.1, 42, 4.9), .4, .018, 20)
    wood('crate', (.17, .13, .09), 'x'); g.box('crate', (-2.35, 8.6, .32), (.42, .32, .32), rz=.2); [g.box('crate', (-2.35, 8.6 - .33, .1 + k * .2), (.44, .012, .08), rz=.2) for k in range(3)]; lantern(g, (-2.35, 8.6, .64), 230, 1.25, .35); cloth('bed', (.10, .085, .06)); g.tube('bed', [(-2.9, 10.2 + t, .14 + .02 * math.sin(t * 7)) for t in np.linspace(0, 1.9, 14)], .20, 12); g.lathe('pipe', [(0, 0), (.06, 0), (.06, .15), (0, .15)], (-1.8, 8.3, .03), 14); g.out(smooth=['tb', 'pipe', 'lmet', 'lglass', 'flame', 'bed', 'iron'])
    p = Plants(3); [p.vine([(x + .1 * math.sin(t * 5), .6 + y + .05 * t, 5.35 - .18 * abs(x) - t * L) for t in np.linspace(0, 1, 10)], .11, .05) for x, y, L in zip(R.uniform(-2.6, 2.6, 0), R.rand(13), R.uniform(.4, 1.5, 13))]; p.fern((3.05, 5.2, .0), .5, 13); p.fern((-3.1, 5.6, 0), .42, 12); p.fern((3.1, 11, 0), .5, 9); p.out()
    sun = bpy.data.lights.new('m', 'AREA'); sun.energy = 16000; sun.size = 7; sun.color = (.82, .95, 1.); o = link(bpy.data.objects.new('m', sun)); o.location = (0, Y + 8, 6.5); o.rotation_euler = Vector((0, 1, .28)).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False; fl = bpy.data.lights.new('b', 'AREA'); fl.energy = 90; fl.size = 5; fl.color = (.8, .92, 1.); o = link(bpy.data.objects.new('b', fl)); o.location = (0, -4.5, 3.4); o.rotation_euler = Vector((0, -1, .1)).to_track_quat('Z', 'Y').to_euler(); far_trees(140, 7, 5, 4); air((0, 28, 3), (W * 1.0, 31, 3.2), .016, .6, (.9, .97, 1.)); shot((-.55, -1.6, 1.6), (.02, 20, 2.15), 58); return dict(exp=1.4, spp=2)
@scene('20')
def brunswick():  # the road to Brunswick
    cx = lambda y: 1.2 - .0042 * (y + 3) ** 2 * .9; rd = lambda x, y: np.abs(x - cx(y)); H = lambda x, y: np.where(rd(x, y) < 3.1, .55 - .01 * rd(x, y) ** 2, .46 - np.clip(rd(x, y) - 3.1, 0, 3.2) * .30 + .5 * (fbm(x * .1, y * .1, 4, 41) - .44) * np.clip(rd(x, y) - 3, 0, 4)); h = hz_(H)
    g = country(29, (-.02, 1, .36), GRN, (.007, .011, .010), (.90, 1., .88), fog=.017, H=H, grassn=90000, gh_=.5, keep=lambda x, y: rd(x, y) > 3.1, litn=0, fogh=.12, far=.003); house_mats(0); ground('tar', (.050, .050, .049), (.030, .030, .031), stones=.35, asphalt=True, wl=-9, rough=.72)
    ys = np.linspace(-4, 130, 400); xs = np.linspace(-3.0, 3.0, 40); V = np.array([(cx(y) + x, y, .565 - .01 * x * x + .012 * (fbm(x * 1.5, y * .8, 3, 6) - .5)) for y in ys for x in xs]); i, j = np.meshgrid(np.arange(39), np.arange(399)); a = (j * 40 + i).ravel(); rawmesh('road', V, np.stack([a, a + 1, a + 41, a + 40], 1), S['mats']['tar'])
    mat('line', lambda t: t.n('MixShader', _0=t.ss(t.noise(t.pos(), 9., 7., .7), .42, .58, .15, .85), _1=t.n('BsdfPrincipled', Base_Color=(.05, .05, .05), Roughness=.7).outputs[0], _2=t.n('BsdfPrincipled', Base_Color=(.34, .25, .07), Roughness=.75).outputs[0]).outputs[0]); [g.poly('line', [(cx(y + d) + s * .11 + e, y + d, .572) for d, e in ((0, -.05), (0, .05), (1, .05), (1, -.05))]) for y in np.arange(-3, 90, 1) for s in (-1, 1)]
    polesline(g, [(cx(y) + 5.0 + .2 * math.sin(y), y, h(cx(y) + 5, y)) for y in (9, 27, 45, 63, 81, 99)], 8.6, 6); metal('signm', (.34, .22, .03), .35, .45, .2); metal('iron'); x, y = cx(12.5) + 3.95, 12.5; z = h(x, y); g.rod('iron', (x, y, z - .3), (x + .09, y, z + 2.7), .035, None, 8); g.M = Matrix.Translation((x + .07, y - .05, z + 2.35)) @ Matrix.Rotation(.05, 4, 'Y'); g.poly('signm', [(0, 0, -.52), (.52, 0, 0), (0, 0, .52), (-.52, 0, 0)]); g.tube('wireb', [(.1, -.01, -.25), (.1, -.01, 0), (-.05, -.01, .12), (-.1, -.01, .28)], .030, 4); g.at()
    hx, hy = -11.5, 33; gable(g, (hx, hy, .3), -.35, 3.6, 5.2, 4.9, 3.2, 'clap', 'roofm', .22, 31, (.42, .8), 2.3); wood('clap', (.24, .235, .21), 'x', pl=0, bev=0); g.box('brick0', (hx + .5, hy + 2, 8.6), (.4, .4, 1.5)); g.box('roofm', (hx + 1.9, hy - 6.1, 2.9), (3.7, 1.3, .08), rz=-.35); [g.rod('frame', (hx + a, hy + b, .2), (hx + a, hy + b, 2.9), .07) for a, b in ((-1.2, -6.5), (1.3, -7.3), (3.9, -8.1))]
    g.out(smooth=['pole', 'iron', 'insul', 'wireb']); car((cx(21) - 1.7, 21, .56), 1.68, (.13, .15, .13), 10, .4); tree((-7.2, 15, 0), 11, 3); tree((-15, 25, 0), 12, 17); tree((9, 38, 0), 10, 9); tree((cx(60) - 9, 60, 0), 11, 5); shot((.1, -2, 2.15), (-.3, 26, 3.9), 50); return dict(exp=1.45)
@scene('21')
def collar():  # under the Collar City Bridge
    H = puddled(.20, .17, 44, .035); h = hz_(H); g = country(30, (.03, 1, .09), (.072, .092, .095), (.010, .014, .018), (.9, 1., 1.), fog=.020, fogh=.07, far=.006, H=H, grassn=14000, gh_=.28, soil=((.080, .070, .058), (.042, .038, .034)), litn=700, ambient=3.2, disc=.0); stone('pierc', (.20, .195, .18), .85, 0, bev=.04, moss=.3); metal('gird', (.055, .075, .068), .5, .55, .4); R = np.random.RandomState(4)
    for i in range(9):
        y = 11 + i * 15; [g.lathe('pierc', [(1.05, -.5), (1.05, 8.4)], (x, y, 0), 40) for x in (-5.2, 5.2)]; g.box('pierc', (0, y, 9.1), (7.6, 1.15, .75)); [g.box('pierc', (s * 7.9, y, 9.25), (.5, 1.1, .55)) for s in (-1, 1)]
    for x in np.linspace(-6.4, 6.4, 6): g.box('gird', (x, 62, 10.75), (.03, 74, .85)); g.box('gird', (x, 62, 9.92), (.28, 74, .035)); g.box('gird', (x, 62, 11.58), (.28, 74, .03)); [g.box('gird', (x, y, 10.75), (.18, .012, .82)) for y in np.arange(-10, 110, 2.5)]
    [g.rod('gird', (x, y, 10.1 if k else 11.4), (x + 2.56, y, 11.4 if k else 10.1), .05, None, 4) for y in np.arange(-6, 110, 7.5) for x in np.linspace(-6.4, 3.84, 5) for k in (0, 1)]; g.box('pierc', (0, 62, 11.85), (9.4, 74, .22)); [g.box('pierc', (s * 9.3, 62, 12.5), (.2, 74, .55)) for s in (-1, 1)]; metal('dp', (.08, .08, .075), .7); [g.rod('dp', (-4.05, 11 + i * 15, .3), (-4.05, 11 + i * 15, 9), .09, None, 10) for i in range(4)]
    cloth('tarp', (.075, .095, .085), 1., .7); n = 26; T = np.array([(u * 1.9, (v - .5) * 3.0, 1.95 * (1 - abs(u) ** 1.12) + .07 * math.sin(v * 9 + u * 3) * (1 - abs(u)) + .05 * math.sin(u * 14) * abs(u)) for v in np.linspace(0, 1, n) for u in np.linspace(-1, 1, n)]); g.M = Matrix.Translation((4.6, 15.5, .03)) @ Matrix.Rotation(-.75, 4, 'Z'); g.grid('tarp', T, n, n); wood('crate', (.17, .13, .09), 'x'); [g.rod('crate', (0, y, 0), (0, y, 2.05), .035) for y in (-1.5, 1.5)]; cloth('bed', (.16, .10, .07)); g.tube('bed', [(-.35, t, .16) for t in np.linspace(-1.1, 1.0, 9)], .24, 12); g.at()
    metal('drum', (.12, .055, .035), .9, .6, .4); g.lathe('drum', [(0, .02), (.29, .02), (.305, .3), (.29, .32), (.305, .6), (.29, .62), (.295, .9), (.275, .9), (.27, .55), (0, .55)], (2.1, 11.0, .05), 32); mat('coals', lambda t: t.n('Emission', Color=(1., .30, .05), Strength=t.mul(t.ss(t.noise(t.pos(), 14., 4., .6), .4, .7), 22.)).outputs[0]); g.lathe('coals', [(.27, .78), (.15, .84), (0, .86)], (2.1, 11., .05), 20); fire = np.random.RandomState(3); mat('fl', lambda t: t.n('MixShader', _0=t.mul(t.ss(t.noise(t.vm('MULTIPLY', t.pos(), (1., 1., .5)), 9., 4., .6), .40, .6), .8), _1=t.n('BsdfTransparent').outputs[0], _2=t.n('Emission', Color=(1., .42, .09), Strength=9.).outputs[0]).outputs[0], False)
    for k in range(9): a = k * 2.4; r = .04 + .12 * fire.rand(); q = .22 + .4 * fire.rand() * (1 - r * 3); g.lathe('fl', [(0, 0), (.055, .05), (.07, .13), (.045, .13 + q * .5), (.012, .13 + q * .9), (0, .13 + q)], (2.1 + r * math.cos(a), 11 + r * math.sin(a), .84), 12)
    point((2.1, 10.9, 1.35), 260, (1., .42, .12), .18, .8); [g.box('crate', (x, y, .22), (.24, .2, .2), rz=r) for x, y, r in ((.9, 11.6, .4), (1.2, 9.7, -.3), (3.0, 12.0, .9))]; g.out(smooth=['pierc', 'drum', 'fl', 'tarp', 'bed', 'dp', 'coals']); rocks([(x, y, h(x, y)) for x, y in zip(R.uniform(-14, 14, 200), 3 + 34 * R.rand(200) ** 1.4)], .10, S['mats']['pierc'], 5); car((-2.3, 17.5, h(-2.3, 17.5)), .35, (.16, .15, .13), 11, .7); car((-1.5, 33, 0), 1.9, (.09, .11, .13), 12, .5); shot((-.7, -2.2, 1.6), (.35, 26, 5.1), 56); return dict(exp=1.4)
@scene('22')
def nave():  # the nave, with the moon coming through the clerestory
    reset(31, (-.80, .62, 1.02), (.050, .060, .078), (.010, .014, .022), (.82, .92, 1.), fog=0, far=0, ambient=3., moonlight=13., fill=0.); house_mats(0); g = Geo(); stone('st', (.25, .24, .22), .45, .62, bev=.02, moss=.05, rough=.8); stone('pl', (.27, .255, .23), .4, 0, bev=0, moss=.0); stone('fl', (.15, .145, .135), .3, .85, bev=0, moss=.1, rough=.55); wood('pew', (.15, .080, .042), 'x', bev=.01); wood('pewz', (.13, .068, .036), 'z', bev=.01); W = 4.6; A = 9.0; B = 4.8; N = 9; Y = N * B; R = np.random.RandomState(3)
    g.box('fl', (0, Y / 2 - 2, -.1), (A, Y / 2 + 6, .1))
    for s in (-1, 1):
        for i in range(N + 1):
            y = i * B; g.lathe('st', [(.78, 0), (.78, .25), (.66, .35), (.66, .5), (.52, .62), (.47, .75), (.44, 5.3), (.50, 5.4), (.50, 5.5), (.62, 5.8), (.78, 6.15), (.80, 6.4)], (s * W, y, 0), 28); g.box('st', (s * W, y, 6.55), (.84, .84, .16)); [g.lathe('st', [(.13, 0), (.12, 12.1)], (s * (W - .52), y + d, 0), 12) for d in (0,)]
        prof = [(W - .46, None)]; n = 18
        for i in range(-1, N + 1):  # the pointed arcade, and the wall above it
            yc = (i + .5) * B; r = B / 2 - .42; top = []
            for k in range(n + 1): u = -1 + 2 * k / n; top.append((yc + u * r, 6.7 + 3.0 * (1 - abs(u) ** 1.75) ** .62))
            L = [(yc - B / 2, 6.7)] + top + [(yc + B / 2, 6.7)]
            for off in (-.42, .42):
                x = s * (W + off); [g.quad('st', (x, a[0], a[1]), (x, b[0], b[1]), (x, b[0], 10.6), (x, a[0], 10.6)) for a, b in zip(L, L[1:])]
            [g.quad('st', (s * (W - .42), a[0], a[1]), (s * (W + .42), a[0], a[1]), (s * (W + .42), b[0], b[1]), (s * (W - .42), b[0], b[1])) for a, b in zip(L, L[1:])]; g.tube('st', [(s * (W - .46), a, b) for a, b in top], .09, 6)
            M0 = Matrix.Translation((s * W, yc, 0)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Z'); g.M = M0 @ Matrix.Translation((0, -.3, 0)); wall_holes(g, 'st', -B / 2, B / 2, 10.6, 14.6, [(0, 12.5, .8, 1.35)], deep=.6); g.box('st', (0, .3, 12.5), (.06, .06, 1.35)); [g.box('st', (0, .3, 11.2 + k * .68), (.8, .025, .025)) for k in range(5)]
            g.M = Matrix.Translation((s * A, yc, 0)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Z'); wall_holes(g, 'pl', -B / 2, B / 2, 0, 8.6, [(0, 4.3, .72, 2.1)], deep=.5); g.box('st', (0, .25, 4.3), (.05, .06, 2.1)); [g.box('st', (0, .25, 2.4 + k * .76), (.72, .025, .025)) for k in range(6)]; g.at()
        g.quad('pl', (s * W, -6, 10.5), (s * A, -6, 8.6), (s * A, Y + 2, 8.6), (s * W, Y + 2, 10.5))
    P = lambda u: (-W * math.cos(u), 14.6 + 3.6 * math.sin(u) ** .9 if 0 < u < math.pi else 14.6); us = np.linspace(0, math.pi, 30)
    hole = lambda y, u: fbm(np.array(y * .22), np.array(u * 1.7), 3, 7) > .60; ys = np.arange(-6, Y + 2, .6)
    for y in ys:
        for a, b in zip(us, us[1:]):
            if not hole(y, a): p, q = P(a), P(b); g.quad('pl', (p[0], y, p[1]), (q[0], y, q[1]), (q[0], y + .6, q[1]), (p[0], y + .6, p[1]))
    for i in range(-1, N + 1):
        y = i * B; g.tube('st', [(P(u)[0] * .97, y, P(u)[1] - .05) for u in us], .17, 8)
        for d in (1, -1): g.tube('st', [(P(u)[0] * .97, y + B * (u / math.pi if d > 0 else 1 - u / math.pi), P(u)[1] - .04) for u in us], .10, 6)
    g.M = Matrix.Translation((0, Y, 0)); wall_holes(g, 'st', -W - .5, W + .5, 0, 18.5, [(x, 7.6, .62, 3.4 + (x == 0) * .9) for x in (-1.9, 0, 1.9)], deep=.6); cols = [(.10, .22, .50), (.45, .12, .08), (.42, .30, .10), (.10, .30, .24)]
    for k, c in enumerate(cols): mat(f'sg{k}', lambda t, c=c: t.n('Emission', Color=c, Strength=t.mul(t.ss(t.noise(t.pos(), 2.2, 5., .6), .25, .7, .25, 1.), 1.5)).outputs[0])
    for x in (-1.9, 0, 1.9):
        h = 3.4 + (x == 0) * .9
        for i in range(4):
            for j in range(int(h * 2 / .42)): g.quad(f'sg{R.randint(4) if R.rand() < .8 else 0}', *[(x - .62 + .31 * (i + a), .3, 7.6 - h + .42 * (j + b)) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))])
        [g.box('iron', (x - .62 + .31 * i, .28, 7.6), (.012, .012, h)) for i in range(5)]; [g.box('iron', (x, .28, 7.6 - h + .42 * j), (.62, .012, .010)) for j in range(int(h * 2 / .42) + 1)]
    g.at(); g.box('st', (0, Y - 3.6, .18), (4, 2.6, .2)); g.box('st', (0, Y - 3.3, .9), (1.5, .55, .55)); g.box('pl', (0, Y - 3.3, 1.5), (1.65, .65, .06)); metal('brass', (.30, .20, .08), .35, .32, .9); g.box('brass', (0, Y - 3.2, 2.45), (.035, .035, .85)); g.box('brass', (0, Y - 3.2, 2.75), (.36, .03, .035)); plain('wax', (.5, .46, .36), .5); plain('flamec', (1, .6, .2), emit=(1., .5, .15), es=14)
    for i in range(18):
        for s in (-1, 1):
            if R.rand() < .1: continue
            y = 5.2 + i * 1.5; x = s * 2.45; rz = R.normal(0, .03) + (R.normal(0, .35) if R.rand() < .12 else 0); g.M = Matrix.Translation((x + R.normal(0, .04), y, 0)) @ Matrix.Rotation(rz, 4, 'Z'); g.box('pew', (0, 0, .46), (1.45, .21, .025)); g.box('pew', (0, .23, .74), (1.45, .022, .28), rx=-.12); g.box('pew', (0, .27, 1.03), (1.47, .045, .025)); g.box('pew', (0, .16, .22), (1.4, .015, .2)); [g.box('pewz', (k * 1.47, .03, .5), (.035, .29, .5)) for k in (-1, 1)]; [g.lathe('pewz', [(.045, 0), (.05, .05), (.03, .09), (0, .11)], (k * 1.47, -.2, 1.0), 12) for k in (-1, 1)]; g.at()
    for i in range(34):
        x, y = (R.normal(-.95, .22), R.normal(6.3, .55)) if i < 15 else ((R.normal(0, 1.1), Y - 6.4 + R.normal(0, .4))); z0 = 0; h = R.uniform(.05, .24); g.lathe('wax', [(.05, 0), (.032, .02), (.030, h), (.018, h - .005), (0, h - .01)], (x, y, z0), 14)
        if R.rand() < .75: g.lathe('flamec', [(0, h + .005), (.008, h + .018), (.006, h + .035), (0, h + .055)], (x, y, z0), 8); point((x, y - .01, h + .04), 2.6 if i < 15 else 9, r=.01)
    lantern(g, (.55, 7.6, .0), 75, 1.3, .2); rocks([(x, y, .02) for x, y in zip(R.uniform(-4, 4, 130), R.uniform(2, 34, 130))], .06, S['mats']['pl'], 3); g.out(smooth=['st', 'lmet', 'lglass', 'flame', 'wax', 'flamec', 'iron'])
    for q in range(3): L = bpy.data.lights.new('r', 'AREA'); L.energy = 260; L.size = 3; L.color = (.6, .75, 1.); o = link(bpy.data.objects.new('r', L)); o.location = (0, Y - 1, 8); o.rotation_euler = Vector((0, 1, .25)).to_track_quat('Z', 'Y').to_euler(); break
    L = bpy.data.lights.new('r', 'AREA'); L.energy = 420; L.size = 7; L.color = (.75, .85, 1.); o = link(bpy.data.objects.new('r', L)); o.location = (0, -4.5, 9); o.rotation_euler = Vector((0, -1, .35)).to_track_quat('Z', 'Y').to_euler()
    air((0, Y / 2 - 2, 8.7), (A - .05, Y / 2 + 3, 8.6), .012, .5, (.88, .94, 1.)); shot((-.35, -1.9, 1.75), (.08, 22, 5.9), 60); return dict(exp=1.5, spp=2)
@scene('23')
def diner():  # the diner on Hoosick
    reset(32, (.02, 1, .36), (.052, .064, .082), (.008, .012, .020), (.90, .95, 1.), fog=.010, fogh=.10, far=.0022, ambient=2.8, cloud=.8); house_mats(0); S['wl'] = 0; H = lambda x, y: .07 * (fbm(x * .22, y * .22, 4, 51) - .44) * 2 + np.where(y > 40, (y - 40) * .01, 0); ground('tar', (.048, .047, .046), (.026, .026, .028), stones=.35, asphalt=True, wl=.0, rough=.7); land(S['mats']['tar'], H, -90, 90, -4, 200); water('pud', amp=.005); sheet(S['mats']['pud'], 0.)
    metal('steel', (.42, .42, .41), .22, .24, .95, ribs=('z', .085, .012)); metal('steelp', (.40, .40, .39), .2, .25, .95); paint('red', (.30, .035, .025), .3, .35); plain('black', (.02, .02, .02), .5); plain('tile', (.35, .33, .28), .4); paint('seat', (.28, .035, .025), .05, .4); plain('cream', (.36, .31, .22), .7); g = Geo(); M1 = Matrix.Translation((1.0, 20.5, 0)) @ Matrix.Rotation(-.16, 4, 'Z'); g.M = M1; L = 8.2; D = 2.5
    g.box('steel', (0, -D, .58), (L, .07, .55)); g.box('red', (0, -D - .03, 1.17), (L + .05, .07, .10)); g.box('steelp', (0, -D - .03, 1.31), (L + .05, .08, .03)); g.box('steel', (0, -D, 2.95), (L, .07, .28)); g.box('red', (0, -D - .03, 2.72), (L + .05, .07, .05)); g.box('steelp', (0, 0, 3.32), (L + .35, D + .4, .09)); g.box('red', (0, -D - .42, 3.32), (L + .36, .02, .05))
    for s in (-1, 1): g.box('steel', (s * L, 0, 1.6), (.07, D, 1.6)); g.lathe('steelp', [(.16, 0), (.16, 3.2)], (s * L, -D + .02, 0), 20)
    g.box('cream', (0, D, 1.6), (L, .06, 1.6)); g.box('tile', (0, 0, .06), (L, D, .05)); g.box('cream', (0, 0, 3.15), (L, D, .03)); n = 9; mat('dglass', lambda t: t.n('MixShader', _0=t.add(.10, t.mul(t.ss(t.noise(t.pos(), 1.8, 7., .66), .46, .66), .35)), _1=t.n('BsdfTransparent', Color=(.95, .95, .92)).outputs[0], _2=t.n('BsdfPrincipled', Base_Color=(.16, .14, .10), Roughness=.25).outputs[0]).outputs[0], False)
    for i in range(n):
        x = (i + .5 - n / 2) * 2 * L / n
        if i == 4: g.box('steelp', (x, -D - .05, 1.35), (.56, .05, 1.35)); g.quad('dglass', (x - .4, -D - .11, 1.1), (x + .4, -D - .11, 1.1), (x + .4, -D - .11, 2.4), (x - .4, -D - .11, 2.4)); [g.box('steelp', (x + .1, -D - .55 - k * .3, .36 - k * .13), (.8, .3, .07)) for k in range(3)]; continue
        g.quad('dglass', (x - .82, -D, 1.34), (x + .82, -D, 1.34), (x + .82, -D, 2.68), (x - .82, -D, 2.68)); g.box('seat', (x - .55, -1.55, .85), (.10, .6, .5)); g.box('seat', (x + .55, -1.55, .85), (.10, .6, .5)); g.box('tile', (x, -1.55, .86), (.36, .55, .02)); g.rod('steelp', (x, -1.55, 0), (x, -1.55, .84), .04)
    for i in range(n + 1): g.box('steelp', ((i - n / 2) * 2 * L / n, -D - .02, 2.0), (.07, .06, .74))
    g.box('steel', (0, .9, .55), (L - 1, .3, .55)); g.box('tile', (0, .85, 1.12), (L - .9, .42, .03)); [(g.rod('steelp', (x, .1, 0), (x, .1, .72), .035), g.lathe('seat', [(0, .72), (.19, .72), (.2, .80), (0, .82)], (x, .1, 0), 20)) for x in np.linspace(-6.4, 6.4, 12)]; g.box('steelp', (-2, 2.2, 1.5), (2.5, .2, .4)); g.box('black', (2.5, 2.4, 2.3), (2.2, .03, .42)); plain('tube', (1, .9, .7), emit=(1., .70, .36), es=9); [g.box('tube', (x, -.4, 3.08), (.75, .05, .025)) for x in (-6.5, -3.2, .2, 3.4, 6.6)]
    for x in (-6.5, -3.2, .2, 3.4, 6.6): p = M1 @ Vector((x, -.4, 2.95)); point(p, 130, (1., .66, .33), .25)
    S['halos'].append((tuple(M1 @ Vector((0, -2.9, 2.0))), 3.4, (1., .60, .28), 3.2)); g.M = M1 @ Matrix.Translation((-4.6, -.8, 3.4)); [g.rod('steelp', (x, 0, 0), (x, 0, 3.0), .07) for x in (-1.5, 1.5)]; g.box('red', (0, 0, 3.0), (2.5, .2, .85)); g.box('steelp', (0, 0, 3.0), (2.58, .16, .93)); plain('neon', (1, .5, .4), emit=(1., .36, .17), es=16); plain('dead_', (.10, .08, .07), .3)
    gl = {'D': [[(0, 0), (0, 1), (.35, 1), (.6, .72), (.6, .28), (.35, 0), (0, 0)]], 'I': [[(.3, 0), (.3, 1)]], 'N': [[(0, 0), (0, 1), (.6, 0), (.6, 1)]], 'E': [[(.6, 0), (0, 0), (0, 1), (.6, 1)], [(0, .5), (.48, .5)]], 'R': [[(0, 0), (0, 1), (.42, 1), (.6, .78), (.42, .52), (0, .52)], [(.3, .52), (.6, 0)]]}
    for i, c in enumerate('DINER'): [g.tube('dead_' if i == 2 else 'neon', [(-2.05 + i * .88 + u * .92, -.25, 2.55 + w * .92) for u, w in p], .035, 8) for p in gl[c]]
    p = g.M @ Vector((0, -.8, 3.0)); point(p, 60, (1., .34, .15), .6, 1.2, 2.3); g.at(); polesline(g, [(-9.5, 9, .02), (-8.8, 27, .05), (-8.1, 45, .1)], 8.8, 4); metal('iron'); g.rod('iron', (11.5, 17, 0), (11.5, 17, 7.3), .09, .06, 10); g.tube('iron', [(11.5, 17, 7.2), (11.2, 17, 7.6), (9.6, 16.8, 7.75)], .05, 8); g.box('iron', (9.4, 16.8, 7.7), (.35, .14, .06)); R = np.random.RandomState(3); g.out(smooth=['steelp', 'neon', 'dead_', 'pole', 'iron', 'insul', 'seat'])
    car((-4.1, 12.6, .0), .35, (.10, .15, .17), 13, .35); car((6.3, 13.6, .0), 2.55, (.20, .17, .12), 14, .5, kind='wagon'); litter(H, 500, -14, 14, -1, 20, L=.08, pw=1.5); [tree((x, y, 0), q, s) for x, y, q, s in ((-17, 33, 10, 5), (17, 34, 11, 11), (4, 42, 12, 7))]; P = scatter(9000, lambda x, y: H(x, y), -40, 40, 24, 44, 3, 1.); grass(P, .5); far_trees(260, 14, 10, 8); shot((-.9, -2.2, 1.55), (.8, 20, 3.35), 48); return dict(exp=1.25)
@scene('24')
def marina():  # the marina
    reset(33, (.10, 1, .24), (.098, .074, .060), (.012, .012, .016), (1., .88, .74), fog=.012, fogh=.08, far=.002, ambient=3., cloud=.85); S['wl'] = 0; house_mats(0); g = Geo(); water(amp=.014, sc=.9); sheet(S['mats']['water']); dock(g, -1.05, 1.05, -3, 44, .55, seed=3); R = np.random.RandomState(5); metal('cleat', (.10, .10, .10), .5)
    for i, y in enumerate(np.arange(1.2, 44, 4.1)):
        for s in (-1, 1): pile(g, s * 1.16, y, 1.35 + R.uniform(-.1, .25), .125)
        for s in (-1, 1): g.rod('cleat', (s * .93, y + 1.9, .62), (s * .93, y + 2.15, .62), .016); [g.rod('cleat', (s * .93, y + k, .57), (s * .93, y + k, .62), .014) for k in (1.97, 2.08)]
    cloth('rope', (.18, .15, .10), 2.); boats = [((-4.3, 5.4, 0), 1.45, 0, (.30, .29, .26), .03, .0, 9.5), ((4.2, 10.5, -.02), 1.75, 1, (.055, .09, .15), -.05, .0, 10.5), ((-4.6, 16.5, -.25), 1.25, 2, (.28, .26, .22), .30, .05, 9), ((4.5, 21.5, 0), 1.5, 3, (.27, .26, .24), .04, 0, 10), ((-4.4, 28, 0), 1.7, 4, (.10, .15, .13), -.06, 0, 9), ((4.6, 33, -.6), 1.4, 5, (.24, .23, .2), -.5, .1, 10)]
    for l, rz, s, c, ro, pi_, m in boats: sailboat(l, rz, s, 7.5, c, ro, pi_, m)
    for a, b in (((-1.16, 5.3, 1.1), (-3.3, 4.4, .75)), ((1.16, 9.4, 1.1), (3.2, 9.9, .8)), ((1.16, 13.5, 1.1), (3.6, 13.4, .8))): wire(g, 'rope', a, b, .25, .016, 14)
    [g.tube('rope', [(x + (.17 + .01 * k) * math.cos(a), y + (.17 + .01 * k) * math.sin(a), .59 + .03 * k) for a in np.linspace(0, 6.28, 22)], .016, 6, False) for x, y in ((-.72, 4.6), (.7, 11)) for k in range(4)]; lantern(g, (.72, 5.3, .575), 42, 1.25, .35); gable(g, (-.2, 51, .6), 0, 3.6, 4, 3.1, 2.3, 'clapb', 'roofm', .75, 5, (.45, .7), 2.0); wood('clapb', (.16, .15, .135), 'x', bev=0); dock(g, -6, 6, 44, 47, .55); [pile(g, x, 44.2, 1.3, .14) for x in np.arange(-6, 6.1, 2.4)]; g.out(smooth=['pile', 'rope', 'lmet', 'lglass', 'flame', 'cleat']); far_trees(300, 17, 18, 7); shot((-.15, -1.6, 2.1), (.15, 26, 3.1), 50); return dict(exp=1.35)
@scene('25')
def swings():  # Prospect Park, the swings
    H = puddled(.15, .18, 55, .03); h = hz_(H); g = country(34, (.04, 1, .44), TEAL, (.006, .011, .017), (.88, .96, 1.), fog=.020, H=H, grassn=100000, gh_=.16, litn=3600, keep=lambda x, y: ((x + 1.3) / 3.6) ** 2 + ((y - 9.6) / 1.9) ** 2 > 1, fogh=.11, far=.004, moonlight=.8); metal('frm', (.10, .15, .17), .5, .45, .4); metal('chain', (.13, .13, .13), .5, .4, .8); plain('rub', (.022, .020, .019), .7); metal('slide', (.26, .26, .25), .35, .3, .9); paint('rd', (.26, .045, .03), .5, .5); x0, y0 = -1.4, 9.6; z = h(x0, y0)
    for s in (-1, 1): [g.rod('frm', (x0 + s * 2.9, y0 + q * 1.15, z - .2), (x0 + s * 2.55, y0, z + 2.75), .045, None, 12) for q in (-1, 1)]; g.rod('frm', (x0 + s * 2.78, y0 - .72, z + .95), (x0 + s * 2.78, y0 + .72, z + .95), .03, None, 10)
    g.rod('frm', (x0 - 2.6, y0, z + 2.75), (x0 + 2.6, y0, z + 2.75), .05, None, 14)
    def swing(x, a, tw=0, one=False):
        p = []
        for s in (-1, 1):
            t = np.array((x + s * .24, y0, z + 2.7)); b = np.array((x + s * .23, y0 - math.sin(a) * 2.2, z + 2.7 - math.cos(a) * 2.2 + (.0 if not (one and s > 0) else -.1)))
            if one and s > 0: b = np.array((x + .30, y0 + .02, z + .12)); t = t
            n = 62; d = (b - t) / np.linalg.norm(b - t)
            for i in range(n): c = t + (b - t) * (i + .5) / n; l = .024; u = np.array((1, 0, 0)) if i % 2 else np.cross(d, (1, 0, 0)); g.tube('chain', [c - d * l, c - d * l * .5 + u * .010, c + d * l * .5 + u * .010, c + d * l, c + d * l * .5 - u * .010, c - d * l * .5 - u * .010, c - d * l], .0036, 4, False)
            p.append(b)
        a_, b_ = p; c = (a_ + b_) / 2; V = []; 
        for i in range(11): f = i / 10; q = a_ * (1 - f) + b_ * f - (0, 0, .09 * math.sin(f * math.pi)); V += [q + (0, -.085, 0), q + (0, .085, 0)]
        g.put('rub', V + [v_ - np.array((0, 0, .022)) for v_ in V], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(10)] + [(22 + 2 * i, 24 + 2 * i, 25 + 2 * i, 23 + 2 * i) for i in range(10)] + [(2 * i, 2 * i + 2, 24 + 2 * i, 22 + 2 * i) for i in range(10)] + [(2 * i + 1, 23 + 2 * i, 25 + 2 * i, 2 * i + 3) for i in range(10)])
    swing(x0 - 1.35, .05); swing(x0 + .1, -.42); swing(x0 + 1.45, 0, 0, True); X, Y_ = 4.1, 13; z = h(X, Y_); g.M = Matrix.Translation((X, Y_, z)) @ Matrix.Rotation(.85, 4, 'Z'); V = []
    for i in range(22): t = i / 21; y = -2.9 + 3.9 * t; zz = .32 + 2.05 * (t ** 1.15 if t > .1 else t * .7); V += [(-.33, y, zz + .16), (-.31, y, zz + .02), (-.15, y, zz), (.15, y, zz), (.31, y, zz + .02), (.33, y, zz + .16)]
    g.grid('slide', V, 6, 22); [g.tube('rd', [V[i * 6 + k] for i in range(22)], .024, 6) for k in (0, 5)]; [g.rod('rd', (s * .34, 1.0, 2.35), (s * .36, 1.95, -.1), .03) for s in (-1, 1)]; [g.rod('rd', (-.35, 1.0 + .1 * i, 2.15 - .25 * i), (.35, 1.0 + .1 * i, 2.15 - .25 * i), .02) for i in range(9)]; [g.tube('rd', [(s * .34, .9, 2.3), (s * .34, 1.0, 3.0), (s * .34, 1.35, 2.6), (s * .35, 1.55, 1.1)], .022, 6) for s in (-1, 1)]; [g.rod('rd', (s * .25, -1.0, -.1), (s * .25, -.9, 1.3), .025) for s in (-1, 1)]
    X, Y_ = .9, 17.5; z = h(X, Y_); g.M = Matrix.Translation((X, Y_, z)) @ Matrix.Rotation(.07, 4, 'X'); g.lathe('rd', [(0, .36), (1.5, .36), (1.55, .42), (1.5, .46), (0, .46)], n=40); [g.tube('frm', [(1.4 * math.cos(a), 1.4 * math.sin(a), .45), (1.4 * math.cos(a), 1.4 * math.sin(a), 1.2), (.1 * math.cos(a), .1 * math.sin(a), 1.25)], .025, 8) for a in np.linspace(0, 6.28, 7)[:-1]]; g.at(); wood('bench', (.14, .10, .07), 'x'); bz = h(-6.3, 12); [g.box('bench', (-6.3, 12 + k * .13, bz + .45), (.8, .055, .02)) for k in range(4)]; [g.box('bench', (-6.3, 12.5, bz + .65 + k * .13), (.8, .015, .055)) for k in range(3)]; [g.box('rub', (-6.3 + s * .6, 12.25, bz + .2), (.03, .25, .25)) for s in (-1, 1)]
    house_mats(0); stone('conc', (.19, .18, .165), .6); [rowhouse(g, ((i - 6) * 6.7, 52, .1), 0, 6.7, 3 + (i * 5) % 2, 90 + i, .05, .9, detail=True) for i in range(13)]; lamp_post(g, (6.6, 9.5, h(6.6, 9.5)), 3.7, .7); lamp_post(g, (-9.5, 24, 0), 3.7, 0); g.out(smooth=['frm', 'chain', 'slide', 'rd', 'iron', 'globe', 'globel'])
    [tree((x, y, h(x, y) - .2), q, s) for x, y, q, s in ((-7.5, 17, 12, 3), (9.5, 21, 13, 6), (-14, 29, 12, 9), (15, 33, 12, 15), (2, 36, 11, 12))]; shot((-.5, -1.2, 1.45), (.45, 18, 3.2), 48); return dict(exp=1.45)
@scene('27')
def checkpoint():  # the Cordon checkpoint
    H = puddled(.16, .17, 61, .03); h = hz_(H); g = country(35, (.04, 1, .36), GREY, (.009, .010, .012), (.97, .97, 1.), fog=.011, H=H, grassn=26000, gh_=.25, soil=((.072, .064, .054), (.038, .035, .031)), litn=500, keep=lambda x, y: np.abs(x) > 2.8); house_mats(0); metal('tinr', (.13, .13, .125), .5, .5, .5, ribs=('x', .16, .02)); metal('mesh', (.10, .10, .10), .5, .5, .7); stone('jers', (.22, .215, .20), .7, 0, bev=.03, moss=.25); paint('rd', (.34, .05, .03), .3, .5); paint('wh', (.34, .33, .30), .3, .5); R = np.random.RandomState(2); tx, ty = -6.4, 20
    lattice(g, 'iron', (tx, ty, 0), 1.7, 1.35, 8.2, 5, .085); g.box('board_', (tx, ty, 8.3), (2.1, 2.1, .09)); wood('board_', (.11, .085, .062), 'x', pl=.2, bev=0); wood('boardz', (.12, .09, .065), 'z', pl=.22, bev=0)
    for k in range(4): g.M = Matrix.Translation((tx, ty, 8.3)) @ Matrix.Rotation(k * math.pi / 2, 4, 'Z'); g.box('boardz', (0, -2.05, .6), (2.1, .04, .58)); g.box('board_', (0, -2.08, 1.2), (2.12, .07, .04)); [g.box('boardz', (s * 2.0, -2.0, 1.7), (.07, .07, 1.7)) for s in (-1, 1)]; g.at()
    V = [(tx - 2.7, ty - 2.7, 11.6), (tx + 2.7, ty - 2.7, 11.6), (tx + 2.7, ty + 2.7, 11.6), (tx - 2.7, ty + 2.7, 11.6), (tx, ty, 12.9)]; g.put('tinr', V, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)]); [g.rod('iron', (tx + 1.75 + s * .2, ty - 1.9, 0), (tx + 1.4 + s * .2, ty - 1.9, 8.3), .025) for s in (-1, 1)]; [g.rod('iron', (tx + 1.55 - .35 * (i / 27 - .5) * 1, ty - 1.9, .3 * i), (tx + 1.95 - .35 * (i / 27) * 1, ty - 1.9, .3 * i), .014) for i in range(1, 28)]
    sp = (tx + 1.6, ty - 2.3, 9.9); g.M = Matrix.Translation(sp) @ Matrix.Rotation(.55, 4, 'Z') @ Matrix.Rotation(.38, 4, 'X'); g.lathe('iron', [(0, .5), (.24, .42), (.34, .1), (.36, -.12), (.33, -.14)], n=28, axis='y'); plain('beam_', (1, 1, 1), emit=(1., .95, .82), es=40); g.lathe('beam_', [(0, -.08), (.31, -.08)], n=28, axis='y'); g.at(); tgt = (3.2, 7.5, 0); point((sp[0] + .15, sp[1] - .4, sp[2] - .1), 5200, (1., .95, .84), .12, .35, 1, (tgt, 17)); d = (Vector(tgt) - Vector(sp)); [S['halos'].append((tuple(Vector(sp) + d * t), .05 * (1 - t * .6), (1., .95, .82), 1.25 + t * 1.1)) for t in np.linspace(.04, .95, 34)]
    for x, y, a in ((-7.9, 12.6, .05), (-4.6, 12.4, -.04), (-3.1, 15.2, .5), (5.4, 13.2, .03), (8.6, 12.9, -.06)): g.M = Matrix.Translation((x, y, h(x, y) - .03)) @ Matrix.Rotation(a, 4, 'Z'); pr = [(-.31, 0), (-.31, .09), (-.17, .34), (-.09, .92), (.09, .92), (.17, .34), (.31, .09), (.31, 0)]; n = len(pr); g.put('jers', [(s * 1.5, q, w) for s in (-1, 1) for q, w in pr], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]); g.at()
    bx_, by_ = -2.2, 13.0; g.box('iron', (bx_, by_, .6), (.2, .25, .62)); g.box('jers', (bx_ - .7, by_, 1.15), (.32, .24, .2)); [g.box('rd' if i % 2 else 'wh', (bx_ + .3 + (i + .5) * .52, by_ - .1, 1.15), (.26, .03, .07)) for i in range(9)]; g.rod('iron', (bx_ + 4.9, by_ - .1, 0), (bx_ + 4.9, by_ - .1, 1.12), .04); g.M = Matrix.Translation((.2, by_ - .17, 1.15)); S8 = [(.28 * math.cos(a), 0, .28 * math.sin(a)) for a in np.linspace(.3927, 6.6759, 9)[:-1]]; g.poly('rd', S8); g.box('wh', (0, -.012, 0), (.17, .004, .035)); g.at()
    cloth('bag', (.17, .145, .10), 1.3)
    def sack(l, r, s=1.): u = np.linspace(-1, 1, 9); w = np.linspace(0, 2 * math.pi, 15)[:-1]; V = [(.33 * s * a, .20 * s * (1 - abs(a) ** 3.5) ** .5 * math.cos(b) * 1., .115 * s * (1 - abs(a) ** 3.5) ** .5 * math.sin(b) * (1 if math.sin(b) > 0 else .8)) for a in u for b in w]; M0 = g.M.copy(); g.M = Matrix.Translation(l) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Rotation(R.normal(0, .05), 4, 'Y'); g.grid('bag', V, 14, 9, True); g.M = M0
    for k in range(6):
        for i in range(8 - (k > 4) * 2): a = -2.75 + (i + .5 * (k % 2)) * .33; sack((6.7 + 1.9 * math.cos(a), 12.0 + 1.9 * math.sin(a), h(6.7, 11) + .11 + k * .185), a + math.pi / 2 + R.normal(0, .06))
    lantern(g, (5.9, 10.35, h(6, 10) + 1.26), 42, 1.2, .5); metal('razor', (.16, .16, .165), .25, .35, .9)
    for x0_, x1_, y in ((-22, -4.5, 16.5), (4.4, 24, 16.5)):
        n = int((x1_ - x0_) / .032); t = np.arange(n); g.tube('razor', np.stack([x0_ + t * .032, y + .42 * np.cos(t * .36), 2.55 + .42 * np.sin(t * .36)], 1), .0085, 4, False); [g.rod('mesh', (x, y, -.2), (x, y, 2.5), .045) for x in np.arange(x0_, x1_ + .1, 2.9)]; [g.rod('mesh', (x0_, y, z_), (x1_, y, z_), .022) for z_ in (.2, 2.15)]; m = int((x1_ - x0_) / .16); [g.rod('mesh', (x0_ + i * .16, y, .2), (x0_ + i * .16 + d_ * 1.95, y, 2.15), .0038, None, 3, False) for i in range(m) for d_ in (-1, 1) if x0_ <= x0_ + i * .16 + d_ * 1.95 <= x1_]
    gable(g, (8.8, 27, .1), -.05, 3.6, 5.2, 3.0, 1.3, 'tinr', 'roofm', .9, 6, (.55, .5), 2.2); polesline(g, [(3.4, 17.5, 0), (5.2, 40, 0), (7, 62, 0)], 9, 8); g.out(smooth=['bag', 'iron', 'lmet', 'lglass', 'flame', 'razor', 'mesh', 'pole', 'insul']); shot((-.7, -2, 1.6), (.3, 26, 5.5), 50); return dict(exp=1.15)
@scene('28')
def mast():  # the mast on its hill
    hill = lambda x, y: 11.5 * np.exp(-((x - 3.5) / 25.) ** 2 - ((y - 47) / 23.) ** 2); H = lambda x, y: hill(x, y) + puddled(.4, .10, 66, .0)(x, y); h = hz_(H); g = country(36, (-.215, 1, .30), (.080, .066, .060), (.011, .011, .015), (1., .90, .80), fog=.010, H=H, grassn=110000, gh_=.34, gy=62, gx=60, wl=-.35, ambient=3.); house_mats(0); tx, ty = 3.5, 47; z = h(tx, ty); metal('mst', (.16, .045, .03), .4, .5, .4); metal('mstw', (.26, .25, .23), .4, .5, .4); R = np.random.RandomState(3)
    for k in range(6): lattice(g, 'mst' if k % 2 == 0 else 'mstw', (tx, ty, z + k * 6.2 - .3), .62 - .05 * k, .57 - .05 * k, 6.2, 7, .06)
    g.rod('mstw', (tx, ty, z + 36.5), (tx, ty, z + 41), .06, .03); plain('redl', (.4, .02, .01), emit=(1., .06, .02), es=30)
    for q in (12.4, 24.8, 37): [g.lathe('redl', [(0, -.16), (.13, -.1), (.13, .1), (0, .16)], (tx + s * .7 * (q < 30), ty - .6, z + q), 12) for s in (-1, 1)]; S['halos'].append(((tx, ty - .9, z + q), .35, (1., .10, .04), 1))
    for a in (.5, 2.6, 4.7):
        X, Y_ = tx + 17 * math.cos(a), ty + 17 * math.sin(a); stone('conc', (.19, .18, .165), .6); zz = h(X, Y_); g.box('conc', (X, Y_, zz + .2), (.7, .7, .6)); [wire(g, 'wireb', (X, Y_, zz + .7), (tx, ty, z + q), .5, .022, 20) for q in (12, 24, 35.5)]
    metal('wireb', (.01, .01, .01), .1, .7, 0); g.M = Matrix.Translation((tx + .2, ty - 1.0, z + 17.5)) @ Matrix.Rotation(.5, 4, 'Z'); g.lathe('mstw', [(1.25 * math.sin(a), .55 - .55 * math.cos(a) * 1. - .75) for a in np.linspace(0, 1.45, 10)], n=32, axis='y'); [g.rod('iron', (1.0 * math.cos(a), -.75, 1.0 * math.sin(a)), (0, -1.5, 0), .018) for a in (0, 2.1, 4.2)]; g.at()
    hx, hy = -2.4, 40; zz = h(hx, hy); g.box('conc', (hx, hy, zz - 1.1), (2.7, 3.3, 1.7)); gable(g, (hx, hy, zz + .6), .05, 2.2, 2.8, 2.7, 1.2, 'conc', 'roofm', 1., 3, (.42, .52), 1.7); [g.box('conc', (hx, hy - 3.5 - i * .35, zz + .35 - i * .27), (.8, .2, .9)) for i in range(7)]; lantern(g, (hx - 1.6, hy - 3.1, zz + .62), 60, 1.5, .7); wire(g, 'wireb', (hx + 1, hy, zz + 4), (tx, ty, z + 5), .4, .03); fence(g, lambda x: (10 + .03 * x, h(x, 10 + .03 * x)), -24, 26, 2.5, 21); pth = [(-.4 - 2.6 * t + 1.6 * math.sin(t * 5), 10.5 + 26 * t) for t in np.linspace(0, 1, 40)]
    g.out(smooth=['redl', 'mstw', 'post', 'fwire', 'lmet', 'lglass', 'flame', 'wireb']); P = [(x, y, h(x, y) + .0) for x, y in zip(R.uniform(-22, 26, 90), R.uniform(8, 46, 90))]; stone('rk', (.15, .145, .13), .4, 0, bev=0, moss=.8); rocks(P, .24, S['mats']['rk'], 4); [tree((x, y, h(x, y) - .2), q, s, lean=(.10, 0)) for x, y, q, s in ((-11.5, 19, 9, 3), (15.5, 23, 9, 7), (-20, 35, 9, 12))]; shot((-.6, -2, h(-.6, -2) + 1.6), (1.1, 30, 11.8), 56); return dict(exp=1.5)
@scene('29')
def loose():  # a yard that came loose
    cx, cy = 1.0, 15.5; H = lambda x, y: .12 * (fbm(x * .2, y * .2, 4, 71) - .42) * 2 - 1.9 * np.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / 11.) ** 1.6) + .22 * np.exp(-((np.hypot(x - cx, y - cy) - 4.3) / .8) ** 2) * (fbm(x * 1.1, y * 1.1, 4, 3) + .2); h = hz_(H)
    g = country(37, (.10, 1, .46), PLUM, (.011, .009, .017), (.95, .92, 1.), fog=.016, H=H, grassn=90000, gh_=.24, keep=lambda x, y: np.hypot(x - cx, y - cy) > 4.2, litn=2200, far=.004, wl=-.35, moonlight=2.2, fill=.5); house_mats(0); R = np.random.RandomState(5); ground('clod', (.085, .062, .044), (.042, .032, .026), stones=.7, wl=-99, green=.0)
    import mathutils.noise as mn
    def isle(c, r, seed, deep=.8):  # a piece of lawn with its roots hanging out of it
        n, m = 56, 30; V = []; off = Vector((seed * 3.1, 1, 2))
        for j in range(m):
            f = j / (m - 1); 
            for i in range(n):
                a = i * 2 * math.pi / n; e = 1 + .30 * mn.noise(Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, seed))) + .12 * mn.noise(Vector((math.cos(a) * 5, math.sin(a) * 5, seed + f * 3)))
                if f < .3: q = f / .3; x = r * e * q; zz = .05 * mn.noise(Vector((math.cos(a) * q * 3, math.sin(a) * q * 3, seed)))
                else: q = (f - .3) / .7; x = r * e * (1 - q ** 2.4) ** .8 * (1 + .55 * mn.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, q * 5 + seed)))); zz = -deep * r * q * (1 + .35 * mn.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, seed + 9)))) - .03
                V.append((c[0] + x * math.cos(a), c[1] + x * math.sin(a), c[2] + zz))
        i, j = np.meshgrid(np.arange(n), np.arange(m - 1)); rawmesh('isle', V, np.stack([(j * n + i).ravel(), (j * n + (i + 1) % n).ravel(), ((j + 1) * n + (i + 1) % n).ravel(), ((j + 1) * n + i).ravel()], 1)[:, ::-1], S['mats']['clod']); k = int(2600 * r * r); a = R.rand(k) * 6.28; q = np.sqrt(R.rand(k)) * r * .88; grass(np.stack([c[0] + q * np.cos(a), c[1] + q * np.sin(a), np.full(k, c[2])], 1), .17, seed=seed)
        for _ in range(int(16 * r)): a = R.rand() * 6.28; q = r * R.uniform(.3, .85); p = np.array((c[0] + q * math.cos(a), c[1] + q * math.sin(a), c[2] - deep * r * (1 - q / r) * .8 - .1)); P = [p]; [P.append(P[-1] + np.array((R.normal(0, .06), R.normal(0, .06), -R.uniform(.06, .16)))) for _ in range(6)]; g.tube('root', P, np.linspace(.016, .003, 7), 5)
    wood('root', (.10, .075, .05), 'z', bev=0); wood('pick', (.30, .29, .26), 'z', bev=.006); isle((cx - .3, cy, 3.1), 2.3, 1); isle((cx - 3.7, cy + 1.5, 5.2), 1.2, 2); isle((cx + 3.3, cy - .6, 2.1), 1.0, 3); isle((cx + 3.9, cy + 3, 6.0), 1.35, 4); isle((cx - 2.3, cy - 1.8, 1.6), .6, 5)
    tree((cx - .9, cy + .4, 3.0), 5.6, 9, lean=(.1, 0), low=.35); [(g.box('pick', (cx - 1.9 + i * .19, cy - 1.75 + .28 * abs(i - 9) ** 1.1 * .2, 3.55 + R.normal(0, .01)), (.045, .012, .46), ry=R.normal(0, .05)), ) for i in range(19) if i not in (5, 6, 13)]; g.box('pick', (cx - .2, cy - 1.6, 3.45), (1.75, .015, .04)); g.box('pick', (cx - .2, cy - 1.6, 3.80), (1.75, .015, .04))
    metal('mailm', (.17, .17, .165), .4); wood('post', (.12, .095, .07), 'z'); mx_, my_, mz = cx + 3.25, cy - .8, 2.1; g.rod('post', (mx_, my_, mz), (mx_ + .06, my_, mz + 1.05), .05); g.M = Matrix.Translation((mx_ + .06, my_, mz + 1.1)) @ Matrix.Rotation(.3, 4, 'Z'); V = [(w, y, zz) for y in (-.26, .26) for w, zz in [(-.1, 0), (.1, 0)] + [(.1 * math.cos(a), .13 + .1 * math.sin(a)) for a in np.linspace(0, math.pi, 10)]]; g.grid('mailm', V, 12, 2, True); g.poly('mailm', V[:12]); g.poly('mailm', V[12:]); g.at()
    cloth('cl', (.30, .28, .25), 1.)
    for (a, b, c), r, s in [((cx + 1.2 + R.normal(0, 2.6), cy + R.normal(0, 1.7), R.uniform(.6, 8.5)), R.rand(3) * 6, R.uniform(.5, 1.3)) for _ in range(46)]: k = R.rand(); m, e = (('brick0', (.11, .055, .035)) if k < .5 else ('pick', (.05, .015, .5)) if k < .75 else ('trim', (.25, .16, .06))); g.M = Matrix.Translation((a, b, c)) @ Matrix.Rotation(r[0], 4, 'X') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[2], 4, 'Z'); g.box(m, (0, 0, 0), tuple(q * (s if m != 'brick0' else 1.3) for q in e)); g.at()
    P = [(cx + R.normal(0, 2.9), cy + R.normal(0, 1.9), R.uniform(.0, 8.)) for _ in range(150)]; rocks(P, .11, S['mats']['clod'], 7); g.M = Matrix.Translation((cx + 1.0, cy - 1.0, 5.9)) @ Matrix.Rotation(.5, 4, 'X') @ Matrix.Rotation(.7, 4, 'Y') @ Matrix.Rotation(.6, 4, 'Z'); [g.box('pick', (s * .24, 0, -.25 + .25 * (q > 0)), (.02, .02, .25 + .25 * (q > 0))) if 0 else g.box('pick', (s * .22, q * .21, -.22 if q < 0 else .05), (.022, .022, .24 if q < 0 else .50)) for s in (-1, 1) for q in (-1, 1)]; g.box('pick', (0, 0, 0), (.25, .24, .02)); [g.box('pick', (0, .21, .18 + k * .14), (.22, .012, .03)) for k in range(3)]; g.at()
    mat('quiet', lambda t: t.n('MixShader', _0=t.ss(t.n('LayerWeight', Blend=.35).outputs[1], .15, .95), _1=t.n('BsdfTransparent').outputs[0], _2=t.n('Emission', Color=(.45, .42, .95), Strength=1.1).outputs[0]).outputs[0], False); 
    point((cx, cy, .6), 200, (.60, .56, 1.), .5, 1.1, 2.); [rowhouse(g, ((i - 5) * 6.7, 44, .05), 0, 6.7, 2 + (i * 5) % 3, 120 + i, .04, .9) for i in range(12)]; g.box('conc', (-10, 30, .0), (.0, .0, .0)) if 0 else None; fence(g, lambda x: (21.5, h(x, 21.5)), -19, -4.5, 2.2, 4, 1.1); fence(g, lambda x: (21.5, h(x, 21.5)), 7.5, 24, 2.2, 5, 1.1); g.out(smooth=['root', 'post', 'mailm', 'fwire']); [tree((x, y, h(x, y) - .2), q, s) for x, y, q, s in ((-8.5, 16, 10, 5), (11.5, 20, 11, 2))]; shot((-.5, -1.6, 1.5), (.75, 16, 4.15), 50); return dict(exp=1.4)

@scene('studio')
def studio():  # behind the studio card: a side chapel, all candles
    reset(41, (-.5, .4, 1), (.05, .02, .016), (.02, .01, .01), (1., .80, .62), fog=0, far=0, ambient=.25, moonlight=0., fill=0., disc=0.); g = Geo(); R = np.random.RandomState(4); stone('st', (.21, .135, .11), .5, .46, bev=.02, moss=.0, rough=.8); stone('pl', (.24, .15, .12), .4, 0, bev=.02, moss=0); stone('fl', (.13, .085, .07), .3, .8, bev=0, moss=0, rough=.5); cloth('velvet', (.24, .022, .018), .6); metal('brass', (.42, .27, .10), .12, .28, .95); plain('wax', (.62, .52, .36), .5); plain('flamec', (1, .6, .2), emit=(1., .5, .15), es=26)
    a = np.linspace(-.08, math.pi + .08, 60); zz = np.linspace(0, 6.2, 12); rr = 4.4; g.grid('st', [(rr * math.cos(t), 6 + rr * .8 * math.sin(t), z) for z in zz for t in a], 60, 12); b = np.linspace(0, math.pi / 2, 16); g.grid('pl', [(rr * math.cos(t) * math.cos(q), 6 + rr * .8 * math.sin(t) * math.cos(q), 6.2 + 3.4 * math.sin(q)) for q in b for t in a], 60, 16); g.tube('pl', [(rr * .985 * math.cos(t), 6 + rr * .79 * math.sin(t), 6.2) for t in a], .15, 8); g.box('fl', (0, 4, -.1), (14, 9, .1))
    for s in (-1, 1):
        for x, r in ((4.75, .48), (6.6, .34)): g.lathe('st', [(r * 1.6, 0), (r * 1.6, .3), (r * 1.3, .4), (r * 1.25, .6), (r, .75), (r * .95, 5.6), (r * 1.1, 5.7), (r * 1.6, 6.3), (r * 1.6, 6.6)], (s * x, 5.2, 0), 30)
        g.box('st', (s * 9, 5.8, 5), (4.2, .3, 6)); n = 50; V = [(s * (2.75 + .75 * (u / n) + .0), 5.9 + .10 * math.sin(u * 1.35) + .05 * math.sin(u * .7 + z), z) for z in np.linspace(.05, 6.2, 14) for u in range(n + 1)]
        V = [(s * (3.05 + (.55 + .5 * abs(z - 2.6) / 3.4) * (u / n - .5) * 1.7), 6.6 + .11 * math.sin(u * 1.2) * (.6 + .4 * abs(z - 2.6) / 2), z) for z in np.linspace(.05, 6.2, 24) for u in range(n + 1)]; g.grid('velvet', V, n + 1, 24); g.tube('brass', [(s * 3.05 + .42 * math.cos(t) * 1., 6.55 - .22 * math.sin(t), 2.6) for t in np.linspace(0, math.pi, 12)], .03, 6)
    [g.tube('st', [(4.75 * math.cos(t), 5.2, 6.6 + 4.2 * math.sin(t) + k) for t in np.linspace(0, math.pi, 40)], w, 8) for k, w in ((0, .30), (.5, .22))]; [g.box('fl', (0, 7.2 + .4 * k, .12 + k * .2), (3.3 - .35 * k, 1.6, .1)) for k in range(3)]
    def candle(x, y, z, h, e): g.lathe('wax', [(.06, 0), (.042, .025), (.038, h), (.022, h - .008), (0, h - .014)], (x, y, z), 16); g.lathe('flamec', [(0, h + .005), (.011, h + .022), (.008, h + .045), (0, h + .078)], (x, y, z), 8); point((x, y - .015, z + h + .05), e, r=.015, halo=.010)
    for s in (-1, 1):
        for i in range(24): x = s * (1.15 + 2.7 * R.rand() ** 1.1); candle(x, 4.3 + 1.7 * R.rand(), .0, R.uniform(.08, .55), 5.)
        for x, y, H_ in ((1.55, 7.0, 1.7), (2.15, 6.4, 1.35), (3.9, 4.7, 1.6)): g.lathe('brass', [(.20, 0), (.18, .04), (.05, .10), (.025, .2), (.022, H_ * .5), (.05, H_ * .53), (.022, H_ * .56), (.02, H_ - .1), (.09, H_ - .03), (.10, H_)], (s * x, y, 0), 20); candle(s * x, y, H_, .34, 16.)
    point((0, 7.6, 2.0), 110, (1., .55, .25), .7); g.out(smooth=['st', 'pl', 'brass', 'wax', 'flamec', 'velvet']); shot((0, -3.2, 2.0), (0, 6, 2.75), 40); return dict(exp=1.25)
