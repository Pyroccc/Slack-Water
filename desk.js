// Slack Water: playing with a mouse and keyboard, and a settings page in four parts.

/* ---------- pressing things ---------- */
const DOWN_ = new Set();
let aimH = 0,
  whT = 0,
  lastPt = '',
  hovC = null,
  CAP = null,
  KBU = 0;
const inForm = () =>
  /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '') && document.activeElement.type !== 'range';
function runToCover() {
  if (snapTo) return;
  const a = Math.atan2((cross?.y ?? G.y) - G.y, (cross?.x ?? G.x + 1) - G.x),
    s = c => {
      const w = Math.atan2(c.y - G.y, c.x - G.x) - a;
      return Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 170 + c.q;
    };
  const c = [...COVS]
    .sort((p, q) => s(p) - s(q))
    .find(c => {
      const W_ = wayTo(c.x, c.y);
      return W_ && wayLen(W_) < c.q * 2.4 + 90;
    });
  if (c) goCover(c);
  else note('No other cover close by.', 2);
}
const DO_ = {
  fire: () => {
    inp.mouse = 1;
    inp.fire = 1;
  },
  aim: () => {
    aimH = 1;
    if (!stance) {
      inp.mouse = 1;
      setStance(true);
    }
  },
  stance: () => {
    aimH = 0;
    setStance();
  },
  dash: () => (stance ? runToCover() : tryParry()),
  reload: () => startReload(),
  ammo: () => swapAmmo(),
  swap: () => swapGun(),
  melee: () => melee(),
  strafe: () => setStrafe(),
  scrap: () => (using ? stopUse('Stopped.') : throwChalk()),
  use: () => doUse(),
  lamp: () => HB.lamp(),
  heal: () => quickHeal(),
  q1: () => useQuick(0),
  q2: () => useQuick(1),
  q3: () => useQuick(2),
  q4: () => useQuick(3),
  q5: () => useQuick(4),
  pack: () => openPanel(null, 'pack'),
  map: () => openPanel(null, 'map'),
  jobs: () => openPanel(null, 'jobs'),
  make: () => openPanel(null, 'make'),
  body: () => openPanel(null, 'body'),
  folk: () => openPanel(null, 'folk')
};
function pressed(c) {
  audioOn();
  document.activeElement?.tagName === 'BUTTON' && document.activeElement.blur();
  for (const a of actsOf(c)) {
    if (!running) return;
    keys[a] = 1;
    if (a === 'use')
      useDown(); // by the supply crate it waits to see if the key is held
    else DO_[a]?.();
  }
}
function released(c) {
  DOWN_.delete(c);
  for (const a of actsOf(c)) {
    if (KB[a].some(k => DOWN_.has(k))) continue;
    keys[a] = 0;
    if (a === 'fire') inp.fire = 0;
    if (a === 'aim' && aimH) aimH = 2;
    if (a === 'use') useUp();
  }
}
function letGo() {
  DOWN_.clear();
  useT = 0;
  for (const k in keys) keys[k] = 0;
  if (inp.mouse) inp.fire = 0;
  if (aimH) aimH = 2;
}
{
  stepWorld.before(dt => {
    if (aimH === 2) {
      aimH = 0;
      if (stance) setStance(false);
    }
    if (keys.run && !(runOn && padLive)) {
      if (G.stam < 3) winded = true;
      if (G.stam > 30) winded = false;
    }
  });
}

