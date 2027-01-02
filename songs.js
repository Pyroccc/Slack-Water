// Slack Water: music that starts by itself, and quiet pieces that follow one another while you are out there.
{
  // the title music waits for the first touch, key or button the browser will accept, then starts on its own
  const go = () => {
    if (SET.music === 0 || MU || !document.body.className.includes('title')) return;
    if (AC && AC.state !== 'running') AC.resume?.();
    musicOn();
  };
  setInterval(go, 500);
  $('#mus').addEventListener(
    'click',
    e => {
      if (SET.music !== 0 && !musLive) {
        e.stopImmediatePropagation();
        go();
      }
    },
    true
  ); // the very first touch only wakes it
}
const setMusic = v => {
  SET.music = v ? 1 : 0;
  saveSettings();
  musLabel();
  if (!v) {
    musicOff();
    songOff();
  }
};
$('#gearm').addEventListener(
  'click',
  e => {
    const v = e.target.closest('[data-gr]')?.dataset.gr;
    if (!v?.startsWith('mus:')) return;
    e.stopImmediatePropagation();
    audioOn();
    setMusic(+v.slice(4));
    foley('dial', 0.5);
    drawGear();
  },
  true
);

/* ---------- the songs ---------- */
let SG = null,
  SGP = null, // a song set aside: which one, and the beat it had got to
  sgNext = -1, // one asked for out of turn
  sgRoom = null, // the echo, worked out once
  sgLast = -999;
