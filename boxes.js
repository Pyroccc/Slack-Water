// Slack Water: crates, army crates, rows of crates, supply piles, dumpsters, trash cans, and the rubble and earth along the edge of the map.
// The pictures are in boxart.js, carved by tools/art/sculpt/boxes.c to the size of what you bump into, hide behind and break.
for (const k in BOXART) CAST[k] = BOXART[k].slice(0, 4);
{
  // all of them come in together, so what was painted without them is thrown away once
  let left = Object.keys(BOXART).length;
  for (const k in BOXART) {
    const i = new Image(),
      done = () => {
        if (--left) return;
        STILL.clear();
        STLAST.clear();
        TIGHT.clear();
      };
    i.onload = () => {
      CAST[k].im = i;
      done();
    };
    i.onerror = done;
    i.src = 'data:image/webp;base64,' + BOXART[k][4];
  }
}
const boxPick = (x, y, n) => Math.floor(hq_(Math.round(x), Math.round(y), 61) * n); // the same one every time you come by

/* ---------- crates and trash cans you can break ---------- */
{
  const KINDS = [
      ['pine', 3],
      ['ship', 2],
      ['trunk', 2],
      ['can', 4]
    ],
    b0 = drawBreak;
  drawBreak = c => {
    const k = KINDS[c.v],
      n = k && k[0] + (c.id % k[1]);
    if (!k || !CAST[n].im) return b0(c);
    if (!(c.wob > 0) && !LITO) return still('c' + c.id, c.x, c.y, 36, 46, 24, () => drawBreak(c));
    const w = c.wob > 0 ? Math.sin(c.wob * 60) * 2.5 : 0;
    cast(
      n,
      c.x + w,
      c.y - w,
      lit(c.x, c.y + 12).map(v => v * 1.15 + 0.04)
    );
  };
}

/* ---------- rows of crates, dumpsters and supply piles ---------- */
{
  const d0 = drawCover,
    LONG = 52; // there is one picture for the short ones and one for the long ones
  drawCover = (o, L) => {
    const { x, y, w, h, s } = o,
      bin = s.cv === 'bin';
    if (s.gone || !(bin || s.cv === 'crate') || isRural(...cellOf(x, y))) return d0(o, L);
    const len = Math.max(w, h),
      long = len > LONG,
      n = (bin ? 'bin' : 'row') + (long ? 'l' : '') + (w >= h ? 'x' : 'y') + (bin ? '' : boxPick(x, y, 2));
    if (!cast(n, x + w / 2, y + h / 2, L, len / (long ? 58 : bin ? 44 : 46))) d0(o, L);
  };
  const p0 = drawProp;
  drawProp = (o, L) => {
    const { x, y, w, h, s } = o;
    if (s.pr !== 'pile' || !cast('pile' + boxPick(x, y, 2), x + w / 2, y + h / 2, L, w / 46)) p0(o, L);
  };
}

/* ---------- what blocks the way at the edge of the map ---------- */
{
  const KINDS = { rock: ['rub', 3], slab: ['slab', 2], berm: ['berm', 2] },
    e0 = drawEdge;
  drawEdge = o => {
    const k = KINDS[o.k],
      n = k && k[0] + (o.side < 2 ? 'x' : 'y') + Math.floor(o.c * k[1] * 0.999);
    if (!k || !CAST[n].im) return e0(o);
    still('ed' + o.id, o.x, o.y, 62, 66, 40, () =>
      cast(
        n,
        o.x,
        o.y,
        lit(o.x, o.y).map(v => v * 1.02 + 0.02),
        0.92 + o.b * 0.2
      )
    );
  };
}
