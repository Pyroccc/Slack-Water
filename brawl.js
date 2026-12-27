// Slack Water: close work. Parrying, knives worth choosing between, and picking your next piece of cover.

/* ---------- knives ---------- */
// dmg is the swing, pelt and rare are added to the odds when you skin something
const BLADES = { knife: { dmg: 44, pelt: .03, rare: .002 }, shiv: { dmg: 34, pelt: 0, rare: 0 }, hookk: { dmg: 40, pelt: .08, rare: .01 }, skinner: { dmg: 38, pelt: .16, rare: .03 }, hoofk: { dmg: 52, pelt: .06, rare: .02 }, trench: { dmg: 64, pelt: 0, rare: 0 }, machete: { dmg: 74, pelt: .02, rare: 0 } };
Object.assign(ITEMS, {
  shiv: { name: 'Lath nail shiv', kg: .15, val: 60, t: 'gear', cond: 1, d: 'A flattened nail in a rag grip. Better than hands.' },
  hookk: { name: 'Carpet-layer\'s hook', kg: .25, val: 340, t: 'gear', cond: 1, d: 'Curved to lift an edge without cutting what is under it.' },
  skinner: { name: 'Furrier\'s skinner', kg: .3, val: 980, t: 'gear', cond: 1, d: 'Made for one job and very good at it.' },
  hoofk: { name: 'Farrier\'s hoof knife', kg: .35, val: 720, t: 'gear', cond: 1, d: 'Wheelwright steel. Cuts horn, so it cuts anything.' },
  trench: { name: 'Cordon trench knife', kg: .55, val: 860, t: 'gear', cond: 1, d: 'Brass knuckles on a long blade. No use on a pelt.' },
  machete: { name: 'Towpath machete', kg: .8, val: 1500, t: 'gear', cond: 1, d: 'For canal reeds, once.' }
});
const isBlade = k => !!BLADES[k], bladeNote = k => `${BLADES[k].dmg} damage. +${Math.round(BLADES[k].pelt * 100)}% pelts, +${+(BLADES[k].rare * 100).toFixed(1)}% rare parts.`;
const MKB = (blade, grip, d, extra = '') => () => pa(d, blade) + pa(d.replace(/^M(\S+) (\S+)/, 'M$1 $2'), '#ffffff10') + pa('M7 13h20v9H7z', grip) + ln('M11 13v9M16 13v9M21 13v9', '#0006', 1.4) + extra;
Object.assign(ART, { shiv: MKB('#9a9690', '#8b7f6a', 'M27 15l34 1-34 5z'), hookk: MKB('#b9b6ae', '#6b4a32', 'M27 14h14q20 1 24 17q-9-8-24-9H27z'), skinner: MKB('#c9c6bd', '#a77a48', 'M27 12h10q24-8 32 8q-6 12-24 9q-8-1-18-7z', ln('M40 24q14 4 24-3', '#fff6', 1.5)), hoofk: MKB('#a9aeb0', '#4a3324', 'M27 14l30-1q12 0 10 9-7-5-14-1l-26 1z', ln('M57 13q9 1 8 7', '#5a5f61', 2)), trench: MKB('#8f9496', '#b08a3a', 'M27 13l38 3 6 2-6 2-38 3z', pa('M7 22h20v6H7z', '#8a6a2a') + [10, 15, 20, 25].map(x => ci(x, 26, 1.8, '#17120c')).join('')), machete: MKB('#b3b2aa', '#3b2c22', 'M27 12l40-3q8 8 4 15l-44-2z', ln('M29 20l40 2', '#fff7', 1.5)) });
for (const k in BLADES) if (k !== 'knife') { SIZE[k] = [2, 1]; MATK[k] = 'blade'; } ITEMS.knife.d = 'The one most people carry. For melee and skinning.';
RECIPES.push({ out: 'shiv', n: 1, tool: 0, need: { scrap: 3, cloth: 1 } }, { out: 'hookk', n: 1, tool: 1, need: { scrap: 14, wood: 2, wire: 1 } }, { out: 'hoofk', n: 1, tool: 2, need: { scrap: 24, wood: 3, shoe: 1 } }, { out: 'skinner', n: 1, tool: 2, need: { knife: 1, scrap: 14, rib: 2 } });
const sharps = () => G.inv.filter(i => isBlade(i.k) && i.cond >= 1), bestSkinner = () => sharps().sort((a, b) => BLADES[b.k].pelt * 3 + BLADES[b.k].rare - BLADES[a.k].pelt * 3 - BLADES[a.k].rare || b.cond - a.cond)[0]; // the hardest hitter fights, the finest edge skins
const rareBlade = () => pick(['hookk', 'hookk', 'hoofk', 'trench', 'trench', 'skinner', 'machete']);

