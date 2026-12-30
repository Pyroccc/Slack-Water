// Slack Water: a jam you cannot miss, and filling an empty quick slot without hunting through menus.
{
  drawDueArrows.after(() => {
    if (!running || !jammed || !gun() || G.dead) return;
    const [x, y0] = toScreen(G.x, G.y, stance ? 60 : 80),
      y = y0 - 6,
      on = reload > 0,
      k = padLive ? 'RB' : TOUCH ? 'Reload' : kn('reload'),
      s = 1 + Math.max(0, Math.sin(tick * 7)) * 0.07;
    X.save();
    X.translate(x, y);
    X.scale(s, s);
    X.textAlign = 'center';
    X.lineJoin = 'round';
    X.font = '800 17px Barlow, sans-serif';
    X.lineWidth = 4.5;
    X.strokeStyle = '#0b090a';
    const t = on ? 'Clearing' : 'JAMMED';
    X.strokeText(t, 0, -16);
    X.fillStyle = on ? '#e8b06a' : '#ff4a34';
    X.fillText(t, 0, -16);
    if (!on) {
      X.font = '700 13px Barlow, sans-serif';
      const w = X.measureText(k).width / 2 + 8;
      X.beginPath();
      X.roundRect ? X.roundRect(-w, -10, w * 2, 18, 9) : X.rect(-w, -10, w * 2, 18);
      X.fillStyle = '#efe6d6';
      X.strokeStyle = '#0b090a';
      X.lineWidth = 2;
      X.stroke();
      X.fill();
      X.fillStyle = '#17100e';
      X.fillText(k, 0, 3.5);
    }
    X.restore();
  });
}

const slotFits = i => slotOk('q0', i);
function pickSlot(n) {
  const was = G.quick[n];
  if (!G.inv.some(slotFits))
    return note(
      was
        ? `Out of ${ITEMS[was].name.toLowerCase()}, and nothing else in your pack fits a quick slot.`
        : 'Nothing in your pack fits a quick slot.',
      3
    );
  openPanel(null, 'pack');
  QPICK = n;
  render();
  $('#pb').scrollTop = 0;
  if (padLive) {
    const c = PB.querySelector('.grid[data-g="inv"] .ci:not(.off)');
    if (c) {
      PFroot = $('#panel');
      setPF(c, true);
    }
    padHold.d = ['0,-1', '1,0', '0,1', '-1,0', '0,-1'][n];
    padHold.t = performance.now() + 700;
  }
}
function fillSlot(r) {
  const i = r.i;
  if (r.src !== 'inv' || !slotFits(i)) {
    msg = 'That cannot go in a quick slot. Pick food, medicine or gear.';
    render();
    return;
  }
  const n = QPICK,
    nm = nameOf(i);
  ACT.quick(i.k, n);
  QPICK = -1;
  closePanel();
  note(`${nm} is in slot ${n + 1}.`, 2.5);
  foley(i, 0.6);
}
ACT.qcancel = () => {
  QPICK = -1;
  msg = '';
};
{
  const o0 = openPanel;
  openPanel = (v, t) => {
    QPICK = -1;
    o0(v, t);
  };
  const c0 = closePanel;
  closePanel = () => {
    QPICK = -1;
    c0();
  };
  const t0 = ACT.tab;
  ACT.tab = v => {
    QPICK = -1;
    t0(v);
  };
  const p0 = PAGE.pack;
  PAGE.pack = () =>
    QPICK < 0
      ? p0()
      : `<div class="qpick"><span>Select an item for slot ${QPICK + 1}</span>${btn('qcancel', 'Cancel')}</div><div class="qpk">${p0()}</div>`;
  const l0 = cell;
  cell = (i, src, o) => {
    const h = l0(i, src, o);
    return QPICK >= 0 && !view && !(src === 'inv' && slotFits(i)) ? h.replace('class="ci ', 'class="ci off ') : h;
  };
}

