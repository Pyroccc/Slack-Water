// Slack Water: the gear menu, an Xbox controller for everything, and the two pages that explain the controls.

/* ---------- gear menu ---------- */
let gearBack = false;
const setS = (k, v) => {
  SET[k] = v;
  saveSettings();
};
const padName = () => {
  const p = getPad();
  return p
    ? 'Connected and working.'
    : navigator.getGamepads
      ? 'None found. Pair it with this device, then press any button on it.'
      : 'This browser does not support controllers.';
};
function drawGear() {
  const w = looks() === 'wide',
    on = SET.pad !== 0 ? 1 : 0;
  $('#gbox').innerHTML =
    `<h2>Settings</h2><div class="g2"><div>${TOUCH ? `<h3>Screen</h3><div class="seg"><button data-gr="wide" class="${w ? 'on' : ''}">Sideways</button><button data-gr="tall" class="${w ? '' : 'on'}">Upright</button></div>` : ''}</div><div><h3>Xbox controller</h3><div class="seg"><button data-gr="padoff" class="${on ? '' : 'on'}">Off</button><button data-gr="padon" class="${on ? 'on' : ''}">On</button></div>${on ? `<p class="${getPad() ? 'ok' : 'mid'}">${padName()}</p>` : ''}</div></div><div class="g3"><button data-gr="tphone">How to play: phone</button><button data-gr="tpad">How to play: controller</button></div>${scrBox()}${G && document.body.className.includes('play') ? '<button data-gr="menu">Main menu</button>' : ''}<button data-gr="close" class="go">Done</button>`;
}
const UIS = [0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6, 1.8, 2],
  RESL = [
    [0, 'Auto'],
    [720, '720p'],
    [1080, '1080p'],
    [1440, '1440p'],
    [9999, 'Full']
  ];
function scrBox() {
  const px = Math.round(innerWidth * (devicePixelRatio || 1)),
    py = Math.round(innerHeight * (devicePixelRatio || 1)),
    pc = Math.round((U / UA) * 100),
    i = UIS.indexOf(SCR.ui),
    f = document.fullscreenEnabled && !TOUCH;
  return `<div class="scr"><h3>Interface size</h3><div class="uis"><button data-gr="uidn" aria-label="Smaller" ${i <= 0 ? 'disabled' : ''}>−</button><b>${pc}%</b><button data-gr="uiup" aria-label="Bigger" ${i >= UIS.length - 1 || U < UA * SCR.ui - 0.001 ? 'disabled' : ''}>+</button><button data-gr="uiauto" class="${SCR.ui === 1 ? 'on' : ''}">Auto</button></div><small>Found a ${px} × ${py} window. Auto fits everything to it.</small><h3>Resolution</h3><div class="seg">${RESL.map(([v, n]) => `<button data-gr="res${v}" class="${SCR.res === v ? 'on' : ''}">${n}</button>`).join('')}</div><small>Drawing at ${cv.width} × ${cv.height}. Lower is faster.</small>${f ? `<button data-gr="full">${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}</button>` : ''}</div>`;
}
const uiStep = d => {
  const i = UIS.indexOf(SCR.ui);
  saveScr({ ui: UIS[clamp((i < 0 ? 3 : i) + d, 0, UIS.length - 1)] });
};
addEventListener('resize', () =>
  setTimeout(() => {
    if (!$('#gearm').hidden) drawGear();
  }, 40)
);
function openGear() {
  gearBack = running;
  running = false;
  inp.fire = inp.mx = inp.my = 0;
  L_ = null;
  runOn = false;
  drawGear();
  $('#gearm').hidden = false;
}
const closeGear = hookable(function closeGear() {
  $('#gearm').hidden = true;
  if (gearBack && G && !G.dead && $('#panel').hidden && $('#limbs').hidden && $('#tip').hidden) {
    running = true;
    last = performance.now();
  }
  gearBack = false;
});
document.addEventListener(
  'click',
  e => {
    if (!e.target.closest('[data-gear]')) return;
    e.stopPropagation();
    audioOn();
    openGear();
  },
  true
);
$('#gearm').addEventListener('click', e => {
  if (e.target.id === 'gearm') return closeGear();
  const b = e.target.closest('[data-gr]');
  if (!b) return;
  const v = b.dataset.gr;
  audioOn();
  foley('dial', 0.5);
  if (v === 'wide' || v === 'tall') {
    look(v);
    setTimeout(drawGear, 30);
  } else if (v === 'padon' || v === 'padoff') {
    setS('pad', v === 'padon' ? 1 : 0);
    padLook();
  } else if (v === 'uidn' || v === 'uiup') uiStep(v === 'uiup' ? 1 : -1);
  else if (v === 'uiauto') saveScr({ ui: 1 });
  else if (v.startsWith('res')) saveScr({ res: +v.slice(3) });
  else if (v === 'full') {
    try {
      (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(
        () => {}
      );
    } catch (e_) {
      oops(e_, 'pad');
    }
  } else if (v === 'menu') {
    closeGear();
    openPanel({ t: 'quit', quit: 1 });
    return;
  } else if (v === 'tphone' || v === 'tpad') {
    tt = v === 'tpad' ? 'pad' : 'phone';
    openTut();
  } else return closeGear();
  if (!$('#gearm').hidden) drawGear();
});

/* ---------- reading the controller ---------- */
const BN_ = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'l3', 'r3', 'up', 'down', 'left', 'right'];
let padWas = {},
  padLive = false,
  padHold = {},
  padUse = 0,
  winded = false;
