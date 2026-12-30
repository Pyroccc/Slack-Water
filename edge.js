// Slack Water: the city does not stop at the edge of the map. South of the last street the land goes on: woods, a rail bank, a road that slid away. You just cannot get through it.
{
  riverGround.after((r0, r1) => {
    const M = TMEAD(),
      D = TDIRT(),
      E_ = OX + COLS * CW + ST,
      far = 1500,
      q = ROWS - 1,
      S0 = ROWS * CH + ST;
    const land = (x, y, w, h) => {
      layTile(M, x, y, w, h);
      for (let i = 0; i < 40; i++) {
        const a = hq_(i, 3, 200 + ((x | 0) % 7)),
          b = hq_(i, 5, 210 + ((y | 0) % 7)),
          u = x + a * w,
          v = y + b * h;
        if (Math.abs(u - camx) > 1500 || Math.abs(v - camy) > 1500) continue;
        softB(X, u, v, 40 + a * 90, 26 + b * 60, i % 3 ? '#1f2417a8' : '#5d5238a0');
      }
    };
    if (camy > H - 1500) {
      const wx = OX + westAt(q) * CW + ST,
        bx = OX + bankAt(q) * CW;
      land(-far, S0 - 14, wx + far, far);
      land(bx - 30, S0 - 14, E_ + far - bx, far);
      layTile(D, -far, S0 - 30, wx + far - 14, 34);
      layTile(D, bx - 20, S0 - 30, E_ + far - bx, 34);
      washV(-far, S0 - 4, wx + far, 150, '#0a0a0800', '#0a0a08a0');
      washV(bx - 30, S0 - 4, E_ + far - bx, 150, '#0a0a0800', '#0a0a08a0');
      X.fillStyle = '#0a0a08a0';
      X.fillRect(-far, S0 + 146, wx + far, far);
      X.fillRect(bx - 30, S0 + 146, E_ + far - bx, far);
    }
    if (camy < 1500) {
      const wx = OX + westAt(0) * CW + ST,
        bx = OX + bankAt(0) * CW;
      land(-far, -far, wx + far, far + 8);
      land(bx - 30, -far, E_ + far - bx, far + 8);
      washV(-far, -150, wx + far, 150, '#0a0a08a0', '#0a0a0800');
      washV(bx - 30, -150, E_ + far - bx, 150, '#0a0a08a0', '#0a0a0800');
      X.fillStyle = '#0a0a08a0';
      X.fillRect(-far, -far, wx + far, far - 150);
      X.fillRect(bx - 30, -far, E_ + far - bx, far - 150);
    }
    if (camx > W - 1700) {
      land(E_ - 12, -20, far, H + 40);
      washH(E_ - 4, -far, 150, H + far * 2, '#0a0a0800', '#0a0a08a0');
      X.fillStyle = '#0a0a08a0';
      X.fillRect(E_ + 146, -far, far, H + far * 2);
    }
    if (camx < OX + 1500) {
      land(-far, -20, OX + far + 8, H + 40);
      washH(OX - 150, -20, 150, H + 40, '#0a0a08a0', '#0a0a0800');
      X.fillStyle = '#0a0a08a0';
      X.fillRect(-far, -20, OX + far - 150, H + 40);
    }
  });
}
const EDGK = {},
  edgeItem = (side, n, row) => {
    // what stands at this step along the edge: the first row is what blocks you, the rest is what it leads into
    const key = side * 1e6 + n * 8 + row;
    let o = EDGK[key];
    if (o !== undefined) return o;
    const a = hq_(n, row, 300 + side),
      b = hq_(n, row, 310 + side),
      c = hq_(n, row, 320 + side),
      step = 46,
      t = n * step + (b - 0.5) * (row ? 40 : 8),
      d = [10, 58, 108, 166, 226][row] + (row ? (c - 0.5) * 34 : 0),
      E_ = OX + COLS * CW + ST;
    let x, y;
    if (side === 0) {
      x = t;
      y = H + d;
    } else if (side === 1) {
      x = t;
      y = -d;
    } else if (side === 2) {
      x = E_ + d;
      y = t;
    } else {
      x = OX - d;
      y = t;
    }
    if (side < 2) {
      const q = side ? 0 : ROWS - 1,
        wx = OX + westAt(q) * CW + ST - 20,
        bx = OX + bankAt(q) * CW;
      if (x > wx && x < bx) return (EDGK[key] = null);
    }
    return (EDGK[key] = {
      x,
      y,
      a,
      b,
      c,
      row,
      side,
      k: row ? (a < 0.8 ? 'tree' : 'rock') : a < 0.34 ? 'berm' : a < 0.6 ? 'rock' : a < 0.82 ? 'log' : 'slab',
      id: key
    });
  };
