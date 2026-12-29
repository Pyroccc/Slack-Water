// Slack Water: item sounds. Each thing sounds like what it is made of; nothing is a recording.
const HATS = {
  cap: { name: 'Wool cap', g: 1, armor: 4, env: 2, kg: 0.2, val: 90, d: 'Keeps the rain off. Stops nothing else.' },
  mask: { name: 'Filter mask', g: 2, armor: 8, env: 14, kg: 0.8, val: 850, d: 'Rubber and charcoal. Helps in snags.' },
  pot: { name: 'Steel pot helmet', g: 2, armor: 34, env: 2, kg: 1.4, val: 1100, d: 'Dented, and that was the point.' },
  visor: {
    name: 'Welding visor',
    g: 3,
    armor: 46,
    env: 9,
    kg: 2.1,
    val: 2600,
    d: 'Wheelwright steel with a smoked slit.'
  }
};
const HATLOOK = {
  cap: { gear: 'cap', gc: '#4b4034' },
  mask: { face: 'mask', fc: '#24272a' },
  pot: { gear: 'helm', gc: '#5a5d55' },
  visor: { gear: 'visor', gc: '#57575a' }
};
const newHat = (k, c) => ({ k, hat: 1, id: uid++, cond: Math.round(c) });
const hatArt = {
  cap: () =>
    pa('M10 46C10 24 26 14 42 15S70 28 68 46Z', '#5d5040') +
    pa('M52 44C66 42 76 47 77 53C66 55 56 54 48 50Z', '#3f362b') +
    ln('M42 15C38 26 38 36 40 46M25 20C20 30 20 38 21 46M58 21C62 30 62 38 60 45', '#0005') +
    ci(42, 14, 2.5, '#3f362b'),
  mask: () =>
    pa('M18 22C24 8 56 8 62 22L64 44C62 62 52 70 40 71S18 62 16 44Z', '#33363a') +
    ci(29, 33, 9.5, '#17191b') +
    ci(51, 33, 9.5, '#17191b') +
    ci(29, 33, 7, GL) +
    ci(51, 33, 7, GL) +
    ci(40, 58, 11, '#5f625e') +
    ci(40, 58, 7, '#2b2d2c') +
    ln('M36 55h8M35 58h10M36 61h8', '#8b8f89', 1.3) +
    ln('M17 28L6 20M63 28L74 20M16 44L6 50M64 44L74 50', '#22201f', 4),
  pot: () =>
    pa('M10 50C8 22 24 10 41 10S74 24 72 50Z') +
    pa('M5 50C20 45 62 45 77 50L75 57C58 52 24 52 7 57Z', 'url(#st2)') +
    ln('M18 36C20 22 30 15 42 15', '#ffffff55', 3) +
    ln('M50 24l7 5M52 30l4 1', '#0008', 2) +
    ln('M20 55C22 70 32 75 41 75S60 70 62 55', '#4c3827', 3) +
    ci(16, 44, 1.8, '#111') +
    ci(66, 44, 1.8, '#111'),
  visor: () =>
    pa('M12 26C16 10 64 10 68 26L66 58C58 74 22 74 14 58Z') +
    pa('M20 28H60V43H20Z', '#121314') +
    pa('M23 31H57V40H23Z', '#2e4b45') +
    ln('M26 39l9-7M44 39l9-7', '#8fc4b4aa', 1.5) +
    ln('M16 50C30 56 50 56 64 50', '#0007', 2) +
    ln('M18 22C28 15 50 15 60 21', '#ffffff50', 2) +
    ci(10, 30, 5, BR_) +
    ci(70, 30, 5, BR_)
};
for (const k in hatArt) {
  ART[k] = hatArt[k];
  SIZE[k] = [2, 2];
}

