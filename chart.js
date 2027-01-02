// Slack Water: the body, drawn as a river pilot's chart. A compass behind, and every part stepped inward in bands, the way a
// chart shades from the bank to the channel. Its color is its health, the blue line is magic while
// a Psychic Relay is on the belt, the ring behind is P/S, and the outline is yours.
const CHBODY = [
    {
      legs: 'M62 114Q72 111 81 105Q84.8 122 80 143Q81.5 150 79.5 157Q83 170 77.3 187Q80.5 194 86 199Q85 203.5 69.5 203.5Q66.5 197 68.8 187Q65 172 67 157Q65 150 66.5 143Q61.5 128 62 114.0zM58 114Q48 111 39 105Q35.2 122 40 143Q38.5 150 40.5 157Q37 170 42.7 187Q39.5 194 34 199Q35 203.5 50.5 203.5Q53.5 197 51.2 187Q55 172 53 157Q55 150 53.5 143Q58.5 128 58 114.0z',
      arms: 'M87 46Q95.5 47.5 96.5 58Q96.5 70 97 84Q101.5 97 103 110Q107 118 105.5 126Q101.5 132 98.5 126Q95.5 118 95.5 111Q89.5 99 88 86Q84.5 74 85 63Q87 54 87 46.0zM33 46Q24.5 47.5 23.5 58Q23.5 70 23 84Q18.5 97 17 110Q13 118 14.5 126Q18.5 132 21.5 126Q24.5 118 24.5 111Q30.5 99 32 86Q35.5 74 35 63Q33 54 33 46.0z',
      torso:
        'M52 39.5Q60 43 68 39.5Q80 41 85 46Q84.5 58 81 69Q77.5 78 77.7 88L80.7 103Q71 109 61.5 112L58.5 112Q49 109 39.3 103L42.3 88Q42.5 78 39 69Q35.5 58 35 46Q40 41 52 39.5z',
      head: 'M60 3C70 3 74.5 10 73.5 18C73 24 69 29 66 31L66.5 37Q60 40 53.5 37L54 31C51 29 47 24 46.5 18C45.5 10 50 3 60 3.0z'
    },
    {
      legs: 'M62.1 114Q72.5 111 82 105Q85.3 122 78.6 143Q79.5 150 77.4 157Q79.9 170 74.7 187Q77.3 194 81.9 199Q81 203.5 68 203.5Q65.5 197 67.5 187Q64.3 172 66.3 157Q64.5 150 66 143Q61.5 128 62.1 114.0zM57.9 114Q47.5 111 38 105Q34.7 122 41.4 143Q40.5 150 42.6 157Q40.1 170 45.3 187Q42.7 194 38.1 199Q39 203.5 52 203.5Q54.5 197 52.5 187Q55.7 172 53.7 157Q55.5 150 54 143Q58.5 128 57.9 114.0z',
      arms: 'M83.5 47.5Q90.2 49 90.6 59.5Q90 71.5 91 85.5Q96.2 98.5 99.2 111.5Q102.8 119.5 102 127.5Q98.8 133.5 96.4 127.5Q93.6 119.5 93.3 112.5Q86.9 100.5 84 87.5Q80.2 75.5 81.1 64.5Q83.1 55.5 83.5 47.5zM36.5 47.5Q29.8 49 29.4 59.5Q30 71.5 29 85.5Q23.8 98.5 20.8 111.5Q17.2 119.5 18 127.5Q21.2 133.5 23.6 127.5Q26.4 119.5 26.8 112.5Q33.1 100.5 36 87.5Q39.8 75.5 38.9 64.5Q36.9 55.5 36.5 47.5z',
      torso:
        'M53.3 39.5Q60 43 66.7 39.5Q76.8 41 81 46Q80.8 58 76.2 69Q73.3 78 75.4 88L81.6 103Q71.5 109 61.6 112L58.4 112Q48.5 109 38.4 103L44.6 88Q46.7 78 43.8 69Q39.2 58 39 46Q43.2 41 53.3 39.5z',
      head: 'M60 3.5C69.2 3.5 73.3 10.5 72.4 18.5C72 24.5 68.3 29.5 65.5 31.5L66 37.5Q60 40.5 54 37.5L54.5 31.5C51.7 29.5 48 24.5 47.6 18.5C46.7 10.5 50.8 3.5 60 3.5z'
    }
  ], // him, her
  CHBAND = { head: [7, 14, 22], torso: [9, 19, 30], arms: [4, 8], legs: [5, 11] },
  CHROSE = (() => {
    // --r is the color of the ring, and the ring is P/S
    const q = (r, a) => `${(60 + Math.sin(a) * r).toFixed(1)} ${(76 - Math.cos(a) * r).toFixed(1)}`,
      ray = Array.from({ length: 16 }, (_, i) => `M60 76L${q(52, i * 0.3927)}`).join(''),
      pt = i => `<path d="M${q(52, i * 1.5708)}L${q(38, i * 1.5708 + 0.09)}L${q(38, i * 1.5708 - 0.09)}z"/>`;
    return `<path d="${ray}" stroke-width=".8" stroke-opacity=".4"/><g stroke="none" fill-opacity=".75" style="fill:var(--r)">${[0, 1, 2, 3].map(pt).join('')}</g><circle class="psk" cx="60" cy="76" r="56" stroke-width="12.5"/><circle class="psc" cx="60" cy="76" r="56" stroke-width="8"/>`;
  })(),
  // white, yellow at half, red at a quarter. Below PSCRIT it is dark red and blinks
  PSRING = [
    [1, [255, 255, 255]],
    [0.5, [255, 212, 26]],
    [0.25, [232, 42, 30]]
  ],
  PSCRIT = 0.15,
  psRing = v => {
    const i = v > 0.5 ? 0 : 1,
      [a, c] = PSRING[i],
      [b, d] = PSRING[i + 1],
      t = clamp((a - v) / (a - b), 0, 1);
    return `rgb(${c.map((n, k) => Math.round(n + (d[k] - n) * t))})`;
  },
  chMix = (c, to, a) => `rgb(${c.match(/\d+/g).map((v, i) => Math.round(+v + (to[i] - v) * a))})`,
  CHDK = [16, 12, 12],
  CHLT = [255, 250, 235];
