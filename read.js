// Slack Water: reading what people left. A USB drive opens on a dead black screen in red, a book is a typed page, and
// anything jotted down is in somebody's own hand. Paper is there to be read, all of it at once, on a sheet that has been through
// things. Only a drive writes itself across the screen; tap to have it all.
const BOOKS = new Set('gullet crab mule f_under s_high s_lamp l_collar l_hart l_fire l_ars l_poe e_tide'.split(' ')), // of the paper ones, these came out of something bound or typed
  loreAs = e => (e[2] === 'u' ? 'scr' : BOOKS.has(e[0]) ? 'bok' : 'pad');
ART.booklet = () =>
  '<g transform="rotate(-7 20 20)"><path d="M7 5h24q2 0 2 2v27H9q-3 0-3-3V7q0-2 1-2z" fill="#5a2f26" stroke="#17120f" stroke-width="1.4"/><path d="M9 30.500h24V34H9q-2 0-2-1.700t2-1.800z" fill="#d6caa9" stroke="#17120f" stroke-width="1"/><path d="M10 5v25" stroke="#3a1c16" stroke-width="1.600"/><path d="M15 11h13v7H15z" fill="none" stroke="#c9a35a" stroke-width="1.200"/><path d="M18 14.500h7" stroke="#c9a35a" stroke-width="1.200"/></g>';
Object.assign(FOLEY, {
  keys: (t, v) => {
    // a cheap keyboard in the next room
    for (let i = 0; i < 3; i++) layerN(t + i * R(0.05, 0.09), R(420, 700), 0.022, R(0.1, 0.2) * v, 'bandpass', 1.4);
  }
});
let rdNew = null, // the entry just opened, still to be written out if it is on a drive
  rdRun = 0;
const rdSeed = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
  rdWords = (t, tilt) => {
    // each word on its own, so it can arrive in turn and sit a little crooked where a hand wrote it
    let n = rdSeed(t);
    const r = () => (n = (n * 1103515245 + 12345) >>> 0) / 4294967296;
    return t
      .split(' ')
      .map(w =>
        tilt
          ? `<i style="transform:translateY(${((r() - 0.5) * 2.4).toFixed(1)}px) rotate(${((r() - 0.5) * 2.2).toFixed(1)}deg)">${w}</i>`
          : `<i>${w}</i>`
      )
      .join(' ');
  };
function loreSheet(e) {
  const as = loreAs(e),
    fresh = as === 'scr' && rdNew === e[0] && !calm;
  if (fresh) setTimeout(rdStart, 30);
  if (as !== 'scr') queueMicrotask(rdLay); // once the page is in place, and before it is first drawn
  rdNew = null;
  const body = `<p>${rdWords(e[5], as === 'pad')}</p>`,
    n = 11 + (rdSeed(e[0]) % 280);
  return `<article class="cxa rd ${as}${fresh ? ' wr' : ''}" data-id="${e[0]}">${
    as === 'scr'
      ? `<div class="rdb"><small>REMOVABLE DISK (E:)</small><h3>${e[3]}</h3><h4>${e[4]}</h4>${body}</div>`
      : as === 'bok'
        ? `<div class="rdb"><h4>${e[4]}</h4><h3>${e[3]}</h3>${body}<small>${n}</small></div>`
        : `<div class="rdb"><h3>${rdWords(e[3], 1)}</h3>${body}<h4>${rdWords(e[4], 1)}</h4></div>`
  }</article>`;
}
/* ---------- the paper ---------- */
// Notes and books lie on a drawn sheet: worn edges, creases, damp marks, grime. It is painted once for the page that is
// open, kept until another one opens, and always comes out the same for the same entry.
const RDM = 16; // room around the sheet for its shadow
let rdKept = null, // { key, c }: the sheet last painted
  rdGrain = null; // fine grain and fibers, shared by every sheet
