// Slack Water: music that starts by itself, and two quiet pieces that turn up once or twice a day while you are out there.
{ // the title music waits for the first touch, key or button the browser will accept, then starts on its own
  const go = () => { if (SET.music === 0 || MU || !document.body.className.includes('title')) return; if (AC && AC.state !== 'running') AC.resume?.(); musicOn(); }; setInterval(go, 500); $('#mus').addEventListener('click', e => { if (SET.music !== 0 && !musLive) { e.stopImmediatePropagation(); go(); } }, true); // the very first touch only wakes it
}
const setMusic = v => { SET.music = v ? 1 : 0; try { localStorage.setItem('slackwater-set', JSON.stringify(SET)); } catch { } musLabel(); if (!v) { musicOff(); songOff(); } };
$('#gearm').addEventListener('click', e => { const v = e.target.closest('[data-gr]')?.dataset.gr; if (!v?.startsWith('mus:')) return; e.stopImmediatePropagation(); audioOn(); setMusic(+v.slice(4)); foley('dial', .5); drawGear(); }, true);

/* ---------- the two songs ---------- */
let SG = null, sgLast = -999; const SGN = ['Kept Lamps', 'The Long Pool'];
function sgVoice(t, n, d, a, ty = 'sine', cut = 2400, atk = .01, det = 0, wet = .8) { const o = AC.createOscillator(), q = AC.createBiquadFilter(), g = AC.createGain(), r = AC.createGain(); o.type = ty; o.frequency.value = NOTE(n); o.detune.value = det; q.type = 'lowpass'; q.frequency.value = cut; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(a, t + atk); if (atk > .4) { g.gain.setValueAtTime(a, t + Math.max(atk, d - 1.6)); g.gain.linearRampToValueAtTime(.0001, t + d); } else g.gain.exponentialRampToValueAtTime(.0003, t + d); r.gain.value = wet; o.connect(q); q.connect(g); g.connect(SG.out); g.connect(r); r.connect(SG.rev); o.start(t); o.stop(t + d + .1); }
const felt = (t, n, a, d = 4.2) => { sgVoice(t, n, d, a, 'sine', 3000, .006); sgVoice(t, n, d * .55, a * .34, 'triangle', 1300, .004, 3); sgVoice(t, n + 12, d * .3, a * .12, 'sine', 4000, .004, -4); }; // an upright piano with a blanket over the strings
const bow = (t, n, d, a, cut = 700) => { for (const k of [-7, 0, 6]) sgVoice(t, n, d, a * .42, 'sawtooth', cut, Math.min(2.2, d * .4), k, .9); };
const SONGS = [
  { b: 60 / 58, len: 96, step(t, i, B) { // Kept Lamps: A minor, a slow left hand and a tune that keeps not finishing
    const C = [[45, 52, 60, 64], [41, 53, 57, 64], [48, 55, 60, 67], [43, 55, 59, 62], [45, 52, 60, 64], [41, 53, 57, 60], [50, 53, 57, 65], [40, 52, 56, 62]], c = C[(i >> 3) % 8], k = i % 8, pass = i / 64 | 0, end = i >= 88; if (end && k > 0) return;
    if (k === 0) { felt(t, c[0], .17, 6); felt(t, c[0] - 12, .08, 6); bow(t, c[0], 8.6 * B, end ? .02 : .034, 420); if (i >= 32) { bow(t, c[2] - 12, 8.6 * B, .022, 640); bow(t, c[3] - 12, 8.6 * B, .016, 760); } } if (k === 2 || k === 5) felt(t + .015, c[1], .075); if (k === 3 || k === 6) felt(t + .03, c[2], .06); if (k === 4) felt(t, c[3], .055);
    const T = { 8: 76, 11: 74, 12: 72, 16: 71, 18: 72, 20: 67, 28: 69, 32: 76, 34: 77, 36: 76, 39: 72, 40: 69, 44: 72, 48: 74, 50: 77, 52: 81, 56: 80, 60: 76, 72: 76, 75: 79, 76: 77, 80: 72, 83: 71, 84: 69 }; if (T[i]) { felt(t + .02, T[i], .13, 5); if (pass) sgVoice(t + .05, T[i] - 12, 2.6, .03, 'triangle', 900, .3); } } },
  { b: 60 / 50, len: 80, step(t, i, B) { // The Long Pool: E dorian, long bows, water drops and a reed a long way off
    const C = [[40, 47, 55, 59], [40, 49, 55, 61], [38, 45, 54, 57], [45, 52, 55, 61], [40, 47, 55, 62], [36, 48, 55, 59], [38, 50, 54, 57], [40, 47, 54, 59]], c = C[(i >> 3) % 8], k = i % 8;
    if (k === 0) { const f = i >= 72 ? .6 : 1; bow(t, c[0], 9 * B, .075 * f, 260); bow(t, c[1], 9 * B, .042 * f, 420); if (i >= 8) bow(t + .6, c[2], 8.6 * B, .030 * f, 720); if (i >= 24) bow(t + 1.1, c[3], 8 * B, .024 * f, 900); }
    if ([1, 4, 6].includes(k) && i > 3) { const n = [c[2] + 12, c[3] + 12, c[1] + 24][(i * 5 >> 1) % 3]; sgVoice(t + rnd() * .12, n, 2.8, .045, 'sine', 5000, .003); sgVoice(t + .4 + rnd() * .1, n + 12, 1.6, .012, 'sine', 6000, .003); }
    const T = { 16: [71, 5], 21: [69, 2], 24: [66, 6], 34: [67, 2], 36: [69, 2], 38: [71, 5], 44: [74, 3], 47: [73, 1], 48: [71, 6], 56: [76, 4], 60: [74, 2], 62: [71, 2], 64: [69, 3], 67: [66, 1], 68: [64, 6] }; if (T[i]) { const [n, d] = T[i]; sgVoice(t, n, d * B + 1.2, .05, 'triangle', 1500, .45, -5); sgVoice(t + .03, n, d * B + 1.2, .026, 'square', 700, .5, 6); } } }
];
function songOn(n) {
  if (SG || !AC || AC.state !== 'running' || SET.music === 0) return; const out = AC.createGain(), rev = AC.createConvolver(), wet = AC.createGain(), len = AC.sampleRate * 4.5 | 0, ir = AC.createBuffer(2, len, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * .45; d[i] = lp * (1 - i / len) ** 3; } } rev.buffer = ir; wet.gain.value = .5; out.gain.value = .46; out.connect(busTo('mus')); rev.connect(wet); wet.connect(out);
  SG = { n, out, i: 0, t: AC.currentTime + .4, S: SONGS[n] }; SG.rev = rev; SG.id = setInterval(songStep, 250); songStep(); sgLast = performance.now() / 1000; }
