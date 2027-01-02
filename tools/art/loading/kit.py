# Slack Water art tool: the parts the loading pictures are built from (materials, fog, trees, grass, houses, cars),
# for Blender as a Python module. pip install bpy OpenEXR scipy scikit-image
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix

# ---------------------------------------------------------------- noise, for land and bark
def _h(i, j, s):
    n = (i * 374761393 + j * 668265263 + s * 974634777) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 16777215.0
def vnoise(x, y, s=0):
    x = np.asarray(x, float); y = np.asarray(y, float)
    i = np.floor(x).astype(np.int64); j = np.floor(y).astype(np.int64)
    a = x - i; b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b)
    return (_h(i, j, s) * (1 - a) + _h(i + 1, j, s) * a) * (1 - b) + (_h(i, j + 1, s) * (1 - a) + _h(i + 1, j + 1, s) * a) * b
def fbm(x, y, o=5, s=0, r=.5):
    t = 0; a = 1; w = 0
    for k in range(o):
        t = t + a * vnoise(x * 2 ** k + 17.3 * k, y * 2 ** k + 9.1 * k, s + k); w += a; a *= r
    return t / w

# ---------------------------------------------------------------- node shorthand
class NT:
    def __init__(s, t): s.t = t
    def n(s, ty, p=None, **kw):
        nd = s.t.nodes.new('ShaderNode' + ty)
        for k, v in (p or {}).items(): setattr(nd, k, v)
        for k, v in kw.items(): s.put(nd.inputs[int(k[1:])] if k[0] == '_' else nd.inputs[k.replace('_', ' ')], v)
        return nd
    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and sock.type == 'RGBA': sock.default_value = (*v, 1)
        else: sock.default_value = v
    def m(s, op, a, b=0., c=0., clamp=False): return s.n('Math', dict(operation=op, use_clamp=clamp), _0=a, _1=b, _2=c).outputs[0]
    def add(s, a, b): return s.m('ADD', a, b)
    def mul(s, a, b): return s.m('MULTIPLY', a, b)
    def vm(s, op, a, b=(0, 0, 0)): nd = s.n('VectorMath', dict(operation=op), _0=a, _1=b); return nd.outputs[1] if op in ('DOT_PRODUCT', 'LENGTH') else nd.outputs[0]
    def scale(s, a, k): nd = s.n('VectorMath', dict(operation='SCALE'), _0=a); s.put(nd.inputs['Scale'], k); return nd.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        nd = s.n('Mix', dict(data_type='RGBA', blend_type=mode)); s.put(nd.inputs[0], f); s.put(nd.inputs[6], a); s.put(nd.inputs[7], b); return nd.outputs[2]
    def noise(s, vec, sc=5., det=5., ro=.55, di=0.): return s.n('TexNoise', Vector=vec, Scale=float(sc), Detail=float(det), Roughness=float(ro), Distortion=float(di)).outputs[0]
    def vor(s, vec, sc=5., feat='F1', out=0): return s.n('TexVoronoi', dict(feature=feat), Vector=vec, Scale=float(sc)).outputs[out]
    def ss(s, x, a, b, lo=0., hi=1.): return s.n('MapRange', dict(interpolation_type='SMOOTHSTEP'), _0=x, _1=a, _2=b, _3=lo, _4=hi).outputs[0]
    def lin(s, x, a, b, lo=0., hi=1.): return s.n('MapRange', {}, _0=x, _1=a, _2=b, _3=lo, _4=hi).outputs[0]
    def xyz(s, v): nd = s.n('SeparateXYZ', _0=v); return nd.outputs[0], nd.outputs[1], nd.outputs[2]
    def vec(s, x, y, z): return s.n('CombineXYZ', _0=x, _1=y, _2=z).outputs[0]
    def bump(s, h, st=.5, d=.02, nrm=None):
        nd = s.n('Bump', Strength=st, Distance=d, Height=h)
        if nrm is not None: s.put(nd.inputs['Normal'], nrm)
        return nd.outputs[0]
    def pos(s): return s.n('NewGeometry').outputs['Position']
    def nrm(s): return s.n('NewGeometry').outputs['Normal']
    def bevel(s, r=.02): return s.n('Bevel', dict(samples=3), Radius=r).outputs[0]

# ---------------------------------------------------------------- the scene, its air and its sky
S = {}
def reset(seed=1, moon=(.12, 1, .34), hz=(.05, .065, .075), ze=(.006, .010, .016), mooncol=(1, .93, .82), fog=.012, fogh=.10, fogz=0., far=.0016,
          glow=1., moonlight=1.1, ambient=1., cloud=.6, disc=1., fill=.30, fillc=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed); np.random.seed(seed)
    S.clear(); S.update(mats={}, moon=Vector(moon).normalized(), hz=hz, ze=ze, mc=mooncol, fog=fog, fogh=fogh, fogz=fogz, far=far, glow=glow, halos=[], seed=seed, cloud=cloud, disc=disc)
    _skygroup(); _foggroup(); _world(ambient)
    L = bpy.data.lights.new('moon', 'SUN'); L.energy = moonlight; L.angle = math.radians(1.4); L.color = mooncol
    o = bpy.data.objects.new('moon', L); link(o); o.rotation_euler = S['moon'].to_track_quat('Z', 'Y').to_euler()
    if fill:  # the rest of the sky, behind whoever is looking: soft, weak, enough to read a wall by
        L = bpy.data.lights.new('fill', 'SUN'); L.energy = fill; L.angle = math.radians(100); k = max(hz); L.color = fillc or tuple(.72 + .28 * c / k for c in hz); L.specular_factor = .3; o = bpy.data.objects.new('fill', L); link(o); o.rotation_euler = Vector((-.45, -1, .75)).to_track_quat('Z', 'Y').to_euler()
    return S
def link(o): bpy.context.scene.collection.objects.link(o); return o

def _skygroup():  # Dir -> Haze (the colour fog takes that way) and Sky
    g = bpy.data.node_groups.new('Sky', 'ShaderNodeTree'); S['sky'] = g
    g.interface.new_socket('Dir', in_out='INPUT', socket_type='NodeSocketVector')
    g.interface.new_socket('Haze', in_out='OUTPUT', socket_type='NodeSocketColor'); g.interface.new_socket('Sky', in_out='OUTPUT', socket_type='NodeSocketColor')
    t = NT(g); I = g.nodes.new('NodeGroupInput').outputs[0]; O = g.nodes.new('NodeGroupOutput')
    d = t.vm('NORMALIZE', I); x, y, z = t.xyz(d); m = tuple(S['moon'])
    # haze: brighter toward the moon
    flat = t.vm('NORMALIZE', t.vec(x, y, t.m('MAXIMUM', z, 0.)))
    c = t.m('MAXIMUM', t.vm('DOT_PRODUCT', flat, m), 0.)
    gl = t.add(t.mul(t.m('POWER', c, 5.), .55), t.mul(t.m('POWER', c, 40.), .8)); gl = t.mul(gl, S['glow'])
    haze = t.vm('ADD', t.scale(S['hz'], t.add(.62, gl)), t.scale(tuple(a * b for a, b in zip(S['mc'], (.05, .047, .04))), t.mul(t.m('POWER', c, 60.), S['glow'])))
    # clouds on a flat ceiling, lit through from behind by the moon
    k = t.m('DIVIDE', 1., t.add(t.m('MAXIMUM', z, 0.), .13))
    P = t.vec(t.add(t.mul(t.mul(x, k), 1.), S['seed'] * 3.7), t.mul(t.mul(y, k), 1.5), S['seed'] * 1.3)
    n1 = t.noise(P, 1.15, 9., .58, .55); n2 = t.noise(P, 3.1, 7., .6, .3)
    den = t.ss(t.add(t.mul(n1, .8), t.mul(n2, .2)), .40, .66)
    c2 = t.m('MAXIMUM', t.vm('DOT_PRODUCT', d, m), 0.)
    near = t.add(t.add(t.mul(t.m('POWER', c2, 9.), .22), t.mul(t.m('POWER', c2, 70.), .55)), t.mul(t.m('POWER', c2, 900.), 1.5)); near = t.mul(near, S['glow'])
    up = t.m('POWER', t.m('MAXIMUM', z, 0.), .5)
    base = t.mix(t.ss(up, .05, .85), tuple(S['hz']), tuple(S['ze']))
    thin = t.mul(t.mul(den, t.m('SUBTRACT', 1.25, den)), 2.2)
    cl = t.scale(tuple(a * .5 + b * .10 for a, b in zip(S['hz'], S['mc'])), t.mul(t.add(.10, near), t.add(.25, thin)))
    hollow = t.scale(tuple(a * .22 for a in S['mc']), t.mul(near, .5))
    sky = t.vm('ADD', t.vm('ADD', t.scale(base, t.m('SUBTRACT', 1., t.mul(den, .30))), t.scale(cl, t.mul(den, S['cloud'] * 2.6))), hollow)
    # the moon itself, with its seas, half behind the cloud
    ang = t.m('ARCCOSINE', t.m('MINIMUM', t.vm('DOT_PRODUCT', d, m), 1.)); R = .024
    seas = t.ss(t.noise(t.scale(d, 1.), 38., 4., .55), .36, .62, .55, 1.)
    edge = t.mul(t.ss(ang, R, R * .93), t.ss(ang, R * 1.05, R * .3, .72, 1.))
    vis = t.m('SUBTRACT', 1., t.mul(den, .62))
    moon = t.scale(tuple(a * 1.9 * S['disc'] for a in S['mc']), t.mul(t.mul(edge, seas), vis))
    sky = t.vm('ADD', sky, moon)
    st = t.n('TexVoronoi', dict(feature='F1'), Vector=t.scale(d, 1.), Scale=130.)
    star = t.mul(t.mul(t.ss(st.outputs[0], .05, .0), t.ss(t.xyz(st.outputs[1])[0], .80, 1.)), t.mul(t.m('SUBTRACT', 1., den), .30)); star = t.mul(star, t.ss(c2, .97, .8))
    sky = t.vm('ADD', sky, t.scale((.9, .95, 1.), star))
    # the far haze lies along the horizon
    el = t.m('EXPONENT', t.mul(t.m('MAXIMUM', z, 0.), -1. / max(.02, min(.35, S['fog'] * 4 + S['far'] * 40))))
    t.put(O.inputs[0], haze); t.put(O.inputs[1], t.mix(t.mul(el, .96), sky, haze))

def _foggroup():  # mixes any surface toward the haze by how far this ray flew, for camera and mirror rays alike, so reflections sit in the same air
    g = bpy.data.node_groups.new('Fog', 'ShaderNodeTree'); S['fogg'] = g
    g.interface.new_socket('In', in_out='INPUT', socket_type='NodeSocketShader'); g.interface.new_socket('Out', in_out='OUTPUT', socket_type='NodeSocketShader')
    t = NT(g); I = g.nodes.new('NodeGroupInput').outputs[0]; O = g.nodes.new('NodeGroupOutput')
    ge = t.n('NewGeometry'); lp = t.n('LightPath'); L = lp.outputs['Ray Length']; d = t.scale(ge.outputs['Incoming'], -1.)
    z1 = t.m('SUBTRACT', t.xyz(ge.outputs['Position'])[2], S['fogz']); dz = t.mul(t.xyz(d)[2], L); z0 = t.m('SUBTRACT', z1, dz); b = S['fogh']
    u = t.add(t.mul(dz, b), 1.3e-3); f = t.m('DIVIDE', t.m('SUBTRACT', 1., t.m('EXPONENT', t.mul(u, -1.))), u)
    od = t.mul(t.mul(t.mul(t.m('EXPONENT', t.mul(t.m('MAXIMUM', z0, -2.), -b)), f), L), S['fog'])
    wis = t.noise(t.vm('MULTIPLY', ge.outputs['Position'], (.05, .05, .16)), 1., 3., .5); od = t.mul(od, t.add(.55, t.mul(wis, .9)))
    od = t.add(od, t.mul(L, S['far']))
    a = t.m('SUBTRACT', 1., t.m('EXPONENT', t.mul(od, -1.)))
    see = t.m('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray']); see = t.m('MAXIMUM', see, lp.outputs['Is Transmission Ray'])
    sk = t.n('Group', dict(node_tree=S['sky'])); t.put(sk.inputs[0], d)
    em = t.n('Emission', Color=sk.outputs[0], Strength=1.)
    mx = t.n('MixShader', _0=t.mul(a, see), _1=I, _2=em.outputs[0]); t.put(O.inputs[0], mx.outputs[0])

def _world(amb):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); t = NT(w.node_tree)
    sk = t.n('Group', dict(node_tree=S['sky'])); t.put(sk.inputs[0], t.n('TexCoord').outputs['Generated'])
    lp = t.n('LightPath'); see = t.m('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray'])
    bg = t.n('Background', Color=sk.outputs[1], Strength=t.add(t.mul(see, 1. - amb), amb)); o = t.n('OutputWorld'); t.put(o.inputs[0], bg.outputs[0])

