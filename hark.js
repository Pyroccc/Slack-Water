// Slack Water: what things sound like when play only says that they happened. Nothing here changes the game; a name with no sound is silent.
const audioMap = {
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
  },
  'creature:scute_burrow': {
    reach: 620,
    play: (t, v, d) => {
      const k = v * (d.intensity || 1);
      layerN(t, 170, 0.46, 0.5 * k, 'lowpass');
      layerT(t, 46, 0.4, 0.3 * k, 'triangle', 34);
      for (let i = 0; i < 4; i++) strikeStone(t + 0.05 + i * 0.09 + rnd() * 0.05, 0.16 * k);
    }
  },
  'creature:scute_rise': {
    reach: 760,
    play: (t, v, d) => {
      const T = d.duration_s || 0.85;
      layerT(t, 38, T, 0.55 * v, 'sawtooth', 92);
      layerN(t, 240, T, 0.45 * v, 'lowpass');
      for (let i = 0; i < 11; i++) strikeStone(t + T * (i / 11) ** 0.7, (0.1 + i * 0.022) * v);
    }
  },
  'creature:scute_breach': {
    reach: 900,
    play: (t, v) => {
      layerT(t, 104, 0.5, 0.9 * v, 'triangle', 30);
      layerN(t, 1100, 0.3, 0.8 * v, 'lowpass');
      for (let i = 0; i < 9; i++) strikeStone(t + 0.12 + i * 0.05 + rnd() * 0.05, 0.22 * v);
      for (let i = 0; i < 6; i++) layerT(t + 0.1 + i * 0.07, 96 - i * 6, 0.1, 0.34 * v, 'sawtooth', 50);
    }
  },
  'creature:scute_windup': {
    reach: 520,
    play: (t, v, d) => {
      layerN(t, 700, d.duration_s || 0.5, 0.3 * v, 'bandpass', 2);
      layerT(t, 88, d.duration_s || 0.5, 0.3 * v, 'sawtooth', 150);
    }
  },
  'creature:scute_gore': {
    reach: 520,
    play: (t, v) => {
      layerT(t, 150, 0.16, 0.8 * v, 'triangle', 44);
      layerN(t, 1400, 0.07, 0.6 * v, 'bandpass', 1.2);
      layerN(t + 0.03, 420, 0.2, 0.5 * v, 'lowpass');
    }
  },
  'creature:scute_flee': {
    reach: 760,
    play: (t, v) => {
      layerT(t, 210, 0.9, 0.3 * v, 'sawtooth', 58);
      layerN(t + 0.1, 380, 0.8, 0.4 * v, 'lowpass');
    }
  }
};
// one paving stone knocking on the next
function strikeStone(t, v) {
  layerN(t, 1500 + rnd() * 1300, 0.022, v, 'bandpass', 3);
  layerT(t, 260 + rnd() * 160, 0.04, v * 0.5, 'triangle', 150);
}
eventBus.on('audio:event', d => {
  const s = audioMap[d?.name];
  if (!s || AC?.state !== 'running' || !G?.vol) return;
  s.play(AC.currentTime + 0.004, clamp(1.1 - (d.distance || 0) / s.reach, 0.04, 1) * (d.hit_player ? 1.5 : 1), d);
});
