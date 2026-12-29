// Slack Water: how much a faction puts up with. Stray shots in a fight wear their patience down; an unprovoked one turns them at once.
const FEUD = 180;
let fought = -99,
  tempT = -9,
  tempN = 0;
const inFight = e =>
  (tick - fought < 6 && tick >= fought) ||
  [target, cross?.e, LAZ.on && LAZ.foe].some(q => q && q !== e && isFoe(q)) ||
  ents.some(q => q !== e && isFoe(q) && q.tgt === P0 && hyp(q.x - G.x, q.y - G.y) < 900);
function feud(f) {
  // the whole faction, not only whoever saw it
  (G.feud ??= {})[f] = FEUD;
  (G.temper ??= {})[f] = 0;
  rep(f, -10);
  for (const o of ents)
    if (o.man && o.f === f && !o.crew && !o.fix && o.hp > 0 && hyp(o.x - G.x, o.y - G.y) < 700) {
      o.tgt = P0;
      o.mem = 6;
      o.lx = G.x;
      o.ly = G.y;
    }
  note(`${FACTIONS[f].name} ${/s$/.test(FACTIONS[f].name) ? 'have' : 'has'} turned on you.`, 6);
  foley('bell', 0.5);
  buzz(60);
}
function wronged(e, dmg) {
  // true if they let it go
  if (hostile(e.f)) {
    if (!isOut(e.f) && G.feud?.[e.f] > 0) G.feud[e.f] = FEUD;
    return false;
  }
  if (e.mad > 0) {
    rep(e.f, -2);
    return false;
  }
  if (!inFight(e)) {
    feud(e.f);
    return false;
  }
  if (Math.abs(tick - tempT) > 0.3) {
    tempT = tick;
    tempN = 0;
  }
  const add = (lineOf(e) ? 0.3 : 1) * Math.min(24 - tempN, clamp(10 + dmg * 0.35, 12, 24)) + (e.hp <= 0 ? 26 : 0);
  tempN = Math.min(24, tempN + add);
  const T = (G.temper ??= {}),
    was = T[e.f] || 0;
  T[e.f] = was + Math.max(0, add);
  if (T[e.f] >= 100) {
    feud(e.f);
    return false;
  }
  if (lineOf(e) && tick - (wronged.t ?? -99) > 7) {
    wronged.t = tick;
    const s = pick([
      '"Hey! I am standing right here!"',
      '"Shoot around me, not through me!"',
      '"That one had my name on it!"',
      '"Watch the crossfire!"',
      '"Same side! Same side!"'
    ]);
    note(`${s} ${FACTIONS[e.f].name} let that one go.`, 3.5);
  }
  if (was < 55 && T[e.f] >= 55)
    note(`"Watch where you're shooting!" ${FACTIONS[e.f].name} will not take much more.`, 5);
  return true;
}
{
  stepWorld.after(dt => {
    for (const f in G.temper || {})
      if (G.temper[f] > 0 && Math.abs(tick - tempT) > 4) G.temper[f] = Math.max(0, G.temper[f] - dt * 1.6);
    for (const f in G.feud || {})
      if (G.feud[f] > 0 && (G.feud[f] -= dt) <= 0) {
        delete G.feud[f];
        if (!hostile(f)) {
          for (const o of ents) if (o.f === f && o.tgt === P0 && !(o.mad > 0)) o.tgt = null;
          note(`${FACTIONS[f].name} ${/s$/.test(FACTIONS[f].name) ? 'have' : 'has'} let it go, for now.`, 5);
        }
      }
  });
  startWorld.after(() => {
    fought = tempT = -99;
  });
}

/* ---------- controller: which stance you are in, bottom right ---------- */
{
  stanceIcon.after(() => {
    const e = $('#stico');
    e.innerHTML =
      STICO[stance ? 'down' : 'up'] +
      `<b>LT</b><small class="${strafe && !stance ? 'on' : ''}"><i>LB</i> Strafe${strafe && !stance ? ' on' : ''}</small>`;
    e.classList.toggle('on', !!stance);
    e.setAttribute('aria-label', stance ? 'In shooting stance' : 'Standing');
  });
  stanceIcon();
  setStrafe.after(on => {
    stanceIcon();
  });
}
function lockCross() {
  // a light crosshair on whoever you will shoot at when you are not in stance
  if (!target || !running || stance) return;
  const [x, y] = toScreen(target.x, target.y, target.k === 'lark' ? 8 : 30),
    t = Math.min(1, target.lockT || 0),
    s = 7 + (1 - t) * 9;
  X.save();
  X.globalAlpha = (inp.fire ? 0.95 : 0.7) * (0.35 + 0.65 * t);
  X.lineCap = 'round';
  for (const [c, w] of [
    ['#0b090a', 3.6],
    [inp.fire ? '#ff7450' : '#f0e3c8', 1.5]
  ]) {
    X.strokeStyle = c;
    X.lineWidth = w;
    X.beginPath();
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      X.moveTo(x + a * s, y + b * s);
      X.lineTo(x + a * (s + 8), y + b * (s + 8));
    }
    X.stroke();
  }
  X.fillStyle = inp.fire ? '#ff7450' : '#f0e3c8';
  X.beginPath();
  X.arc(x, y, 1.5, 0, 7);
  X.fill();
  X.restore();
}