def mat(name, f, air=True):
    """f(t) returns a dict of Principled inputs, or a shader socket."""
    if name in S['mats']: return S['mats'][name]
    m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear(); t = NT(m.node_tree); r = f(t)
    if isinstance(r, dict):
        bs = t.n('BsdfPrincipled')
        for k, v in r.items(): t.put(bs.inputs[k], v)
        r = bs.outputs[0]
    o = t.n('OutputMaterial')
    if air and S['fog'] + S['far'] > 0: g = t.n('Group', dict(node_tree=S['fogg'])); t.put(g.inputs[0], r); r = g.outputs[0]
    t.put(o.inputs[0], r); S['mats'][name] = m; return m

# ---------------------------------------------------------------- what things are made of
def _wallp(t):  # lays a flat pattern on any upright face
    P = t.pos(); x, y, z = t.xyz(P); nx, ny, nz = t.xyz(t.n('NewGeometry').outputs['True Normal'])
    f = t.m('GREATER_THAN', t.m('ABSOLUTE', nx), t.m('ABSOLUTE', ny)); u = t.add(t.mul(x, t.m('SUBTRACT', 1., f)), t.mul(y, f))
    return t.vec(u, z, 0.), P, z
def brick(name='brick', c=(.17, .066, .045), c2=(.10, .042, .032), mortar=(.16, .14, .12), soot=.6, wet=3.):
    def f(t):
        q, P, z = _wallp(t)
        b = t.n('TexBrick', dict(offset=.5), Vector=q, Color1=c, Color2=c2, Mortar=mortar, Scale=1., Mortar_Size=.009, Mortar_Smooth=.35, Bias=-.1, Brick_Width=.215, Row_Height=.075)
        big = t.noise(P, .35, 5., .6); mid = t.noise(P, 2.3, 6., .6); fine = t.noise(P, 55., 4., .6)
        col = t.mix(t.ss(big, .35, .7, 0., .55), b.outputs[0], (.20, .115, .085), 'MIX')
        x, y, zz = t.xyz(P); run = t.noise(t.vec(t.mul(x, 2.2), t.mul(y, 2.2), t.mul(zz, .10)), 1., 5., .6)
        col = t.mix(t.mul(t.ss(run, .45, .72), soot), col, (.018, .016, .015))
        col = t.mix(t.mul(t.ss(t.noise(P, 1.1, 8., .7), .60, .74), .5), col, (.30, .28, .25))  # lime and old paint
        damp = t.ss(t.add(z, t.mul(mid, 1.6)), wet, .4); col = t.mix(t.mul(damp, .72), col, (.020, .022, .016))
        h = t.add(t.mul(b.outputs[1], -1.), t.mul(t.add(fine, mid), .45))
        return {'Base Color': t.mix(.65, col, t.n('ValToRGB', _0=fine).outputs[0], 'OVERLAY'), 'Roughness': t.m('SUBTRACT', .9, t.mul(damp, .5)), 'Normal': t.bump(h, .8, .012)}
    return mat(name, f)
def stone(name='stone', c=(.21, .195, .17), dark=.6, block=0., bev=.02, rough=.85, moss=.35, sc=1.):
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); a = t.noise(P, .8 * sc, 7., .62); b = t.noise(P, 9. * sc, 6., .65); g = t.noise(P, 70. * sc, 3., .6)
        col = t.scale(c, t.add(.35, t.add(t.mul(a, .8), t.mul(b, .5))))
        run = t.noise(t.vec(t.mul(x, 2.6), t.mul(y, 2.6), t.mul(z, .14)), 1., 6., .62); col = t.mix(t.mul(t.ss(run, .44, .70), dark), col, (.022, .021, .018))
        up = t.ss(t.xyz(t.nrm())[2], .3, .9); mo = t.mul(t.ss(t.add(t.mul(b, .5), t.mul(a, .6)), .50, .64), t.add(.25, t.mul(up, .75))); col = t.mix(t.mul(mo, moss), col, (.045, .055, .020))
        cr = t.vor(t.vm('ADD', P, t.scale(t.n('TexNoise', Vector=P, Scale=3.).outputs[1], .35)), .9 * sc, 'DISTANCE_TO_EDGE'); ck = t.ss(cr, .0, .012, 1., 0.); ck = t.mul(ck, t.ss(a, .45, .6)); col = t.mix(t.mul(ck, .7), col, (.01, .01, .01))
        h = t.add(t.add(t.mul(b, .7), t.mul(g, .22)), t.mul(ck, -.5))
        if block:
            q = _wallp(t)[0]; bk = t.n('TexBrick', dict(offset=.5), Vector=q, Scale=1., Mortar_Size=.012, Mortar_Smooth=.4, Brick_Width=block * 2.1, Row_Height=block, Color1=(1, 1, 1), Color2=(.72, .72, .72), Mortar=(.25, .25, .25))
            col = t.mix(.8, col, bk.outputs[0], 'MULTIPLY'); h = t.add(h, t.mul(bk.outputs[1], -1.6))
        return {'Base Color': col, 'Roughness': t.add(rough - .25, t.mul(b, .35)), 'Normal': t.bump(h, .55, .03, t.bevel(bev) if bev else None)}
    return mat(name, f)
def wood(name='wood', c=(.17, .125, .085), ax='y', wet=.3, bev=.012, pl=0., sc=1.):
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); w = dict(x=(1.2, 30, 30), y=(30, 1.2, 30), z=(30, 30, 1.2))[ax]; Q = t.vm('MULTIPLY', P, tuple(k * sc for k in w))
        gr = t.noise(Q, 1., 7., .65, .6); big = t.noise(P, 1.2, 4., .6); Q2 = t.vm('MULTIPLY', P, tuple(k * .22 * sc for k in w)); g2 = t.noise(Q2, 1., 5., .6, 1.2)
        col = t.scale(c, t.add(.18, t.add(t.mul(gr, .9), t.mul(g2, .7)))); col = t.mix(t.ss(big, .45, .75, 0., .6), col, (.13, .125, .115), 'MIX')
        split = t.ss(gr, .36, .27); col = t.mix(t.mul(split, .85), col, (.008, .006, .005))
        if pl:
            i = t.m('FLOOR', t.m('DIVIDE', dict(x=y, y=x, z=x)[ax], pl)); r = t.n('TexWhiteNoise', dict(noise_dimensions='1D')); t.put(r.inputs['W'], i); col = t.mix(.6, col, t.scale((1., .97, .92), t.add(.45, t.mul(r.outputs[0], 1.1))), 'MULTIPLY')
        return {'Base Color': col, 'Roughness': t.m('SUBTRACT', .85, t.mul(t.ss(big, .4, .6), wet)), 'Normal': t.bump(t.add(gr, t.mul(g2, .7)), .55, .012, t.bevel(bev) if bev else None)}
    return mat(name, f)
def metal(name='iron', c=(.06, .058, .056), rust=.5, rough=.5, met=.6, bev=0., ribs=None, sc=1.):
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); a = t.noise(P, 1.3 * sc, 8., .66); b = t.noise(P, 12. * sc, 7., .65); g = t.noise(P, 90. * sc, 3., .6)
        run = t.noise(t.vec(t.mul(x, 4.), t.mul(y, 4.), t.mul(z, .25)), 1., 6., .6)
        r = t.ss(t.add(t.add(t.mul(a, .5), t.mul(b, .3)), t.mul(run, .25)), .66 - rust * .28, .74 - rust * .22)
        ru = t.mix(b, (.055, .020, .009), (.19, .072, .024)); col = t.mix(r, t.scale(c, t.add(.5, b)), ru)
        h = t.add(t.mul(r, t.add(.35, t.mul(t.add(b, g), .6))), t.mul(g, .1))
        n = t.bump(h, .45, .01, t.bevel(bev) if bev else None)
        if ribs: u = dict(x=x, y=y, z=z)[ribs[0]]; n = t.bump(t.m('SINE', t.mul(u, 6.2832 / ribs[1])), 1., ribs[2], n)
        return {'Base Color': col, 'Metallic': t.mul(t.m('SUBTRACT', 1., r), met), 'Roughness': t.add(rough, t.mul(r, .4)), 'Normal': n}
    return mat(name, f)
def plain(name, c, rough=.6, met=0., emit=None, es=1., **k):
    def f(t):
        P = t.pos(); n = t.noise(P, 6., 6., .6); d = {'Base Color': t.scale(c, t.add(.5, n)), 'Roughness': t.add(rough - .1, t.mul(n, .2)), 'Metallic': met}
        if emit: d['Emission Color'] = emit; d['Emission Strength'] = es
        d.update(k); return d
    return mat(name, f)
def paint(name, c, rust=.35, rough=.35):  # old car paint: dust on top, rust from the edges, dull clear coat
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); a = t.noise(P, 2.2, 8., .66); b = t.noise(P, 16., 6., .65); up = t.xyz(t.nrm())[2]
        r = t.ss(t.add(t.mul(a, .65), t.mul(b, .35)), .64 - rust * .3, .68 - rust * .28); ru = t.mix(b, (.05, .018, .008), (.17, .065, .022))
        dust = t.mul(t.add(.22, t.mul(t.ss(up, .2, 1.), .6)), t.add(.3, b)); col = t.mix(dust, t.scale(c, t.add(.6, t.mul(a, .6))), (.11, .10, .085)); col = t.mix(r, col, ru)
        return {'Base Color': col, 'Roughness': t.add(t.add(rough, t.mul(dust, .35)), t.mul(r, .4)), 'Specular IOR Level': .5, 'Normal': t.bump(t.add(t.mul(r, b), t.mul(b, .15)), .3, .006), 'Coat Weight': t.mul(t.m('SUBTRACT', 1., r), .25), 'Coat Roughness': .25}
    return mat(name, f)
def glass(name='glass', c=(.02, .024, .026), dirt=.5):  # a window with nobody behind it: black, and a mirror for the sky
    def f(t):
        P = t.pos(); a = t.noise(P, 1.4, 7., .65); b = t.noise(P, .9, 2., .5)
        return {'Base Color': t.mix(t.mul(t.ss(a, .45, .75), dirt), c, (.10, .095, .08)), 'Roughness': t.add(.06, t.mul(t.ss(a, .4, .75), .35 * dirt + .1)), 'Specular IOR Level': .8, 'Normal': t.bump(b, .25, .03)}
    return mat(name, f)
def lit(name='lit', c=(1., .50, .17), s=2.4):  # a window with a lamp behind it: curtains, a blind, a darker top
    def f(t):
        q, P, z = _wallp(t); u, w, _ = t.xyz(q); fold = t.noise(t.vec(t.mul(u, 9.), t.mul(w, .5), 0.), 1., 3., .5); big = t.noise(P, 1.1, 3., .5); gr = t.noise(P, 4., 6., .6)
        e = t.mul(t.mul(t.add(.25, t.mul(t.ss(fold, .3, .7), .75)), t.add(.2, t.mul(t.ss(big, .3, .7), 1.1))), t.ss(gr, .2, .6, .45, 1.))
        return {'Base Color': (.02, .02, .02), 'Roughness': .2, 'Emission Color': t.mix(t.ss(big, .35, .7), tuple(a * b for a, b in zip(c, (.9, .62, .4))), c), 'Emission Strength': t.mul(e, s)}
    return mat(name, f)
def water(name='water', c=(.004, .007, .007), amp=.05, sc=1.1, rough=.02, scum=0.):
    def f(t):
        P = t.pos(); Q = t.vm('MULTIPLY', P, (1., .45, 1.)); a = t.noise(Q, sc, 3., .5, .4); b = t.noise(Q, sc * 5., 3., .5); calm = t.ss(t.noise(P, .12, 3., .5), .38, .62, .25, 1.)
        sk = t.mul(t.ss(t.noise(P, 1.7, 9., .72, .5), .58, .66), scum)
        L = t.n('LightPath').outputs['Ray Length']; am = t.mul(calm, t.m('DIVIDE', amp, t.add(1., t.mul(L, .02))))
        return {'Base Color': t.mix(sk, c, (.055, .060, .030)), 'Roughness': t.add(rough, t.mul(sk, .6)), 'IOR': 1.333, 'Specular IOR Level': .62, 'Normal': t.bump(t.add(a, t.mul(b, .16)), 1., am)}
    return mat(name, f)
