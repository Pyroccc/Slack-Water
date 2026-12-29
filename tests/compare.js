// Did a refactor change anything you can see? Plays two copies of the game from the same seed and compares the pixels.
//   node tests/compare.js ../slack-water-before .
const path = require('path');
const { chromium } = require('playwright');

const SPOTS = [[190, 250], [600, 500], [-700, 900], [1500, -400], [-300, -900]]; // from the Arcade
const [before, after] = process.argv.slice(2);
if (!before || !after) {
  console.log('usage: node tests/compare.js <folder before> <folder after>');
  process.exit(2);
}

const seeded = () => {
  let seed = 11;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  window.__load = 1;
};

function play([dx, dy]) {
  let clock = 1e5, seed = 77;
  performance.now = () => (clock += 1);
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  chosen = 'pick';
  newGame('pick');
  running = true;
  frame = () => {};
  const base = baseOf('pick');
  G.x = camx = base.x + dx;
  G.y = camy = base.y + dy;
  G.t = 700;
  tick = 50;
  for (let i = 0; i < 40; i++) {
    update(1 / 60);
    draw();
  }
  return [...cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data];
}

async function picture(browser, folder, spot) {
  const page = await browser.newPage({ viewport: { width: 800, height: 480 } });
  await page.route('**/fonts.g*/**', route => route.abort());
  await page.addInitScript(seeded);
  await page.goto('file://' + path.resolve(folder, 'index.html'));
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    frame = () => {};
    endSplash();
    SET.tips = 0;
    SET.gfx = 2;
  });
  await page.waitForTimeout(400);
  const pixels = await page.evaluate(play, spot);
  await page.close();
  return pixels;
}

(async () => {
  const browser = await chromium.launch();
  let worst = 0;
  for (const spot of SPOTS) {
    const a = await picture(browser, before, spot), b = await picture(browser, after, spot);
    let changed = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 8) changed++;
    }
    worst = Math.max(worst, changed);
    console.log(`${spot.join(', ')}: ${changed} of ${a.length / 4} pixels changed`);
  }
  await browser.close();
  process.exit(worst ? 1 : 0);
})();
