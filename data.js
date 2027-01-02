// Slack Water: world data. Everything the game knows about people, things and places.
const FACTIONS = {
  pick: {
    name: 'River Street Pickers',
    col: '#c9a26b',
    base: [19, 32],
    hq: 'The Arcade, Albia',
    lead: 'Dot Verhoeven',
    short: 'Free scavengers. Everyone trades here.',
    lore: 'River Street sold antiques before the Stand, and its dealers knew one thing better than anyone: what an odd object is worth. When the evacuation buses left, a dozen of them stayed to guard their stock. Within a month they were buying drift out of coat pockets. Then the water beside River Street started answering back at night, so they loaded the stock onto hand carts and pushed it uphill to Albia, street sign and all. The Rawbone had just walked out of those woods, and the camp they left behind was dry. Pickers have no uniform and one law: a price agreed is a price paid.'
  },
  lock: {
    name: 'The Lockkeepers',
    col: '#5f93a3',
    base: [6, 14],
    hq: 'Federal Lock and Dam',
    lead: 'Chief Operator Ansel Roy',
    short: 'Dam crew who never left their shift.',
    lore: 'The night crew at the dam watched the river gauge climb, stop, and stay. They have logged it every fifteen minutes since. They believe the gates are the only thing between the Stand and Albany, and they may be right: the one time a gate was opened, Green Island lost an hour nobody can account for.'
  },
  cord: {
    name: 'Ninth Cordon',
    col: '#7f8a5a',
    base: [1, 22],
    hq: 'Green Island Bridge checkpoint',
    lead: 'Major Teresa Quill',
    short: 'Soldiers holding a line with no relief date.',
    lore: 'Raised in nine days from reservists, bridge police and corrections officers, the Ninth was told it would hold the perimeter for two weeks. Its orders have been renewed by fax ever since. Half the battalion has family inside the line. They shoot at people carrying drift out, and look away from people carrying food in.'
  },
  surv: {
    name: 'The Hill Survey',
    col: '#8f7fc0',
    base: [10, 24],
    hq: 'RPI campus and EMPAC',
    lead: 'Dr. Imogen Pell',
    short: 'Stranded researchers mapping the Stand.',
    lore: 'Forty-one graduate students and three professors refused evacuation because their instruments were still running. The Survey named the snags, drew the first safe routes and buried nineteen of its own. It publishes everything it learns by shortwave, free, every Sunday. It is always out of batteries.'
  },
  whel: {
    name: 'The Wheelwrights',
    col: '#b5653c',
    base: [6, 30],
    hq: 'Burden Ironworks, South Troy',
    lead: 'Big Marguerite Kearns',
    short: 'Metalworkers. They make what the city cannot buy.',
    lore: 'South Troy once made horseshoes by the million beside a water wheel sixty feet across. The Wheelwrights are laid-off machinists, welders and one farrier who relit a furnace there the first winter to stay warm. Now they rebuild guns, plate coats and pumps. They want the wheel turning again, and they need the river to move for that.'
  },
  coll: {
    name: 'The Detachables',
    col: '#e9e4d8',
    base: [15, 17],
    hq: 'The Shacks, Frear Park',
    lead: 'Starch',
    short: 'Raiders in white paper collars, burned out and living in the park.',
    lore: 'Prisoners on a transport bus that stalled in the Stand broke into the old Collar Works in North Troy. Inside were crates of stiff white collars and a few old hands who had never stopped running the machines. The collars went on as a joke, the joke became a rank system, and the convicts learned to cut, stitch and starch. They also robbed everyone within a mile. By the first hard frost the Lockkeepers and the Pickers had had enough: they closed River Street at both ends and burned them out in one night. The Detachables carried what they could uphill, mostly sewing machines and starch kettles, to Frear Park, where there was nothing but golf greens and cold ground. So they boiled canvas in starch until it stood up like plank, laced it to scrap boards, and called it a town. Anyone can still quit by leaving the collar on the table. Nobody checks why.'
  },
  meri: {
    name: 'Meridian Recovery',
    col: '#d2553f',
    base: [7, 34],
    hq: 'The South End Depot',
    lead: 'Site Director Colm Adair',
    short: 'Contractors buying the disaster in bulk.',
    lore: 'Meridian won the cleanup contract, then quietly amended it so that anything recovered belongs to Meridian. Its crews are well fed, well armed and paid by weight. Staff sign a form saying that drift has no proven effects. Staff are also not allowed to keep any in their bunks.'
  },
  calm: {
    name: 'The Becalmed',
    col: '#74b8a4',
    base: [14, 9],
    hq: 'Oakwood Cemetery',
    lead: 'Sister Low Water',
    short: 'They think the river stopped out of mercy.',
    lore: 'A grief support group met on Tuesdays near Oakwood. On the night of the Stand, each member heard the person they had lost, clearly, for eleven minutes. They moved into the cemetery the next day. The Becalmed are gentle until someone tries to restart the river, because they are sure what happens to the voices when it moves.'
  }
};
const FK = Object.keys(FACTIONS);
// the outcasts: nobody can join them, and they fight everyone
const OUT = ['under', 'raw'],
  isOut = f => f === 'under' || f === 'raw';