/* ---------- the main stash, from the supply crate ---------- */
// A press uses what is in reach, as anywhere. Held, by the supply crate, it opens the chest on the base's second floor
const USEHOLD = 380;
let useT = 0; // when the key or button went down, while it could still turn into a hold
function crateNear() {
  // the base whose supply crate is in reach, if they let you upstairs
  if (!running || G.in) return null;
  return (
    FK.find(f => {
      const [x, y] = supSpot(f);
      return hyp(x - G.x, y - G.y) < 74 && !hostileAt(f);
    }) || null
  );
}
function mainStash() {
  useT = 0;
  const f = crateNear();
  if (f) openPanel({ t: 'chest', f });
}
function useDown() {
  if (crateNear() && !using) useT = performance.now();
  else doUse();
}
function useUp() {
  if (!useT) return;
  useT = 0;
  if (running) doUse();
}
{
  const u = $('#use'),
    b = document.createElement('button');
  b.id = 'ustash';
  b.textContent = 'Main stash';
  b.hidden = true;
  b.addEventListener('click', () => {
    audioOn();
    mainStash();
  });
  u.after(b);
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>#ustash{position:absolute;background:none!important;border:0 solid #0000!important;border-radius:0!important;border-image:var(--p-bn) 32 fill/16px/0 repeat!important;color:#1b1510!important;text-shadow:0 1px 0 #fff6;filter:drop-shadow(0 2px 2px #0009);font-weight:700;white-space:nowrap;min-height:48px;padding:7px 15px;zoom:var(--hz,1)}#ustash:active{filter:brightness(.78)}.kbm #ustash::before,.padon #ustash::before{content:"Hold " var(--uk);display:inline-grid;place-items:center;height:22px;padding:0 6px;margin-right:7px;border-radius:4px;background:#17100e;color:#efe4cf;font:700 14px/1 Barlow,sans-serif;box-sizing:border-box}.padon #ustash::before{content:"Hold A";border-radius:11px;background:#3f8f4a;color:#fff}</style>'
  );
  let was = '';
  updateHud.after(() => {
    if (useT && !running) useT = 0;
    if (useT && performance.now() - useT > USEHOLD) return mainStash();
    const on = !!crateNear();
    if (b.hidden === on) b.hidden = !on;
    if (!on) return (was = '');
    // it sits on top of the button for the crate itself, wherever that is on this screen
    const s = [LW, LH, u.hidden, u.textContent, document.documentElement.className, document.body.className].join();
    if (s === was || u.hidden) return;
    was = s;
    const c = getComputedStyle(u);
    b.style.bottom = parseFloat(c.bottom) + u.offsetHeight + 8 + 'px';
    b.style.left = SET.lefty && !padLive ? c.left : 'auto';
    b.style.right = SET.lefty && !padLive ? 'auto' : c.right;
  });
}
addEventListener(
  'pointerdown',
  e => {
    lastPt = e.pointerType;
  },
  true
);
cv.addEventListener('mousedown', e => {
  if (lastPt !== 'mouse' || !running) return;
  if (locked()) {
    inp.mouse = 1;
    const b = e.button === 0 && document.elementFromPoint(inp.ax * U, inp.ay * U)?.closest('button');
    if (b) return b.click();
  } else {
    mouseTo(e);
    askLock();
  }
  if (e.button) e.preventDefault();
  if (e.button === 0 && stance && COVS.length) {
    const c = covAt(inp.ax, inp.ay);
    if (c) return goCover(c);
  }
  const c = 'Mouse' + e.button;
  DOWN_.add(c);
  pressed(c);
});
addEventListener('mouseup', e => {
  if (lastPt === 'mouse') released('Mouse' + e.button);
});
addEventListener('blur', letGo);
for (const t of ['mouseup', 'auxclick'])
  addEventListener(t, e => {
    if (e.button > 2 && G && document.body.className.includes('play')) e.preventDefault();
  }); // the side buttons should not leave the page
document.addEventListener('contextmenu', e => {
  if (lastPt !== 'touch' && document.body.className !== 'title' && !inForm()) e.preventDefault();
});
cv.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    if (!running || !e.deltaY) return;
    const n = performance.now(),
      c = e.deltaY < 0 ? 'WheelUp' : 'WheelDown',
      A = actsOf(c);
    if (e.ctrlKey && !DOWN_.has('ControlLeft') && !DOWN_.has('ControlRight'))
      return zoomWheel(e, e.deltaY < 0 ? 1 : -1);
    if (A.includes('zin') || A.includes('zout')) return zoomWheel(e, A.includes('zin') ? 1 : -1);
    if (n - whT < 220 || Math.abs(e.deltaY) < 4) return;
    whT = n;
    for (const q of [c, 'Wheel']) {
      pressed(q);
      released(q);
    }
  },
  { passive: false }
);

/* ---------- how far the crosshair goes when the mouse moves ---------- */
// At 100% the crosshair is simply where the pointer is. At anything else the game holds the pointer while you play and moves the crosshair itself.
// Where a page may not hold the pointer, distance from the middle of the screen is scaled instead.
const msOf = k => clamp(+(SET[k] ?? 1) || 1, 0.2, 3),
  msOn = () => msOf('msens') !== 1 || msOf('maim') !== 1,
  locked = () => document.pointerLockElement === cv;