/* ---------- loose drift: you can see it coming off you, and every so often you are told what to do about it ---------- */
let leakT = -99,
  leakN = 0;
{
  stepWorld.after(dt => {
    const n = G.dead ? 0 : S.loose || 0;
    if (n > leakN || (n && tick < leakT)) leakT = tick;
    if (!!n !== !!leakN) document.documentElement.classList.toggle('leak', !!n);
    leakN = n;
  });
  startWorld.after(() => {
    leakN = 0;
    leakT = -99;
    document.documentElement.classList.remove('leak');
  });
  // it pushes outward in every direction, front and back
  drawExtras.after((Q, vis) => {
    if (!leakN || !running) return;
    Q.push([G.x + G.y - 2, 7, () => leakFx(1)]);
    Q.push([G.x + G.y + 2, 7, () => leakFx(0)]);
  });
  drawDueArrows.after(() => {
    if (!running || !leakN || G.dead) return;
    const age = (tick - leakT) % 20;
    if (age > 5.5) return;
    const al = Math.min(1, age * 4, (5.5 - age) * 2),
      [x, y0] = toScreen(G.x, G.y, stance ? 60 : 80),
      y = y0 - (jammed ? 46 : needMag() ? 36 : 8),
      b = count('tin') ? 'Contain it: put it in a lead tin' : 'Contain it: find or buy a lead tin';
    X.save();
    X.globalAlpha = al;
    X.textAlign = 'center';
    X.lineJoin = 'round';
    X.strokeStyle = '#0b090a';
    X.font = '800 15px Barlow, sans-serif';
    X.lineWidth = 4;
    X.strokeText('Drift leaking', x, y - 14);
    X.fillStyle = '#a9e1ff';
    X.fillText('Drift leaking', x, y - 14);
    X.font = '600 12.5px Barlow, sans-serif';
    X.lineWidth = 3.5;
    X.strokeText(b, x, y + 2);
    X.fillStyle = '#e6e0d2';
    X.fillText(b, x, y + 2);
    X.restore();
  });
}

/* ---------- time to reload, and how to change guns ---------- */
{
  drawDueArrows.after(() => {
    const g = gun();
    if (!running || G.dead || !needMag()) return;
    const [x, y0] = toScreen(G.x, G.y, stance ? 60 : 80),
      y = y0 - 10,
      k = padLive ? 'RB' : TOUCH ? '' : kn('reload'),
      dry = g.mag < 1,
      s = dry && !calm ? 1 + Math.max(0, Math.sin(tick * 6)) * 0.06 : 1;
    X.save();
    X.translate(x, y);
    X.scale(s, s);
    X.globalAlpha = dry ? 1 : 0.8;
    X.textBaseline = 'middle';
    X.lineJoin = 'round';
    X.font = '800 15px Barlow, sans-serif';
    const w = X.measureText('Reload').width,
      bw = k ? k.length * 9 + 12 : 0,
      x0 = -(w + (k ? bw + 6 : 0)) / 2;
    if (k) {
      X.fillStyle = '#efe4cf';
      X.strokeStyle = '#0b090a';
      X.lineWidth = 3;
      X.beginPath();
      X.roundRect(x0, -10, bw, 20, 5);
      X.stroke();
      X.fill();
      X.fillStyle = '#17100e';
      X.textAlign = 'center';
      X.font = '800 13px Barlow, sans-serif';
      X.fillText(k, x0 + bw / 2, 1);
      X.font = '800 15px Barlow, sans-serif';
    }
    X.textAlign = 'left';
    X.lineWidth = 4;
    X.strokeStyle = '#0b090a';
    const tx = x0 + (k ? bw + 6 : 0);
    X.strokeText('Reload', tx, 1);
    X.fillStyle = dry ? '#ffb35c' : '#efe4cf';
    X.fillText('Reload', tx, 1);
    X.restore();
  });
  updateHud.after(() => {
    const e = $('#gun'),
      k = G.guns[0] && G.guns[1] ? (padLive ? 'Y' : TOUCH ? '' : kn('swap')) : '';
    if ((e.dataset.k || '') !== k) k ? (e.dataset.k = k) : delete e.dataset.k;
  });
}

/* ---------- the same light on the piece itself, in your pack ---------- */
{
  const c0 = cell;
  cell = (i, src, o) => {
    const h = c0(i, src, o);
    return i.drift && !i.tin && ((src === 'inv' && G?.inv.includes(i)) || (src === 'eq' && G?.belt.includes(i)))
      ? h
          .replace('class="ci ', 'class="ci lk ')
          .replace(/<\/button>$/, '<span class="lkr" aria-hidden="true"></span></button>')
      : h;
  };
}
function needMag() {
  const g = gun();
  return !!g && !jammed && !(reload > 0) && !using && g.mag <= magOf(g) * 0.25 && count('a' + GUNS[g.k].cal + g.am) > 0;
}