/* ---------- a tiny foley kit ---------- */
function layerN(t, f, d, a, type = 'bandpass', q = 1) {
  const s = AC.createBufferSource(),
    b = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noise;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + Math.min(0.008, d / 4));
  g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  s.connect(b);
  b.connect(g);
  g.connect(busTo('fx'));
  s.start(t, rnd());
  s.stop(t + d + 0.02);
}
function layerT(t, f, d, a, type = 'sine', f2 = f) {
  if ((f > 560 && type !== 'sawtooth') || f > 900) {
    const k = 2 ** -Math.ceil(Math.log2(f / 560));
    f *= k;
    f2 = Math.max(40, f2 * k);
    d = Math.min(d, 0.5);
    a *= 0.8;
  }
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  o.connect(g);
  g.connect(busTo('fx'));
  o.start(t);
  o.stop(t + d + 0.02);
}
function sweep(t, f0, f1, d, a, q) {
  const s = AC.createBufferSource(),
    b = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noise;
  b.type = 'bandpass';
  b.Q.value = q;
  b.frequency.setValueAtTime(f0, t);
  b.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + d * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  s.connect(b);
  b.connect(g);
  g.connect(busTo('fx'));
  s.start(t, rnd());
  s.stop(t + d + 0.02);
}
const strike = (t, f, d, a) => {
  layerN(t, clamp(f * 0.85, 320, 1350), 0.028 + Math.min(0.03, d * 0.05), a * 2.3, 'bandpass', 1.3);
  layerT(t, clamp(f * 0.3, 82, 340), Math.min(0.075, 0.03 + d * 0.1), a * 1.7, 'triangle', clamp(f * 0.17, 50, 180));
}; // steel in a gloved hand: a knock and a dull body, never a ring
const FOLEY = {
  helmet: (t, v) => {
    strike(t, R(410, 450), 0.75, 0.2 * v);
    layerN(t, 2600, 0.05, 0.35 * v);
    strike(t + 0.11, R(520, 560), 0.35, 0.07 * v);
    layerN(t + 0.16, 380, 0.12, 0.14 * v, 'lowpass');
  }, // hollow steel bowl, then the strap
  bell: (t, v) => {
    layerT(t, 98, 1.1, 0.34 * v, 'sine', 94);
    layerT(t, 147, 0.7, 0.14 * v, 'triangle', 143);
    layerN(t, 300, 0.1, 0.5 * v, 'lowpass');
    layerN(t + 0.02, 160, 0.5, 0.18 * v, 'lowpass');
  }, // a big one, felt more than heard
  plate: (t, v) => {
    for (const [d, f] of [
      [0, 290],
      [0.07, 350],
      [0.15, 310]
    ]) {
      strike(t + d, f, 0.22, 0.12 * v, [1, 2.3, 4.2]);
      layerN(t + d, 1700, 0.05, 0.22 * v);
    }
    layerN(t, 480, 0.24, 0.16 * v, 'lowpass');
  },
  gun: (t, v) => {
    layerN(t, 1100, 0.045, 0.6 * v, 'bandpass', 1.2);
    layerT(t, 170, 0.06, 0.28 * v, 'triangle', 90);
    layerN(t + 0.085, 1500, 0.04, 0.4 * v, 'bandpass', 1.3);
    layerT(t + 0.085, 130, 0.07, 0.3 * v, 'triangle', 60);
    layerN(t + 0.09, 520, 0.06, 0.4 * v, 'lowpass');
  },
  metal: (t, v) => {
    strike(t, R(760, 980), 0.22, 0.13 * v);
    layerN(t, 3600, 0.03, 0.25 * v);
  },
  brass: (t, v) => {
    for (let i = 0; i < 6; i++) {
      const d = i * R(0.022, 0.04);
      strike(t + d, R(2500, 4200), 0.1, 0.055 * v, [1, 2.4]);
    }
    layerN(t, 700, 0.1, 0.2 * v, 'lowpass');
  },
  shells: (t, v) => {
    for (let i = 0; i < 4; i++) {
      layerT(t + i * 0.045, R(330, 430), 0.05, 0.15 * v, 'triangle', 220);
      layerN(t + i * 0.045, 1500, 0.03, 0.16 * v);
    }
  },
  books: (t, v) => {
    // hardbacks shoved along a shelf, then one lands
    layerN(t, 640, 0.16, 0.24 * v, 'bandpass', 0.8);
    layerT(t + 0.15, 118, 0.1, 0.34 * v, 'sine', 70);
    layerN(t + 0.15, 420, 0.06, 0.34 * v, 'lowpass');
  },
  pages: (t, v) => {
    for (let i = 0; i < 7; i++) layerN(t + i * 0.026, 1500 + i * 130, 0.035, (0.1 + i * 0.012) * v, 'bandpass', 1.1);
  },
  can: (t, v) => {
    strike(t, R(600, 660), 0.13, 0.17 * v, [1, 1.8, 3.1]);
    layerT(t, 190, 0.07, 0.2 * v, 'sine', 130);
    layerN(t + 0.1, 420, 0.07, 0.1 * v, 'lowpass');
  },
  glass: (t, v) => {
    layerN(t, 1300, 0.03, 0.34 * v, 'bandpass', 1.2);
    layerT(t, 240, 0.06, 0.2 * v, 'sine', 170);
    for (let i = 0; i < 3; i++) layerT(t + 0.07 + i * 0.08, R(150, 210), 0.08, 0.13 * v, 'sine', R(230, 300));
  }, // a full bottle, the water moving in it
  pills: (t, v) => {
    for (let i = 0; i < 7; i++) layerN(t + i * R(0.016, 0.028), R(900, 1700), 0.016, 0.3 * v, 'bandpass', 1.6);
  },
  cloth: (t, v) => {
    layerN(t, 1100, 0.16, 0.3 * v, 'bandpass', 0.6);
    layerN(t + 0.09, 1900, 0.13, 0.18 * v, 'bandpass', 0.7);
  },
  oilskin: (t, v) => {
    for (let i = 0; i < 5; i++) layerN(t + i * 0.035, R(1700, 3200), 0.05, 0.26 * v, 'bandpass', 1.4);
    layerN(t, 600, 0.2, 0.16 * v, 'lowpass');
  },
  rubber: (t, v) => {
    layerT(t, 330, 0.13, 0.1 * v, 'sawtooth', 210);
    layerN(t, 720, 0.12, 0.28 * v, 'lowpass');
    layerN(t + 0.13, 1500, 0.24, 0.1 * v, 'bandpass', 1.5);
  },
  tear: (t, v) => {
    for (let i = 0; i < 8; i++) layerN(t + i * 0.017, 2600 + i * 260, 0.024, 0.3 * v, 'bandpass', 1.8);
  },
  wood: (t, v) => {
    layerT(t, 260, 0.08, 0.32 * v, 'triangle', 190);
    layerN(t, 900, 0.04, 0.26 * v);
    layerT(t + 0.09, 210, 0.07, 0.18 * v, 'triangle', 160);
  },
  bread: (t, v) => {
    for (let i = 0; i < 6; i++) layerN(t + i * R(0.014, 0.028), R(900, 2300), 0.022, 0.3 * v, 'bandpass', 2.5);
    layerN(t, 260, 0.1, 0.24 * v, 'lowpass');
  },
  wet: (t, v) => {
    layerN(t, 480, 0.13, 0.5 * v, 'lowpass');
    layerT(t, 200, 0.11, 0.18 * v, 'sine', 95);
    layerN(t + 0.05, 1700, 0.07, 0.14 * v);
  },
  sand: (t, v) => {
    layerN(t, 5200, 0.2, 0.2 * v, 'highpass');
    layerN(t + 0.13, 4200, 0.15, 0.14 * v, 'highpass');
  },
  leather: (t, v) => {
    layerN(t, 640, 0.15, 0.32 * v, 'bandpass', 1.2);
    layerT(t + 0.04, 150, 0.1, 0.08 * v, 'sawtooth', 118);
    strike(t + 0.16, 1500, 0.08, 0.07 * v, [1, 2.6]);
  },
  tools: (t, v) => {
    for (let i = 0; i < 4; i++) strike(t + i * R(0.04, 0.07), R(650, 1500), 0.15, 0.1 * v);
    layerN(t, 500, 0.16, 0.2 * v, 'lowpass');
  },
  apart: (t, v) => {
    layerN(t, 620, 0.07, 0.5 * v, 'lowpass');
    layerT(t, 118, 0.09, 0.34 * v, 'triangle', 74);
    for (let i = 0; i < 6; i++) layerN(t + 0.06 + i * R(0.017, 0.027), R(420, 900), 0.034, 0.24 * v, 'bandpass', 2.2);
    layerN(t + 0.22, 460, 0.09, 0.46 * v, 'lowpass');
    layerT(t + 0.22, 96, 0.1, 0.36 * v, 'triangle', 58);
    layerN(t + 0.25, 1150, 0.13, 0.1 * v, 'bandpass', 0.7);
  }, // a joint gives, creaks round, and drops into the hand
  thump: (t, v) => {
    const f = R(104, 126);
    layerT(t, f, 0.15, 0.95 * v, 'sine', 44);
    layerT(t, f * 2.1, 0.05, 0.3 * v, 'triangle', 90);
    layerN(t, 420, 0.1, 0.85 * v, 'lowpass');
    layerN(t + 0.006, 900, 0.035, 0.22 * v, 'bandpass', 0.8);
    layerT(t + 0.15, f * 0.85, 0.08, 0.34 * v, 'sine', 50);
    layerN(t + 0.15, 340, 0.07, 0.34 * v, 'lowpass');
  }, // a lump of iron landing in dirt, then rolling over once
  tap: (t, v) => {
    layerN(t, 700, 0.045, 0.42 * v, 'lowpass');
    layerT(t, R(125, 165), 0.055, 0.26 * v, 'triangle', 82);
  }, // a part set down on cloth
  wire: (t, v) => {
    for (let i = 0; i < 5; i++) strike(t + i * 0.03, R(1300, 1900), 0.08, 0.05 * v);
    layerN(t, 3000, 0.13, 0.12 * v);
  },
  blade: (t, v) => {
    sweep(t, 700, 3400, 0.19, 0.5 * v, 1.1);
    layerN(t, 330, 0.14, 0.3 * v, 'lowpass');
    layerT(t + 0.15, 120, 0.07, 0.3 * v, 'triangle', 62);
  }, // drawn from a leather sheath
  slash: (t, v) => {
    sweep(t, 420, 2300, 0.085, 0.95 * v, 0.8);
    sweep(t + 0.075, 2300, 260, 0.15, 0.75 * v, 0.8);
    layerT(t, 88, 0.2, 0.42 * v, 'triangle', 40);
    layerN(t, 190, 0.19, 0.5 * v, 'lowpass');
  }, // heavy air
  stab: (t, v) => {
    layerT(t, 128, 0.13, 0.85 * v, 'triangle', 36);
    layerN(t, 620, 0.075, 0.95 * v, 'lowpass');
    sweep(t + 0.035, 1700, 380, 0.16, 0.6 * v, 1.3);
    layerN(t + 0.1, 340, 0.17, 0.4 * v, 'lowpass');
  }, // weight, then the pull
  chop: (t, v) => {
    layerT(t, 150, 0.12, 0.8 * v, 'triangle', 52);
    layerN(t, 780, 0.07, 0.85 * v, 'lowpass');
    layerN(t + 0.012, 1500, 0.05, 0.4 * v, 'bandpass', 1.2);
    layerN(t + 0.09, 340, 0.14, 0.25 * v, 'lowpass');
  },
  flay: (t, v) => {
    for (let i = 0; i < 5; i++) layerN(t + i * 0.034, R(520, 1100), 0.045, 0.42 * v, 'bandpass', 1.1);
    layerN(t, 230, 0.2, 0.3 * v, 'lowpass');
  },
  drift: (t, v) => {
    [73, 110, 155].forEach((f, i) => layerT(t + i * 0.05, f, 1.2, 0.13 * v, 'sine', f * (i % 2 ? 1.06 : 0.93)));
    layerN(t, 260, 0.7, 0.16 * v, 'bandpass', 2);
  }, // the air leaning in
  dial: (t, v) => {
    layerN(t, 1150, 0.02, 0.5 * v, 'bandpass', 1.2);
    layerT(t, 150, 0.04, 0.24 * v, 'triangle', 80);
  }
};
const MATK = {
  bandage: 'tear',
  kit: 'can',
  trauma: 'leather',
  aspirin: 'pills',
  antib: 'pills',
  flush: 'glass',
  bread: 'bread',
  stew: 'can',
  water: 'glass',
  coffee: 'can',
  meat: 'wet',
  roast: 'wet',
  scrap: 'metal',
  cloth: 'cloth',
  wood: 'wood',
  powder: 'sand',
  oil: 'can',
  wire: 'wire',
  rib: 'wire',
  roe: 'glass',
  clapper: 'bell',
  pin: 'wire',
  shoe: 'metal',
  chalk: 'sand',
  knife: 'blade',
  sound1: 'dial',
  sound2: 'dial',
  sound3: 'dial',
  tin: 'can',
  fork: 'bell',
  tool1: 'tools',
  tool2: 'tools',
  tool3: 'tools',
  gk1: 'tools',
  gk2: 'tools',
  gk3: 'tools',
  gk4: 'tools',
  sk1: 'cloth',
  sk2: 'plate',
  umech: 'metal',
  ubody: 'metal',
  uopt: 'glass',
  uarm: 'plate',
  ulin: 'plate',
  uhar: 'leather',
  plate: 'metal',
  coat: 'cloth',
  wax: 'oilskin',
  vest: 'plate',
  dive: 'bell',
  cap: 'cloth',
  mask: 'rubber',
  pot: 'helmet',
  visor: 'helmet'
};
const matOf = i =>
  i.hide
    ? 'leather'
    : i.gun
      ? 'gun'
      : i.drift
        ? 'drift'
        : i.part
          ? 'metal'
          : ITEMS[i.k]?.t === 'ammo'
            ? ITEMS[i.k].cal === '12'
              ? 'shells'
              : 'brass'
            : MATK[i.k] || 'cloth';
function foley(i, v = 1, delay = 0) {
  if (!i || !AC || AC.state !== 'running' || (G && !G.vol)) return;
  try {
    FOLEY[typeof i === 'string' ? i : matOf(i)](AC.currentTime + 0.004 + delay, v);
  } catch (e_) {
    oops(e_, 'foley');
  }
}
function reloadFoley(k) {
  const D = GUNS[k];
  if (k === 'tender') {
    foley('metal', 0.7);
    foley('brass', 1, 0.3);
    foley('gun', 0.9, 0.95);
  } else if (D.pel) {
    for (let i = 0; i < Math.min(4, D.mag); i++) foley('shells', 0.5, 0.15 + i * 0.22);
    foley('gun', 1.1, 1.05);
  } else if (D.cal === '30' || k === 'ridge') {
    foley('gun', 0.8);
    foley('brass', 0.7, 0.35);
    foley('gun', 1, 0.95);
  } else {
    foley('gun', 0.7);
    foley('can', 0.6, 0.4);
    foley('gun', 1.1, D.kg > 5 ? 2.1 : 1);
  }
}
