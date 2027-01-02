// Slack Water: shadows with a shape. Everyone's own outline, seen from the lamp, laid along the ground: crisp at the feet, longer and fainter the further it falls.
const SHC = new Map(),
  SHW = 116,
  SHF = 0.8,
  SHR = 0.75;
const BLOBS = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true }),
    q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, 'rgba(4,3,6,.78)');
  q.addColorStop(0.45, 'rgba(4,3,6,.52)');
  q.addColorStop(1, 'rgba(4,3,6,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
  return c;
})();
const SHT = document.createElement('canvas');
SHT.getContext('2d', { willReadFrequently: true });
const SHP = [];
function outline(e, a) {
  // the figure as the light sees it, in black, fading toward the head
  const me = e === G,
    man = me || e.man,
    rel = Math.round((((e.ang || 0) - a - 2.3562) / 6.2832) * 16) & (LV > 1 ? 15 : 14),
    wk = me ? moving > 8 : (e.go || 0) > 0.06 || (!man && (e.rl || 0) > 8),
    ph = wk ? ((((Math.round(((e.step || 0) / 12 / 6.2832) * 6) % 6) + 6) % 6) * 8) / 6 : 0,
    cr = man ? Math.round((me ? Math.max(crouch, POSE.d) : e.sit ? 1 : e.cr || 0) * 2) : 0,
    gk = me
      ? POSE.k || (mel && mel.kind !== 'bash')
        ? 0
        : gun()?.k
      : man
        ? (e.role && e.fix) || e.warm
          ? 0
          : e.g?.k
        : 0,
    aim = me ? stance || !!target : !!e.tgt;
  const k = man
    ? [
        'm',
        me ? 1 : 0,
        me ? G.suit?.k : e.suit,
        (me ? G.head?.k : e.hat) ? 1 : 0,
        me ? G.back?.k : 0,
        gk,
        aim | 0,
        cr,
        ph,
        rel,
        e.sit | 0
      ].join()
    : ['b', e.k, ph, rel, e.fall ? 1 : 0].join();
  let c = SHC.get(k);
  if (c) {
    SHC.delete(k);
    SHC.set(k, c);
    return c;
  }
  if (SHC.budget <= 0 || lateOn()) return null;
  SHC.budget--;
  const t0 = performance.now();
  if (SHC.size > 220) {
    const f = SHC.keys().next().value;
    SHP.push(SHC.get(f));
    SHC.delete(f);
  }
  const S = !man && (e.k === 'mule' || e.k === 'wader') ? SHW * 1.7 : SHW,
    n = Math.ceil(S * SHR),
    t = SHT,
    g = fresh(t, n),
    oX = X,
    oM = M0,
    oL = LITO;
  X = g;
  M0 = [SHR, n / 2, n * SHF];
  upright();
  try {
    if (man)
      person(0, 0, {
        ang: (rel / 16) * 6.2832,
        step: (ph / 8) * 6.2832 * 12,
        mv: wk ? 0.8 : 0,
        f: me ? G.f : e.f,
        suit: me ? G.suit?.k : e.suit,
        hat: me ? G.head?.k : e.hat,
        me: me ? 1 : 0,
        pk: me ? G.back?.k : 0,
        gun: gk,
        aim,
        cr: cr / 2,
        sit: e.sit,
        L: [1, 1, 1],
        wound: 0,
        seed: 1
      });
    else {
      LITO = 1;
      creature(
        {
          ...e,
          x: 0,
          y: 0,
          ang: (rel / 16) * 6.2832,
          step: (ph / 8) * 6.2832 * 12,
          hurt: 0,
          wind: 0,
          leap: 0,
          vent: 0,
          run_: 0,
          dz: 0,
          fall: 0
        },
        [1, 1, 1]
      );
    }
  } catch (e_) {
    oops(e_, 'shade');
  } finally {
    X = oX;
    M0 = oM;
    LITO = oL;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#040306';
  g.fillRect(0, 0, n, n);
  const m = Math.max(10, n >> 1),
    o = SHP.pop() || document.createElement('canvas'),
    h = (o.getContext('2d', { willReadFrequently: true }), fresh(o, m));
  h.imageSmoothingQuality = 'high';
  h.globalAlpha = 0.34;
  for (const [dx, dy] of [
    [0, 0],
    [-0.7, 0],
    [0.7, 0],
    [0, -0.7],
    [0, 0.7]
  ])
    h.drawImage(t, dx, dy, m, m);
  h.globalAlpha = 1;
  h.globalCompositeOperation = 'destination-in';
  const q = h.createLinearGradient(0, m * SHF, 0, m * 0.12);
  q.addColorStop(0, '#000');
  q.addColorStop(0.55, '#000d');
  q.addColorStop(1, '#0007');
  h.fillStyle = q;
  h.fillRect(0, 0, m, m);
  o.S = S;
  SHC.set(k, o);
  BKT += performance.now() - t0;
  return o;
}
let shN = 0;
function castShadows(L, FL) {
  shN = (shN + 1) % (beatNow() < 12 ? 3 : 2);
  SHC.budget = shN && running && !LOADING ? 0 : 1; // the people themselves are painted on the frames between
  const many = L.length > 9;
  const night = isNight(),
    sun = ((G.t / 60 - 12) / 12) * 2.2 - 0.9,
    open_ = !G.in,
    day = open_ && !night ? 0.74 * (1 - (G.wx?.rain || 0) * 0.45) * (1 + (G.wx?.sun || 0) * 0.3) : 0,
    kx = 1 / (Math.SQRT2 * K);
  for (const e of L) {
    const r = e.r || 12,
      hz = hill(e.x, e.y);
    X.save();
    if (hz) flat(hz);
    X.globalAlpha = 1;
    X.drawImage(BLOBS, e.x - r * 1.75, e.y - r * 1.75, r * 3.5, r * 3.5);
    if (e.k === 'vacant' || !castOn()) {
      X.restore();
      continue;
    }
    const src = [];
    if (G.lamp && e !== G) {
      const d = hyp(e.x - G.x, e.y - G.y);
      if (d < 280 && d > 16) src.push([G.x, G.y, d, 0.95 * (1 - d / 420)]);
    }
    for (const l of FL)
      if ((l.on ?? 1) > 0.3) {
        const d = hyp(l.x - e.x, l.y - e.y);
        if (d < 250 && d > 8) src.push([l.x, l.y, d, 0.9 * (1 - d / 330)]);
      }
    src.sort((a, b) => b[3] - a[3]);
    if (src.length > 1 && (many || LV < 2 || (e !== G && src[1][3] < 0.3))) src.length = 1;
    else if (src.length > 2) src.length = 2;
    if (!src.length) src.push([0, 0, 0, day > 0.05 ? day : open_ ? 0.4 : 0.5, open_ ? sun : -0.8]);
    for (const [x, y, d, al, fix] of src) {
      const a = fix ?? Math.atan2(e.y - y, e.x - x),
        fresh_ = e === G || !e._sh || !(tick - e._shT < 0.22 && tick >= e._shT),
        c = (fresh_ && outline(e, a)) || e._sh;
      if (!c) continue;
      if (e !== G && fresh_) {
        Object.defineProperty(e, '_sh', { value: c, writable: true, configurable: true });
        Object.defineProperty(e, '_shT', { value: tick, writable: true, configurable: true });
      }
      const len = fix !== undefined ? 46 + Math.abs(G.t / 60 - 12) * 7 : clamp(38 + d * 0.34, 42, 118),
        ky = len / (60 * ZS),
        S = c.S,
        p = a + Math.PI / 2,
        m = X.getTransform();
      X.globalAlpha = Math.min(0.9, al * 1.2);
      X.transform(Math.cos(p) * kx, Math.sin(p) * kx, -Math.cos(a) * ky, -Math.sin(a) * ky, e.x, e.y);
      X.drawImage(c, -S / 2, -S * SHF, S, S);
      X.setTransform(m);
    }
    X.restore();
  }
  X.globalAlpha = 1;
}
// ---------- what you pick up goes where it belongs
const QKIND = [
  ['bandage', 'dband'],
  ['kit', 'trauma'],
  ['aspirin', 'antib'],
  ['bread', 'stew', 'roast'],
  ['water', 'coffee']
]; // slots 1 to 5
{
  let had = null,
    who = null,
    t = 0;
  const tally = () => {
    const o = {};
    for (const L of QKIND) for (const k of L) o[k] = count(k);
    return o;
  };
  const fill = () => {
    const now = tally();
    if (who !== G) {
      who = G;
      had = now;
      return;
    }
    if (SET.autoq !== 0 && !SCH)
      for (let n = 0; n < 5; n++) {
        const q = G.quick[n];
        if (q && count(q) > 0) continue;
        const k = QKIND[n].find(k => now[k] > (had[k] || 0) && !G.quick.some((o, i) => o === k && i !== n));
        if (k && k !== q) {
          G.quick[n] = k;
          stats();
          if (!$('#panel').hidden && !view && tab === 'pack') render();
        }
      }
    had = now;
  };
  stepWorld.after(dt => {
    t -= dt;
    if (t < 0) {
      t = 0.4;
      fill();
    }
  });
  const c0 = closePanel;
  closePanel = () => {
    c0();
    if (G && !G.dead) fill();
  };
  startWorld.after(() => {
    who = null;
  });
}
$('#gearm').addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-gr="aqon"],[data-gr="aqoff"]');
    if (!b) return;
    e.stopImmediatePropagation();
    setS('autoq', b.dataset.gr === 'aqon' ? 1 : 0);
    foley('dial', 0.5);
    drawGear();
  },
  true
);