function drawEdge(o) {
  const L = lit(o.x, o.y).map(v => v * 1.02 + 0.02),
    al = o.side < 2,
    { x, y, b, c } = o;
  if (o.k === 'tree') {
    const p = iso(x, y),
      q = clamp(Math.round((L[0] + L[1] + L[2]) * 2), 1, 6),
      i = Math.floor(b * 4) % 4,
      k = 0.85 + c * 0.5;
    treeAt(TREES[i], 'g' + i + '|', q, p[0], p[1], 120 * k, 150 * k, 146 / 150);
    return;
  }
  still('ed' + o.id, x, y, 62, 66, 40, () => {
    const S_ = al ? [48, 18] : [18, 48],
      pl = (dx, dy, w, h, z0, z1, col) => prism(x + dx, y + dy, w, h, z0, z1, col, L);
    if (o.k === 'berm') {
      const h = 15 + b * 9;
      for (let i = 0; i < 3; i++)
        pl(
          -S_[0] / 2 + i * 3,
          -S_[1] / 2 + i * 3,
          S_[0] - i * 6,
          S_[1] - i * 6,
          (i * h) / 3,
          ((i + 1) * h) / 3,
          ['#3d3727', '#4a4430', '#57603a'][i]
        );
      for (let i = 0; i < 9; i++) {
        const p = iso(x + (hq_(i, o.id, 1) - 0.5) * S_[0], y + (hq_(i, o.id, 2) - 0.5) * S_[1], h * 0.9);
        X.strokeStyle = tint('#7f7b4c', L);
        X.lineWidth = 1;
        X.beginPath();
        X.moveTo(...p);
        X.lineTo(p[0] - 3 + (i % 3) * 3, p[1] - 9);
        X.stroke();
      }
    } else if (o.k === 'rock') {
      for (let i = 0; i < 6; i++) {
        const u = hq_(i, o.id, 3),
          v = hq_(i, o.id, 4),
          s = 8 + hq_(i, o.id, 5) * 13;
        pl(
          (u - 0.5) * S_[0] - s / 2,
          (v - 0.5) * S_[1] - s / 2,
          s,
          s * 0.9,
          0,
          s * (0.6 + v * 0.5),
          ['#6a655b', '#57534b', '#77715f'][i % 3]
        );
      }
    } else if (o.k === 'log') {
      if (cast(al ? 'pil1' : 'pil2', x, y, L, 1.12)) return;
      for (let i = 0; i < 3; i++) {
        const e = 26 + i * 3,
          z = 5 + (i > 1 ? 8 : 0),
          f = i % 2 ? 6 : -5,
          A = al ? iso(x - e, y + f, z) : iso(x + f, y - e, z),
          B = al ? iso(x + e, y + f + 3, z) : iso(x + f + 3, y + e, z);
        X.lineCap = 'round';
        for (const [w, c2] of [
          [12, '#17100b'],
          [9.6, '#5d4937'],
          [3, '#83694f']
        ]) {
          X.strokeStyle = tint(c2, L);
          X.lineWidth = w;
          X.beginPath();
          X.moveTo(A[0], A[1] - (w < 4 ? 2.4 : 0));
          X.lineTo(B[0], B[1] - (w < 4 ? 2.4 : 0));
          X.stroke();
        }
      }
    } else {
      const w = S_[0],
        h = S_[1];
      pl(-w / 2, -h / 2, w, h, 0, 7, '#5b5852');
      flatQuad(
        al
          ? [iso(x - 22, y + 6, 6), iso(x + 20, y + 8, 5), iso(x + 14, y - 6, 30 + b * 10), iso(x - 20, y - 8, 27)]
          : [iso(x + 6, y - 22, 6), iso(x + 8, y + 20, 5), iso(x - 6, y + 14, 30 + b * 10), iso(x - 8, y - 20, 27)],
        '#7c776d',
        L
      );
      X.strokeStyle = tint('#8a4a2c', L);
      X.lineWidth = 1.3;
      for (let i = 0; i < 4; i++) {
        const p = al ? iso(x - 14 + i * 9, y - 7, 28) : iso(x - 7, y - 14 + i * 9, 28);
        X.beginPath();
        X.moveTo(...p);
        X.lineTo(p[0] + (i % 2 ? 4 : -3), p[1] - 10 - i * 2);
        X.stroke();
      }
    }
  });
}
{
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    const R_ = 1000,
      st = 46,
      rows = LV ? 5 : 4;
    const go = (side, t0) => {
      const n0 = Math.floor((t0 - R_) / st),
        n1 = Math.ceil((t0 + R_) / st);
      for (let n = n0; n <= n1; n++)
        for (let r = 0; r < rows; r++) {
          const o = edgeItem(side, n, r);
          if (o && vis(o.x, o.y, 110)) Q.push([o.x + o.y, 7, () => drawEdge(o)]);
        }
    };
    if (camy > H - 900) go(0, camx);
    if (camy < 900) go(1, camx);
    if (camx > W - 1000) go(2, camy);
    if (camx < OX + 900) go(3, camy);
  });
}

