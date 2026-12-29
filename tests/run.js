// Plays the game in a headless browser and fails on anything that throws, on the page or behind a catch.
//   npm test              every test
//   npm test -- fight     only tests with "fight" in the name
const path = require('path');
const { chromium } = require('playwright');

const GAME = 'file://' + path.join(__dirname, '..', 'index.html');
const PHONE = { viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true };
const DESK = { viewport: { width: 1600, height: 900 } };

const tests = {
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
          for (let i = 0; i < 4; i++) postTick(1);
        },
        slay = e => { e.hp = 1; hurt(e, 9e4, P0); };
      ents = ents.filter(e => e.at);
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
      for (let i = 1; i <= TRADES.length; i++) {
        pass(HALFDAY);
        ok(TRADES.filter(r => tradeAt(p, r)).length === i, 'not one trade every half day');
      }
      ok(garrison(p).every(e => e.f === G.f), 'guarded by the wrong people');
    }),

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
  }
};

async function start(browser, screen) {
  const context = await browser.newContext(screen), page = await context.newPage(), thrown = [];
  page.on('pageerror', e => thrown.push(e.stack || String(e)));
  await page.route('**/fonts.g*/**', route => route.abort());
  await page.goto(GAME);
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    endSplash();
    SET.tips = 0;
    $('#start').click();
    $('#tipok')?.click();
  });
  await page.waitForTimeout(1800);
  return { context, page, thrown };
}

(async () => {
  const only = process.argv[2] || '', browser = await chromium.launch();
  let failed = 0;
  for (const [size, screen] of [['phone', PHONE], ['desktop', DESK]]) {
    for (const [name, test] of Object.entries(tests)) {
      if (!name.includes(only)) continue;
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
