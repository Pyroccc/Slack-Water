// Slack Water: the names over people's heads. Written only when you are close to them, or while the two of you are shooting
// at each other, and faded in and out. Danger warnings, speech, job marks and health bars are not names and stay as they are.
const TAGNEAR = 110, // a name starts to show this close (12 is a meter)
  TAGFAR = 140, // and starts to go this far off, so that it does not flicker at the edge
  TAGHOT = 4, // seconds a fight keeps it up after the last shot either way
  TAGIN = 0.25, // seconds to fade in
  TAGOUT = 0.5;
let TAGS = new WeakMap(), // who: { a: how much of it shows, at: when that was last worked out, hot: the last shot, near }
  tagsGone = []; // the names of the dead, on their way out
const tagOf = e => {
  let r = TAGS.get(e);
  if (!r) TAGS.set(e, (r = { a: 0, at: -1e9, hot: -1e9, near: false, L: [] }));
  return r;
};
const tagHot = e => {
  tagOf(e).hot = tick;
};
const tagFight = e => {
  const t = tick - (TAGS.get(e)?.hot ?? -1e9);
  return t >= 0 && t < TAGHOT;
};
// how much of the name shows now, 0 to 1. Someone can be asked about more than once in a frame: only the first time counts
function tagFade(e) {
  const r = tagOf(e),
    now = performance.now(),
    gap = (now - r.at) / 1000;
  if (gap < 0.004) return r.a;
  r.at = now;
  if (gap > 0.5) r.a = 0; // out of sight until now: it fades in again
  r.near = hyp(e.x - G.x, e.y - G.y) < (r.near ? TAGFAR : TAGNEAR);
  const on = r.near || tagFight(e) || (e.rider && tagFight(e.rider)),
    dt = Math.min(gap, 0.1);
  r.a = clamp(r.a + (on ? dt / TAGIN : -dt / TAGOUT), 0, 1);
  r.L.length = 0;
  return r.a;
}
// one line over somebody: what it says, its color, how high up
function nameTag(e, text, color, up) {
  const a = tagFade(e);
  if (a <= 0) return;
  const line = [text, e.x, e.y, color, up, a];
  tagOf(e).L.push(line);
  LBL.push(line);
}
// who you are shooting at: the one you are locked on to, or else the one nearest the line of fire
function shotMark(src, a, range) {
  const lock = stance && cross ? cross.e : target;
  if (lock?.hp > 0) return lock;
  let best = null,
    near = 1e9;
  for (const e of ents) {
    if (!(e.hp > 0) || e.co !== undefined) continue;
    const dx = e.x - src.x,
      dy = e.y - src.y,
      on = dx * Math.cos(a) + dy * Math.sin(a),
      off = Math.abs(dy * Math.cos(a) - dx * Math.sin(a));
    if (on <= 0 || on > range || off > (e.r || 12) + 14 + on * 0.05 || off >= near || !los(src.x, src.y, e.x, e.y))
      continue;
    best = e;
    near = off;
  }
  return best;
}
{
  const f0 = fire;
  fire = (src, g, a, owner) => {
    f0(src, g, a, owner);
    if (owner === P0) {
      const e = shotMark(src, a, GUNS[g.k].range * (stance ? 1.85 : 1));
      if (e) tagHot(e);
    } else if (owner.tgt === P0) tagHot(owner);
    else if (owner.gh !== undefined) {
      // someone in a friend's game: all that is known is which way they shot
      const q = Math.atan2(G.y - src.y, G.x - src.x) - a;
      if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 0.2) tagHot(owner);
    }
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (by === P0 && d > 0) tagHot(e);
    h0(e, d, by, ap);
  };
  const d0 = die;
  die = (e, by) => {
    const r = TAGS.get(e);
    if (r?.a > 0 && performance.now() - r.at < 500) tagsGone.push({ a: r.a, at: performance.now(), L: r.L.slice() });
    d0(e, by);
  };
  startWorld.after(() => {
    tagsGone = [];
  });
  drawExtras.after((Q, vis) => {
    const now = performance.now();
    tagsGone = tagsGone.filter(r => now - r.at < r.a * TAGOUT * 1000);
    for (const r of tagsGone)
      for (const l of r.L) if (vis(l[1], l[2])) LBL.push([...l.slice(0, 5), r.a - (now - r.at) / 1000 / TAGOUT]);
  });
}