def ground(name='mud', c=(.085, .066, .048), c2=(.045, .036, .028), wl=0., stones=.5, leaf=.0, rough=.9, asphalt=False, green=0.):
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); a = t.noise(P, .5, 8., .65); b = t.noise(P, 5., 8., .68); g = t.noise(P, 42., 5., .65)
        col = t.mix(t.ss(a, .35, .68), c, c2); col = t.scale(col, t.add(.35, t.add(t.mul(b, .8), t.mul(g, .5)))); h = t.add(t.mul(b, .8), t.mul(g, .28))
        pb = t.n('TexVoronoi', dict(feature='F1'), Vector=P, Scale=24. if not asphalt else 95.); pd = t.ss(pb.outputs[0], .42, .12); pk = t.mul(t.mul(pd, t.ss(t.xyz(pb.outputs[1])[0], .45, .6)), stones); col = t.mix(t.mul(pk, .8), col, t.scale((.20, .185, .165), t.add(.3, t.xyz(pb.outputs[1])[1]))); h = t.add(h, t.mul(pk, .7))
        if green: gm = t.ss(t.add(t.mul(a, .5), t.mul(b, .5)), .44, .6); col = t.mix(t.mul(gm, green), col, t.scale((.040, .050, .018), t.add(.4, g)))
        if asphalt:
            cr = t.vor(t.vm('ADD', P, t.scale(t.n('TexNoise', Vector=P, Scale=2.5).outputs[1], .5)), .55, 'DISTANCE_TO_EDGE'); ck = t.ss(cr, .0, .022, 1., 0.); col = t.mix(ck, col, (.006, .006, .006)); h = t.add(h, t.mul(ck, -1.2))
        damp = t.ss(t.add(z, t.mul(b, .10)), wl + .16, wl + .05); col = t.mix(t.mul(damp, .6), col, (.012, .010, .008))
        return {'Base Color': col, 'Roughness': t.m('SUBTRACT', rough, t.mul(damp, .62)), 'Normal': t.bump(h, .6, .018 if not asphalt else .012)}
    return mat(name, f)
def bark(name='bark', c=(.085, .070, .056)):
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); Q = t.vec(t.mul(x, 7.), t.mul(y, 7.), t.mul(z, 1.5)); v = t.vor(t.vm('ADD', Q, t.scale(t.n('TexNoise', Vector=Q, Scale=1.5).outputs[1], .9)), 1.6, 'DISTANCE_TO_EDGE'); n = t.noise(Q, 3., 7., .65); a = t.noise(P, .9, 5., .6)
        r = t.ss(v, .0, .28); col = t.scale(c, t.add(.12, t.mul(t.mul(r, t.add(.5, n)), .95))); col = t.mix(t.ss(a, .5, .72, 0., .45), col, (.07, .08, .045))
        return {'Base Color': col, 'Roughness': .9, 'Normal': t.bump(t.add(r, t.mul(n, .35)), .9, .05)}
    return mat(name, f)
def leafm(name='leaf', c=(.045, .085, .022), c2=(.10, .10, .03), trans=.35, rough=.45, vein=True, sick=.25):
    """needs a UV map: u across the leaf -1..1 stored 0..1, v from stem to tip; a 'tint' colour attribute varies leaves"""
    def f(t):
        uv = t.n('UVMap').outputs[0]; u, v, _ = t.xyz(uv); P = t.pos(); tn = t.n('Attribute', dict(attribute_name='tint')).outputs['Fac']; q = t.m('ABSOLUTE', t.m('SUBTRACT', t.mul(u, 2.), 1.))
        n = t.noise(P, 14., 5., .6); col = t.mix(t.ss(tn, .2, 1.), c, c2); col = t.scale(col, t.add(.55, t.mul(n, .9)))
        mid = t.ss(q, .09, .0); w = t.m('ABSOLUTE', t.m('SINE', t.mul(t.m('SUBTRACT', v, t.mul(q, .22)), 30.))); ve = t.mul(t.ss(w, .16, .0), t.ss(q, .95, .3)); ve = t.m('MAXIMUM', mid, t.mul(ve, .6))
        if vein: col = t.mix(t.mul(ve, .45), col, (.14, .17, .07))
        brown = t.mul(t.ss(t.add(t.mul(t.noise(P, 9., 6., .7), .8), t.mul(q, .16)), .58, .70), sick); brown = t.m('MAXIMUM', brown, t.mul(t.ss(t.add(q, t.mul(n, .5)), 1.12, 1.3), sick)); col = t.mix(brown, col, (.085, .048, .018))
        nn = t.bump(t.add(t.mul(ve, -.6), t.mul(n, .3)), .5, .006)
        b = t.n('BsdfPrincipled', Base_Color=col, Roughness=t.add(rough, t.mul(brown, .4)), Normal=nn); tr = t.n('BsdfTranslucent', Color=t.mix(.6, col, (.16, .20, .03)), Normal=nn)
        return t.n('MixShader', _0=trans, _1=b.outputs[0], _2=tr.outputs[0]).outputs[0]
    return mat(name, f)
def cloth(name, c, sc=1., rough=.9):
    def f(t):
        P = t.pos(); x, y, z = t.xyz(P); a = t.noise(P, 3. * sc, 7., .65); b = t.noise(P, 22. * sc, 5., .65); w = t.add(t.m('SINE', t.mul(t.add(x, z), 900. * sc)), t.m('SINE', t.mul(t.m('SUBTRACT', z, t.add(x, y)), 900. * sc)))
        col = t.scale(c, t.add(.25, t.add(t.mul(a, .9), t.mul(b, .5)))); col = t.mix(t.ss(a, .5, .75, 0., .6), col, tuple(k * .22 for k in c))
        return {'Base Color': col, 'Roughness': rough, 'Sheen Weight': .12, 'Normal': t.bump(t.add(t.mul(b, .8), t.mul(w, .06)), .5, .006)}
    return mat(name, f)

# ---------------------------------------------------------------- meshes
class Geo:
    """collects faces per material and makes one object of each"""
    def __init__(s): s.v = {}; s.f = {}; s.M = Matrix()
    def put(s, m, v, f):
        V = np.asarray(v, float)
        if s.M != Matrix(): M = np.array(s.M); V = V @ M[:3, :3].T + M[:3, 3]
        L = s.v.setdefault(m, []); n = sum(len(a) for a in L); L.append(V); s.f.setdefault(m, []).extend([tuple(i + n for i in q) for q in f]); return s
    def at(s, loc=(0, 0, 0), rz=0, rx=0, ry=0, sc=1.): s.M = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Scale(sc, 4); return s
    def box(s, m, c, h, rz=0, rx=0, ry=0, taper=1.):
        R = np.array(Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rx, 3, 'X'))
        v = np.array([[x * h[0] * (taper if z > 0 else 1), y * h[1] * (taper if z > 0 else 1), z * h[2]] for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)]) @ R.T + np.array(c)
        return s.put(m, v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)])
    def rod(s, m, a, b, r0, r1=None, n=8, cap=True): return s.tube(m, [a, b], [r0, r1 if r1 is not None else r0], n, cap)
    def tube(s, m, P, R, n=8, cap=True):
        P = np.asarray(P, float); k = len(P); R = np.broadcast_to(R, k); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        u = np.cross(T[0], (0, 0, 1) if abs(T[0][2]) < .9 else (1, 0, 0)); V = []; a = np.arange(n) * 2 * math.pi / n
        for i in range(k):
            u = u - T[i] * np.dot(u, T[i]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(T[i], u); V.append(P[i] + R[i] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
        F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
        if cap: F += [tuple(range(n))[::-1], tuple((k - 1) * n + j for j in range(n))]
        return s.put(m, np.concatenate(V), F)
    def quad(s, m, a, b, c, d): return s.put(m, [a, b, c, d], [(0, 1, 2, 3)])
    def poly(s, m, P): return s.put(m, P, [tuple(range(len(P)))])
    def lathe(s, m, prof, c=(0, 0, 0), n=32, axis='z'):
        a = np.arange(n) * 2 * math.pi / n; V = np.concatenate([np.stack([r * np.cos(a), r * np.sin(a), np.full(n, z)], 1) for r, z in prof])
        if axis == 'y': V = V[:, [0, 2, 1]]
        if axis == 'x': V = V[:, [2, 0, 1]]
        k = len(prof); return s.put(m, V + np.array(c), [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)])
    def grid(s, m, V, nx, ny, closed=False):  # V in rows of nx
        return s.put(m, V, [(j * nx + i, j * nx + (i + 1) % nx, (j + 1) * nx + (i + 1) % nx, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx if closed else nx - 1)])
    def out(s, smooth=(), sub=(), disp=None):
        O = []
        for m in s.v:
            me = bpy.data.meshes.new(m); me.from_pydata(np.concatenate(s.v[m]), [], s.f[m]); me.materials.append(S['mats'][m]); me.update()
            o = link(bpy.data.objects.new(m, me)); O.append(o)
            if m in smooth or smooth == 'all': me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38))
            if m in sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
        s.v = {}; s.f = {}; return O
def rawmesh(name, V, F, m, smooth=True, uv=None, tint=None, sharp=None):
    V = np.asarray(V, np.float32); F = np.asarray(F, np.int32); me = bpy.data.meshes.new(name); k = F.shape[1]
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32))
    if uv is not None: L = me.uv_layers.new(name='UVMap'); L.data.foreach_set('uv', np.asarray(uv, np.float32)[F.ravel()].ravel())
    if tint is not None: A = me.attributes.new('tint', 'FLOAT', 'POINT'); A.data.foreach_set('value', np.asarray(tint, np.float32))
    me.update(calc_edges=True); me.validate()
    if smooth: me.shade_smooth()
    if sharp: me.set_sharp_from_angle(angle=math.radians(sharp))
    me.materials.append(m); return link(bpy.data.objects.new(name, me))
def copies(o, places):  # the same mesh stood in many spots: (loc, rz, scale)
    for loc, rz, sc in places: c = bpy.data.objects.new(o.name, o.data); c.location = loc; c.rotation_euler = (0, 0, rz) if not isinstance(rz, tuple) else rz; c.scale = (sc,) * 3 if not isinstance(sc, tuple) else sc; link(c)

# ---------------------------------------------------------------- land
def land(m, H, x0=-60, x1=60, y0=-3, y1=160, nx=420, ny=520, eye=(0, 0)):
    """H(x, y) -> z. Rows crowd toward the camera."""
    t = np.linspace(0, 1, ny) ** 2.6; y = y0 + (y1 - y0) * t; u = np.linspace(-1, 1, nx); u = np.sign(u) * np.abs(u) ** 1.35
    Y, U = np.meshgrid(y, u, indexing='ij'); w = np.clip((Y - y0 + 7) / (y1 - y0) * 1.6, .07, 1); X = eye[0] + U * (x1 - x0) / 2 * w; Z = H(X, Y)
    V = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(nx - 1); j = np.arange(ny - 1); J, I = np.meshgrid(j, i, indexing='ij'); a = (J * nx + I).ravel()
    return rawmesh('land', V, np.stack([a, a + 1, a + nx + 1, a + nx], 1), m)
def sheet(m, z=0., r=900): return rawmesh('sheet', [(-r, -60, z), (r, -60, z), (r, r, z), (-r, r, z)], [(0, 1, 2, 3)], m, False)
def far_trees(y=420, z=14, amp=16, s=0, w=900, jag=3.5):  # a wooded ridge, far enough off to be one dark edge
    m = plain('far', (.012, .014, .012), .95); x = np.linspace(-w, w, 5200); h = z + amp * (fbm(x * .006, x * 0 + 3.3, 4, 40 + s) - .4) * 2; h = h + jag * (fbm(x * .16, x * 0, 4, 50 + s) - .5) * 2 + jag * .7 * np.abs(vnoise(x * .55, x * 0, 60 + s) - .5)
    V = np.concatenate([np.stack([x, np.full_like(x, y), h], 1), np.stack([x, np.full_like(x, y), np.full_like(x, -20)], 1)]); n = len(x); i = np.arange(n - 1)
    return rawmesh('far', V, np.stack([i + n, i + n + 1, i + 1, i], 1), m, False)