let awake = 0;
const AUTO = () => SET.pad === undefined || SET.pad === null; // with nothing chosen, a controller takes over the moment it is touched, and the screen takes back when it is
function padStir() {
  const p = rawPad();
  if (!p) {
    awake = 0;
    return;
  }
  const now = performance.now();
  if (p.buttons.some(b => b.pressed || b.value > 0.35) || p.axes.slice(0, 4).some(a => Math.abs(a) > 0.45)) awake = now;
}
addEventListener(
  'pointerdown',
  e => {
    if (AUTO() && awake && e.pointerType === 'touch' && performance.now() - awake > 1500) {
      awake = 0;
      padLook();
    }
  },
  true
);
function getPad() {
  return SET.pad === 0 || (AUTO() && !awake) ? null : rawPad();
}
function rawPad() {
  try {
    return (
      [...(navigator.getGamepads?.() || [])].find(p => p && p.connected !== false && p.buttons?.length >= 12) || null
    );
  } catch {
    return null;
  }
}
function padBuzz(n) {
  if (!padLive || n < 25 || SET.shake === 0) return;
  try {
    getPad()
      ?.vibrationActuator?.playEffect?.('dual-rumble', {
        duration: Math.min(220, n * 4),
        strongMagnitude: Math.min(1, n / 60),
        weakMagnitude: 0.4
      })
      .catch?.(() => {});
  } catch (e_) {
    oops(e_, 'pad');
  }
}
const dead = (x, y) => {
  const d = hyp(x || 0, y || 0);
  if (d < 0.2) return [0, 0, 0];
  const m = Math.min(1, (d - 0.2) / 0.72);
  return [(x / d) * m, (y / d) * m, m];
};
function padLook() {
  const on = !!getPad();
  if (on !== padLive) {
    padLive = on;
    document.documentElement.classList.toggle('padon', on);
    PF = null;
    document.querySelectorAll('.pf').forEach(e => e.classList.remove('pf'));
    if (!on) {
      $('#padbar').hidden = true;
      inp.fire = inp.mx = inp.my = inp.ax = inp.ay = 0;
      runOn = false;
    }
    relook?.();
  }
  return on;
}
addEventListener('gamepadconnected', () => {
  padLook();
  if (!$('#gearm').hidden) drawGear();
  if (running)
    note(
      SET.pad === 0
        ? 'Controller found. Turn it on with the gear button.'
        : 'Controller found. Press any button to use it.',
      6
    );
});
addEventListener('gamepaddisconnected', () => padGone());
function padGone() {
  if (!padLive || getPad()) return;
  const lost = !rawPad();
  padLook();
  if (running && lost) {
    openPanel(null);
    msg = 'The controller disconnected, so the game paused. The touch buttons are back.';
    render();
  }
  if (!$('#gearm').hidden) drawGear();
}

/* ---------- in the street ---------- */
let xT = 0,
  xDid = 0,
  both = 0,
  ltHold = 0; // stick clicks act when you let go, so both together can mean something else
