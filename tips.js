// Slack Water: the full-screen map with a controller pointer, first-time pop-ups, quick-slot arrows, and the patch number.
const PATCH = 'Patch 0.7323';

/* ---------- the full map ---------- */
let FLIST = 0,
  MX = 0,
  MY = 0,
  mcSet = 0;
const fullMap = () => !$('#panel').hidden && ((!view && tab === 'map') || view?.t === 'gate'),
  mz = () => $('#mapc');
const underCur = () => {
  const c = mz();
  return (
    (c?._jobs || [])
      .map(q => [hyp(q.x - MX, q.y - MY), q.id])
      .filter(q => q[0] < 34)
      .sort((a, b) => a[0] - b[0])[0]?.[1] ?? null
  );
};
PAGE.map = () =>
  `<div class="mapw full"><div class="mz"><canvas id="mapc" aria-label="Map of the city. Tap a job, a stash or a base to choose it, tap the street to set a marker, pinch to zoom."></canvas><div class="mtop"><button data-a="mmenu">Menu</button><button data-a="mlist" class="${FLIST ? 'on' : ''}">${FLIST ? 'Hide list' : 'Jobs and stashes'}</button>${G.pin ? btn('unway', 'Clear green marker') : ''}</div>${zoomBtns(1).replace('<div class="zb">', '<div class="zb"><button data-a="close" aria-label="Back to the street">✕</button>')}${msg ? `<p class="msg mmsg" role="status">${msg}</p>` : ''}${jobCard()}${padLive && !FLIST ? `<div id="mcur" style="left:${MX}px;top:${MY}px"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="13"/><path d="M24 2v13M24 33v13M2 24h13M33 24h13"/><circle class="d" cx="24" cy="24" r="2.500"/></svg><span></span></div>` : ''}</div>${FLIST ? `<div class="mlist">${jobList()}<h3>Stashes</h3>${G.marks.map(m => `<button class="mk" data-a="goto" data-v="${m.id}"><i style="background:${TIER[m.tier].c}"></i>${TIER[m.tier].n} stash, ${Math.round(hyp(m.x - G.x, m.y - G.y) / 12)} m${G.smark === m.id ? ' (marked)' : ''}</button>`).join('') || '<p>None marked. Finish a job to get one.</p>'}<div class="sides">${sides(myStand())}<div class="side enemy"><b>Outcasts</b><span>${OUT.map(f => `<i style="background:${FACTIONS[f].col}"></i>${FACTIONS[f].name}`).join('<br>')}</span></div></div><p><small>Striped blocks are held by enemies. Dark blocks belong to nobody. Orange rings are hunting grounds and small flames are bonfires. Outcasts attack everyone on sight.</small></p></div>` : ''}</div>`;
