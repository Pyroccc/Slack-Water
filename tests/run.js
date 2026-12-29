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