/* ---------- parry ---------- */
const PARW = .52, PARSTUN = .85, PARX = { lark: 1.05, spindle: 1.08, wader: 1.1, toll: 1.13, fitter: 1.15, stoker: 1.18, mule: 1.2 }; let parCd = 0, meT = -9, parPose = 0;
function clawMe(e, m = 1) { if (e.safe > 0) return; const part = pick(['legs', 'legs', 'torso', 'arms']); hits.push({ a: Math.atan2(e.y - G.y, e.x - G.x), l: .9 }); hurtMe(beastDmg(e) * m * (e.k === 'lark' ? .8 : 1), part, .55, 'a ' + BEASTS[e.k].name); }
function rearUp(e) { // the first bite, then every third, comes with a green flash you can turn aside
  if (!PARX[e.k]) return 0; e.nb = (e.nb || 0) + 1; if ((e.nb - 1) % 3) return 0; e.par = PARW; e.leap = e.wind = e.chg = 0; e.bite = PARW + BEASTS[e.k].cd * .8; biteT = PARW + .08; if (AC?.state === 'running' && G.vol) { layerT(AC.currentTime, 1560, .22, .16, 'triangle', 2350); layerT(AC.currentTime + .05, 3120, .16, .06, 'sine'); }
  if (!(G.parT > 2) && !(rearUp.t > tick)) { G.parT = (G.parT || 0) + 1; rearUp.t = tick + 20; note(padLive ? 'Green flash: tap RB twice to parry.' : coarse ? 'Green flash: tap Melee twice to parry.' : 'Green flash: press V twice to parry.', 5); } return 1;
}
function tryParry() {
  if (parCd > 0 || !G || G.dead || !running) return; const T = ents.filter(e => e.par > 0 && hyp(e.x - G.x, e.y - G.y) < e.r + 80); if (!T.length) { parCd = .65; return; } parPose = .25; parCd = .15;
  for (const e of T) { const a = Math.atan2(e.y - G.y, e.x - G.x); G.ang = a; e.par = 0; e.safe = .3; e.stag = e.stun = PARSTUN; e.bite = Math.max(PARSTUN + .25, e.bite || 0); e.cd = Math.max(e.cd, PARSTUN + .4); e.leap = e.wind = e.chg = 0; e.x += Math.cos(a) * (e.k === 'mule' ? 9 : 24); e.y += Math.sin(a) * (e.k === 'mule' ? 9 : 24); collide(e, e.r); wave(e.x, e.y, '#7dffa0', .9); for (let i = 0; i < 9; i++) fx.push({ t: 'em', x: (e.x + G.x) / 2, y: (e.y + G.y) / 2, z: 34, vx: R(-140, 140), vy: R(-140, 140), l: R(.2, .5) }); }
  slowT = Math.max(slowT, .09); shake = Math.min(9, shake + 5); buzz(45); foley('bell', .7); foley('metal', 1.1); G.parN = (G.parN || 0) + 1; G.parT = 9;
}
{ const m0 = melee; melee = () => { const now = performance.now() / 1000, dbl = now - meT < .34; meT = now; if (dbl) { meT = -9; tryParry(); if (parPose > 0) return; } m0(); }; }
{ const g0 = gritTick; gritTick = dt => { g0(dt); parCd = Math.max(0, parCd - dt); parPose = Math.max(0, parPose - dt); for (const e of ents) { if (e.safe > 0) e.safe -= dt; if (e.stun > 0) e.stun -= dt; if (e.par > 0) { e.stag = Math.max(e.stag || 0, .08); if (hyp(e.x - G.x, e.y - G.y) > e.r + 14) { const v = 125 * dt; e.x += Math.cos(e.ang) * v; e.y += Math.sin(e.ang) * v; collide(e, e.r); } if (hyp(e.x - G.x, e.y - G.y) > 1) e.ang = Math.atan2(G.y - e.y, G.x - e.x); e.par -= dt; if (e.par <= 0) { e.par = 0; if (e.hp > 0 && hyp(e.x - G.x, e.y - G.y) < e.r + 78) { const q = Math.min(40, Math.max(0, hyp(e.x - G.x, e.y - G.y) - e.r - 12)); e.x += Math.cos(e.ang) * q; e.y += Math.sin(e.ang) * q; collide(e, e.r); clawMe(e, PARX[e.k]); } } } } coverTick(dt); }; }
{ const c0 = creature; creature = (e, L) => c0(e, e.par > 0 && (!SET.flash || Math.sin((PARW - e.par) * 24) > -.3) ? [L[0] * .45 + .1, L[1] * 1.1 + 1.25, L[2] * .5 + .3] : L); }
function drawParry(e) { const f = 1 - e.par / PARW, p = iso(e.x, e.y, { lark: 26, mule: 66, wader: 62, toll: 62, stoker: 66, fitter: 58 }[e.k] || 34), s = 9 + Math.sin(Math.min(1, f * 1.6) * 3.14) * 11; X.save(); X.translate(p[0], p[1]); X.rotate(f * .8); X.fillStyle = '#b6ffc8'; X.strokeStyle = '#0d3a1c'; X.lineWidth = 1.5; X.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .24 : s, a = i * .7854; i ? X.lineTo(Math.cos(a) * r, Math.sin(a) * r) : X.moveTo(r, 0); } X.closePath(); X.stroke(); X.fill(); X.restore(); X.strokeStyle = '#7dffa0'; X.lineWidth = 3; X.globalAlpha = .9; X.beginPath(); X.ellipse(...iso(e.x, e.y, 2), (e.r + 26) * (1 - f * .55), (e.r + 26) * (1 - f * .55) * .55, 0, 0, 7); X.stroke(); X.globalAlpha = 1; }
function drawStun(e) { const p = iso(e.x, e.y, { mule: 64, wader: 60, toll: 62, stoker: 64, fitter: 58 }[e.k] || 30); X.fillStyle = '#ffe9a0'; for (let i = 0; i < 3; i++) { const a = tick * 7 + i * 2.09; X.beginPath(); X.arc(p[0] + Math.cos(a) * 11, p[1] + Math.sin(a) * 4, 2, 0, 7); X.fill(); } }