function padPlay(p, hit, down, up_) {
  const [lx_, ly_, lm] = dead(p.axes[0], p.axes[1]),
    [rx, ry, rm] = dead(p.axes[2], p.axes[3]);
  if (lm || rm || down.rt || down.lt) {
    inp.mouse = 0;
    padUse = 1;
  }
  if (padUse) {
    if (stance) {
      inp.mx = inp.my = inp.ax = inp.ay = 0;
      runOn = false;
    } else {
      inp.mx = lx_;
      inp.my = ly_;
      inp.ax = rm > 0.15 ? rx / rm : 0;
      inp.ay = rm > 0.15 ? ry / rm : 0;
      if (G.stam < 3) winded = true;
      if (G.stam > 30) winded = false;
      runOn = lm > 0.97 && !winded;
    }
    if (!lm && !rm && !down.rt && !down.lt) padUse = 0;
  } // a released stick writes its zeros once, then leaves touch alone
  if (hit.rt) {
    audioOn();
    inp.fire = 1;
  }
  if (up_.rt) inp.fire = 0;
  if (hit.lt) {
    ltHold = 1;
    if (!stance) setStance(true);
  } else if (ltHold && !down.lt) {
    ltHold = 0;
    if (stance) setStance(false);
  }
  padAim(lx_, ly_, lm, rx, ry, rm);
  if (hit.x) melee();
  if (hit.lb && !stance) setStrafe();
  if (hit.a) {
    audioOn();
    if (!(stance && aimGo())) useDown();
  }
  if (up_.a) useUp();
  if (hit.rb) {
    xT = performance.now();
    xDid = 0;
  }
  if (down.rb && xT && !xDid && performance.now() - xT > 380) {
    xDid = 1;
    swapAmmo();
  }
  if (up_.rb && xT) {
    if (!xDid) startReload();
    xT = 0;
  }
  if (hit.y) swapGun();
  if (hit.b) using ? stopUse('Stopped.') : throwChalk();
  ['right', 'down', 'left'].forEach((d, i) => {
    if (hit[d]) useQuick(i + 1);
  });
  {
    const n5 = performance.now(),
      b5 = $('#quick').children[4];
    if (hit.up) {
      upT = n5;
      b5?.classList.add('held5');
    }
    if (upT && down.up && n5 - upT > 420) {
      upT = 0;
      b5?.classList.remove('held5');
      if (n5) useQuick(4);
    } else if (upT && !down.up) {
      const q = n5 - upT;
      upT = 0;
      b5?.classList.remove('held5');
      if (q < 1500) useQuick(0);
    }
  } // up: a tap is slot 1, a long press is slot 5
  if (down.l3 && down.r3) both = 1;
  if (up_.l3 || up_.r3) {
    if (both === 1) {
      both = 2;
      return openPanel(null, 'body');
    }
    if (both !== 2) {
      if (up_.r3) return openPanel(null, 'make');
      HB.lamp();
    }
  }
  {
    const n6 = performance.now();
    if (hit.view) viewT = n6;
    if (viewT && down.view && n6 - viewT > 280 && !EWH) emoOpen();
    if (EWH && !EWH.tap) {
      if (hyp(rx, ry) > 0.4) emoAim(rx * 80, ry * 80);
      else if (hyp(lx_, ly_) > 0.4) emoAim(lx_ * 80, ly_ * 80);
    }
    if (viewT && !down.view) {
      viewT = 0;
      if (EWH) emoClose(1);
      else return openPanel(null, 'map');
    }
  }
  if (hit.menu) return openPanel(null, 'pack');
}

/* ---------- in every menu: a ring you move with the stick or D-pad ---------- */
let viewT = 0,
  PF = null,
  PFsig = null,
  PFbox = null,
  PFroot = null,
  PFin = false;
const padRoot = () =>
  LOADING
    ? null
    : [
        '#cover',
        '#splash',
        '#cred',
        '#tcard',
        '#schp',
        '#keep',
        '#bgn',
        '#turnme',
        '#mirr',
        '#news',
        '#feats',
        '#coop',
        '#tut',
        '#gearm',
        '#tip',
        '#limbs',
        '#saves',
        '#dead',
        '#panel',
        '#title'
      ]
        .map($)
        .find(e => e && !e.hidden) || null;
const sigOf = e =>
  e.classList.contains('ci')
    ? 'ci' + (e.closest('.grid')?.dataset.g || '') + (REG[e.dataset.n]?.i.id || e.getAttribute('aria-label'))
    : e.id
      ? '#' + e.id
      : (e.dataset.a || '') + '|' + (e.dataset.v || '') + '|' + (e.dataset.x || '') + '|' + JSON.stringify(e.dataset);