ACT.mlist = () => {
  FLIST = FLIST ? 0 : 1;
};
ACT.mmenu = () => {
  FLIST = 0;
  tab = 'pack';
  JOBSEL = null;
  msg = '';
};
{
  const p0 = ACT.mpick;
  ACT.mpick = v => {
    p0(v);
    if (LW < 1000 || LH < 520) FLIST = 0;
    const q = jobBy(v),
      P = q && jobPos(q.t),
      c = mz();
    if (P && MV && c) {
      holdView({ _v: MV }, c.clientWidth, c.clientHeight);
      [MX, MY] = mvXY(P);
      if (['raid', 'run', 'fetch'].includes(q.t.t) || canTurn(q.t, q.t.f)) MY -= 34;
      drawMap();
      const J =
        c.querySelector('canvas')?._jobs?.find(o => o.id === q.t.id) || $('#mapc')._jobs?.find(o => o.id === q.t.id);
      if (J) {
        MX = J.x;
        MY = J.y;
      }
      mapPad.x = MX;
      mapPad.y = MY;
    }
  };
  const r0 = render;
  render = () => {
    r0();
    const f = fullMap();
    $('#panel').classList.toggle('fmap', f);
    if (f) {
      const c = mz(),
        w = c.clientWidth,
        h = c.clientHeight;
      if (!MV) drawMap();
      if (!mcSet) {
        mcSet = 1;
        [MX, MY] = mvXY(here());
      }
      MX = clamp(MX, 10, w - 10);
      MY = clamp(MY, 10, h - 10);
      drawMap();
      curAt();
    }
  };
  const o0 = openPanel;
  openPanel = (v, t) => {
    FLIST = 0;
    mcSet = 0;
    if (t === 'map' && !v) $('#panel').classList.add('fmap');
    o0(v, t);
  };
  const t0 = ACT.tab;
  ACT.tab = v => {
    FLIST = 0;
    mcSet = 0;
    $('#panel').classList.toggle('fmap', v === 'map');
    t0(v);
  };
  const c0 = closePanel;
  closePanel = () => {
    FLIST = 0;
    $('#panel').classList.remove('fmap');
    c0();
  };
}
function curAt() {
  const e = $('#mcur');
  if (!e) return;
  e.style.left = MX + 'px';
  e.style.top = MY + 'px';
  const id = underCur(),
    q = id && jobBy(id),
    t = q ? q.t.name : hotName();
  e.classList.toggle('hot', !!t);
  const s = e.querySelector('span');
  if (s.textContent !== t) s.textContent = t;
}
function mapPad(hit, down, x, y, m, rx, ry, rm, dt) {
  const c = mz(),
    w = c.clientWidth,
    h = c.clientHeight;
  let dx = m > 0.12 ? x : 0,
    dy = m > 0.12 ? y : 0;
  if (!dx && !dy) {
    dx = (down.right - down.left) * 0.6;
    dy = (down.down - down.up) * 0.6;
  }
  let pan = 0;
  if (dx || dy) {
    const slow = (underCur() || hotName()) && hyp(dx, dy) < 0.75 ? 0.5 : 1,
      v = Math.max(420, w * 0.62) * slow;
    MX += dx * v * dt;
    MY += dy * v * dt;
    const e = 46;
    if (MX < e || MX > w - e) {
      MV.x += (dx * v * dt) / MV.k;
      pan = 1;
    }
    if (MY < e || MY > h - e) {
      MV.y += (dy * v * dt) / MV.k;
      pan = 1;
    }
    MX = clamp(MX, e, w - e);
    MY = clamp(MY, e, h - e);
  }
  if (rm) {
    MV.x += (rx * 700 * dt) / MV.k;
    MV.y += (ry * 700 * dt) / MV.k;
    pan = 1;
  }
  const z = down.rt - down.lt;
  if (z) {
    const k = MV.k,
      wx = MV.x + MX / k,
      wy = MV.y + MY / k;
    MV.k = clamp(k * Math.exp(z * 1.9 * dt), kMin(w, h), KMAX);
    MV.x = wx - MX / MV.k;
    MV.y = wy - MY / MV.k;
    pan = 1;
  }
  if (pan) {
    c._v = MV;
    paintIt(c);
  }
  if (pan || dx || dy) curAt();
  if (view?.t === 'gate') return gatePad(hit, c);
  if (hit.a) {
    const id = underCur(),
      go = $('.jcard .go:not(:disabled)');
    if (
      go &&
      (id === JOBSEL || (id === null && hit.a && JOBSEL && Math.abs(MX - mapPad.x) < 6 && Math.abs(MY - mapPad.y) < 6))
    )
      go.click();
    else {
      mapTap(c, MX, MY);
      mapPad.x = MX;
      mapPad.y = MY;
    }
    return true;
  }
  if (hit.lb || hit.rb) {
    const J = mapJobs()
      .filter(
        q =>
          jobPos(q.t) &&
          !settled(q.t) &&
          (q.t.t !== 'fetch' || MV.k >= closeK(w) || canTurn(q.t, q.t.f) || q.t.id === JOBSEL)
      )
      .sort((a, b) => b.has - a.has || (jobM(a.t) ?? 1e9) - (jobM(b.t) ?? 1e9));
    if (!J.length) {
      msg = 'No jobs to show. Take some at a base.';
      render();
      return true;
    }
    const i = J.findIndex(q => q.t.id === JOBSEL),
      n = J[i < 0 ? 0 : (i + (hit.rb ? 1 : -1) + J.length) % J.length];
    ACT.mpick(n.t.id);
    render();
    return true;
  }
  if (hit.y) {
    ACT.mlist();
    render();
    return true;
  }
  if (hit.x && G.pin) {
    ACT.unway();
    render();
    return true;
  }
  if (hit.b) {
    if (JOBSEL) ACT.mclose();
    else ACT.mmenu();
    PF = null;
    render();
    return true;
  }
  if (hit.menu || hit.view) {
    closePanel();
    return true;
  }
  return true;
}
Object.assign(BARS, {
  map: [
    ['A', 'Choose'],
    ['LB RB', 'Next job'],
    ['LT RT', 'Zoom'],
    ['Y', 'List'],
    ['X', 'Clear marker'],
    ['B', 'Menu'],
    ['View', 'Street']
  ],
  mlist: [
    ['A', 'Choose'],
    ['Y', 'Hide list'],
    ['B', 'Back to map']
  ]
});