# ---------------------------------------------------------------- growing things
def tree(loc, H=11, seed=1, spread=1., m=None, lev=5, lean=(0, 0), low=.28, dens=1., dead=True, r0=None, droop=0.):
    """a bare tree, grown outward a limb at a time until the twigs are finger thick"""
    R = np.random.RandomState(seed); m = m or bark(); V = []; F = []; n = 0
    def tube(P, Rr, k):
        nonlocal n
        P = np.array(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; a = np.arange(k) * 2 * math.pi / k
        u = np.cross(T, np.array([.31, .17, 1.]) if abs(T[0][2]) < .85 else np.array([1., .1, .2])); u /= np.linalg.norm(u, axis=1)[:, None] + 1e-9; w = np.cross(T, u)
        rr = np.array(Rr)[:, None, None]
        if k > 8: rr = rr * (1 + .13 * np.sin(a * 3 + P[:, 2:3] * .7)[:, :, None] + .08 * np.sin(a * 5 - P[:, 2:3])[:, :, None])
        q = P[:, None] + rr * (np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * w[:, None]); V.append(q.reshape(-1, 3))
        i, j = np.meshgrid(np.arange(len(P) - 1), np.arange(k), indexing='ij'); i = i.ravel(); j = j.ravel(); F.append(np.stack([i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j], 1) + n); n += len(P) * k
    def grow(p, d, L, r, l):
        N = [13, 9, 7, 6, 5, 4][l]; P = [p]; Rr = [r]; D = [d]; wob = [.10, .20, .25, .28, .30, .3][l]; up = [.05, .10, .07, .03, .0, .0][l]
        bend = R.normal(0, wob, 3)
        for i in range(N):
            bend = bend * .55 + R.normal(0, wob, 3); d = d + bend * .55 + np.array([0, 0, up - droop * (l > 1) * .12]); d = d / np.linalg.norm(d); p = p + d * L / N; P.append(p); D.append(d); f = (i + 1) / N; Rr.append(max(r * (1 - f * (.62 if l == 0 else .80)), .0035))
        if l == 0: Rr[0] *= 1.9; Rr[1] *= 1.18
        tube(P, Rr, [14, 9, 6, 4, 3, 3][l])
        if l >= lev: return
        k = int([9, 7, 6, 5, 4][l] * dens + R.rand()); a = R.rand() * 6.28; lo = low if l == 0 else .22
        for c in range(k):
            f = lo + (1 - lo) * (c + R.rand() * .8) / k; i = min(int(f * N), N - 1); g = f * N - i; q = P[i] * (1 - g) + P[i + 1] * g; a += 2.4 + R.normal(0, .35); dd = D[i]
            s = np.cross(dd, (0, 0, 1) if abs(dd[2]) < .9 else (1, 0, 0)); s /= np.linalg.norm(s); w = np.cross(dd, s); an = (math.radians(R.uniform(38, 66)) if l == 0 else math.radians(R.uniform(28, 62))) * spread
            nd = dd * math.cos(an) + (s * math.cos(a) + w * math.sin(a)) * math.sin(an); ln = L * ((.72 - .34 * f) if l == 0 else (.66 - .28 * f)) * R.uniform(.7, 1.15)
            if dead and R.rand() < .08: ln *= .3
            grow(q, nd, ln, min(Rr[i] * .78, r * (.52 if l == 0 else .58) * (1.15 - .5 * f)), l + 1)
        grow(P[-1], D[-1], L * .42, Rr[-1] * .9, min(l + 1, lev)) if l < 3 else None
    grow(np.zeros(3), np.array([lean[0], lean[1], 1.]), H * .62, r0 or H * .030, 0)
    o = rawmesh('tree', np.concatenate(V), np.concatenate(F), m); o.location = loc; return o
def grass(P, h=.28, m=None, w=.006, lean=.5, seg=3, seed=0, tint=None):
    """P: (n,3) roots. One curved blade each."""
    R = np.random.RandomState(seed); n = len(P); P = np.asarray(P); a = R.rand(n) * 6.283; hh = h * R.uniform(.4, 1.25, n); le = lean * R.uniform(.2, 1.3, n) * hh; ww = w * R.uniform(.6, 1.4, n); d = np.stack([np.cos(a), np.sin(a), 0 * a], 1); s = np.stack([-np.sin(a), np.cos(a), 0 * a], 1)
    a2 = R.rand(n) * 6.283; s = np.stack([np.cos(a2), np.sin(a2), 0 * a], 1); V = []; U = []
    for i in range(seg + 1):
        f = i / seg; c = P + d * (le * f ** 2)[:, None] + np.array([0, 0, 1.]) * (hh * (f - .22 * f ** 3 * lean))[:, None]; k = (ww * (1 - f) ** .6 + .0006)[:, None]; V += [c - s * k, c + s * k]; U += [np.tile([0, f], (n, 1)), np.tile([1, f], (n, 1))]
    V = np.stack(V, 1).reshape(-1, 3); U = np.stack(U, 1).reshape(-1, 2); k = 2 * (seg + 1); b = np.arange(n)[:, None] * k; F = np.concatenate([b + np.array([[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2]]) for i in range(seg)])
    return rawmesh('grass', V, F, m or leafm('blade', (.060, .062, .022), (.13, .105, .045), .3, .6, False, .2), uv=U, tint=np.repeat(R.rand(n) if tint is None else tint, k))
def scatter(n, H, x0, x1, y0, y1, seed=0, pw=1.8, keep=None, eye=0):
    R = np.random.RandomState(seed); y = y0 + (y1 - y0) * R.rand(n) ** pw; x = eye + (R.rand(n) - .5) * (x1 - x0) * np.clip((y - y0 + 4) / (y1 - y0) * 1.5, .06, 1); z = H(x, y); P = np.stack([x, y, z], 1)
    return P[keep(x, y, z)] if keep is not None else P
def leaves(P, N, D, L, W, m, seed=0, curl=.25, fold=.25, shape='ovate', nu=4, nv=6, tint=None, name='leaves'):
    """real leaf blades. P stems, D the way each points, N its upper side, L length, W width"""
    R = np.random.RandomState(seed); n = len(P); P = np.asarray(P, float); D = np.asarray(D, float); D = D / (np.linalg.norm(D, axis=1)[:, None] + 1e-9); N = np.asarray(N, float); N = N - D * (N * D).sum(1)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; X = np.cross(D, N); L = np.broadcast_to(L, n); W = np.broadcast_to(W, n); cu = curl * R.uniform(.3, 1.6, n); fo = fold * R.uniform(.4, 1.4, n)
    V = []; U = []
    for j in range(nv + 1):
        v = j / nv
        if shape == 'ovate': w = math.sin(math.pi * v ** .72) ** .85 if 0 < v < 1 else 0
        elif shape == 'heart': w = 1.05 * (1 - v) ** .62 * (min(1, v * 9 + .35)) if v < 1 else 0
        elif shape == 'lance': w = math.sin(math.pi * v ** .85) ** 1.1 if 0 < v < 1 else 0
        else: w = (1 - abs(2 * v - 1) ** 2.5)
        w = max(w, .015); back = -.16 * (1 - v) ** 6 if shape == 'heart' else 0
        for i in range(nu + 1):
            u = 2 * i / nu - 1; zc = -cu * v * v * L + np.abs(u) * w * W * fo + R.normal(0, .012, n) * L; b = back * (abs(u) * 1.5)
            V.append(P + D * ((v + b) * L * (1 - .25 * cu * v))[:, None] + X * (u * w * W)[:, None] + N * zc[:, None]); U.append(np.tile([(u + 1) / 2, v], (n, 1)))
    k = len(V); V = np.stack(V, 1).reshape(-1, 3); U = np.stack(U, 1).reshape(-1, 2); q = nu + 1; f = np.array([(j * q + i, j * q + i + 1, (j + 1) * q + i + 1, (j + 1) * q + i) for j in range(nv) for i in range(nu)]); F = (np.arange(n)[:, None, None] * k + f[None]).reshape(-1, 4)
    return rawmesh(name, V, F, m, uv=U, tint=np.repeat(R.rand(n) if tint is None else tint, k))
def litter(H, n, x0, x1, y0, y1, seed=3, m=None, L=.07, eye=0, pw=2.2, z=.012):  # dead leaves lying about
    R = np.random.RandomState(seed); P = scatter(n, H, x0, x1, y0, y1, seed, pw, eye=eye); P[:, 2] += z; a = R.rand(len(P)) * 6.28; D = np.stack([np.cos(a), np.sin(a), R.normal(0, .18, len(P))], 1); N = np.stack([R.normal(0, .35, len(P)), R.normal(0, .35, len(P)), np.ones(len(P))], 1)
    return leaves(P, N, D, L * R.uniform(.5, 1.4, len(P)), L * .42, m or leafm('dead', (.085, .045, .018), (.15, .085, .03), .15, .7, True, .6), seed, .35, .5, nu=2, nv=4)
_rk = {}
def rocks(P, sc, m, seed=0, name='rock'):
    import mathutils.noise as mn
    R = np.random.RandomState(seed); T = []
    for k in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.object; off = Vector((k * 7 + seed, 3, 1))
        for v in o.data.vertices: c = v.co.copy(); d = 1 + .38 * mn.noise(c * 1.1 + off) + .14 * mn.noise(c * 2.9 + off) + .04 * mn.noise(c * 8 + off); v.co = Vector((c.x * 1.15, c.y * .9, c.z * .68)) * d
        o.data.shade_smooth(); o.data.materials.append(m); o.location = (0, -500, -500); T.append(o)
    for i, p in enumerate(P): s = sc[i] if hasattr(sc, '__len__') else sc * R.uniform(.5, 1.5); c = bpy.data.objects.new(name, T[i % 4].data); c.location = p; c.rotation_euler = (R.normal(0, .3), R.normal(0, .3), R.rand() * 6.28); c.scale = (s,) * 3; link(c)
    for o in T: bpy.data.objects.remove(o)

# ---------------------------------------------------------------- lamps
def point(loc, e, c=(1., .52, .2), r=.05, halo=.0, hs=1., spot=None):
    L = bpy.data.lights.new('p', 'SPOT' if spot else 'POINT'); L.energy = e; L.color = c; L.shadow_soft_size = r; o = link(bpy.data.objects.new('p', L)); o.location = loc
    if spot: o.rotation_euler = (Vector(loc) - Vector(spot[0])).to_track_quat('Z', 'Y').to_euler(); L.spot_size = math.radians(spot[1]); L.spot_blend = .6
    if halo: S['halos'].append((tuple(loc), halo, c, hs))
    return o
def lantern(g, loc, e=14., sc=1., halo=.05, hang=False):  # a hurricane lantern: fount, burner, chimney, guard wires, hood and bail
    metal('lmet', (.05, .047, .042), .55, .4, .7); plain('flame', (1, .6, .2), emit=(1., .50, .14), es=20.)
    mat('lglass', lambda t: t.n('MixShader', _0=.12, _1=t.n('BsdfTransparent', Color=(1., .93, .82)).outputs[0], _2=t.n('BsdfGlossy', Roughness=.18, Color=(.9, .8, .6)).outputs[0]).outputs[0])
    M0 = g.M.copy(); g.at(loc, .5, sc=sc); g.lathe('lmet', [(0, 0), (.088, 0), (.092, .012), (.090, .05), (.07, .065), (.035, .072), (.034, .095), (.055, .10), (.055, .11), (0, .11)], n=28)
    g.lathe('lglass', [(.042, .11), (.058, .145), (.062, .175), (.052, .215), (.038, .25)], n=28); g.lathe('lmet', [(.036, .248), (.060, .252), (.062, .262), (.038, .285), (.038, .31), (.056, .313), (.050, .328), (0, .335)], n=28)
    g.lathe('flame', [(0, .118), (.010, .125), (.012, .138), (.007, .158), (0, .178)], n=10)
    for s in (-1, 1): g.tube('lmet', [(s * .088, 0, .03), (s * .098, 0, .08), (s * .098, 0, .26), (s * .075, 0, .30), (s * .04, 0, .30)], .006, 6)
    for z in (.15, .20): g.tube('lmet', [(.068 * math.cos(a), .068 * math.sin(a), z) for a in np.linspace(0, 6.28, 20)], .0022, 4, False)
    g.tube('lmet', [(.095 * math.cos(a), 0, .25 + (.20 if hang else .15) * math.sin(a)) for a in np.linspace(0, 3.1416, 14)], .0028, 5); g.M = M0
    p = Vector(loc) + Vector((0, 0, .15 * sc)); point(p, e, r=.02 * sc, halo=halo); return p

# ---------------------------------------------------------------- what people built
def lattice(g, m, loc, w0, w1, H, n=8, r=.06, x=True):
    M0 = g.M.copy(); g.M = M0 @ Matrix.Translation(loc); P = lambda c, z: (((w0 + (w1 - w0) * z / H) * (1, 1, -1, -1)[c]), ((w0 + (w1 - w0) * z / H) * (1, -1, -1, 1)[c]), z)
    for c in range(4): g.rod(m, P(c, 0), P(c, H), r, r, 4)
    zs = [H * (1 - (1 - i / n) ** 1.0) for i in range(n + 1)]
    for a, b in zip(zs, zs[1:]):
        for c in range(4):
            d = (c + 1) % 4; g.rod(m, P(c, b), P(d, b), r * .6, None, 4); g.rod(m, P(c, a), P(d, b), r * .5, None, 4)
            if x: g.rod(m, P(d, a), P(c, b), r * .5, None, 4)
    g.M = M0
def wire(g, m, a, b, sag=.6, r=.012, n=18): a = np.array(a, float); b = np.array(b, float); t = np.linspace(0, 1, n)[:, None]; P = a * (1 - t) + b * t; P[:, 2] -= (4 * sag * t * (1 - t))[:, 0]; g.tube(m, P, r, 5, False)
def polesline(g, pts, H=8.5, seed=0, wires=True, far=.012):
    wood('pole', (.10, .078, .058), 'z'); metal('wireb', (.01, .01, .01), .1, .7, 0); plain('insul', (.05, .035, .025), .25); R = np.random.RandomState(seed); T = []
    for i, p in enumerate(pts):
        p = np.array(p, float); q = np.array(pts[min(i + 1, len(pts) - 1)]) - np.array(pts[max(i - 1, 0)]); a = math.atan2(q[1], q[0]) + 1.5708; lx, ly = R.normal(0, .018, 2) * H; top = p + (lx, ly, H); g.rod('pole', p - (0, 0, .6), top, .16, .10, 10); d = np.array([math.cos(a), math.sin(a), 0]); E = []
        for k, z in enumerate((.5, 1.35)):
            c = top - (0, 0, z); tl = R.normal(0, .03); g.box('pole', c + np.array([0, 0, 0]), (1.15 - .2 * k, .055, .07), a, ry=tl)
            for s in (-1., -.45, .45, 1.) if k == 0 else (-.8, .8): e = c + d * s * 1.05 + (0, 0, .07 - s * tl); g.rod('insul', e, e + np.array((0, 0, .16)), .035, .025, 7); E.append(e + np.array((0, 0, .17)))
        if i % 3 == 1: g.rod('pole', top - (0, 0, 2.9) + d * .38, top - (0, 0, 1.9) + d * .38, .24, .24, 12)
        T.append(E)
    if wires:
        for a, b in zip(T, T[1:]):
            for e, f in zip(a, b): wire(g, 'wireb', e, f, R.uniform(.5, .95), far)
    return T
def window(g, x, z, w, h, mt, fr='frame', y=.16, bars=(1, 2), face=-1):  # in a wall whose outside is y=0, looking to -y
    g.quad(mt, (x - w, y, z - h), (x + w, y, z - h), (x + w, y, z + h), (x - w, y, z + h)); k = .035
    for s in (-1, 1): g.box(fr, (x + s * (w - k), y - .03, z), (k, .035, h)); g.box(fr, (x, y - .03, z + s * (h - k)), (w, .035, k))
    for i in range(1, bars[1]): g.box(fr, (x, y - .045, z - h + 2 * h * i / bars[1]), (w, .03, .03))
    for i in range(1, bars[0]): g.box(fr, (x - w + 2 * w * i / bars[0], y - .03, z), (.016, .02, h))
def wall_holes(g, m, x0, x1, z0, z1, holes, y=0., deep=.22):
    """a flat wall with rectangular openings (x, z, half w, half h) and their reveals"""
    xs = sorted({x0, x1, *[max(x0, min(x1, h[0] + s * h[2])) for h in holes for s in (-1, 1)]}); zs = sorted({z0, z1, *[max(z0, min(z1, h[1] + s * h[3])) for h in holes for s in (-1, 1)]})
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(zs, zs[1:]):
            mx, mz = (a + b) / 2, (c + d) / 2
            if any(abs(mx - h[0]) < h[2] and abs(mz - h[1]) < h[3] for h in holes): continue
            g.quad(m, (a, y, c), (b, y, c), (b, y, d), (a, y, d))
    for x, z, w, h in holes:
        a, b, c, d = x - w, x + w, z - h, z + h; g.quad(m, (a, y, c), (a, y, d), (a, y + deep, d), (a, y + deep, c)); g.quad(m, (b, y, d), (b, y, c), (b, y + deep, c), (b, y + deep, d)); g.quad(m, (a, y, d), (b, y, d), (b, y + deep, d), (a, y + deep, d)); g.quad(m, (b, y, c), (a, y, c), (a, y + deep, c), (b, y + deep, c))
BR = [((.17, .066, .045), (.10, .042, .032)), ((.13, .060, .046), (.075, .038, .030)), ((.20, .095, .060), (.13, .060, .040)), ((.115, .075, .058), (.07, .048, .040))]
def house_mats(wet=3.):
    for i, (a, b) in enumerate(BR): brick(f'brick{i}', a, b, wet=wet)
    stone('trim', (.17, .15, .13), .7, bev=.015); wood('frame', (.10, .095, .085), 'z', bev=0); glass(); lit(); lit('lit2', (1., .62, .30), 1.3); metal('iron'); wood('corn', (.075, .070, .060), 'x', bev=.01); plain('roofm', (.020, .019, .019), .9); wood('door', (.065, .035, .025), 'z'); plain('board', (.13, .10, .07), .9); stone('conc', (.19, .18, .165), .6)
def rowhouse(g, loc, rz, W=6.6, fl=3, seed=0, litp=.1, base=1.0, deep=11, gh=0., escape=False, shop=False, detail=True, boarded=.07):
    """a Troy brick row house. Front on y=0 looking to -y, x from -W/2 to W/2"""
    R = np.random.RandomState(seed * 7 + 5); M0 = g.M.copy(); g.M = M0 @ Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z'); b = f'brick{R.randint(4)}'; FH = 3.45; H = base + fl * FH + .75 + R.rand() * .5; nc = 3 if W > 5.5 else 2; cw = W / nc; dr = 0 if R.rand() < .5 else nc - 1; holes = []; arch = R.rand() < .4
    for f in range(fl):
        for c in range(nc):
            x = -W / 2 + cw * (c + .5); d = f == 0 and c == dr; hw, hh = .50, (.98 if f < fl - 1 else .82); z = base + f * FH + 1.75
            if shop and f == 0: continue
            if d: hh = 1.30; z = base + 1.30
            holes.append((x, z, hw, hh)); q = R.rand()
            if d: g.box('door', (x, .20, z - .18), (hw, .03, hh - .18)); [g.box('door', (x + s * .22, .165, z + k), (.15, .012, .38)) for s in (-1, 1) for k in (-.85, .05)]; g.quad('lit' if R.rand() < litp else 'glass', (x - hw, .19, z + hh - .36), (x + hw, .19, z + hh - .36), (x + hw, .19, z + hh), (x - hw, .19, z + hh)); g.box('frame', (x, .17, z + hh - .38), (hw, .04, .03))
            elif q < boarded: [g.box('board', (x + R.normal(0, .02), .08, z - hh + .14 + k * .28), (hw + .05, .018, .125), ry=R.normal(0, .03)) for k in range(int(hh * 2 / .28))]
            else:
                mt = ('lit' if R.rand() < .6 else 'lit2') if R.rand() < litp else ('ghost' if gh and h3r(seed, f, c) < gh else 'glass'); window(g, x, z, hw, hh, mt, bars=(2 if R.rand() < .4 else 1, 2))
                if mt == 'ghost': g.quad('ghostp', (x - hw, -.17, z - hh), (x + hw, -.17, z - hh), (x + hw, -.17, z + hh), (x - hw, -.17, z + hh)); [g.quad('ghostp', (x + s_ * hw, -.17, z - hh), (x + s_ * hw, .1, z - hh), (x + s_ * hw, .1, z + hh), (x + s_ * hw, -.17, z + hh)) for s_ in (-1, 1)]
                if mt == 'glass' and R.rand() < .5: k = R.uniform(.2, .9); g.quad('board', (x - hw, .17, z + hh - k), (x + hw, .17, z + hh - k), (x + hw, .17, z + hh), (x - hw, .17, z + hh))
            if not detail: continue
            g.box('trim', (x, -.03, z + hh + .11), (hw + .13, .07, .11)); g.box('trim', (x, -.06, z + hh + .23), (hw + .17, .10, .025))
            if not d: g.box('trim', (x, -.06, z - hh - .06), (hw + .11, .12, .055))
    if shop:
        holes.append((0, base + 1.45, W / 2 - .45, 1.15)); n = 4
        for i in range(n): x = (i + .5 - n / 2) * (W - .9) / n; window(g, x, base + 1.45, (W - .9) / n / 2, 1.15, 'lit' if R.rand() < litp * 2 else 'glass', bars=(1, 1))
        g.box('corn', (0, -.12, base + 2.95), (W / 2 - .15, .18, .26)); g.box('corn', (0, -.20, base + 3.25), (W / 2 - .1, .28, .05))
    wall_holes(g, b, -W / 2, W / 2, -2.5, H, holes)
    for s in (-1, 1): g.quad(b, (s * W / 2, 0, -2.5), (s * W / 2, deep, -2.5), (s * W / 2, deep, H + .1), (s * W / 2, 0, H + .1))
    g.quad('roofm', (-W / 2, 0, H), (W / 2, 0, H), (W / 2, deep, H - .5), (-W / 2, deep, H - .5)); g.quad(b, (-W / 2, deep, -2), (W / 2, deep, -2), (W / 2, deep, H), (-W / 2, deep, H))
    g.box('trim', (0, -.05, base - .15), (W / 2, .06, .10))
    if detail:
        cz = H - .30; g.box('corn', (0, -.16, cz), (W / 2, .20, .11)); g.box('corn', (0, -.28, cz + .15), (W / 2 + .03, .34, .05)); g.box('corn', (0, -.33, cz + .23), (W / 2 + .05, .40, .035)); g.box('corn', (0, -.05, cz - .55), (W / 2, .07, .05)); n = int(W / .62)
        for i in range(n): x = (i + .5 - n / 2) * W / n; g.box('corn', (x, -.15, cz - .28), (.07, .15, .17)); g.box('corn', (x, -.09, cz - .44), (.055, .08, .07))
        x = -W / 2 + cw * (dr + .5)
        for i in range(5): g.box('trim', (x, -.45 - i * .30, (base - .05) * (1 - i / 5) / 2 - .6), (.78, .45 if i == 0 else .16, (base - .05) * (1 - i / 5) / 2 + .6))
        for s in (-1, 1): g.tube('iron', [(x + s * .74, -.3, base + .85), (x + s * .74, -.7, base + .85), (x + s * .74, -1.9, .95), (x + s * .74, -1.95, .05)], .022, 6); [g.rod('iron', (x + s * .74, -.5 - i * .36, base * (1 - i / 4.4) - .05), (x + s * .74, -.5 - i * .36, base + .83 - i * .25), .011, None, 5) for i in range(5)]
        g.rod('iron', (W / 2 - .12, -.08, -1), (W / 2 - .12, -.08, H - .6), .05, None, 7)
    for i in range(1 + R.randint(2)): x = R.uniform(-.35, .35) * W; y = R.uniform(1.5, deep - 2); h = R.uniform(.7, 1.3); g.box(b, (x, y, H + h * .5 - .2), (.45, .32, h * .5 + .2)); g.box('trim', (x, y, H + h), (.52, .39, .06)); [g.rod('roofm', (x + s * .18, y, H + h), (x + s * .18, y, H + h + .35), .09, .08, 8) for s in (-1, 1)]
    if escape:
        for f in range(1, fl):
            z = base + f * FH + .55; x = 0 if nc == 2 else (cw * .5 * (1 if dr == 0 else -1)); w = cw * .98; g.box('iron', (x, -.50, z), (w, .48, .02)); [g.tube('iron', [(x - w, 0, z + k), (x - w, -.97, z + k), (x + w, -.97, z + k), (x + w, 0, z + k)], .016, 5) for k in (.5, .95)]
            for i in range(19): u = x - w + 2 * w * i / 18; g.rod('iron', (u, -.97, z), (u, -.97, z + .95), .008, None, 4)
            if f > 1: [g.rod('iron', (x - w * .7, -.35 - s * .45, z - FH), (x + w * .55, -.35 - s * .45, z), .018, None, 5) for s in (0, 1)]; [g.box('iron', (x - w * .7 + w * 1.25 * i / 11, -.57, z - FH + FH * i / 11), (.10, .22, .008)) for i in range(1, 11)]
    g.M = M0; return H
def h3r(a, b, c): return float(_h(np.int64(a * 7 + 3), np.int64(b * 5 + c * 11), 77))
def street(g, seed=0, half=7.5, n=14, y0=-8, litp=.10, base=1., skip=(), esc=(2, 7), fl=None, gh=0.):  # two rows facing each other down +y
    R = np.random.RandomState(seed)
    for s in (-1, 1):
        y = y0
        for i in range(n):
            W = R.choice([5.2, 6.4, 6.6, 7.4]); f = (fl or [2, 3, 3, 4])[R.randint(4)]
            if (s, i) not in skip: rowhouse(g, (s * (half + R.uniform(0, .25)), y + W / 2, 0), -s * math.pi / 2, W, f, seed * 31 + i * 2 + (s > 0), litp, base, gh=gh, escape=i in esc, shop=R.rand() < .18, detail=y < 75)
            y += W + .01
def gable(g, loc, rz, hx, hy, ez, rh, wall, roof, lits=.3, seed=0, win=(.5, .8), gap=2.3, door=True, over=.35, zc=None, fw='frame', trim='trim'):
    """a plain building with a pitched roof, ridge along y; gable end faces -y"""
    R = np.random.RandomState(seed + 99); M0 = g.M.copy(); g.M = M0 @ Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z'); zc = zc or ez * .55; M1 = g.M.copy()
    for side in range(4):
        L = hx if side % 2 == 0 else hy; D = hy if side % 2 == 0 else hx; g.M = M1 @ Matrix.Rotation(side * math.pi / 2, 4, 'Z') @ Matrix.Translation((0, -D, 0)); k = max(1, int((2 * L - .8) / gap)); H = []
        for i in range(k):
            x = (i + .5 - k / 2) * (2 * L - .6) / k; dr = door and side == 0 and i == k // 2
            if dr: H.append((x, 1.05, .5, 1.05)); g.box('door', (x, .14, 1.05), (.5, .03, 1.05)); continue
            H.append((x, zc, *win)); window(g, x, zc, *win, 'lit' if R.rand() < lits else 'glass', fw, .14, (2, 3)); g.box(trim, (x, -.04, zc - win[1] - .05), (win[0] + .1, .09, .045)); g.box(trim, (x, -.02, zc + win[1] + .07), (win[0] + .1, .05, .07))
        wall_holes(g, wall, -L, L, -1.5, ez, H, deep=.16)
        if side % 2 == 0: g.poly(wall, [(-L, 0, ez), (L, 0, ez), (0, 0, ez + rh)])
    g.M = M1; t = math.atan2(rh, hx); w = (hx + over) / math.cos(t)
    for s in (-1, 1): g.box(roof, (s * (hx + over) / 2, 0, ez + rh - (hx + over) / 2 * math.tan(t) + .09), (w / 2 + .03, hy + over, .06), ry=s * t); g.box(trim, (s * (hx + over) / 2, -hy - over, ez + rh - (hx + over) / 2 * math.tan(t) + .02), (w / 2, .03, .12), ry=s * t)
    g.M = M0
def car(loc, rz=0, c=(.10, .12, .11), seed=0, rust=.35, tilt=(0, 0), flat=True, lights=False, kind='sedan'):
    """a worn 1980s saloon or wagon, skinned from stations along its length; nose to +x"""
    nm = f'car{seed}'; paint(nm, c, rust); glass('carglass', (.012, .014, .015), .8); plain('rubber', (.018, .017, .016), .85); metal('chrome', (.35, .34, .32), .35, .3, .9); plain('tail', (.12, .010, .008), .25); plain('headl', (.28, .28, .26), .15); plain('under', (.006, .006, .006), .95)
    g = Geo()
    # body: cross sections, half width at sill / waist / shoulder, heights
    X = [-2.42, -2.36, -2.1, -1.5, -.9, -.2, .5, 1.1, 1.75, 2.15, 2.36, 2.42]; top = [.70, .86, .91, .93, .93, .93, .93, .93, .89, .84, .78, .62]; bot = [.42, .33, .26, .22, .20, .20, .20, .20, .22, .26, .34, .42]; wd = [.76, .84, .88, .90, .91, .91, .91, .91, .89, .86, .80, .70]; V = []; k = 14
    for x, t, b, w in zip(X, top, bot, wd):
        half = [(0, b), (w * .72, b), (w * .95, b + .07), (w, b + (t - b) * .38), (w, b + (t - b) * .66), (w * .955, t - .035), (w * .86, t), (0, t + .025)]; ring = half + [(-a, z) for a, z in half[-2:0:-1]]; V += [(x, a, z) for a, z in ring]
    g.grid(nm, V, 14, len(X), True); g.poly(nm, V[:14][::-1]); g.poly(nm, V[-14:])
    # cabin
    wag = kind == 'wagon'; C = [(-1.78 if not wag else -2.28, .90, .78), (-1.12 if not wag else -2.02, 1.37, .62), (.02, 1.41, .64), (.30, 1.37, .62), (1.02, .91, .79)]
    roofz = [(x, z, w) for x, z, w in C[1:4]]; V = [(x, s * w, z + (.03 if s == 0 else 0)) for x, z, w in roofz for s in (-1, -.5, 0, .5, 1)]; g.grid(nm, V, 5, 3); V2 = [(x, y, z - .035) for x, y, z in V]; g.grid('under', V2, 5, 3)
    A, B, _, D, E = C; q = .012
    for s in (-1, 1):
        g.rod(nm, (A[0], s * A[2], A[1] - .02), (B[0], s * B[2], B[1] - .01), .045, .035, 6); g.rod(nm, (E[0], s * E[2], E[1] - .02), (D[0], s * D[2], D[1] - .01), .035, .03, 6); g.rod(nm, (B[0], s * B[2], B[1] - .01), (D[0], s * D[2], D[1] - .01), .03, None, 6)
        for x in ((-.42,) if not wag else (-.42, -1.35)): g.rod(nm, (x, s * .795, .91), (x + .03, s * .645, 1.39), .035, .03, 6)
        g.quad('carglass', (A[0], s * A[2] * .985, .90), (E[0], s * E[2] * .985, .90), (D[0], s * D[2] * .985, D[1]), (B[0], s * B[2] * .985, B[1]))
        g.box('chrome', (0, s * .918, .60), (1.95, .006, .016)); [g.box('under', (x, s * .912, .62), (.004, .004, .27)) for x in (-1.15, -.42, .92)]; [g.box('chrome', (x, s * .915, .79), (.07, .014, .014)) for x in (-.95, .18)]; g.box(nm, (.86, s * .96, .98), (.05, .09, .055))
    g.quad('carglass', (E[0], -E[2], E[1]), (E[0], E[2], E[1]), (D[0], D[2], D[1]), (D[0], -D[2], D[1])); g.quad('carglass', (A[0], A[2], A[1]), (A[0], -A[2], A[1]), (B[0], -B[2], B[1]), (B[0], B[2], B[1]))
    for s, x in ((1, 2.43), (-1, -2.44)): g.box('chrome', (x + s * .02, 0, .47), (.06, .84, .065)); g.box('under', (x + s * .01, 0, .38), (.05, .8, .05))
    for s in (-1, 1): g.box('headl', (2.40, s * .55, .665), (.03, .15, .062)); g.box('chrome', (2.385, s * .55, .665), (.03, .17, .08)); g.box('tail', (-2.405, s * .60, .69), (.03, .18, .07))
    g.box('under', (2.395, 0, .665), (.03, .36, .07)); [g.box('chrome', (2.42, 0, .62 + i * .03), (.012, .35, .005)) for i in range(4)]; g.box('headl', (-2.43, 0, .64), (.01, .16, .05))
    for x in (-1.42, 1.48):
        for s in (-1, 1):
            z = .31 if not flat or (x + s) % 2 < 1 else .27; g.lathe('under', [(0, -.06), (.40, -.06), (.40, .035)], (x, s * .875, .36), 28, 'y'); g.lathe('rubber', [(.20, s * .11), (.30, s * .115), (.325, s * .07), (.325, -s * .09), (.2, -s * .1)], (x, s * .80, z), 28, 'y'); g.lathe('chrome', [(0, s * .08), (.06, s * .085), (.08, s * .05), (.17, s * .055), (.205, s * .10)], (x, s * .80, z), 20, 'y')
    O = g.out(smooth='all')
    e = link(bpy.data.objects.new('car', None)); e.location = loc; e.rotation_euler = (tilt[0], tilt[1], rz)
    for o in O: o.parent = e
    return e
def rail(g, x, y0, y1, z=.0, gauge=.72, ties=True, seed=0):
    metal('railm', (.20, .18, .16), .55, .28, .9); wood('tie', (.075, .058, .042), 'x'); R = np.random.RandomState(seed)
    for s in (-1, 1): c = x + s * gauge; g.box('railm', (c, (y0 + y1) / 2, z + .15), (.036, (y1 - y0) / 2, .018)); g.box('railm', (c, (y0 + y1) / 2, z + .09), (.010, (y1 - y0) / 2, .05)); g.box('railm', (c, (y0 + y1) / 2, z + .035), (.07, (y1 - y0) / 2, .01))
    if ties: [g.box('tie', (x + R.normal(0, .04), y0 + i * .62, z - .03 + R.normal(0, .01)), (1.28, .115, .07), rz=R.normal(0, .02)) for i in range(int((y1 - y0) / .62))]
def fence(g, f, x0, x1, step=2.4, seed=0, H=1.25, wires=3):  # f(x) -> (y, z)
    wood('post', (.11, .09, .07), 'z'); metal('fwire', (.05, .045, .04), .8, .6, .5); R = np.random.RandomState(seed); P = []
    for i in range(int((x1 - x0) / step) + 1): x = x0 + i * step; y, z = f(x); a, b = R.normal(0, .07, 2); g.rod('post', (x, y, z - .5), (x + a, y + b, z + H + R.normal(0, .06)), .065, .05, 8); P.append((np.array((x, y, z)), np.array((a, b, 0))))
    for (p, a), (q, b) in zip(P, P[1:]):
        for k in range(wires): t = .35 + .55 * k / max(1, wires - 1); h = H * t; s = R.uniform(.02, .12); A = p + a * t + (0, 0, h); B = q + b * t + (0, 0, h); wire(g, 'fwire', A, B, s, .006, 10); [g.rod('fwire', A * (1 - u) + B * u - np.array((0, 0, 4 * s * u * (1 - u) - .03)), A * (1 - u) + B * u - np.array((0, 0, 4 * s * u * (1 - u) + .03)) + np.array((.02, .02, 0)), .004, None, 3) for u in np.linspace(.06, .94, 11)]
def lamp_post(g, loc, H=4.2, on=0., m='iron'):  # an old globe street lamp
    metal('iron'); plain('globe', (.30, .29, .26), .25) if not on else plain('globel', (.3, .25, .2), .3, emit=(1., .6, .28), es=9. * on); M0 = g.M.copy(); g.M = M0 @ Matrix.Translation(loc)
    g.lathe(m, [(.20, -.3), (.20, .12), (.15, .20), (.14, .55), (.10, .62), (.075, .8), (.055, H - .5), (.085, H - .42), (.05, H - .36), (.05, H - .2), (.12, H - .12), (.13, H)], n=14); g.lathe('globel' if on else 'globe', [(.11, H), (.20, H + .10), (.235, H + .24), (.19, H + .40), (.08, H + .48), (0, H + .49)], n=20); g.lathe(m, [(.10, H + .46), (.05, H + .53), (.02, H + .62), (0, H + .66)], n=10); g.M = M0
    if on: p = Vector(loc) + Vector((0, 0, H + .24)); point(p, 60 * on, r=.2, halo=.10 * on)

# ---------------------------------------------------------------- the camera and the negative
def shot(eye, at, fov=46, focus=None, fstop=0., roll=0., tall=False):
    c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); o.location = eye; q = (Vector(at) - Vector(eye)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q @ Matrix.Rotation(roll, 3, 'Z').to_quaternion()).to_euler()
    c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(fov) * 1.; c.clip_end = 3000; c.clip_start = .02; bpy.context.scene.camera = o; S['eye'] = tuple(eye)
    if focus: c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop or 2.8
    return o