Object.assign(FACTIONS, {
  under: {
    name: 'The Undertow',
    col: '#a3221c',
    base: [0, 2],
    hq: 'The flooded locks, Waterford',
    lead: 'Mother Slack',
    short: 'They feed people to the river.',
    out: 1,
    lore: 'The first of them were the ones who walked into the Hudson the night it stopped, and walked out again on the wrong day. They say the Stand is the river holding its breath, and that it will breathe out when it has been given enough. They keep the lock gates at Waterford shut and the chambers full, and they do not waste bullets on anyone who can still be carried to the water.'
  },
  raw: {
    name: 'The Rawbone',
    col: '#c75a16',
    base: [24, 15],
    hq: 'The Gap, Moonlawn Road',
    lead: 'Old Tine',
    short: 'They live between two bad fields, on purpose.',
    out: 1,
    lore: "Hunters, runaways and two whole families from Albia who refused every faction in the first winter. Powder ran out, so they went back to string and steel. When the Albia woods were hunted empty they walked east and settled the one strip of farmland that lies between the Drowned Orchard and Haymaker's Sink. Things wander out of both. The Rawbone string wire across the gap and wait. They wear what they catch, creatures and people both, and mark their ground with bone and orange rag. They have no quarrel with the Stand. They think it is the best hunting there has ever been."
  }
});
const REL = {
  // -1 fight on sight, 0 wary, 1 friendly
  // everyone has two or three friends and two or three enemies, except the Detachables and Meridian, who have one friend each and most of the city against them
  pick: { lock: 1, surv: 1, calm: 1, whel: 0, cord: 0, coll: -1, meri: -1 },
  lock: { pick: 1, cord: 1, whel: 1, surv: 0, calm: -1, coll: -1, meri: -1 },
  cord: { lock: 1, meri: 1, calm: 1, whel: 0, pick: 0, coll: -1, surv: -1 },
  surv: { pick: 1, whel: 1, lock: 0, calm: 0, cord: -1, coll: -1, meri: -1 },
  whel: { lock: 1, surv: 1, coll: 1, pick: 0, cord: 0, calm: -1, meri: -1 },
  coll: { whel: 1, calm: 0, pick: -1, lock: -1, cord: -1, surv: -1, meri: -1 },
  meri: { cord: 1, pick: -1, lock: -1, surv: -1, whel: -1, coll: -1, calm: -1 },
  calm: { pick: 1, cord: 1, surv: 0, coll: 0, lock: -1, whel: -1, meri: -1 }
};
const relOf = (a, b) => (a === b ? 1 : isOut(a) || isOut(b) ? -1 : (REL[a]?.[b] ?? 0));