const chPart = (k, d, c, id) => {
  // the middle first, then each band laid round the inside of the edge, the outermost and darkest last
  const N = CHBAND[k],
    M = N.length;
  let s = `<clipPath id="${id}${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${chMix(c, CHLT, 0.14)}"/><g clip-path="url(#${id}${k})" fill="none" stroke-linejoin="round">`;
  for (let i = M - 1; i >= 0; i--)
    s += `<path d="${d}" stroke="${chMix(c, CHDK, i ? 0.26 - (i - 1) * 0.24 : 0.5)}" stroke-width="${N[i]}"/>`;
  return `${s}</g><g fill="none" stroke-linejoin="round"><path d="${d}" stroke="#15110e" stroke-width="4"/><path d="${d}" stroke="${chMix(c, CHLT, 0.35)}" stroke-width="1.5"/></g>`;
};
figure = lab => {
  const id = 'ch' + (figN = (figN + 1) % 999),
    v = G ? clamp((G.ps ?? 100) / 100, 0, 1) : 1,
    mg = G?.relay ? clamp((G.magic || 0) / 100, 0, 1) : -1,
    y = 3 + (1 - mg) * 198,
    P = CHBODY[G?.look?.fem ? 1 : 0],
    low = ['head', 'torso'].some(k => !isWhite(k) && partPc(k) < 0.3),
    tx = k => (isWhite(k) ? (partPc(k) < 0.35 ? '#a5a39f' : '#dcdad5') : partPc(k) < 0.4 ? '#ff7a62' : '#ffe01a'),
    num = (k, at) => `<text x="122" y="${at}" fill="${tx(k)}">${LIMB[k][0][0]}${pcOf(partPc(k))}</text>`,
    B = Object.keys(P)
      .map(k => chPart(k, P[k], partC(k), id))
      .join('');
  return `<svg viewBox="-3 -1 ${lab ? 216 : 126} 208" class="fig${low ? ' low' : ''}" role="img" aria-label="${mg < 0 ? '' : `Magic ${Math.round(mg * 100)}. `}Pain and sanity ${pcOf(v)}%. ${Object.keys(
    LIMB
  )
    .map(k => `${LIMB[k][0]} ${isWhite(k) ? 'sound' : 'injured'} ${pcOf(partPc(k))}`)
    .join(
      ', '
    )}"><g class="psr${v < PSCRIT ? ' crit' : ''}" fill="none" style="--r:${psRing(v)};--d:-${Math.round(performance.now() % 6300)}ms">${CHROSE}</g>${
    mg >= 0
      ? `${B}<path d="M6 ${y.toFixed(1)}H114" stroke="#06101c" stroke-width="7"/><path d="M6 ${y.toFixed(1)}H114" stroke="#2f8cff" stroke-width="4.6"/><path d="M8 ${y.toFixed(1)}H112" stroke="#b9dcff" stroke-width="1.4"/>`
      : B
  }${lab ? `<g font-family="Barlow,sans-serif" font-weight="700" font-size="35" stroke="#0b0909" stroke-width="4.8" paint-order="stroke">${num('head', 36)}${num('torso', 88)}${num('arms', 140)}${num('legs', 192)}</g>` : ''}</svg>`;
};