def air(loc, half, d=.02, g=.45, c=(.9, .92, 1.)):  # real dust in the air, for rooms where light falls through holes
    m = bpy.data.materials.new('air'); m.use_nodes = True; m.node_tree.nodes.clear(); t = NT(m.node_tree); v = t.n('VolumeScatter', Color=c, Density=d, Anisotropy=g); o = t.n('OutputMaterial'); t.put(o.inputs[1], v.outputs[0]); k = Geo(); S['mats']['air'] = m; k.box('air', loc, half); return k.out()

# ---------------------------------------------------------------- plants you could name
class Plants:
    """collects stems and leaf blades for a whole bed, then makes one mesh of each kind"""
    def __init__(s, seed=0): s.g = Geo(); s.L = {}; s.R = np.random.RandomState(seed); plain('stem', (.050, .075, .026), .6); plain('woody', (.075, .055, .035), .85); plain('terra', (.20, .082, .045), .9); plain('soilp', (.022, .015, .010), .95); plain('tomato', (.34, .030, .012), .28, **{'Subsurface Weight': .1, 'Subsurface Radius': (.02, .01, .005)}); plain('tomatog', (.16, .20, .05), .3); plain('cane', (.17, .13, .07), .8)
    def leaf(s, kind, p, d, n, l, w): s.L.setdefault(kind, []).append((*p, *d, *n, l, w))
    def pot(s, p, r=.15, h=.26): s.g.lathe('terra', [(0, 0), (r * .70, 0), (r * .94, h * .78), (r * 1.06, h * .78), (r * 1.08, h), (r * .97, h), (r * .93, h * .86)], p, 24); s.g.lathe('soilp', [(r * .95, h * .86), (r * .5, h * .90), (0, h * .91)], p, 18); return np.array(p, float) + (0, 0, h * .88)
    def arc(s, p, a, l, rise, droop, n=9):  # a stalk that leaves at an angle and bows over
        t = np.linspace(0, 1, n)[:, None]; o = np.array([math.cos(a), math.sin(a), 0]); return np.asarray(p) + o * l * t + np.array([0, 0, 1.]) * (rise * t - droop * t ** 2.2)
    def compound(s, kind, p, a, l, k=4, lw=.42, rise=.35, droop=.5):  # a tomato leaf: toothed leaflets in pairs and one at the end
        R = s.R; C = s.arc(p, a, l, l * rise, l * droop); s.g.tube('stem', C, np.linspace(.0042, .0015, len(C)), 4, False); T = np.gradient(C, axis=0)
        for i in range(k):
            f = .30 + .62 * i / k; j = f * (len(C) - 1); c = C[int(j)] * (1 - j % 1) + C[min(int(j) + 1, len(C) - 1)] * (j % 1); t = T[int(j)] / np.linalg.norm(T[int(j)]); sd = np.cross(t, (0, 0, 1)); sd /= np.linalg.norm(sd) + 1e-9; n = np.cross(sd, t)
            for q in (-1, 1): L = l * (.34 - .10 * abs(f - .55)) * R.uniform(.8, 1.2); s.leaf(kind, c, sd * q * .9 + t * .55 + np.array((0, 0, -.25)) + R.normal(0, .12, 3), n + R.normal(0, .15, 3), L, L * lw)
        t = T[-1] / np.linalg.norm(T[-1]); s.leaf(kind, C[-1], t + np.array((0, 0, -.2)), np.cross(np.cross(t, (0, 0, 1)), t), l * .42, l * .42 * lw)
    def tomato(s, p, H=1.1, fruit=5):  # on a cane, tied, laden
        R = s.R; p = np.array(p, float); s.g.rod('cane', p, p + (R.normal(0, .03), R.normal(0, .03), H * 1.12), .007, .006, 6); n = 12; t = np.linspace(0, 1, n); w = R.rand() * 6; C = p + np.stack([.03 * np.sin(t * 9 + w), .03 * np.cos(t * 8 + w), t * H], 1); s.g.tube('stem', C, np.linspace(.011, .004, n), 6); a = R.rand() * 6.28; k = int(H * 15)
        for i in range(k): f = .10 + .9 * i / k; c = C[int(f * (n - 1))]; a += 2.4; s.compound('tom', c, a, R.uniform(.24, .36) * (1.12 - .55 * f), 4, .46, R.uniform(.1, .45), R.uniform(.35, .7))
        for i in range(fruit):
            f = R.uniform(.25, .75); c = C[int(f * (n - 1))]; b = R.rand() * 6.28; q = c + (math.cos(b) * .09, math.sin(b) * .09, -.04); s.g.tube('stem', [c, (c + q) / 2 + (0, 0, .03), q + (0, 0, .03)], .0025, 4, False)
            for _ in range(R.randint(1, 4)): r = R.uniform(.018, .034); e = q + R.normal(0, .022, 3); s.g.lathe('tomato' if R.rand() < .6 else 'tomatog', [(r * math.sin(x) * 1.08, -r * math.cos(x) * (.92)) for x in np.linspace(0, math.pi, 9)], e, 12)
    def fern(s, p, l=.6, k=17):
        R = s.R; a = R.rand() * 6
        for i in range(k):
            a += 2.4; f = i / k; L = l * R.uniform(.75, 1.1) * (1 - .25 * f); C = s.arc(p, a, L * (.95 - .45 * f), L * (.55 + .55 * f), L * (.75 - .25 * f), 12); s.g.tube('stem', C, np.linspace(.0035, .0010, 12), 4, False); T = np.gradient(C, axis=0); N = 22
            for j in range(N):
                u = .10 + .90 * j / N; x = u * 11; c = C[int(x)] * (1 - x % 1) + C[min(11, int(x) + 1)] * (x % 1); t = T[int(x)] / np.linalg.norm(T[int(x)]); sd = np.cross(t, (0, 0, 1)); sd /= np.linalg.norm(sd) + 1e-9; n = np.cross(sd, t); w = L * .26 * math.sin(math.pi * min(1, u * .93 + .10)) ** .8 + .006
                for q in (-1, 1): s.leaf('fern', c, sd * q + t * .38 + np.array((0, 0, -.18)), n, w, L * .020)
    def broad(s, p, l=.55, k=8, kind='broad', size=.36, w=.40, up=.9):  # big-leaved: aroids, hostas
        R = s.R; a = R.rand() * 6
        for i in range(k):
            a += 2.4; f = i / k; L = l * R.uniform(.7, 1.15); C = s.arc(p, a, L * (.75 - .45 * f), L * up * (.7 + .6 * f), L * .18, 8); s.g.tube('stem', C, np.linspace(.0085, .0045, 8), 6, False); o = np.array([math.cos(a), math.sin(a), 0]); z = size * R.uniform(.65, 1.15); dr = R.uniform(-.75, -.1); s.leaf(kind, C[-1], o + np.array((0, 0, dr)) + R.normal(0, .12, 3), np.array((0, 0, 1.)) + o * .55 + R.normal(0, .12, 3), z, z * w)
    def strap(s, p, l=1.3, k=9, w=.07):  # banana and canna: long blades from the crown
        R = s.R; a = R.rand() * 6; s.g.rod('stem', p, np.array(p) + (0, 0, l * .45), .035, .022, 8)
        for i in range(k): a += 2.4; o = np.array([math.cos(a), math.sin(a), 0]); f = i / k; s.leaf('strap', np.array(p) + (0, 0, l * .25 + l * .2 * f), o * (.75 - .5 * f) + np.array((0, 0, .7 + .5 * f)), np.array((0, 0, 1.)) - o * .6, l * R.uniform(.6, 1.), l * w * 1.5)
    def vine(s, C, size=.10, step=.065, kind='vine'):  # climbing or hanging along a curve
        R = s.R; C = np.asarray(C, float); s.g.tube('woody', C, .005, 4, False); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); d = 0; a = R.rand() * 6
        while d < L[-1]: c = np.array([np.interp(d, L, C[:, i]) for i in range(3)]); a += 2.1 + R.normal(0, .5); o = np.array([math.cos(a), math.sin(a), 0]); q = c + o * .05 + (0, 0, .01); s.g.rod('stem', c, q, .0015, None, 3, False); z = size * R.uniform(.5, 1.25); s.leaf(kind, q, o * .7 + np.array((0, 0, -.9)) + R.normal(0, .2, 3), o + np.array((0, 0, .6)) + R.normal(0, .2, 3), z, z * .46); d += step * R.uniform(.5, 1.5)
    def tray(s, c, nx=5, ny=9, sp=.075):  # seedlings
        R = s.R; c = np.array(c, float); s.g.box('woody', c + (0, 0, .035), (nx * sp / 2 + .02, ny * sp / 2 + .02, .035)); s.g.box('soilp', c + (0, 0, .066), (nx * sp / 2, ny * sp / 2, .008))
        for i in range(nx):
            for j in range(ny):
                if R.rand() < .15: continue
                p = c + ((i + .5 - nx / 2) * sp, (j + .5 - ny / 2) * sp, .07) + np.append(R.normal(0, .006, 2), 0); h = R.uniform(.05, .12); s.g.rod('stem', p, p + (0, 0, h), .0016, None, 4, False); a = R.rand() * 6
                for k in range(4): a += 1.57; o = np.array([math.cos(a), math.sin(a), 0]); s.leaf('tom', p + (0, 0, h - .02 * (k > 1)), o + np.array((0, 0, .25)), (0, 0, 1), R.uniform(.03, .055), .013)
    def flowers(s, p, n=3, H=.75):  # white lilies on leafy stems
        R = s.R
        for _ in range(n):
            a = R.rand() * 6.28; h = H * R.uniform(.7, 1.1); C = s.arc(p, a, h * .22, h, 0, 8); s.g.tube('stem', C, .0045, 5, False); b = R.rand() * 6
            for i in range(22): b += 2.4; c = C[min(7, int(i / 22 * 7.5))]; o = np.array([math.cos(b), math.sin(b), 0]); s.leaf('strap', c + (0, 0, .03 * (i % 3)), o + np.array((0, 0, .55)), np.array((0, 0, 1.)) - o * .4, .13 * (1.2 - i / 30), .012)
            f = np.array([math.cos(a), math.sin(a), .25]); u = np.cross(f, (0, 0, 1)); u /= np.linalg.norm(u); w = np.cross(u, f)
            for i in range(6): t = i * 1.047; o = u * math.cos(t) + w * math.sin(t); s.leaf('petal', C[-1], f * .9 + o * .75, f - o * .7, .12, .028)
    def out(s):
        leafm('tom', (.055, .115, .026), (.110, .135, .034), .40, .55); leafm('fern', (.055, .120, .025), (.105, .140, .035), .42, .55, False); leafm('broad', (.036, .095, .028), (.075, .130, .036), .32, .28, True, .15); leafm('strap', (.050, .110, .030), (.105, .135, .040), .42, .35, False, .4); leafm('vine', (.045, .095, .028), (.115, .110, .032), .38, .45, True, .3); leafm('petal', (.42, .40, .35), (.38, .34, .28), .35, .5, False, .25)
        sh = dict(tom=('ovate', .35, .3), fern=('lance', .25, .2), broad=('heart', .30, .22), strap=('lance', .55, .45), vine=('heart', .25, .2), petal=('lance', .75, .35)); s.g.out(smooth='all')
        for k, a in s.L.items(): a = np.array(a); big = k in ('broad', 'strap', 'petal'); leaves(a[:, :3], a[:, 6:9], a[:, 3:6], a[:, 9], a[:, 10], S['mats'][k], 5, sh[k][1], sh[k][2], sh[k][0], 6 if big else (2 if k == 'fern' else 4), 10 if big else (3 if k == 'fern' else 5), name=k)