let plkBad = !cv.requestPointerLock,
  plkUs = 0,
  plkT = 0,
  plkFail = 0;
function mouseTo(e) {
  inp.mouse = 1;
  if (locked()) {
    const k = (msOf('msens') * (stance ? msOf('maim') : 1)) / U;
    inp.ax = clamp(inp.ax + clamp(e.movementX || 0, -300, 300) * k, 4, vw - 4);
    inp.ay = clamp(inp.ay + clamp(e.movementY || 0, -300, 300) * k, 4, vh - 4);
    return;
  }
  const k = plkBad && msOn() ? msOf('msens') : 1;
  inp.ax = clamp(vw / 2 + (lx(e) - vw / 2) * k, 0, vw);
  inp.ay = clamp(vh / 2 + (ly(e) - vh / 2) * k, 0, vh);
}
function askLock() {
  if (plkBad || TOUCH || padLive || !running || !msOn() || locked() || performance.now() - plkT < 400) return;
  plkT = performance.now();
  try {
    cv.requestPointerLock()?.catch?.(() => {});
  } catch {
    plkBad = true;
  }
}
document.addEventListener('pointerlockerror', () => {
  if (++plkFail > 2) plkBad = true;
});
document.addEventListener('pointerlockchange', () => {
  if (locked()) {
    plkFail = 0;
    plkUs = 0;
    return;
  }
  if (plkUs) {
    plkUs = 0;
    return;
  }
  if (running && msOn()) openGear();
}); // Escape lets go of the pointer, and the browser keeps that key press to itself
(function watchLock() {
  setTimeout(watchLock, 100);
  if (locked() && (!running || padLive || !msOn())) {
    if (!plkUs) {
      plkUs = 1;
      document.exitPointerLock();
    }
  }
})();
{
  const c0 = closePanel;
  closePanel = () => {
    c0();
    wakeUp();
    if (inp.mouse) askLock();
  };
  closeGear.after(() => {
    wakeUp();
    if (inp.mouse) askLock();
  });
}