const rdRoll = n => () => (n = (n * 1103515245 + 12345) >>> 0) / 4294967296,
  rdLeaf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function rdGrainOf() {
  if (rdGrain) return rdGrain;
  const c = rdLeaf(256, 256),
    q = c.getContext('2d'),
    im = q.createImageData(256, 256),
    r = rdRoll(77);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = r();
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v < 0.5 ? 40 : 255;
    im.data[i + 3] = Math.abs(v - 0.5) * 44;
  }
  q.putImageData(im, 0, 0);
  q.lineWidth = 0.7;
  for (let i = 0; i < 150; i++) {
    const x = r() * 256,
      y = r() * 256,
      a = r() * 6.3,
      l = 2 + r() * 5;
    q.strokeStyle = r() < 0.6 ? 'rgba(70,48,24,.13)' : 'rgba(255,248,222,.2)';
    q.beginPath();
    q.moveTo(x, y);
    q.quadraticCurveTo(
      x + Math.cos(a) * l,
      y + Math.sin(a) * l,
      x + Math.cos(a + 0.3) * l * 2,
      y + Math.sin(a + 0.3) * l * 2
    );
    q.stroke();
  }
  return (rdGrain = c);
}
// an edge that has been handled: a slow wander, a fine fray, and a few real nicks
function rdEdge(w, h, r, rough) {
  const p = new Path2D(),
    side = (x0, y0, x1, y1) => {
      const l = Math.hypot(x1 - x0, y1 - y0),
        nx = -(y1 - y0) / l,
        ny = (x1 - x0) / l,
        a = r() * 6.3,
        b = r() * 6.3,
        cuts = Array.from({ length: Math.round(l / 420 + r()) }, () => [r() * l, 2 + r() * 4 * rough, 5 + r() * 16]);
      for (let d = 5; d < l - 5; d += 2.5) {
        // short of the corners, which wear round
        let k = (1 + Math.sin(d / 47 + a) + Math.sin(d / 17 + b) * 0.5) * 0.9 * rough + r() * 0.9 * rough;
        for (const [at, deep, wide] of cuts) k += deep * Math.max(0, 1 - Math.abs(d - at) / wide) * (0.7 + r() * 0.6);
        p.lineTo(x0 + ((x1 - x0) * d) / l + nx * k, y0 + ((y1 - y0) * d) / l + ny * k);
      }
    };
  side(0, 0, w, 0);
  side(w, 0, w, h);
  side(w, h, 0, h);
  side(0, h, 0, 0);
  p.closePath();
  return p;
}
// soft blotches: a few random dots, stretched until they run together
function rdBlot(q, w, h, cell, r, rgb, top) {
  const c = rdLeaf(Math.ceil(w / cell) + 2, Math.ceil(h / cell) + 2),
    k = c.getContext('2d'),
    im = k.createImageData(c.width, c.height);
  for (let i = 0; i < im.data.length; i += 4) {
    [im.data[i], im.data[i + 1], im.data[i + 2]] = rgb;
    im.data[i + 3] = r() * r() * top;
  }
  k.putImageData(im, 0, 0);
  q.drawImage(c, -cell, -cell, c.width * cell, c.height * cell);
}
// creases: paper that was balled up or sat in a pocket, lit from the upper left
function rdCrease(q, w, h, r) {
  const S = 2,
    cw = Math.ceil(w / S),
    ch = Math.ceil(h / S),
    c = rdLeaf(cw, ch),
    k = c.getContext('2d'),
    im = k.createImageData(cw, ch),
    N = 32,
    G_ = Float32Array.from({ length: N * N }, r),
    H_ = new Float32Array((cw + 1) * (ch + 1)),
    at = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = x - i,
        v = y - j,
        g = (a, b) => G_[(a & 31) + (b & 31) * N],
        s = u * u * (3 - 2 * u),
        t = v * v * (3 - 2 * v);
      return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t;
    };
  for (let y = 0, n = 0; y <= ch; y++)
    for (let x = 0; x <= cw; x++) {
      const a = (x + y * 0.45) * S,
        b = (y - x * 0.35) * S;
      H_[n++] =
        Math.abs(at(a / 120, b / 92) - 0.5) * 34 +
        Math.abs(at(a / 47 + 9, b / 58 + 5) - 0.5) * 13 +
        Math.abs(at(a / 19 + 3, b / 23 + 14) - 0.5) * 6;
    }
  for (let y = 0, i = 0; y < ch; y++)
    for (let x = 0; x < cw; x++, i += 4) {
      const n = y * (cw + 1) + x,
        d = H_[n + cw + 2] - H_[n]; // falls away to the lower right: in shade
      const v = d > 0 ? [255, 246, 216] : [58, 38, 16];
      im.data[i] = v[0];
      im.data[i + 1] = v[1];
      im.data[i + 2] = v[2];
      im.data[i + 3] = Math.min(58, Math.abs(d) * 33);
    }
  k.putImageData(im, 0, 0);
  q.drawImage(c, 0, 0, cw * S, ch * S);
}
// where something wet stood: barely darker inside, a brown line where it dried
function rdDamp(q, x, y, size, r) {
  const a = r() * 6.3,
    b = r() * 6.3;
  q.beginPath();
  for (let i = 0; i <= 90; i++) {
    const t = (i / 90) * Math.PI * 2,
      k = size * (1 + Math.sin(t * 2 + a) * 0.13 + Math.sin(t * 5 + b) * 0.05 + Math.sin(t * 11 + a) * 0.02);
    q.lineTo(x + Math.cos(t) * k, y + Math.sin(t) * k * 0.8);
  }
  q.closePath();
  q.fillStyle = 'rgba(122,84,34,.09)';
  q.fill();
  for (const [lw, al] of [
    [7, 0.035],
    [3, 0.07],
    [1, 0.16]
  ]) {
    q.lineWidth = lw;
    q.strokeStyle = `rgba(104,66,24,${al})`;
    q.stroke();
  }
}
function rdFold(q, x0, y0, x1, y1, r) {
  const l = Math.hypot(x1 - x0, y1 - y0),
    ux = (x1 - x0) / l,
    uy = (y1 - y0) / l,
    line = (o, lw, col, gap) => {
      q.strokeStyle = col;
      q.lineWidth = lw;
      q.beginPath();
      for (let d = 0, on = 0; d < l; d += 5) {
        const k = o + (r() - 0.5) * 0.9;
        q[on && r() > gap ? 'lineTo' : 'moveTo'](x0 + ux * d - uy * k, y0 + uy * d + ux * k);
        on = 1;
      }
      q.stroke();
    };
  line(3, 9, 'rgba(66,42,16,.05)', 0);
  line(1.4, 1.6, 'rgba(66,42,16,.2)', 0.06);
  line(0, 1.1, 'rgba(255,249,228,.55)', 0.22); // the ink side cracks and the white shows
}
function rdSheet(w, h, as, seed, s) {
  const r = rdRoll(seed),
    c = rdLeaf(Math.round((w + RDM * 2) * s), Math.round((h + RDM * 2) * s)),
    q = c.getContext('2d'),
    bok = as === 'bok',
    drop = (o, b, a) => Object.assign(q, { shadowColor: `rgba(0,0,0,${a})`, shadowBlur: b * s, shadowOffsetY: o * s });
  for (let i = 0; i < 5; i++) r();
  q.scale(s, s);
  q.translate(RDM, RDM);
  if (bok)
    // the pages under this one
    for (let i = 3; i; i--) {
      q.save();
      q.translate(i * 1.7, i * 1.9);
      const e = rdEdge(w - 6, h - 6, r, 0.5);
      drop(i === 3 ? 6 : 1, i === 3 ? 10 : 2, i === 3 ? 0.7 : 0.45);
      q.fillStyle = ['', '#b9a679', '#a8946a', '#8d7a55'][i];
      q.fill(e);
      q.restore();
    }
  const W_ = bok ? w - 6 : w,
    H_ = bok ? h - 6 : h,
    e = rdEdge(W_, H_, r, bok ? 0.6 : 1);
  q.save();
  drop(bok ? 1 : 6, bok ? 3 : 10, bok ? 0.5 : 0.7);
  q.fillStyle = bok ? '#d6c69d' : '#d9cba6';
  q.fill(e);
  q.restore();
  q.save();
  q.clip(e);
  q.imageSmoothingQuality = 'high';
  rdBlot(q, W_, H_, 110, r, [134, 94, 42], 105);
  rdBlot(q, W_, H_, 34, r, [126, 92, 48], 52);
  rdBlot(q, W_, H_, 9, r, [104, 76, 40], 30);
  rdBlot(q, W_, H_, 70, r, [255, 246, 214], 90);
  rdCrease(q, W_, H_, r);
  if (!bok) {
    // printed rules, faded and rubbed through in places
    q.lineWidth = 1;
    for (let y = 82.5; y < H_ - 12; y += 30)
      for (let x = 0; x < W_; x += 14) {
        q.strokeStyle = `rgba(74,98,120,${(0.14 + r() * 0.2).toFixed(2)})`;
        q.beginPath();
        q.moveTo(x, y);
        q.lineTo(x + 14, y);
        q.stroke();
      }
    for (let y = 0; y < H_; y += 11) {
      q.strokeStyle = `rgba(150,58,46,${(0.18 + r() * 0.24).toFixed(2)})`;
      q.beginPath();
      q.moveTo(40, y);
      q.lineTo(40, y + 11);
      q.stroke();
    }
  }
  rdDamp(q, W_ * (0.62 + r() * 0.4), H_ * (r() < 0.5 ? 0.02 + r() * 0.1 : 0.85 + r() * 0.15), 50 + r() * 60, r);
  if (r() < 0.6) rdDamp(q, W_ * r() * 0.3, H_ * (0.5 + r() * 0.6), 24 + r() * 40, r);
  for (let i = 0; i < 34; i++) {
    // foxing and flecks of dirt
    const x = r() * W_,
      y = r() * H_,
      z = r() * r() * 3.2 + 0.4;
    q.fillStyle = `rgba(${r() < 0.7 ? '122,74,28' : '44,32,22'},${(0.1 + r() * 0.26).toFixed(2)})`;
    q.beginPath();
    q.ellipse(x, y, z, z * (0.6 + r() * 0.4), r() * 3, 0, 7);
    q.fill();
  }
  if (bok) {
    const g = q.createLinearGradient(0, 0, 54, 0);
    g.addColorStop(0, 'rgba(38,24,10,.72)');
    g.addColorStop(0.16, 'rgba(56,36,16,.4)');
    g.addColorStop(0.5, 'rgba(80,54,24,.14)');
    g.addColorStop(1, 'rgba(80,54,24,0)');
    q.fillStyle = g;
    q.fillRect(0, 0, 54, H_);
  } else {
    rdFold(q, 0, H_ * (0.48 + r() * 0.05), W_, H_ * (0.48 + r() * 0.05), r);
    rdFold(q, W_ * (0.5 + r() * 0.04), 0, W_ * (0.5 + r() * 0.04), H_, r);
  }
  for (const [lw, al] of [
    [64, 0.05],
    [38, 0.06],
    [20, 0.08],
    [9, 0.12],
    [3.5, 0.2]
  ]) {
    // thumbs and years: the rim goes brown first
    q.lineWidth = lw;
    q.strokeStyle = `rgba(92,58,22,${al})`;
    q.stroke(e);
  }
  q.fillStyle = q.createPattern(rdGrainOf(), 'repeat');
  q.fillRect(0, 0, W_, H_);
  q.restore();
  q.lineWidth = 0.9;
  q.strokeStyle = 'rgba(246,234,202,.5)'; // the torn core of the paper
  q.stroke(e);
  if (!bok) {
    // pulled out of a ring binder, one hole gone through to the edge
    const torn = Math.floor(r() * 3);
    [0.16, 0.5, 0.84].forEach((f, i) => {
      const y = H_ * f,
        hole = new Path2D();
      for (let k = 0; k < 20; k++) {
        const t = (k / 20) * Math.PI * 2;
        hole.lineTo(17 + Math.cos(t) * (5 + r() * 0.7), y + Math.sin(t) * (5 + r() * 0.7));
      }
      hole.closePath();
      if (i === torn) {
        hole.moveTo(-3, y - 9 - r() * 4);
        hole.lineTo(6, y - 5);
        hole.lineTo(11, y - 5.5);
        hole.lineTo(17, y - 4);
        hole.lineTo(17, y + 4);
        hole.lineTo(10, y + 4);
        hole.lineTo(5, y + 3 + r() * 2);
        hole.lineTo(-3, y + 5 + r() * 5);
        hole.closePath();
      }
      q.lineWidth = 3;
      q.strokeStyle = 'rgba(70,44,18,.22)';
      q.stroke(hole);
      q.globalCompositeOperation = 'destination-out';
      q.fill(hole);
      q.globalCompositeOperation = 'source-over';
    });
  }
  return c;
}
function rdPaper(el) {
  const w = el.offsetWidth,
    h = el.offsetHeight;
  if (!w || !h) return;
  // the panel may be scaled up on a big screen, or turned on its side on a phone: paint at the size it is seen
  const b = el.getBoundingClientRect(),
    seen = Math.sqrt((b.width * b.height) / (w * h)) * (devicePixelRatio || 1);
  const as = el.classList.contains('bok') ? 'bok' : 'pad',
    s = Math.min(2, Math.round(seen * 20) / 20, Math.sqrt(2.4e6 / (w * h))),
    key = [el.dataset.id, w, h, s].join();
  if (rdKept?.key !== key) {
    const c = rdSheet(w, h, as, rdSeed(el.dataset.id), s);
    c.className = 'rdc';
    c.setAttribute('aria-hidden', 'true');
    c.style.width = w + RDM * 2 + 'px';
    c.style.height = h + RDM * 2 + 'px';
    rdKept = { key, c };
  }
  if (rdKept.c.parentNode === el) return;
  el.querySelector('.rdc')?.remove();
  el.prepend(rdKept.c);
}
// the size changes when a phone is turned and when the handwriting loads; the sheet is painted again to fit
const rdFit = new ResizeObserver(L => L.forEach(q => q.target.isConnected && rdPaper(q.target)));
function rdLay() {
  rdFit.disconnect();
  const el = $('.rd.pad,.rd.bok');
  if (!el) return;
  rdPaper(el);
  rdFit.observe(el);
}
function rdStart() {
  const el = $('.rd.wr');
  if (!el) return;
  const run = ++rdRun,
    W_ = [...el.querySelectorAll('p i')],
    // about three seconds, however long it is
    per = clamp(2900 / W_.length, 24, 75);
  let n = 0,
    t0 = performance.now(),
    sn = -1;
  const end = () => {
    el.classList.remove('wr');
    for (const w of W_) w.classList.add('in');
    el.classList.add('done');
  };
  el.addEventListener('pointerdown', () => (n = W_.length), { once: true });
  const step = () => {
    if (run !== rdRun || !el.isConnected) return;
    const upTo = Math.min(W_.length, Math.max(n, Math.floor((performance.now() - t0) / per)));
    while (n < upTo) W_[n++].classList.add('in');
    for (let i = 0; i < n; i++) if (!W_[i].classList.contains('in')) W_[i].classList.add('in');
    const w = W_[Math.max(0, n - 1)];
    if (el._on) el._on.classList.remove('at');
    (el._on = w).classList.add('at');
    if (Math.floor(n / 5) !== sn) {
      sn = Math.floor(n / 5);
      foley('keys', 0.55);
    }
    n < W_.length ? requestAnimationFrame(step) : setTimeout(end, 260);
  };
  t0 = performance.now();
  step();
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>@font-face{font-family:SWHand;font-display:block;src:url(data:font/woff2;base64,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) format('woff2')}@font-face{font-family:SWType;font-display:block;src:url(data:font/woff;base64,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) format('woff')}
.rd{position:relative;margin-top:14px}.rd h3,.rd h4,.rd p,.rd small{margin:0;padding:0;background:none;border:0;box-shadow:none;border-radius:0}.rd i{font-style:normal;display:inline-block}.rd.wr p i:not(.in){opacity:0}.rdc{position:absolute;left:-16px;top:-16px;pointer-events:none}.bok .rdb,.pad .rdb{position:relative}
.scr{padding:10px;background:#141113;border:1px solid #2e2628;border-radius:12px;box-shadow:0 10px 26px #000a}.scr .rdb{position:relative;overflow:hidden;padding:18px 20px 26px;min-height:190px;border-radius:7px;background:radial-gradient(120% 110% at 50% 40%,#170405,#070203 62%,#020001);color:#ff6250;font:16px/1.6 "SF Mono",Menlo,Consolas,"Roboto Mono","Droid Sans Mono",monospace;text-shadow:0 0 7px #ff30207a}.scr .rdb::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#0000 0 2px,#0000003d 2px 3px);box-shadow:inset 0 0 46px #000c}.scr small{display:block;color:#a83a30;font:inherit;font-size:13px;padding-bottom:9px;border-bottom:1px solid #58201c}.scr h3{margin:12px 0 0;color:#ff8674;font:700 18px/1.35 inherit;font-family:inherit}.scr h4{margin:2px 0 14px;color:#c44a3d;font:400 14px/1.4 inherit;font-family:inherit}.scr p{font:inherit;color:inherit}.scr p i:last-child::after,.scr.wr p i.at::after{content:"";display:inline-block;width:.58em;height:1.02em;margin:0 -.62em -.16em .12em;background:#ff6250;box-shadow:0 0 8px #ff302099;animation:rdc 1.06s steps(1) infinite}.scr.wr p i:last-child:not(.at)::after{display:none}@keyframes rdc{50%{opacity:0}}
.bok .rdb{padding:30px 36px 26px 52px;color:#2a1f14}.bok h4{color:#5b4a35;font:400 13px/1.3 SWType,"Courier New",monospace;text-align:center;padding-bottom:8px;border-bottom:1px solid #6b563866;-webkit-text-stroke:.25px}.bok h3{margin:18px 0 12px;font:400 20px/1.3 SWType,"Courier New",monospace;-webkit-text-stroke:.7px;text-align:center}.bok p{font:400 16.5px/1.62 SWType,"Courier New",monospace;-webkit-text-stroke:.35px;text-indent:2.2em}.bok p i{text-indent:0}.bok p i:nth-child(7n+3){opacity:.86}.bok p i:nth-child(11n){transform:translateY(.7px)}.bok small{display:block;margin-top:18px;color:#5b4a35;font:400 13px/1 SWType,"Courier New",monospace;text-align:center}
.pad .rdb{padding:60px 26px 34px 54px;color:#1f2638}.pad h3,.pad p,.pad h4{font:400 22px/30px SWHand,"Segoe Script","Bradley Hand",cursive;color:inherit;-webkit-text-stroke:.3px}.pad h3{font-size:26px;margin-bottom:30px}.pad h4{margin-top:30px;text-align:right;color:#384057}
@media(max-width:480px){.bok .rdb{padding:26px 24px 22px 38px}.pad .rdb{padding-left:50px;padding-right:18px}.scr .rdb{padding:16px 15px 22px}}</style>`
);