# ---------------------------------------------------------------- people, carved as fields and skinned
def vcap(P, a, b, ra, rb=None): a = np.array(a); b = np.array(b); rb = ra if rb is None else rb; d = b - a; h = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - h[..., None] * d, axis=-1) - (ra + (rb - ra) * h)
def vell(P, c, r): q = (P - np.array(c)) / np.array(r); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)
def vbox(P, c, h, r=.03, rz=0): q = P - np.array(c); q = np.stack([q[..., 0] * math.cos(rz) + q[..., 1] * math.sin(rz), -q[..., 0] * math.sin(rz) + q[..., 1] * math.cos(rz), q[..., 2]], -1); q = np.abs(q) - np.array(h) + r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def vmin(a, b, k=.05): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def carve(name, f, lo, hi, vx, m, loc=(0, 0, 0), rz=0, parent=None):
    from skimage.measure import marching_cubes
    ax = [np.arange(a, b + vx, vx) for a, b in zip(lo, hi)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = f(P); v, F, _, _ = marching_cubes(D, 0, spacing=(vx,) * 3); o = rawmesh(name, v + np.array(lo), F[:, ::-1], m); o.location = loc; o.rotation_euler = (0, 0, rz); return o
def folds(P, k=5., zk=1.1, amp=.02, s=0, o=3):  # cloth hangs in ridges that run down and wander
    a = np.arctan2(P[..., 1], P[..., 0]); return amp * (fbm(a * k + .6 * np.sin(P[..., 2] * 3 + s), P[..., 2] * zk + s, o, s) - .5) * 2
def wanderer(loc, rz, seed=0, pose=0):  # seen from behind: long coat, hood, a loaded pack, a rifle slung over it. faces +y
    co = cloth('coat', (.060, .050, .038)); pk = cloth('pack', (.070, .068, .042), 1.2); bd = cloth('bedroll', (.115, .085, .060)); lt = plain('leather', (.050, .028, .016), .55); bt = plain('boot', (.022, .018, .015), .5); k = dict(loc=loc, rz=rz)
    def coat(P):
        z = P[..., 2]; r = np.interp(z, [.18, .55, .95, 1.15, 1.38, 1.5], [.33, .275, .215, .225, .22, .12]); q = np.hypot(P[..., 0] / 1.12, P[..., 1] * 1.18); d = np.maximum(q - r, np.maximum(.20 + .03 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 5) - z, z - 1.52)) * .8
        d = vmin(d, vell(P, (0, 0, 1.43), (.245, .135, .10)), .07); d = d + folds(P, 3.2, .7, .030, 2) * np.clip((1.25 - z) * 1.2, .15, 1)
        for s, e, h in ((-1, (-.335, .03, 1.10), (-.34, .16, .86)), (1, (.335, .05, 1.14), (.30, .26, .98))): sh = (s * .225, 0, 1.40); A = vcap(P, sh, e, .085, .072); A = vmin(A, vcap(P, e, h, .070, .060), .03); d = vmin(d, A + .012 * (fbm(P[..., 2] * 14, P[..., 0] * 9 + P[..., 1] * 9, 3, 5) - .5) * 2, .045)
        return d
    carve('coat', coat, (-.5, -.45, .12), (.5, .45, 1.6), .0125, co, **k)
    hood = lambda P: np.maximum(vmin(vell(P, (0, .01, 1.66), (.125, .145, .155)), vcap(P, (0, -.03, 1.50), (0, .0, 1.58), .135, .12), .07) + .010 * (fbm(P[..., 0] * 14, P[..., 2] * 9, 3, 8) - .5) * 2, -vell(P, (0, .17, 1.65), (.085, .11, .11))); carve('hood', hood, (-.2, -.25, 1.35), (.2, .22, 1.87), .009, co, **k)
    def pack(P):
        d = vbox(P, (0, -.26, 1.19), (.175, .115, .27), .07); d = vmin(d, vbox(P, (0, -.385, 1.08), (.115, .05, .115), .035), .015)
        for s in (-1, 1): d = vmin(d, vbox(P, (s * .20, -.25, 1.06), (.05, .07, .13), .035), .015)
        return vmin(d, vbox(P, (0, -.27, 1.46), (.185, .135, .055), .05), .01) + .012 * (fbm(P[..., 0] * 9 + P[..., 1] * 5, P[..., 2] * 11, 4, 3) - .5) * 2
    carve('pack', pack, (-.3, -.5, .85), (.3, -.08, 1.58), .0095, pk, **k); carve('roll', lambda P: np.maximum(np.hypot(P[..., 1] + .27, P[..., 2] - 1.60) - .085, np.abs(P[..., 0]) - .25) + .006 * np.sin(np.arctan2(P[..., 1] + .27, P[..., 2] - 1.6) * 3 + np.hypot(P[..., 1] + .27, P[..., 2] - 1.6) * 160), (-.28, -.4, 1.48), (.28, -.14, 1.72), .009, bd, **k)
    g = Geo(); g.at(loc, rz); metal('gun', (.03, .03, .032), .25, .35, .8); wood('stock', (.11, .055, .028), 'z')
    for s in (-1, 1): g.tube('leather', [(s * .10, -.37, 1.50), (s * .105, -.395, 1.3), (s * .10, -.44, 1.14), (s * .10, -.44, 1.0)], .010, 6); g.tube('leather', [(s * .14, -.18, 1.52), (s * .145, -.27, 1.695), (s * .14, -.365, 1.6), (s * .14, -.36, 1.5)], .010, 6); g.rod('boot', (s * .11, .02, .05), (s * .11, .0, .34), .062, .075, 12); g.box('boot', (s * .11, .06, .05), (.052, .135, .05))
    a, b = np.array((.30, -.36, .78)), np.array((.10, -.42, 2.02)); d = (b - a) / np.linalg.norm(b - a); g.rod('gun', a + d * .45, b, .012, .010, 8); g.rod('stock', a + d * .02, a + d * .34, .045, .026, 8); g.rod('stock', a + d * .34, a + d * .82, .026, .020, 8); g.box('gun', a + d * .44, (.018, .030, .10), ry=-.16); g.tube('leather', [a + d * .16, a + d * .4 + (-.06, -.02, 0), a + d * .78], .007, 5); g.out(smooth='all')