const SNAGS = {
  under: {
    name: 'Undertow',
    col: '#2f6f78',
    r: 95,
    drift: ['plumb', 'cork'],
    text: 'Dry pavement with a river current in it. It drags you to the middle and squeezes. Enter from the edge at a run and leave at an angle.'
  },
  press: {
    name: 'Collar Press',
    col: '#c24a3a',
    r: 78,
    drift: ['starch', 'rivet'],
    text: 'Something the size of a room slams flat every few seconds. Its shadow darkens just before it lands. Move right after the slam.'
  },
  jar: {
    name: 'Bell Jar',
    col: '#dfe6ea',
    r: 85,
    drift: ['hush', 'pane'],
    text: 'A dome with no sound and little air. Guns will not fire inside. You have about four seconds of breath.'
  },
  loom: {
    name: 'The Loom',
    col: '#e7d7a8',
    r: 90,
    drift: ['bobbin', 'selvage'],
    text: 'Threads too fine to see, strung at knee height. They only cut fast things. Walk: push the stick halfway, or hold {walk}.'
  },
  shift: {
    name: 'Second Shift',
    col: '#a08bd0',
    r: 100,
    drift: ['punch', 'whistle'],
    text: 'A copy of you clocks in and repeats your steps a couple of seconds late. It burns to touch. Never double back.'
  },
  high: {
    name: 'High Water',
    col: '#3f8a86',
    r: 105,
    drift: ['cork', 'gauge'],
    text: 'A memory of flood that rises and falls by the clock. Safe when it is out, heavy with silt when it is in.'
  },
  lamp: {
    name: 'Lamplighter',
    col: '#6fb6ff',
    r: 60,
    drift: ['wick', 'pane'],
    text: 'A gas lamp that was removed in 1920. Step under it and it sets you down at the edge of the nearest other snag, scorched. Throw scrap at it and it goes out for three seconds.'
  },
  gyre: {
    name: 'The Gyre',
    col: '#9a8fc4',
    r: 118,
    drift: ['plumb', 'whistle'],
    text: 'A whirl of rubbish with nothing in the middle. It pulls harder the longer you stay, then crushes and throws you. Scrap makes it spit out its catch and go slack for fourteen seconds.'
  },
  volt: {
    name: 'Live Wire',
    col: '#8fc8ff',
    r: 25,
    drift: ['gauge', 'rivet'],
    text: 'A cable that is not there any more, still carrying. They stand in clusters about as big as you are. Throw scrap at one and the whole cluster goes off, and stays dead until the next Turn.'
  },
  gust: {
    name: 'Updraft',
    col: '#dfe8e6',
    r: 26,
    drift: ['hush', 'cork'],
    text: 'A chimney of wind with no chimney. It picks you up and puts you down somewhere worse. One piece of scrap spends it until the next Turn.'
  },
  ember: {
    name: 'Pilot Light',
    col: '#ff9a4c',
    r: 26,
    drift: ['wick', 'starch'],
    text: 'A small blue flame at ankle height that is waiting for gas. It gets it when you step close. Scrap sets it off from a distance, and it stays out until the next Turn.'
  },
  hollow: {
    name: 'Hollow',
    col: '#c9c6e6',
    r: 25,
    drift: ['breath'],
    text: 'A gap about your size, in clusters. It does nothing to your body. It wears down your P/S for as long as you stand in it. Scrap breaks it until the next Turn.'
  },
  quiet: {
    name: 'The Quiet',
    col: '#8f8cb8',
    r: 150,
    drift: ['breath'],
    text: 'Color and sound go out of the street. It only takes your P/S, a little at the edge and a lot in the middle, and it will kill you if you stay. Scrap opens it for twelve seconds. Something lives near it.'
  }
};

const DRIFT = {
  // good and bad effects per tempering level
  breath: {
    name: 'Held Breath',
    d: 'Somebody took it in and never let it go. It steadies you.',
    fx: { calm: 0.1, stam: -4 }
  },
  plumb: { name: 'Plumb Tear', d: 'A lead drop that always hangs toward the river.', fx: { carry: 6, speed: -3 } },
  cork: { name: 'Stubborn Cork', d: 'Cannot be pushed under water, or down stairs.', fx: { stam: 12, armor: -2 } },
  starch: { name: 'Stiff Starch', d: 'A paste that hardens a moment before impact.', fx: { armor: 6, stam: -5 } },
  rivet: { name: 'Hot Rivet', d: 'Still glowing from 1887.', fx: { regen: 0.12, thirst: 0.15 } },
  hush: { name: 'Hush', d: 'A pebble of missing sound.', fx: { stealth: 14, env: -3 } },
  pane: { name: 'Weeping Pane', d: 'Window glass, always raining on the far side.', fx: { silt: 0.22, armor: -2 } },
  bobbin: { name: 'Red Bobbin', d: 'The thread has no end. People have checked.', fx: { bleed: 0.35, carry: -2 } },
  selvage: { name: 'Selvage', d: 'A cloth edge that will not fray or cut.', fx: { env: 9, speed: -2 } },
  punch: { name: 'Punch Card', d: 'Stamped with your name and tomorrow.', fx: { speed: 5, hunger: 0.15 } },
  whistle: {
    name: 'Shift Whistle',
    d: 'Blown once, far off, whenever you tire.',
    fx: { stam: 8, regen: 0.05, stealth: -6 }
  },
  gauge: { name: 'Lying Gauge', d: 'A brass needle that is wrong in your favour.', fx: { env: 7, silt: -0.05 } },
  wick: { name: 'Cold Wick', d: 'Lights everything, warms nothing.', fx: { regen: 0.08, env: 5, bleed: -0.1 } }
};
const FXN = {
  carry: 'Carry kg',
  speed: 'Speed %',
  stam: 'Stamina',
  armor: 'Armor',
  regen: 'Healing/s',
  thirst: 'Thirst rate',
  hunger: 'Hunger rate',
  stealth: 'Quiet',
  env: 'Snag resist',
  silt: 'Silt shed/s',
  bleed: 'Clotting',
  calm: 'P/S back/s'
};

