// Slack Water: nothing runs once you are dead, cover on the right stick, take apart all, the selling cursor, and a word about dodging.

/* ---------- dead means stopped ---------- */
{
  const u0 = update;
  let okX = 0,
    okY = 0;
  update = dt => {
    // one bad number in your position would stop everything being drawn: go back to the last good one
    if (Number.isFinite(G.x + G.y)) [okX, okY] = [G.x, G.y];
    else {
      oops(new Error('lost your position'), 'grip');
      [G.x, G.y] = [okX, okY];
      snapTo = null;
    }
    if (!Number.isFinite(G.ang)) G.ang = 0;
    if (!Number.isFinite(camx + camy)) [camx, camy] = [G.x, G.y];
    if (G.dead) {
      running = false;
      return;
    }
    u0(dt);
    if (G.dead) running = false;
  };
  startWorld.after(() => {
    red = 0;
    shake = 0;
    hits = [];
    scr = [];
    snapTo = null;
    riding = null;
    $('#ride').hidden = true;
    $('#tcard').hidden = true;
  });
  const o0 = onDeath;
  onDeath = (...a) => {
    riding = null;
    $('#ride').hidden = true;
    $('#tcard').hidden = true;
    $('#panel').hidden = true;
    red = 0;
    if (stance) setStance(false);
    o0(...a);
  };
}

/* ---------- take the lot, in pieces ---------- */
function apartIn(c, i) {
  // parts you already carry a stack of go onto that stack, the rest go back where the thing was lying
  const keep = G.inv,
    m0 = msg;
  G.inv = [i];
  ACT.strip(i.id);
  if (G.inv.includes(i)) rm(i);
  const L = G.inv;
  G.inv = keep;
  msg = m0;
  let mine = 0;
  for (const o of L)
    if (o.id) c.inv.push(o);
    else if (keep.some(q => q.k === o.k && !q.id)) {
      give(o.k, o.n);
      mine++;
    } else give(o.k, o.n, c.inv);
  return mine;
}
ACT.lootstrip = () => {
  const c = view.c,
    L = c.inv.filter(stripsWell);
  if (!L.length) return;
  c.inv = c.inv.filter(i => !stripsWell(i));
  let mine = 0;
  for (const i of L) mine += apartIn(c, i);
  foley('apart', 1);
  foley('apart', 0.6, 0.17);
  stats();
  msg = `Took apart ${L.length} thing${L.length > 1 ? 's' : ''}. ${mine ? 'Parts went to your stacks, the rest are here.' : 'The parts are here.'}`;
};

/* ---------- selling leaves the ring where it was ---------- */
let CELL = null;
function cellAt(e) {
  const r = REG[e.dataset.n],
    g = e.closest('.grid');
  CELL =
    r && g && view?.mode === 'sell' && r.src === 'inv'
      ? { k: r.i.id || r.i.k, g: g.dataset.g, l: e.style.left, t: e.style.top, w: e.offsetWidth, h: e.offsetHeight }
      : null;
}
{
  const f0 = padFocus,
    s0 = setPF;
  setPF = (e, q) => {
    if (PF?.classList.contains('hole') && e !== PF) {
      const h = PF;
      s0(e, q);
      h.remove();
      if (e?.classList.contains('ci')) cellAt(e);
      return;
    }
    s0(e, q);
    if (e?.classList.contains('ci')) cellAt(e);
  };
  padFocus = root => {
    if (
      CELL &&
      root.id === 'panel' &&
      view?.mode === 'sell' &&
      !(PF && PF.isConnected) &&
      !PFsheet() &&
      !G.inv.some(i => (i.id || i.k) === CELL.k)
    ) {
      const g = root.querySelector(`.grid[data-g="${CELL.g}"]`);
      if (g) {
        const b = document.createElement('button');
        b.className = 'hole';
        b.setAttribute('aria-label', 'Empty space');
        Object.assign(b.style, { left: CELL.l, top: CELL.t, width: CELL.w + 'px', height: CELL.h + 'px' });
        g.append(b);
        PFroot = root;
        return s0(b, true);
      }
    }
    return f0(root);
  };
  const o0 = openPanel;
  openPanel = (v, t) => {
    CELL = null;
    o0(v, t);
  };
}

/* ---------- pop-up: things that throw ---------- */
TIPS.dodge = [
  'Step out of the way',
  () =>
    TS(
      '<circle cx="60" cy="16" r="9" stroke="#a8c070"/><path d="M60 28v14" stroke="#a8c070" stroke-dasharray="3 7"/><ellipse cx="60" cy="54" rx="15" ry="6" stroke="#e2563a"/><path d="M40 52H16M24 45l-8 7 8 7M80 52h24M96 45l8 7-8 7" stroke="#c99a4b"/>'
    ),
  () =>
    `<p>This one attacks from a distance. What it throws goes where you were heading, so <b>change direction</b> as it leaves, or stand behind something solid.</p><p>${key('<b>LB</b> turns on strafing: you keep facing it and shooting while the left stick slides you sideways. Press LB again to stop.', 'The <b>strafe button</b> keeps you facing it, so you can shoot while your left thumb slides you sideways. Tap it again to stop.', '<b>X</b> turns on strafing: you keep facing it and shooting while A and D slide you sideways. Press X again to stop.')}</p>`
];
{
  const d0 = tipDue;
  tipDue = () => {
    if (!G.in && !G.tips?.dodge)
      for (const e of ents)
        if (
          e.hp > 0 &&
          ((e.k === 'gullet' && e.wind > 0) || (e.k === 'vacant' && e.mode === 'charge' && G.tips?.void)) &&
          hyp(e.x - G.x, e.y - G.y) < 480 &&
          sees(e.x, e.y)
        ) {
          G.tips ??= {};
          return 'dodge';
        }
    return d0();
  };
}

/* ---------- a save made where furniture now stands ---------- */
{
  startWorld.after(() => {
    if (openAt(G.x, G.y, 11)) return;
    const r = G.in && ROOMS[G.in.r],
      from = r ? r.down : null;
    if (from && openAt(from.x, from.y, 11)) {
      G.x = from.x;
      G.y = from.y;
      return;
    }
    for (let d = 14; d < 420; d += 12)
      for (let i = 0; i < 20; i++) {
        const x = G.x + Math.cos(i * 0.314) * d,
          y = G.y + Math.sin(i * 0.314) * d;
        if (openAt(x, y, 13) && (!r || (x > r.x + 24 && x < r.x + r.w - 24 && y > r.y + 24 && y < r.y + r.h - 24))) {
          G.x = x;
          G.y = y;
          return;
        }
      }
  });
}