/* ---------- keys in the street and in menus ---------- */
const PAGES_ = { pack: 'pack', map: 'map', jobs: 'jobs', make: 'make', body: 'body', folk: 'folk' };
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'mouse') hovC = e.target.closest?.('.ci') || null;
});
const overItem = f => {
  if (!hovC?.isConnected) return false;
  const was = PF;
  PF = hovC;
  try {
    f();
  } finally {
    PF = was?.isConnected ? was : null;
  }
  return true;
};
function menuKey(e, c) {
  const root = padRoot();
  if (!root) return;
  const id = root.id,
    A = actsOf(c),
    has = a => A.includes(a),
    pan = id === 'panel' && fullMap() && !FLIST,
    stop = () => {
      e.preventDefault();
      return true;
    };
  if (id === 'dead' || id === 'splash') return;
  if (c === 'Escape') {
    if (id !== 'title') {
      stop();
      if (!e.repeat) padBack(root);
    }
    return;
  }
  const dx = (c === 'ArrowRight') - (c === 'ArrowLeft'),
    dy = (c === 'ArrowDown') - (c === 'ArrowUp');
  if (pan) {
    const mx = dx || has('right') - has('left'),
      my = dy || has('down') - has('up'),
      z = (c === 'Equal' || c === 'NumpadAdd') - (c === 'Minus' || c === 'NumpadSubtract'),
      m = $('#mapc');
    if ((mx || my) && MV) {
      stop();
      MV.x += (mx * 70) / MV.k;
      MV.y += (my * 70) / MV.k;
      m._v = MV;
      paintIt(m);
      return;
    }
    if (z) {
      stop();
      m._glide(z > 0 ? 1.35 : 1 / 1.35);
      return;
    }
  } else {
    if (dx || dy) {
      stop();
      if (PF?.type === 'range' && dx) return padSlide(dx);
      if (!PF?.isConnected || PFroot !== root) padFocus(root);
      else padMove(dx, dy, root);
      KBU = 1;
      document.documentElement.classList.add('kring');
      return;
    }
    if ((c === 'Enter' || c === 'NumpadEnter') && PF?.isConnected && KBU) {
      stop();
      if (!e.repeat) {
        clickPF();
        if (padRoot() === root) padFocus(root);
      }
      return;
    }
  }
  if (e.repeat) {
    if (c === 'Tab') e.preventDefault();
    return;
  }
  if (id !== 'panel') {
    if ((c === 'BracketLeft' || c === 'BracketRight') && (id === 'tut' || id === 'gearm' || id === 'title')) {
      stop();
      padTabs(c === 'BracketRight' ? 1 : -1, root);
    }
    return;
  }
  for (const p in PAGES_)
    if (has(p)) {
      stop();
      if (view || tab === PAGES_[p] || p === 'pack') return closePanel();
      ACT.tab(PAGES_[p]);
      return render();
    }
  if (view?.t === 'loot') {
    if (has('use')) {
      stop();
      return $('#ta')?.click();
    }
    if (c === 'KeyR') {
      stop();
      return $('#ts')?.click();
    }
    if (c === 'KeyX') {
      stop();
      return overItem(() => padExtra('y'));
    }
    if (c === 'KeyF') {
      stop();
      return overItem(() => padExtra('rt'));
    }
    return;
  }
  if (view?.t === 'chest') {
    if (c === 'KeyR') {
      stop();
      return padExtra('x');
    }
    if (c === 'KeyT') {
      stop();
      return padExtra('y');
    }
    return;
  }
  if (c === 'KeyX') {
    stop();
    return overItem(() => padExtra('x'));
  }
  if (c === 'KeyR') {
    stop();
    return padExtra('y');
  }
  if (c === 'KeyQ' || c === 'BracketLeft') {
    stop();
    return padTabs(-1, root);
  }
  if (c === 'KeyE' || c === 'BracketRight') {
    stop();
    return padTabs(1, root);
  }
}
addEventListener('keydown', e => {
  const c = keyCode(e);
  if (
    (!G && padRoot()?.id === undefined) ||
    inForm() ||
    e.metaKey ||
    (e.ctrlKey && !actsOf('ControlLeft').length && !actsOf('ControlRight').length)
  )
    return;
  if (!running) return menuKey(e, c);
  if (c === 'Escape') {
    e.preventDefault();
    if (!e.repeat) using ? stopUse('Stopped.') : openGear();
    return;
  }
  const A = actsOf(c);
  if (!A.length) return;
  e.preventDefault();
  if (e.repeat) return;
  DOWN_.add(c);
  askLock();
  if (A.some(a => ['up', 'down', 'left', 'right'].includes(a))) {
    inp.mx = inp.my = 0;
  }
  pressed(c);
});
addEventListener('keyup', e => released(keyCode(e)));
document.addEventListener('pointermove', e => {
  if (KBU && e.pointerType === 'mouse' && !padLive && hyp(e.movementX, e.movementY) > 3) {
    KBU = 0;
    PF?.classList.remove('pf');
    PF = null;
    document.documentElement.classList.remove('kring');
  }
});
$('#pb').addEventListener('contextmenu', e => {
  // the right button wears it, uses it, or takes it
  const el = e.target.closest('.ci');
  if (!el || lastPt !== 'mouse') return;
  e.preventDefault();
  const r = REG[el.dataset.n],
    i = r?.i;
  if (!i) return;
  hovC = el;
  if (r.src === 'loot') return canWear(i) ? overItem(() => padExtra('rt')) : el.click();
  if (r.src !== 'inv' || view) return;
  audioOn();
  if (i.gun) ACT.equip(i.id, G.guns[0] && !G.guns[1] ? 1 : G.cur);
  else if (i.suit || i.hat || i.pack) ACT.equip(i.id, 0);
  else if (canWear(i)) wearNow(i);
  else if (USET[i.k]) return ACT.use(i.k);
  else return;
  if (!$('#panel').hidden) render();
});

