// Plays the game in a headless browser and fails on anything that throws, on the page or behind a catch.
//   npm test              every test
//   npm test -- fight     only tests with "fight" in the name
//   BUILD=1 npm test      the same on dist/test.html, the one-file release (python3 tools/build.py --test makes it)
//   PART=1/3 npm test     the first third of the tests, so that parts can run side by side
const path = require('path');
const { chromium } = require('playwright');

const BUILD = !!process.env.BUILD;
const GAME = 'file://' + path.join(__dirname, '..', BUILD ? 'dist/test.html' : 'index.html');
const [PART, PARTS] = (process.env.PART || '1/1').split('/').map(Number);
const PHONE = { viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true };
const DESK = { viewport: { width: 1600, height: 900 } };

// the release leaves out the test room, so these play only from the separate files
const NEEDS_LAB = [
  'the test room holds everybody, and every one of them can be fought in the pit',
  'ammo sorts from weakest to best in every shop, the pack and the test room',
  'a Vacant fights back in the pit',
  'a Scute comes up in the pit and can be beaten there'
];

// one section of the tutorial, or the way out of it, by a player who only ever goes where the green points and presses what is green.
// Fights are won for them.
const followGreen = from => async page => {
  const stuck = await page.evaluate(async from => {
    const wait = ms => new Promise(r => setTimeout(r, ms)),
      shown = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden',
      bad = [];
    keepSet(SCHK, CHAP.map((_, i) => i).slice(0, from));
    startSchool();
    for (let c = from; c < Math.min(from + 1, CHAP.length); c++) {
      let step = '', since = performance.now(), dark = 0, left = 0;
      while (performance.now() - since < 14000) {
        await wait(110);
        if (!SCH) return [...bad, 'thrown out of the tutorial'];
        if (SCH.hub && left) break;
        const s = cardOf(), name = SCH.hub ? 'the hall' : s.t;
        if (!SCH.hub) left = 1;
        if (name !== step) {
          step = name;
          since = performance.now();
          dark = 0;
        }
        if (SCH.dn && !$('#limbs').hidden) closeLimb(''); // the step was done as the picker came up: shut it, as anybody would
        if (SCH.dn || using || snapTo || reload > 0) {
          since = performance.now(); // under way, however slow the machine
          continue;
        }
        if (!$('#scn').hidden) bad.push(`${step}: asks for a tap on the card`);
        if (pageOpen()) {
          if (!shown($('#spb .go'))) bad.push(`${step}: no way on in the book`);
          ($('#spb [data-sp=done]') || $('#spb .go')).click();
          continue;
        }
        const p = s.at?.(), c_ = schCue(),
          lit = [...document.querySelectorAll('.schg, .schl')].filter(shown);
        if (!$('#limbs').hidden || !$('#panel').hidden) {
          const b = lit.find(e => e.closest('#limbs, #panel'));
          if (b) {
            dark = 0;
            b.click();
          } else if (++dark > 8) {
            bad.push(`${step}: nothing green in ${view ? view.t : tab}`);
            closePanel();
          }
          continue;
        }
        if (!p && !c_) {
          if (++dark > 8) {
            bad.push(`${step}: nothing green in the street`);
            dark = -1e9;
          }
          continue;
        }
        dark = 0;
        if (c_ && c_[0] && c_[3] && TOUCH && !lit.includes($(c_[3])) && c_[3] !== '#comp') {
          await wait(200);
          if (schCue() === c_ && !shown($(c_[3]))) bad.push(`${step}: ${c_[3]} is not on the screen`);
        }
        if (s.t === 'Run') SCH.run = 1;
        if (s.t === 'Parry') Object.assign(mobs()[0], { safe: 1, stun: 2 });
        else if (c_ && !c_[0]) SCH.st = 2;
        else if (c_ && c_[0] !== 'fire' && c_[0] !== 'melee') {
          if (c_[0] === 'scrap') {
            const a = Math.atan2(p.y - G.y, p.x - G.x);
            G.x = p.x - Math.cos(a) * 70;
            G.y = p.y - Math.sin(a) * 70;
            G.ang = a;
          }
          DO_[c_[0]]();
          await wait(250);
        } else if (s.t === 'Shoot from cover') SCH.sthits = 3;
        else if (p?.hp !== undefined && p.sch && !p.role && s.t !== 'Talk to someone') hurt(p, 9e4, P0);
        else if (p) {
          if (stance) setStance(false);
          G.x = p.x;
          G.y = p.y + (p.flight ? 0 : 14);
        }
      }
      if (!SCH.hub || !left) {
        bad.push(`${CHAP[c].n}: stuck on ${step}`);
      }
    }
    if (allDone()) {
      G.x = GD.x + 30;
      G.y = GD.y + 30;
      await wait(200);
      if (schCue()?.[0] !== 'use') bad.push('no green at the end');
      doUse();
      await wait(1100);
      if (SCH || $('#title').hidden) bad.push('never finished');
    }
    return [...new Set(bad)];
  }, from);
  if (stuck.length) throw new Error(stuck.join('\n'));
};