const SGN = ['Kept Lamps', 'The Long Pool', 'Ferry Street', 'What the River Keeps', 'Walking Home'];
function sgVoice(t, n, d, a, ty = 'sine', cut = 2400, atk = 0.01, det = 0, wet = 0.8) {
  const o = AC.createOscillator(),
    q = AC.createBiquadFilter(),
    g = AC.createGain(),
    r = AC.createGain();
  o.type = ty;
  o.frequency.value = NOTE(n);
  o.detune.value = det;
  q.type = 'lowpass';
  q.frequency.value = cut;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + atk);
  if (atk > 0.4) {
    g.gain.setValueAtTime(a, t + Math.max(atk, d - 1.6));
    g.gain.linearRampToValueAtTime(0.0001, t + d);
  } else g.gain.exponentialRampToValueAtTime(0.0003, t + d);
  r.gain.value = wet;
  o.connect(q);
  q.connect(g);
  g.connect(SG.out);
  g.connect(r);
  r.connect(SG.rev);
  o.start(t);
  o.stop(t + d + 0.1);
}
const felt = (t, n, a, d = 4.2) => {
  sgVoice(t, n, d, a, 'sine', 3000, 0.006);
  sgVoice(t, n, d * 0.55, a * 0.34, 'triangle', 1300, 0.004, 3);
  sgVoice(t, n + 12, d * 0.3, a * 0.12, 'sine', 4000, 0.004, -4);
}; // an upright piano with a blanket over the strings
const bow = (t, n, d, a, cut = 700) => {
  for (const k of [-7, 0, 6]) sgVoice(t, n, d, a * 0.42, 'sawtooth', cut, Math.min(2.2, d * 0.4), k, 0.9);
};
const SONGS = [
  {
    b: 60 / 58,
    len: 96,
    step(t, i, B) {
      // Kept Lamps: A minor, a slow left hand and a tune that keeps not finishing
      const C = [
          [45, 52, 60, 64],
          [41, 53, 57, 64],
          [48, 55, 60, 67],
          [43, 55, 59, 62],
          [45, 52, 60, 64],
          [41, 53, 57, 60],
          [50, 53, 57, 65],
          [40, 52, 56, 62]
        ],
        c = C[(i >> 3) % 8],
        k = i % 8,
        pass = (i / 64) | 0,
        end = i >= 88;
      if (end && k > 0) return;
      if (k === 0) {
        felt(t, c[0], 0.17, 6);
        felt(t, c[0] - 12, 0.08, 6);
        bow(t, c[0], 8.6 * B, end ? 0.02 : 0.034, 420);
        if (i >= 32) {
          bow(t, c[2] - 12, 8.6 * B, 0.022, 640);
          bow(t, c[3] - 12, 8.6 * B, 0.016, 760);
        }
      }
      if (k === 2 || k === 5) felt(t + 0.015, c[1], 0.075);
      if (k === 3 || k === 6) felt(t + 0.03, c[2], 0.06);
      if (k === 4) felt(t, c[3], 0.055);
      const T = {
        8: 76,
        11: 74,
        12: 72,
        16: 71,
        18: 72,
        20: 67,
        28: 69,
        32: 76,
        34: 77,
        36: 76,
        39: 72,
        40: 69,
        44: 72,
        48: 74,
        50: 77,
        52: 81,
        56: 80,
        60: 76,
        72: 76,
        75: 79,
        76: 77,
        80: 72,
        83: 71,
        84: 69
      };
      if (T[i]) {
        felt(t + 0.02, T[i], 0.13, 5);
        if (pass) sgVoice(t + 0.05, T[i] - 12, 2.6, 0.03, 'triangle', 900, 0.3);
      }
    }
  },
  {
    b: 60 / 50,
    len: 80,
    step(t, i, B) {
      // The Long Pool: E dorian, long bows, water drops and a reed a long way off
      const C = [
          [40, 47, 55, 59],
          [40, 49, 55, 61],
          [38, 45, 54, 57],
          [45, 52, 55, 61],
          [40, 47, 55, 62],
          [36, 48, 55, 59],
          [38, 50, 54, 57],
          [40, 47, 54, 59]
        ],
        c = C[(i >> 3) % 8],
        k = i % 8;
      if (k === 0) {
        const f = i >= 72 ? 0.6 : 1;
        bow(t, c[0], 9 * B, 0.075 * f, 260);
        bow(t, c[1], 9 * B, 0.042 * f, 420);
        if (i >= 8) bow(t + 0.6, c[2], 8.6 * B, 0.03 * f, 720);
        if (i >= 24) bow(t + 1.1, c[3], 8 * B, 0.024 * f, 900);
      }
      if ([1, 4, 6].includes(k) && i > 3) {
        const n = [c[2] + 12, c[3] + 12, c[1] + 24][((i * 5) >> 1) % 3];
        sgVoice(t + rnd() * 0.12, n - 12, 2.8, 0.04, 'sine', 5000, 0.003);
      }
      const T = {
        16: [71, 5],
        21: [69, 2],
        24: [66, 6],
        34: [67, 2],
        36: [69, 2],
        38: [71, 5],
        44: [74, 3],
        47: [73, 1],
        48: [71, 6],
        56: [76, 4],
        60: [74, 2],
        62: [71, 2],
        64: [69, 3],
        67: [66, 1],
        68: [64, 6]
      };
      if (T[i]) {
        const [n, d] = T[i];
        sgVoice(t, n, d * B + 1.2, 0.05, 'triangle', 1500, 0.45, -5);
        sgVoice(t + 0.03, n, d * B + 1.2, 0.026, 'square', 700, 0.5, 6);
      }
    }
  }
];
function songOn(n, from = 0) {
  if (SG || !AC || AC.state !== 'running' || SET.music === 0) return;
  const out = AC.createGain(),
    rev = AC.createConvolver(),
    wet = AC.createGain(),
    len = (AC.sampleRate * 4.5) | 0,
    ir = sgRoom || AC.createBuffer(2, len, AC.sampleRate);
  for (let c = 0; c < 2 && !sgRoom; c++) {
    const d = ir.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      lp += (Math.random() * 2 - 1 - lp) * 0.45;
      d[i] = lp * (1 - i / len) ** 3;
    }
  }
  rev.buffer = sgRoom = ir;
  wet.gain.value = 0.5;
  out.gain.value = 0.85;
  if (from) {
    out.gain.setValueAtTime(0, AC.currentTime);
    out.gain.linearRampToValueAtTime(0.85, AC.currentTime + 2.6);
  }
  out.connect(busTo('mus'));
  rev.connect(wet);
  wet.connect(out);
  const S_ = SONGS[n],
    i0 = Math.ceil(from);
  SG = { n, out, i: i0, t: AC.currentTime + 0.4 + (i0 - from) * S_.b, S: S_ };
  SG.rev = rev;
  // coming back partway: whatever was still ringing gets struck again in the past, so it is caught in mid-breath
  for (let j = Math.max(0, i0 - 16); j < i0; j++) {
    const t = SG.t - (i0 - j) * S_.b;
    if (t > 0.1) S_.step(t, j, S_.b);
  }
  SG.id = setInterval(songStep, 250);
  songStep();
  sgLast = performance.now() / 1000;
}
function songStep() {
  if (!SG) return;
  if (document.hidden) return songPause(1);
  if (SG.t < AC.currentTime) SG.t = AC.currentTime + 0.05; // held up for longer than that: go on from here, not all at once
  while (SG && SG.t < AC.currentTime + AHEAD_S) {
    if (SG.i >= SG.S.len) {
      const s = SG;
      clearInterval(s.id);
      SG = null;
      sgWait = AHEAD_S; // its last notes are still to come, and the next song follows them
      setTimeout(() => s.out.disconnect(), 16000);
      return;
    }
    SG.S.step(SG.t, SG.i, SG.S.b);
    SG.i++;
    SG.t += SG.S.b;
  }
}
const musicPlace = () =>
  !LOADING && (document.body.className.includes('play') || document.body.className.includes('paused')); // out there, or in a menu over it
