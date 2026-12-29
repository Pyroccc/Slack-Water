// Slack Water: the Shacks. Collar workers build with what they know: canvas cut, stitched and boiled in starch until it stands like plank.
const DUCK = ['#b3a78c', '#a3977d', '#c0b59b', '#948a73', '#a89a86'],
  DEAL = ['#5e4630', '#6d533a', '#4c3a2a', '#77603f', '#584a3a'],
  RUSTY = ['#6b5a50', '#7a4a30', '#5c5c58', '#84583a'],
  SR_ = (r, a, b) => a + r() * (b - a);
function planks(g, x, y, w, h, r) {
  g.fillStyle = '#17110d';
  g.fillRect(x, y, w, h);
  for (let a = x; a < x + w - 1;) {
    const q = Math.min(SR_(r, 6, 12), x + w - a),
      t = SR_(r, 0, 5),
      b = r() < 0.15 ? SR_(r, 2, 8) : 0;
    g.fillStyle = mute(DEAL[(r() * 5) | 0], SR_(r, 0.75, 1.15), 0.8);
    g.fillRect(a + 0.5, y + t, q - 1.1, h - t - b);
    g.strokeStyle = '#1a110a55';
    g.lineWidth = 0.6;
    for (let i = 0; i < 3; i++) {
      const u = a + SR_(r, 1.5, q - 1);
      g.beginPath();
      g.moveTo(u, y + t);
      g.quadraticCurveTo(u + SR_(r, -1.5, 1.5), y + h / 2, u, y + h - b);
      g.stroke();
    }
    if (r() < 0.35) {
      g.fillStyle = '#1a110acc';
      g.beginPath();
      g.ellipse(a + q / 2, y + SR_(r, 8, h - 6), 1.4, 2.2, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = '#c9b89a88';
    for (const n of [5, h - 7]) g.fillRect(a + q / 2 - 0.6, y + n, 1.2, 1.2);
    a += q;
  }
}
function sheetTin(g, x, y, w, h, r) {
  const c = RUSTY[(r() * 4) | 0];
  g.fillStyle = mute(c, 0.95, 0.8);
  g.fillRect(x, y, w, h);
  for (let a = x; a < x + w; a += 4.4) {
    g.fillStyle = '#0006';
    g.fillRect(a, y, 1.5, h);
    g.fillStyle = '#e8dcc422';
    g.fillRect(a + 2.2, y, 1.1, h);
  }
  for (let i = 0; i < 5; i++) {
    const u = x + r() * w,
      l = SR_(r, 8, h * 0.8),
      q = g.createLinearGradient(0, y, 0, y + l);
    q.addColorStop(0, '#7a3a1bcc');
    q.addColorStop(1, '#7a3a1b00');
    g.fillStyle = q;
    g.fillRect(u, y, Math.min(SR_(r, 2, 8), x + w - u), l);
  }
  g.fillStyle = '#0007';
  g.fillRect(x, y + h - 1.5, w, 1.5);
  g.fillRect(x + w - 1.2, y, 1.2, h);
}
function duck(g, x, y, w, h, r) {
  // a sheet of starched canvas: flat as board, creased where it was folded, laced at the edges
  const c = DUCK[(r() * 5) | 0],
    q = g.createLinearGradient(x, y, x + w, y + h);
  q.addColorStop(0, mute(c, 1.06, 0.9));
  q.addColorStop(0.55, mute(c, 0.9, 0.9));
  q.addColorStop(1, mute(c, 0.7, 0.9));
  g.fillStyle = q;
  g.fillRect(x, y, w, h);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  for (let i = 0; i < 3; i++) {
    const u = x + r() * w,
      v = y + r() * h,
      R0 = SR_(r, 8, 26),
      s = g.createRadialGradient(u, v, R0 * 0.3, u, v, R0);
    s.addColorStop(0, '#6a553a22');
    s.addColorStop(0.86, '#5a432a44');
    s.addColorStop(1, '#5a432a00');
    g.fillStyle = s;
    g.fillRect(x, y, w, h);
  }
  g.lineWidth = 0.9;
  for (const f of [0.33, 0.66])
    if (h > 30) {
      g.strokeStyle = '#3a2d2055';
      g.beginPath();
      g.moveTo(x, y + h * f);
      g.lineTo(x + w, y + h * f + SR_(r, -1, 1));
      g.stroke();
      g.strokeStyle = '#fff6e033';
      g.beginPath();
      g.moveTo(x, y + h * f + 1);
      g.lineTo(x + w, y + h * f + 1);
      g.stroke();
    }
  if (r() < 0.5) {
    const u = x + SR_(r, 4, Math.max(5, w - 16)),
      v = y + SR_(r, 5, Math.max(6, h - 16)),
      a = SR_(r, 9, 15);
    g.fillStyle = mute(['#7d5a4a', '#5a6660', '#8d8064'][(r() * 3) | 0], 0.9);
    g.fillRect(u, v, a, a * 0.8);
    g.strokeStyle = '#2a1f16';
    g.lineWidth = 1;
    g.setLineDash([2.2, 1.8]);
    g.strokeRect(u + 0.8, v + 0.8, a - 1.6, a * 0.8 - 1.6);
    g.setLineDash([]);
  }
  g.restore();
  g.fillStyle = '#231911';
  for (let v = y + 4; v < y + h - 2; v += 7) {
    g.fillRect(x + 1.6, v, 1.7, 1.7);
    g.fillRect(x + w - 3.3, v, 1.7, 1.7);
  }
  g.strokeStyle = '#4a3826';
  g.lineWidth = 1;
  g.beginPath();
  for (let v = y + 4, i = 0; v < y + h - 2; v += 7, i++) {
    g.moveTo(x + 2.4, v + 0.8);
    g.lineTo(x - 2.4, v + 4);
  }
  g.stroke();
  g.fillStyle = '#0005';
  g.fillRect(x + w - 1, y, 1, h);
  g.fillRect(x, y + h - 1.4, w, 1.4);
}
const patch3 = (g, x, y, w, h, r, k) => (k < 0.46 ? duck : k < 0.78 ? planks : sheetTin)(g, x, y, w, h, r);
const collarRow = (g, x, y, w, r) => {
  g.strokeStyle = '#2a2019';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + w / 2, y + 7, x + w, y);
  g.stroke();
  for (let u = x + 6; u < x + w - 5; u += 9) {
    const t = (u - x) / w,
      v = y + 14 * t * (1 - t) + 1;
    g.strokeStyle = r() < 0.12 ? '#9a3a2c' : '#e4ddcc';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(u, v + 3.6, 3.2, -0.7, 3.9);
    g.stroke();
  }
};
function shackFace(o, w, h, face) {
  const s = o.hs,
    door = face ? o.de : o.ds;
  h = Math.round(h);
  return facades(['shk', o.v, w, h, face, door ? 1 : 0, s.f ? holdOf(s.f) : ''].join(), () => {
    const r = seeded(o.v * 733 + w * 7 + face * 53 + h * 3 + (door ? 9 : 0)),
      glow = [];
    for (let i = 0; i < 4; i++) r();
    const c = paint(w, h, FQ, g => {
      g.fillStyle = '#17110d';
      g.fillRect(0, 0, w, h);
      const split = h > 74 ? Math.round(h - 50 - r() * 8) : 0,
        tiers = split
          ? [
              [0, split],
              [split, h - split]
            ]
          : [[0, h]];
      let last = -1;
      for (const [y, H] of tiers)
        for (let x = 0; x < w - 2;) {
          let q = Math.min(SR_(r, 24, 52), w - x);
          if (w - x - q < 14) q = w - x;
          let k = r();
          if (Math.abs(k - last) < 0.2) k = (k + 0.4) % 1;
          last = k;
          patch3(g, x, y, q, H, r, k);
          x += q;
        }
      const beam = (x, y, a, b) => {
        g.fillStyle = '#0006';
        g.fillRect(x + 1, y + 1.4, a, b);
        g.fillStyle = mute(DEAL[(r() * 5) | 0], 0.92, 0.8);
        g.fillRect(x, y, a, b);
        g.fillStyle = '#e0c79a22';
        g.fillRect(x, y, a > b ? a : 1, a > b ? 1 : b);
      };
      if (split) beam(0, split - 3, w, 5.5);
      beam(0, 0, 5, h);
      beam(w - 5, 0, 5, h);
      if (r() < 0.6) {
        g.save();
        g.translate(w * 0.5, h * 0.5);
        g.rotate(SR_(r, -0.5, 0.5));
        beam(-w * 0.32, 0, w * 0.64, 4);
        g.restore();
      }
      const n = door ? 1 : r() < 0.35 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const a = SR_(r, 13, 19),
          b = SR_(r, 13, 18),
          x = n > 1 ? w * (i ? 0.7 : 0.2) + SR_(r, -4, 4) : r() < 0.5 ? w * 0.12 : w * 0.74,
          y = (split && r() < 0.6 ? split * 0.3 : h - 40) + SR_(r, -3, 3);
        if (y < 8) continue;
        g.save();
        g.translate(x + a / 2, y + b / 2);
        g.rotate(SR_(r, -0.05, 0.05));
        g.translate(-a / 2, -b / 2);
        g.fillStyle = '#3a2b1e';
        g.fillRect(-2.6, -2.6, a + 5.2, b + 5.2);
        g.fillStyle = '#141a1c';
        g.fillRect(0, 0, a, b);
        g.fillStyle = '#8fa3a62c';
        g.beginPath();
        g.moveTo(1, b);
        g.lineTo(a * 0.6, 0);
        g.lineTo(a * 0.9, 0);
        g.lineTo(a * 0.3, b);
        g.fill();
        g.fillStyle = '#3a2b1e';
        g.fillRect(a / 2 - 0.8, 0, 1.6, b);
        g.restore();
        if (r() < 0.72) glow.push([x + 1, y + 1, a - 2, b - 2]);
      }
      if (door) {
        const x = w / 2 - 25;
        g.fillStyle = '#0a0705';
        g.fillRect(x, h - 47, 50, 47);
        const q = g.createLinearGradient(0, h - 47, 0, h);
        q.addColorStop(0, '#0a080900');
        q.addColorStop(1, '#6e553855');
        g.fillStyle = q;
        g.fillRect(x, h - 47, 50, 47);
        beam(x - 5, h - 50, 5, 50);
        beam(x + 50, h - 50, 5, 50);
        beam(x - 9, h - 53, 68, 5.5);
        for (const d of [0, 1]) {
          g.fillStyle = mute(DUCK[d], 0.9);
          g.beginPath();
          const a = d ? x + 50 : x,
            k = d ? -1 : 1;
          g.moveTo(a, h - 47);
          g.lineTo(a + 20 * k, h - 47);
          g.quadraticCurveTo(a + 15 * k, h - 30, a + 4 * k, h - 21);
          g.quadraticCurveTo(a + 10 * k, h - 10, a + 9 * k, h);
          g.lineTo(a, h);
          g.fill();
          g.strokeStyle = '#5a452e';
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(a, h - 22);
          g.lineTo(a + 5.5 * k, h - 21);
          g.stroke();
        }
        if (h > 86) {
          duck(g, w / 2 - 19, h - 96, 38, 38, r);
          stampEmblem(g, holdOf(s.f), w / 2, h - 77, 29, 1);
        } else {
          duck(g, w / 2 + 34, h - 48, 26, 28, r);
          stampEmblem(g, holdOf(s.f), w / 2 + 47, h - 34, 21, 1);
        }
      }
      if (!door && r() < 0.5) collarRow(g, 8, split && r() < 0.5 ? split + 5 : 12, w - 16, r); // the washing never stops
      g.fillStyle = '#3a2a1c';
      g.fillRect(0, 0, w, 5);
      g.fillStyle = '#8a7150';
      g.fillRect(0, 0, w, 1.4);
      for (let x = 0; x < w;) {
        const q = SR_(r, 10, 24),
          l = SR_(r, 3, 10);
        if (r() < 0.6) {
          g.fillStyle = mute(DUCK[(r() * 5) | 0], 0.8);
          g.beginPath();
          g.moveTo(x, 3);
          g.lineTo(x + q, 3);
          g.lineTo(x + q - 2, 3 + l);
          g.lineTo(x + q * 0.5, 5 + l * 0.7);
          g.lineTo(x + 2, 4 + l);
          g.fill();
        }
        x += q;
      }
      grime(g, w, h, r);
      if (face) {
        g.fillStyle = '#07060862';
        g.fillRect(0, 0, w, h);
      }
    });
    return { c, glow };
  });
}
function shackRoof(o) {
  const w = Math.round(o.w),
    h = Math.round(o.h);
  return roofs(['shk', o.v, w, h].join(), () => {
    const r = seeded(o.v * 77 + w * 3 + h + 5);
    return patina(
      paint(w, h, FQ * 0.75, g => {
        g.fillStyle = '#1b1511';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h;) {
          let b = Math.min(SR_(r, 26, 44), h - y);
          if (h - y - b < 12) b = h - y;
          for (let x = 0; x < w;) {
            let q = Math.min(SR_(r, 26, 58), w - x);
            if (w - x - q < 12) q = w - x;
            const k = r();
            g.save();
            g.translate(x + q / 2, y + b / 2);
            g.rotate(SR_(r, -0.035, 0.035));
            patch3(g, -q / 2, -b / 2, q + 1, b + 1, r, k < 0.4 ? 0.9 : k < 0.75 ? 0.1 : 0.6);
            g.restore();
            x += q;
          }
          y += b;
        }
        g.fillStyle = '#0c090766';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#2b2118';
        g.lineWidth = 1.6;
        for (let i = 0; i < 2; i++) {
          g.beginPath();
          g.moveTo(0, r() * h);
          g.lineTo(w, r() * h);
          g.stroke();
        }
        for (let i = 0; i < 4; i++) {
          const x = SR_(r, 14, w - 14),
            y = SR_(r, 14, h - 14);
          g.fillStyle = '#0007';
          g.beginPath();
          g.ellipse(x + 2, y + 2, 8, 7, 0, 0, 7);
          g.fill();
          if (i < 2) {
            g.strokeStyle = '#232021';
            g.lineWidth = 5;
            g.beginPath();
            g.ellipse(x, y, 6.5, 6, 0, 0, 7);
            g.stroke();
            g.strokeStyle = '#4a4543';
            g.lineWidth = 1;
            g.beginPath();
            g.ellipse(x - 0.6, y - 0.8, 8, 7.4, 0, 3, 5);
            g.stroke();
          } else {
            g.fillStyle = '#6a645a';
            g.beginPath();
            g.ellipse(x, y, 5.5, 4.5, r() * 3, 0, 7);
            g.fill();
          }
        }
        if (o.v % 3 === 0) {
          const x = w * 0.7,
            y = h * 0.32;
          g.fillStyle = '#0008';
          g.beginPath();
          g.ellipse(x + 5, y + 5, 7, 6, 0, 0, 7);
          g.fill();
          g.fillStyle = '#54504c';
          g.beginPath();
          g.ellipse(x, y, 6, 6, 0, 0, 7);
          g.fill();
          g.fillStyle = '#0c0a09';
          g.beginPath();
          g.ellipse(x, y, 3.8, 3.8, 0, 0, 7);
          g.fill();
        }
        g.fillStyle = '#4b3725';
        g.fillRect(w - 4, 0, 4, h);
        g.fillRect(0, h - 4, w, 4);
      }),
      { e: 0.7, n: 0.5, d: 1, s: 0.8, t: 'soil', solid: 1, ox: (w * 13) % 256, oy: (h * 17) % 256 }
    );
  });
}
{
  const h0 = houseFace;
  houseFace = (o, w, h, face) => (o.hs?.st === 'shack' ? shackFace(o, w, h, face) : h0(o, w, h, face));
  const r0 = roof;
  roof = o =>
    o.hs?.st === 'shack'
      ? shackRoof(o)
      : o.k === 'wall' && o.col === FACTIONS.coll.col
        ? r0({ ...o, col: 'shk' })
        : r0(o);
  const isFence = (k, base, col) => k === 'wall' && base !== 'pl' && base !== 'win' && col === FACTIONS.coll.col;
  const f0 = facade0;
  facade0 = (k, v, w, h, face, base, col, o) => {
    if (!isFence(k, base, col)) return f0(k, v, w, h, face, base, col, o);
    w = Math.round(w);
    return facades(['fen', v, w, h, face, base].join(), () => {
      const r = seeded(v * 991 + w * 7 + face * 53 + 11 + (base === 'coll' ? 5 : 0));
      return {
        glow: [],
        c: paint(w, h, FQ, g => {
          g.fillStyle = '#17110d';
          g.fillRect(0, 0, w, h);
          if (base === 'coll' && w > 40) {
            planks(g, 0, 0, w / 2 - 19, h, r);
            duck(g, w / 2 - 19, 0, 38, h, r);
            planks(g, w / 2 + 19, 0, w / 2 - 19, h, r);
            stampEmblem(g, 'coll', w / 2, 23, 28, 1);
          } else {
            const m = SR_(r, 0.35, 0.65) * w;
            patch3(g, 0, 0, m, h, r, r());
            patch3(g, m, 0, w - m, h, r, r());
            if (r() < 0.4) collarRow(g, 5, 7, w - 10, r);
          }
          g.fillStyle = '#0005';
          g.fillRect(0, 13, w, 5);
          g.fillStyle = mute(DEAL[v % 5], 0.9, 0.8);
          g.fillRect(0, 11.5, w, 4.5);
          g.fillRect(0, h - 15, w, 4.5);
          g.fillStyle = '#4b3725';
          g.fillRect(0, 0, w, 3);
          grime(g, w, h, r);
          if (face) {
            g.fillStyle = '#07060862';
            g.fillRect(0, 0, w, h);
          }
        })
      };
    });
  };
}
{
  wallLook.after((g, w, h, f, v, r, win) => {
    if (f !== 'coll') return;
    g.globalAlpha = 0.55;
    const x0 = (v * 17) % 26;
    for (let x = x0; x < w; x += 34) {
      g.fillStyle = '#4a3826';
      g.fillRect(x, 0, 4, h);
      g.fillStyle = '#2a1f16';
      for (let y = 6; y < h - 12; y += 7) {
        g.fillRect(x - 3, y, 1.6, 1.6);
        g.fillRect(x + 5.4, y, 1.6, 1.6);
      }
      g.strokeStyle = '#3a2b1e';
      g.lineWidth = 0.9;
      g.beginPath();
      for (let y = 6; y < h - 12; y += 7) {
        g.moveTo(x - 2, y + 1);
        g.lineTo(x + 6, y + 4);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}
Object.assign(PROPS, {
  line(x, y, w, h, s, L) {
    const c = y + h / 2;
    for (const a of [x + 1, x + w - 4]) prism(a, c - 1.5, 3, 3, 0, 56, '#5a4530', L);
    const at = t => iso(x + 3 + (w - 6) * t, c, 53 - 22 * t * (1 - t));
    X.strokeStyle = tint('#8a7a5e', L);
    X.lineWidth = 1.1;
    X.beginPath();
    for (let i = 0; i <= 12; i++) {
      const p = at(i / 12);
      i ? X.lineTo(...p) : X.moveTo(...p);
    }
    X.stroke();
    const r = seeded(x * 7 + y * 3 + 11);
    for (let t = 0.05, i = 0; t < 0.92; i++) {
      const big = r() < 0.55,
        q = big ? 0.17 + r() * 0.07 : 0.045,
        a = at(t),
        b = at(Math.min(0.98, t + q)),
        l = big ? 24 + r() * 12 : 0;
      if (big) {
        const c0 = DUCK[(r() * 5) | 0],
          g = X.createLinearGradient(a[0], 0, b[0], 0);
        g.addColorStop(0, tint(c0, L, 1.1));
        g.addColorStop(0.5, tint(c0, L, 0.86));
        g.addColorStop(1, tint(c0, L, 1.02));
        X.fillStyle = g;
        X.beginPath();
        X.moveTo(a[0], a[1]);
        X.lineTo(b[0], b[1]);
        X.lineTo(b[0] - 1, b[1] + l);
        X.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + l + 3, a[0] + 1, a[1] + l);
        X.closePath();
        X.fill();
        X.strokeStyle = tint('#3a2d20', L);
        X.lineWidth = 0.7;
        X.stroke();
        X.beginPath();
        X.moveTo(a[0], a[1] + l * 0.5);
        X.lineTo(b[0], b[1] + l * 0.5);
        X.stroke();
      } else {
        X.strokeStyle = tint(r() < 0.15 ? '#9a3a2c' : '#e6dfce', L, 1.1);
        X.lineWidth = 2.2;
        X.beginPath();
        X.arc(a[0] + 1.5, a[1] + 4.5, 3.6, -0.8, 4);
        X.stroke();
      }
      t += q + 0.025;
    }
  },
  vat(x, y, w, h, s, L) {
    const p = iso(x + w / 2, y + h / 2),
      R_ = w * 0.58;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283;
      ball([p[0] + Math.cos(a) * R_ * 0.95, p[1] + Math.sin(a) * R_ * 0.48, 0], 4, '#5d564c', L);
    }
    while (PT.length) PT.shift()[1]();
    X.fillStyle = 'rgba(' + [220, 104, 38].map(v => v | 0) + ',.55)';
    X.beginPath();
    X.ellipse(p[0], p[1] - 1, R_ * 0.7, R_ * 0.34, 0, 0, 7);
    X.fill();
    const g = X.createLinearGradient(p[0] - R_, 0, p[0] + R_, 0);
    g.addColorStop(0, tint('#5e4a38', L, 0.8));
    g.addColorStop(0.3, tint('#8a6a4a', L, 1.1));
    g.addColorStop(1, tint('#33271e', L, 0.8));
    X.fillStyle = g;
    X.beginPath();
    X.moveTo(p[0] - R_, p[1] - 24);
    X.quadraticCurveTo(p[0] - R_, p[1] - 3, p[0] - R_ * 0.5, p[1] - 1);
    X.lineTo(p[0] + R_ * 0.5, p[1] - 1);
    X.quadraticCurveTo(p[0] + R_, p[1] - 3, p[0] + R_, p[1] - 24);
    X.closePath();
    X.fill();
    X.fillStyle = tint('#a08662', L);
    X.beginPath();
    X.ellipse(p[0], p[1] - 24, R_, R_ * 0.5, 0, 0, 7);
    X.fill();
    X.fillStyle = tint('#d9d2bd', L, 0.95);
    X.beginPath();
    X.ellipse(p[0], p[1] - 23, R_ * 0.84, R_ * 0.4, 0, 0, 7);
    X.fill();
    X.fillStyle = tint('#f2ecda', L);
    for (const [a, b, c] of [
      [-5, -1, 2.4],
      [4, 1.5, 1.9],
      [0, -3, 1.5]
    ]) {
      X.beginPath();
      X.ellipse(p[0] + a, p[1] - 23 + b, c, c * 0.6, 0, 0, 7);
      X.fill();
    }
    X.strokeStyle = tint('#6d5236', L);
    X.lineWidth = 2.6;
    X.lineCap = 'round';
    X.beginPath();
    X.moveTo(p[0] + 2, p[1] - 22);
    X.lineTo(p[0] + 15, p[1] - 47);
    X.stroke();
  }
});
{
  const VATS = solids.filter(s => s.pr === 'vat');
  let t = 0;
  stepWorld.after(dt => {
    t -= dt;
    if (t > 0 || G.in) return;
    t = 0.3;
    for (const s of VATS)
      if (hyp(s.x - G.x, s.y - G.y) < 620)
        fx.push({
          t: 'sm',
          x: s.x + 17 + R(-5, 5),
          y: s.y + 17 + R(-5, 5),
          z: 28,
          vx: R(-6, 6),
          vy: R(-6, 6),
          l: R(0.7, 1.3)
        });
  });
} // starch, always on the boil