const canFocus = root =>
    [...root.querySelectorAll('button,input:not([type=file]),textarea,.slot.q')].filter(
      e =>
        !e.disabled &&
        !e.closest('[hidden]') &&
        e.getClientRects().length > 0 &&
        !(PFsheet() && !e.closest('.sheet') && getComputedStyle(PFsheet()).position === 'fixed')
    ),
  PFsheet = () => ($('#panel').hidden ? null : $('#pb .sheet:not(.none)'));
const cen = b => [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
function setPF(e, quiet) {
  if (PF !== e) {
    PF?.classList.remove('pf');
    PF = e;
    if (e) {
      e.classList.add('pf');
      if (!quiet) foley('cloth', 0.18);
    }
  }
  if (!e) return;
  PFsig = sigOf(e);
  PFin = !!e.closest('#pb');
  let s = e.parentElement;
  while (s && s !== document.body) {
    if (s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY)) {
      const a = boxOf(s),
        b = boxOf(e);
      const low = s.id === 'title' ? $('#wb').offsetHeight + (padLive ? $('#padbar').offsetHeight : 0) : 0;
      if (b.top < a.top + 24) glideBy(s, b.top - a.top - 64);
      else if (b.bottom > a.bottom - low - 30) glideBy(s, b.bottom - a.bottom + low + 64);
      break;
    }
    s = s.parentElement;
  }
  if (e.closest('#tabs,.chips,#cats,#ttabs')) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  PFbox = boxOf(e);
}
const FIRST = {
  '#schp': () => '#spb .go',
  '#keep': () => '#kbody .go:not(:disabled), #kbody button:not(:disabled)',
  '#panel': () =>
    view?.t === 'loot'
      ? '#ta'
      : !view && tab === 'body' && G.pts
        ? '#pb [data-a=perk]:not(:disabled), #pb button:not(:disabled)'
        : '#pb .go:not(:disabled), #pb .grid .ci, #pb button:not(:disabled)',
  '#title': () => '#start',
  '#dead': () => '#again:not([hidden]), #new',
  '#limbs': () => '#lgrid .w, #lgrid button:not(:disabled)',
  '#tip': () => '#tipok',
  '#tcard': () => '.go',
  '#gearm': () => '.seg .on',
  '#saves': () => '#sbody button, #sclose',
  '#tut': () => '#ttabs .on',
  '#bgn': () => '.go',
  '#turnme': () => '#sideways'
};
function padFocus(root) {
  // after the page redraws, find the same thing again, or whatever is nearest to where it was
  if (PF && PF.isConnected && !PF.disabled && PF.getClientRects().length && root.contains(PF) && PFroot === root)
    return;
  const L = canFocus(root),
    same = PFroot === root;
  if (!L.length) {
    PF = null;
    return;
  }
  let e = same && PFsig ? L.find(o => sigOf(o) === PFsig) : null;
  if (!e && same && PFbox) {
    const [x, y] = cen(PFbox),
      In = PFin ? L.filter(o => o.closest('#pb')) : L;
    e = (In.length ? In : L)
      .map(o => {
        const [a, b] = cen(boxOf(o));
        return [hyp(a - x, b - y), o];
      })
      .sort((a, b) => a[0] - b[0])[0][1];
  }
  if (!e) {
    for (const q of (FIRST['#' + root.id]?.() || 'button').split(', ')) {
      e = L.find(o => o.matches(q));
      if (e) break;
    }
    e ??= L[0];
  }
  PFroot = root;
  setPF(e, true);
}
function padSlide(dx) {
  if (!dx || PF?.type !== 'range') return false;
  PF.value = +PF.value + dx * 5;
  PF.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}