/* ---------- names of keys on the screen ---------- */
{
  let was = '';
  updateHud.after(() => {
    const on = !TOUCH && !padLive,
      s = on + '|' + kn('use');
    if (s !== was) {
      was = s;
      const h = document.documentElement;
      h.classList.toggle('kbm', on);
      h.style.setProperty('--uk', JSON.stringify(kn('use')));
      for (const [q, a, t] of [
        ['#reload', 'reload', 'Reload'],
        ['#swap', 'swap', 'Swap guns'],
        ['#stance', 'stance', 'Shooting stance'],
        ['#strafe', 'strafe', 'Strafe'],
        ['#lamp', 'lamp', 'Flashlight'],
        ['#amm', 'ammo', 'Swap ammo type']
      ]) {
        const b = $(q);
        if (b) b.title = on ? `${t} (${kn(a)})` : '';
      }
    }
  });
}

/* ---------- settings, in four parts ---------- */
let gtab = 'show',
  rst = 0,
  knote = '';
const GT = { play: 'Game', show: 'Display', sound: 'Sound', ctrl: 'Controls' };
const midGame = () => G && !G.dead && /\b(play|paused)\b/.test(document.body.className); // not on the title, where the last game may still be in memory
const segs = (h, L) =>
    `<div><h3>${h}</h3><div class="seg">${L.map(([v, l, on, off]) => `<button data-gr="${v}" class="${on ? 'on' : ''}" ${off ? 'disabled' : ''}>${l}</button>`).join('')}</div></div>`,
  onoff = (h, k) =>
    segs(h, [
      [`set:${k}:0`, 'Off', !SET[k]],
      [`set:${k}:1`, 'On', !!SET[k]]
    ]);
const keyTable = () =>
  `<div class="kt">${KACT.map(([g, L]) => `<h3>${g}</h3>${L.map(([a, l]) => `<div class="kr"><span>${l}</span>${[0, 1].map(i => `<button data-kb="${a}:${i}" class="${CAP?.a === a && CAP.i === i ? 'cap' : ''}" aria-label="${l}, ${i ? 'second' : 'first'} key">${CAP?.a === a && CAP.i === i ? 'Press a key' : esc(codeName(KB[a][i])) || '<em>None</em>'}</button>`).join('')}</div>`).join('')}`).join('')}</div>`;
const msRows = () =>
  `<div class="vols msr">${[
    ['msens', 'Mouse sensitivity'],
    ['maim', 'In shooting stance']
  ]
    .map(
      ([k, l]) =>
        `<label><span>${l}</span><input type="range" min="20" max="300" step="5" value="${Math.round(msOf(k) * 100)}" data-ms="${k}"><b>${Math.round(msOf(k) * 100)}%</b></label>`
    )
    .join(
      ''
    )}</div><small class="kh">At 100% the crosshair follows your pointer. The stance setting is on top of the first one.</small><button data-gr="msreset">Reset sensitivity</button>`;
