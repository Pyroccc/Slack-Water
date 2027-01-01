// Slack Water: what things sound like when play only says that they happened. Nothing here changes the game; a name with no sound is silent.
const audioMap = {
  'loot:drift_break': {
    reach: 300,
    play: (t, v) => {
      layerT(t, 660, 0.5, 0.12 * v, 'sine', 990);
      for (let i = 0; i < 7; i++) layerT(t + 0.28 + i * 0.045, 1700 + rnd() * 2200, 0.12, 0.05 * v, 'triangle');
      layerN(t + 0.26, 5200, 0.06, 0.25 * v, 'highpass');
    }
  },
  'magic:recharge': {
    reach: 300,
    play: (t, v) => {
      for (let i = 0; i < 4; i++) layerT(t + i * 0.07, 330 * 1.26 ** i, 0.16, 0.08 * v, 'triangle');
    }
  },
  'magic:charge_start': {
    reach: 620,
    play: (t, v) => {
      layerT(t, 90, 0.85, 0.13 * v, 'sawtooth', 420);
      layerN(t + 0.1, 2600, 0.7, 0.07 * v, 'bandpass', 5);
    }
  },
  'magic:pulse': {
    reach: 760,
    play: (t, v) => {
      layerN(t, 3800, 0.08, 0.45 * v, 'highpass');
      layerT(t, 820, 0.3, 0.16 * v, 'sawtooth', 95);
      layerT(t, 64, 0.45, 0.4 * v, 'sine', 40);
    }
  },
  'magic:pulse_crackle': {
    reach: 520,
    play: (t, v) => {
      layerN(t, 4600, 0.03, 0.16 * v, 'highpass');
      layerT(t, 112, 0.3, 0.06 * v, 'sawtooth', 128);
    }
  },
  'magic:pulse_hit': {
    reach: 620,
    play: (t, v) => {
      for (let i = 0; i < 3; i++) layerN(t + i * 0.04, 4200 + i * 600, 0.03, 0.26 * v, 'highpass');
      layerT(t, 950, 0.18, 0.1 * v, 'square', 240);
    }
  },
  'magic:pulse_end': {
    reach: 520,
    play: (t, v) => {
      layerN(t, 2400, 0.16, 0.2 * v);
      layerT(t, 300, 0.2, 0.06 * v, 'sine', 80);
    }
  },
  'magic:denied': { reach: 300, play: (t, v) => layerT(t, 170, 0.12, 0.1 * v, 'square', 120) },
  'creature:venom_windup': {
    reach: 620,
    play: (t, v) => {
      for (let i = 0; i < 8; i++) layerN(t + i * 0.055, 2100 + i * 190, 0.03, 0.2 * v, 'bandpass', 7);
      layerT(t, 120, 0.46, 0.12 * v, 'sawtooth', 210);
    }
  },
  'creature:venom_needle': {
    reach: 620,
    play: (t, v) => {
      layerN(t, 4200, 0.035, 0.22 * v, 'bandpass', 3);
      layerT(t, 980 + rnd() * 160, 0.06, 0.1 * v, 'triangle', 340);
    }
  },
  'creature:venom_shatter': {
    reach: 480,
    play: (t, v) => {
      layerN(t, 5200, 0.03, 0.13 * v, 'highpass');
      for (let i = 0; i < 3; i++) layerT(t + i * 0.012, 2600 + rnd() * 1700, 0.05, 0.035 * v, 'sine');
    }
  }
};
eventBus.on('audio:event', d => {
  const s = audioMap[d?.name];
  if (!s || AC?.state !== 'running' || !G?.vol) return;
  s.play(AC.currentTime + 0.004, clamp(1.1 - (d.distance || 0) / s.reach, 0.04, 1) * (d.hit_player ? 1.5 : 1));
});