def pane(name='pane', dirt=.5, tint=(.80, .88, .82)):  # old thin glass: lets light straight through, mirrors a little, algae and lime gathered low
    def f(t):
        P = t.pos(); a = t.noise(P, 1.3, 8., .68); b = t.noise(P, 11., 6., .65); x, y, z = t.xyz(P); run = t.noise(t.vec(t.mul(x, 5.), t.mul(y, 5.), t.mul(z, .4)), 1., 6., .6); k = t.mul(t.ss(t.add(t.mul(a, .6), t.mul(run, .4)), .40, .70), dirt); k = t.mul(k, t.add(.45, b))
        fr = t.n('Fresnel', IOR=1.45).outputs[0]; cl = t.n('MixShader', _0=t.mul(fr, .8), _1=t.n('BsdfTransparent', Color=tint).outputs[0], _2=t.n('BsdfGlossy', Color=(.9, .9, .9), Roughness=.05, Normal=t.bump(t.noise(P, 1.5, 2., .5), .3, .03)).outputs[0]).outputs[0]
        dr = t.n('MixShader', _0=.55, _1=t.n('BsdfDiffuse', Color=(.085, .095, .060)).outputs[0], _2=t.n('BsdfTranslucent', Color=(.16, .19, .11)).outputs[0]).outputs[0]; return t.n('MixShader', _0=k, _1=cl, _2=dr).outputs[0]
    return mat(name, f, False)