/* ---------- arrows over the next piece of cover ---------- */
let COVS = [], covT = 0, covSel = -1; const COVR = 290;
function findSpots() {
  const T = cross || target; if (!T) return []; let tx = T.x, ty = T.y; const d0 = hyp(tx - G.x, ty - G.y) || 1; if (d0 < 330) { tx = G.x + (tx - G.x) / d0 * 330; ty = G.y + (ty - G.y) / d0 * 330; } const O = [];
  for (const s of LOWS) { if (s.t === 'tree') continue; const cx = s.x + s.w / 2, cy = s.y + s.h / 2; if (Math.abs(cx - G.x) > COVR + 40 || Math.abs(cy - G.y) > COVR + 40) continue; const dx = cx - tx, dy = cy - ty, d = hyp(dx, dy) || 1, ux = dx / d, uy = dy / d, t = Math.min(s.w / 2 / (Math.abs(ux) || 1e-6), s.h / 2 / (Math.abs(uy) || 1e-6)) + 15, x = cx + ux * t, y = cy + uy * t, q = hyp(x - G.x, y - G.y);
    if (q > COVR || q < 34 || blockedAt(x, y) || O.some(o => hyp(o.x - x, o.y - y) < 48) || nearSnags().some(n => live(n) && hyp(n.x - x, n.y - y) < SNAGS[n.k].r + 14) || !coverOf(x, y, tx, ty, true)) continue; let ok = 1; for (let k = 14; k < q - 6 && ok; k += 9) if (blockedAt(G.x + (x - G.x) / q * k, G.y + (y - G.y) / q * k)) ok = 0; const [sx, sy] = toScreen(x, y, 34); if (sx < 20 || sy < 20 || sx > vw - 20 || sy > vh - 20 || (sy < 135 && (sx < 260 || sx > vw - 270))) continue; if (ok) O.push({ x, y, q }); }
  return O.sort((a, b) => a.q - b.q).slice(0, 5);
}
function coverTick(dt) { if (!stance || snapTo) { if (COVS.length) COVS = []; covSel = -1; covT = 0; return; } covT -= dt; if (covT <= 0) { covT = .3; const s = COVS[covSel]; COVS = findSpots(); covSel = s ? COVS.findIndex(c => hyp(c.x - s.x, c.y - s.y) < 30) : -1; if (COVS.length && !G.covT) { G.covT = 1; note(padLive ? 'Arrows mark cover nearby. LB picks one, A goes to it.' : 'Arrows mark cover nearby. Tap one to slide in behind it.', 6); } } }
function goCover(c) { if (!c) return; snapTo = { x: c.x, y: c.y, l: c.q / 235 + .5, v: 250 }; COVS = []; covSel = -1; steady = 0; foley('cloth', 1); buzz(18); }
const covAt = (sx, sy) => { let b = null, bd = 32; for (const c of COVS) { const p = toScreen(c.x, c.y, 34), d = hyp(p[0] - sx, p[1] - sy); if (d < bd) { bd = d; b = c; } } return b; };
addEventListener('pointerdown', e => { if (e.target !== cv || !stance || !running || !COVS.length) return; const c = covAt(lx(e), ly(e)); if (!c) return; e.stopImmediatePropagation(); e.preventDefault(); goCover(c); }, true);
function nextCover() { if (!COVS.length) return; covSel = (covSel + 1) % COVS.length; foley('cloth', .3); }
{ const d0 = drawCross; drawCross = () => { if (stance && running) COVS.forEach((c, i) => { const [x, y0] = toScreen(c.x, c.y, 34), y = y0 + Math.sin(tick * 4 + i) * 4, on = i === covSel, s = on ? 13 : 10; X.fillStyle = on ? '#ffe07a' : '#f4ecdd'; X.strokeStyle = '#17100e'; X.lineWidth = 3; X.lineJoin = 'round'; X.beginPath(); X.moveTo(x - s, y - s * .8); X.lineTo(x + s, y - s * .8); X.lineTo(x, y + s * .9); X.closePath(); X.stroke(); X.fill(); }); d0(); }; }
{ const e0 = extraDraw; extraDraw = (Q, vis) => { e0(Q, vis); for (const e of ents) if ((e.par > 0 || e.stun > 0) && vis(e.x, e.y)) Q.push([e.x + e.y + 40, 7, () => e.par > 0 ? drawParry(e) : drawStun(e)]); }; }

/* ---------- a sharp eye ---------- */
PERKS.per[1] = '1% more damage with guns. In shooting stance, sense enemies 7 m further off. Hear creatures and gunfire from further away.';
