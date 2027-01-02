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
  'ui:task_glow': { reach: 1, play: (t, v) => layerT(t, 620, 0.07, 0.035 * v, 'sine', 540) },
  'world:fire_stick': { reach: 480, play: (t, v) => FOLEY.wood(t, 0.75 * v) },
  'world:fire_laid': {
    reach: 480,
    play: (t, v) => {
      FOLEY.wood(t, 0.6 * v);
      layerN(t + 0.05, 700, 0.22, 0.14 * v, 'lowpass');
    }
  }
};
eventBus.on('audio:event', d => {
  const s = audioMap[d?.name];
  if (!s || AC?.state !== 'running' || !G?.vol) return;
  s.play(AC.currentTime + 0.004, clamp(1.1 - (d.distance || 0) / s.reach, 0.04, 1) * (d.hit_player ? 1.5 : 1));
});