const CAL = { 38: '.38', 9: '9mm', 12: '12 ga', 30: '.30', 556: '5.56', 308: '.308' };
const GUNS = {
  // g: repair grade 1-4
  tender: {
    name: 'Lock-tender revolver',
    cal: '38',
    g: 1,
    dmg: 26,
    rate: 0.38,
    mag: 6,
    spread: 0.05,
    range: 430,
    kg: 1.1,
    val: 380,
    len: 12
  },
  kestrel: {
    name: 'Kestrel 9 pistol',
    cal: '9',
    g: 1,
    dmg: 19,
    rate: 0.2,
    mag: 15,
    spread: 0.06,
    range: 420,
    kg: 0.9,
    val: 520,
    len: 11
  },
  stoop: {
    name: 'Stoop shotgun',
    cal: '12',
    g: 1,
    dmg: 12,
    pel: 8,
    rate: 0.8,
    mag: 2,
    spread: 0.17,
    range: 300,
    kg: 2.9,
    val: 600,
    len: 18
  },
  taconic: {
    name: 'Taconic lever rifle',
    cal: '30',
    g: 2,
    dmg: 68,
    rate: 0.85,
    mag: 7,
    spread: 0.02,
    range: 720,
    kg: 3.2,
    val: 1500,
    len: 24
  },
  shuttle: {
    name: 'Shuttle submachine gun',
    cal: '9',
    g: 2,
    dmg: 17,
    rate: 0.085,
    mag: 30,
    spread: 0.09,
    range: 400,
    kg: 2.8,
    val: 1700,
    auto: 1,
    len: 17
  },
  sexton: {
    name: 'Sexton pump gun',
    cal: '12',
    g: 2,
    dmg: 13,
    pel: 9,
    rate: 0.62,
    mag: 6,
    spread: 0.13,
    range: 340,
    kg: 3.4,
    val: 1900,
    len: 22
  },
  ninth: {
    name: 'Ninth-issue carbine',
    cal: '556',
    g: 3,
    dmg: 29,
    rate: 0.11,
    mag: 30,
    spread: 0.045,
    range: 580,
    kg: 3.1,
    val: 4200,
    auto: 1,
    len: 22
  },
  ridge: {
    name: 'Ridgeline bolt rifle',
    cal: '308',
    g: 3,
    dmg: 95,
    rate: 1.25,
    mag: 5,
    spread: 0.008,
    range: 820,
    kg: 4.3,
    val: 5200,
    len: 28
  },
  adair: {
    name: 'Meridian contract rifle',
    cal: '556',
    g: 4,
    dmg: 34,
    rate: 0.09,
    mag: 40,
    spread: 0.03,
    range: 640,
    kg: 3.6,
    val: 9500,
    auto: 1,
    len: 24
  },
  flywheel: {
    name: 'Flywheel machine gun',
    cal: '308',
    g: 4,
    dmg: 46,
    rate: 0.1,
    mag: 70,
    spread: 0.07,
    range: 660,
    kg: 8.4,
    val: 12000,
    auto: 1,
    len: 28
  }
};
const PARTS = { barrel: 'Barrel', bolt: 'Bolt', spring: 'Spring', trigger: 'Trigger group', feed: 'Feed' };
const PK = Object.keys(PARTS);
const SUITS = {
  coat: { name: 'Picker coat', g: 1, armor: 8, env: 6, carry: 4, belt: 1, kg: 3, val: 500 },
  wax: { name: 'Waxed canal rig', g: 2, armor: 18, env: 22, carry: 8, belt: 2, kg: 5, val: 2400 },
  vest: { name: 'Cordon plate harness', g: 3, armor: 38, env: 14, carry: 6, belt: 2, kg: 9, val: 6200 },
  dive: { name: 'Lock diver dress', g: 4, armor: 46, env: 50, carry: 14, belt: 4, kg: 15, val: 14500 }
};
const ITEMS = {
  chalk: {
    name: 'Chalk bag',
    kg: 0.05,
    val: 6,
    t: 'gear',
    d: 'Throw it. Dust shows the edge of any snag it lands near.'
  },
  bandage: {
    name: 'Bandage',
    kg: 0.05,
    val: 45,
    t: 'med',
    d: 'Stops bleeding. Patches 15 on the worst limb.',
    bleed: 1,
    patch: 15
  },
  kit: {
    name: 'First-aid tin',
    kg: 0.3,
    val: 180,
    t: 'med',
    d: 'Patches 45 on the worst limb and slows bleeding.',
    bleed: 1,
    patch: 45
  },
  trauma: { name: 'Trauma pack', kg: 0.6, val: 520, t: 'med', d: 'Patches 40 on every limb.', bleed: 1, patchAll: 40 },
  aspirin: {
    name: 'Willow aspirin',
    kg: 0.02,
    val: 60,
    t: 'med',
    d: 'Aftercare. Slowly turns patches into real health.',
    after: 40
  },
  antib: {
    name: 'Antibiotics',
    kg: 0.02,
    val: 170,
    t: 'med',
    d: 'Aftercare. Turns patches into real health, quickly.',
    after: 100
  },
  flush: { name: 'Silt flush', kg: 0.1, val: 140, t: 'med', d: 'Clears 50 silt. Tastes like pennies.', silt: 50 },
  bread: { name: 'Brown bread', kg: 0.3, val: 35, t: 'food', food: 25, d: 'Eases hunger.' },
  stew: { name: 'Canned stew', kg: 0.4, val: 75, t: 'food', food: 45, water: 5, d: 'Eases hunger.' },
  water: { name: 'Boiled water', kg: 0.5, val: 30, t: 'food', water: 40, d: 'Eases thirst.' },
  coffee: { name: 'Thermos coffee', kg: 0.3, val: 80, t: 'food', water: 12, rest: 30, d: 'Pushes sleep back.' },
  meat: {
    name: 'Raw river meat',
    kg: 0.4,
    val: 23,
    t: 'food',
    food: 12,
    silty: 18,
    d: 'Cook it first. Raw, it is full of silt.'
  },
  roast: { name: 'Roast river meat', kg: 0.35, val: 127, t: 'food', food: 40, rest: 5, d: 'Better than it sounds.' },
  scrap: { name: 'Scrap metal', kg: 0.1, val: 8, t: 'mat', d: 'From taking things apart.' },
  cloth: { name: 'Mill cloth', kg: 0.05, val: 9, t: 'mat', d: 'Tough collar cotton.' },
  wood: { name: 'Seasoned wood', kg: 0.2, val: 7, t: 'mat', d: 'For furniture and stocks.' },
  powder: { name: 'Powder', kg: 0.02, val: 14, t: 'mat', d: 'Pulled from old rounds.' },
  oil: { name: 'Gun oil', kg: 0.1, val: 55, t: 'mat', d: 'Used in kits.' },
  wire: { name: 'Copper wire', kg: 0.05, val: 24, t: 'mat', d: 'For electrics and drift work.' },
  rib: { name: 'Umbrella rib', kg: 0.1, val: 70, t: 'trophy', d: 'From a Wader.' },
  roe: { name: 'Glass roe', kg: 0.1, val: 55, t: 'trophy', d: 'From a Mudlark.' },
  clapper: { name: 'Bell clapper', kg: 0.3, val: 160, t: 'trophy', d: 'From a Tollman.' },
  pin: { name: 'Dress pin', kg: 0.02, val: 130, t: 'trophy', d: 'From a Fitter.' },
  shoe: {
    name: 'Drowned horseshoe',
    kg: 0.5,
    val: 300,
    t: 'trophy',
    d: 'Cut out of a Scute. It eats along the bottom of the canal.'
  },
  valve: { name: 'Sluice valve', kg: 0.3, val: 105, t: 'trophy', d: 'From a Gullet.' },
  needle: { name: 'Loom needle', kg: 0.05, val: 80, t: 'trophy', d: 'From a Spindle.' },
  clinker: { name: 'Firebox clinker', kg: 0.4, val: 190, t: 'trophy', d: 'From a Stoker. Still warm.' },
  knife: { name: 'Boning knife', kg: 0.3, val: 220, t: 'gear', d: 'Better trophies. Wears out with use.', cond: 1 },
  sound1: { name: 'Sounder, brass', kg: 0.4, val: 300, t: 'sound', reach: 130, d: 'Shows drift within a few steps.' },
  sound2: {
    name: 'Sounder, Survey',
    kg: 0.4,
    val: 1900,
    t: 'sound',
    reach: 220,
    d: 'Shows drift from across a street.'
  },
  sound3: { name: 'Sounder, deep', kg: 0.6, val: 6800, t: 'sound', reach: 360, d: 'Shows drift a block away.' },
  tin: {
    name: 'Lead tin',
    kg: 0.5,
    val: 160,
    t: 'gear',
    d: 'Holds one piece of drift. Without one, drift leaks silt, even on your belt.'
  },
  fork: {
    name: 'Drift breaker',
    kg: 0.3,
    val: 2600,
    t: 'gear',
    d: 'Finds the note a piece of drift is held together by, and plays it. The drift comes apart into dark orange crystals. Also needed to temper drift at a bench.'
  },
  tool1: { name: 'Hand tools', kg: 1.2, val: 900, t: 'tool', d: 'Opens basic recipes.' },
  tool2: { name: "Machinist's roll", kg: 2, val: 3200, t: 'tool', d: 'Opens advanced recipes.' },
  tool3: { name: "Master's chest", kg: 3, val: 9000, t: 'tool', d: 'Opens every recipe.' },
  gk1: {
    name: 'Gun kit, grade 1',
    kg: 0.5,
    val: 320,
    t: 'gk',
    g: 1,
    d: 'Restores 35 to working parts. Never barrels.'
  },
  gk2: {
    name: 'Gun kit, grade 2',
    kg: 0.6,
    val: 850,
    t: 'gk',
    g: 2,
    d: 'Restores 35 to working parts. Never barrels.'
  },
  gk3: {
    name: 'Gun kit, grade 3',
    kg: 0.8,
    val: 2200,
    t: 'gk',
    g: 3,
    d: 'Restores 35 to working parts. Never barrels.'
  },
  gk4: { name: 'Gun kit, grade 4', kg: 1, val: 4800, t: 'gk', g: 4, d: 'Restores 35 to working parts. Never barrels.' },
  sk1: { name: 'Sewing kit', kg: 0.4, val: 280, t: 'sk', g: 2, d: 'Restores 35 to grade 1 and 2 suits above 40%.' },
  sk2: { name: 'Plate kit', kg: 1.4, val: 2600, t: 'sk', g: 4, d: 'Restores 35 to any suit above 50%.' },
  umech: {
    name: 'Action kit',
    kg: 0.4,
    val: 900,
    t: 'up',
    up: 'mech',
    on: 'gun',
    d: 'Gun upgrade: faster fire, fewer jams.'
  },
  ubody: { name: 'Frame kit', kg: 0.4, val: 900, t: 'up', up: 'body', on: 'gun', d: 'Gun upgrade: more damage.' },
  uopt: {
    name: 'Sight kit',
    kg: 0.3,
    val: 900,
    t: 'up',
    up: 'opt',
    on: 'gun',
    d: 'Gun upgrade: tighter, longer shots.'
  },
  uarm: { name: 'Plate insert', kg: 0.8, val: 1000, t: 'up', up: 'arm', on: 'suit', d: 'Suit upgrade: +6 armor.' },
  ulin: { name: 'Lead lining', kg: 0.6, val: 1000, t: 'up', up: 'lin', on: 'suit', d: 'Suit upgrade: +8 snag resist.' },
  upch: { name: 'Pouch set', kg: 0.4, val: 950, t: 'up', up: 'utl', on: 'suit', d: '' },
  uhar: { name: 'Load harness', kg: 0.5, val: 1000, t: 'up', up: 'har', on: 'suit', d: 'Suit upgrade: +5 kg carry.' },
  plate: {
    name: 'Gauge plate',
    kg: 0.5,
    val: 0,
    t: 'quest',
    d: 'One of three brass plates that unlock the dam wheelhouse.'
  }
};
// five kinds of round: what they do to damage, armor, jams, aim and reach, and which tools make them
const AM = {
    o: {
      n: 'Salvaged',
      d: 0.8,
      ap: 0,
      jam: 0.035,
      sp: 1.1,
      rg: 1,
      v: 0.4,
      tool: 0,
      w: 'salvaged: weak, and they jam more',
      t: 'Damp, reloaded stock. Weaker, and jams more.'
    },
    s: {
      n: 'Ball',
      d: 1,
      ap: 0,
      jam: 0,
      sp: 1,
      rg: 1,
      v: 1,
      tool: 1,
      w: 'ball: clean and reliable',
      t: 'Clean factory rounds. Normal damage.'
    },
    h: {
      n: 'Hard',
      d: 1.05,
      ap: 0.65,
      jam: 0,
      sp: 1,
      rg: 1,
      v: 3.6,
      tool: 2,
      w: 'hard: they go through armor',
      t: 'Steel core. Goes through most armor.'
    },
    m: {
      n: 'Match',
      d: 1.2,
      ap: 0.35,
      jam: -0.01,
      sp: 0.7,
      rg: 1.15,
      v: 7,
      tool: 3,
      tier: 3,
      need: 3,
      w: 'match: hits harder, tighter and further',
      t: 'Weighed by hand. Hits harder, flies straighter and reaches further.'
    },
    t: {
      n: 'Tidewright',
      d: 1.35,
      ap: 0.85,
      jam: -0.04,
      sp: 0.7,
      rg: 1.15,
      v: 16,
      tool: 4,
      tier: 4,
      need: 5,
      w: 'Tidewright: the best there is',
      t: 'Nobody admits to making them. The best damage, through nearly any armor, and they rarely jam.'
    }
  },
  AMK = Object.keys(AM);