/* ---------- first-time pop-ups ---------- */
SET.tips ??= 1;
const key = (p, t, k) => (padLive ? p : TOUCH ? t : kx(k)),
  TS = (b, c = '#efe4cf') =>
    `<svg viewBox="0 0 120 64" aria-hidden="true" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const TIPS = {
  beast: [
    'Parry it',
    () =>
      TS(
        '<path d="M20 50c4-22 16-32 34-30l10-8 2 11c8 5 10 14 6 24l-10-6-6 9"/><path d="M84 14l22 34" stroke="#6fe08f" stroke-width="6"/><path d="M78 40l12-4M92 24l10-8" stroke="#6fe08f"/>'
      ),
    () =>
      `<p>Creatures rear up and flash <b class="gn">green</b> just before they strike.</p><p>${key('Press <b>X</b> twice', '<b>Tap the knife button</b> or the flash', 'Press <b>{melee}</b> twice')} during the flash to knock it back and leave it open. Miss it and the hit lands in full.</p>`
  ],
  man: [
    'Get behind something',
    () =>
      TS(
        '<rect x="52" y="26" width="24" height="28" stroke="#c99a4b"/><circle cx="30" cy="24" r="7"/><path d="M30 32v14l-6 9M30 46l7 9M32 36l16-2"/><path d="M112 20l-22 8M112 34H92" stroke="#e2563a"/>'
      ),
    () =>
      `<p>People shoot back. ${key('Hold <b>LT</b>', 'Tap the <b>stance button</b>', 'Press <b>{stance}</b>')} to steady your aim.</p><p>${key('Arrows then show nearby cover. ', '', 'Arrows then show nearby cover. ')}${key('<b>Hold the left stick</b> to face that way with a laser. Let go for the crosshair, and move it with the <b>right stick</b>. The nearest cover the laser crosses shows an <b>A</b>: press it to run there.', 'Tap the ring round the button to run to cover that way.', 'Press <b>{dash}</b> or click an arrow to run to it.')} Cover stops most of what comes your way.</p>`
  ],
  hurt: [
    'How damage works',
    () =>
      TS(
        '<rect x="12" y="8" width="96" height="20" stroke="#6d5a4c"/><rect x="12" y="36" width="96" height="20" stroke="#6d5a4c"/>' +
          [...Array(12).keys()]
            .map(
              i =>
                `<rect x="${15 + i * 7.5}" y="11" width="7.8" height="14" stroke="none" fill="${whiteC(i / 11)}"/><rect x="${15 + i * 7.5}" y="39" width="7.8" height="14" stroke="none" fill="${yellowC(i / 11)}"/>`
            )
            .join('')
      ),
    () =>
      `<p>Head, torso, arms and legs each have a number. A part is ${SND} first, and losing that costs you nothing. After that it is ${INJ}.</p><p>Bandages heal injuries. At 70 or better, one dose of ibuprofen makes those parts sound again. An injured <b>head or torso at 0</b> kills you. Bad legs slow you down, and bad arms spoil your aim.</p>`
  ],
  bleed: [
    'You are bleeding',
    () => TS('<path d="M60 8c12 18 20 26 20 36a20 20 0 0 1-40 0c0-10 8-18 20-36z" stroke="#e2563a"/>'),
    () =>
      `<p>Bleeding drains you until it is dressed. Use a <b>bandage</b> from ${key('the <b>D-pad</b>', 'the <b>four slots</b> along the bottom', 'keys <b>{q1}, {q2}, {q3} and {q4}</b>')}.</p>`
  ],
  snag: [
    'A snag',
    () =>
      TS(
        '<path d="M84 58l5-18-9-6 8-20" stroke="#8fc8ff"/><path d="M14 40l10-8 8 7-8 9zM40 28c10-10 22-12 32-6" stroke="#c99a4b"/>'
      ),
    () =>
      `<p>Snags are places where the city does something it should not. Walking into one hurts.</p><p>Throw scrap with ${key('<b>B</b>', 'the <b>scrap button</b>', '<b>{scrap}</b>')}. It shows what is there and sets the small ones off: Live Wires, Updrafts and Pilot Lights stay dead until the next Turn, a Gyre goes slack for fourteen seconds, and a lamp goes out for three.</p>`
  ],
  silt: [
    'Silt',
    () =>
      TS(
        '<path d="M34 12h52M34 12v40a8 8 0 0 0 8 8h36a8 8 0 0 0 8-8V12"/><path d="M36 38c8-6 14 5 24 0s14-5 24 0v14a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#8a6a3c" stroke="none"/>'
      ),
    () =>
      `<p>Silt gets into you inside snags, and sometimes when a creature hits you. The brown meter by your health shows how much you hold.</p><p>The more you carry, the more every hit hurts, up to half again. At <b>90%</b> it starts to kill you. A flush or a medic clears it.</p>`
  ],
  out: [
    'Outcasts',
    () =>
      TS(
        '<path d="M60 8c-20 0-28 14-28 28v18h56V36C88 22 80 8 60 8z" stroke="#e2402e"/><path d="M48 34h6M66 34h6" stroke="#e2402e" stroke-width="6"/>'
      ),
    () =>
      `<p>${OUT.map(f => FACTIONS[f].name).join(' and ')} belong to nobody and attack everyone. There is no making peace with them.</p><p>Their camps are marked in red on the map, and they keep good things in them.</p>`
  ],
  base: [
    'Your base',
    () => TS('<path d="M28 58V14h64v44M28 29h64M28 44h64"/><path d="M54 58V48h12v10" stroke="#c99a4b"/>'),
    () =>
      `<p>The main building has three floors. Trading and jobs are on the ground. Beds and <b>your chest</b> are on the second floor. Your faction's <b>leader</b> is on the third, and can sell you a building of your own.</p><p>New jobs are only handed out inside a base, from the board or on the map.</p>`
  ],
  turn: [
    'The Turn is coming',
    () => TS('<path d="M60 10a22 22 0 1 0 22 22"/><path d="M82 18v14H68" stroke="#e2563a"/>'),
    () =>
      `<p>When the siren sounds, get inside a building before the count runs out. The open street will kill you.</p><p>Afterward every snag has moved, and loot has washed back in.</p>`
  ]
};
let tcAt = 0,
  tcNext = 0;