def _fromwater(t):  # 1 only for a ray that left the water's face
    lp = t.n('LightPath'); ge = t.n('NewGeometry'); z0 = t.add(t.xyz(ge.outputs['Position'])[2], t.mul(t.xyz(ge.outputs['Incoming'])[2], lp.outputs['Ray Length'])); return t.mul(lp.outputs['Is Glossy Ray'], t.m('LESS_THAN', t.m('ABSOLUTE', t.m('SUBTRACT', z0, S.get('wl', 0.))), .06))
def ghost(name='ghost', c=(1., .52, .18), s=9.):  # Troy's oldest oddity: the windows are dark, and lit in the water
    def f(t):
        q, P, z = _wallp(t); u, w, _ = t.xyz(q); fold = t.noise(t.vec(t.mul(u, 8.), t.mul(w, .5), 0.), 1., 3., .5); big = t.noise(P, .9, 3., .5); a = t.noise(P, 1.4, 7., .65)
        e = t.mul(t.add(.35, t.ss(fold, .3, .7, 0., .7)), t.add(.35, t.ss(big, .3, .7))); return {'Base Color': (.02, .024, .026), 'Roughness': t.add(.06, t.mul(t.ss(a, .4, .75), .2)), 'Specular IOR Level': .8, 'Normal': t.bump(t.noise(P, .9, 2., .5), .25, .03), 'Emission Color': c, 'Emission Strength': t.mul(t.mul(e, s), _fromwater(t))}
    return mat(name, f)
def ghostp(c=(1., .50, .16), s=5.):  # the same light standing just proud of the wall, there only for the water
    def f(t): P = t.pos(); k = t.add(.35, t.ss(t.noise(P, 1.6, 3., .5), .3, .7)); return t.n('MixShader', _0=_fromwater(t), _1=t.n('BsdfTransparent').outputs[0], _2=t.n('Emission', Color=c, Strength=t.mul(k, s)).outputs[0]).outputs[0]
    return mat('ghostp', f, False)
def liftbridge(g, y, x0=-9, x1=27, zd=9, ht=33, span=9.5, far=70, up=0.):  # the Green Island lift bridge: two towers and the span between, set across the view
    metal('steel', (.045, .052, .055), .55, .55, .5); stone('pier', (.17, .165, .15), .6, .7)
    def truss(a, b, z, h=5.2, n=8, d=5.):
        for s in (0, d):
            for k in (0, h): g.box('steel', ((a + b) / 2, y + s, z + k), ((b - a) / 2, .20, .26))
            for i in range(n + 1):
                x = a + (b - a) * i / n; g.box('steel', (x, y + s, z + h / 2), (.13, .13, h / 2))
                if i < n: x2 = a + (b - a) * (i + 1) / n; up_ = i % 2 == 0; g.rod('steel', (x, y + s, z + (0 if up_ else h)), (x2, y + s, z + (h if up_ else 0)), .13, None, 4); g.rod('steel', (x, y + s, z + h / 2), (x2, y + s, z + h / 2), .06, None, 4)
        for i in range(n + 1): x = a + (b - a) * i / n; g.box('steel', (x, y + d / 2, z + h), (.10, d / 2, .12)); g.box('steel', (x, y + d / 2, z), (.14, d / 2, .2))
        g.box('steel', ((a + b) / 2, y + d / 2, z + .1), ((b - a) / 2, d / 2, .12)); [g.rod('steel', (a, y + s, z + 1.3), (b, y + s, z + 1.3), .03, None, 4) for s in (0, d)]
    for x in (x0, x1):
        g.box('pier', (x, y + 2.5, zd / 2 - 3), (2.6, 4.2, zd / 2 + 2)); g.box('pier', (x, y + 2.5, zd - .9), (3., 4.6, .35)); lattice(g, 'steel', (x, y + .4, zd), 1.7, 1.25, ht - zd, 9, .20); lattice(g, 'steel', (x, y + 4.8, zd), 1.7, 1.25, ht - zd, 9, .20); g.box('steel', (x, y + 2.6, ht + .2), (2.1, 4.1, .35)); g.box('steel', (x, y + 2.6, ht + 1.4), (1.5, 1.4, 1.0))
        for s in (.9, 4.3): g.lathe('steel', [(0, -.22), (1.55, -.22), (1.62, 0), (1.55, .22), (0, .22)], (x, y + s, ht + 1.9), 26, 'x')
    truss(x0 + 1.9, x1 - 1.9, zd + up); truss(x0 - far, x0 - 1.9, zd, n=14); truss(x1 + 1.9, x1 + far, zd, n=14)
    for x in (x0 - 24, x0 - 50, x1 + 24, x1 + 50): g.box('pier', (x, y + 2.5, zd / 2 - 3), (1.5, 3.4, zd / 2 + 2.6))
def dock(g, x0, x1, y0, y1, z=.55, along='y', w=.19, seed=0, posts=True):  # planks across, stringers under, piles at the edges
    wood('plank', (.15, .115, .082), 'x' if along == 'y' else 'y', wet=.45, pl=w * 1.06 if False else 0); wood('pile', (.085, .066, .048), 'z', bev=0); R = np.random.RandomState(seed); L = (y1 - y0) if along == 'y' else (x1 - x0); n = int(L / (w * 1.07))
    for i in range(n):
        o = (i + .5) * L / n
        if R.rand() < .02: continue
        j = R.normal(0, .035); q = R.normal(0, .005); t = R.normal(0, .008); g.box('plank', ((x0 + x1) / 2 + j, y0 + o, z + q) if along == 'y' else (x0 + o, (y0 + y1) / 2 + j, z + q), ((x1 - x0) / 2, w / 2, .022) if along == 'y' else (w / 2, (y1 - y0) / 2, .022), rz=t, ry=R.normal(0, .004))
    for s in (.12, .5, .88): g.box('pile', (x0 + (x1 - x0) * s, (y0 + y1) / 2, z - .13), (.055, L / 2, .10)) if along == 'y' else g.box('pile', ((x0 + x1) / 2, y0 + (y1 - y0) * s, z - .13), (L / 2, .055, .10))
def pile(g, x, y, top, r=.12, seed=0): R = np.random.RandomState(int(seed + x * 13 + y * 7) % 9999); g.tube('pile', [(x, y, -2), (x + R.normal(0, .02), y, .3), (x + R.normal(0, .03), y + R.normal(0, .02), top - .05), (x + R.normal(0, .03), y, top)], [r * 1.05, r, r * .96, r * .78], 14)
def sailboat(loc, rz, seed=0, L=7.5, c=(.30, .29, .26), roll=0., pitch=0., mast=10.):
    nm = f'hull{seed % 3}'; paint(nm, c, .18, .4); paint('boot%d' % (seed % 3), (.10, .03, .025), .3); wood('teak', (.13, .095, .065), 'x'); metal('alu', (.30, .30, .29), .12, .4, .7); glass(); cloth('sail', (.19, .17, .145)); metal('rig', (.10, .10, .10), .2, .4, .5); g = Geo(); n = 15; k = 13; V = []
    for j in range(n):
        t = j / (n - 1); x = (t - .5) * L; w = 1.25 * math.sin(math.pi * min(1, (1.03 - t) * .74 + .0)) ** .8 if t < 1 else 0; w = 1.25 * (1 - max(0, (t - .38) / .62) ** 2.1) * (.80 + .2 * min(1, t / .35)); sh = .62 + .30 * max(0, t - .4) ** 1.5 * 2; dp = .55 * (1 - abs(2 * t - .9) ** 2.6)
        for i in range(k): a = (i / (k - 1) - .5) * 2; f = abs(a); y = w * f ** .55 * (1 if a > 0 else -1); z = -dp + (sh + dp) * f ** 2.3; V.append((x + .25 * (z + .2) * max(0, t - .6), y, z))
    g.grid(nm, V, k, n); g.put(nm, V[:k], [tuple(range(k))]); D = [V[j * k + i] for j in range(n) for i in (0, k - 1)]; g.put(nm, [(a, b * .985, c_ - .03) for a, b, c_ in D], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n - 1)])
    for s in (0, k - 1): g.tube('teak', [V[j * k + s] for j in range(n)], .035, 6)
    g.box(nm, (.35, 0, .82), (1.35, .68, .20), taper=.90); g.box(nm, (-.9, 0, .78), (.3, .6, .17), taper=.9); [g.box('glass', (.35 + x, s * .655, .84), (.30, .012, .07)) for s in (-1, 1) for x in (-.8, 0, .8)]; g.box('teak', (-2.2, 0, .50), (.8, .55, .03)); M = (.55, 0, 1.0)
    g.rod('alu', M, (.45, 0, mast), .062, .045, 10); g.rod('alu', (.5, 0, 1.75), (-2.7, 0, 1.70), .045, .04, 8); R = np.random.RandomState(seed); T = np.linspace(0, 1, 26); g.tube('sail', [(.35 - 2.9 * t, .03 * math.sin(t * 20), 1.90 + .02 * math.sin(t * 31)) for t in T], [.10 + .035 * abs(math.sin(t * 17)) for t in T], 10)
    for e in ((3.7, 0, .95), (-3.65, 0, .7)): g.rod('rig', (.45, 0, mast - .1), e, .009, None, 4)
    for s in (-1, 1): g.rod('alu', (.5, 0, mast * .55), (.5, s * .55, mast * .55 + .05), .018, None, 5); g.tube('rig', [(.45, 0, mast - .2), (.5, s * .55, mast * .55 + .05), (.4, s * 1.15, .75)], .008, 4, False); g.rod('rig', (.5, 0, mast * .55), (.4, s * 1.12, .75), .008, None, 4); [g.rod('alu', (x, s * (1.12 - .12 * max(0, x)), .65), (x, s * (1.12 - .12 * max(0, x)), 1.25), .012, None, 5) for x in (-3, -1.8, -.6, .6, 1.8)]; g.tube('rig', [(x, s * (1.12 - .12 * max(0, x)), 1.24) for x in (-3, -1.8, -.6, .6, 1.8)], .006, 4, False)
    O = g.out(smooth='all'); e = link(bpy.data.objects.new('boat', None)); e.location = loc; e.rotation_euler = (roll, pitch, rz)
    for o in O: o.parent = e