for (const c in CAL) {
  const v = { 38: 5, 9: 5, 12: 11, 30: 15, 556: 17, 308: 26 }[c];
  for (const t in AM)
    ITEMS['a' + c + t] = {
      name: CAL[c] + ' ' + (t === 't' ? AM[t].n : AM[t].n.toLowerCase()),
      kg: AM[t].ap ? 0.014 : 0.012,
      val: Math.ceil(v * AM[t].v),
      t: 'ammo',
      cal: c,
      d: AM[t].t,
      ...(AM[t].tier ? { tier: AM[t].tier } : {})
    };
}
const RECIPES = [
  { out: 'bandage', n: 2, tool: 0, need: { cloth: 3 } },
  { out: 'roast', n: 1, tool: 0, need: { meat: 1, wood: 1 }, st: 'stove' },
  { out: 'water', n: 2, tool: 0, need: { wood: 1 }, st: 'stove' },
  { out: 'chalk', n: 5, tool: 0, need: { cloth: 1 } },
  { out: 'tin', n: 1, tool: 1, need: { scrap: 8 } },
  { out: 'gk1', n: 1, tool: 1, need: { scrap: 8, oil: 1, cloth: 2 } },
  { out: 'sk1', n: 1, tool: 1, need: { cloth: 10, scrap: 2 } },
  { out: 'kit', n: 1, tool: 1, need: { bandage: 2, roe: 1 } },
  { out: 'flush', n: 1, tool: 1, need: { roe: 2, water: 1 } },
  { out: 'gk2', n: 1, tool: 1, need: { gk1: 2, scrap: 10, wire: 2 } },
  { out: 'umech', n: 1, tool: 2, need: { scrap: 16, wire: 4, pin: 1 } },
  { out: 'ubody', n: 1, tool: 2, need: { scrap: 18, wood: 4, rib: 2 } },
  { out: 'uopt', n: 1, tool: 2, need: { scrap: 10, wire: 6, roe: 2 } },
  { out: 'uarm', n: 1, tool: 2, need: { scrap: 24, cloth: 8, shoe: 1 } },
  { out: 'ulin', n: 1, tool: 2, need: { tin: 2, cloth: 10, clapper: 1 } },
  { out: 'upch', n: 1, tool: 2, need: { cloth: 14, wire: 4 } },
  { out: 'uhar', n: 1, tool: 2, need: { cloth: 16, rib: 3 } },
  { out: 'gk3', n: 1, tool: 2, need: { gk2: 2, scrap: 16, oil: 2 } },
  { out: 'sound2', n: 1, tool: 2, need: { sound1: 1, wire: 10, clapper: 1 } },
  { out: 'gk4', n: 1, tool: 3, need: { gk3: 2, scrap: 24, shoe: 1 } },
  { out: 'sk2', n: 1, tool: 3, need: { sk1: 2, scrap: 30, shoe: 1 } },
  { out: 'sound3', n: 1, tool: 3, need: { sound2: 1, wire: 20, pin: 3 } }
];
for (const c in CAL) {
  {
    const p = { 38: 3, 9: 3, 12: 5, 30: 6, 556: 6, 308: 8 }[c],
      P = f => Math.max(1, Math.round(p * f));
    RECIPES.push(
      { out: 'a' + c + 'o', n: 10, tool: 0, need: { powder: P(0.4), scrap: 2 } },
      { out: 'a' + c + 's', n: 10, tool: 1, need: { powder: p, scrap: 3 } },
      { out: 'a' + c + 'h', n: 10, tool: 2, need: { powder: P(1.3), scrap: 5, wire: 1 } },
      { out: 'a' + c + 'm', n: 10, tool: 3, need: { powder: P(1.8), scrap: 6, wire: 3, oil: 1 } },
      { out: 'a' + c + 't', n: 10, tool: 4, need: { powder: P(2.6), scrap: 8, wire: 5, clinker: 1 } }
    );
  }
}