function songStep() { if (!SG) return; if (document.hidden) return songOff(1); while (SG && SG.t < AC.currentTime + 1) { if (SG.i >= SG.S.len) { const s = SG; clearInterval(s.id); SG = null; setTimeout(() => s.out.disconnect(), 16000); return; } SG.S.step(SG.t, SG.i, SG.S.b); SG.i++; SG.t += SG.S.b; } }
function songOff(q = 2) { if (!SG) return; const s = SG; SG = null; clearInterval(s.id); s.out.gain.setTargetAtTime(0, AC.currentTime, q / 3); setTimeout(() => s.out.disconnect(), q * 1000 + 1500); }
let SGD = { day: -1, at: [] }, sgNext = Math.random() < .5 ? 0 : 1; // one in the working day, and about half the time another in the evening
setInterval(() => {
  const play = G && document.body.className.includes('play'); if (!play || G.dead || SCH_() || G.turn) { if (SG) songOff(3); return; } if (SET.music === 0 || !running) return; if (SGD.day !== G.day) { const t = G.t; SGD = { day: G.day, at: [R(420, 900)] }; if (rnd() < .5) SGD.at.push(R(1080, 1350)); if (t > SGD.at[0]) SGD.at[0] = t + R(60, 200); SGD.at = SGD.at.filter(a => a < 1430); }
  if (SG || !SGD.at.length || G.t < SGD.at[0] || performance.now() / 1000 - sgLast < 240) return; if (ents.some(e => e.tgt === P0 && e.hp > 0) || fx.some(f => f.t === 'fl')) return; SGD.at.shift(); songOn(sgNext); sgNext ^= 1; // never over a fight
}, 1000);