function padMove(dx, dy, root) {
  if (!PF) return;
  const L = canFocus(root),
    a = boxOf(PF),
    [x, y] = cen(a);
  let best = null,
    bs = 1e9;
  for (const e of L) {
    if (e === PF) continue;
    const b = boxOf(e),
      [u, v] = cen(b);
    const gap = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : dy > 0 ? b.top - a.bottom : a.top - b.bottom,
      go = dx ? (u - x) * dx : (v - y) * dy;
    if (go <= 2 || gap < -Math.min(dx ? a.width : a.height, dx ? b.width : b.height) * 0.55) continue;
    const over = dx
        ? Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom))
        : Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right)),
      off = dx ? Math.abs(v - y) : Math.abs(u - x),
      s = Math.max(0, gap) + over * 2.6 + off * 0.25 + (e.closest('#wb') && !PF.closest('#wb') ? 6000 : 0); // the bar at the bottom floats over the page, so it comes last
    if (s < bs) {
      bs = s;
      best = e;
    }
  }
  if (best) setPF(best);
}
let clickPF = hookable(() => {
  if (!PF) return;
  const e = PF,
    item = e.classList.contains('ci');
  audioOn();
  if (/INPUT|TEXTAREA/.test(e.tagName)) return e.focus();
  if (item) cellAt(e);
  e.click();
  if (item && PFsheet()) {
    const b = $('#pb .sheet .acts button:not(:disabled)') || $('#pb .sheet button');
    if (b) {
      padHold.item = PFsig;
      setPF(b, true);
    }
  }
});
function padBack(root) {
  if (QPICK >= 0 && root.id === 'panel') {
    ACT.qcancel();
    render();
    return;
  }
  const id = root.id;
  if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return document.activeElement.blur();
  if (id === 'splash') return endSplash();
  if (id === 'tcard') return closeTip();
  if (id === 'cred') return closeCred();
  if (id === 'keep') return closeKeep();
  if (id === 'tut') return $('#tclose').click();
  if (id === 'news') return $('#nwx').click();
  if (id === 'coop') return $('#cpx').click();
  if (id === 'feats') return $('#ftx').click();
  if (id === 'mirr') return $('#mirx').click();
  if (id === 'gearm') return closeGear();
  if (id === 'bgn') return closeBegin();
  if (id === 'tip') return $('#tipok').click();
  if (id === 'saves') return $('#sclose').click();
  if (id === 'limbs') return closeLimb('');
  if (id === 'panel') {
    if (PFsheet()) {
      sel = null;
      shopSel = null;
      PFsig = padHold.item || PFsig;
      PF = null;
      return render();
    }
    if (view?.t === 'botname') {
      ACT.botnmno();
      return render();
    }
    if (view?.t === 'tree') {
      ACT.backtech();
      return render();
    }
    if (JOBSEL && !view && tab === 'map') {
      ACT.mclose();
      return render();
    }
    return closePanel();
  }
}
const step = (L, on, d) => {
  const i = L.indexOf(on);
  return L[(i + d + L.length) % L.length];
};
function padTabs(d, root) {
  const id = root.id;
  if (id === 'tut') {
    tt = step(Object.keys(TT), tt, d);
    drawTut();
    $('#tb_').scrollTop = 0;
  } else if (id === 'title') {
    cat = step(Object.keys(CATS), cat, d);
    drawKit();
  } else if (id === 'panel') {
    if (['trade', 'medic', 'smith'].includes(view?.t)) {
      const M =
        view.t === 'smith'
          ? ['buy', 'exo', 'sell']
          : view.t === 'medic'
            ? ['treat', 'buy', 'sell']
            : view.remote
              ? ['buy', 'sell']
              : ['jobs', 'buy', 'sell'];
      ACT.mode(step(M, view.mode || M[0], d));
    } else if (view?.t === 'board') ACT.jsec(step(secsOf(view), view.sec || secsOf(view)[0], d));
    else if (!view) ACT.tab(step(Object.keys(TABS), tab, d));
    else return;
    PF = null;
    PFsig = PFbox = null;
    render();
    $('#pb').scrollTop = 0;
  }
  foley('cloth', 0.4);
}
function padExtra(k) {
  // X and Y do the most useful quick thing on each page
  if ($('#panel').hidden) return;
  const c = PF?.classList.contains('ci') ? REG[PF.dataset.n] : null,
    go = (f, ...a) => {
      f(...a);
      if (!$('#panel').hidden) render();
    };
  if (view?.t === 'chest') return go(k === 'x' ? ACT.stowkeep : ACT.stowall);
  if (view?.t === 'loot') {
    if (k === 'rt') {
      if (c && canWear(c.i)) go(wearNow, c.i);
      return;
    }
    if (k === 'lt') return $('#tz')?.click();
    if (k === 'x' && $('#ts')) $('#ts').click();
    if (k === 'y') {
      if (c?.src === 'loot' && canStrip(c.i)) {
        LSTRIP = 1;
        go(ACT.loot1, c.idx);
        LSTRIP = 0;
        if (!$('#panel').hidden) render();
      }
    }
    return;
  }
  if (['trade', 'medic', 'smith'].includes(view?.t) && k === 'y' && view.mode === 'buy') return go(ACT.sort);
  if (['trade', 'medic', 'smith'].includes(view?.t) && view.mode === 'sell') {
    if (k === 'x' && c?.src === 'inv') go(ACT.sell, c.i.id || c.i.k, 1);
    if (k === 'y') go(ACT.sort);
    return;
  }
  if (!view && tab === 'pack') {
    if (k === 'x' && c?.src === 'inv' && canStrip(c.i)) go(ACT.strip, c.i.id);
    if (k === 'y') go(ACT.sort);
  }
}
const BARS = {
  loot: [
    ['A', 'Take'],
    ['RT', 'Equip'],
    ['X', 'Small items'],
    ['Y', 'Take apart'],
    ['B', 'Leave']
  ],
  chest: [
    ['A', 'Move across'],
    ['X', 'Deposit, keep supplies'],
    ['Y', 'Deposit all'],
    ['B', 'Close']
  ],
  sell: [
    ['A', 'Choose'],
    ['X', 'Sell the stack'],
    ['Y', 'Sort'],
    ['LB RB', 'Pages'],
    ['B', 'Close']
  ],
  pack: [
    ['A', 'Choose'],
    ['X', 'Take apart'],
    ['Y', 'Sort'],
    ['LB RB', 'Tabs'],
    ['B', 'Close']
  ],
  tabs: [
    ['A', 'Choose'],
    ['LB RB', 'Tabs'],
    ['Right stick', 'Scroll'],
    ['B', 'Close']
  ],
  title: [
    ['A', 'Choose'],
    ['LB RB', 'Gear type'],
    ['Right stick', 'Scroll'],
    ['Menu', 'Start']
  ],
  base: [
    ['A', 'Choose'],
    ['B', 'Back']
  ]
};
function padBar(root) {
  const id = root.id,
    k =
      id === 'title'
        ? 'title'
        : id === 'tut'
          ? 'tabs'
          : id !== 'panel'
            ? 'base'
            : view
              ? ['trade', 'medic', 'smith'].includes(view.t)
                ? view.mode === 'sell'
                  ? 'sell'
                  : 'tabs'
                : view.t === 'board'
                  ? 'tabs'
                  : BARS[view.t]
                    ? view.t
                    : 'base'
              : tab === 'map' && FLIST
                ? 'mlist'
                : BARS[tab]
                  ? tab
                  : 'tabs',
    b = $('#padbar');
  if (id === 'title') b.style.bottom = $('#wb').offsetHeight + 'px';
  else b.style.bottom = '';
  if (b._k !== k) {
    b._k = k;
    b.innerHTML = BARS[k].map(([n, t]) => `<span><i class="b${n}">${n}</i>${t}</span>`).join('');
  }
  b.hidden = false;
}
function padMenu(p, hit, down, up_, dt, now) {
  const root = padRoot();
  if (!root) return;
  if (root.id === 'cover') {
    if (Object.values(hit).some(Boolean)) endCover();
    return;
  }
  if (root.id === 'splash') {
    if (hit.a || hit.b || hit.x || hit.y || hit.menu) {
      if ($('#splash').classList.contains('blessed') || !holyTap) endSplash();
      else holyTap({ preventDefault() {}, stopImmediatePropagation() {} });
    }
    return;
  }
  if (root.id === 'cred') {
    if (hit.b) closeCred();
    if (hit.a) $('#crf').click();
    return;
  }
  const FM = root.id === 'panel' && fullMap() && !FLIST;
  if (FM) {
    if (PF) {
      PF.classList.remove('pf');
      PF = null;
      PFroot = null;
    }
    padBar(root);
    const [x, y, m] = dead(p.axes[0], p.axes[1]),
      [rx, ry, rm] = dead(p.axes[2], p.axes[3]);
    return mapPad(hit, down, x, y, m, rx, ry, rm, dt);
  }
  if (root.id === 'panel' && fullMap() && (hit.y || hit.b)) {
    FLIST = 0;
    PF = null;
    return render();
  }
  if (root.id === 'panel' && padBench(hit, up_)) return;
  padFocus(root);
  padBar(root);
  const [x, y, m] = dead(p.axes[0], p.axes[1]),
    [rx, ry, rm] = dead(p.axes[2], p.axes[3]);
  let dx = down.right - down.left,
    dy = down.down - down.up;
  if (!dx && !dy && m > 0.45) Math.abs(x) > Math.abs(y) ? (dx = Math.sign(x)) : (dy = Math.sign(y));
  if (dx && dy) dx = 0;
  const d = dx + ',' + dy;
  if (!dx && !dy) padHold.d = null;
  else if (padHold.d !== d) {
    padHold.d = d;
    padHold.t = now + 330;
    padSlide(dx) || padMove(dx, dy, root);
  } else if (now > padHold.t) {
    padHold.t = now + 95;
    padSlide(dx) || padMove(dx, dy, root);
  }
  const onMap = root.id === 'panel' && !view && tab === 'map';
  if (rm) {
    if (onMap && MV) {
      MV.x += (rx * 620 * dt) / MV.k;
      MV.y += (ry * 620 * dt) / MV.k;
      const c = $('#mapc');
      c._v = MV;
      mapMove(c);
    } else {
      const s = {
        panel: '#pb',
        schp: '#schb',
        title: document.documentElement.classList.contains('desk') ? '#pool' : '#title',
        tut: '#tb_',
        saves: '#sbody',
        keep: '#kbody',
        dead: '#dead'
      }[root.id];
      if (s) spin($(s), ry);
    }
  }
  if (onMap) {
    const c = $('#mapc');
    if (hit.rt) c._glide(1.6);
    if (hit.lt) c._glide(1 / 1.6);
  }
  if (hit.lt && root.id === 'panel' && view?.t === 'loot') return padExtra('lt');
  if (hit.rt && root.id === 'panel' && view?.t === 'loot') return padExtra('rt');
  if (hit.a) return clickPF();
  if (hit.b) return padBack(root);
  if (hit.lb) return padTabs(-1, root);
  if (hit.rb) return padTabs(1, root);
  if (hit.x) return padExtra('x');
  if (hit.y) return padExtra('y');
  if (hit.menu) {
    if (root.id === 'title') {
      if (!$('#start').disabled) $('#start').click();
    } else if (root.id === 'panel') closePanel();
  }
  if (hit.view && root.id === 'panel') {
    if (onMap) closePanel();
    else if (!view) {
      ACT.tab('map');
      PF = null;
      render();
    }
  }
  if (up_.r3 && !both && root.id === 'panel' && !view) closePanel();
}
// a controller only shows itself once a button goes down, and a quick tap can be over before the page looks. On the opening card, turning up at all counts as the press
function padBless() {
  if (coverUp) {
    endCover();
    padWas = Object.fromEntries(BN_.map(k => [k, 1]));
    return;
  }
  const s = $('#splash');
  if (s && !s.dataset.end && !s.classList.contains('blessed') && holyTap) {
    holyTap({ preventDefault() {}, stopImmediatePropagation() {} });
    padWas = Object.fromEntries(BN_.map(k => [k, 1]));
  }
}
addEventListener('gamepadconnected', () => {
  if (SET.pad !== 0) {
    awake = performance.now();
    padLook();
    padBless();
  }
});
try {
  window.focus();
} catch (e_) {
  oops(e_, 'pad');
}
let padT = 0;
function padLoop(now) {
  if (rawPad()) requestAnimationFrame(padLoop);
  else setTimeout(() => padLoop(performance.now()), 200);
  const dt = Math.min(0.05, (now - padT) / 1000 || 0);
  padT = now;
  if (SET.pad === 0) {
    if (padLive) padLook();
    return;
  }
  if (AUTO()) padStir();
  const p = getPad();
  if (!p) {
    if (padLive) padGone();
    return;
  }
  if (!padLive) {
    padLook();
    if (padLive) padBless();
  }
  const down = {},
    hit = {},
    up_ = {};
  BN_.forEach((k, i) => {
    const b = p.buttons[i],
      v = b ? b.pressed || b.value > 0.35 : false;
    down[k] = v ? 1 : 0;
    hit[k] = v && !padWas[k];
    up_[k] = !v && padWas[k];
  });
  padWas = down;
  if (both && !down.l3 && !down.r3 && !up_.l3 && !up_.r3) both = 0;
  if (running) {
    if (!$('#padbar').hidden) $('#padbar').hidden = true;
    PFroot = null;
    if (PF) {
      PF.classList.remove('pf');
      PF = null;
    }
    padPlay(p, hit, down, up_);
    if (!running) inp.fire = 0;
  } else {
    inp.fire = 0;
    padMenu(p, hit, down, up_, dt, now);
  }
}
requestAnimationFrame(padLoop);