$('#gearm').addEventListener('input', e => {
  const k = e.target.dataset?.ms;
  if (!k) return;
  setS(k, +e.target.value / 100);
  e.target.nextElementSibling.textContent = e.target.value + '%';
});
const GP_ = {
  show: () =>
    `<div class="gset">${
      TOUCH
        ? segs('Screen', [
            ['wide', 'Sideways', looks() === 'wide'],
            ['tall', 'Upright', looks() !== 'wide']
          ])
        : ''
    }${segs(
      'Brightness',
      [
        [0.8, 'Darker'],
        [1, 'Normal'],
        [1.45, 'Brighter']
      ].map(([v, l]) => ['set:bright:' + v, l, SET.bright === v])
    )}${segs(
      'Graphics',
      [
        [0, 'Auto'],
        [1, 'Low'],
        [3, 'Medium'],
        [2, 'High']
      ].map(([v, l]) => ['set:gfx:' + v, l, (SET.gfx || 0) === v])
    )}<small class="kh" style="grid-column:1/-1;margin-top:-4px">${SET.gfx ? 'Low is the smoothest and easiest on the battery: simple shadows, no fog, plainer figures.' : `${COARSE ? 'Phone' : 'Computer'} detected. Auto is on ${['low', 'medium', 'high'][LV]} right now.${COARSE ? ' High adds body-shaped shadows.' : ''}`}</small>${segs(
      'Frame rate limit',
      [30, 60, 120, 200].map(v => ['fps:' + v, v, fpsMax() === v])
    )}<small class="kh" style="grid-column:1/-1;margin-top:-4px">The most frames a second. 30 saves battery. No limit can pass what your screen shows, and the game settles on an even rate if it cannot keep up.</small>${segs(
      'FPS counter',
      [
        ['fpsc:0', 'Off', !SET.showfps],
        ['fpsc:1', 'On', !!SET.showfps]
      ]
    )}${segs('Stamina bar', [
      ['set:stamup:0', 'Below slots', !SET.stamup],
      ['set:stamup:1', 'Above slots', !!SET.stamup]
    ])}${onoff('Film grain', 'grain')}${onoff('Screen shake', 'shake')}${onoff('Lightning', 'flash')}${segs('Blood', [
      ['set:blood:0', 'Reduced', !SET.blood],
      ['set:blood:1', 'Full', !!SET.blood]
    ])}</div>${scrBox()}`,
  sound: () =>
    `<div class="gset">${segs('Music', [
      ['mus:0', 'Off', SET.music === 0],
      ['mus:1', 'On', SET.music !== 0]
    ])}</div><div class="vols">${Object.keys(VOLS)
      .map(
        k =>
          `<label><span>${VOLS[k][0]}</span><input type="range" min="0" max="100" step="5" value="${Math.round(volOf(k) * 100)}" data-vol="${k}"><b>${Math.round(volOf(k) * 100)}</b></label>`
      )
      .join('')}</div>`,
  ctrl: () =>
    `<div class="gset">${segs('Xbox controller', [
      ['padoff', 'Off', SET.pad === 0],
      ['padon', 'On', SET.pad !== 0]
    ])}${
      TOUCH
        ? segs('Move with', [
            ['set:lefty:0', 'Left thumb', !SET.lefty],
            ['set:lefty:1', 'Right thumb', !!SET.lefty]
          ])
        : ''
    }</div>${SET.pad !== 0 ? `<p class="${getPad() ? 'ok' : 'mid'}">${padName()}</p>` : ''}<h3>How to play</h3><div class="g3k">${[
      ['tkeys', 'Mouse and keyboard'],
      ['tpad', 'Controller'],
      ['tphone', 'Phone']
    ]
      .map(([v, l]) => `<button data-gr="${v}">${l}</button>`)
      .join(
        ''
      )}</div><h3>Mouse and keyboard</h3>${msRows()}<h3>Keys</h3><small class="kh">Choose a slot, then press a key or mouse button, or roll the wheel. Escape cancels and Backspace clears it.</small>${knote ? `<p class="mid" role="status">${knote}</p>` : ''}${keyTable()}<button data-gr="keyreset">Put all keys back to normal</button>`,
  play: () =>
    `<div class="gset">${segs('Tutorial pop-ups', [
      ['tipoff', 'Off', !SET.tips],
      ['tipon', 'On', !!SET.tips]
    ])}${segs('Start button asks about tutorials', [
      ['askoff', 'Off', !SET.ask],
      ['askon', 'On', !!SET.ask]
    ])}${segs('Fill empty quick slots', [
      ['aqoff', 'Off', SET.autoq === 0],
      ['aqon', 'On', SET.autoq !== 0]
    ])}</div><h3>Reset the tutorial</h3><p>Clears your progress in the playable tutorial and shows every pop-up tip in the game again. Your saves are not touched.</p><button data-gr="tutreset" class="${rst === 1 ? 'warn' : ''}">${rst === 2 ? 'Tutorial reset' : rst === 1 ? 'Press again to reset' : 'Reset the tutorial'}</button>`
};
drawGear = () => {
  const b = $('#gbox'),
    st = b.querySelector('.gw')?.scrollTop || 0,
    same = b._t === gtab;
  b._t = gtab;
  b.innerHTML = `<h2>Settings</h2><div class="seg gtabs" role="tablist">${Object.keys(GT)
    .map(
      k =>
        `<button role="tab" data-gt="${k}" aria-selected="${gtab === k}" class="${gtab === k ? 'on' : ''}">${GT[k]}</button>`
    )
    .join(
      ''
    )}</div><div class="gw">${GP_[gtab]()}</div><div class="acts gend">${midGame() ? '<button data-gr="menu">Back to main menu</button>' : ''}<button data-gr="close" class="go">Done</button></div><small class="ver">Slack Water, ${PATCH}</small>`;
  if (same) b.querySelector('.gw').scrollTop = st;
};
function resetTutorial() {
  keepSet(SCHK, []);
  setS('tips', 1);
  setS('lootn', 0);
  if (G) {
    G.tips = {};
    for (const k of ['parT', 'covT', 'compT', 'stiffT', 'hintS']) G[k] = 0;
  }
  const s = $('#schl');
  if (s) s.textContent = 'Play the tutorial';
}
{
  const o0 = openGear;
  openGear = () => {
    letGo();
    rst = 0;
    knote = '';
    CAP = null;
    o0();
  };
  closeGear.before(() => {
    CAP = null;
  });
  $('#gearm').addEventListener(
    'click',
    e => {
      const t = e.target.closest('[data-gt]'),
        k = e.target.closest('[data-kb]'),
        v = e.target.closest('[data-gr]')?.dataset.gr,
        eat = () => {
          e.stopImmediatePropagation();
          audioOn();
          foley('dial', 0.5);
        };
      if (CAP && !k) CAP = null;
      if (t) {
        eat();
        gtab = t.dataset.gt;
        rst = 0;
        knote = '';
        drawGear();
        $('#gbox .gw').scrollTop = 0;
      } else if (k) {
        eat();
        if (performance.now() - capAt < 250) return;
        const [a, i] = k.dataset.kb.split(':');
        CAP = { a, i: +i };
        knote = '';
        drawGear();
      } else if (v?.startsWith('fps:')) {
        eat();
        setFps(+v.slice(4));
        drawGear();
      } else if (v?.startsWith('fpsc:')) {
        eat();
        showFps(+v.slice(5));
        drawGear();
      } else if (v?.startsWith('set:')) {
        eat();
        const [, q, n] = v.split(':');
        if (+(SET[q] || 0) !== +n) ACT.set(q, n);
        drawGear();
      } else if (v === 'tkeys') {
        eat();
        tt = 'keys';
        openTut();
      } else if (v === 'msreset') {
        eat();
        setS('msens', 1);
        setS('maim', 1);
        drawGear();
      } else if (v === 'keyreset') {
        eat();
        for (const a in KDEF) KB[a] = [...KDEF[a]];
        keepKeys();
        knote = 'All keys are back to normal.';
        drawGear();
      } else if (v === 'tutreset') {
        eat();
        if (rst === 1) {
          resetTutorial();
          rst = 2;
        } else rst = 1;
        drawGear();
      }
    },
    true
  );
}
let capAt = -1e9;
function bindTo(c) {
  const { a, i } = CAP;
  CAP = null;
  if (c === 'Mouse0') capAt = performance.now();
  const from = c ? Object.keys(KB).filter(b => b !== a && KB[b].some(k => sameKey(k, c))) : [];
  if (c) for (const b in KB) KB[b] = KB[b].map(k => (sameKey(k, c) ? '' : k));
  KB[a][i] = c;
  keepKeys();
  const nm = b => KACT.flatMap(g => g[1]).find(q => q[0] === b)[1];
  knote = from.length
    ? `${codeName(c)} was taken from: ${from.map(nm).join(', ')}.${from.some(b => !KB[b][0] && !KB[b][1]) ? ' That now has no key.' : ''}`
    : '';
  foley('dial', 0.8);
  drawGear();
}
addEventListener(
  'keydown',
  e => {
    if (!CAP || $('#gearm').hidden) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    const c = keyCode(e);
    if (c === 'Escape') {
      CAP = null;
      return drawGear();
    }
    if (/^(Meta|OS|F\d)/.test(c)) return;
    bindTo(c === 'Backspace' || c === 'Delete' ? '' : c);
  },
  true
);
addEventListener(
  'mousedown',
  e => {
    if (!CAP || lastPt !== 'mouse') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    bindTo('Mouse' + e.button);
  },
  true
);
addEventListener(
  'wheel',
  e => {
    if (!CAP) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    bindTo(/^z(in|out)$/.test(CAP.a) ? (e.deltaY < 0 ? 'WheelUp' : 'WheelDown') : 'Wheel');
  },
  { capture: true, passive: false }
);
{
  const t0 = padTabs;
  padTabs = (d, root) => {
    if (root.id !== 'gearm') return t0(d, root);
    gtab = step(Object.keys(GT), gtab, d);
    rst = 0;
    drawGear();
    PF = null;
    PFsig = PFbox = null;
    foley('cloth', 0.4);
  };
  FIRST['#gearm'] = () => '.gtabs .on';
}
if (!TOUCH) {
  tt = 'keys';
}
TP.keys = () =>
  `<p>Every key can be changed in <b>Settings, Controls</b>.</p>${KACT.map(([g, L]) => `<h3>${g}</h3>${pmap(L.map(([a, l]) => [KB[a].filter(Boolean).map(codeName).join(' or ') || 'No key', l]))}`).join('')}<p>Hold <b>${kn('use')}</b> by the supply crate to open your main stash, the chest on the second floor.</p><h3>In menus</h3>${pmap(
    [
      ['Left mouse', 'Choose, or drag to move, wear and combine'],
      ['Right mouse', 'Equip it, use it, or take it'],
      ['Q and E', 'Change pages'],
      [kn('use'), 'Take all when looting'],
      ['R', 'Take only small items'],
      ['X', 'Take apart what the mouse is over'],
      ['F', 'Equip what the mouse is over when looting'],
      ['Arrows and Enter', 'Choose without the mouse'],
      ['Escape', 'Back. In the street, settings.']
    ]
  )}<h3>On the map</h3>${pmap([
    ['Drag', 'Move the map'],
    ['Mouse wheel', 'Zoom'],
    ['Movement keys', 'Move the map'],
    ['+ and -', 'Zoom']
  ])}`;
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#gearm #gbox{display:flex!important;align-items:stretch!important;flex-direction:column;gap:8px;width:min(760px,100%)!important;max-height:calc(var(--vh)*100 - 28px);padding:14px 18px 12px}#gbox h2{margin:0}#gbox .gtabs{flex:none}#gbox .gtabs button{font-weight:700}#gbox .gw{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 4px 6px 0}#gbox .gw>button{width:100%;margin-top:10px}#gbox .gset{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:0 18px}#gbox .vols{margin:8px 0}#gbox .gend{flex:none;display:flex;gap:8px;margin:0}#gbox .gend button{flex:1 1 0;min-width:0;margin:0}#gbox .ver{flex:none}#gbox .msr label{display:grid!important;grid-template-columns:138px minmax(0,1fr) 52px!important;gap:10px}#gbox .msr b{width:auto;text-align:right}#gbox .g3k{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}#gbox .g3k button{margin:0;width:100%}#gbox .gtabs button{padding-left:4px;padding-right:4px;min-width:0}#gbox .vols{max-width:none;width:100%}#gbox .scr{margin:0}#gbox .warn{background:#a8402e;color:#fff}.kh{display:block}.kt{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(330px,100%),1fr));gap:4px 22px;align-items:center}.kt h3{grid-column:1/-1}.kr{display:grid;grid-template-columns:minmax(0,1fr) 104px 104px;gap:5px;align-items:center;font-size:14.5px}.kr button{min-height:34px;padding:4px 6px;font-size:13.5px;background:#231e1d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kr button em{opacity:.5;font-style:normal}.kr .cap{background:#e3c17e!important;color:#17100e!important}.kbm #use::before,.kbm #thumbs #ta::before{content:var(--uk);display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 5px;margin-right:7px;border-radius:4px;background:#17100e;color:#efe4cf;font:700 14px/1 Barlow,sans-serif;box-sizing:border-box}@media(max-width:420px){.kr{grid-template-columns:minmax(0,1fr) 84px 84px}}</style>`
);

// Ctrl and W together close a browser tab, and no page can stop that key. So ask first if it happens in the middle of a game, and take the keys over in full screen, where that is allowed.
{
  let at = -9e9;
  addEventListener(
    'keydown',
    e => {
      if (e.ctrlKey || e.code === 'ControlLeft') at = performance.now();
    },
    true
  );
  addEventListener('beforeunload', e => {
    if (running && G && !G.dead && performance.now() - at < 1500) {
      e.preventDefault();
      e.returnValue = '';
      letGo();
    }
  });
  document.addEventListener('fullscreenchange', () => {
    try {
      if (document.fullscreenElement)
        navigator.keyboard
          ?.lock?.(['ControlLeft', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyT', 'KeyN', 'Tab'])
          .catch(() => 0);
      else navigator.keyboard?.unlock?.();
    } catch (e_) {
      oops(e_, 'desk');
    }
  });
}