const BEASTS = {
  lark: { name: 'Mudlark', hp: 38, sp: 148, dmg: 9, r: 11, col: '#4d5a4c', drop: 'roe', pack: 3, rep: 'cd', cd: 0.8 },
  wader: { name: 'Wader', hp: 80, sp: 118, dmg: 17, r: 14, col: '#5b6470', drop: 'rib', pack: 2, cd: 1.1 },
  toll: { name: 'Tollman', hp: 150, sp: 74, dmg: 22, r: 16, col: '#7c6a45', drop: 'clapper', pack: 1, cd: 1.5 },
  fitter: { name: 'Fitter', hp: 130, sp: 230, dmg: 30, r: 13, col: '#d9cbb6', drop: 'pin', pack: 1, cd: 1.2 },
  mule: { name: 'Scute', hp: 420, sp: 92, dmg: 44, r: 24, col: '#4a3a38', drop: 'shoe', pack: 1, cd: 2 },
  gullet: { name: 'Gullet', hp: 95, sp: 92, dmg: 12, r: 15, col: '#5b6a4a', drop: 'valve', pack: 1, cd: 1.3 },
  spindle: { name: 'Spindle', hp: 58, sp: 128, dmg: 15, r: 13, col: '#7a746b', drop: 'needle', pack: 2, cd: 0.9 },
  stoker: { name: 'Stoker', hp: 230, sp: 66, dmg: 26, r: 18, col: '#3b3432', drop: 'clinker', pack: 1, cd: 1.6 }
};
const BEASTLORE = {
  gullet:
    'A sluice gasket that learned to swallow. It rears back, then spits a gob of silt a long way. Keep moving, or get behind a wall.',
  spindle: 'Loom steel on eight legs. It crouches before it leaps, so step sideways when it goes still.',
  stoker:
    'A mill boiler with somebody still in it. It is slow until it stops and opens the damper, then it is not. When it goes down, the firebox goes up a second later. Do not be standing there.',
  lark: 'Eel-backed scavengers that hunt in packs along gutters. They fan out, crouch for a moment, then lunge one at a time.',
  wader:
    'A tall heron shape made of umbrella ribs and river mud. It opens its wings, then rushes in a straight line. Step aside.',
  toll: 'Hurries between bells and rings. Every ring calls Mudlarks. Kill it first.',
  fitter:
    'A dress form from the collar floor. It stands stiff while you stare, and rounds skip off it. Look away and it comes, soft. Nobody can stare for ever.',
  mule: 'A river sturgeon that got up and walked, with plates down its back and two tusks. It is blind. It swims under the paving and comes up beneath whatever is loud: guns, running, things breaking. Creep or stand still and it loses you; thrown scrap sends it somewhere else. Watch for the red ring and step out of it. Badly hurt, it goes off to hide and mend, so follow the blood.'
};
const KITS = {
  pick: ['tender', 'coat', 'a38s', 30],
  lock: ['stoop', 'coat', 'a12s', 16],
  cord: ['kestrel', 'coat', 'a9s', 45],
  surv: ['kestrel', 'coat', 'a9s', 30],
  whel: ['stoop', 'coat', 'a12s', 20],
  coll: ['tender', 'coat', 'a38s', 36],
  meri: ['kestrel', 'coat', 'a9s', 60],
  calm: ['tender', 'coat', 'a38s', 24]
};
GUNS.xbow = {
  name: 'Rawbone crossbow',
  cal: '30',
  g: 2,
  dmg: 60,
  rate: 2.3,
  mag: 1,
  spread: 0.02,
  range: 460,
  kg: 3,
  val: 0,
  len: 14,
  vel: 620,
  nodrop: 1
};
const FGUNS = {
  pick: ['tender', 'stoop', 'taconic'],
  lock: ['stoop', 'taconic', 'sexton'],
  cord: ['kestrel', 'ninth', 'ridge'],
  surv: ['kestrel', 'shuttle', 'taconic'],
  whel: ['stoop', 'sexton', 'flywheel'],
  coll: ['tender', 'kestrel', 'shuttle'],
  meri: ['shuttle', 'ninth', 'adair'],
  calm: ['tender', 'taconic', 'ridge']
};
const STORY = [
  [
    'A thing with a price',
    'Find any drift in a snag and carry it to the trader at your faction base. Throw scrap to see the edges, and carry a sounder.'
  ],
  [
    'The first plate',
    'The Lockkeepers cast three gauge plates and lost them all. One is in the strongbox at the Shacks in Frear Park, carried out of the fire.'
  ],
  ['The second plate', 'The Becalmed keep a plate in the vault at Oakwood Cemetery. They pray to it.'],
  ['The third plate', 'Meridian has the last plate in its Depot safe, listed as "misc. brass."'],
  ['The wheelhouse', 'Bring all three plates to the wheelhouse door at the Federal Lock and Dam.'],
  ['Slack water', 'You settled it. The city is yours to wander.']
];