/* ---------- how to play, twice ---------- */
const pmap = L => `<div class="pm_">${L.map(([k, t]) => `<i>${k}</i><span>${t}</span>`).join('')}</div>`;
TP.phone = () =>
  `<h3>Moving</h3><p>Put your <b>left thumb</b> anywhere on the left side and slide. Push further to run.</p><h3>Right thumb</h3>${pmap(
    [
      ['Fire', 'Hold to shoot. Your aim finds the nearest enemy. Drag from it to aim by hand.'],
      [
        'Stance',
        'It shows what you will switch to. In stance you stay put, the left thumb steers the cross hair, and the ring moves you between cover.'
      ],
      ['Reload', 'Also clears a jam.'],
      ['Ammo count', 'Tap it to swap ammo type.'],
      ['Knife or fist', 'Melee.'],
      ['Round arrow', 'Swap guns.'],
      ['Strafe', 'Keep facing one way while you move.']
    ]
  )}<h3>The rest</h3>${pmap([
    ['Two fingers', 'Spread them on the street to zoom in, pinch to zoom out.'],
    [
      'Flashlight',
      'On the left. Enemies see you from further away while it is on. It empties as the battery does: 20 hours of light, then it needs a pack of batteries.'
    ],
    ['Four slots', 'Along the bottom. Tap one to use it.'],
    ['Weight', 'The last bar by your health. Red means you are overloaded and slow.'],
    ['Gear', 'Turn the screen, switch to a controller, or open this.'],
    ['Hammer', 'Crafting, straight away.'],
    ['Map, Pack', 'Everything else.']
  ])}<p>When there is something to pick up, open or climb, a pale button appears above Fire.</p><h3>In your pack</h3><p>Tap an item to see it, or press and hold for what it does. Hold and drag to move, wear or combine it. <b>Take apart</b> turns on one-tap dismantling. Guns, armor and gun parts need a disassembly tool in the Tool slot, and each one takes a charge. When selling, <b>One-tap sell</b> sells the whole stack, and <b>Sell junk / trinkets</b> clears out worn parts and things that are only good for selling. Mark anything as Junk or Keep from its details. The <b>Current / Repaired</b> button switches gear numbers between now and fully mended.</p>`;
