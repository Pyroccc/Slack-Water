// Slack Water: the city plan. Troy laid out on the game's street grid, north at the top, with the towns across the river.
// One block is about 280 metres. The river steps west as it runs south, as the real one does, and you can walk its bridges.
const BANK = r => (r < 7 ? 8 : r < 14 ? 7 : r < 21 ? 6 : 5); // first land column on the Troy side
const bankAt = r => BANK(Math.max(0, Math.min(ROWS - 1, r))),
  westAt = r => bankAt(r) - 2; // the west bank ends here
const BRIDGES = [
    ['126th Street Bridge', 1],
    ['112th Street Bridge', 8],
    ['Collar City Bridge', 19],
    ['Green Island Bridge', 22],
    ['Congress Street Bridge', 25],
    ['Menands Bridge', 34]
  ],
  DAMROW = 14;
const isBridge = r => BRIDGES.some(b => b[1] === r),
  landAt = (c, r) => r >= 0 && r < ROWS && c >= 0 && c < COLS && (c < westAt(r) || c >= bankAt(r));
const EW = [
  'Northern Drive',
  '126th Street',
  '124th Street',
  '122nd Street',
  '120th Street',
  '118th Street',
  '116th Street',
  '114th Street',
  '112th Street',
  '110th Street',
  '108th Street',
  '106th Street',
  '104th Street',
  '102nd Street',
  '101st Street',
  'Glen Avenue',
  'Middleburgh Street',
  'Ingalls Avenue',
  'Douw Street',
  'Hoosick Street',
  'Jacob Street',
  'King Street',
  'Federal Street',
  'Fulton Street',
  'Broadway',
  'Congress Street',
  'Ferry Street',
  'Washington Street',
  'Adams Street',
  'Ida Street',
  'Jackson Street',
  'Cross Street',
  'Main Street',
  'Mill Street',
  'Morrison Avenue',
  'Water Street',
  'City line'
];
const NSE = [
  [
    '1st Avenue',
    '2nd Avenue',
    '3rd Avenue',
    '4th Avenue',
    '5th Avenue',
    '7th Avenue',
    '9th Avenue',
    'Gurley Avenue',
    'Oakwood Avenue',
    'Leversee Road',
    'Northern Drive',
    'Plank Road'
  ],
  [
    'River Street',
    'Fourth Street',
    'Fifth Avenue',
    'Sixth Avenue',
    'Eighth Street',
    'Eleventh Street',
    'Fifteenth Street',
    'Burdett Avenue',
    'Tibbits Avenue',
    'Brunswick Avenue',
    'Pinewoods Avenue',
    'Grange Road',
    'Lord Avenue'
  ],
  [
    'First Street',
    'Second Street',
    'Third Street',
    'Fourth Street',
    'Burden Avenue',
    'Stow Avenue',
    'Spring Avenue',
    'Campbell Avenue',
    'Pawling Avenue',
    'Winter Street',
    'Whiteview Road'
  ]
];
const NSW = [
  [
    'Saratoga Avenue',
    'Ontario Street',
    'Mohawk Street',
    'Continental Avenue',
    'Delaware Avenue',
    'Park Avenue',
    'River Road'
  ],
  ['Cohoes Avenue', 'George Street', 'Paine Street', 'Hudson Avenue', 'Tibbits Avenue', 'River Road'],
  ['Seventh Avenue', 'Third Avenue', 'Broadway', 'River Road']
];
const nsAt = (c, r) => {
  if (c >= OLDC) return RUR[c - OLDC];
  const w = westAt(r);
  if (c <= w) return (r < 14 ? NSW[0] : r < 25 ? NSW[1] : NSW[2])[c] || 'River Road';
  if (c < bankAt(r)) return '';
  return (r < 14 ? NSE[0] : r < 29 ? NSE[1] : NSE[2])[c - bankAt(r)] || 'East line';
};
let streetAt = (x, y) => {
  const c = Math.floor((x - OX) / CW),
    r = clamp(Math.floor(y / CH), 0, ROWS),
    q = Math.min(r, ROWS - 1),
    fx_ = x - OX - c * CW,
    fy = y - r * CH,
    a = nsAt(c, q),
    b = EW[r] || '';
  if (c > westAt(q) - (fx_ < ST ? 0 : 1) && c < bankAt(q)) return (BRIDGES.find(k => k[1] === r) || ['The river'])[0];
  return fx_ < ST && fy < ST ? `${b} at ${a}` : fx_ < ST ? a : b;
};
// Three places nobody holds and nobody comes back from often. Best things, worst company.
const SILTS = [
  { id: 'orch', n: 'The Drowned Orchard', c0: 23, r0: 3, c1: 27, r1: 11 },
  { id: 'sink', n: "Haymaker's Sink", c0: 23, r0: 20, c1: 27, r1: 28 },
  { id: 'flat', n: 'The Cinder Flats', c0: 0, r0: 7, c1: 3, r1: 12 }
];
const siltId = (c, r) => SILTS.find(s => c >= s.c0 && c <= s.c1 && r >= s.r0 && r <= s.r1)?.id || '',
  siltAt = (x, y) =>
    SILTS.find(s => x >= s.c0 * CW && x < (s.c1 + 1) * CW && y >= s.r0 * CH && y < (s.r1 + 1) * CH) || null;
