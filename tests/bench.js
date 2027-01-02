// How long does the game think about each picture, in its heaviest places? The target is 120 a second: 8.3 ms for everything.
//   node tests/bench.js                     every scene, 1080p, High
//   node tests/bench.js fight,walk          some scenes
//   GAME=../before node tests/bench.js      another copy of the game, for before and after
//   PROF=1 node tests/bench.js fight        the functions that cost the most, too
//   CPU=4 node tests/bench.js               a processor four times slower
//   LEVEL=3 (Medium), 1 (Low); SIZE=3840x2160
// It times the game's own work (step and drawing orders). The graphics chip's share is not in it: a machine without one cannot say.
const path = require('path');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(process.env.GAME || path.join(__dirname, '..'), process.env.PAGE || 'index.html');
const [w, h] = (process.env.SIZE || '1920x1080').split('x').map(Number);
const LEVEL = +(process.env.LEVEL || 2),
  CPU = +(process.env.CPU || 1),
  N = +(process.env.N || 600);
const only = (process.argv[2] || '').split(',').filter(Boolean);

const SCENES = {
  walk: () => {
    G.ang = Math.PI / 2;
    BNCH.go = 250; // running, day, dry: new streets come into view all the time
  },
  fight: () => {
    G.t = 1380;
    BNCH.crowd(18);
  },
  storm: () => {
    G.t = 1380;
    BNCH.rain = 1;
    BNCH.crowd(18);
  },
  turn: () => {
    G.turn = 2;
    G.nextTurn = 1e6;
    BNCH.crowd(18);
  },
  base: () => {
    const m = campOf('pick');
    [G.x, G.y] = [m.x, m.y];
    BNCH.go = 0;
  },
  hall: () => {
    G.t = 1380;
    const r = ROOMS.find(r => r.b === baseOf('pick') || r.b?.f === 'pick');
    BNCH.room = r && r.id;
    if (r) [G.x, G.y] = [r.x + r.w / 2, r.y + r.h / 2];
  }
};