/* ---------- what stands in front of what ---------- */
// A wall or a building is long; one number for the whole of it is not enough. Anything beside one is put on the right side of it, once, before you ever see it.
{
  const fixSegs = L => {
    const big = L.filter(o => o.z > 0 && o.k !== 'gas'),
      low = L.filter(o => !(o.z > 0));
    for (const o of low) {
      let lo = -1e9,
        hi = 1e9;
      const ax = o.x,
        ay = o.y,
        bx = o.x + (o.w || 16),
        by = o.y + (o.h || 16),
        tall = o.k === 'tree' ? 150 : 90;
      for (const b of big) {
        if (
          b.x > bx + tall * 1.3 ||
          b.x + b.w < ax - tall * 1.3 ||
          b.y > by + tall * 1.3 ||
          b.y + b.h < ay - tall * 1.3
        )
          continue;
        const fx = ax >= b.x + b.w - 3,
          fy = ay >= b.y + b.h - 3,
          kx = bx <= b.x + 3,
          ky = by <= b.y + 3;
        if ((fx || fy) && (kx || ky)) continue;
        if (fx || fy) lo = Math.max(lo, b.key);
        else if (kx || ky) hi = Math.min(hi, b.key);
      }
      if (o.key <= lo || o.key >= hi)
        o.key = lo < hi ? clamp(o.key, lo + 0.01, hi - 0.01) : lo > -1e8 && o.key <= lo ? lo + 0.01 : o.key;
    }
  };
  for (const b of blocks) {
    const L = [];
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const q = BK[b.c + i + ',' + (b.r + j)];
        if (q?.segs) for (const s of q.segs) if (i || j ? s.z > 0 : 1) L.push(s);
      }
    fixSegs(L);
  }
  for (const r of ROOMS) if (r.segs?.length) fixSegs(r.segs);
  for (const p of [...blocks, ...ROOMS])
    if (p.segs?.length) {
      // a flight of stairs takes its place among the walls and furniture round it
      const F = ROOMS.filter(r => r.fu && (r.fl ? r : blockAt(r.b.x + 1, r.b.y + 1)) === p).map(flightBox);
      settleBoxes([...p.segs, ...F]);
    }
  for (const p of [...blocks, ...ROOMS]) for (const o of p.segs || []) o.scr_ = null;
  // and a tree that was planted where a building later went up is simply not there
  for (const b of blocks)
    b.segs = b.segs.filter(o => {
      if (o.k !== 'tree') return true;
      const x = o.x + 8,
        y = o.y + 8;
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (const h of BK[b.c + i + ',' + (b.r + j)]?.blds || [])
            if (x > h.x - 7 && x < h.x + h.w + 7 && y > h.y - 7 && y < h.y + h.h + 7) {
              o.s.x = -9999;
              return false;
            }
      return !blockedAt(x, y);
    });
}
{
  for (const t of FELL)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const h of BK[Math.floor((t.x - OX) / CW) + i + ',' + (Math.floor(t.y / CH) + j)]?.blds || [])
          if (t.x > h.x - 12 && t.x < h.x + h.w + 12 && t.y > h.y - 12 && t.y < h.y + h.h + 12) {
            t.x = t.y = -99999;
          }
  for (const t of FELL) if (t.x > 0 && blockedAt(t.x, t.y)) t.x = t.y = -99999;
}