TP.pad = () =>
  `<p>Pair an Xbox controller with your device, then press any button on it. It takes over by itself: the touch buttons go away and every menu works from the controller. Touch the screen to go back. The gear menu can turn controllers off.</p><h3>In the street</h3>${pmap(
    [
      ['Left stick', 'Move. Push it all the way to run.'],
      ['Right stick', 'Aim'],
      ['RT', 'Fire'],
      ['LT', 'Hold for shooting stance. Let go to stand up.'],
      ['X', 'Melee. Tap twice to parry a green flash.'],
      ['LB', 'Strafe on or off. It starts off.'],
      [
        'In stance',
        'Hold the left stick to face that way with a laser that stops where your shot would. Let go and the crosshair takes over there; the right stick moves it. The nearest cover the laser crosses shows an A: press it to run there. Push the right stick to pick other cover.'
      ],
      ['A', 'Loot, talk, save'],
      ['A, held', 'Your main stash, when you are by the supply crate'],
      ['B', 'Stop what you are doing, or throw scrap'],
      ['RB', 'Reload. Hold it to swap ammo type.'],
      ['Y', 'Swap guns'],
      ['D-pad', 'Tap for quick items 1 to 4: up, right, down, left'],
      ['D-pad up, held', 'Quick item 5, marked LNG for long press'],
      ['D-pad left, down or right, held', 'The magic you put there, with a Psychic Relay on your belt'],
      ['Left stick click', 'Flashlight'],
      ['Right stick click', 'Crafting'],
      ['Both sticks together', 'Level up'],
      ['View', 'The full map'],
      ['Menu', 'Pack']
    ]
  )}<h3>In menus</h3>${pmap([
    ['Left stick or D-pad', 'Move the gold ring'],
    ['A', 'Choose. When looting, it starts on Take all.'],
    ['B', 'Back'],
    ['LB, RB', 'Change tabs'],
    ['X', 'Take apart, sell the stack, or small items only'],
    ['Y', 'Sort, or deposit all at a chest'],
    ['Right stick', 'Scroll']
  ])}<h3>On the map</h3>${pmap([
    ['Left stick', 'Move the pointer. Push it to the edge to move the map.'],
    ['A', 'Choose a job, press again to take it or point the arrow. On an empty street it sets a marker.'],
    ['LB, RB', 'Jump from job to job'],
    ['LT, RT', 'Zoom'],
    ['Y', 'List of jobs and stashes'],
    ['X', 'Clear your marker'],
    ['B', 'Back to the menu, then the street']
  ])}<p>If the controller drops out, the game pauses and the touch buttons come back.</p>`;

let upT = 0; // when up on the D-pad went down