const RUR = [
  'Town Office Road',
  'Creek Road',
  'Moonlawn Road',
  'Garfield Road',
  'Tamarac Road',
  'Bald Mountain Road',
  'Town line'
];
const HOODS = [
  ['Oakwood Cemetery', 13, 8, 17, 12],
  ['Frear Park', 14, 15, 18, 18],
  ['Prospect Park', 8, 27, 10, 28],
  ['Beman Park', 12, 21, 13, 22],
  ['RPI campus', 9, 23, 13, 27],
  ['Lansingburgh', 7, 0, 21, 12],
  ['North Central', 6, 13, 11, 18],
  ['Hillside', 8, 19, 11, 22],
  ['Sycaway', 12, 13, 21, 22],
  ['Downtown', 5, 19, 8, 26],
  ['Little Italy', 5, 27, 7, 28],
  ['Eastside', 11, 23, 21, 29],
  ['Albia', 12, 30, 21, 35],
  ['South Troy', 5, 29, 11, 35]
];
const hoodAt = (c, r) => {
    const q = clamp(r, 0, ROWS - 1),
      z = SILTS.find(s => s.id === siltId(c, q));
    return z ? z.n : hoodOf(c, r);
  },
  hoodOf = (c, r) => {
    const q = clamp(r, 0, ROWS - 1);
    if (c >= OLDC) return 'Brunswick';
    if (c < bankAt(q))
      return r < 7 ? 'Waterford' : r < 14 ? 'Van Schaick Island' : r < 25 ? 'Green Island' : 'Watervliet';
    return (HOODS.find(([, a, b, d, e]) => c >= a && c <= d && q >= b && q <= e) || ['North Troy'])[0];
  };