(async () => {
  const browser = await chromium.launch({ args: process.env.SOFT ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] });
  const out = [];
  for (const name of Object.keys(SCENES).filter(k => !only.length || only.includes(k))) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/fonts.g*/**', r => r.abort());
    await page.addInitScript(() => {
      let seed = 11;
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    });
    await page.goto(GAME);
    await page.waitForTimeout(1500);
    await page.evaluate(
      ([src, lv]) => {
        frame = () => {};
        endSplash();
        SET.tips = 0;
        SET.gfx = lv;
        newGame('pick');
        running = true;
        document.body.className = 'play';
        document.querySelector('#title').hidden = true;
        hurtMe = () => {};
        setLevel();
        size();
        const b = baseOf('pick');
        G.t = 720;
        G.nextTurn = 1e6;
        window.BNCH = {
          go: 0,
          crowd(n) {
            [G.x, G.y] = [b.x - 50, b.y + b.h + 300];
            const fo = FK.filter(f => f !== 'pick').slice(0, 2);
            for (let i = 0; i < n; i++) {
              const a = (i / n) * 6.28, e = mkMan(fo[i % 2], G.x + Math.cos(a) * (150 + (i % 3) * 60), G.y + Math.sin(a) * (150 + (i % 3) * 60), { rk: i % 7 });
              if (G.turn !== 2) e.hp = e.max = 1e6;
              ents.push(e);
            }
          }
        };
        [G.x, G.y] = [b.x - 50, b.y + b.h + 300];
        // what the loading screen gets ready
        for (const f of [...EARTHS, ...paintNear(G.x, G.y, 1300)]) f();
        eval('(' + src + ')()');
        camx = G.x;
        camy = G.y;
      },
      [SCENES[name].toString(), LEVEL]
    );
    const cdp = await page.context().newCDPSession(page);
    if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (process.env.COUNT)
      await page.evaluate(() => {
        const P = CanvasRenderingContext2D.prototype, C = (window.CNT = { px: 0, main: 0, img: 0, ops: 0, reads: 0, gpuReads: 0, puts: 0, made: 0, grad: 0, by: {} });
        const where = () => new Error().stack.split('\n').slice(3, 6).map(l => (l.match(/at (\S+).*\/(\w+\.js:\d+)/) || []).slice(1).join(' ')).join(' < ');
        const di = P.drawImage;
        P.drawImage = function (s, ...a) {
          C.img++;
          const [w, h] = a.length > 4 ? a.slice(6) : a.length > 2 ? a.slice(2) : [s.width, s.height], m = this.getTransform();
          const A = Math.abs(w * h * (m.a * m.d - m.b * m.c));
          C.px += Math.min(A, this.canvas.width * this.canvas.height);
          if (this.canvas === cv) {
            C.main++;
            if (A > 3e4) { const k = where(); (C.by[k] ??= [0, 0])[0]++; C.by[k][1] += Math.min(A, cv.width * cv.height) / 1e6; }
          }
          return di.call(this, s, ...a);
        };
        const gi = P.getImageData;
        P.getImageData = function (...a) {
          C.reads++;
          const k = (this.getContextAttributes().willReadFrequently ? 'read cpu ' : 'read GPU ') + where();
          if (k[5] === 'G') C.gpuReads++;
          (C.by[k] ??= [0, 0])[0]++;
          return gi.call(this, ...a);
        };
        const pi = P.putImageData;
        P.putImageData = function (...a) { C.puts++; return pi.call(this, ...a); };
        for (const k of ['fill', 'stroke', 'fillRect', 'strokeText', 'fillText']) { const f = P[k]; P[k] = function (...a) { C.ops++; return f.call(this, ...a); }; }
        for (const k of ['createRadialGradient', 'createLinearGradient']) { const f = P[k]; P[k] = function (...a) { C.grad++; return f.call(this, ...a); }; }
        const gc = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (...a) { if (!this.__g) { this.__g = 1; C.made++; } return gc.call(this, ...a); };
      });
    if (process.env.STALL)
      await page.evaluate(() => {
        // which pieces of work were in the pictures that ran long
        window.STL = { now: {}, slow: [], by: {} };
        for (const k of ['person1', 'stamp', 'creature', 'chunk', 'warmUp', 'groundSheet', 'castShadows', 'still', 'facade', 'paintBox', 'lightPass', 'castPoly', 'drawOverlays', 'update', 'hud', 'drawFloor', 'lampOn', 'patina', 'litCopy', 'lieStill', 'skyPaint', 'paintDots', 'rasterize', 'wearPx']) {
          const f = window[k];
          if (typeof f !== 'function') { console.log('no ' + k); continue; }
          window[k] = function (...a) {
            const t = performance.now();
            try { return f.apply(this, a); } finally { const d = performance.now() - t, q = (STL.now[k] ??= [0, 0]); q[0] += d; q[1]++; }
          };
        }
      });
    const run = n =>
      page.evaluate(async ([n, FILL]) => {
        const ch = new MessageChannel(), wait = () => new Promise(r => ((ch.port1.onmessage = r), ch.port2.postMessage(0)));
        const U_ = [], D_ = [];
        for (let i = 0; i < n; i++) {
          if (BNCH.rain && G.wx) Object.assign(G.wx, { k: 5, t: 999, rain: 1, rt: 1, sev: 1, el: 0, fog: 0.5, wd: 1 });
          if (BNCH.go) {
            keys.run = 1;
            G.y += BNCH.go / 120;
            if (G.y > H - 900) G.y = 900;
          }
          PACE.step = 1 / 120;
          last += 1000 / 120;
          const a = performance.now();
          update(1 / 120);
          const b = performance.now();
          if (!FILL) {
            // everything is asked for, but one pixel is filled in: the sums without the painting
            X.save();
            X.setTransform(1, 0, 0, 1, 0, 0);
            X.beginPath();
            X.rect(0, 0, 1, 1);
            X.clip();
          }
          draw();
          if (!FILL) X.restore();
          const c = performance.now();
          if (window.STL) {
            if (c - a > 8.33) for (const k in STL.now) if (STL.now[k][0] > 1) { const q = (STL.by[k] ??= { frames: 0, ms: 0, calls: 0, worst: 0 }); q.frames++; q.ms += STL.now[k][0]; q.calls += STL.now[k][1]; q.worst = Math.max(q.worst, STL.now[k][0]); }
            STL.now = {};
          }
          U_.push(b - a);
          D_.push(c - b);
          i % 8 ? await wait() : await new Promise(requestAnimationFrame);
        }
        const sum = L => {
          const s = [...L].sort((a, b) => a - b), q = p => +s[Math.min(s.length - 1, (s.length * p) | 0)].toFixed(2);
          return { avg: +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2), med: q(0.5), p95: q(0.95), p99: q(0.99), max: q(1) };
        };
        const all = U_.map((v, i) => v + D_[i]);
        return { step: sum(U_), draw: sum(D_), all: sum(all), over: all.filter(v => v > 8.33).length, n, ents: ents.length, in: !!G.in, dpr };
      }, [n, !!process.env.FILL]);
    await run(150); // pictures get painted once, caches fill
    if (process.env.PROF) {
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
      await cdp.send('Profiler.start');
    }
    const r = await run(N);
    if (process.env.PROF) {
      const { profile } = await cdp.send('Profiler.stop');
      const self = {}, total = {}, by = new Map(profile.nodes.map(n => [n.id, n]));
      for (const n of profile.nodes) for (const c of n.children || []) by.get(c).up = n.id;
      const label = n => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
      profile.samples.forEach((id, i) => {
        const d = (profile.timeDeltas[i] || 0) / 1000 / N;
        let n = by.get(id);
        self[label(n)] = (self[label(n)] || 0) + d;
        const seen = new Set();
        for (; n; n = by.get(n.up)) {
          const l = label(n);
          if (!seen.has(l)) total[l] = (total[l] || 0) + d;
          seen.add(l);
        }
      });
      const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, b]) => `  ${b.toFixed(2)} ms  ${a}`).join('\n');
      console.log(`${name}: own time each picture\n${top(self, 28)}\n${name}: with everything it calls\n${top(total, 60)}`);
    }
    if (process.env.STALL)
      for (const [k, q] of Object.entries(await page.evaluate(() => STL.by)).sort((a, b) => b[1].ms - a[1].ms)) console.log(`  slow pictures: ${k.padEnd(12)} in ${q.frames}, ${(q.ms / q.frames).toFixed(1)} ms each, worst ${q.worst.toFixed(1)}, ${(q.calls / q.frames).toFixed(1)} calls`);
    if (process.env.COUNT) {
      const c = await page.evaluate(() => CNT), k = N + 150;
      console.log(`${name}: each picture: ${Object.keys(c).filter(q => q !== 'by').map(q => `${q} ${(c[q] / k / (q === 'px' ? 1e6 : 1)).toFixed(2)}`).join(', ')}`);
      for (const [a, b] of Object.entries(c.by).sort((a, b) => b[1][1] - a[1][1] || b[1][0] - a[1][0]).slice(0, 40)) console.log(`  ${(b[0] / k).toFixed(2)}x ${(b[1] / k).toFixed(2)} Mpx  ${a}`);
    }
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${name}.png` });
    out.push({ name, ...r, errors });
    console.log(name.padEnd(6), `step ${r.step.avg} (99%: ${r.step.p99})`.padEnd(26), `draw ${r.draw.avg} (99%: ${r.draw.p99})`.padEnd(26), `all ${r.all.avg}, half ${r.all.med}, 95% ${r.all.p95}, 99% ${r.all.p99}, worst ${r.all.max};`, `${r.over}/${r.n} over 8.3 ms; ${r.ents} about, sharpness ${r.dpr}`, errors.length ? errors[0] : '');
    await page.close();
  }
  await browser.close();
})();