function showTip(k) {
  (G.tips ??= {})[k] = 1;
  if (k === 'beast') G.parT = 9;
  if (k === 'man') G.covT = 1;
  running = false;
  if (using) stopUse();
  inp.fire = 0;
  inp.mx = inp.my = 0;
  L_ = null;
  runOn = false;
  const [h, pic, body] = TIPS[k];
  $('#tcard').innerHTML =
    `<div role="dialog" aria-label="${h}">${pic()}<h2>${h}</h2>${body()}<button data-tc="ok" class="go">Got it</button><button data-tc="off" class="lnk">Turn off these pop-ups</button></div>`;
  $('#tcard').hidden = false;
  $('#tcard')._k = k;
  tcAt = performance.now();
  foley('bell', 0.35);
}
function closeTip(off) {
  if (performance.now() - tcAt < 600) return;
  $('#tcard').hidden = true;
  tcNext = tick + 6;
  if (off) {
    setS('tips', 0);
    hint('Pop-ups are off. The gear menu turns them back on.', 4);
  }
  if (G && !G.dead && $('#panel').hidden) {
    running = true;
    last = performance.now();
  }
}
$('#tcard').addEventListener('click', e => {
  const b = e.target.closest('[data-tc]');
  if (b) closeTip(b.dataset.tc === 'off');
});
addEventListener(
  'keydown',
  e => {
    if ($('#tcard').hidden || !['Enter', ' ', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeTip();
  },
  true
);
let tipDue = () => {
  const T = (G.tips ??= {}),
    lost = Object.keys(LIMB).some(k => G.limb[k].w < LMAX(k) * 0.95);
  if (!T.hurt && lost) return 'hurt';
  if (!T.bleed && G.bleed > 0.8) return 'bleed';
  if (!G.in)
    for (const e of ents) {
      if (e.fix || e.hp <= 0) continue;
      const d = hyp(e.x - G.x, e.y - G.y);
      if (!e.man && !T.beast && d < 250 && sees(e.x, e.y)) return 'beast';
      if (e.man && hostile(e.f) && d < 520 && sees(e.x, e.y)) {
        if (isOut(e.f) && !T.out) return 'out';
        if (!T.man) return 'man';
      }
    }
  if (!T.silt && G.silt > 12) return 'silt';
  if (!T.turn && G.turn === 1) return 'turn';
  if (!G.in && !T.snag && nearSnags().some(s => live(s) && hyp(s.x - G.x, s.y - G.y) < SNAGS[s.k].r + 120))
    return 'snag';
  if (!T.base && baseHere() === G.f && tick > 5) return 'base';
  return null;
};
const sees = (x, y) => !solids.length || typeof los !== 'function' || los(x, y, G.x, G.y);
let tipT = 0;
function tipTick(dt) {
  if (!SET.tips || !running || G.dead || (stance && inp.fire) || (tipT -= dt) > 0) return;
  tipT = 0.25;
  if (tick < tcNext && tcNext - tick < 20) return;
  const k = tipDue();
  if (k) showTip(k);
}
{
  stepWorld.after(dt => {
    if (running && !G.dead) tipTick(dt);
  });
}
{
  const d0 = drawGear;
  drawGear = () => {
    d0();
    const e = document.createElement('div');
    e.innerHTML = `<h3>Tutorial pop-ups</h3><div class="seg"><button data-gr="tipoff" class="${SET.tips ? '' : 'on'}">Off</button><button data-gr="tipon" class="${SET.tips ? 'on' : ''}">On</button></div>`;
    const g = $('#gbox .g2');
    g.append(e);
    const v = document.createElement('small');
    v.className = 'ver';
    v.textContent = 'Slack Water, ' + PATCH;
    $('#gbox').append(v);
  };
  $('#gearm').addEventListener(
    'click',
    e => {
      const v = e.target.closest('[data-gr]')?.dataset.gr;
      if (v !== 'tipon' && v !== 'tipoff') return;
      e.stopImmediatePropagation();
      foley('dial', 0.5);
      setS('tips', v === 'tipon' ? 1 : 0);
      if (G && v === 'tipon') G.tips = {};
      drawGear();
    },
    true
  );
}
$('#ver').textContent = PATCH;

/* ---------- silt on the HUD, arrows on the quick slots ---------- */
{
  let ql = '';
  updateHud.after(() => {
    const e = $('#b-silt'),
      v = clamp(G.silt, 0, 100);
    e.firstChild.style.width = v + '%';
    e.className = 'bar silt' + (v >= 90 ? ' crit' : '');
    put('#siltn', Math.round(v) + '%');
    const q = $('#quick'),
      s = (padLive ? 'p' : TOUCH ? 't' : 'k') + hud.q;
    if (ql === s && (q.querySelector('.dp') || (TOUCH && !padLive))) return;
    ql = s;
    q.querySelectorAll('.dp').forEach(o => o.remove());
    if (TOUCH && !padLive) return;
    [...q.children].forEach((b, i) =>
      b.insertAdjacentHTML(
        'beforeend',
        padLive
          ? `<i class="dp${i > 3 ? ' long' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${i * 90}deg)"><path d="M12 3l8 10h-5v8H9v-8H4z"/></svg>${i > 3 ? '<b>LNG</b>' : ''}</i>`
          : `<i class="dp n">${kn('q' + (i + 1))}</i>`
      )
    );
  });
}