const songPos = () => SG.i - (SG.t - AC.currentTime) / SG.S.b; // in beats, as heard
function songPause(q = 2) {
  // stop here, and remember the place
  if (!SG) return;
  const at = Math.max(0, songPos());
  SGP = at < SG.S.len - 6 ? { n: SG.n, at } : null; // the last few notes are not worth coming back for
  songOff(q);
}
function songBack() {
  // pick it up again, once nothing else has the floor
  if (!SGP || SG || !AC || AC.state !== 'running' || SET.music === 0 || document.hidden) return false;
  if (!G?.vol || RDX.aud || document.body.className.includes('title')) return false;
  const p = SGP;
  SGP = null;
  songOn(p.n, p.at);
  return true;
}
function songOff(q = 2) {
  if (!SG) return;
  const s = SG;
  SG = null;
  clearInterval(s.id);
  s.out.gain.setTargetAtTime(0, AC.currentTime, q / 3);
  setTimeout(() => s.out.disconnect(), q * 1000 + 1500);
}
const pluck = (t, n, a, d = 2.4) => {
  sgVoice(t, n, d, a, 'triangle', 1500, 0.004, 0, 0.5);
  sgVoice(t, n, d * 0.4, a * 0.4, 'sawtooth', 900, 0.003, 5, 0.3);
}; // gut strings, close to the microphone
const lowbeat = (t, a) => {
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.setValueAtTime(74, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
    g.gain.setValueAtTime(a, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 0.42);
    o.connect(g);
    g.connect(SG.out);
    o.start(t);
    o.stop(t + 0.5);
  },
  brush = (t, a, d = 0.18) => {
    const s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = noise;
    f.type = 'bandpass';
    f.frequency.value = 1500;
    f.Q.value = 0.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(a, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0004, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(SG.out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + d + 0.05);
  };
SONGS.push(
  {
    b: 60 / 96,
    len: 144,
    step(t, i, B) {
      // Ferry Street: D minor in three, a guitar somebody still tunes
      const C = [
          [38, 57, 62, 65],
          [38, 57, 62, 65],
          [43, 58, 62, 67],
          [45, 57, 61, 64],
          [38, 57, 62, 65],
          [46, 58, 62, 65],
          [43, 55, 58, 62],
          [45, 52, 57, 61]
        ],
        c = C[((i / 6) | 0) % 8],
        k = i % 6;
      if (i >= 138 && k) return;
      if (k === 0) pluck(t, c[0], 0.2, 3.2);
      pluck(t + 0.012, c[[1, 2, 3, 2, 3, 2][k]], k ? 0.075 : 0.06, 1.9);
      if (k === 0 && i >= 48) bow(t, c[0] + 12, 6.4 * B, 0.02, 520);
      const T = {
        24: 74,
        27: 72,
        28: 70,
        30: 69,
        36: 67,
        39: 69,
        40: 70,
        42: 69,
        48: 74,
        51: 77,
        52: 76,
        54: 74,
        60: 70,
        63: 69,
        66: 67,
        72: 65,
        96: 74,
        99: 77,
        102: 81,
        105: 79,
        108: 77,
        111: 74,
        114: 70,
        117: 69,
        120: 67,
        126: 65,
        129: 64,
        132: 62
      };
      if (T[i]) felt(t + 0.02, T[i], 0.12, 3.6);
    }
  },
  {
    b: 60 / 44,
    len: 66,
    step(t, i, B) {
      // What the River Keeps: for the dark. Two notes that disagree, and a long wait between them
      const k = i % 11,
        r = [33, 33, 29, 31, 28, 33][((i / 11) | 0) % 6];
      if (k === 0) {
        bow(t, r, 11 * B, 0.085, 190);
        bow(t + 1.2, r + 7, 10 * B, 0.04, 330);
        bow(t + 2.6, r + 13, 7 * B, 0.014, 600);
      }
      if (k === 3) felt(t, r + 36, 0.11, 7);
      if (k === 4) felt(t + 0.4, r + 37, 0.05, 7);
      if (k === 7 && i > 14) felt(t, r + 43, 0.075, 6);
      if (k === 9 && i % 22 > 10) sgVoice(t, r + 31, 5 * B, 0.035, 'triangle', 800, 1.6, -8);
    }
  },
  {
    b: 60 / 68,
    len: 128,
    step(t, i, B) {
      // Walking Home: C minor, a heartbeat for a drum
      const C = [36, 36, 32, 34, 36, 39, 32, 31],
        c = C[(i >> 3) % 8],
        k = i % 8,
        up = [
          [60, 63, 67],
          [60, 63, 67],
          [60, 63, 68],
          [58, 62, 65],
          [60, 63, 67],
          [58, 63, 67],
          [60, 63, 68],
          [59, 62, 67]
        ][(i >> 3) % 8];
      if (i < 122) {
        if (k === 0 || k === 5) lowbeat(t, 0.5);
        if (k === 0) lowbeat(t + B * 0.38, 0.22);
        if (i >= 16 && (k === 2 || k === 6)) brush(t, 0.09);
        if (i >= 32 && k % 2) brush(t, 0.03, 0.08);
      }
      if (k === 0 || k === 3 || k === 6) pluck(t, c + (k === 6 ? 7 : 0), 0.17, 2);
      if (k === 0 && i >= 16) for (const n of up) sgVoice(t, n, 8 * B, 0.017, 'triangle', 700, 1.4, 0, 0.8);
      const T = {
        32: 72,
        35: 75,
        37: 74,
        40: 67,
        48: 68,
        51: 72,
        53: 70,
        56: 65,
        64: 72,
        67: 75,
        69: 79,
        72: 77,
        76: 75,
        80: 72,
        84: 70,
        88: 67,
        96: 75,
        99: 74,
        101: 72,
        104: 67,
        112: 68,
        116: 67,
        120: 60
      };
      if (T[i]) felt(t + 0.02, T[i], 0.13, 4);
    }
  }
);
let sgWait = 0,
  sgBag = [],
  sgWas = -1;
// one song after another for as long as you are in the world: through menus, fights, doors, loading, the Turn and your own death.
// Only the title page, a radio, a hidden tab or the music setting takes the floor
setInterval(() => {
  if (!AC || SET.music === 0 || document.hidden) return;
  if (AC.state !== 'running') AC.resume?.()?.catch(() => {}); // a call or a locked phone stops the sound, and nobody else starts it again
  if (!G || document.body.className.includes('title')) {
    songOff(3);
    SGP = null;
    sgWait = 0;
    return;
  }
  if (!G.vol) return songPause(1); // all sound switched off in the pack
  if (SG) return;
  if (SGP) return songBack();
  sgWait -= 1;
  if (sgWait > 0 || AC.state !== 'running' || LOADING || RDX.aud) return;
  const night = G.t > 1230 || G.t < 330;
  let n = sgNext;
  sgNext = -1;
  if (n < 0) {
    if (!sgBag.length) sgBag = [0, 1, 2, 3, 4].sort(() => rnd() - 0.5);
    let k = night && sgBag.includes(3) ? sgBag.indexOf(3) : 0;
    if (sgBag[k] === sgWas && sgBag.length > 1) k = k ? 0 : 1;
    n = sgBag.splice(k, 1)[0];
  }
  sgWas = n;
  songOn(n);
}, 1000);
for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown'])
  addEventListener(
    e,
    () => {
      if (AC && AC.state !== 'running' && SET.music !== 0) AC.resume?.()?.catch(() => {});
    },
    true
  ); // some phones only let a touch start it again