const PLAN = {
  '6,24': 'square',
  '7,27': 'gas',
  '8,24': 'approach',
  '9,24': 'campus',
  '7,26': 'hall',
  '15,22': 'pond',
  '16,16': 'pond',
  '12,29': 'pond',
  '12,24': 'campus',
  '12,25': 'campus',
  '10,23': 'campus',
  '11,23': 'campus',
  '12,23': 'campus',
  '10,26': 'campus',
  '11,26': 'campus',
  '9,23': 'green',
  '9,25': 'park',
  '12,26': 'park',
  '13,24': 'lot',
  '16,10': 'chapel',
  '7,18': 'shell'
};
for (const [c0, r0, c1, r1, k] of [
  [13, 8, 17, 12, 'grave'],
  [14, 15, 18, 18, 'park'],
  [8, 27, 10, 28, 'park'],
  [12, 21, 13, 22, 'park']
])
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) PLAN[c + ',' + r] ??= k;
// real places, put on the block that comes closest on this grid
Object.assign(PLAN, {
  '5,23': 'lm:sam',
  '5,26': 'lm:library',
  '7,24': 'lm:theatre',
  '6,25': 'lm:court',
  '5,25': 'lm:sage',
  '5,27': 'lm:wash',
  '9,29': 'lm:falls',
  '10,32': 'lm:burden',
  '13,11': 'lm:samgrave',
  '14,30': 'lm:willard',
  '6,19': 'lm:cluett',
  '7,7': 'lm:melville',
  '2,28': 'lm:arsenal',
  '3,2': 'lm:flight',
  '5,5': 'lm:peebles',
  '0,2': 'den:under:0',
  '1,2': 'den:under:1',
  '24,15': 'den:raw:0',
  '25,15': 'den:raw:1',
  '24,24': 'mall',
  '25,7': 'barn',
  '23,15': 'farm',
  '25,17': 'mall',
  '26,22': 'mire',
  '26,9': 'mire'
});
const LANDMARKS = [
  // found by walking up to them
  ['Monument Square', 6, 24],
  ['EMPAC', 10, 25],
  ['RPI campus', 11, 23],
  ['The Approach', 8, 24],
  ['Old gasholder house', 7, 27],
  ['Troy Music Hall', 7, 26],
  ['Oakwood Chapel', 16, 10],
  ['Prospect Park', 9, 27],
  ['Frear Park', 16, 16],
  ['Uncle Sam statue', 5, 23],
  ['Hart Memorial Library', 5, 26],
  ["Proctor's Theatre", 7, 24],
  ['County Courthouse', 6, 25],
  ['Russell Sage College', 5, 25],
  ['Washington Park', 5, 27],
  ['Poesten Kill High Falls', 9, 29],
  ['Burden Pond', 10, 32],
  ["Uncle Sam's grave", 13, 11],
  ['Emma Willard School', 14, 30],
  ['Cluett collar works', 6, 19],
  ['The old Collar Works', 7, 18],
  ['Melville House', 7, 7],
  ['Watervliet Arsenal', 2, 28],
  ['Waterford Flight', 3, 2],
  ['Peebles Island', 5, 5],
  ['Drowned strip mall', 24, 24],
  ['The cider barn', 25, 7],
  ['Grange farm', 23, 15],
  ['Plank Road plaza', 25, 17]
];
function planAt(c, r) {
  // what stands on an ordinary block, by neighbourhood
  if (c >= OLDC && r !== 29 && r !== 33) {
    const z = siltId(c, r);
    return pickS(
      z === 'orch'
        ? ['orchard', 'orchard', 'orchard', 'mire', 'barn', 'farm', 'field']
        : z === 'sink'
          ? ['field', 'field', 'mire', 'barn', 'farm', 'woods', 'shell']
          : c === OLDC
            ? ['green', 'field', 'farm', 'woods', 'store', 'lot', 'barn']
            : ['field', 'field', 'woods', 'woods', 'orchard', 'farm', 'barn', 'green', 'pond']
    );
  }
  const h = hoodOf(c, r),
    off = c - bankAt(r);
  if (off >= 0 && (r === 29 || r === 33)) return 'creek'; // Poesten Kill and Wynants Kill
  if (off === 0 && ((r >= 13 && r <= 18) || r >= 30)) return 'factory';
  if (off === 0) return pickS(['row', 'store', 'lot', 'green', 'factory']);
  if (c === westAt(r) - 1) return pickS(['factory', 'factory', 'lot', 'green', 'tene', 'shell']);
  return pickS(
    {
      Lansingburgh:
        c > 13
          ? ['green', 'green', 'park', 'woods', 'lot', 'shell', 'tene']
          : ['row', 'row', 'row', 'tene', 'tene', 'store', 'shell', 'lot', 'green'],
      'North Central': ['row', 'row', 'factory', 'shell', 'tene', 'lot'],
      Downtown: ['row', 'row', 'row', 'store', 'store', 'tene', 'shell'],
      'Little Italy': ['row', 'row', 'store', 'tene'],
      'South Troy': ['row', 'row', 'factory', 'factory', 'shell', 'tene', 'lot'],
      Hillside: ['row', 'tene', 'green', 'shell', 'store'],
      'RPI campus': ['campus', 'park', 'tene'],
      Waterford: ['row', 'tene', 'green', 'woods', 'store'],
      'Van Schaick Island': ['green', 'woods', 'park', 'factory', 'tene'],
      'Green Island': ['row', 'tene', 'factory', 'shell', 'store', 'lot'],
      Watervliet: ['row', 'tene', 'factory', 'shell', 'store', 'lot']
    }[h] || ['row', 'tene', 'green', 'green', 'park', 'woods', 'shell', 'lot']
  );
}
const okN = (c, r) => {
  if (r < 0 || r > ROWS || c < 0 || c > COLS) return false;
  const q = Math.min(r, ROWS - 1);
  return c <= westAt(q) || c >= bankAt(q) || (r < ROWS && isBridge(r));
};
