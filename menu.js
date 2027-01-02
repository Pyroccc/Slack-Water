// Slack Water: the painted title scene, the menu music and the tutorial.

/* ---------- title painting ---------- */
const HC = document.getElementById('hero'),
  HX = HC.getContext('2d');
let HS = null;
function cloud(w, h, f) {
  // soft drifting cloud texture from layered noise
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    d = g.createImageData(w, h),
    r = seeded(77),
    N = Array.from({ length: 4096 }, r),
    v = (x, y) => {
      const X0 = Math.floor(x),
        Y0 = Math.floor(y),
        a = x - X0,
        b = y - Y0,
        s = a * a * (3 - 2 * a),
        t = b * b * (3 - 2 * b),
        n = (i, j) => N[(i & 63) + (j & 63) * 64];
      return (
        (n(X0, Y0) * (1 - s) + n(X0 + 1, Y0) * s) * (1 - t) + (n(X0, Y0 + 1) * (1 - s) + n(X0 + 1, Y0 + 1) * s) * t
      );
    };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let q = 0,
        a = 0.5,
        k = 1;
      for (let o = 0; o < 5; o++) {
        q += v((x / w) * 5 * k + o * 9, (y / h) * 7 * k + o * 5) * a;
        a *= 0.5;
        k *= 2;
      }
      const p = f(q, x / w, y / h),
        i = (y * w + x) * 4;
      d.data[i] = p[0];
      d.data[i + 1] = p[1];
      d.data[i + 2] = p[2];
      d.data[i + 3] = p[3];
    }
  g.putImageData(d, 0, 0);
  return c;
}
// the same drowned street as the cover, kept still. Only the air and the lamp move
const HIMG = new Image();
HIMG.src = document.querySelector('#cover img')?.getAttribute('src') || '';
const HFOC = [0.7, 0.55],
  HLAMP = [0.7615, 0.557];