const tests = {
  'the flashlight burns its battery for 20 hours, only while it is on, and a pack of batteries fills it': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        burn = h => { for (let s = (h * 60) / 1.5; s > 1e-9; s -= 0.05) stepWorld(Math.min(s, 0.05)); },
        finish = () => { while (using) useTick(0.1); };
      running = false; // nothing but this test moves time
      ents = [];
      G.snags = [];
      G.inv = G.inv.filter(i => i.k !== 'batt');
      ok(G.torch > 99 && !G.lamp, `a new game starts at ${G.torch}%, lamp ${G.lamp}`);
      G.torch = 100;
      burn(2);
      ok(G.torch === 100, 'it ran down while it was off');
      HB.lamp();
      burn(10);
      ok(Math.abs(G.torch - 50) < 0.5, `10 hours left ${G.torch}%`);
      burn(9.9);
      ok(G.lamp && G.torch > 0, 'dead before 20 hours');
      ok(torchBeam() < 0.6, 'the beam never faded');
      burn(0.2);
      ok(!G.lamp && G.torch === 0, 'still lit after 20 hours');
      HB.lamp();
      ok(!G.lamp && !using, 'it lit with no battery');
      give('batt', 2);
      HB.lamp();
      ok(using, 'the switch did not change the batteries');
      finish();
      ok(G.torch === 100 && G.lamp && count('batt') === 1, 'the batteries did not go in');
      torchFill();
      ok(!using && count('batt') === 1, 'it wasted a pack on a full flashlight');
      G.torch = 40;
      G.lamp = 0;
      G.quick[0] = 'batt';
      useQuick(0);
      finish();
      ok(G.torch === 100 && !G.lamp && !count('batt'), 'the quick slot did not change them, or turned the light on');
    }),

  'a save from before batteries loads with a full flashlight, and a used one keeps its charge': page =>
    page.evaluate(() => {
      const o = JSON.parse(JSON.stringify(packState()));
      delete o.G.torch;
      if (!load(JSON.parse(JSON.stringify(o))) || G.torch < 99.9) throw new Error('an old save came back at ' + G.torch);
      o.G.torch = 31;
      if (!load(o) || Math.abs(G.torch - 31) > 0.1) throw new Error('31% came back as ' + G.torch);
    }),

  'every trader sells batteries, and they turn up in cars, crates and on shelves': page =>
    page.evaluate(() => {
      for (const f of FK) {
        G.stockDay[f] = -1e6;
        if (!stockOf(f).some(i => i.k === 'batt' && i.n > 1)) throw new Error(f + ' has none');
      }
      for (const [n, L] of Object.entries({ cars: CARLOOT, shelves: SHLOOT, crates: BLOOT[0], lockers: BLOOT[4] }))
        if (!L.some(q => q[0] === 'batt')) throw new Error('none in ' + n);
      if (!PRINTS.batt || PRINTS.batt === PRINTS.cell) throw new Error('no picture of its own');
    }),

  'the flashlight icon shows its charge, and fits': async page => {
    for (const [c, lamp, cls] of [[100, 1, 'on'], [60, 0, ''], [20, 1, 'low'], [5, 1, 'bad'], [0, 0, 'bad']]) {
      await page.evaluate(([c, l]) => { G.torch = c; G.lamp = l; }, [c, lamp]);
      await page.waitForTimeout(260);
      const r = await page.evaluate(() => {
        const e = $('#lamp'), a = e.getBoundingClientRect(), b = e.querySelector('u').getBoundingClientRect();
        return { c: e.className, t: e.querySelector('u').textContent, l: e.getAttribute('aria-label'), in: a.left >= 0 && b.right < innerWidth && b.width > 5 };
      });
      if (r.t !== c + '%' || !r.c.includes(cls) || !r.l.includes(c + '%') || !r.in) throw new Error(`at ${c}: ` + JSON.stringify(r));
    }
  },

  'hooks run before, then the step, then after, in order': page =>
    page.evaluate(() => {
      const seen = [];
      const step = hookable(x => seen.push('step ' + x));
      step.after(x => seen.push('after 1 ' + x));
      step.before(() => seen.push('before 1'));
      step.after(() => seen.push('after 2'));
      step.before(() => seen.push('before 2'));
      step('x');
      const want = 'before 2, before 1, step x, after 1 x, after 2';
      if (seen.join(', ') !== want) throw new Error(seen.join(', '));
    }),

  'storage gives back what it was given, and a fallback for the rest': page =>
    page.evaluate(() => {
      store.set('test', { a: [1, 2] });
      if (store.get('test')?.a[1] !== 2) throw new Error('lost a value');
      if (store.get('nothing here', 7) !== 7) throw new Error('no fallback');
      localStorage.removeItem('test');
    }),

  'every gun has a voice of its own, and one that is worked by hand is heard to be': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        seen = {},
        heard = [],
        [A0, C0, L0] = [AC, clk, layerN],
        gain = () => ({ gain: { value: 1, setTargetAtTime() {} }, connect() {} });
      for (const k in GUNS) {
        if (k === 'xbow') continue;
        const [v, pitch] = GUNVOICE[k] || [];
        ok(VOICE[v], k + ' has no voice');
        ok(!seen[v + pitch], k + ' sounds just like ' + seen[v + pitch]);
        seen[v + pitch] = k;
      }
      for (const v in VOICE) {
        const m = shotMaker(VOICE[v], 22050);
        let r = m.next();
        while (!r.done) r = m.next();
        const top = r.value.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
        ok(top > 0.5 && top <= 1, v + ' peaks at ' + top);
      }
      clk = (k, at) => heard.push([k, at]);
      layerN = () => {};
      try {
        AC = {
          state: 'running', currentTime: 0, sampleRate: 22050, destination: {},
          createGain: gain,
          createBiquadFilter: () => ({ frequency: {}, connect() {} }),
          createBufferSource: () => ({ playbackRate: {}, connect() {}, start() {} }),
          createDynamicsCompressor: () => ({ threshold: {}, ratio: {}, attack: {}, release: {}, connect() {} }),
          createBuffer: (c, n) => ({ n, copyToChannel() {} })
        };
        const shot = (k, mag, far) => {
          heard.length = 0;
          gunSound({ k, mag, up: {}, parts: {} }, 1, far);
          return heard.map(h => h[0]).join();
        };
        for (const k of ['sexton', 'puddler', 'ridge', 'slackline', 'taconic']) {
          ok(shot(k, 3) === 'back,home', k + ' is not worked after a shot');
          ok(heard[1][1] < GUNS[k].rate, k + ' is still being worked when the next shot goes');
          ok(shot(k, 0) === '', k + ' is worked with nothing left to load');
          ok(shot(k, 3, true) === '', k + ' is heard being worked from far off');
        }
        ok(shot('kestrel', 3) === '', 'a pistol was pumped');
      } finally {
        [AC, clk, layerN] = [A0, C0, L0];
        BUS = SHOTBUS = lastShot = null;
        for (const k in TAKES) delete TAKES[k];
      }
    }),

  'every page of the pack opens': async page => {
    for (const name of await page.evaluate(() => Object.keys(PAGE))) {
      await page.evaluate(n => { openGear(n); }, name);
      await page.waitForTimeout(120);
      await page.evaluate(() => closePanel());
    }
  },

  'the dead are replaced on time, and a base without a leader changes hands': page =>
    page.evaluate(() => {
      const p = FK.find(f => f !== G.f && f !== 'coll'),
        m = campOf(p),
        ok = (v, why) => { if (!v) throw new Error(why); },
        pass = min => {
          for (G.t += min; G.t >= 1440; G.t -= 1440) G.day++;
          G.raids = { d: G.day, L: [] };
          [G.x, G.y] = [m.x + (m.x > W / 2 ? -2600 : 2600), m.y];
          for (let i = 0; i < 4; i++) stepWorld(1.2);
        },
        slay = e => { e.hp = 1; hurt(e, 9e4, P0); };
      ents = ents.filter(e => e.at);
      checkDead = () => {}; // dying out there would stop the clock this test is about
      pass(1);
      slay(tradeAt(p, 'trader'));
      garrison(p).slice(0, 5).forEach(slay);
      ents = ents.filter(e => e.hp > 0);
      pass(1);
      ok(garrison(p).length === GARRISON - 5 && !tradeAt(p, 'trader'), 'came back at once');
      pass(1440);
      ok(garrison(p).length === GARRISON && !tradeAt(p, 'trader'), 'guards daily, trades later');
      pass(1440 * 2);
      ok(tradeAt(p, 'trader'), 'the trader never came back');
      slay(tradeAt(p, 'leader'));
      ents = ents.filter(e => e.hp > 0);
      pass(HALFDAY + 5);
      ok(holdOf(p) === G.f && !stands(p), 'nobody took the base');
      ok(TRADES.every(r => !tradeAt(p, r)), 'moved in all at once');
      ok(!ents.some(e => e.tur && e.at === p), 'the turrets came with it');
      for (let i = 1; i <= TRADES.length; i++) {
        pass(HALFDAY);
        ok(TRADES.filter(r => tradeAt(p, r)).length === i, 'not one trade every half day');
      }
      ok(garrison(p).every(e => e.f === G.f), 'guarded by the wrong people');
      ok(ents.filter(e => e.tur && e.at === p && e.f === G.f).length === TPOST[p].length, 'its turrets never went up');
    }),

  'the point store sells tier 1 only, and every kit works for every faction': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      const gear = q => GUNS[q.k] || SUITS[q.k] || HATS[q.k];
      for (const q of POOL) {
        ok(!gear(q) || gear(q).g === 1, q.k + ' is not tier 1');
        ok(GUNS[q.k] || SUITS[q.k] || HATS[q.k] || PACKS[q.k] || ITEMS[q.k], 'no such thing as ' + q.k);
      }
      const armed = who => {
        const g = Object.keys(bag).filter(k => GUNS[k]);
        ok(g.length && g.every(k => Object.keys(bag).some(a => ITEMS[a]?.cal === GUNS[k].cal)), who + ' has a gun without rounds');
        ok(left() >= 0, who + ' overspent');
      };
      for (const f of FK) {
        chosen = f;
        startB = baseOf(f); // the safest place to start, so the fewest points
        for (const n of Object.keys(PLANS)) {
          bag = {};
          for (const e of PLANS[n]) {
            const [k, c] = e.split('*');
            for (let i = 0; i < (+c || 1); i++) ok(!addTo(k, true), `${n} for ${f} could not take ${k}`);
          }
          armed(n);
        }
        for (let i = 0; i < 40; i++) {
          randomKit(true);
          armed('a random kit');
          ok(Object.keys(bag).some(k => SUITS[k]) && Object.keys(bag).some(k => HATS[k]), 'a random kit has no armor or hat');
        }
        applyKit();
      }
    }),

  'gear worn in front never shows through an arm': page =>
    page.evaluate(() => {
      // pin a badge to the chest and turn side on, so an arm is in the way: not one dot may differ
      const k0 = kitOut, s0 = tick, x0 = X;
      const draw = (ang, badge) => {
        const c = document.createElement('canvas');
        c.width = 300;
        c.height = 420;
        X = c.getContext('2d');
        X.setTransform(5, 0, 0, 5, 150, 370);
        kitOut = (o, l, Q, H, hu, sw, L, dead) => {
          k0(o, l, Q, H, hu, sw, L, dead);
          if (badge) ball(Q(6.4, 0, H + 11), 1.6, '#ff2020', L, 6);
        };
        person(0, 0, { f: 'pick', me: 1, look: LOOK0, suit: 'coat', ang, step: 0, mv: 0, seed: 3, L: [1, 1, 1] });
        return c.toDataURL();
      };
      tick = 1;
      try {
        if (draw(Math.PI * 0.75) !== draw(Math.PI * 0.75, 1)) throw new Error('the badge shows through an arm');
        if (draw(Math.PI / 4) === draw(Math.PI / 4, 1)) throw new Error('the badge is missing from the front');
      } finally {
        kitOut = k0;
        tick = s0;
        X = x0;
      }
    }),

  'no room has the same thing on its walls twice': page =>
    page.evaluate(() => {
      const bad = [];
      for (const k in DECKS) for (const n of DECKS[k]) if (!HANG[n]) bad.push(`${k} draws ${n}, which is not there`);
      for (const r of ROOMS) {
        const L = r.segs.filter(o => o.k === 'wall' && (o.base === 'pl' || o.base === 'win'));
        for (const o of L) facade(o.k, o.v, o.ey ? o.w : o.h, o.z, o.ey ? 0 : 1, o.base, o.col, o);
        const hung = L.filter(o => o.base === 'pl' && o.hg.inside.includes(true)).map(o => o.hg.it);
        if (new Set(hung).size < hung.length) bad.push(`room ${r.id}: ${hung}`);
      }
      if (bad.length) throw new Error(bad.slice(0, 4).join('; '));
    }),

  'every gun has a crosshair, it opens with the spread, and every state of it draws': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      for (const k in GUNS) ok(RETS[retKind(newGun(k, 50, 50))], 'no crosshair for ' + k);
      const kinds = Object.keys(GUNS).map(k => retKind(newGun(k, 50, 50)));
      for (const k in RETS) ok(k === 'none' || kinds.includes(k), 'no gun uses ' + k);
      const far = [];
      for (const k in GUNS) {
        G.guns[G.cur] = newGun(k, 50, 50);
        for (const j of [true, false]) {
          jammed = j;
          for (const on of [null, {}]) for (const s of [6, 40]) { RETG.t = 0; drawReticle(200, 200, s, 'red', on); far.push(RETG.s === s); }
        }
      }
      ok(far.every(Boolean), 'the opening is not the one asked for');
      for (const t of [0, 1]) for (const hot of [0, 1]) drawLock(200, 200, t, hot);
      for (const k of ['foe', 'friend', 'wall']) drawLaserEnd(200, 200, k);
      for (const f of [0, 0.5, 1]) drawReload(200, 200, f);
      ok(X.globalAlpha === 1, 'the canvas was left faded');
    }),

  'the wheel, the keys and two fingers zoom the street, and aiming stays true': async page => {
    const size = page.viewportSize(), cx = size.width / 2, cy = size.height / 2,
      state = () => page.evaluate(() => ({ want: CAMZ.want, seen: CAMZ.seen, by: zoomBy, st: zoomSeen, zoom, fit: zoomFor(), cur: G.cur, x: G.x, y: G.y, mx: inp.mx, L: !!L_ })),
      rest = () => page.waitForFunction(() => zoomSeen === 1 && CAMZ.seen === CAMZ.want && zoomBy === CAMZ.want, null, { timeout: 20000 }),
      ok = (v, why) => { if (!v) throw new Error(why); };
    await page.evaluate(() => { G.guns[1] ??= newGun('stoop', 60, 60); ents = []; zoomTo(1); });
    await rest();
    const phone = size.width < 1000;
    if (!phone) {
      await page.mouse.move(cx + 300, cy - 120);
      const gun = (await state()).cur;
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(40); }
      await rest();
      let s = await state();
      ok(s.want < 0.72 && s.want >= 0.7 && Math.abs(s.zoom - s.fit) < 1e-9, 'four clicks out gave ' + s.want);
      ok(s.cur === gun, 'the wheel still changes guns');
      const off = await page.evaluate(() => { const p = toWorld(inp.ax, inp.ay), q = toScreen(p.x, p.y); return Math.hypot(q[0] - inp.ax, q[1] - inp.ay); });
      ok(off < 1, 'the crosshair is off by ' + off);
      for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(30); }
      await rest();
      s = await state();
      ok(s.want === 1.6, 'no nearest limit: ' + s.want);
      ok(await page.evaluate(() => Math.abs(inp.ax - innerWidth / U / 2 - 300 / U) < 1), 'the pointer moved on its own');
      await page.keyboard.press('Minus');
      await rest();
      ok((await state()).want < 1.6, 'the minus key does nothing');
      const kept = await page.evaluate(() => [SET.zoom, CAMZ.want]);
      ok(kept[0] === kept[1], 'the zoom was not remembered');
      return;
    }
    const c = await page.context().newCDPSession(page),
      send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }),
      two = async (from, to, wait = 30) => {
        const at = d => [[cx - d, cy - 50], [cx + d, cy - 50]];
        await send('touchStart', [at(from)[0]]);
        await page.waitForTimeout(wait);
        await send('touchStart', at(from));
        for (let i = 1; i <= 8; i++) { await send('touchMove', at(from + ((to - from) * i) / 8)); await page.waitForTimeout(25); }
      };
    await two(50, 75);
    let s = await state();
    ok(s.mx === 0 && !s.L, 'you walk while pinching');
    await send('touchEnd', []);
    await rest();
    s = await state();
    ok(s.want > 1.15 && s.want < 1.6, 'spreading two fingers gave ' + s.want);
    await two(100, 40);
    await send('touchEnd', []);
    await rest();
    s = await state();
    ok(s.want === 0.7, 'pinching gave ' + s.want);
    await two(60, 110, 600); // a thumb that has been walking for a while, and a second touch
    s = await state();
    ok(s.want === 0.7 && s.L, 'walking was taken for a pinch');
    await send('touchEnd', []);
  },

  'keys saved when the wheel changed guns hand it over to the zoom': async page => {
    const got = await page.evaluate(() => {
      const wheel = a => KB[a].filter(k => /^Wheel/.test(k)).join();
      const out = [wheel('swap'), wheel('zin'), wheel('zout')];
      CAP = { a: 'swap', i: 1 };
      bindTo('Wheel');
      out.push(wheel('swap'), wheel('zin'), wheel('zout'));
      CAP = { a: 'zin', i: 0 };
      bindTo('WheelUp');
      out.push(wheel('swap'), wheel('zin'));
      store.set(KSTORE, { swap: ['KeyT', 'Wheel'], melee: ['Equal', ''] });
      return out.join('|');
    });
    if (got !== '|WheelUp|WheelDown|Wheel||||WheelUp') throw new Error(got);
    await page.reload();
    await page.waitForTimeout(1200);
    const old = await page.evaluate(() => [KB.swap, KB.zin, KB.zout, KB.melee].map(k => k.join('+')).join('|'));
    if (old !== 'KeyT+|WheelUp+|WheelDown+Minus|Equal+') throw new Error(old);
  },

  'no two files use the same name for a function': async page => {
    const twice = await page.evaluate(async () => {
      const seen = {}, bad = [];
      for (const s of document.querySelectorAll('script[src]')) {
        const text = await new Promise((ok, no) => {
          const r = new XMLHttpRequest();
          r.open('GET', s.src);
          r.onload = () => ok(r.responseText);
          r.onerror = () => ok('');
          r.send();
        });
        for (const m of text.matchAll(/^(?:async )?function\*? (\w+)\(/gm)) (seen[m[1]] ??= []).push(s.src);
      }
      for (const k in seen) if (seen[k].length > 1) bad.push(k);
      return bad;
    });
    if (twice.length) throw new Error(twice.join(', '));
  },

  'a base hall has one way in, from the yard, and its people can use it': page =>
    page.evaluate(() => {
      for (const f of FK) {
        const b = baseOf(f),
          h = hallOf(f),
          open = [...'nswe'].filter(d => {
            const q = doorsOf({ ...h, doors: d })[0];
            return clear_(q.o, q.i);
          });
        if (open.join('') !== HALLDOOR) throw new Error(f + ' is open on ' + (open.join('') || 'no side'));
        // on foot from the yard, everybody who works in there can be reached
        const m = campOf(f),
          S = 8,
          seen = new Set(),
          todo = [],
          go = (i, j) => {
            const k = i + ',' + j;
            if (Math.abs(i) > 60 || Math.abs(j) > 60 || seen.has(k) || !freeAt(m.x + i * S, m.y + j * S, 11)) return;
            seen.add(k);
            todo.push([i, j]);
          };
        for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) go(i, j);
        while (todo.length) {
          const [i, j] = todo.pop();
          go(i + 1, j);
          go(i - 1, j);
          go(i, j + 1);
          go(i, j - 1);
        }
        const at = [...seen].map(k => k.split(',')).map(([i, j]) => [m.x + i * S, m.y + j * S]),
          inHall = ents.filter(e => e.role && e.at === f && hallAt(e) === h);
        if (inHall.length < 3) throw new Error(f + ' has nobody in its hall');
        for (const e of inHall)
          if (!at.some(q => hyp(q[0] - e.x, q[1] - e.y) < 40)) throw new Error(`no way to the ${e.role} of ${f}`);
        // and a walk home from the street out front goes round by the door, not at the wall
        const way = byStreet({ x: b.x + 194, y: b.y - 54 }, { x: b.x + 172, y: b.y + 142 });
        if (way.length < 3) throw new Error(f + ': straight through the wall');
      }
    }),

  'rain is muffled in every base hall, and only under its roof': page =>
    page.evaluate(() => {
      running = false;
      G.in = null;
      const at = (x, y, want) => {
        [G.x, G.y] = [x, y];
        if (roofKind() !== want) throw new Error(`${roofKind()} at ${Math.round(x)}, ${Math.round(y)}, wanted ${want}`);
      };
      for (const f of FK) {
        const b = baseOf(f);
        for (const [x, y] of [HALLAT.trader, HALLAT.medic, HALLAT.fire, HALLAT.board]) at(b.x + x, b.y + y, 'hall');
        at(b.x - 20, b.y + b.h / 2, 'open');
        at(b.x + b.w / 2, b.y - 20, 'open');
      }
      for (const k in RMIX) if (RMIX[k].length !== 4) throw new Error('no full mix for ' + k);
    }),

  'running to cover gets you there': page =>
    page.evaluate(() => {
      running = false;
      ents = [];
      hurtMe = () => {};
      let went = 0;
      const S_ = LOWS.filter(s => s.t !== 'tree' && s.pr !== 'nil');
      for (let i = 0; i < 400 && went < 25; i++) {
        const s = S_[(i * 97) % S_.length], x = s.x - 70, y = s.y + s.h / 2;
        if (!openAt(x, y, 14)) continue;
        [G.x, G.y, camx, camy] = [x, y, x, y];
        running = true;
        if (stance) setStance(false);
        setStance(true);
        ents = [];
        if (!goDir('right') || !snapTo) continue;
        went++;
        for (let k = 0; k < 90 && snapTo; k++) {
          update(1 / 30);
          ents = [];
          if (!Number.isFinite(G.x + G.y)) throw new Error('lost the position');
        }
        if (snapTo) throw new Error('never arrived');
      }
      running = false;
      if (went < 10) throw new Error('hardly any cover to run to: ' + went);
    }),

  'the test room holds everybody, and every one of them can be fought in the pit': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      const jobs = new Set(ents.map(e => e.role).filter(Boolean)); // every trade in the city has to be in the room too
      labWant = 1;
      newGame('pick', { x: G.x, y: G.y });
      ok(DEVR && ROOMS[G.in.r] === LAB, 'the door did not open');
      ok(ents.length === labSpots().length, 'somebody is missing');
      // go through every setting of every switch
      const met = { r: new Set(), k: new Set(), f: new Set(), s: new Set() }, every = [];
      const look = () => {
        ok(ents.length === labSpots().length, 'somebody is missing');
        ok(ents.length < 22, 'crowded: ' + ents.length);
        for (const e of ents) {
          if (e.role) met.r.add(e.role);
          if (e.k) met.k.add(e.k);
          if (e.man) met.f.add(e.f);
          if (e.man && !e.tur) met.s.add(e.suit);
        }
      };
      for (const w of LABSW) for (let i = w.all().length; i--;) {
        labThrow(w);
        look();
        if (w.at !== 'a') for (const s of labSpots()) if (w.at === 'k' ? s.k : s.f === 'cord') every.push(s);
      }
      ok(LABSHOW.f === 0 && LABSHOW.a === -1 && LABSHOW.k === 0, 'a switch did not come back round');
      for (const j of jobs) ok(met.r.has(j), 'missing from the test room: ' + j);
      for (const k in BEASTS) ok(k === 'dummy' || met.k.has(k), 'missing from the test room: ' + k);
      for (const f of [...FK, ...OUT]) ok(met.f.has(f), 'no sign of ' + f);
      for (const k in SUITS) ok(met.s.has(k), 'nobody wore ' + k);
      const all = LABCRATES.flatMap(b => b.f()).map(i => i.k);
      for (const D of [GUNS, SUITS, HATS, PACKS, ITEMS, DRIFT])
        for (const k in D) if (D !== ITEMS || !['gun', 'suit'].includes(D[k].t)) ok(all.includes(k), k + ' is in no crate');
      const go = n => { for (let i = 0; i < n; i++) { running = true; update(1 / 30); } running = false; };
      const n = ents.length, a = ents[0].ang;
      hurt(ents[0], 99999, P0, 9);
      go(10);
      ok(ents.length === n - 1, 'it did not fall');
      go(70);
      ok(ents.length === n && ents[1].ang !== a, 'it did not get up again');
      const tough = l => { ACT.lablv(l); return ents.length; };
      for (const l of [1, 60, 10]) {
        ok(tough(l) === n && G.lvl === l && G.pts === l - 1, 'level ' + l + ' did not take');
        openPanel(null, 'body');
        ok(document.querySelectorAll('[data-a=lablv]').length > 8, 'no level buttons');
        closePanel();
      }
      for (let i = 0; i < 9; i++) ACT.perk('vit');
      ACT.lablv(4);
      ok(perk('vit') === 0 && G.pts === 3 && LIMB.torso[1] === LIMB0.torso, 'points were kept that the level does not pay for');
      ACT.lablv(30);
      for (const s of every) {
        openPanel({ t: 'labfight', s });
        ACT.labgo(2);
        ok(ents.length === 2, 'nobody to fight: ' + labTitle(s));
        go(100);
        for (let k = 0; k < 2; k++) { // twice, for whoever was riding one of them
          for (const e of ents) e.hid = 0; // one you cannot see cannot be hit
          for (const e of [...ents]) for (let q = 0; q < 6 && e.hp > 0; q++) hurt(e, 99999, P0, 9);
          go(20);
        }
        ok(labFight.won || labFight.fell, 'no end to it: ' + labTitle(s));
        ok(!G.dead, 'died in the pit');
      }
      ACT.lableave();
      ok(ents.length === n && !labFight, 'the room was not put back');
      newGame('pick', { x: G.x, y: G.y });
      ok(!DEVR, 'still in there');
    }),

  'on a phone the crosshair over a cover arrow takes you there, and one tap of the knife parries': page =>
    page.evaluate(() => {
      if (!TOUCH) return;
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      hurtMe = () => {};
      lastPt = 'touch';
      const S_ = LOWS.filter(s => s.t !== 'tree' && s.cv);
      let went = 0;
      for (let i = 0; i < 300 && went < 6; i++) {
        const s = S_[(i * 41) % S_.length], x = s.x - 80, y = s.y + s.h / 2;
        if (!openAt(x, y, 14)) continue;
        [G.x, G.y, camx, camy, ents] = [x, y, x, y, []];
        running = true;
        if (stance) setStance(false);
        setStance(true);
        for (let k = 0; k < 60; k++) { ents = []; update(1 / 30); }
        const c = COVS[0];
        if (!c) continue;
        const from = { x: G.x, y: G.y };
        for (let k = 0; k < 16 && !snapTo; k++) {
          cross = toWorld(...covTop(c));
          ents = [];
          update(1 / 30);
        }
        if (!snapTo) continue;
        for (let k = 0; k < 90 && snapTo; k++) { ents = []; update(1 / 30); }
        if (hyp(G.x - from.x, G.y - from.y) > 20) went++;
      }
      ok(went > 3, 'hardly ever went: ' + went);
      setStance(false);
      const e = mkBeast('lark', G.x + 24, G.y);
      ents = [e];
      e.nb = 0;
      rearUp(e);
      parCd = 0;
      taps.length = 0;
      ok(e.par > 0, 'no flash');
      melee();
      ok(e.stun > 0 && !e.par, 'one tap did not parry');
      running = false;
    }),

  'a cover mark holds still while you look around it, and you end up exactly on it': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      hurtMe = () => {};
      lastPt = TOUCH ? 'touch' : 'mouse';
      const S_ = LOWS.filter(s => s.t !== 'tree' && s.pr !== 'nil'),
        aim = (x, y) => {
          if (TOUCH) cross = toWorld(x, y);
          else [inp.mouse, inp.ax, inp.ay] = [1, x, y];
        },
        step = () => { ents = []; G.snags = []; update(1 / 30); draw(); };
      let went = 0;
      for (let i = 0; i < 300 && went < 8; i++) {
        const s = S_[(i * 97) % S_.length], x = s.x - 70, y = s.y + s.h / 2;
        if (!openAt(x, y, 14)) continue;
        [G.x, G.y, camx, camy] = [x, y, x, y];
        running = true;
        if (stance) setStance(false);
        setStance(true);
        aim(vw * 0.7, vh * 0.3);
        for (let k = 0; k < 40; k++) step();
        const c = COVS[0], on = () => COVS.some(q => q.x === c.x && q.y === c.y);
        if (!c) continue;
        for (let k = 0; k < 12 && on(); k++) { aim(...toScreen(c.x, c.y, 0)); inp.fire = 0; hovShut = covKey(c); step(); }
        const [px, py] = toScreen(c.x, c.y, 0);
        for (let k = 0; k < 30; k++) {
          hovShut = covKey(c); // looking, not choosing
          aim(px + Math.cos(k * 0.4) * 50, py + Math.sin(k * 0.4) * 50);
          step();
          ok(on(), 'the mark went away');
          const q = toScreen(c.x, c.y, 0);
          ok(hyp(q[0] - px, q[1] - py) < 2, 'the mark slid ' + hyp(q[0] - px, q[1] - py));
        }
        const top = covTop(c);
        ok(Math.abs(top[0] - px) < 2 && top[1] < py, 'the arrows are not over the ring');
        goCover(c);
        ok(snapTo, 'marked, but there is no way there');
        for (let k = 0; k < 150 && snapTo; k++) step();
        ok(hyp(G.x - c.x, G.y - c.y) < 0.01, 'missed the mark by ' + hyp(G.x - c.x, G.y - c.y));
        went++;
      }
      running = false;
      ok(went > 5, 'hardly any marks: ' + went);
    }),

  'every lore entry opens as a screen, a page or a pad, with all of its words': page =>
    page.evaluate(async () => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      for (const e of CODEX) cdx().got[e[0]] = 1;
      openPanel(null, 'codex');
      const seen = new Set();
      for (const e of CODEX) {
        ACT.cxo(e[0]);
        render();
        const el = document.querySelector('.rd');
        ok(el, 'nothing opened: ' + e[0]);
        seen.add(loreAs(e));
        ok(el.classList.contains(e[2] === 'u' ? 'scr' : loreAs(e)), 'the wrong look: ' + e[0]);
        ok(el.querySelector('p').textContent === e[5], 'words went missing: ' + e[0]);
      }
      ok(seen.size === 3, 'only ' + [...seen]);
      await new Promise(r => setTimeout(r, 120));
      const el = document.querySelector('.rd');
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await new Promise(r => setTimeout(r, 700));
      ok(calm || el.classList.contains('done'), 'a tap did not finish it');
    }),

  'birds come and go out of sight, and leave when a gun goes off or the sirens start': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      hurtMe = () => {};
      turnHurt = () => {};
      G.t = 720;
      G.turn = 0;
      const go = n => { for (let i = 0; i < n; i++) { ents = []; G.nextTurn = 900; running = true; update(1 / 30); } running = false; };
      G.x = campOf(G.f).x + 900;
      G.y = campOf(G.f).y + 700;
      collide(G, 12);
      [camx, camy] = [G.x, G.y];
      FLOCKS = [];
      for (let k = 0; k < 12 && FLOCKS.length < 3; k++) {
        const had = new Set(FLOCKS);
        flockT = 0;
        go(1);
        for (const F of FLOCKS) if (!had.has(F)) ok(!flockSeen(F.B[0].x, F.B[0].y, 0), 'one landed in plain view');
      }
      ok(FLOCKS.length > 1, 'no birds');
      const F = FLOCKS[0];
      fire({ x: F.x + 200, y: F.y }, newGun('tender', 90, 90), 0, P0);
      ok(F.gone, 'a shot did not scare them');
      go(200);
      ok(!FLOCKS.includes(F) || !F.B.length, 'they never left');
      for (let k = 0; k < 40 && FLOCKS.filter(f => !f.gone).length < 2; k++) { flockT = 0; go(1); }
      ents = [];
      G.turn = 1;
      G.nextTurn = 20;
      running = true;
      update(1 / 30);
      running = false;
      ok(FLOCKS.every(f => f.gone), 'some sat through the sirens');
      G.turn = 2;
      let struck = 0;
      for (let i = 0; i < 400; i++) {
        ents = [];
        G.nextTurn = 70;
        running = true;
        const n = STRK.at(-1);
        update(1 / 30);
        if (STRK.length && STRK.at(-1) !== n) {
          struck++;
          ok(hyp(STRK.at(-1).x - G.x, STRK.at(-1).y - G.y) > 120, 'it landed on you');
        }
      }
      running = false;
      ok(struck >= 3, 'hardly any lightning: ' + struck);
    }),

  'a radio takes over from the music, which comes back to the same beat, and its dial works': async page => {
    await page.evaluate(() => {
      hurtMe = () => {};
      G.vol = 1;
      SET.music = 1;
      audioOn();
      for (const f of FK) Object.assign(radState(f), { on: f === G.f, t: 9999, sl: false });
      window.testStay = setInterval(() => { G.nextTurn = 900; G.t = 720; ents = ents.filter(e => !e.tgt); if (window.testHold) [G.x, G.y] = testHold; }, 50);
      window.testStand = d => {
        const [x, y] = radAt(G.f);
        for (let a = 0; a < 6.28; a += 0.05) {
          const u = x + Math.cos(a) * d, v = y + Math.sin(a) * d;
          if (openAt(u, v, 11)) return void ([G.x, G.y, camx, camy] = [u, v, ...(window.testHold = [u, v])]);
        }
        throw new Error('nowhere to stand');
      };
      testStand(700);
    });
    const until = (f, ms) => page.waitForFunction(f, null, { timeout: ms }).catch(async () => {
      throw new Error('stuck at ' + (await page.evaluate(() => JSON.stringify([AC.state, RDX, SG?.n, SGP, [...RDB.keys()], radKey(G.f), running, document.body.className, SET.music, G.vol]))));
    });
    await until(() => AC.state === 'running' && RDB.has(radKey(G.f)), 40000);
    await page.evaluate(() => { if (SG) songOff(0.1); SGP = null; songOn(2); });
    await page.evaluate(() => testStand(430)); // near enough to hear it, not near enough to give it the floor
    await page.waitForTimeout(3500);
    if (!(await page.evaluate(() => SG?.n === 2))) throw new Error('the music stopped while the radio was far off');
    await page.evaluate(() => testStand(80));
    await until(() => !SG && SGP && RDX.g > 0.05, 9000);
    const at = await page.evaluate(() => SGP.at);
    if (at < 2) throw new Error('lost the place: ' + at);
    await page.waitForTimeout(1500);
    await page.evaluate(() => testStand(440));
    await until(() => SG, 9000);
    const back = await page.evaluate(() => [SG.n, songPos()]);
    if (back[0] !== 2 || Math.abs(back[1] - at) > 2.5) throw new Error(`stopped at ${at}, came back at ${back}`);
    await page.evaluate(() => {
      openPanel({ t: 'radio', f: G.f });
      const seen = new Set();
      for (let i = 0; i < RDLIST.length; i++) { ACT.rdstep(1); render(); seen.add(document.querySelector('.rdf b').textContent); }
      clearInterval(testStay);
      if (seen.size !== 10) throw new Error('songs on the dial: ' + seen.size);
      ACT.rdsong('raw');
      if (radSong(G.f) !== 'raw' || !radState(G.f).on) throw new Error('it did not tune');
      ACT.rdoff();
      if (radState(G.f).on) throw new Error('it did not turn off');
      closePanel();
    });
  },

  'music plays on behind a menu, a little lower': async page => {
    await page.evaluate(() => {
      hurtMe = () => {};
      G.vol = 1;
      SET.music = 1;
      audioOn();
      for (const f of FK) radState(f).on = false;
      window.testStay = setInterval(() => { G.nextTurn = 900; G.t = 720; ents = ents.filter(e => !e.tgt); }, 50);
      window.testLoud = async () => {
        const a = AC.createAnalyser(), b = new Float32Array(a.fftSize = 2048);
        musLow.connect(a);
        let top = 0;
        for (let i = 0; i < 20; i++) {
          await new Promise(r => setTimeout(r, 100));
          a.getFloatTimeDomainData(b);
          top = Math.max(top, ...b.map(Math.abs));
        }
        musLow.disconnect(a);
        return top;
      };
    });
    await page.waitForFunction(() => AC.state === 'running' && !RDX.aud, null, { timeout: 9000 });
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(f => setTimeout(f, ms)),
        out = {};
      if (SG) songOff(0.1);
      SGP = null;
      songOn(2);
      const song = SG, slider = BUS.mus.gain.value;
      await wait(3000);
      const at = songPos(), t = AC.currentTime;
      openPanel(null, 'pack');
      await wait(1500);
      out.low = musLow.gain.value;
      out.loud = await testLoud();
      closePanel();
      openPanel(null, 'map'); // straight from one menu to the next
      await wait(800);
      closePanel();
      openGear(); // the settings are a menu too
      await wait(1500);
      out.gear = musLow.gain.value;
      out.same = SG === song;
      out.drift = songPos() - at - (AC.currentTime - t) / song.S.b;
      out.slider = BUS.mus.gain.value - slider;
      closeGear();
      await wait(1500);
      out.back = musLow.gain.value;
      out.still = SG === song;
      // set aside while the tab was away, it comes back behind the menu
      openPanel(null);
      songPause(0.1);
      await wait(2200);
      out.returned = SG?.n;
      closePanel();
      // a base radio near you plays on as well
      radState(G.f).on = true;
      const [x, y] = radAt(G.f);
      window.testHold = setInterval(() => { [G.x, G.y] = [x + 60, y + 60]; }, 30);
      for (let i = 0; i < 200 && !RDB.has(radKey(G.f)); i++) await wait(200);
      radState(G.f).at = tickAll(); // from the top, so that it does not end during the test
      for (let i = 0; i < 50 && !(RDX.g > 0.05 && RDN?.src); i++) await wait(200);
      const src = RDN?.src;
      const on = () => RDN?.src === src && RDX.want > 0 && RDX.g > 0.05;
      openPanel(null, 'pack');
      await wait(1500);
      out.radio = [!!src, on()];
      closePanel();
      openGear();
      await wait(1500);
      out.radio.push(on());
      closeGear();
      clearInterval(testHold);
      clearInterval(testStay);
      return out;
    });
    const near = (a, b) => Math.abs(a - b) < 0.02;
    if (!near(r.low, 0.7) || !near(r.gear, 0.7) || !near(r.back, 1) || r.slider || !(r.loud > 0.005) || !r.same || !r.still || Math.abs(r.drift) > 0.05 || r.returned !== 2 || r.radio.includes(false))
      throw new Error(JSON.stringify(r));
  },

  'nothing you do cuts the music off': async page => {
    await page.evaluate(() => {
      SET.music = 1;
      G.vol = 1;
      audioOn();
      for (const f of FK) radState(f).on = false;
    });
    await page.waitForFunction(() => SG && !MU, null, { timeout: 15000 }); // one starts soon after you set out
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(f => setTimeout(f, ms)),
        out = {},
        mad = setInterval(() => { G.hp = 100; for (const e of ents.slice(0, 4)) Object.assign(e, { tgt: P0, see: 1 }); }, 50);
      songOff(0.1);
      SGP = null;
      songOn(2);
      const song = SG, t0 = AC.currentTime, at0 = songPos(),
        goes = why => {
          if (SG !== song) out[why] = 'another song, or none';
          else if (Math.abs(songPos() - at0 - (AC.currentTime - t0) / song.S.b) > 0.05) out[why] = 'lost the beat';
        };
      await wait(1500);
      goes('a fight');
      G.turn = 2;
      G.nextTurn = 50;
      await wait(1500);
      goes('the Turn');
      G.turn = 0;
      G.nextTurn = 900;
      const b = BLD.find(q => q.rooms?.length);
      if (b) { G.in = { r: b.rooms[0].id, gate: { x: G.x, y: G.y } }; await wait(1300); goes('a room'); G.in = null; }
      loadUp();
      await wait(2500);
      goes('loading');
      await AC.suspend();
      await wait(1800);
      if (AC.state !== 'running') out.phone = AC.state;
      goes('a phone call');
      clearInterval(mad);
      // the next song follows, with its first notes before the last ones have died away
      song.i = song.S.len;
      const t = performance.now();
      while ((!SG || SG === song) && performance.now() - t < 12000) await wait(50);
      out.next = SG && SG !== song ? 0 : 'nothing followed';
      const after = SG;
      G.hp = 0;
      onDeath('a test', 'head');
      await wait(3000);
      if (SG !== after) out.death = 'stopped';
      if (!out.next) delete out.next;
      return out;
    });
    if (Object.keys(r).length) throw new Error(JSON.stringify(r));
  },

  'the title music holds its place while the tab is away': async page => {
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(f => setTimeout(f, ms));
      SET.music = 1;
      audioOn();
      showTitle();
      for (let i = 0; i < 60 && !MU; i++) await wait(100);
      await wait(5000);
      const S = MU.S, b = MU.b;
      musicOff();
      const held = MUP?.b;
      musicOn();
      return [MU.S === S, held > 0 && held <= b, MU.b >= held, MUP === null];
    });
    if (r.includes(false)) throw new Error(JSON.stringify(r));
  },

  'ammo sorts from weakest to best in every shop, the pack and the test room': async page => {
    const bad = await page.evaluate(() => {
      const rounds = L => L.filter(i => ITEMS[i.k]?.t === 'ammo').sort((a, b) => a.gy - b.gy || a.gx - b.gx),
        wrong = L => rounds(L).some((i, n, R_) => n && ammoRank(i) < ammoRank(R_[n - 1])),
        out = [];
      for (const f of FK.filter(k => !isOut(k))) {
        openPanel({ t: 'trade', f, mode: 'buy' });
        const L = stockOf(f).reverse();
        for (const i of L) delete i.gx;
        ACT.sort();
        if (!rounds(L).length || wrong(stockOf(f))) out.push(f);
      }
      closePanel();
      for (const k of Object.keys(ITEMS).reverse()) if (ITEMS[k].t === 'ammo') give(k, 5);
      openPanel(null, 'pack');
      ACT.sort();
      if (wrong(G.inv)) out.push('pack');
      const crate = LABCRATES.find(c => c.n === 'Ammo').f();
      layout(crate);
      if (wrong(crate)) out.push('test room');
      return out;
    });
    if (bad.length) throw new Error('out of order: ' + bad);
  },

  'things that trade places have one picture each in the air, and none of it off the screen': async page => {
    const wrong = await page.evaluate(async () => {
      frame = () => {};
      const nap = ms => new Promise(r => setTimeout(r, ms)),
        [s1, s2] = Object.keys(SUITS).slice(1, 3).map(k => newSuit(k, 90)),
        [g1, g2, g3] = Object.keys(GUNS).slice(1, 4).map(k => newGun(k, 80, 90)),
        bad = new Set(),
        air = () => [...document.querySelectorAll('.swf,.wfly,.flyb:not(.pk)')],
        swap = async (name, f, again) => {
          G.suit = s1;
          G.guns = [g1, g2];
          G.belt = [];
          G.inv = [s2, g3];
          for (const i of G.inv) delete i.gx;
          openPanel(null, 'pack');
          $('#pb').scrollTop = 0;
          await nap(450);
          const t0 = performance.now();
          let most = 0, twice = !again;
          f();
          render();
          while (performance.now() - t0 < 800) {
            if (!twice && performance.now() - t0 > 120) {
              twice = true;
              again();
              render();
            }
            const A = air();
            most = Math.max(most, A.length);
            for (const e of A) {
              const b = boxOf(e), x = b.left + b.width / 2, y = b.top + b.height / 2;
              if (x < 0 || y < 0 || x > LW || y > LH) bad.add(name + ': off the screen');
            }
            for (const e of document.querySelectorAll('#pb .ci')) {
              const i = REG[e.dataset.n].i, p = e.querySelector('.art');
              if (i.id && A.some(q => q.dataset.i === String(i.id)) && getComputedStyle(p).visibility !== 'hidden') bad.add(name + ': seen twice');
            }
            await new Promise(requestAnimationFrame);
          }
          if (most !== 2) bad.add(name + ': ' + most + ' pictures for two things');
          if (air().length) bad.add(name + ': left one hanging');
          closePanel();
          await nap(200);
        };
      await swap('armor', () => ACT.equip(s2.id, 0));
      await swap('guns', () => ACT.equip(g3.id, 0));
      await swap('hand to hand', () => G.guns.reverse());
      await swap('armor and straight back', () => ACT.equip(s2.id, 0), () => ACT.equip(s1.id, 0));
      await swap('armor, and the page redrawn', () => ACT.equip(s2.id, 0), () => {});
      return [...bad];
    });
    if (wrong.length) throw new Error(wrong.join('; '));
  },

  'drift leaks on the belt too, unless it is in a lead tin, and a tinned piece still works': async page => {
    const r = await page.evaluate(() => {
      G.inv = [];
      G.belt = [];
      G.suit = newSuit('coat', 100);
      const d = newDrift('hush', 0);
      G.inv.push(d);
      stats();
      const pack = S.loose;
      ACT.equip(d.id);
      stats();
      const worn = S.loose;
      give('tin', 1);
      ACT.tinin(d.id);
      stats();
      const sealed = [S.loose, G.belt.includes(d), S.stealth];
      G.belt = [];
      stats();
      return [pack, worn, ...sealed, S.stealth];
    });
    if (r[0] !== 1 || r[1] !== 1 || r[2] !== 0 || !r[3]) throw new Error('leaks: ' + r);
  },

  'you walk up to a dead tree before you swing, and searching a car throws bits': async page => {
    await page.evaluate(() => {
      hurtMe = () => {};
      window.testStay = setInterval(() => (ents = ents.filter(e => !e.tgt)), 50);
      G.inv.push({ id: 'axt', k: 'axe', cond: 100 });
      for (const t of FELL)
        for (let a = 0; a < 6.2 && !window.testTree; a += 0.4) {
          const x = t.x + Math.cos(a) * 60,
            y = t.y + Math.sin(a) * 60;
          if (t.x < 0 || nearFolk(t.x, t.y) || !openAt(x, y, 12)) continue;
          [G.x, G.y] = [x, y];
          if (besideTree(t)) window.testTree = t;
        }
      if (!window.testTree) throw new Error('no tree to try');
      [camx, camy] = [G.x, G.y];
      chopTree(testTree);
      if (using) throw new Error('swung from across the street');
    });
    await page.waitForFunction(() => using?.chop, null, { timeout: 9000 });
    const d = await page.evaluate(() => hyp(testTree.x - G.x, testTree.y - G.y));
    if (d > 34) throw new Error('chopping from ' + d);
    await page.evaluate(() => {
      stopUse('');
      const c = CARS.find(c => c.x < W && !nearFolk(c.x, c.y) && openAt(c.x, c.s.y + c.s.h + 16, 12));
      [G.x, G.y] = [c.x, c.s.y + c.s.h + 16];
      searchCar(c);
    });
    await page.waitForFunction(() => BITS.length > 5, null, { timeout: 15000 });
    await page.evaluate(() => clearInterval(testStay));
  },

  'people caught in the yard by the sirens get under a roof': async page => {
    const r = await page.evaluate(() => {
      hurtMe = () => {};
      turnHurt = () => {};
      const m = campOf(G.f),
        F = campFire(G.f),
        mine = [],
        go = s => {
          for (let i = 0; i < s * 30; i++) {
            [G.x, G.y] = [m.x + 30, m.y + 150];
            update(1 / 30);
          }
        };
      go(1);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        mine.push(mkMan(G.f, F.x + Math.cos(a) * 34, F.y + Math.sin(a) * 34));
      }
      ents.push(...mine);
      G.nextTurn = turnWarn() - 0.1;
      go(G.nextTurn + 0.5);
      const out = mine.filter(e => !sheltered(e.x, e.y)).length;
      go(20);
      return [out, mine.filter(e => !(e.hp > 0)).length];
    });
    if (r[0] > 1 || r[1]) throw new Error(`${r[0]} left outside, ${r[1]} dead`);
  },

  'a Vacant fights back in the pit': async page => {
    const shots = await page.evaluate(() => {
      DEVR = 1;
      labOpen();
      openPanel({ t: 'labfight', s: { k: 'vacant' } });
      ACT.labgo(2);
      let most = 0;
      for (let i = 0; i < 600 && !labFight.fell; i++) {
        [G.x, G.y] = [PIT.x + PIT.w * 0.45, PIT.y + PIT.h * 0.5];
        update(1 / 30);
        most = Math.max(most, VB.length);
      }
      DEVR = 0;
      labFight = null;
      G.in = null;
      return most;
    });
    if (!shots) throw new Error('it never fired');
  },

  'nothing grows through a campfire, and birds go up early': async page => {
    const r = await page.evaluate(() => {
      const out = [],
        T = [...new Set([...grid.values()].flat())].filter(s => s.t === 'tree' && s.x > 0);
      for (const p of PYRES) {
        if (T.some(s => hyp(s.x + 8 - p.x, s.y + 8 - p.y) < 50)) out.push('tree in fire ' + p.id);
        for (const L of [FELL, CRATES, STICKS])
          if (L.some(o => o.x > 0 && hyp(o.x - p.x, o.y - p.y) < 40)) out.push('something in fire ' + p.id);
      }
      hurtMe = () => {};
      const F = { x: G.x + 170, y: G.y, k: 'crow', low: 1, B: [{ x: G.x + 170, y: G.y, t: 9, z: 0, f: 1 }] };
      FLOCKS = [F];
      moving = 150;
      flockTick(1 / 30);
      if (!F.gone) out.push('birds stayed put');
      FLOCKS = [];
      return out;
    });
    if (r.length) throw new Error(r.slice(0, 4).join('; '));
  },

  'the card for an item in the pack opens on screen, upright and sideways': async page => {
    const was = page.viewportSize();
    await page.evaluate(() => document.fullscreenElement && document.exitFullscreen());
    await page.waitForTimeout(300);
    for (const [width, height] of [[915, 412], [785, 360], [412, 785]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      await page.evaluate(() => {
        ents = [];
        closePanel();
        openPanel(null, 'pack');
        document.querySelector('#pb .pk .ci').scrollIntoView({ block: 'center' });
      });
      await page.waitForTimeout(400);
      await page.evaluate(() => document.querySelector('#pb .pk .ci').click());
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const q = document.querySelector('.sheet:not(.none)')?.getBoundingClientRect();
        return q && [q.left, q.top, q.right, q.bottom];
      });
      if (!r) throw new Error(`no card at ${width}x${height}`);
      if (r[0] < 0 || r[1] < 0 || r[2] > width || r[3] > height) throw new Error(`card off screen at ${width}x${height}: ${r}`);
    }
    await page.setViewportSize(was);
  },

  'every flight of stairs is painted after the walls behind it': page =>
    page.evaluate(() => {
      const touch = (p, q) => p[0] < q[1] && p[1] > q[0] && p[2] < q[3] && p[3] > q[2];
      for (const r of ROOMS) {
        if (!r.fu) continue;
        const b = flightBox(r);
        for (const o of (r.fl ? r : blockAt(r.b.x + 1, r.b.y + 1)).segs)
          if (o.k === 'wall' && o.key > b.key && (o.x + o.w <= b.x + 2 || o.y + o.h <= b.y + 2)
            && touch(boxOnScreen(o, o.z), boxOnScreen(b, b.z)))
            throw new Error('a wall is painted over the stairs in room ' + r.id);
      }
    }),

  'turrets sweep outward, ignore the Turn, and are replaced after a day and a half': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      hurtMe = () => {};
      for (const f of FK) ok(TPOST[f].length >= 3, 'no turrets at ' + f);
      const e = mkTurret('surv', 0);
      ents = [e];
      G.rep.surv = 60;
      [G.x, G.y] = [e.x + 60, e.y + 40];
      let last = e.ang;
      for (let i = 0; i < 900; i++) {
        turretThink(e, 1 / 60);
        ok(Math.abs(wrapA(e.ang - e.out)) < TARC, 'it looked behind itself');
        ok(Math.abs(wrapA(e.ang - last)) < 0.03, 'the head jumped');
        last = e.ang;
      }
      for (const [mx, my] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        [G.x, G.y] = [e.home.x + 14, e.home.y + 14];
        for (let i = 0; i < 40; i++) {
          [inp.mx, inp.my] = [mx, my];
          update(1 / 60);
          ok(e.x === e.home.x && e.y === e.home.y, 'you can push it about');
        }
      }
      inp.mx = inp.my = 0;
      hurt(e, 999);
      ok(e.hp === e.max, 'the Turn hurt it');
      const at = l => { G.lvl = l; e.hp = e.max; hurt(e, 100, P0); return e.max - e.hp; };
      ok(at(10) > at(3) * 4, 'as easy at level 3 as at 10');
      e.hp = 1;
      hurt(e, 500, P0);
      ents = [];
      const there = () => { for (let i = 0; i < 4; i++) stepWorld(1.2); return ents.some(q => q.tur && q.at === 'surv' && q.slot === 0); };
      G.x += 3000;
      ok(!there(), 'it came straight back');
      G.day += 2;
      ok(there(), 'it never came back');
    }),

  'a turret shoots whoever attacks it at its foot, from any side, and still misses what it has not noticed': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      let shot = 0;
      hurtMe = () => shot++;
      running = false;
      const fight = (side, secs, each) => {
        const e = mkTurret('surv', 0);
        bullets = [];
        ents = [e];
        shot = 0;
        const add = each(e, side);
        for (let i = 0; i < secs * 60; i++) {
          add(i / 60);
          ents = ents.filter(o => o === e || o.test);
          update(1 / 60);
        }
        return e;
      };
      const put = (e, a, d) => { [G.x, G.y] = [e.x + Math.cos(e.out + a) * d, e.y + Math.sin(e.out + a) * d]; };
      G.rep.surv = 60;
      for (const side of [0, 1.6, 3.1]) {
        fight(side, 12, (e, a) => {
          for (const o of [-0.25, 0.25]) {
            const b = mkBeast('lark', e.x + Math.cos(e.out + a + o) * 50, e.y + Math.sin(e.out + a + o) * 50);
            ents.push(Object.assign(b, { test: 1, tgt: e, mem: 5, see: 1, lx: e.x, ly: e.y }));
          }
          return () => put(e, 2.4, 420);
        });
        ok(!ents.some(o => o.test && o.hp > 0), 'Mudlarks got away with it from ' + side);
      }
      G.rep.surv = -100;
      fight(3.1, 4, (e, a) => () => put(e, a, 45));
      ok(!shot, 'it saw somebody behind it who had done nothing');
      fight(3.1, 4, (e, a) => t => { put(e, a, 45); if (!t) hurt(e, 1, P0); });
      ok(shot > 5, 'you can stand behind it and shoot it');
    }),

  'cars face every way, and none is on top of another or across a doorway': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        way = CARS.map(c => Math.floor((((c.s.yaw % 6.2832) + 6.2832) % 6.2832) / 0.7854)),
        hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
      ok(new Set(way).size === 8, 'not every direction');
      ok(CARS.filter(c => c.s.parts).length > CARS.length * 0.97, 'too many were left where they were');
      for (const c of CARS)
        for (const q of CARS)
          if (q.id > c.id && Math.abs(q.x - c.x) < 70 && Math.abs(q.y - c.y) < 70)
            for (const a of c.s.parts || []) for (const b of q.s.parts || []) ok(!hit(a, b), 'two cars in one place');
      for (const h of BLD) if (!h.dead) for (const d of doorsOf(h))
        ok(!CARS.some(c => (c.s.parts || []).some(p => hit(p, { x: d.o.x - 10, y: d.o.y - 10, w: 20, h: 20 }))), 'a car across a doorway');
    }),

  'every base has a mooring you can walk round': page =>
    page.evaluate(() => {
      for (const f of FK) {
        const g = MOOR[f];
        let open = 0;
        for (let a = 0; g && a < 6.28; a += 0.3927) if (freeAt(g.x + Math.cos(a) * 28, g.y + Math.sin(a) * 28, 11)) open++;
        if (open < 9 || !inCamp(f, g.x, g.y, -20)) throw new Error('no room at the mooring of ' + f);
        if (hyp(g.x - supSpot(f)[0], g.y - supSpot(f)[1]) < 130) throw new Error('in the way of the crate at ' + f);
      }
    }),

  'a fight with every creature and faction': async page => {
    await page.evaluate(() => {
      hurtMe = () => {};
      const near = () => [G.x + R(-220, 220), G.y + R(-220, 220)];
      for (const k in BEASTS) ents.push(mkBeast(k, ...near()));
      for (const f of [...FK, ...OUT]) ents.push(mkMan(f, ...near(), { rk: 3 }));
    });
    await page.waitForTimeout(3000);
    await page.evaluate(() => { for (const e of ents.slice(-20)) hurt(e, 900, P0); });
    await page.waitForTimeout(1500);
  },

  'leveling up draws every frame of its moment': async page => {
    await page.evaluate(() => levelMoment((G.lvl || 1) + 1));
    await page.waitForTimeout(2400);
  },

  'the Turn builds, blows and dies away, and comes every one to three days': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      hurtMe = () => {};
      checkDead = () => {};
      for (let i = 0; i < 300; i++) {
        const days = (turnGap() + TURN.len) / DAYSEC;
        ok(days >= 1 && days <= 3, 'a gap of ' + days);
      }
      // a night's sleep counts toward the next one, and never lands you in the middle of it
      G.turn = 0;
      G.nextTurn = 1000;
      sleepFor(8);
      ok(Math.abs(G.nextTurn - 680) < 1, 'sleep left it at ' + G.nextTurn);
      G.nextTurn = 200;
      sleepFor(8);
      ok(G.nextTurn > turnWarn(), 'woke up in it');
      const said = [], dose = { build: 0, peak: 0, ease: 0 }, secs = { build: 0, peak: 0, ease: 0 };
      eventBus.on('audio:event', d => { if (d.name.startsWith('world:turn_')) said.push(d.name.slice(11)); });
      turnHurt = d => { dose[turnPhase()] += d; };
      const at = [campOf(G.f).x + 900, campOf(G.f).y + 700];
      let flashes = 0, last_ = -99, was = 0, clock = 0, top = 0;
      G.turn = 0;
      G.nextTurn = turnWarn() - 0.1;
      for (let i = 0; i < 300 * 30 && !(said.at(-1) === 'end'); i++) {
        ents = [];
        [G.x, G.y] = at;
        G.silt = 0;
        running = true;
        update(1 / 30);
        running = false;
        clock += 1 / 30;
        const p = turnPhase();
        if (p) secs[p] += 1 / 30;
        top = Math.max(top, turnForce());
        if (skyFlash > was) {
          flashes++;
          ok(clock - last_ > 3.5, 'two white-outs in a row');
          last_ = clock;
        }
        was = skyFlash;
      }
      ok(said.join() === 'warning,start,peak,ease,end', said.join());
      ok(Math.abs(secs.build - 30) < 1 && Math.abs(secs.peak - 80) < 1 && Math.abs(secs.ease - 30) < 1, JSON.stringify(secs));
      for (const k of ['build', 'ease']) ok(Math.abs(dose[k] / secs[k] / (dose.peak / secs.peak) - 0.5) < 0.03, k + ' hits wrong');
      ok(top > 0.99, 'it never got going');
      ok(flashes >= 3, 'hardly a flash: ' + flashes);
      ok(G.turn === 0 && G.nextTurn > 700, 'the next one is too soon');
      SET.flash = 0;
      skyFlash = 0;
      for (let i = 0; i < 8; i++) { whiteAt = 0; strikeAt(G.x + 160, G.y); }
      ok(!skyFlash, 'it flashed with lightning off');
    }),

  'the Turn does nothing to elite guards, or to a player in power armor': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      checkDead = () => {};
      const k = campOf(G.f), at = [k.x + 200, k.y + 850], spot = [k.x + 150, k.y + 900];
      ok(!sheltered(...at) && !sheltered(...spot), 'not in the open');
      const elite = ents.find(e => e.elite && e.f === G.f), plain = ents.find(e => e.man && e.guard && !e.elite && e.f === G.f);
      const body = () => JSON.stringify([G.limb, G.silt, G.bleed]);
      const go = suit => {
        G.suit = suit && Object.assign(newSuit(suit, 100), { bat: 0 });
        for (const e of [elite, plain]) Object.assign(e, { hp: e.max, low: 0 });
        G.silt = 0;
        G.turn = 2;
        G.nextTurn = TURN.len;
        const was = body();
        let low = 0;
        for (let i = 0; i < TURN.len * 10 + 9 && G.turn === 2; i++) {
          ents = [elite, plain];
          [elite.x, elite.y] = [plain.x, plain.y] = spot;
          [G.x, G.y] = at;
          tick += 0.1;
          turnTick(0.1);
          folkTick(0.1);
          low = Math.max(low, elite.low || 0);
        }
        ok(G.turn === 0, 'it did not end');
        ok(elite.hp === elite.max && !low, 'the elite guard took ' + (elite.max - elite.hp));
        ok(plain.hp < plain.max, 'an ordinary guard came through untouched');
        return was === body();
      };
      for (const s of ['pwc', 'pwm']) ok(go(s), s + ' let it in');
      ok(!go(null), 'bare skin came through untouched');
    }),

  'the Turn stays out of the room you are in, and moves on a device that asks for less motion': async page => {
    for (const less of [false, true]) {
      if (less) {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.reload();
        await page.waitForTimeout(1200);
        await page.evaluate(() => { endSplash(); SET.tips = 0; SET.ask = 0; $('#start').click(); $('#tipok')?.click(); });
        await page.waitForTimeout(1800);
      }
      const r = await page.evaluate(() => {
        running = false;
        const hall = HQ[G.f].rooms.find(r => !r.fl), W_ = cv.width, H_ = cv.height;
        [G.x, G.y] = [hall.x + hall.w / 2, hall.y + hall.h * 0.6];
        [camx, camy] = [G.x, G.y];
        G.turn = 2;
        G.nextTurn = 70;
        skyFlash = 0;
        draw();
        // the storm alone, over plain grey
        const sky = at => {
          const was = tick;
          tick = at;
          X.setTransform(1, 0, 0, 1, 0, 0);
          X.globalAlpha = 1;
          X.globalCompositeOperation = 'source-over';
          X.fillStyle = '#808080';
          X.fillRect(0, 0, W_, H_);
          X.setTransform(dpr, 0, 0, dpr, 0, 0);
          turnSky();
          tick = was;
          return X.getImageData(0, 0, W_, H_).data;
        };
        const a = sky(100), b = sky(101), p = iso(G.x, G.y), me = ((M0[2] + p[1] * M0[0]) | 0) * W_ + ((M0[1] + p[0] * M0[0]) | 0);
        let moved = 0;
        for (let i = 0; i < a.length; i += 404) if (Math.abs(a[i] - b[i]) > 3) moved++;
        return { calm, moved: moved / (a.length / 404), room: [...a.slice(me * 4, me * 4 + 3)] };
      });
      if (r.calm !== less) throw new Error('the setting did not take');
      if (r.room.some(v => v !== 128)) throw new Error('the storm is in the hall: ' + r.room);
      if (r.moved < 0.1) throw new Error(`it stands still${less ? ' with less motion' : ''}: ${r.moved}`);
    }
  },

  'when the phone drops every painted picture, they are painted again': page =>
    page.evaluate(() => {
      running = false;
      const hall = HQ[G.f].rooms.find(r => !r.fl), seen = new Set(), P = CanvasRenderingContext2D.prototype, d0 = P.drawImage;
      [G.x, G.y] = [hall.x + hall.w / 2, hall.y + hall.h * 0.6];
      [camx, camy] = [G.x, G.y];
      G.turn = 2;
      G.nextTurn = 70;
      ents = [];
      const shot = () => {
        for (let i = 0; i < 12; i++) draw();
        const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
        c.width = 160;
        c.height = 90;
        d0.call(g, cv, 0, 0, 160, 90);
        return g.getImageData(0, 0, 160, 90).data;
      };
      const off = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length;
      P.drawImage = function (c, ...q) {
        if (c instanceof HTMLCanvasElement && c !== cv) seen.add(c);
        return d0.call(this, c, ...q);
      };
      for (const m of [STILL, LF_, LIT_, BOXES, cache]) m.clear(); // so that what they are painted from is seen too
      GSK = null;
      const a = shot();
      P.drawImage = d0;
      if (lostCheck()) throw new Error('it thought they were gone already');
      const wipe = () => {
        for (const c of [...seen, LOSTC]) {
          const g = c.getContext('2d');
          if (g.getContextAttributes().willReadFrequently) continue; // kept in plain memory
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, c.width, c.height);
          g.restore();
        }
      };
      wipe();
      const gone = off(a, shot());
      wipe();
      if (!lostCheck()) throw new Error('it did not notice');
      const back = off(a, shot());
      if (gone < 3 || back > gone * 0.25) throw new Error(`off by ${gone.toFixed(1)} when lost, ${back.toFixed(1)} after painting again`);
    }),

  'rain, night and the Turn': async page => {
    await page.evaluate(() => { G.wx.rain = 1; G.wx.rt = 1; G.t = 1400; });
    await page.waitForTimeout(1500);
    await page.evaluate(() => { G.nextTurn = 0; });
    await page.waitForTimeout(2500);
  },

  'a kill job is mostly left for the player': async page => {
    const share = await page.evaluate(() => {
      running = false;
      G.tasks.push({ id: 991, t: 'hunt', k: 'lark', need: 1e6, got: 0, name: '', area: { x: G.x, y: G.y, r: 300 }, f: G.f });
      const rival = mkBeast('wader', G.x, G.y);
      let lost = 0;
      for (let i = 0; i < 400; i++) {
        const e = Object.assign(mkBeast('lark', G.x + 100, G.y), { hunt: 991 });
        for (let j = 0; j < 90 && e.hp > 0; j++) hurt(e, 20, rival);
        if (e.hp <= 0) lost++;
        fx.length = corpses.length = 0;
      }
      return lost / 400;
    });
    if (share < 0.1 || share > 0.28) throw new Error(`others finished ${Math.round(share * 100)}%`);
  },

  'stairs are walked, both ways, without a jump': async page => {
    const report = await page.evaluate(() => {
      running = false;
      hurtMe = () => {};
      const house = BLD.find(b => b.floors === 3 && !b.f), [ground, first] = house.rooms, { fu } = ground, middle = fu.x + fu.w / 2;
      for (const r of house.rooms) G.rooms[r.id] = G.day; // nobody home
      const eye = () => { // where the camera is, measured from the building
        const r = roomNow(), o = originOf(r), c = iso(camx - o.x, camy - o.y);
        return [c[0], c[1] - CZ * ZS];
      };
      let worst = 0, floors = [];
      const walk = (x, y) => {
        for (let i = 0; i < 200 && hyp(x() - G.x, y() - G.y) > 4; i++) {
          const before = eye(), d = hyp(x() - G.x, y() - G.y), fl = roomNow().fl;
          G.x += ((x() - G.x) / d) * 3;
          G.y += ((y() - G.y) / d) * 3;
          collide(G, 11);
          running = true;
          last += 33;
          update(1 / 30);
          draw();
          const after = eye();
          worst = Math.max(worst, Math.hypot(after[0] - before[0], after[1] - before[1]));
          if (roomNow().fl !== fl) return floors.push(roomNow().fl);
        }
      };
      G.in = null;
      G.x = middle;
      G.y = fu.y + fu.h + 30;
      for (let i = 0; i < 40; i++) { last += 33; draw(); }
      walk(() => middle, () => fu.y - 10);
      const up = { x: first.fd.x + first.fd.w / 2, y: first.fd.y };
      G.y = up.y - 17;
      walk(() => up.x, () => up.y + 60);
      running = false;
      return { floors: floors.join(), worst };
    });
    if (report.floors !== '1,0') throw new Error(`floors reached: ${report.floors}`);
    if (report.worst > 14) throw new Error(`the view jumped ${report.worst.toFixed(1)} units`);
  },

  'nobody is drawn over what they stand behind, or under what they stand before': async page => {
    const { wrong, pairs } = await page.evaluate(() => {
      running = false;
      let wrong = 0, pairs = 0;
      const order = orderScene;
      orderScene = Q => {
        order(Q);
        const boxes = Q.filter(q => q[1] === 0 || q[3]?.w !== undefined).map(q => [q[0], q[1] ? q[3] : q[2]]);
        for (const [depth, kind, who] of Q) {
          if (kind !== 1 && kind !== 2) continue;
          const [x, y] = iso(who.x, who.y);
          for (const [d, b] of boxes) {
            const s = b.scr_, side = s && s[0] < x + 8 && s[1] > x - 8 && s[2] < y && s[3] > y - 70 && sideOf(b, who.x, who.y);
            if (!side) continue;
            pairs++;
            if (side > 0 !== depth > d) wrong++;
          }
        }
      };
      for (const f of FK) {
        const base = baseOf(f), crowd = [];
        G.x = camx = base.x + 190;
        G.y = camy = base.y + 200;
        for (let i = 0; i < 40; i++) {
          const p = { x: G.x + R(-190, 190), y: G.y + R(-190, 190) };
          collide(p, 12);
          if (freeAt(p.x, p.y, 11)) crowd.push(mkMan(f, p.x, p.y, {}));
        }
        ents.push(...crowd);
        for (let i = 0; i < 6; i++) { last += 33; tick += 0.03; draw(); }
        ents = ents.filter(e => !crowd.includes(e));
      }
      orderScene = order;
      return { wrong, pairs };
    });
    if (pairs < 500) throw new Error(`only ${pairs} overlaps looked at`);
    if (wrong / pairs > 0.005) throw new Error(`${wrong} of ${pairs} in the wrong order`);
  },

  'the supply crate gives on a press, and opens the stash from upstairs on a hold': async page => {
    const near = () =>
      page.evaluate(() => {
        if (!$('#panel').hidden) closePanel();
        const [x, y] = supSpot(G.f);
        ents = ents.filter(e => hyp(e.x - x, e.y - y) > 160);
        corpses.length = 0;
        G.in = null;
        [G.x, G.y] = [x + 30, y + 30];
        delete G.supply[G.f];
        running = true;
      });
    const open = () => page.evaluate(() => [$('#panel').hidden ? '' : view?.t, view?.f, G.f].join());
    const want = async (how, kind) => {
      await page.waitForTimeout(150);
      const got = await open(), f = got.split(',')[2];
      if (!(kind === 'loot' ? got.startsWith('loot,') : got === `chest,${f},${f}`)) throw new Error(`${how}: ${got}`);
    };
    const hold = async (down, up, ms) => {
      await near();
      await page.waitForTimeout(150);
      await down();
      await page.waitForTimeout(ms);
      await up();
    };
    const E = [() => page.keyboard.down('KeyE'), () => page.keyboard.up('KeyE')];
    await hold(...E, 60);
    await want('E', 'loot');
    await hold(...E, 700);
    await want('E held', 'chest');
    // what goes in here is what is upstairs, and comes out again
    const moved = await page.evaluate(() => {
      give('scrap', 3);
      const had = count('scrap');
      ACT.lock('scrap');
      const r = HQ[G.f].rooms[1], put = chestOf(G.f).find(i => i.k === 'scrap')?.n;
      closePanel();
      G.in = { r: r.id, gate: { x: G.x, y: G.y } };
      [G.x, G.y] = r.spots.chest;
      const up = interact();
      doUse();
      const same = up?.t === 'chest5' && view?.t === 'chest' && view.f === G.f;
      ACT.unlock(chestOf(G.f).findIndex(i => i.k === 'scrap'));
      return { put: put === had, same, back: count('scrap') === had };
    });
    if (!moved.put || !moved.same || !moved.back) throw new Error(JSON.stringify(moved));
    await near();
    await page.waitForTimeout(200);
    await page.locator('#ustash').click({ force: true });
    await want('the button', 'chest');
    await page.evaluate(() => {
      const B = (window.PADB = {});
      navigator.getGamepads = () => [
        { connected: true, mapping: 'standard', id: 'Xbox', index: 0, timestamp: performance.now(), axes: [0, 0, 0, 0],
          buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: !!B[i], value: B[i] ? 1 : 0, touched: false })) }
      ];
      closePanel();
      dispatchEvent(new Event('gamepadconnected'));
    });
    const A = [1, 0].map(v => () => page.evaluate(v => { PADB[0] = v; }, v));
    await hold(...A, 300); // the first press only wakes the controller up
    await near();
    await page.waitForTimeout(300);
    await A[0]();
    await page.waitForFunction(() => useT || !$('#panel').hidden); // however slow the machine
    await A[1]();
    await page.waitForFunction(() => !useT);
    await want('A', 'loot');
    await hold(...A, 700);
    await want('A held', 'chest');
    // away from it there is no button, and a press acts at once
    const far = await page.evaluate(() => {
      closePanel();
      G.x += 300;
      running = true;
      updateHud();
      useDown();
      return $('#ustash').hidden && !useT;
    });
    if (!far) throw new Error('still there from across the yard');
  },

  'in the lesson about the supply crate, looking in the stash does not get in the way': async page => {
    const r = await page.evaluate(async () => {
      const at = S_.findIndex(s => s.t === 'Supply crate'),
        wait = ms => new Promise(done => setTimeout(done, ms));
      startSchool(S_[at].c, at);
      await wait(600);
      $('#schp').hidden || $('#schp .go')?.click();
      await wait(300);
      const [x, y] = supSpot(SF), bad = [];
      [G.x, G.y] = [x + 30, y + 30];
      G.in = null;
      running = true;
      await wait(300);
      if (cardOf().t !== 'Supply crate') return ['wrong lesson: ' + cardOf().t];
      if ($('#ustash').hidden || $('#use').hidden) bad.push('a button is missing');
      mainStash();
      await wait(400);
      if (view?.t !== 'chest') bad.push('no stash');
      if (SCH.dn || cardOf().t !== 'Supply crate') bad.push('the stash finished the lesson');
      closePanel();
      await wait(300);
      if (!running) bad.push('stuck after the stash');
      doUse();
      await wait(300);
      if (view?.t !== 'loot' || !cardOf().ok()) bad.push('the crate no longer finishes the lesson');
      return bad;
    });
    if (r.length) throw new Error(r.join('; '));
  },

  'claimed supply jobs stay on the line, at the end, and are all marked at once': async page => {
    const r = await page.evaluate(() => {
      running = false;
      const [x, y] = spotOf(G.f, 'sboard');
      G.x = x + 30;
      G.y = y + 10;
      SET.bmap = 0;
      const [a, b] = boardOf(G.f).filter(t => t.t === 'fetch');
      Object.assign(a, { k: 'oil', need: 90 });
      Object.assign(b, { k: 'wood', need: 90 });
      openPanel({ t: 'board', f: G.f, sup: 1, sec: 1 });
      const take = t => $(`[data-sup="${t.id}"] [data-a=accept]`).click();
      take(a);
      take(b);
      const cards = [...document.querySelectorAll('[data-sup]')];
      return {
        order: cards.slice(-2).map(e => +e.dataset.sup).join() === [a.id, b.id].join(),
        idle: cards.slice(-2).every(e => e.classList.contains('claimed') && !e.querySelector('button')),
        marked: needed('oil') && needed('wood'),
        tracked: G.track === a.id || G.track === b.id
      };
    });
    if (!r.order || !r.idle || !r.marked || r.tracked) throw new Error(JSON.stringify(r));
  },

  'the land on the map is the same drawing at every zoom': page =>
    page.evaluate(() => {
      running = false;
      const c = document.createElement('canvas');
      c.style.cssText = 'position:fixed;left:0;top:0;width:800px;height:500px';
      document.body.append(c);
      const look = (b, k) => {
        // one block, averaged to a 24 by 24 grid, so that only the drawing counts and not the size
        const w = c.clientWidth, h = c.clientHeight;
        c._v = viewOn(b.x + b.w / 2, b.y + b.h / 2, w, h, k);
        paintMap(c, { own: {}, st: () => 'free' });
        const s = Math.round(400 * k * (c.width / w)),
          D = c.getContext('2d').getImageData(c.width / 2 - s / 2, c.height / 2 - s / 2, s, s).data,
          sum = new Float64Array(24 * 24 * 3),
          n = new Float64Array(24 * 24);
        for (let y = 0; y < s; y++)
          for (let x = 0; x < s; x++) {
            const o = Math.floor((y * 24) / s) * 24 + Math.floor((x * 24) / s);
            n[o]++;
            for (let i = 0; i < 3; i++) sum[o * 3 + i] += D[(y * s + x) * 4 + i];
          }
        return sum.map((v, i) => v / n[Math.floor(i / 3)]);
      };
      const bad = [];
      for (const kind of ['woods', 'orchard', 'field', 'mire', 'grave', 'green']) {
        const b = blocks.find(q => q.k === kind && Math.abs(q.x - W / 2) < W * 0.32 && Math.abs(q.y - H / 2) < H * 0.32);
        if (!b) continue;
        const a = look(b, 0.15);
        for (const k of [0.2, 0.27, 0.4]) {
          const d = look(b, k).reduce((t, v, i) => t + Math.abs(v - a[i]), 0) / a.length;
          if (d > 4) bad.push(`${kind} at ${k}: ${d.toFixed(1)}`);
        }
      }
      c.remove();
      if (bad.length) throw new Error(bad.join('; '));
    }),

  'on the map, every tree is whole and no two kinds of land meet in a line': page =>
    page.evaluate(() => {
      const S = gdSheets(G.own), bad = [];
      if (S.trees.length < 1000) bad.push('only ' + S.trees.length + ' trees');
      const roofs = [...BLD, ...solids.filter(s => opaque(s) && s.x > OX && s.x < W && !s.b)];
      for (const [x, y, m] of S.trees) {
        if (roofs.some(b => x + m > b.x && x - m < b.x + b.w && y + m > b.y && y - m < b.y + b.h)) bad.push(`tree under a roof at ${x | 0},${y | 0}`);
        const c = Math.floor((x - OX - 50) / CW), r = Math.floor((y - 50) / CH), u = x - OX - 50 - c * CW, v = y - 50 - r * CH;
        if ([[u, c, r, 1], [CW - u, c + 1, r, 1], [v, c, r, 0], [CH - v, c, r + 1, 0]].some(([d, i, j, n]) => d < m + 10 && !gdOpen(i, j, n))) bad.push(`tree in a street at ${x | 0},${y | 0}`);
      }
      // walk over every side with no street on it: the color has to change a little at a time
      const D = S.col.getContext('2d').getImageData(0, 0, S.col.width, S.col.height), at = new Map(blocks.map(b => [b.c + ',' + b.r, b]));
      let sides = 0;
      for (const b of blocks) {
        if (!at.has(b.c - 1 + ',' + b.r) || !gdOpen(b.c, b.r, 1)) continue;
        sides++;
        const j = Math.floor((50 + (b.r + 0.5) * CH) / GDQ), i0 = Math.floor((OX + 50 + b.c * CW) / GDQ);
        for (let i = i0 - 5; i < i0 + 5; i++) {
          const o = (j * D.width + i) * 4, d = Math.max(...[0, 1, 2].map(n => Math.abs(D.data[o + n] - D.data[o + 4 + n])));
          if (d > 14) bad.push(`a line in the ground beside block ${b.c},${b.r}: ${d}`);
        }
      }
      if (sides < 50) bad.push('only ' + sides + ' open sides');
      if (bad.length) throw new Error(bad.length + ': ' + bad.slice(0, 4).join('; '));
    }),

  'on the map, a claimed supply job goes to the end of the row and cannot be picked': async page => {
    const r = await page.evaluate(async () => {
      const [x, y] = spotOf(G.f, 'sboard');
      G.x = x + 30;
      G.y = y + 10;
      openPanel(null, 'map');
      const c = $('#mapc'), base = mid(baseOf(G.f));
      MV = viewOn(base.x, base.y, c.clientWidth, c.clientHeight, 0.36);
      drawMap();
      const job = boardOf(G.f).filter(t => t.t === 'fetch')[1];
      Object.assign(job, { k: 'oil', need: 90 });
      const pin = () => $('#mapc')._jobs.find(q => q.id === job.id);
      const row = () => $('#mapc')._jobs.filter(q => jobBy(q.id)?.t.t === 'fetch').map(q => q.x);
      const tap = () => mapTap($('#mapc'), pin().x, pin().y);
      const wide = row().length;
      tap();
      $('.jcard [data-a=mtake]').click();
      await new Promise(done => setTimeout(done, 1200));
      const last = pin().x === Math.max(...row());
      tap();
      return { wide, still: row().length, last, picked: !!JOBSEL, tracked: G.track === job.id };
    });
    if (r.wide !== 5 || r.still !== 5 || !r.last || r.picked || r.tracked) throw new Error(JSON.stringify(r));
  },

  'on the map, a job takes one round and then only glows, and the hole stays on its pin': async page => {
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(done => setTimeout(done, ms)), out = { shots: 0, glows: 0, off: 0, seen: 0 };
      const [x, y] = spotOf(G.f, 'jboard') || spotOf(G.f, 'sboard'), s0 = shotSound;
      G.x = x + 30;
      G.y = y + 10;
      shotSound = () => out.shots++;
      eventBus.on('audio:event', d => d.name === 'ui:task_glow' && out.glows++);
      SET.bmap = 1;
      openPanel({ t: 'board', f: G.f });
      const job = mapJobs().find(q => !q.has && q.t.t !== 'fetch' && !jfull(q.t)).t, id = job.id;
      // how far the middle of the hole is from the middle of its pin, as drawn on the screen
      const gap = () => {
        const h = $('.mhole'), c = $('#mapc'), q = c._jobs.find(q => q.id === id);
        if (!h || h.hidden || !q) return;
        const a = h.getBoundingClientRect(), b = c.getBoundingClientRect(), u = b.width / c.clientWidth;
        out.seen++;
        out.off = Math.max(out.off, Math.hypot(a.x - b.x - q.x * u, a.y - b.y - q.y * u));
      };
      ACT.mlist();
      render();
      $(`.jl[data-v="${id}"]`).click(); // the map flies to it
      for (let i = 0; i < 30; i++) {
        await wait(33);
        if (!FLY.id) gap();
      }
      await wait(1600);
      out.left = document.querySelectorAll('.mhole').length;
      const pin = () => $('#mapc')._jobs.find(q => q.id === id);
      for (let i = 0; i < 4; i++) {
        mapTap($('#mapc'), pin().x, pin().y);
        await wait(520);
        out.most = Math.max(out.most || 0, document.querySelectorAll('.mglow').length);
      }
      out.free = [out.shots, out.glows];
      $('.jcard [data-a=mtake]').click();
      await wait(300);
      mapTap($('#mapc'), pin().x, pin().y);
      await wait(100);
      out.mine = [out.shots, out.glows];
      shotSound = s0;
      return out;
    });
    if (r.seen < 5 || r.off > 1.5 || r.left || r.most !== 1 || String(r.free) !== '1,4' || String(r.mine) !== '1,5')
      throw new Error(JSON.stringify(r));
  },

  'the title music takes turns': async page => {
    const names = await page.evaluate(() => {
      const L = [];
      for (let i = 0; i < 60; i++) L.push(nextTitle().name);
      return L;
    });
    if (new Set(names).size !== 3) throw new Error(`only heard ${[...new Set(names)]}`);
    if (names.some((n, i) => n === names[i - 1])) throw new Error('the same piece twice running');
  },

  'every stairwell and upstairs stash can be reached': async page => {
    const blocked = await page.evaluate(() => {
      const STEP = 4, bad = [];
      const flood = (r, from) => {
        const o = originOf(r), seen = new Set(), next = [[Math.round((from.x - o.x) / STEP), Math.round((from.y - o.y) / STEP)]];
        while (next.length) {
          const [i, j] = next.pop(), key = `${i},${j}`, x = o.x + i * STEP, y = o.y + j * STEP;
          if (seen.has(key) || x < o.x || y < o.y || x > o.x + r.w || y > o.y + r.h) continue;
          const p = { x, y };
          collide(p, 11.5);
          if (hyp(p.x - x, p.y - y) > 1.6) continue;
          seen.add(key);
          next.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
        }
        return (x, y, within) => [...seen].some(k => {
          const [i, j] = k.split(',');
          return hyp(o.x + i * STEP - x, o.y + j * STEP - y) < within;
        });
      };
      for (const b of BLD)
        for (const r of b.floors > 1 ? b.rooms : []) {
          const near = flood(r, r.fl ? r.down : r.up);
          if (r.up && !near(r.up.x, r.up.y, 9)) bad.push(`stairs up, building ${b.id} floor ${r.fl + 1}`);
          for (const c of chests) if (c.room === r.id && !near(c.x, c.y, 34)) bad.push(`stash ${c.id}`);
        }
      return bad;
    });
    if (blocked.length) throw new Error(blocked.slice(0, 5).join('; '));
  },

  // a fast screen has to be used, evenly, and game time must match real time at any refresh rate
  async 'a block painted in pieces comes out the same as one painted at once'(page) {
    const bad = await page.evaluate(() => {
      frame = () => {};
      const wrong = [], keep = Math.random;
      const look = o => {
        const d = new Uint32Array(o.getContext('2d').getImageData(0, 0, o.width, o.height).data.buffer);
        let h = 0;
        for (let i = 0; i < d.length; i++) h = (Math.imul(h, 31) + d[i]) | 0;
        return h;
      };
      const kinds = new Map(blocks.map(b => [isRural(b.c, b.r) + (b.silt ? ' silt' : '') + (b.f ? ' base' : ''), b]));
      for (const [k, b] of kinds) {
        const key = b.c + ',' + b.r;
        cache.delete(key);
        const whole = look(chunk(b));
        cache.delete(key);
        let n = 0;
        while (blockAhead(b)) if (++n > 500) break;
        if (n < 5) wrong.push(`${k} took only ${n} pieces`);
        if (n > 500) wrong.push(`${k} is never finished`);
        else if (look(cache.get(key)) !== whole) wrong.push(`${k} looks different in pieces`);
        // wanted at once while another is half done
        cache.delete(key);
        blockAhead(b);
        blockAhead(b);
        const other = blocks.find(q => q !== b && !cache.has(q.c + ',' + q.r));
        if (other) chunk(other);
        if (look(chunk(b)) !== whole) wrong.push(`${k} looks different when it is hurried`);
      }
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'a crowd takes turns being painted, and you come first'(page) {
    const r = await page.evaluate(() => {
      frame = () => {};
      newGame('pick');
      running = true;
      LOADING = 0;
      G.nextTurn = 1e6;
      const m = baseOf('pick');
      [G.x, G.y] = [m.x - 50, m.y + m.h + 300];
      camx = G.x;
      camy = G.y;
      ents = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.28, e = mkMan('lock', G.x + Math.cos(a) * 110, G.y + Math.sin(a) * 110, { rk: i % 4 });
        e.ang = a;
        ents.push(e);
      }
      ents = ents.filter(e => los(G.x, G.y, e.x, e.y)); // some of them stand behind a wall
      for (let i = 0; i < 60; i++) {
        tick += 1 / 120;
        draw();
      }
      const shown = () => ents.map(e => e._f?.[0]), fresh = ents.map(() => 1e9), b0 = bake;
      const unseen = shown().filter(v => !v).length;
      let now = 0, most = 0, mine = 1e9;
      bake = (...a) => {
        if (!benchD) now++;
        return b0(...a);
      };
      // everyone turns at once, you too
      const was = shown(), my = PELAST.get(G)?.k;
      for (const e of ents) e.ang += 1.6;
      G.ang += 1.6;
      let i = 0;
      for (; i < 90; i++) {
        tick += 1 / 120;
        now = 0;
        draw();
        most = Math.max(most, now);
        if (PELAST.get(G)?.k !== my) mine = Math.min(mine, i);
        shown().forEach((k, j) => k !== was[j] && (fresh[j] = Math.min(fresh[j], i)));
      }
      bake = b0;
      return { people: ents.length, unseen, mine, last: Math.max(...fresh), most };
    });
    if (r.people < 5 || r.unseen || r.mine > 4 || r.last > 75 || r.most > 7) throw new Error(JSON.stringify(r));
  },

  async 'the kick of the camera dies down as fast at 120 frames a second as at 60'(page) {
    const r = await page.evaluate(() => {
      frame = () => {};
      newGame('pick');
      running = true;
      const keep = PACE.step, out = [];
      for (const hz of [60, 120]) {
        kick[0] = 10;
        shake = 5;
        PACE.step = 1 / hz;
        for (let i = 0; i < hz / 10; i++) update(1 / hz);
        out.push([kick[0], shake]);
      }
      PACE.step = keep;
      return out;
    });
    for (const i of [0, 1]) if (Math.abs(r[0][i] - r[1][i]) > 0.05 * r[0][i] + 0.01) throw new Error(JSON.stringify(r));
  },

  async 'Auto graphics gives up detail for 120 frames a second, but no more than down to Medium'(page) {
    const bad = await page.evaluate(() => {
      frame = () => {};
      running = true;
      LOADING = 0;
      const wrong = [], keep = { ...SET }, ref = PACE.ref;
      // work: how long a picture takes at each step of the quality; hz: the screen
      const play = (hz, work, start, secs = 60, fps = 120) => {
        SET.gfx = 0;
        SET.half = 0;
        SET.fps = fps;
        PACE.ref = 1000 / hz;
        PACE.n = paceMin();
        resI = start;
        slow = fastT = climbed = jank = jn = settle = 0;
        upAt = -99;
        tick = 100;
        for (const end = tick + secs; tick < end; ) {
          const ms = Math.ceil(work[resI] / PACE.ref - 1e-6) * PACE.ref, got = Math.max(ms, PACE.n * PACE.ref);
          tick += got / 1000;
          watchSpeed(got);
        }
        return resI;
      };
      const say = (what, got, ok) => ok(got) || wrong.push(`${what}: step ${got}`);
      say('a fast PC keeps everything', play(120, [5, 5, 5, 5, 5, 5], 0), v => v === 0);
      say('a little less is enough', play(120, [10, 7, 6, 5, 5, 5], 0), v => v === 1);
      say('too slow for 120 stops at Medium', play(120, [15, 14, 13, 12, 11, 10], 0), v => v === 2);
      say('too slow for 60 goes on down', play(120, [40, 36, 30, 24, 14, 12], 0), v => v === 4);
      say('a screen of 60 is as before', play(60, [15, 14, 13, 12, 11, 10], 0), v => v === 0);
      say('a limit of 60 is as before', play(120, [15, 14, 13, 12, 11, 10], 0, 60, 60), v => v === 0);
      Object.assign(SET, keep);
      PACE.ref = ref;
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'frames come evenly on fast screens'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [], keep = frame;
      frame = () => {};
      running = true;
      LOADING = 0;
      SET.gfx = 0;
      // screen, the limit in Settings (0: as the game starts out), the fewest and the most frames a second
      const keepFps = SET.fps;
      delete SET.fps;
      if (fpsMax() !== (COARSE ? 60 : 120)) wrong.push(`starts at ${fpsMax()}`);
      for (const [hz, cap, want, most] of COARSE
        ? [[60, 0, 59, 61], [120, 0, 59, 61], [120, 120, 118, 121], [90, 0, 88, 91]]
        : [[60, 0, 59, 61], [100, 0, 95, 101], [120, 0, 118, 121], [144, 0, 117, 121.5], [165, 0, 117, 121.5], [240, 0, 118, 121],
          [144, 200, 135, 145], [165, 200, 155, 166], [240, 200, 195, 202], [144, 60, 58.5, 61], [144, 30, 28, 31]]) {
        const beat = 1000 / hz, seen = [];
        setFps(cap || 120);
        if (!cap) delete SET.fps;
        let t = last + 5000, busy = 0;
        last = t;
        Object.assign(PACE, { cb: [], n: 1, due: 0, late: [], work: [], hold: 0, slow: 0, up: 0, owe: 0, lastCb: 0 });
        for (let i = 0; i < 15000 / beat; i++) {
          t += beat;
          if (t < busy || !paceTick(t)) continue;
          const gap = t - last, dt = paceDt(gap / 1000);
          last = t;
          tick += dt;
          busy = t + 3;
          paceDone(1.5, gap, t);
          seen.push([gap, dt * 1000]);
        }
        const tail = seen.slice(-200), mean = tail.reduce((a, q) => a + q[0], 0) / 200;
        const uneven = tail.filter(q => Math.abs(q[0] - mean) > mean * 0.35).length, drift = tail.reduce((a, q) => a + q[1] - q[0], 0) / (mean * 200);
        if (1000 / mean < want) wrong.push(`${hz} a second drew ${Math.round(1000 / mean)}`);
        if (1000 / mean > most) wrong.push(`${hz} a second with a limit of ${cap || 'its own'} drew ${Math.round(1000 / mean)}`);
        // a limit that does not divide the screen evenly skips a beat now and then, and only then may it be uneven
        if (uneven > 6 && Number.isInteger(PACE.n)) wrong.push(`${hz} a second was uneven ${uneven} times in 200`);
        if (Math.abs(drift) > 0.03) wrong.push(`${hz} a second ran ${drift} off real time`);
      }
      setFps(120);
      SET.fps = keepFps;
      frame = keep;
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'the frame rate limit and the FPS counter are in Settings and stay as they were set'(page) {
    const bad = await page.evaluate(async () => {
      const wrong = [], wait = ms => new Promise(r => setTimeout(r, ms));
      const press = v => $(`#gbox [data-gr="${v}"]`)?.click();
      gtab = 'show';
      openGear();
      await wait(100);
      for (const v of [200, 30, 60, 120]) {
        if (!$(`#gbox [data-gr="fps:${v}"]`)) wrong.push('no button for ' + v);
        press('fps:' + v);
        if (fpsMax() !== v || !$(`#gbox [data-gr="fps:${v}"]`).classList.contains('on')) wrong.push(v + ' did not take');
        const kept = JSON.parse(localStorage.getItem('slackwater-set'));
        if (!!kept.half !== (v === 30) || (v !== 30 && kept.fps !== v)) wrong.push(v + ' was not kept');
      }
      press('fpsc:1');
      fpsSeen(900, 1e9); // back from the menu: not a slow frame
      // 99 quick frames and one slow one: the rate hides it, the second number does not
      for (let i = 0; i < 300; i++) fpsSeen(i % 100 ? 1000 / 120 : 50, (FPSC.t_ = (FPSC.t_ || 1e9) + 10));
      const { fps, low } = fpsNow();
      if (fps < 110 || fps > 120 || low !== 20) wrong.push(`counted ${fps} and ${low}`);
      if (!/FPS/.test($('#fpsc')?.textContent)) wrong.push('the counter is not there');
      press('fpsc:0');
      if ($('#fpsc')) wrong.push('the counter did not go away');
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'Start asks about tutorials once, and can be told to stop and to ask again'(page) {
    const bad = await page.evaluate(async () => {
      const wrong = [], wait = ms => new Promise(r => setTimeout(r, ms)), begun = [];
      startWorld.after(() => begun.push(1));
      const press = async (how, tips, left) => {
        showTitle();
        await wait(200);
        const before = begun.length;
        $('#start').click();
        if (left && begun.length !== before) wrong.push('it started without asking');
        if (left) $(`[data-bg="${how}"]`).click();
        if (how === 'back') return begun.length !== before && wrong.push('Back started a game');
        if (begun.length !== before + 1) wrong.push(`${how}: started ${begun.length - before} times`);
        if (!!SET.tips !== tips) wrong.push(`${how}: tutorials ${SET.tips}`);
        await wait(300);
      };
      SET.ask = 1;
      await press('back', null, 1);
      await press('with', true, 1);
      await press('without', false, 1);
      await press('with', true, 1);
      await press('never', false, 1);
      if (SET.ask) wrong.push('still asking');
      await press('straight', false, 0);
      openGear();
      gtab = 'play';
      drawGear();
      $('[data-gr="askon"]').click();
      if (!SET.ask) wrong.push('the setting did not bring it back');
      closeGear();
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'a crab raises its claws, can be parried, and holds you if it is not'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [];
      frame = () => {};
      G.in = null;
      const real = hurtMe;
      let hurtN = 0;
      hurtMe = () => hurtN++;
      const crab = () => {
        ents.length = 0;
        const e = mkBeast('crab', G.x + 30, G.y);
        Object.assign(e, { tgt: P0, see: 1, mem: 9, lx: G.x, ly: G.y, pin: 0, cd: 99, gas: 99 });
        ents.push(e);
        G.snare = 0;
        return e;
      };
      let e = crab();
      for (let i = 0; i < 90 && !(e.par > 0); i++) update(1 / 60);
      if (!(e.par > 0)) wrong.push('never raised its claws');
      tryParry();
      if (!(e.stun > 0)) wrong.push('could not be parried');
      for (let i = 0; i < 40; i++) update(1 / 60);
      if (hurtN) wrong.push('hurt through a parry');
      e = crab();
      for (let i = 0; i < 200 && !hurtN; i++) update(1 / 60);
      if (!hurtN) wrong.push('never landed');
      if (!(G.snare > 0)) wrong.push('did not hold on');
      hurtMe = real;
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'nobody shoves power armor, and a swing goes at what you face'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [];
      frame = () => {};
      hurtMe = () => {};
      ents.length = 0;
      const spot = [...Array(4000)].map(() => [R(600, W - 600), R(600, H - 600)]).find(([x, y]) => clear_(x, y, 140));
      [G.x, G.y] = spot;
      const e = mkElite('lock', 0);
      Object.assign(e, { x: G.x + 24, y: G.y });
      think = () => {};
      ents.push(e);
      const at = [e.x, e.y];
      shove(e, 40, 40);
      for (let i = 0; i < 60; i++) {
        G.x += 2;
        update(1 / 60);
      }
      if (hyp(e.x - at[0], e.y - at[1]) > 1.5) wrong.push(`the elite moved ${hyp(e.x - at[0], e.y - at[1])}`);
      ents.length = 0;
      [G.x, G.y] = spot;
      for (const c of CRATES) G.broken[c.id] = 1;
      const c = CRATES[0];
      Object.assign(c, { x: G.x - 30, y: G.y });
      delete G.broken[c.id];
      const row = ROWB.find(s => !s.gone), was = { x: row.x, y: row.y };
      row.x = G.x + 26;
      row.y = G.y - row.h / 2;
      G.ang = 0.25;
      if (thingToHit(58)?.s !== row) wrong.push('it did not pick the boxes in front');
      row.x = -9999;
      if (thingToHit(58)) wrong.push('it picked the crate behind');
      Object.assign(row, was);
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'an open door is in the way, gives when you lean on it, and comes apart when shot'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [];
      frame = () => {};
      hurtMe = () => {};
      think = () => {};
      const o = DOORL.find(d => !d.base && !d.mine && d.c === 's' && openAt(d.cx, d.cy + 50, 14) && openAt(d.cx - 60, d.cy + 30, 14));
      const put = (x, y) => {
        G.x = x;
        G.y = y;
      };
      const reset = () => {
        ents.length = 0;
        o.a = o.want = 1;
        o.v = 0;
        o.gone = 0;
        o.hp = LEAFHP;
        (G.drs ??= {})[o.id] = 1;
        doorSet(o);
      };
      reset();
      // straight through the middle is still free, at most doors: now and then something is stacked inside one
      let free = 0;
      const many = DOORL.filter(d => !d.base && !d.mine && d.c === 's' && openAt(d.cx, d.cy + 50, 14)).slice(0, 8);
      for (const d of many) {
        ents.length = 0;
        Object.assign(d, { a: 1, want: 1, v: 0, gone: 0 });
        (G.drs ??= {})[d.id] = 1;
        doorSet(d);
        put(d.cx + 6, d.cy + 40);
        for (let i = 0; i < 60; i++) {
          G.y -= 1.4;
          update(1 / 60);
        }
        if (G.y < d.cy - 10) free++;
      }
      if (free < many.length - 2) wrong.push(`only ${free} of ${many.length} doors let you in`);
      // leaning on the outside of it pushes it shut
      reset();
      const E = doorGeo(o), m = E.at(0.7);
      put(m[0] - 30, m[1]);
      let through = 0;
      for (let i = 0; i < 90; i++) {
        G.x += 1.6;
        update(1 / 60);
        const F = doorGeo(o);
        if (segNear(G.x, G.y, F.at(0), F.at(1)).d < 2) through++;
      }
      if (o.want) wrong.push(`it did not swing shut, at ${o.a}`);
      if (through > 3) wrong.push(`walked through it for ${through} frames`);
      // shot, open and shut
      for (const open of [1, 0]) {
        reset();
        o.a = o.want = open;
        doorSet(o);
        const F = doorGeo(o), q = F.at(0.5);
        put(o.cx - 60, o.cy + 40);
        const a = Math.atan2(q[1] - G.y, q[0] - G.x);
        for (let i = 0; i < 12 && !o.gone; i++) {
          bullets.push({ x: G.x, y: G.y, vx: Math.cos(a) * 1050, vy: Math.sin(a) * 1050, v: 1050, z: hill(G.x, G.y) + 30, left: 300, dmg: 40, ap: 0, owner: P0 });
          for (let k = 0; k < 14; k++) update(1 / 60);
          if (!o.gone) o.a = o.want = open;
        }
        if (!o.gone) wrong.push(`${open ? 'open' : 'shut'}: still standing with ${o.hp}`);
        if (o.s.x > 0) wrong.push('broken but still solid');
        if (!LEAFW.length) wrong.push('left nothing behind');
        draw();
      }
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'a base has its own arrow beside the green marker and the job'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [];
      frame = () => {};
      const c = campOf(G.f), k = 0.05;
      G.marks.length = 0;
      G.pin = G.home = null;
      mapPick({ x: c.x, y: c.y }, k);
      mapPick({ x: c.x + 3000, y: c.y - 3000 }, k);
      if (G.home?.b !== G.f) wrong.push('no base arrow');
      if (!G.pin || G.pin.b) wrong.push('the base took the green marker');
      G.x = c.x - 900;
      running = true;
      draw();
      ACT.unway();
      if (G.pin || !G.home) wrong.push('clearing took the wrong one');
      mapPick({ x: c.x, y: c.y }, k);
      if (G.home) wrong.push('tapping the base again did not clear it');
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'the arrows at the edge fade in and out, and never jump'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [], key = () => 'home' + homeCol(G.home.b), c = campOf(G.f);
      frame = () => {};
      running = true;
      G.in = 0;
      G.marks.length = 0;
      G.pin = null;
      G.tasks.length = 0;
      homeTo(G.f);
      G.x = c.x - 1500;
      G.y = c.y;
      const k = key();
      for (const q in GLS) delete GLS[q]; // whatever play was already showing
      // each arrow is followed on its own: one that has to cross the screen may hand over to a new one, but both must fade
      let was = new Map(), far = 0, step = 0, seen = [];
      const go = n => {
        for (let i = 0; i < n; i++) {
          tick += 1 / 60;
          [camx, camy] = [G.x, G.y];
          drawMarkers();
          const now = new Map(Object.values(GLS).map(o => [o, { x: o.x, y: o.y, v: arrEase(o.v) }]));
          for (const [o, q] of now) {
            const p = was.get(o);
            if (p) far = Math.max(far, hyp(q.x - p.x, q.y - p.y));
            step = Math.max(step, Math.abs(q.v - (p?.v || 0)));
          }
          for (const [o, p] of was) if (!now.has(o)) step = Math.max(step, p.v);
          was = now;
          seen.push(now.get(GLS[k])?.v || 0);
        }
      };
      go(40);
      if (seen[0] > 0.05 || seen.at(-1) < 0.99) wrong.push(`did not fade in: ${seen[0]}, ${seen.at(-1)}`);
      for (let i = 0; i < 200; i++) { G.y += 6; go(1); }
      if (far > 20) wrong.push(`moved ${far} pixels in one frame`);
      G.home = null;
      go(5);
      if (!GLS[k]) wrong.push('went out at once');
      go(40);
      if (GLS[k]) wrong.push('never went out');
      if (step > 0.12) wrong.push(`strength jumped by ${step}`);
      // another base: one fades out while the other fades in
      const other = FK.find(f => f !== G.f);
      homeTo(G.f);
      go(40);
      homeTo(other);
      go(6);
      if (!GLS[k] || !GLS[key()] || GLS[k].v >= 1 || GLS[key()].v >= 1) wrong.push('two bases did not cross over');
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'the guide arrows grow and shrink with the map, a little on every frame': async page => {
    const look = () => page.evaluate(() => {
      const c = $('#mapc'), me = ldScreen(c._v, ...toM(G.x, G.y));
      return { k: c._v.k, me, L: LDA.filter(o => !o.gone).map(o => ({ id: o.id, to: o.to, z: o.z, l: o.l, far: hyp(o.pt[0][0] - me[0], o.pt[0][1] - me[1]) })), n: document.querySelectorAll('#leads g > g').length };
    });
    await page.evaluate(() => { SET.leadn = 0; G.done = 0; openPanel(null, 'map'); });
    await page.waitForTimeout(2200);
    const first = await look();
    if (first.L.length !== 3) throw new Error(`${first.L.length} arrows`);
    await page.evaluate(() => {
      window.ldSeen = [];
      const was = new Map(), els = LDA.map(o => o.el);
      const go = () => {
        const c = $('#mapc');
        for (const o of LDA) {
          const p = was.get(o);
          if (p) ldSeen.push({ dz: Math.abs(o.z - p.z), dk: Math.abs(Math.log(c._v.k / p.k)), dl: Math.abs(Math.log(o.l / p.l)), same: els.includes(o.el), slot: o.slot, pos: o.pos && p.pos ? hyp(o.pos[0] - p.pos[0], o.pos[1] - p.pos[1]) : 0 });
          was.set(o, { z: o.z, l: o.l, k: c._v.k, pos: o.pos });
        }
        window.ldSeenId = requestAnimationFrame(go);
      };
      go();
      const c = $('#mapc'), b = c.getBoundingClientRect();
      window.turn = d => c.dispatchEvent(new WheelEvent('wheel', { deltaY: d, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true, cancelable: true }));
    });
    for (const d of [100, 100, 100, 100, -100, -100, -100, -100]) {
      await page.evaluate(d => turn(d), d);
      await page.waitForTimeout(d > 0 ? 60 : 300);
    }
    await page.waitForTimeout(900);
    const r = await page.evaluate(() => { cancelAnimationFrame(ldSeenId); return ldSeen; }), last = await look();
    const top = f => Math.max(...r.map(f));
    if (!(top(q => q.dk) > 0.01)) throw new Error('the map did not zoom');
    if (top(q => q.dk) > 0.13) throw new Error(`the map zoomed ${top(q => q.dk)} in one frame`);
    if (top(q => q.dz) > 0.1) throw new Error(`an arrow changed size by ${top(q => q.dz)} in one frame`);
    if (r.some(q => q.slot < 2 && !q.same)) throw new Error('an arrow was made again');
    const gold = o => o.L.filter(q => q.to).slice(0, 2).map(q => q.id).join();
    if (gold(first) !== gold(last)) throw new Error(`pointed at ${gold(first)}, then ${gold(last)}`);
  },

  'arrows over the street keep their size while it is zoomed': async page => {
    const r = await page.evaluate(() => {
      frame = () => {};
      running = true;
      G.in = 0;
      const out = [], m0 = CanvasRenderingContext2D.prototype.fillText;
      homeTo(G.f);
      G.x = campOf(G.f).x - 1500;
      G.pin = null;
      for (const s of [1, 1.2, 1.4]) {
        zoomSeen = s;
        for (let i = 0; i < 90; i++) { tick += 1 / 60; [camx, camy] = [G.x, G.y]; drawMarkers(); }
        const unit = X.getTransform().a;
        X.fillText = function (t, ...q) {
          if (/ m$/.test(t) && t.startsWith('Your base')) {
            const M = this.getTransform();
            out.push([M.a / unit * s, vw / 2 + (M.e / unit - vw / 2) * s, vh / 2 + (M.f / unit - vh / 2) * s]);
          }
          return m0.call(this, t, ...q);
        };
        drawMarkers();
        delete X.fillText;
      }
      zoomSeen = 1;
      return out;
    });
    if (r.length !== 3) throw new Error(`drawn ${r.length} times`);
    for (const q of r) if (Math.abs(q[0] - 1) > 0.01 || Math.abs(q[1] - r[0][1]) > 2 || Math.abs(q[2] - r[0][2]) > 2) throw new Error(JSON.stringify(r));
  },

  async 'a pack of Spindles sends one or two back to spit needles, and the needles go past the others'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [], F = 1 / 60;
      frame = () => {};
      populate = () => {};
      onDeath = () => {};
      Object.assign(G, { x: 890, y: 10370, silt: 0, day: 1, in: null });
      const put = L => {
          NL = [];
          SPT = [];
          venT = venPack = 0;
          G.dead = 0;
          for (const l of Object.values(G.limb)) Object.assign(l, { hp: 9999, w: 0 });
          ents = L.map(([x, y]) => Object.assign(mkBeast('spindle', G.x + x, G.y + y), { tgt: P0, see: 1, mem: 99, lx: G.x, ly: G.y }));
        },
        step = () => {
          G.snags = [];
          ents = ents.filter(e => e.k === 'spindle');
          running = true;
          update(F);
        };
      for (const [n, want] of [[1, 0], [2, 1], [3, 1], [4, 2], [6, 2]]) {
        put(Array.from({ length: n }, (_, i) => [250 + i * 6, i * 14]));
        step();
        const got = ents.filter(e => e.spit).length;
        if (got !== want) wrong.push(`${got} of ${n} hang back, not ${want}`);
      }
      // one volley: seven, walking slowly all the while
      put([[250, 0]]);
      const e = ents[0];
      e.vcd = 0;
      let shot = 0, far = 0, T = 0;
      const n0 = venomNeedle;
      venomNeedle = (...a) => { shot++; n0(...a); };
      step();
      while ((e.vw > 0 || e.vn > 0) && T < 3) {
        const x = e.x, y = e.y;
        step();
        far += hyp(e.x - x, e.y - y);
        T += F;
      }
      venomNeedle = n0;
      if (shot !== 7) wrong.push(`${shot} needles, not 7`);
      if (far < 8 || far / T > BEASTS.spindle.sp * 0.4) wrong.push(`moved at ${Math.round(far / T)} while firing`);
      // another Spindle in the line of fire does not stop a needle; you do, and it costs health and silt
      put([[200, 0], [70, 0]]);
      const [back, mid] = ents, hp = mid.hp, limbs = () => Object.values(G.limb).reduce((s, l) => s + l.hp, 0), was = limbs();
      ents = [];
      G.silt = 0;
      ents.push(mid);
      mid.tgt = null;
      venomNeedle(back.x, back.y, Math.PI, back);
      for (let i = 0; i < 40 && NL.length; i++) venomTick(F);
      if (mid.hp !== hp) wrong.push('it hurt the other Spindle');
      if (!(limbs() < was)) wrong.push('it did not reach you');
      if (!(G.silt > 0)) wrong.push('no silt');
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  async 'the pack fills a big monitor and dragging still lands where you let go'(page) {
    const bad = await page.evaluate(() => {
      if (COARSE) return [];
      const wrong = [];
      frame = () => {};
      openPanel();
      tab = 'pack';
      render();
      const b = boxOf($('#pb')), e = boxOf($('#pb .fitz'));
      if (e.right > b.right + 1 || e.left < b.left - 1) wrong.push(`it runs off the side: ${e.left} to ${e.right} in ${b.left} to ${b.right}`);
      const g = boxOf($('#pb .grid'));
      if (Math.abs(cellPx() * COLSN - g.width) > 2) wrong.push('a square is not the size it is drawn');
      if (!$('#pb .doll')) wrong.push('the body is gone');
      closePanel();
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'your money is at the upper left, keeps up with you and stays off the body figure': async page => {
    for (const cash of [0, 450, 1284500]) {
      await page.evaluate(c => { G.cash = c; }, cash);
      await page.waitForTimeout(300);
      const bad = await page.evaluate(() => {
        const e = $('#purse'), b = boxOf(e), f = boxOf($('#fig')), p = boxOf($('#needs')), a = boxOf($('#av'));
        if (e.textContent !== money(G.cash)) return `it says ${e.textContent}, not ${money(G.cash)}`;
        if (b.width < 5 || b.left > LW / 4 || b.top > LH / 8) return 'it is not at the upper left';
        if (b.bottom > f.top && b.right > f.left) return 'it covers the body figure';
        if (b.right > p.left && b.bottom > p.top) return 'it covers the food, water and rest icons';
        if (getComputedStyle($('#av')).display !== 'none' && b.right > a.left && b.bottom > boxOf($('#av').firstElementChild).top) return 'it covers the armor';
      });
      if (bad) throw new Error(`with ${cash}: ${bad}`);
    }
  },

  'nothing inside a building shows through its roof until the roof is half gone': async page => {
    const bad = await page.evaluate(async () => {
      const out = [],
        rest = t => new Promise(r => setTimeout(r, t)),
        big = BLD.filter(h => h.w > 200 && h.st !== 'glass'),
        d0 = drawLow;
      let now, low = 0, faint = 0;
      drawLow = o => {
        if (o.ib && o.ib === now) veiling ? faint++ : low++;
        d0(o);
      };
      ents = [];
      // the smith's in Green Island, where a shelf was seen through the roof, and a spread of others
      for (const h of [BLD.find(h => h.st === 'hq' && streetAt(h.x - 30, h.y - 30) === 'Paine Street'), ...big.filter((h, i) => i % 45 === 0)]) {
        [G.x, G.y, G.hp] = [h.x + h.w * 0.3, h.y - 50, 100];
        let f = 0.8;
        Object.defineProperty(h, 'fa', { get: () => f, set() {}, configurable: true });
        const look = async v => {
          f = v;
          faders.add(h);
          await rest(60);
          now = h;
          low = faint = 0;
          await rest(120);
          now = null;
          return [low, faint];
        };
        const shut = await look(0.8), half = await look(0.3), open = await look(0.13);
        if (shut[0] + shut[1]) out.push(`${h.st} at ${h.x}, ${h.y}: furniture over a solid roof`);
        if (half[0]) out.push(`${h.st} at ${h.x}, ${h.y}: furniture not faded with the roof`);
        if (!open[0]) out.push(`${h.st} at ${h.x}, ${h.y}: nothing inside once the roof is gone`);
        delete h.fa;
      }
      drawLow = d0;
      return out;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'guards and chests stand clear of walls and furniture': async page => {
    const bad = await page.evaluate(() => {
      const inside = (x, y) => solids.some(s => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h),
        out = [];
      for (const e of ents) if (e.guard && e.home && inside(e.home.x, e.home.y)) out.push(`guard at ${e.home.x}, ${e.home.y}`);
      for (const c of chests) if (!c.room && inside(c.x, c.y)) out.push(`chest ${c.id}`);
      return out;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'suited bodies and purple stashes sometimes hold a fitting kit': async page => {
    const r = await page.evaluate(() => {
      const share = (n, roll) => {
          let k = 0;
          for (let i = 0; i < n; i++) if (roll(i).some(q => q.k === 'xk' || q.k === 'wk')) k++;
          return k / n;
        },
        body = n => {
          const e = mkMan('meri', G.x + 300, G.y);
          wearFrame(e, n);
          die(e);
          const c = corpses.pop();
          return c.inv;
        };
      let wrong = 0;
      const five = share(1500, () => body(5)),
        six = share(1500, () => {
          const v = body(6);
          if (v.some(q => q.k === 'xk')) wrong++;
          return v;
        });
      return { five, six, wrong, purple: share(3000, () => stashLoot(4)), blue: share(300, () => stashLoot(3)) };
    });
    for (const k of ['five', 'six', 'purple']) if (r[k] < 0.03 || r[k] > 0.075) throw new Error(`${k}: ${r[k]}`);
    if (r.blue || r.wrong) throw new Error(JSON.stringify(r));
  },

  'the Guide names the key that walks, whatever it is set to': async page => {
    const r = await page.evaluate(() => {
      const say = () => PAGE.help().match(/The Loom\.<\/b>([^<]*)/)[1],
        was = KB.walk,
        a = say();
      KB.walk = ['KeyN', ''];
      const b = say();
      KB.walk = was;
      return [a, b];
    });
    if (!/hold Z\./.test(r[0]) || !/hold N\./.test(r[1])) throw new Error(r.join(' | '));
  },

  'the ground keeps still under what stands on it as you walk, at every zoom': async page => {
    const bad = await page.evaluate(() => {
      const P = CanvasRenderingContext2D.prototype,
        d0 = P.drawImage,
        [x0, y0, by] = [G.x, G.y, zoomBy],
        out = [];
      let at = null;
      P.drawImage = function (c, ...a) {
        if (c === GS && this.canvas === cv) at = a;
        return d0.call(this, c, ...a);
      };
      running = false;
      shake = 0;
      try {
        for (const k of [ZMIN, 1, 1.3, ZMAX]) {
          zoomBy = k;
          zoom = zoomFor();
          let moved = 0;
          for (let i = 0; i < 60; i++) {
            G.x = camx = x0 + i * 1.7;
            G.y = camy = y0 + i * 0.6;
            draw();
            // the middle of the sheet was painted for one place on the land: that place must sit where the camera puts it
            const dx = at[0] + GSK.ox - M0[1],
              dy = at[1] + GSK.oy - M0[2];
            if (dx || dy || at[0] % 1 || at[1] % 1) moved++;
          }
          if (moved) out.push(`zoom ${k}: the ground slipped in ${moved} of 60 pictures`);
        }
      } finally {
        P.drawImage = d0;
        [G.x, G.y, zoomBy] = [x0, y0, by];
        zoom = zoomFor();
        running = true;
      }
      return out;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'taking a thing apart still breaks it into pieces': async page => {
    const r = await page.evaluate(() => [shatter.length, String(shatter).includes('wait'), typeof breakNeedle]);
    if (r[0] < 2 || !r[1] || r[2] !== 'function') throw new Error(JSON.stringify(r));
  },

  'a hit seldom opens a bleed on a part that is sound or at 90%, and as often as ever below that': async page => {
    const r = await page.evaluate(() => {
      const N = 1500,
        kept = JSON.stringify(G.limb),
        out = [];
      running = false; // the street holds still while the hits are counted
      for (const k in LIMB) {
        const m = LIMB[k][1],
          share = (w, hp) => {
            let n = 0;
            for (let i = 0; i < N; i++) {
              for (const q in LIMB) Object.assign(G.limb[q], { w: 0, hp: LIMB[q][1] });
              Object.assign(G.limb[k], { w: m * w, hp: m * hp });
              G.bleed = G.dead = 0;
              // through armor, and hard enough to count but not to kill
              hurtMe(9, k, 1, 'a test');
              if (G.bleed > 0) n++;
            }
            return n / N;
          };
        out.push([k, 'seldom', share(1, 1)], [k, 'seldom', share(0.3, 1)], [k, 'seldom', share(0, 1)], [k, 'seldom', share(0, 0.9)]);
        out.push([k, 'often', share(0, 0.89)], [k, 'often', share(0, 0.5)]);
      }
      G.limb = JSON.parse(kept);
      G.bleed = 0;
      running = true;
      return out;
    });
    for (const [k, want, got] of r)
      if (want === 'seldom' ? got < 0.06 || got > 0.14 : got < 0.44 || got > 0.56) throw new Error(`${k} ${want} ${got}`);
  },

  'nobody who works at a base can be pushed off their spot, and nobody is shut in by them': page =>
    page.evaluate(() => {
      const keep = [],
        dt = 1 / 60,
        staffOf = f => ents.filter(e => staff(e) && atOf(e) === f),
        push = (e, a, run) => {
          // straight at them from one side, the way the game moves the player and then makes room
          for (let i = 0; i < 90; i++) {
            G.x += Math.cos(a) * run * dt;
            G.y += Math.sin(a) * run * dt;
            moving = run;
            collide(G, 11);
            roomTick(dt);
          }
        };
      G.silt = 0;
      let n = 0, held = 0, shut = 0;
      for (const f of FK)
        for (const e of staffOf(f)) {
          const x = e.x, y = e.y;
          n++;
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4, from = { x: x - Math.cos(a) * 34, y: y - Math.sin(a) * 34 };
            if (!openAt(from.x, from.y, 11)) continue;
            [G.x, G.y] = [from.x, from.y];
            G.kvx = G.kvy = e.pass = e.lean = 0;
            push(e, a, 260);
            held++;
            if (hyp(e.x - x, e.y - y) > 0.01) keep.push(`${f} ${e.role} moved ${hyp(e.x - x, e.y - y).toFixed(1)}`);
          }
          shove(e, 30, 0);
          hitv = [900, 0];
          bleedFx(e, 40);
          hitv = null;
          roomTick(dt);
          if (hyp(e.x - x, e.y - y) > 0.01) keep.push(`${f} ${e.role} knocked back`);
          // from every open spot around them there is a way out
          for (let k = 0; k < 16; k++)
            for (const d of [19, 30]) {
              const a = (k * Math.PI) / 8;
              if (!openAt(x + Math.cos(a) * d, y + Math.sin(a) * d, 11)) continue;
              [G.x, G.y] = [x + Math.cos(a) * d, y + Math.sin(a) * d];
              G.kvx = G.kvy = e.pass = e.lean = 0;
              roomTick(dt);
              if (!shutIn()) continue;
              shut++;
              // lean on them, then walk off in any one direction
              const at = [G.x, G.y], u = Math.atan2(y - G.y, x - G.x);
              let out = false;
              for (let q = 0; q < 8 && !out; q++) {
                [G.x, G.y] = at;
                e.pass = e.lean = 0;
                push(e, u, 150);
                push(e, u + (q * Math.PI) / 4, 150);
                out = !e.pass && !shutIn();
              }
              if (!out) keep.push(`${f} ${e.role} shuts the player in at ${k}/${d}`);
            }
        }
      if (n < FK.length * 5 || held < n || !shut) keep.push(`only ${n} people, ${held} pushes, ${shut} tight spots`);
      // a leader who has turned on the player gets up and fights, and gives way like anyone
      const l = ents.find(e => e.role === 'leader');
      l.fix = 0;
      if (staff(l)) keep.push('a fighting leader is still rooted');
      if (keep.length) throw new Error(keep.slice(0, 5).join('; ') + ` (${keep.length})`);
    }),

  'a swing blurs along the way the weapon came, and not when it is still': page =>
    page.evaluate(() => {
      running = false;
      ents = [];
      const L = [1, 1, 1],
        long = Object.keys(GUNS).find(k => GUNS[k].kg > 3),
        short = Object.keys(GUNS).find(k => GUNS[k].kg < 1.2),
        stroke = X.stroke;
      let n = 0;
      const lines = t => {
        mel.t = t * mel.T;
        n = 0;
        const blur = swingBlur(G.x, G.y, L);
        blur(0);
        blur(1);
        return n;
      };
      try {
        X.stroke = () => n++;
        for (const [kind, gk] of [['knife'], ['fist'], ['bash', long], ['bash', short]])
          for (const v of gk ? [0, 1] : [0]) {
            mel = { a0: G.ang, a: G.ang, kind, t: 0, T: kind === 'knife' ? 0.3 : 0.5, hit: 1, reach: 58, v, gk };
            const say = `${kind} ${gk || ''} ${v}: `;
            if (lines(0)) throw new Error(say + 'blurred before it moved');
            if (lines(0.45) < 40) throw new Error(say + 'no blur mid swing, ' + n);
            if (lines(1)) throw new Error(say + 'blur left over at the end');
          }
      } finally {
        X.stroke = stroke;
        mel = null;
      }
    }),

  'a name shows only close by or in a fight, and fades both ways': async page => {
    const r = await page.evaluate(async () => {
      const wait = s => new Promise(done => setTimeout(done, s * 1000)),
        drawn = { a: 0, seen: [] },
        l0 = labels,
        e = mkMan(G.f, G.x, G.y, { rk: 2 }),
        other = mkMan(G.f, G.x, G.y, {}),
        out = {};
      think = () => {};
      hurtMe = () => {};
      populate = () => {};
      // an open line to stand on
      let a = 0;
      while (a < 6.3 && !los(G.x, G.y, G.x + Math.cos(a) * 320, G.y + Math.sin(a) * 320)) a += 0.05;
      if (a > 6.3) throw new Error('nowhere open to test');
      const at = d => { [e.x, e.y] = [G.x + Math.cos(a) * d, G.y + Math.sin(a) * d]; };
      labels = (...v) => {
        const mine = LBL.filter(q => q[0] === RANKS[2] && Math.hypot(q[1] - e.x, q[2] - e.y) < 2);
        drawn.a = mine[0]?.[5] ?? 0;
        drawn.seen.push(drawn.a);
        l0(...v);
      };
      const fades = () => { const n = drawn.seen.filter(v => v > 0.02 && v < 0.98).length; drawn.seen = []; return n > 0; };
      ents = [e];
      at(300);
      await wait(1);
      out.far = drawn.a;
      drawn.seen = [];
      at(100);
      await wait(1);
      out.near = drawn.a;
      out.fadesIn = fades();
      at(300);
      await wait(1.2);
      out.left = drawn.a;
      out.fadesOut = fades();
      const g = newGun('tender', 90, 90);
      fire(e, e.g, a + 3.14159, Object.assign(e, { tgt: other }));
      await wait(0.6);
      out.shootsOther = drawn.a;
      e.tgt = P0;
      fire(e, e.g, a + 3.14159, e);
      await wait(0.6);
      out.shootsMe = drawn.a;
      e.tgt = null;
      tick += TAGHOT;
      await wait(1);
      out.over = drawn.a;
      fire(G, g, a + 1.5, P0);
      await wait(0.6);
      out.iMissWide = drawn.a;
      fire(G, g, a, P0);
      bullets.length = 0;
      await wait(0.6);
      out.iShoot = drawn.a;
      drawn.seen = [];
      e.hp = 1;
      hurt(e, 9e4, P0);
      ents = [];
      await wait(1.2);
      out.dead = drawn.a;
      out.deadFades = fades();
      return out;
    });
    const want = { far: 0, near: 1, fadesIn: true, left: 0, fadesOut: true, shootsOther: 0, shootsMe: 1, over: 0, iMissWide: 0, iShoot: 1, dead: 0, deadFades: true };
    for (const k in want) if (r[k] !== want[k]) throw new Error(k + ': ' + JSON.stringify(r));
  },

  'every kind of ground repeats without a seam, and blocks are painted with it edge to edge': page =>
    page.evaluate(() => {
      const bad = [],
        px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (const f of EARTHS) {
        const c = f(), n = c.width, D = px(c), name = Object.keys(EARTH).find(k => EARTH[k] === c);
        if (f() !== c) bad.push(name + ' is made more than once');
        // how much one column, or row, differs from the one after it
        const step = (a, b, v) => {
          let t = 0;
          for (let i = 0; i < n; i++) {
            const o = (v ? i * n + a : a * n + i) * 4, q = (v ? i * n + b : b * n + i) * 4;
            t += Math.abs(D[o] - D[q]) + Math.abs(D[o + 1] - D[q + 1]) + Math.abs(D[o + 2] - D[q + 2]);
          }
          return t / n;
        };
        for (const v of [0, 1]) {
          let most = 0;
          for (let i = 0; i < n - 1; i++) most = Math.max(most, step(i, i + 1, v));
          if (step(n - 1, 0, v) > most * 1.05) bad.push(`a seam in ${name}`);
        }
      }
      const kinds = new Map(blocks.map(b => [b.k + (b.silt ? ' silt' : ''), b]));
      for (const [k, b] of [...kinds].slice(0, 24)) {
        const D = px(chunk(b));
        for (let i = 3; i < D.length; i += 4)
          if (D[i] < 255) {
            bad.push('a hole in the ground: ' + k);
            break;
          }
      }
      if (bad.length) throw new Error(bad.slice(0, 5).join('; '));
    }),

  'every gun can be loaded full, empty or not, and a jam cleared': page =>
    page.evaluate(() => {
      const bad = [];
      G.in = null;
      for (const k in GUNS)
        for (const [mag, jam] of [[0, 0], [1, 0], [1, 1]]) {
          const g = newGun(k, 90, 90), a = 'a' + GUNS[k].cal + g.am;
          G.guns = [g, null];
          G.cur = 0;
          G.inv = G.inv.filter(i => i.k !== a);
          give(a, 400);
          g.mag = mag;
          if (!jam && mag >= magOf(g)) continue;
          jammed = !!jam;
          inp.fire = reload = 0;
          startReload();
          const had = count(a), steps = [], hear = d => d.name === 'weapon:reload_step' && steps.push(d.step);
          eventBus.on('audio:event', hear);
          let t = 0;
          while (reload > 0 && t < 12) {
            // the whole picture at every step, so a hand that has nowhere to go shows up
            if (Math.round(t * 60) % 12 === 0) {
              const c = document.createElement('canvas').getContext('2d'), x = X;
              X = c;
              try {
                person(G.x, G.y, { me: 1, ang: 1, step: 0, mv: 0, f: G.f, gun: k, aim: 0, L: [1, 1, 1], wound: 0, seed: 3, reload: RL });
              } finally {
                X = x;
              }
            }
            reload -= 1 / 60;
            t += 1 / 60;
            rlTick();
            if (reload <= 0) endReload();
          }
          eventBus.off('audio:event', hear);
          const want = jam ? mag : magOf(g);
          if (g.mag !== want || jammed || had - count(a) !== want - mag) bad.push(`${k} ${mag} ${jam}: ${g.mag} of ${want}`);
          // a slide, pump or handle is worked only when there was nothing left to fire
          const racks = steps.includes('rack_home');
          if (!jam && rlKind(k) === 'mag' && racks !== !mag) bad.push(`${k} ${mag}: ${steps}`);
        }
      if (bad.length) throw new Error(bad.join('; '));
    }),

  'a shotgun takes one shell at a time, and firing stops it': async page => {
    const r = await page.evaluate(() => {
      running = false;
      G.in = null;
      const g = newGun('sexton', 100, 100), a = 'a12' + g.am, seen = [];
      G.guns = [g, null];
      G.cur = 0;
      give(a, 20);
      g.mag = 0;
      cool = inp.fire = reload = 0;
      jammed = false;
      const step = n => {
        for (let i = 0; i < n; i++) {
          cool -= 1 / 60;
          if (reload > 0) {
            reload -= 1 / 60;
            rlTick();
            if (reload <= 0 && RL) endReload();
          }
          if (inp.fire) tryFire();
          if (seen.at(-1) !== g.mag) seen.push(g.mag);
        }
      };
      // the trigger that found it empty is still down: it must not cut the reload short
      inp.fire = 1;
      step(50);
      const held = [g.mag, reload > 0];
      inp.fire = 0;
      step(20);
      const before = count(a) + g.mag, mag = g.mag, shots = bullets.length;
      inp.fire = 1;
      step(1);
      inp.fire = 0;
      step(40);
      const cut = [mag, g.mag, reload > 0, bullets.length > shots, count(a) + g.mag - before];
      startReload();
      step(300);
      const full = g.mag;
      g.mag = 1;
      startReload();
      step(45);
      melee();
      const left = g.mag;
      step(60);
      return { seen, held, cut, full, max: magOf(g), left, after: g.mag };
    });
    const [mag, now, busy, fired, lost] = r.cut;
    if (
      !r.held[1] ||
      r.held[0] < 1 ||
      now !== mag - 1 ||
      busy ||
      !fired ||
      lost !== -1 ||
      r.full !== r.max ||
      r.left < 2 ||
      r.after !== r.left ||
      r.seen.some((v, i) => i && v - r.seen[i - 1] > 1)
    )
      throw new Error(JSON.stringify(r));
  },

  'about three fire pits in ten have wood, the same ones every time, and base fires are left alone': async page => {
    const r = await page.evaluate(() => {
      const out = PYRES.filter(p => !p.camp), cs = G.cs, was = G.pits;
      G.pits = {};
      let n = 0;
      for (let i = 1; i <= 60; i++) { G.cs = i * 7919; n += out.filter(p => !pitNeeds(p)).length; }
      G.cs = cs;
      const a = out.map(pitWood).join(), b = out.map(pitWood).join();
      G.pits = was;
      return { share: n / 60 / out.length, same: a === b, base: PYRES.every(p => !p.camp || (!pitNeeds(p) && G.fires[p.id] > 0)) };
    });
    if (Math.abs(r.share - 0.3) > 0.03 || !r.same || !r.base) throw new Error(JSON.stringify(r));
  },

  'an empty fire pit takes five wood, keeps what went in, then lights, and burns it up': async page => {
    const r = await page.evaluate(() => {
      hurtMe = () => {};
      const out = [], ok = (v, why) => v || out.push(why),
        go = s => { for (let i = 0; i < s * 30; i++) { ents = []; update(1 / 30); } },
        heard = [], ear = d => heard.push(d.name),
        p = PYRES.find(p => !p.camp && p.x > 0 && openAt(p.x + 35, p.y, 14));
      eventBus.on('audio:event', ear);
      take('wood', count('wood')); take('matches', count('matches'));
      give('matches');
      G.fires = {}; G.pits = { [p.id]: { n: 0, d: G.day } };
      [G.x, G.y] = [p.x + 35, p.y];
      give('wood', 4);
      layFire(p);
      ok(!using && count('wood') === 4, 'four wood was enough');
      give('wood', 3);
      layFire(p);
      ok(using?.pit === p && Math.abs(using.T - 3.6) < 1e-6, 'it is not twice a match');
      go(1.6);
      ok(pitWood(p) === 2 && count('wood') === 5, `after 1.6 s: ${pitWood(p)} in, ${count('wood')} left`);
      stopUse();
      go(0.5);
      ok(pitWood(p) === 2 && pitNeeds(p) === 3, 'stopping lost the wood');
      const old = JSON.parse(JSON.stringify(G.pits));
      ok(old[p.id].n === 2, 'not in the save');
      layFire(p);
      go(3);
      ok(!using && pitNeeds(p) === 0 && count('wood') === 2, `not laid: ${pitWood(p)}, ${count('wood')}`);
      ok(heard.filter(n => n === 'world:fire_stick').length === 5 && heard.includes('world:fire_laid'), 'events: ' + heard);
      ok(pitLabel(p) === 'Light bonfire', pitLabel(p));
      lightPyre(p);
      go(2.2);
      ok(G.fires[p.id] > 0 && nearPyre() === p, 'it did not light');
      G.fires[p.id] = 0.01;
      go(0.2);
      ok(!(G.fires[p.id] > 0) && pitNeeds(p) === 5, 'the wood did not burn up');
      eventBus.off('audio:event', ear);
      return out;
    });
    if (r.length) throw new Error(r.join('; '));
  },

  'the disassembly tool: slot, charges, what it refuses, and what it leaves alone': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        has = i => G.inv.includes(i),
        put = i => (G.inv.push(i), i);
      G.inv = [];
      G.guns = [null, null];
      G.dtool = null;
      openPanel(null, 'pack');
      const a = put(newHat('cap', 40));
      ok(toolLeft() === -1, 'there is a tool from nowhere');
      ACT.strip(a.id);
      ok(has(a) && /disassembly tool/.test(msg), 'came apart by hand');
      give('dtool');
      ACT.strip(a.id);
      ok(has(a) && /slot first/.test(msg), 'worked from inside the pack');
      stats();
      const kg = S.kg;
      ACT.equip(G.inv.find(i => i.k === 'dtool').id);
      stats();
      ok(toolLeft() === 50 && !count('dtool') && Math.abs(S.kg - kg) < 1e-6, 'not in its slot, or it weighs nothing there');
      ACT.strip(a.id);
      ok(!has(a) && toolLeft() === 49 && count('scrap') && count('cloth'), 'a cap costs one charge');
      for (const i of [newGun('tender', 50, 50), newSuit('coat', 50), { k: 'tender', part: 'bolt', id: uid++, cond: 50 }]) ACT.strip(put(i).id);
      ok(toolLeft() === 46, 'gun, coat, part: three charges, not ' + (49 - toolLeft()));
      ACT.strip(put(newPack('satchel')).id);
      ok(toolLeft() === 46, 'a pack is cut up by hand');
      const d = put(newGun('ninth', 95, 95));
      ACT.strip(d.id);
      ok(has(d) && toolLeft() === 46, 'valuable, and it did not ask');
      ACT.strip(d.id);
      ok(!has(d) && toolLeft() === 45, 'said yes twice');
      // a pack of batteries fills it, from either end, and a full one takes none
      ITEMS.batt ??= { name: 'Pack of batteries', kg: 0.2, val: 60, t: 'gear', d: '' };
      give('batt', 2);
      const b = G.inv.find(i => i.k === 'batt');
      ok(combo(b, G.dtool)?.[0] === 'toolcharge', 'cannot be dropped on it');
      ACT.toolcharge(G.dtool.id);
      ok(toolLeft() === 50 && count('batt') === 1, 'did not fill');
      ACT.toolcharge(G.dtool.id);
      ok(count('batt') === 1, 'wasted a pack');
      // out of a body: cheap first, the valuable left, and nothing lost when the charge runs out
      const c = { x: G.x, y: G.y, inv: [newGun('ninth', 95, 95), newHat('hardhat', 50), newHat('cap', 50), newPack('satchel')], name: 'Bag', bag: 1 };
      corpses.push(c);
      openPanel({ t: 'loot', c });
      G.dtool.cond = 2;
      ACT.lootstrip();
      ok(toolLeft() === 0 && c.inv.length === 2 && c.inv[0].k === 'ninth' && c.inv[1].k === 'hardhat', 'left: ' + c.inv.map(i => i.k));
      LSTRIP = 1;
      ACT.loot1(1);
      ok(c.inv.length === 2 && /flat/.test(msg), 'worked on no charge');
      LSTRIP = 0;
      closePanel();
      // a save keeps it, and one from before it loads
      const s = JSON.parse(JSON.stringify(packState()));
      ok(load(s) && toolLeft() === 0, 'the save lost it');
      delete s.G.dtool;
      ok(load(s) && toolLeft() === -1, 'an old save');
      // one on every counter, old stock too, and only one
      for (const f of FK) ok(stockOf(f).filter(i => i.k === 'dtool').length === 1 && stockOf(f).filter(i => i.k === 'dtool').length === 1, f + ' has none');
      ok(poolOf('dtool').p === 13, 'not in the points menu');
    }),

  'rounds need the tool; a kit in the pack gives more and spends its own charge instead': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        K = 'a9s',
        set = (n, kit, tool) => {
          G.inv = [];
          G.dtool = null;
          if (tool !== undefined) {
            give('dtool');
            G.dtool = G.inv.pop();
            G.dtool.cond = tool * 2;
          }
          give(K, n);
          if (kit) {
            give('amk');
            G.inv.find(i => i.k === 'amk').cond = kit;
          }
        },
        uses = () => {
          let n = 0;
          while (smithKit() && n < 200) { ACT.strip(K); n++; }
          return n;
        };
      set(20, 100);
      ACT.strip(K);
      ok(count(K) === 20 && smithLeft(smithKit()) === 50 && !count('powder'), 'worked with no tool');
      set(20, 0, 0);
      ACT.strip(K);
      ok(count(K) === 20 && !count('powder'), 'worked on a flat tool and no kit');
      // with a kit: fifty charges, always something, and the tool is left alone, even a flat one
      for (const tool of [50, 0]) {
        set(2000, 100, tool);
        ok(brief(smithKit()) === '50 of 50 charges left', brief(smithKit()));
        ACT.strip(K);
        ok(brief(smithKit()) === '49 of 50 charges left' && count('powder') === 3 && count('scrap') === 1, msg);
        ok(uses() === 49 && count(K) === 1500 && count('powder') === 150 && toolLeft() === tool, 'a kit gave ' + count('powder'));
      }
      // an older kit keeps its share
      for (const [cond, want] of [[60, 30], [37, 19], [1, 1]]) {
        set(2000, cond, 50);
        const n = uses();
        ok(n === want, `a kit saved at ${cond} gave ${n}, not ${want}`);
      }
      // without one: the tool pays, and about half come to nothing
      let none = 0;
      for (let j = 0; j < 400; j++) {
        set(10, 0, 50);
        ACT.strip(K);
        ok(toolLeft() === 49 && !count(K) && !count('scrap') && [0, 1].includes(count('powder')), msg);
        none += !count('powder');
      }
      ok(none > 140 && none < 260, none + ' of 400 came to nothing');
      // never worth more than the rounds were
      for (const r of RECIPES.filter(r => ITEMS[r.out]?.t === 'ammo')) {
        const got = roundParts(r.out, 10, true), worth = Object.entries(got).reduce((a, [m, q]) => a + q * ITEMS[m].val, 0);
        ok(worth * 0.8 < ITEMS[r.out].val * 10, r.out + ' pays ' + worth);
        ok(got.scrap < r.need.scrap && got.powder <= r.need.powder, r.out + ' can be made and broken for ever');
      }
      // what the pack says
      set(20, 100, 50);
      openPanel(null, 'pack');
      ACT.sel(smithKit().id);
      render();
      ok(/50 of 50 charges left/.test($('#panel .sheet').textContent), 'the kit does not show its charges');
      ok(!$('#panel .kitj') && /Ammo disassembly kit/.test($('#panel').textContent), 'the kit still has buttons of its own');
      ACT.sel(K);
      render();
      ok(/kit: 50 left/.test($('#panel').textContent), 'the button does not say what it uses');
      closePanel();
    }),

  'a robot follows, fires in threes at enemies only, and breaks without being lost': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        run = s => { for (let i = 0; i < s * 30; i++) update(1 / 30); };
      const own = G.f, bad = FK.find(f => f !== own), pal = FK.find(f => f !== own && f !== bad);
      [G.x, G.y] = [node(8, 20).x, node(8, 20).y];
      G.snags = [];
      ents = [];
      G.rep[bad] = -90;
      G.rep[pal] = 20;
      G.cash = 6500;
      view = { t: 'robo', f: own };
      for (const k of ['mk3', 'mk2', 'mk1']) ACT.botbuy(k);
      view = null;
      ok(G.bots.length === 2 && G.cash === 1500, 'bought the wrong thing: ' + G.cash);
      ok(ents.filter(e => e.bot).length === 2 && !crew().length, 'they are not out, or count as hired hands');
      const b = botOf(G.bots[0]);
      // it keeps up with somebody running down the street
      for (let i = 0; i < 90; i++) { G.y += 7; update(1 / 30); }
      run(2);
      ok(hyp(b.x - G.x, b.y - G.y) < 110, 'left behind by ' + hyp(b.x - G.x, b.y - G.y));
      // one enemy, and a friend standing in the way
      ents = ents.filter(e => e.bot);
      const at = d => { for (let i = 0; i < 64; i++) { const a = i * 0.0982, x = G.x + Math.cos(a) * d, y = G.y + Math.sin(a) * d; if (openAt(x, y, 14) && los(G.x, G.y, x, y) && ents.every(e => los(e.x, e.y, x, y))) return [x, y, a]; } throw new Error('no room'); },
        [x, y, a] = at(200),
        foe_ = mkMan(bad, x, y, { fix: 0, hp: 4000, max: 4000, arm: 0 }),
        pal_ = mkMan(pal, G.x + Math.cos(a) * 110, G.y + Math.sin(a) * 110, { hp: 500, max: 500 }),
        rep0 = G.rep[pal],
        sound = pal_.hp;
      const t0 = think;
      think = (e, dt) => (e === foe_ || e === pal_ ? 0 : t0(e, dt)); // both stand still and take it
      ents.push(foe_, pal_);
      const shots = [], f = d => d.name === 'robot:fire' && d.robot_type === 'mk3' && shots.push(tick);
      eventBus.on('audio:event', f);
      run(5);
      eventBus.off('audio:event', f);
      think = t0;
      ok(foe_.hp < 4000, 'never hit the enemy');
      ok(pal_.hp === sound && G.rep[pal] === rep0, 'hurt a friend: ' + [sound, pal_.hp, rep0, G.rep[pal]]);
      ok(shots.length >= 6, 'only fired ' + shots.length);
      const gaps = shots.slice(1).map((t, i) => t - shots[i]), long = gaps.map((g, i) => (g > 0.5 ? i + 1 : 0)).filter(Boolean);
      ok(long.every(n => n % 3 === 0), 'not in threes: ' + gaps.map(g => g.toFixed(2)));
      // the weather does nothing, and neither do you. An enemy does
      hurt(b, 50);
      hurt(b, 50, P0);
      ok(b.hp === 240, 'hurt by the wrong things');
      hurt(b, 100, foe_);
      ok(b.hp < 240 && G.bots[0].hp === b.hp, 'not hurt');
      hurt(b, 9999, foe_);
      ents = ents.filter(e => e.bot);
      run(1);
      ok(!botOf(G.bots[0]) && G.bots.length === 2 && G.bots[0].hp === 0, 'a broken one is gone for good');
      // it comes back from a save broken, and is mended for a price
      const o = JSON.parse(JSON.stringify(packState()));
      ok(load(o), 'did not load');
      running = true;
      run(0.5);
      ok(G.bots[0].hp === 0 && ents.filter(e => e.bot).length === 1, 'the save changed it');
      view = { t: 'robo', f: own };
      const c = G.cash;
      ACT.botfix(0);
      view = null;
      ok(c - G.cash === 900 && G.bots[0].hp === 240 && botOf(G.bots[0]), 'repair: ' + (c - G.cash));
    }),

  'a robot waits where it is told, and finds you after a portal or a flight of stairs': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        run = s => { for (let i = 0; i < s * 30; i++) update(1 / 30); };
      G.snags = [];
      const m = baseOf(G.f);
      [G.x, G.y] = [m.x + 150, m.y + 160];
      G.bots = [{ k: 'mk1', hp: 90, order: 'near' }];
      run(1);
      botOrder(G.bots[0], 'wait');
      const e = botOf(G.bots[0]), [x, y] = [e.x, e.y];
      const p = baseOf(FK.find(f => f !== G.f));
      [G.x, G.y] = [p.x + 150, p.y + 160];
      run(2);
      ok(botOf(G.bots[0]) === e && hyp(e.x - x, e.y - y) < 20, 'did not wait');
      botOrder(G.bots[0], 'near');
      run(2);
      ok(hyp(e.x - G.x, e.y - G.y) < 120, 'did not come through');
      const r = ROOMS.find(r => r.fl === 2 && r.b?.f === G.f) || ROOMS.find(r => r.fl);
      G.in = { r: r.id, gate: { x: G.x, y: G.y } };
      [G.x, G.y] = [r.x + r.w / 2, r.y + r.h / 2];
      run(3);
      ok(e.room === r.id && hyp(e.x - G.x, e.y - G.y) < 140, 'did not come upstairs');
    }),

  'every base has a tech vendor you can walk up to, and the shop opens': async page => {
    await page.evaluate(() => {
      for (const f of FK) {
        const e = tradeAt(f, 'robo'), m = baseOf(f);
        if (!e) throw new Error('nobody at ' + f);
        if (!sheltered(e.x, e.y) || !openAt(e.x, e.y, 11) || !openAt(e.x + 30, e.y + 10, 11)) throw new Error('boxed in at ' + f);
        if (openAt(m.x + 52, m.y + 128, 5)) throw new Error('no bench at ' + f);
      }
      G.bots = [{ k: 'mk2', hp: 0, order: 'near' }];
      openPanel({ t: 'robo', f: G.f });
      if (!/Repair, \$600/.test($('#pb').textContent) || !/Buy, \$3,000/.test($('#pb').textContent)) throw new Error($('#pb').textContent.slice(0, 300));
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => { openPanel({ t: 'bot', b: G.bots[0] }); closePanel(); });
  },

  'a robot can be named at the tech vendor, by keyboard or controller, and a save keeps the name': async page => {
    const shop = () => page.evaluate(() => $('#pb').textContent);
    await page.evaluate(() => {
      G.bots = [{ k: 'mk1', hp: 90, order: 'near' }];
      botSync();
      openPanel({ t: 'robo', f: G.f });
    });
    await page.click('[data-a=botnm]');
    await page.keyboard.type("Rusty O'Malley <b>and friends");
    await page.keyboard.press('Enter');
    let t = await shop();
    if (!t.includes('Rusty O\u2019Malley b') || !t.includes('QS Mark I') || !t.includes('Rename')) throw new Error('not named: ' + t.slice(0, 300));
    await page.click('[data-a=botnm]');
    await page.keyboard.type('No');
    await page.keyboard.press('Escape');
    t = await shop();
    if (!t.includes('Rusty') || !t.includes('Robots for sale')) throw new Error('Escape did not go back: ' + t.slice(0, 200));
    await page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      ok(ents.find(e => e.bot).nm.startsWith('Rusty'), 'the one in the street kept its old name');
      // the letters a controller picks from
      document.documentElement.classList.add('padon');
      const press = (a, v) => [...document.querySelectorAll(`#pb [data-a=${a}]`)].find(b => v === undefined || b.dataset.v === v).click();
      press('botnm');
      for (let i = 0; i < 18; i++) press('botkey', 'del');
      for (const c of 'K-9 BOXX') press('botkey', c);
      press('botkey', 'del');
      ok(document.querySelector('.rbk').offsetHeight > 0, 'no letters to pick from');
      press('botnmok');
      document.documentElement.classList.remove('padon');
      ok(G.bots[0].nm === 'K-9 Box', 'picked out ' + G.bots[0].nm);
      const save = JSON.parse(JSON.stringify(packState()));
      ok(load(save) && G.bots[0].nm === 'K-9 Box', 'the save lost it');
      G.bots[0].nm = '<img src=x>';
      openPanel({ t: 'robo', f: G.f });
      ok(!$('#pb').querySelector('img[src=x]'), 'a name got into the page as code');
      ACT.botnm(0);
      ACT.botkey('del');
      view.nm = '  ';
      ACT.botnmok();
      ok(botName(G.bots[0]) === 'QS Mark I', 'an empty name should give the model back');
      closePanel();
    });
  },

  async 'drift breaks into crystals, crystals charge the relay, and the relay casts while you shoot'(page) {
    const bad = await page.evaluate(() => {
      const wrong = [],
        ok = (v, why) => {
          if (!v) wrong.push(why);
        },
        F = 1 / 60,
        step = (n = 1) => {
          while (n--) {
            ents = ents.filter(e => e.probe);
            G.snags = [];
            running = true;
            update(F);
          }
        };
      frame = () => {};
      populate = () => {};
      onDeath = () => {};
      delete G.cry;
      delete G.magic;
      delete G.relay;
      delete G.mpad; // a save from before any of this
      startWorld();
      ok(crystals() === 0 && G.relay === null, 'an older save does not load clean');
      Object.assign(G, { x: 890, y: 10370, day: 1, in: null });
      G.inv = G.inv.filter(i => !i.drift && i.k !== 'tin' && i.k !== 'fork');
      // breaking drift: needs the tool, asks first, gives the tin back
      const d = Object.assign(newDrift('cork'), { tin: 1 });
      G.inv.push(d);
      ACT.melt(d.id);
      ACT.melt(d.id);
      ok(G.inv.includes(d), 'broke drift without a breaker');
      give('fork');
      ACT.melt(d.id);
      ok(G.inv.includes(d) && d.tin && !crystals(), 'did not ask first');
      ACT.melt(d.id);
      ok(
        !G.inv.includes(d) && crystals() === 6 && count('tin') === 1,
        `broke into ${crystals()} crystals, ${count('tin')} tins`
      );
      // no relay, no magic
      castMagic();
      ok(!MCAST, 'cast without a relay');
      give('relay');
      ACT.equip('relay');
      ok(G.relay && !count('relay') && G.magic === 50, 'the relay did not go on');
      ACT.feed();
      ok(G.magic === 100 && crystals() === 1, `charged to ${G.magic}, ${crystals()} left`);
      // it charges, and the gun goes on firing
      G.guns[0].mag = 6;
      jammed = false;
      reload = cool = 0;
      HOLS = false;
      const P = PK.map(p => (G.guns[0].parts[p] = 100)),
        e = Object.assign(mkBeast('mule', G.x + 120, G.y), { probe: 1, hp: 9e3, max: 9e3, arm: 0 }),
        hurts = [],
        h0 = hurt,
        t0 = think;
      hurt = (o, n, by, ap) => {
        if (o === e && ap === PULSE.ap && n === PULSE.dmg) hurts.push(n);
        h0(o, n, by, ap);
      };
      think = o => {
        o.x = G.x + 120;
        o.y = G.y;
      };
      ents = [e];
      G.ang = 0;
      inp.mouse = 0;
      inp.ax = inp.ay = 0;
      castMagic();
      tryFire();
      ok(G.guns[0].mag === 5, 'could not shoot while it charged');
      let n = 0;
      while (!PULSES.length && n++ < 200) {
        G.ang = 0;
        step();
      }
      ok(Math.abs(n * F - PULSE.charge) < 0.06, `took ${(n * F).toFixed(2)} s to charge`);
      ok(G.magic === 90, `left ${G.magic} magic`);
      const q = PULSES[0],
        x0 = q.x;
      step(30);
      ok(Math.abs(q.x - x0 - PULSE.speed * 0.5) < 4, `went ${Math.round(q.x - x0)} in half a second`);
      for (let i = 0; i < 300 && PULSES.length; i++) step();
      ok(hurts.length === 1, `hit ${hurts.length} times`);
      ok(!PULSES.length, 'it never ended');
      // a wall stops it
      const s0 = stopsAt,
        wall = G.x + 60;
      stopsAt = x => (x > wall ? 'wall' : '');
      addPulse(G.x, G.y, 0);
      const w = PULSES[0];
      for (let i = 0; i < 200 && PULSES.length; i++) step();
      ok(w.x <= wall + 1, 'it went through a wall');
      stopsAt = s0;
      // empty: it drinks crystals. Empty with none: nothing
      G.magic = 0;
      G.cry = 2;
      castCd = 0;
      castMagic();
      step(100);
      ok(G.magic === 20 && crystals() === 0, `drank to ${G.magic}`);
      G.magic = 0;
      castCd = 0;
      castMagic();
      ok(!MCAST, 'cast on nothing');
      // D-pad: a tap is a quick item, a hold is magic
      const used = [],
        u0 = useQuick,
        now0 = performance.now.bind(performance);
      let t = 1e6;
      performance.now = () => t;
      useQuick = i => used.push(i);
      const press = ms => {
        const p = { axes: [0, 0, 0, 0] };
        padPlay(p, { left: 1 }, { left: 1 }, {});
        for (let i = 0; i < ms; i += 20) {
          t += 20;
          padPlay(p, {}, { left: 1 }, {});
        }
        padPlay(p, {}, {}, { left: 1 });
      };
      G.magic = 100;
      castCd = 0;
      press(100);
      ok(used.join() === '3' && !MCAST, `a tap used ${used}`);
      press(600);
      ok(used.length === 1 && MCAST?.k === 'pulse', 'a hold did not cast');
      performance.now = now0;
      useQuick = u0;
      // off again, and nothing is left running
      ACT.off(G.relay.id);
      step();
      ok(!G.relay && count('relay') === 1 && !MCAST, 'did not come off');
      hurt = h0;
      think = t0;
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'food, water and rest show as icons from 40 down, and close up when one goes': async page => {
    const see = () =>
        page.evaluate(() =>
          [...document.querySelectorAll('#needs .on')]
            .sort((a, b) => boxOf(a).left - boxOf(b).left)
            .map(e => [e.dataset.n, Math.round(boxOf(e).left - boxOf($('#needs')).left), getComputedStyle(e).color])
        ),
      set = async v => {
        await page.evaluate(q => { Object.assign(G, q); }, v);
        await page.waitForTimeout(900);
        return see();
      };
    let r = await set({ food: 41, water: 90, rest: 90 });
    if (r.length) throw new Error(`shown above 40: ${r}`);
    r = await set({ food: 40 });
    if (r.length !== 1 || r[0][1] !== 0) throw new Error(`at 40: ${r}`);
    if (!/^rgb\(255, 25[0-5], 25[0-5]\)/.test(r[0][2])) throw new Error(`not white at 40: ${r[0][2]}`);
    r = await set({ water: 20, rest: 0 });
    if (r.map(q => q[0]).join() !== 'food,water,rest') throw new Error(`order: ${r}`);
    if (r[2][2] !== 'rgb(255, 38, 26)') throw new Error(`not red at 0: ${r[2][2]}`);
    const second = r[1][1];
    r = await set({ food: 90 });
    if (r.map(q => q[0]).join() !== 'water,rest' || r[0][1] !== 0 || Math.abs(r[1][1] - second) > 1) throw new Error(`did not close up: ${r}`);
  },

  'hungry, thirsty and tired are written over the quick slots, clear of the stamina bar': async page => {
    for (const up of [0, 1]) {
      const bad = await page.evaluate(async up => {
        SET.stamup = up;
        Object.assign(G, { food: 30, water: 30, rest: 30 });
        await new Promise(r => setTimeout(r, 400));
        if ($('#needt').textContent) return 'shown too early';
        Object.assign(G, { food: 20, water: 20, rest: 15 });
        await new Promise(r => setTimeout(r, 400));
        const e = $('#needt span');
        if (e?.textContent !== 'Hungry, Thirsty, Tired') return `says ${e?.textContent}`;
        if ($('#hst').textContent.includes('Hungry')) return 'still under the bars';
        const b = boxOf(e), L = [...document.querySelectorAll('#quick button, #quick .dp')].map(boxOf),
          top = Math.min(...L.map(q => q.top)), q = boxOf($('#quick')), s = getComputedStyle($('#quick'), '::before');
        if (b.bottom > top) return `it covers the slots: ${b.bottom} over ${top}`;
        if (top - b.bottom > 40) return 'it floats too far up';
        if (Math.abs((b.left + b.right) / 2 - (q.left + q.right) / 2) > 3) return 'it is not centered on them';
        const bar = q.top + parseFloat(s.top) * (q.height / $('#quick').offsetHeight);
        if (up && b.bottom > bar) return `it covers the stamina bar: ${b.bottom} over ${bar}`;
      }, up);
      if (bad) throw new Error(`stamina ${up ? 'above' : 'below'}: ${bad}`);
    }
  },

  'the ring is pain and sanity, and stamina shrinks to the middle': async page => {
    const bad = await page.evaluate(async () => {
      const wrong = [], ok = (v, why) => { if (!v) wrong.push(why); },
        col = v => { G.ps = v; const d = document.createElement('div'); d.innerHTML = figure(1); document.body.append(d);
          const g = d.querySelector('.psr'), r = [getComputedStyle(g).getPropertyValue('--r').replace(/ /g, ''), g.classList.contains('crit')]; d.remove(); return r.join(); };
      onDeath = () => {};
      ok(col(100) === 'rgb(255,255,255),false', 'not white at full: ' + col(100));
      ok(col(50) === 'rgb(255,212,26),false', 'not yellow at half: ' + col(50));
      ok(col(25) === 'rgb(232,42,30),false', 'not red at a quarter: ' + col(25));
      ok(col(10).endsWith('true'), 'does not blink at 10');
      G.ps = 100;
      ok(!$('#worst') && !$('#b-ps') && !$('#h-st'), 'an old bar is still there');
      frame = () => {}; // hold still while it is measured
      const at = v => { G.stam = v * (100 + S.stam); hudT = 0; hud(); const s = getComputedStyle($('#quick'), '::after'); return parseFloat(s.width); };
      $('#quick').insertAdjacentHTML('beforebegin', '<style>#quick::after{transition:none!important}</style>');
      const full = at(1), half = at(0.5);
      ok(full > 150 && Math.abs(half / full - 0.5) < 0.02, `stamina ${half} of ${full}`);
      ok(at(0) >= 4 && at(0) < 8, 'no sliver left at nothing');
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'the Body page has a bar for everything, and opens at the points when there are any': async page => {
    const bad = await page.evaluate(() => {
      const wrong = [];
      G.pts = 0;
      openPanel(null, 'body');
      if ($('#pb').scrollTop) wrong.push('scrolled with nothing to spend');
      const L = [...document.querySelectorAll('#pb .conds>div')].map(e => e.querySelector('span').textContent);
      for (const k of ['Food', 'Water', 'Rest', 'Stamina', 'Silt', 'Weight', 'Bleeding']) if (!L.includes(k)) wrong.push('no ' + k);
      closePanel();
      G.pts = 1;
      $('#lvup').hidden = false;
      $('#lvup').click();
      const b = boxOf($('#pb [data-a=perk]')), v = boxOf($('#pb'));
      if (b.top < v.top || b.bottom > v.bottom) wrong.push('the first skill is out of view');
      if (!$('#pb').scrollTop) wrong.push('did not scroll');
      closePanel();
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  },

  'the tutorial shows the way in green: Getting around': followGreen(0),

  'the tutorial shows the way in green: Shooting': followGreen(1),

  'the tutorial shows the way in green: Cover': followGreen(2),

  'the tutorial shows the way in green: Staying alive': followGreen(3),

  'the tutorial shows the way in green: Creatures': followGreen(4),

  'the tutorial shows the way in green: Snags and drift': followGreen(5),

  'the tutorial shows the way in green: The Turn': followGreen(6),

  'the tutorial shows the way in green: Your pack': followGreen(7),

  'the tutorial shows the way in green: Jobs': followGreen(8),

  'the tutorial shows the way in green: Services': followGreen(9),

  'the tutorial shows the way in green: Out in the city': followGreen(10),

  'the tutorial shows the way in green: the way out': followGreen(11),

  'the face you are choosing is never under the list you choose it from': async page => {
    const was = page.viewportSize(), bad = [];
    await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()); // a full screen can't be resized
    // phone both ways, a phone with the interface made small, a tablet both ways, a laptop
    for (const [width, height, ui] of [[412, 839, 1], [839, 412, 1], [839, 412, 0.7], [820, 1180, 1], [1180, 820, 1], [1280, 720, 1]]) {
      await page.setViewportSize({ width, height });
      bad.push(...await page.evaluate(async ([ui, size]) => {
        const wrong = [], ui0 = SCR.ui, wait = t => new Promise(r => setTimeout(r, t));
        SCR.ui = ui;
        dispatchEvent(new Event('resize'));
        await wait(60);
        openMirr({ ...LOOK0, fem: 0 }, () => {});
        for (const key of Object.keys(PKS)) {
          $(`#mirr [data-key="${key}"]`).click();
          await wait(40);
          const a = $('#pkm .pkv canvas, #mirr .mpv canvas').getBoundingClientRect(), b = $('.pkb').getBoundingClientRect();
          if (a.right > b.left + 1 && b.right > a.left + 1 && a.bottom > b.top + 1 && b.bottom > a.top + 1) wrong.push(`${key} at ${size}: covered`);
          if (a.width < 100 || a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) wrong.push(`${key} at ${size}: off the screen`);
          if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) wrong.push(`${key} at ${size}: the list runs off`);
          pkClose();
        }
        $('#mirx').click();
        SCR.ui = ui0;
        return wrong;
      }, [ui, `${width}x${height}, interface ${ui}`]));
    }
    await page.setViewportSize(was);
    if (bad.length) throw new Error(bad.join('; '));
  },

  'a level point is punched into its skill once, and says so once': async page => {
    await page.evaluate(() => {
      window.said_ = [];
      eventBus.on('audio:event', d => d.name === 'progress:skill_up' && said_.push(d));
      G.pts = 2;
      G.perk.bart = PMAX - 2;
      openPanel(null, 'body');
    });
    for (let i = 0; i < 2; i++) await page.evaluate(() => $('[data-a=perk][data-v=bart]').click());
    const r = await page.evaluate(() => {
      const b = $('[data-a=perk][data-v=bart]'), row = b.closest('.skl');
      b.click();
      ACT.perk('scav'); // nothing left to spend
      return { said: said_.map(d => d.skill_id + d.level).join(), pts: G.pts, notches: row.querySelectorAll('.pn').length,
        fresh: row.querySelectorAll('.new').length, off: b.disabled, word: b.textContent, peak: Math.max(...punchMake(0).getChannelData(0)) };
    });
    if (r.said !== 'bart11,bart12' || r.pts || r.notches !== 12 || r.fresh !== 1 || !r.off || r.word !== 'Full') throw new Error(JSON.stringify(r));
    if (!(r.peak > 0.5 && r.peak <= 1)) throw new Error('the blow is silent or too loud: ' + r.peak);
  },

  'a Scute comes up in the pit and can be beaten there': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      DEVR = 1;
      labOpen();
      openPanel({ t: 'labfight', s: { k: 'mule' } });
      ACT.labgo(1);
      const e = ents[0];
      hits = [];
      let up = 0, hit = 0;
      for (let t = 0; t < 600 && !hit; t++) {
        running = true;
        if (t % 10 === 0) loud(G.x, G.y, SCUTE.gun, P0);
        update(1 / 30);
        up ||= e.st_ === 'up';
        hit ||= hits.length > 0;
      }
      ok(up, 'it stayed under the floor');
      ok(hit, 'it never touched you');
      for (let t = 0; t < 300 && e.sub; t++) { running = true; healAll(); update(1 / 30); }
      hurt(e, 9999, P0, 1);
      for (let t = 0; t < 30; t++) { running = true; update(1 / 30); }
      running = false;
      ok(labFight.won, 'the fight did not end');
    }),

  'a Scute comes to noise and not to silence, and goes off to mend when it is hurt': page =>
    page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); };
      running = false;
      let at = null;
      const n = nearNode(G.x, G.y);
      for (let c = -9; c < 10; c++)
        for (let r = -9; r < 10; r++) {
          if (!okN(n.c + c, n.r + r)) continue;
          const q = node(n.c + c, n.r + r),
            d = Math.min(...FK.map(f => hyp(campOf(f).x - q.x, campOf(f).y - q.y)));
          if (d > 900 && (!at || d < at[0])) at = [d, q.x, q.y];
        }
      let e;
      const fresh = dx => {
          [, G.x, G.y] = at;
          G.t = 720;
          healAll();
          e = mkBeast('mule', G.x + dx, G.y);
          ents = [e];
        },
        go = (s, each) => {
          const seen = new Set();
          for (let t = 0; t < s * 30; t++) {
            running = true;
            spawnT = G.nextTurn = 999;
            G.snags = [];
            ents = ents.filter(o => o === e);
            each?.();
            update(1 / 30);
            seen.add(e.st_);
          }
          running = false;
          return seen;
        };
      // you are standing still and it hears nothing
      fresh(330);
      ok([...go(6)].join() === 'under', 'it came to silence');
      // a shot goes through the street over it, and it cannot be hurt down there
      const hp = e.hp;
      hurt(e, 50, P0);
      ok(e.hp === hp && !isFoe(e), 'it was hit through the paving');
      // scrap somewhere else: it goes there and not to you
      fresh(330);
      scrapLands(G.x - 40, G.y + 210);
      ok(go(4.5).has('up'), 'scrap did not bring it up');
      ok(hyp(e.x - G.x, e.y - G.y) > 120, 'scrap brought it to you');
      // a gunshot brings it to the gun
      fresh(330);
      fire(G, newGun('tender', 80, 80), 2, P0);
      ok(go(3.5, healAll).has('up') && hyp(e.x - G.x, e.y - G.y) < 130, 'a gunshot did not bring it');
      // badly hurt, it hides out of sight and heals alone
      hurt(e, e.max * 0.7, P0, 1);
      if (e.st_ !== 'dive') ok(0, 'it did not run: ' + e.st_);
      go(5);
      ok(e.st_ === 'mend' && !los(e.x, e.y, G.x, G.y), 'it did not hide: ' + e.st_);
      const low = e.hp;
      go(6);
      ok(e.hp > low + e.max * 0.1, 'it did not heal');
      // not while you are standing over it
      [G.x, G.y] = [e.x + 200, e.y];
      e.calm_ = 0;
      const was = e.hp;
      go(1.5);
      ok(e.hp <= was || e.st_ !== 'mend', 'it healed with you beside it');
      // and it can be finished there
      e.fled = SCUTE.tries;
      hurt(e, 9999, P0, 1);
      ok(e.hp <= 0 && corpses.some(c => c.k === 'mule'), 'it could not be killed');
    }),

  'pictures lost by the drawing chip are painted again, the ground and what a Vacant leaves too': async page => {
    await page.waitForFunction(() => Object.keys(ECTOIM).length === 5);
    const was = await page.evaluate(() => {
      TROAD();
      ragOf(0);
      tuftOf(0);
      const was = EARTH.road;
      repaintAll();
      if (EARTH.road || TORN.length || TUFTS.length || Object.keys(ECTOIM).length) return 'kept an old picture';
      return TROAD() === was ? 'the same sheet came back' : '';
    });
    if (was) throw new Error(was);
    await page.waitForFunction(() => Object.keys(ECTOIM).length === 5);
  },

  'a Vacant bursts into ectoplasm, and one press takes its crystal': async page => {
    // its pictures are made in slices, so that nothing stutters when the first one dies
    await page.evaluate(() => { frame = () => {}; });
    await page.waitForFunction(() => Object.keys(ECTOIM).length === 5, null, { timeout: 20000 });
    await page.evaluate(() => {
      const ok = (v, why) => { if (!v) throw new Error(why); },
        heard = [],
        step = n => {
          while (n--) {
            ents = ents.filter(e => e.probe);
            G.snags = [];
            running = true;
            update(1 / 30);
          }
        };
      frame = () => {};
      populate = () => {};
      eventBus.on('audio:event', d => heard.push(d.name));
      Object.assign(G, { x: 890, y: 10370, day: 1, in: null, inv: [], relay: null, cry: 0 });
      corpses = [];
      const e = mkBeast('vacant', G.x + 30, G.y);
      Object.assign(e, { probe: 1, vis: 1, hid: 0, mode: 'charge', ph: 1, ph0: 1.5 });
      ents = [e];
      hurt(e, 9e4, P0);
      const c = corpses.at(-1);
      ok(c?.ecto && c.inv.some(i => i.k === 'vesper'), 'no sac');
      ok(heard.includes('creature:vacant_defeat'), 'it died in silence');
      step(20);
      // something dropped beside it does not fall into it
      give('scrap');
      ACT.drop('scrap');
      ok(!c.inv.some(i => i.k === 'scrap') && corpses.length === 2, 'the sac took what was dropped');
      corpses = [c];
      [G.x, G.y] = [c.x - 20, c.y];
      ok(interact()?.l === 'Take the sac', 'offered ' + interact()?.l);
      doUse();
      step(30);
      ok(count('vesper') === 1 && !c.inv.length && c.burst, 'no crystal');
      ok($('#panel').hidden, 'a window opened');
      ok(heard.includes('loot:sac_burst') && interact()?.c !== c, 'still on offer');
      ACT.vesper();
      ok(count('vesper') === 1, 'used with no relay');
      give('relay');
      ACT.equip('relay');
      G.magic = 5;
      castMagic();
      step(60);
      ok(G.magic === 5 + ECTO.magic && !count('vesper'), `the relay drank to ${G.magic}`);
      step(30 * ECTO.dry);
      ok(!corpses.includes(c), 'the puddle never dried');
      // somebody else's kill is still theirs until they leave it
      const q = mkBeast('vacant', G.x + 30, G.y), m = mkMan(G.f, G.x + 60, G.y);
      Object.assign(q, { probe: 1, vis: 1, hid: 0 });
      Object.assign(m, { probe: 1 });
      ents = [q, m];
      q.hp = 0;
      die(q, m);
      ok(interact()?.l === 'Claimed', 'a claimed sac was offered');
    });
  },

  'the mill hard hat is gray steel with yellow stripes, seen from every side': page =>
    page.evaluate(() => {
      const c = document.createElement('canvas');
      for (let q = 0; q < 8; q++) {
        bake(c, 240, 400, null, () => {
          const was = M0;
          M0 = [6, 120, 380];
          upright();
          person(0, 0, { f: 'pick', me: 1, ang: q * 0.785, step: 0, mv: 0, seed: 3, wound: 0, aim: 0, L: [1.5, 1.42, 1.32], hat: 'hardhat' });
          M0 = was;
        });
        const D = c.getContext('2d').getImageData(0, 0, 240, 400).data;
        let top = 0;
        while (!D[top * 4 + 3]) top++;
        let gray = 0,
          yellow = 0;
        for (let i = top * 4; i < (top + 240 * 60) * 4; i += 4) {
          if (D[i + 3] < 200) continue;
          if (D[i] > 90 && D[i + 2] < D[i] * 0.45) yellow++;
          else if (Math.abs(D[i] - D[i + 2]) < 30) gray++;
        }
        if (yellow < 150 || gray < 600) throw new Error(`turned ${q}: ${yellow} yellow, ${gray} gray`);
      }
    }),

  'settings start with Game, and every tab leads back to the main menu during a game': async page => {
    const bad = await page.evaluate(() => {
      const wrong = [],
        back = () => $('#gbox [data-gr="menu"]'),
        tabs = () => [...document.querySelectorAll('#gbox [data-gt]')];
      openGear();
      const names = tabs().map(b => b.textContent).join(', ');
      if (names !== 'Game, Display, Sound, Controls') wrong.push(names);
      for (const k of tabs().map(b => b.dataset.gt)) {
        $(`#gbox [data-gt="${k}"]`).click();
        const r = back()?.getBoundingClientRect();
        if (!r || !r.height || r.top < 0 || r.bottom > innerHeight) wrong.push(k + ': no button in sight');
        else if (!back().contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) wrong.push(k + ': covered');
        if (document.querySelectorAll('#gbox [data-gr="menu"]').length > 1) wrong.push(k + ': two buttons');
      }
      back().click();
      if (!$('#gearm').hidden || view?.t !== 'quit' || document.body.className === 'title') wrong.push('it did not ask first');
      ACT.title();
      if (document.body.className !== 'title') wrong.push('it did not reach the main menu');
      openGear();
      if (back()) wrong.push('the button shows on the main menu itself');
      closeGear();
      return wrong;
    });
    if (bad.length) throw new Error(bad.join('; '));
  }
};

async function start(browser, screen) {
  const context = await browser.newContext(screen), page = await context.newPage(), thrown = [];
  page.on('pageerror', e => thrown.push(e.stack || String(e)));
  if (screen.isMobile) {
    // turning a phone by resizing the browser window fails now and then, so the screen itself is changed
    const cdp = await context.newCDPSession(page);
    page.setViewportSize = async s => {
      await cdp.send('Emulation.setDeviceMetricsOverride', { ...s, deviceScaleFactor: 1, mobile: true });
      await page.waitForTimeout(80);
    };
  }
  await page.route('**/fonts.g*/**', route => route.abort());
  await page.goto(GAME);
  if (BUILD) {
    // nothing in the release is global, so the code goes in through the one hook the test copy has
    const evaluate = page.evaluate.bind(page);
    page.evaluate = (code, arg) => evaluate(([c, a]) => __inside(`(${c})`)(a), [String(code), arg]);
    const waitFor = page.waitForFunction.bind(page);
    page.waitForFunction = (code, arg, options) => waitFor(([c, a]) => __inside(`(${c})`)(a), [String(code), arg], options);
  }
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    endSplash();
    SET.tips = 0;
    SET.ask = 0;
    $('#start').click();
    $('#tipok')?.click();
  });
  await page.waitForTimeout(1800);
  return { context, page, thrown };
}

(async () => {
  const only = process.argv[2] || '', browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let failed = 0,
    n = 0;
  for (const [size, screen] of [['phone', PHONE], ['desktop', DESK]]) {
    for (const [name, test] of Object.entries(tests)) {
      if (!name.includes(only) || n++ % PARTS !== PART - 1) continue;
      if (BUILD && NEEDS_LAB.includes(name)) {
        console.log(`skip  ${size}  ${name} (the test room is not in the release)`);
        continue;
      }
      const { context, page, thrown } = await start(browser, screen);
      try {
        await test(page);
        const caught = await page.evaluate(() => [...OOPS.keys()]);
        if (thrown.length || caught.length) throw new Error([...thrown, ...caught].join('\n'));
        console.log(`ok    ${size}  ${name}`);
      } catch (e) {
        failed++;
        console.log(`FAIL  ${size}  ${name}\n      ${e.message.split('\n').slice(0, 6).join('\n      ')}`);
      }
      await context.close();
    }
  }
  await browser.close();
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
})();
