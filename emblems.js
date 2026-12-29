// Slack Water: faction emblems, drawn from shapes that work both as SVG (menus) and on canvas (walls, floors, map).
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const EK = '#0b090a',
  EP = '#cdbfa2';
const flipX = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${+(100 - x).toFixed(2)} ${y}`),
  pairOf = (d, ...r) => [
    [d, ...r],
    [flipX(d), ...r]
  ]; // half a beast, and the other half
const EMB = {
  pick: { beast: 'Magpie', why: 'It keeps what shines.' },
  lock: { beast: 'Heron', why: 'It stands in the river and waits.' },
  cord: { beast: 'Watchdog', why: 'Nine posts, one line, no relief.' },
  surv: { beast: 'Lamp moth', why: 'It goes toward the light anyway.' },
  whel: { beast: 'Mule', why: 'What the city worked to death.' },
  coll: { beast: 'Paper wasp', why: 'White collar, sharp end.' },
  meri: { beast: 'River pike', why: 'Everything it finds is dinner.' },
  calm: { beast: 'Still eel', why: 'A circle with no current in it.' },
  under: { beast: 'The swallowing eye', why: 'It watches the candle go under.' },
  raw: { beast: 'Crossed bolts and a snare', why: 'Water on one side, hay on the other, and a wire across the gap.' }
};
// unit patches: an outline, a field, an edge and a few flat pieces, the way real ones are sewn
const SEWN = {
  // s: outline, f: field, e: edge thread, a: what is sewn on it
  pick: {
    s: 'M8 7H92V50C92 74 74 88 50 97C26 88 8 74 8 50Z',
    f: '#4a3a24',
    e: '#b08a4a',
    a: [
      ['M8 7H92V24H8Z', '#15110f'],
      ['M8 23H92V26.500H8Z', '#b08a4a'],
      [dot(24, 15.5, 3.4), '#b08a4a'],
      [dot(50, 15.5, 3.4), '#b08a4a'],
      [dot(76, 15.5, 3.4), '#b08a4a'],
      [
        'M23 41C27 34 36 32 42 37C50 41 60 46 66 55L88 78L83 82L64 69C54 72 43 70 37 62C32 56 33 50 31 46L15 45Z',
        '#0f0d0d'
      ],
      ['M36 54C42 56 50 62 60 67C51 70 42 67 38 61C36 58 36 56 36 54Z', '#cfc5ae'],
      ['M43 45C52 46 60 52 65 59C57 58 48 54 43 45Z', '#cfc5ae'],
      ['M66 57L86 77L84 79L63 63Z', '#2c4a4c'],
      [dot(31.5, 40, 1.9), '#c9a04e'],
      ['M47 69V80M53 70V80M43 81H51M50 81H58', '', '#0f0d0d', 2.4],
      ['M17 47V66M17 60H23M17 65H25', '', '#c9a04e', 2.8],
      ['M17 45a5 5 0 1 0 .1 0Z', '', '#c9a04e', 2.6]
    ]
  },
  lock: {
    s: 'M14 5H86Q92 5 92 11V66C92 84 74 95 50 95C26 95 8 84 8 66V11Q8 5 14 5Z',
    f: '#1f3a44',
    e: '#8c9aa0',
    a: [
      ['M8 70Q18 64 29 70T50 70T71 70T92 70V96H8Z', '#5f93a3'],
      ['M8 78Q18 72 29 78T50 78T71 78T92 78V84Q82 90 71 84T50 84T29 84T8 84Z', '#1f3a44'],
      ['M46 81V60M56 79V60M46 70L50 66', '', '#0f1214', 2.4],
      ['M34 47C40 38 56 37 66 45L82 62L68 60C58 66 44 64 38 57C35 53 33 50 34 47Z', '#aeb9b8'],
      ['M50 45C60 46 68 52 82 62L68 60C58 60 52 54 50 45Z', '#3d5b66'],
      ['M39 52C30 47 34 38 41 33C47 28 46 21 39 19', '', '#aeb9b8', 6],
      ['M42 14C36 12 31 15 30 19L10 27L32 25C38 26 44 22 42 14Z', '#aeb9b8'],
      ['M30 19.500L9 27.500L32 25Z', '#b98a3a'],
      ['M34 15C42 11 50 14 59 21C50 20 43 20 37 18Z', '#0f1214'],
      [dot(35.5, 19, 1.5), '#0f1214']
    ]
  },
  cord: {
    s: dot(50, 50, 45),
    f: '#3a4128',
    e: '#77734a',
    a: [
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
        const a = ((-162 + i * 18) * Math.PI) / 180,
          x = 50 + Math.cos(a) * 33.5,
          y = 52 + Math.sin(a) * 33.5;
        return [
          'M' +
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
              .map(k => {
                const r = k % 2 ? 1.7 : 4.2,
                  b = -1.571 + k * 0.6283;
                return `${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)}`;
              })
              .join('L') +
            'Z',
          '#b8a45c'
        ];
      }),
      [
        'M67 84C71 72 70 62 66 54L69 30L56 41C48 40 42 43 38 49L20 57C17 59 18 65 22 66L35 68C38 72 42 73 45 72L43 86Q55 90 67 84Z',
        '#0e0e0c'
      ],
      ['M66 35L64 48L58 43Z', '#5b5b38'],
      ['M37 53L44 51L43 55L38 56Z', '#d8c264'],
      ['M22 63L38 62', '', '#5b5b38', 1.8],
      ['M44 74L68 68L69 74L44 81Z', '#7d2a1c'],
      ['M50 47C56 50 60 58 58 66', '', '#5b5b38', 2]
    ]
  },
  surv: {
    s: 'M50 2L96 50L50 98L4 50Z',
    f: '#2c2440',
    e: '#8a7bb0',
    a: [
      [dot(50, 44, 20), '#b8892c'],
      [dot(50, 44, 15), '#d9b04a'],
      ...pairOf('M48 42C40 28 28 27 14 41C18 44 20 48 20 52C28 55 40 56 48 51Z', '#c2b8d6'),
      ...pairOf('M48 51C38 55 32 58 31 66L38 66L41 75C46 70 48 62 49 56Z', '#8a7bb0'),
      ...pairOf('M44 43C38 35 30 34 20 41', '', '#5a4c80', 2.2),
      [dot(33, 44, 4), '#1a1428'],
      [dot(67, 44, 4), '#1a1428'],
      [dot(33, 44, 1.7), '#d9b04a'],
      [dot(67, 44, 1.7), '#d9b04a'],
      ['M50 34C54 34 55 38 54 41L55 54L50 74L45 54L46 41C45 38 46 34 50 34Z', '#15101f'],
      ['M48 35C46 28 43 25 38 24M52 35C54 28 57 25 62 24', '', '#15101f', 2.2],
      ['M46.500 48H53.500M46.500 54H53.500M47.500 60H52.500', '', '#8a7bb0', 1.8],
      ['M36 80H64M43 85.500H57', '', '#c2b8d6', 2.4]
    ]
  },
  whel: {
    s:
      'M' +
      Array.from({ length: 48 }, (_, i) => {
        const a = ((i + 0.5) / 48) * 6.28318,
          r = i % 4 < 2 ? 47.5 : 41;
        return `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`;
      }).join('L') +
      'Z',
    f: '#5e2f1a',
    e: '#8c5f34',
    a: [
      [dot(50, 50, 36), '#17110e'],
      [dot(50, 50, 33), '#7a3d20'],
      [
        'M36 78C38 68 38 60 34 53C28 44 26 32 25 17C33 20 37 27 39 34L42 33C41 26 43 18 48 12C51 20 51 28 49 34C56 38 62 45 67 53L77 63C80 67 77 73 72 74L63 73C58 71 55 68 52 67C52 72 53 77 55 82Q45 85 36 78Z',
        '#14100f'
      ],
      ['M29 24C33 28 35 33 36 38L33 40C31 35 29 30 29 24Z', '#8a7a62'],
      ['M50 44L57 47L52 49Z', '#d98a3a'],
      [dot(73, 67, 1.6), '#8a7a62'],
      ['M66 72L76 70', '', '#8a7a62', 1.6],
      ['M43 36L55 65M38 57C44 60 50 60 56 57', '', '#b5653c', 2.6],
      [dot(44, 59, 2.8), '', '#c9b48a', 1.6]
    ]
  },
  coll: {
    s: 'M50 3L91 26.500V73.500L50 97L9 73.500V26.500Z',
    f: '#1b1c1f',
    e: '#b9b4a6',
    a: [
      ['M9 62L50 38L91 62V73.500L50 50L9 73.500Z', '#b9b4a6'],
      ...pairOf('M46 40C36 24 24 19 13 27C17 38 30 47 45 47Z', '#8d979a'),
      ...pairOf('M46 46C35 46 26 50 23 57C32 60 41 55 47 50Z', '#5f696d'),
      ...pairOf('M44 42C35 34 27 29 18 28', '', '#1b1c1f', 1.5),
      ['M50 54C61 57 61 74 50 92C39 74 39 57 50 54Z', '#c08a22', '#0d0d0e', 2.4],
      [
        'M41.500 62Q50 66 58.500 62L58.700 67.500Q50 71.500 41.300 67.500ZM42.500 73Q50 77 57.500 73L55.500 78.500Q50 81.500 44.500 78.500Z',
        '#0d0d0e'
      ],
      ['M50 36C57 37 58 48 50 54C42 48 43 37 50 36Z', '#0d0d0e'],
      ['M43 26C43 20 57 20 57 26C57 32 54 36 50 37C46 36 43 32 43 26Z', '#c08a22', '#0d0d0e', 2],
      ...pairOf('M44 25L48.500 29L45.500 31.500Z', '#0d0d0e'),
      ['M46 21C44 15 40 13 36 14M54 21C56 15 60 13 64 14', '', '#c08a22', 2.2]
    ]
  },
  meri: {
    s: 'M50 2C62 14 82 38 90 62C80 72 72 80 68 97H32C28 80 20 72 10 62C18 38 38 14 50 2Z',
    f: '#6e1f18',
    e: '#9c8259',
    a: [
      ['M15 58L50 46L85 58L82 66L50 55L18 66Z', '#17100f'],
      [
        'M50 11C55 20 60 30 60 44C60 56 57 66 54 74L64 88L50 82L36 88L46 74C43 66 40 56 40 44C40 30 45 20 50 11Z',
        '#cbbd9c',
        '#17100f',
        2.6
      ],
      ...pairOf('M40 42L29 53L41 53Z', '#cbbd9c', '#17100f', 2),
      ['M50 13C53 20 55 27 55 33L50 38L45 33C45 27 47 20 50 13Z', '#17100f'],
      ['M47.500 22L50 25L52.500 22M46.500 28L50 32L53.500 28', '', '#cbbd9c', 1.6],
      ...pairOf('M42.500 37L47 40L43 42Z', '#c9862c'),
      ['M50 45V72M44 49L50 53L56 49M44 57L50 61L56 57M46 65L50 69L54 65', '', '#17100f', 1.9]
    ]
  },
  calm: {
    s: 'M31 4H69L96 31V69L69 96H31L4 69V31Z',
    f: '#17322d',
    e: '#6f9c8c',
    a: [
      ['M30 50H70M34 57H66M39 64H61', '', '#6f9c8c', 3.2],
      ['M50 25C57 34 60 39 57.500 43.500A8.500 8.500 0 0 1 42.500 43.500C40 39 43 34 50 25Z', '#c7b36a'],
      ['M38 21A31.500 31.500 0 1 0 66 23', '', '#0b1413', 14.5],
      ['M38 21A31.500 31.500 0 1 0 66 23', '', '#5d9484', 9.6],
      ['M36.500 25.500A27.500 27.500 0 1 0 67.500 28', '', '#a9c9b6', 2.4],
      [
        'M33 28C30 19 37 11.500 48 11.500C59 11.500 69 15 77 22.500L74 25L58 23L71 28.500C62 31.500 49 31 42 29Z',
        '#5d9484',
        '#0b1413',
        2.4
      ],
      [dot(49, 17.5, 2.1), '#0b1413'],
      [dot(49, 17.5, 0.9), '#c7b36a']
    ]
  },
  under: {
    s: 'M4 7H96L50 97Z',
    f: '#120c0d',
    e: '#8c1d18',
    a: [
      ['M14 13H86L80 25H20Z', '#8c1d18'],
      ['M22 29H78L74.500 36H25.500Z', '#5c1412'],
      ['M20 45Q50 16 80 45Q50 72 20 45Z', '#c8b48e', '#120c0d', 3],
      [dot(50, 44, 13), '#a3221c', '#120c0d', 2],
      ['M50 30C55 38 55 50 50 58C45 50 45 38 50 30Z', '#120c0d'],
      ['M50 36C52 40 52 44 50 47C48 44 48 40 50 36Z', '#e0a23a'],
      ['M34 65Q42 60 50 65T66 65M39 73Q44.500 69 50 73T61 73M44 81Q47 78.500 50 81T56 81', '', '#8c1d18', 3]
    ]
  },
  raw: {
    s: 'M8 5H92L88 44C86 66 72 82 50 97C28 82 14 66 12 44Z',
    f: '#1c1512',
    e: '#8a4316',
    a: [
      ['M0 0L0 100L50 100L50 0Z', '#1f3a38'],
      ['M100 0L100 100L50 100L50 0Z', '#7a5a26'],
      ['M44 0L56 0L56 100L44 100Z', '#120d0b'],
      ['M50 25A22 22 0 1 0 50.200 25Z', '', '#120d0b', 9.5],
      ['M50 25A22 22 0 1 0 50.200 25Z', '', '#c9bc9b', 4.6],
      ['M50 25L50 0', '', '#120d0b', 9],
      ['M50 25L50 0', '', '#c9bc9b', 4.2],
      ...pairOf('M28 73L69 27', '', '#120d0b', 11),
      ...pairOf('M28 73L69 27', '', '#b99a6a', 5.6),
      ...pairOf('M80 14L77 35L61 21Z', '#d2d6d0', '#120d0b', 3),
      ...pairOf('M38 60L24 62L18 77L33 74Z', '#c75a16', '#120d0b', 3),
      ['M42 47L50 39L58 47L50 55Z', '#e07a2a', '#120d0b', 3]
    ]
  }
};
for (const f in SEWN) Object.assign(EMB[f], SEWN[f]);
const deepCol = (h, k = 0.3) => {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  return (
    '#' +
    c
      .map(v =>
        Math.round(v * k + 6)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}; // the color of a faction with the lights off
let emblem = (f, cls = 'emb') =>
  `<svg class="${cls}" viewBox="-3 -3 106 106" aria-hidden="true"><clipPath id="sw_${f}"><path d="${EMB[f].s}"/></clipPath><path d="${EMB[f].s}" fill="${EMB[f].f}"/><g clip-path="url(#sw_${f})">${EMB[f].a.map(([d, c, s, w]) => `<path d="${d}" fill="${c || 'none'}"${s ? ` stroke="${s}" stroke-width="${c ? w * 2 : w}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"` : ''}/>`).join('')}</g><path d="${EMB[f].s}" fill="none" stroke="${EMB[f].e}" stroke-width="5" stroke-linejoin="round"/></svg>`;
function stampEmblem(g, f, x, y, size, bare) {
  const E = EMB[f],
    P = (E.P ??= [new Path2D(E.s), E.a.map(q => new Path2D(q[0]))]);
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(size / 106, size / 106);
  g.translate(3, 3);
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = E.f;
  g.fill(P[0]);
  g.save();
  g.clip(P[0]);
  E.a.forEach(([, c, s, w], i) => {
    if (s) {
      g.strokeStyle = s;
      g.lineWidth = c ? w * 2 : w;
      g.stroke(P[1][i]);
    }
    if (c) {
      g.fillStyle = c;
      g.fill(P[1][i]);
    }
  });
  g.restore();
  g.strokeStyle = E.e;
  g.lineWidth = 5;
  g.stroke(P[0]);
  g.restore();
}