function buildHero() {
  const w = HC.clientWidth,
    h = HC.clientHeight,
    s = Math.min(COARSE ? 1.25 : 1.3, DPR());
  if (!w || !HIMG.complete || !HIMG.naturalWidth) return;
  HC.width = w * s;
  HC.height = h * s;
  const c = document.createElement('canvas');
  c.width = HC.width;
  c.height = HC.height;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.scale(s, s);
  const k = Math.max(w / HIMG.naturalWidth, h / HIMG.naturalHeight),
    W_ = HIMG.naturalWidth * k,
    H_ = HIMG.naturalHeight * k,
    x = clamp(w * 0.62 - W_ * HFOC[0], w - W_, 0),
    y = clamp(h * 0.52 - H_ * HFOC[1], h - H_, 0);
  g.drawImage(HIMG, x, y, W_, H_);
  let q = g.createLinearGradient(0, 0, w * 0.6, 0);
  q.addColorStop(0, 'rgba(6,9,12,.72)');
  q.addColorStop(1, 'rgba(6,9,12,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  q = g.createLinearGradient(0, h * 0.66, 0, h);
  q.addColorStop(0, 'rgba(25,22,23,0)');
  q.addColorStop(1, 'rgba(25,22,23,1)');
  g.fillStyle = q;
  g.fillRect(0, h * 0.66, w, h * 0.34);
  HS = {
    c,
    w,
    h,
    s,
    lx: x + W_ * HLAMP[0],
    ly: y + H_ * HLAMP[1],
    R: H_ * 0.2,
    wy: y + H_ * 0.58,
    fog: cloud(160, 60, (a, u, v) => [132, 150, 158, clamp((a - 0.4) * 2.6, 0, 1) * Math.sin(v * 3.14) * 150])
  };
}
function drawHero(t) {
  if (!HS || HS.w !== HC.clientWidth) buildHero();
  if (!HS) return;
  const { c, w, h, s, fog, lx, ly, R, wy } = HS,
    m = calm ? 0 : t;
  HX.setTransform(1, 0, 0, 1, 0, 0);
  HX.globalAlpha = 1;
  HX.drawImage(c, 0, 0);
  HX.setTransform(s, 0, 0, s, 0, 0);
  const fw = w * 1.8,
    fy = wy - h * 0.16;
  for (const [v, a, o] of [
    [7, 0.34, 0],
    [-4, 0.22, 0.5]
  ]) {
    const x = (((m * v + fw * o) % fw) + fw) % fw;
    HX.globalAlpha = a;
    HX.drawImage(fog, x - fw, fy, fw, h * 0.3);
    HX.drawImage(fog, x, fy, fw, h * 0.3);
  }
  HX.globalAlpha = 1;
  const f = R * (1 + (calm ? 0 : Math.sin(t * 9) * 0.03 + Math.sin(t * 23) * 0.025 + Math.sin(t * 2.3) * 0.03)),
    g = HX.createRadialGradient(lx, ly, 1, lx, ly, f);
  g.addColorStop(0, 'rgba(255,186,96,.42)');
  g.addColorStop(0.3, 'rgba(255,146,62,.14)');
  g.addColorStop(1, 'rgba(255,140,60,0)');
  HX.globalCompositeOperation = 'lighter';
  HX.fillStyle = g;
  HX.fillRect(lx - f, ly - f, f * 2, f * 2);
  HX.globalCompositeOperation = 'source-over';
}
let heroL = 0;
(function loop(t) {
  const on = document.body.className.includes('title') && !$('#title').hidden;
  on && !document.hidden ? requestAnimationFrame(loop) : setTimeout(() => loop(performance.now()), 250);
  if (
    on &&
    $('#tut').hidden &&
    (!heroL || !$('#splash')?.offsetWidth) &&
    t - heroL > (COARSE ? 48 : 33) &&
    $('#title').scrollTop < HC.clientHeight
  ) {
    if (calm && HS && HS.w === HC.clientWidth && heroL) return;
    heroL = t;
    drawHero(t / 1000);
  }
})(0);

/* ---------- menu music: an original slow piece in D minor, played by the page itself ---------- */
let MU = null,
  MUP = null; // a title piece set aside by another tab or the credits, and the beat it had got to
const AHEAD_S = 3; // notes are laid down this far ahead, so that a busy moment leaves no hole in the music
const NOTE = n => 440 * 2 ** ((n - 69) / 12);
const CHD = [
  [38, 57, 62, 65],
  [34, 58, 62, 65],
  [41, 57, 60, 65],
  [36, 55, 60, 64],
  [38, 57, 62, 65],
  [43, 55, 58, 62],
  [34, 53, 58, 62],
  [33, 52, 57, 61]
];
const TUNE = [
  [0, 74, 3],
  [3, 72, 1],
  [4, 69, 4],
  [8, 70, 2],
  [10, 69, 2],
  [12, 65, 4],
  [16, 69, 3],
  [19, 72, 1],
  [20, 74, 2],
  [22, 77, 2],
  [24, 76, 6],
  [32, 74, 2],
  [34, 77, 2],
  [36, 81, 4],
  [40, 79, 3],
  [43, 77, 1],
  [44, 74, 4],
  [48, 70, 2],
  [50, 74, 2],
  [52, 77, 3],
  [55, 74, 1],
  [56, 73, 4],
  [60, 69, 4]
];
function musicOn() {
  if (MU || !AC || AC.state !== 'running' || SET.music === 0 || !document.body.className.includes('title')) return;
  const out = AC.createGain(),
    rev = AC.createConvolver(),
    wet = AC.createGain(),
    len = AC.sampleRate * 3.4,
    ir = AC.createBuffer(2, len, AC.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  rev.buffer = ir;
  wet.gain.value = 0.42;
  out.gain.value = 0;
  out.connect(busTo('mus'));
  rev.connect(wet);
  wet.connect(out);
  const wsrc = AC.createBufferSource(),
    wf = AC.createBiquadFilter(),
    wg = AC.createGain();
  wsrc.buffer = noise;
  wsrc.loop = true;
  wf.type = 'lowpass';
  wf.frequency.value = 260;
  wg.gain.value = 0.12;
  wsrc.connect(wf);
  wf.connect(wg);
  wg.connect(out);
  wsrc.start();
  MU = { out, rev, wsrc, wg, t: AC.currentTime + 0.3, b: 0, id: setInterval(musicStep, 240) };
  seatTitle(MUP?.S || nextTitle());
  MU.b = MUP?.b || 0;
  MUP = null;
  musicStep();
}
function voice(t, f, d, a, ty, cut, atk = 0.02, det = 0) {
  const o = AC.createOscillator(),
    q = AC.createBiquadFilter(),
    g = AC.createGain();
  o.type = ty;
  o.frequency.value = f;
  o.detune.value = det;
  q.type = 'lowpass';
  q.frequency.setValueAtTime(cut, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(a, t + atk);
  g.gain.exponentialRampToValueAtTime(0.0004, t + d);
  o.connect(q);
  q.connect(g);
  g.connect(MU.out);
  g.connect(MU.rev);
  o.start(t);
  o.stop(t + d + 0.05);
}
function musicStep() {
  // a little is scheduled ahead of time, and when one piece has rung out another takes its place
  if (MU && MU.t < AC.currentTime) MU.t = AC.currentTime + 0.05; // held up for longer than that: go on from here, not all at once
  while (MU && MU.t < AC.currentTime + AHEAD_S) {
    if (MU.b >= MU.S.len) {
      MU.t += 3.5;
      seatTitle(nextTitle());
    }
    MU.S.step(MU.t, MU.b, MU.S.beat);
    MU.b++;
    MU.t += MU.S.beat;
  }
}
// the first of them: one pass is 64 beats
function titleSlow(t, beat, B) {
  const b = beat % 64,
    pass = Math.floor(beat / 64),
    ch = CHD[Math.floor(b / 8)];
  if (b % 8 === 0) {
    voice(t, NOTE(ch[0]), 8.4 * B, 0.2, 'sawtooth', 210, 1.2, -6);
    voice(t, NOTE(ch[0]), 8.4 * B, 0.18, 'sawtooth', 210, 1.2, 7);
    for (const n of ch.slice(1)) voice(t, NOTE(n), 8.6 * B, 0.035, 'sawtooth', 620, 2.4, rnd() * 10 - 5);
  }
  if (pass > 0 || b >= 16) {
    const n = ch[1 + ([0, 2, 1, 3][b % 4] % 3) + 0] ?? ch[1];
    voice(t, NOTE(n), 1.9, 0.07, 'triangle', 1500, 0.004);
    voice(t, NOTE(n) * 2, 0.7, 0.018, 'sine', 4000, 0.003);
  }
  if (pass % 3 !== 1)
    for (const [s, n, d] of TUNE)
      if (s === b) {
        voice(t, NOTE(n), d * B + 1.6, 0.11, 'sine', 3000, 0.03);
        voice(t + 0.004, NOTE(n) * 2.002, d * B * 0.6, 0.03, 'triangle', 2600, 0.01);
        voice(t, NOTE(n) * 1.003, d * B + 0.8, 0.035, 'sawtooth', 900, 0.16);
      }
  if (b % 4 === 0) voice(t, 52, 0.6, 0.28, 'sine', 160, 0.006);
  if (b % 4 === 2 && pass > 0) voice(t, 47, 0.4, 0.13, 'sine', 140, 0.006);
  if (b === 30 || b === 62) {
    voice(t, 73.4, 4.5, 0.1, 'sawtooth', 260, 0.7);
    voice(t, 74.1, 4.5, 0.08, 'sawtooth', 240, 0.8);
  }
  if (b % 16 === 12) voice(t, NOTE(86), 3, 0.02, 'sine', 5000, 0.004);
}
function musicOff() {
  if (!MU) return;
  const m = MU,
    b = m.b - Math.ceil((m.t - AC.currentTime) / m.S.beat);
  MU = null;
  MUP = document.body.className.includes('title') && b > 0 ? { S: m.S, b } : null;
  clearInterval(m.id);
  m.out.gain.cancelScheduledValues(AC.currentTime);
  m.out.gain.setTargetAtTime(0, AC.currentTime, 0.5);
  setTimeout(() => {
    try {
      for (const o of [m.wsrc, m.ampO, m.wowO]) o?.stop();
      m.out.disconnect();
    } catch (e_) {
      oops(e_, 'menu');
    }
  }, 2600);
}
const musLabel = () => {
  const t = SET.music === 0 ? 'Music on' : 'Music off',
    b = $('#mus');
  if (b.textContent !== t) b.textContent = t;
  b.removeAttribute('aria-pressed');
}; // it says what pressing it will do
$('#mus').addEventListener('click', e => {
  e.stopPropagation();
  audioOn();
  SET.music = SET.music === 0 ? 1 : 0;
  saveSettings();
  musLabel();
  SET.music ? setTimeout(musicOn, 80) : musicOff();
});
musLabel();
document.addEventListener('pointerup', () => {
  if (document.body.className.includes('title')) {
    audioOn();
    setTimeout(musicOn, 120);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) musicOff();
});
setInterval(() => {
  if (MU && !document.body.className.includes('title') && (SG || RDX.aud)) musicOff(); // it sees you in, until something else plays
}, 200);

/* ---------- tutorial ---------- */
const WHY = {
  'pick lock': 'The dam crew lets Pickers through the gate at low cost. Pickers keep them in coffee.',
  'pick surv': 'Pickers bring in odd finds and the Survey tells them what those finds do.',
  'pick whel': 'Scrap goes south, repaired guns come back.',
  'pick coll': 'The Pickers helped burn them out of the Collar Works. The Detachables rob Picker stalls every week.',
  'lock cord': 'Both think their job is to hold a line, and they share a generator.',
  'lock surv': 'The Survey reads the gauges. The Lockkeepers log them.',
  'lock calm': 'The Becalmed prayed at the gates. A Lockkeeper drowned getting them out.',
  'lock coll': 'Raiders stripped copper from the lock motors. The Lockkeepers lit the first torch at the Collar Works.',
  'lock meri': 'Meridian tried to buy the dam, then tried to take it.',
  'cord meri': 'Same payroll office, more or less. Meridian feeds the battalion.',
  'cord coll': 'It was a Cordon transport bus the first Detachables walked away from.',
  'surv whel': 'Instruments need machinists. Machinists need batteries.',
  'surv meri': 'Meridian classified the Survey’s maps and sold them back.',
  'surv coll': 'Nine sensors stolen, two students hurt.',
  'whel calm': 'The Wheelwrights want the river to move. The Becalmed would die to stop it.',
  'whel meri': 'Meridian holds the deed to the Ironworks and keeps sending people with it.',
  'coll meri': 'Payroll convoys. That is the whole story.',
  'meri calm': 'Meridian dug for drift at Oakwood, between the graves.'
};
const whyOf = (a, b) => WHY[a + ' ' + b] || WHY[b + ' ' + a] || '';
let tt = 'phone',
  tf = 'pick';
const TT = {
  phone: 'Phone controls',
  keys: 'Mouse and keyboard',
  pad: 'Controller',
  play: 'Playing',
  crew: 'Ranks and crew',
  fight: 'Fighting',
  folk: 'Factions',
  item: 'Items',
  prog: 'Stashes'
};
const ITG = [
  [
    'Healing',
    ['bandage', 'dband', 'kit', 'trauma', 'aspirin', 'antib', 'herb', 'alcohol', 'perox', 'flush'],
    `Bandages, tins and trauma packs heal ${INJ} parts. Ibuprofen and antibiotics make every part at 70 or better ${SND} again. The number on a bottle is how many uses are left.`
  ],
  [
    'Food and rest',
    ['bread', 'stew', 'water', 'coffee', 'meat', 'roast'],
    'Hunger, thirst and tiredness all build slowly. Using anything takes a moment: the ring shows how long, and firing stops it. River meat must be cooked on a stove first.'
  ],
  [
    'Light',
    ['batt'],
    'The flashlight runs for 20 hours of game time on a full charge, and only while it is on. Its icon empties from the top as it goes, and turns from gold to orange to red. Near the end the beam fades. A pack of batteries fills it again: turn on a dead flashlight, or pick the pack in yours. Traders sell them, and they turn up in cars, crates and on shelves.'
  ],
  [
    'Finding drift',
    ['sound1', 'sound2', 'sound3', 'chalk', 'tin', 'fork', 'matches'],
    'Drift is what the hazards leave behind. On your belt it works. Out of a lead tin it leaks silt, in your pack or on your belt, so give each piece a tin: drag one onto the other. Small snags you set off with scrap leave one behind 3 times in 100.'
  ],
  [
    'Repairs',
    ['gk1', 'gk2', 'gk3', 'gk4', 'bk', 'sk1', 'sk2', 'oil'],
    'Guns come in four tiers, I to IV, in the same colors as stashes. A gun repair kit has four charges and mends guns of its own tier or lower. Each charge adds 35% to one part you pick, however worn it is. A barrel kit adds 20% to a barrel, up to 80%, and a technician can rebore one up to 90%. Above that takes a barrel from a matching gun.'
  ],
  [
    'Mods',
    ['umech', 'ubody', 'uopt', 'uarm', 'ulin', 'uhar', 'upch'],
    'Technicians fit upgrades. The first tier costs cash, the second also takes one matching kit, the third takes two.'
  ],
  [
    'Tools',
    ['tool1', 'tool2', 'tool3', 'tool4'],
    'Tools are never used up. Each set builds on the one before it: Green needs White, Blue needs White and Green, and Purple needs all of them.'
  ],
  [
    'Edges',
    ['shiv', 'knife', 'hookk', 'skinner', 'hoofk', 'trench', 'machete', 'axe', 'whet'],
    'Knives and axes dull with use. At 0% they stay in your pack but do nothing until you sharpen them.'
  ],
  [
    'Materials',
    ['scrap', 'cloth', 'wood', 'powder', 'wire'],
    'Take apart spare guns and armor with a disassembly tool, and ammo too. Pick up sticks for a little wood, or chop a pale dead tree for a lot.'
  ],
  [
    'Trophies',
    ['roe', 'rib', 'pin', 'clapper', 'shoe'],
    'You need a knife, and 4.5 seconds, to skin a creature. One in ten also gives a hide you can wear on your belt as armor.'
  ]
];
const TP = {
  crew: () =>
    `<h3>Ranks</h3><p>${RANKS.map((r, i) => `<span class="rk" style="--k:${RKC[i]}">${r}</span>`).join(' ')}</p><p>Everyone has a rank, and you see it when you get close. Higher ranks shoot straighter, wear better gear and carry better guns. Elite guard is a post, not a rank you can earn.</p><p>You have a rank with each faction. Jobs from your own board raise it, and your allies think better of you too. A job from an ally's board counts most with them and partly at home. Each rank makes prices 5% better with your own faction. The job board shows where you stand.</p><h3>Talking to people</h3><p>Walk right up to anyone who is not hostile and talk to them. You can barter, or hire them for 24 or 48 hours if your rank with their faction is as high as theirs. Higher ranks cost more, and every rank you gain makes hiring cheaper.</p><h3>Your people</h3><p>You can lead two people, or three once you are a Master with your own faction. Talk to them again to have them stay close, stay far, wait, or leave. They show on your map as green dots.</p><h3>Traders and smiths</h3><p>Every base has a trader, a smith and a technician. The trader keeps food, medicine, rounds, packs and tier I gear. The smith has every tier on show: tier II takes the rank of Scout with them, III Veteran and IV Warden. Both get new stock 24 hours after the last lot.</p><h3>Sleep</h3><p>You can only sleep when rest is 15% or less. Medics sell sleeping pills, bandages and more.</p><h3>Cars</h3><p>Any car can be searched once. An open trunk or open doors means it has been done.</p><h3>Perception</h3><p>In shooting stance a faint red glow at the screen edge shows enemies out of view. Perception makes it reach further, and lets you hear creatures and gunfire from further off.</p>`,
  play: () =>
    `<h3>Saving</h3><p>You can only save beside a <b>lit bonfire</b>, every 5 minutes at a base or every 10 at any other fire, in one of ten slots. Nothing saves by itself, so if you close the game, anything since your last save is gone. Every faction keeps a fire burning in its yard.</p><h3>Your body</h3><p>The figure at the top left shows how you are doing, with a number for each part: <b>H</b>ead, <b>T</b>orso, <b>A</b>rms and <b>L</b>egs. Each one counts down twice. A ${SND} part takes the first knocks and costs you nothing. When that runs out the part is ${INJ}, and works worse the redder it is. You die if your head or torso reaches 0 while injured. Bandages heal injuries, but anything above 50 slowly fades, so take ibuprofen or antibiotics while a part is at 70 or more. One dose makes every part at 70 or more ${SND} again.</p><h3>Pain and sanity</h3><p>The ring behind the figure is your <b>P/S</b>. It goes from white to yellow to red, and blinks dark red when you are close to the end. Hits, bleeding, snags, silt, the Turn, hunger, thirst, no sleep and being alone in the dark wear it down. Sitting by a fire is the fastest way to get it back. Sleep, food, company, a medic and ibuprofen help too. At <b>0%</b> you die.</p><h3>The river</h3><p>Every eight to ten minutes the river surges. When the sirens start, get inside any walled building within 45 seconds. Everyone else runs for cover too, so you may find strangers in there. Caught outside, it wears on every part of you at once.</p><h3>Buildings</h3><p>Any dark doorway is open. The roof lifts away when you walk in. About four in ten buildings have stairs to a second floor, and a few have a third. Search the shelves, but do not expect the upper floors to be empty.</p><h3>Your first hour</h3><ol><li>Follow the white arrow to the job board beside the medic at your base and take a job. Boards open as a list or a map, and you can only take new jobs inside a base. It has four parts: creature hunting, supplies for the camp, fetch and delivery, and faction wars. You can hold seven jobs at once, and the board changes every two days. Each one shows how far away it is. Jobs also show on the map: tap one to take it or to turn the arrow to it. When it is bare, the trader has two more.</li><li>Finish it and collect your pay. Every second job marks a white stash on your map, and better ones come less often.</li><li>Follow the arrow to it and take what is inside.</li><li>Use the tools you find to make better gear at a bench.</li></ol><h3>Food, water and sleep</h3><p>When food, water or rest drops to 40%, its icon shows beside your body, white at first and red by the time it runs out. The Body page has the exact numbers. Sleep in the bunks on the second floor of any base that will have you. Each base also has a green supply crate with a little ammo and medicine every morning.</p><h3>Portals</h3><p>Every base has a stone altar with a red spiral, and a <b>portal master</b> beside it. Pay, and the way to another base burns for five minutes. Step onto the slab to ride it. Longer trips cost more. You can go to allied bases from the start, and to neutral ones once you are a Regular with your own people, at a higher price. Your crew comes too if they are close.</p><h3>Bonfires</h3><p>Out in the city most fire pits are empty. Put in five pieces of wood, from sticks, crates or dead trees, then light it with matches. Some already have wood in them. Stay close to heal slowly or save your game. A fire burns its wood up, and a box holds eight matches.</p><h3>Your base</h3><p>The main building has three floors. Trading and jobs are on the ground. The beds and <b>your chest</b> are on the second floor, and the chest holds five times what you can carry. Each base keeps its own chest. The faction's <b>leader</b> is on the third floor. Leaders tell you about the city, and sell you the empty building in the yard for $9,000: a bed, a workbench, a stove, a trade radio, twice the chest space and a fire you can save beside.</p><h3>Levels</h3><p>Kills, jobs, stashes and skins earn experience. So does finding landmarks. Each level gives a point for scavenging, bartering, strength or hunting. Tap the yellow arrow beside your level to spend it.</p><h3>Keyboard</h3><p>WASD moves, the mouse aims and fires. V is melee, C is stance, X is strafe, R reloads, E uses, 1 to 5 are quick slots, L is your lamp, M is the map, K is crafting and Tab is your pack.</p>`,
  fight: () =>
    `<h3>Parrying</h3><p>A creature's first bite, and every third one after, comes with a <b>green flash</b>. On a phone, <b>tap the knife button once</b>, or tap the flash itself, while it is green. On a controller tap <b>X twice</b>, and on a keyboard <b>V twice</b>. It takes no health and leaves the creature stunned. Miss it and the hit lands 5 to 20% harder. Wait for the green: hammering the button never parries.</p><h3>Knives</h3><p>You always fight with your hardest-hitting knife and skin with your finest one. Tap a knife in your pack to see its damage and its bonus to pelts and rare parts.</p><h3>Moving between cover</h3><p>On a phone, a ring appears round the stance button. Tap a side of it to run to cover that way, or to take a short step if there is none. A bright side has cover. To get to the far side of what you are behind, tap the side it is on. With a mouse, pale arrows float over cover instead: click one. With a controller, hold LT for stance and hold the left stick to face that way with a laser that stops where your shot would. Let go and the crosshair takes over there, and the right stick moves it. The nearest cover the laser crosses shows an A: press it to run there. Push the right stick to pick other cover, or put the crosshair on it. Your aim turns to the nearest threat as you go.</p><h3>Noise</h3><p>Gunshots draw anything hostile nearby. A shot fired during close thunder carries much less.</p><h3>Ammo</h3><p>There are five kinds, from <b>Salvaged</b> through <b>Ball</b>, <b>Hard</b> and <b>Match</b> to <b>Tidewright</b>. You can craft Salvaged with no tools, and each better set of tools opens the next kind. Traders sell the first three to anyone, Match at Regular rank with them and Tidewright at Warden. You may find a few good rounds before that. Tap the round count at the bottom to swap between the kinds you carry. On a controller, hold X. On a keyboard, press B.</p><h3>Breaking things</h3><p>Bullets break crates, bins and metal boxes when you aim at one, or fire with nobody in your sights. Melee does it quietly.</p><h3>Throwing scrap</h3><p>The small button above Fire throws a bit of scrap and shows any snag it lands near. It also sets some off. <b>Live Wires</b>, <b>Updrafts</b> and <b>Pilot Lights</b> stay dead until the next Turn, and one Live Wire takes its whole cluster with it. The <b>Gyre</b> goes slack for fourteen seconds. A <b>lamp</b> goes out for three. If a lamp catches you, it drops you at the edge of the nearest other snag, so stop and look before you walk.</p><h3>The void</h3><p><b>Hollows</b> and <b>the Quiet</b> do nothing to your body. They only take your P/S, and at 0% that kills you. Scrap breaks a Hollow until the next Turn, and opens the Quiet for twelve seconds. <b>Vacants</b> drift near the Quiet. You can only hurt one while you can see it. It glows, then throws in a straight line, so step aside or stand behind something.</p><h3>Silt</h3><p>The brown meter fills inside snags, and one creature hit in five adds a little. The fuller it is, the harder every hit lands, up to half again. At 90% it slowly kills you. A flush or a medic clears it. Gathering sticks or scrap adds one to the bag.</p><h3>Shooting stance</h3><p>Tap <b>Stance</b>, the crouched shooter above Fire. You crouch, slide in behind any cover within a few steps, and stay put. The move stick now steers the red cross hair, and the camera goes with it, well past where you are standing. Hold still for a second and your shots tighten right up. Tap an enemy and it stays on them. Drag from <b>Fire</b> for fine aim. Shots go where it points. Tap <b>Stance</b> again to stand up.</p><h3>Cover</h3><div class="cv">${[
      ['Standing in the open', 0],
      ['Behind a bare tree', 30],
      ['Standing behind cover', 34],
      ['Crouched behind cover', 68]
    ]
      .map(
        ([l, v]) =>
          `<div><span>${l}</span><i class="bar ok"><b style="width:${v}%"></b></i><small>${v}% miss</small></div>`
      )
      .join(
        ''
      )}</div><p>Sandbags, road barriers, crates, bins, cars, counters and gravestones all count. Cover works only against shots from the far side, and not at arm's length, so flank people who use it. They will do the same to you.</p><h3>Reading the edges</h3><p>In stance, a red glow at the edge of the screen marks an enemy out of view. Brighter means closer. Ripples at the edge are sounds, in or out of stance: pale for gunfire, colored for creatures.</p><h3>Melee</h3><p>Melee uses your knife if it has an edge, then the butt of your gun, then your fists. The number under it is the condition of whatever it will use. Someone who has not seen you takes more than double. Break crates, bins and metal boxes this way too.</p><h3>Injuries</h3><p>Hurt legs slow you, hurt arms and head spoil your aim, and a hurt torso makes every hit worse.</p><h3>Without stance</h3><p>Hold <b>Fire</b> and your aim finds the nearest enemy in view. It is faster, but less accurate.</p><h3>Jams</h3><p>Worn parts jam. Tap <b>Reload</b> to clear it, then fix the gun when you are safe.</p><h3>Armor</h3><p>The two numbers left of your body are head armor on top and suit armor below. They fall as your gear wears.</p>`,
  folk: () => {
    const F = FACTIONS[tf],
      g = v => FK.filter(o => o !== tf && relOf(tf, o) === v),
      row = (o, c) =>
        `<div class="rl ${c}">${emblem(o, 'emb sm')}<div><b>${FACTIONS[o].name}</b><small>${whyOf(tf, o) || 'No quarrel and no debt. They leave each other alone.'}</small></div></div>`;
    return `<div class="fr">${FK.map(f => `<button data-tf="${f}" aria-pressed="${f === tf}" aria-label="${FACTIONS[f].name}">${emblem(f, 'emb sm')}</button>`).join('')}</div><h3>${F.name}</h3><p>${F.short} ${PERK[tf][1]}</p><h3 class="ok">Friends</h3>${
      g(1)
        .map(o => row(o, 'ally'))
        .join('') || '<p>None.</p>'
    }<h3 class="bad">Enemies, who shoot on sight</h3>${
      g(-1)
        .map(o => row(o, 'enemy'))
        .join('') || '<p>None.</p>'
    }<h3 class="mid">Neutral</h3>${
      g(0)
        .map(o => row(o, 'wary'))
        .join('') || '<p>None.</p>'
    }<h3>Everyone at a glance</h3><div class="mx" role="img" aria-label="Grid of faction relations"><span></span>${FK.map(f => emblem(f, 'emb xs')).join('')}${FK.map(
      a =>
        emblem(a, 'emb xs') +
        FK.map(b => {
          const v = a === b ? 2 : relOf(a, b);
          return `<span class="m${v}">${{ 2: '', 1: '✓', 0: '·', '-1': '✕' }[v]}</span>`;
        }).join('')
    ).join(
      ''
    )}</div><p><small>✓ friends, · neutral, ✕ enemies.</small></p><p>Your own standing moves with what you do. Finishing jobs raises it with that faction and its friends. Shooting people lowers it with theirs.</p><h3 class="bad">Outcasts</h3><p>Two groups belong to nobody. They attack everyone on sight, and nothing you do changes that. Their camps are marked in red on the map.</p>${OUT.map(o => `<div class="rl enemy">${emblem(o, 'emb sm')}<div><b>${FACTIONS[o].name}</b><small>${FACTIONS[o].short}</small></div></div>`).join('')}`;
  },
  item: () =>
    ITG.map(
      ([t, L, d]) =>
        `<h3>${t}</h3><p>${d}</p>${L.map(k => `<div class="ti"><div${ITEMS[k].tier ? ` style="border-color:${TIER[ITEMS[k].tier].c}"` : ''}>${art({ k, n: 1 })}</div><div><b>${ITEMS[k].name}</b><small>${ITEMS[k].d}</small></div></div>`).join('')}`
    ).join('') +
    `<h3>Backpacks</h3><p>They add weight and rows to your pack, and show on your back. Each stash color can hold one, but none is guaranteed.</p>${Object.keys(
      PACKS
    )
      .map(
        (k, i) =>
          `<div class="ti"><div style="border-color:${TIER[i + 1].c}">${art({ k, pack: 1 })}</div><div><b>${PACKS[k].name}</b><small>+${PACKS[k].carry} kg, +${PACKS[k].rows} rows. ${PACKS[k].d}</small></div></div>`
      )
      .join('')}<h3>Hides</h3><p>Worn on the belt beside drift.</p>${Object.keys(HIDES)
      .map(
        k =>
          `<div class="ti"><div>${art({ k, hide: 1 })}</div><div><b>${HIDES[k].name}</b><small>${fxs({ k, hide: 1, q: 0 })}</small></div></div>`
      )
      .join('')}<h3>Drift and what it does</h3>${Object.keys(DRIFT)
      .map(
        k =>
          `<div class="ti"><div>${art({ k, drift: 1, q: 0 })}</div><div><b>${DRIFT[k].name}</b><small>${fxs({ k, drift: 1, q: 0 })}</small></div></div>`
      )
      .join('')}<h3>Headgear</h3><p>Whatever you wear on your head shows on your character.</p>${Object.keys(HATS)
      .map(
        k =>
          `<div class="ti"><div>${art({ k, hat: 1 })}</div><div><b>${HATS[k].name}</b><small>Head armor ${HATS[k].armor}, snag resist ${HATS[k].env}. ${HATS[k].d}</small></div></div>`
      )
      .join(
        ''
      )}<h3>Guns</h3><p>The barrel sets damage. The other four parts set how often it jams. Ammo comes in five kinds: Salvaged, Ball, Hard, Match and Tidewright.</p>`,
  prog: () =>
    `<h3>How you get ahead</h3><p>Finished jobs mark stashes on your map: a white one every 2 jobs, green every 4, blue every 6 and purple every 10. Each color can hold that color's tools, and you will always find them by the third stash of that color you open.</p>${[
      1, 2, 3, 4
    ]
      .map(
        n =>
          `<div class="tr" style="border-color:${TIER[n].c}"><h3 style="color:${TIER[n].c}">${TIER[n].n}</h3><div class="ti"><div style="border-color:${TIER[n].c}">${art({ k: TIER[n].t, n: 1 })}</div><div><b>${ITEMS[TIER[n].t].name}</b><small>Every ${EVERY[n]} finished jobs.${n > 1 ? ' Guarded.' : ''}</small></div></div><p><small>Lets you make: ${RECIPES.filter(
            r => r.tool === n && !ITEMS[r.out]?.cal
          )
            .map(r => defOf(ghostOf(r)).name.toLowerCase())
            .join(', ')}.</small></p></div>`
      )
      .join(
        ''
      )}<p>Make things at a technician's bench, or at the workbench in a building of your own. Faction leaders sell those.</p>`
};
function drawTut() {
  $('#ttabs').innerHTML = Object.keys(TT)
    .map(k => `<button data-tt="${k}" class="${tt === k ? 'on' : ''}">${TT[k]}</button>`)
    .join('');
  $('#tb_').innerHTML = TP[tt]();
}
function openTut() {
  tf = G && !$('#panel').hidden ? G.f : chosen;
  $('#tut').hidden = false;
  drawTut();
  $('#tb_').scrollTop = 0;
}
$('#tutb').addEventListener('click', e => {
  e.stopPropagation();
  audioOn();
  foley('cloth', 0.6);
  openTut();
});
$('#tclose').addEventListener('click', () => {
  $('#tut').hidden = true;
});
$('#tut').addEventListener('click', e => {
  const b = e.target.closest('[data-tt],[data-tf]');
  if (!b) return;
  if (b.dataset.tt) {
    tt = b.dataset.tt;
    foley('cloth', 0.4);
    drawTut();
    $('#tb_').scrollTop = 0;
  } else {
    tf = b.dataset.tf;
    foley('leather', 0.5);
    drawTut();
  }
});
ACT.tut = openTut;
