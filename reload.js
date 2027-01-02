// Slack Water: hands on a gun while it is being loaded. One plan per reload says where the gun tips, where each hand goes, what it is
// carrying and when every piece moves. The picture, the round count and the sound all read the same plan, so they cannot drift apart.
const RELOAD = {
    shell: 0.34, // seconds to put one shell in
    lift: 0.3, // tipping the gun up before the first
    close: 0.24, // bringing it back down
    pump: 0.46, // the same, working the pump on the way because it was run dry
    cut: 0.14, // firing in the middle: how soon the shot goes
    cutDry: 0.34, // and when it has to be pumped first
    jam: 1.1
  },
  RLKIND = {
    tender: 'rev',
    pepper: 'rev',
    stoop: 'brk',
    rowhouse: 'brk',
    sexton: 'tube',
    puddler: 'tube',
    taconic: 'lever',
    ridge: 'bolt',
    slackline: 'bolt',
    flywheel: 'belt',
    mill: 'mill',
    xbow: 'bow'
  }, // everything else takes a magazine
  RLSLAP = { shuttle: 1, murmur: 1, flywheel: 1 }, // handle locked back, then knocked home with the flat of the hand
  rlKind = k => RLKIND[k] || 'mag',
  rlOne = k => !!GUNS[k].pel && rlKind(k) !== 'mag'; // goes in one at a time, and can be stopped
let RL = null; // the reload going on now

/* ---------- the plan ---------- */
// where the hand holds the magazine: along the gun, and below it
function rlMagAt(k) {
  if (k === 'trolley') return [5, 8.6];
  if (GUNS[k].kg < 1.2) return [-0.7, 7.4];
  const g = LGUN[k] || LGUN.ninth;
  return g.drum ? [9.6, 10.6] : { 1: [9.4, 6.2], 2: [12.2, 9.8], 3: [9.4, 10.8] }[g.mg] || [9.4, 8];
}
// gun: pitch up, turn, roll, then forward, right, up. hands and the rest: [second, where]
function rlPlan(k, { dry = 0, n = 1, T = 1.3, jam = 0, q = 1 } = {}) {
  const kind = rlKind(k),
    pistol = GUNS[k].kg < 1.2,
    one = !jam && rlOne(k),
    P = {
      k,
      kind,
      dry,
      n,
      jam,
      q,
      one,
      pistol,
      T,
      e: 0,
      load: [],
      hand: [[0, 'fore']],
      grip: [[0, 'grip']],
      gun: [],
      rack: [[0, 0]],
      hinge: [[0, 0]],
      cyl: [[0, 0]],
      cover: [[0, 0]],
      pull: [[0, 0]],
      mag: [[0, 'in']],
      item: [],
      steps: []
    },
    a = v => v * T,
    say = (t, step, v, r) => P.steps.push([t, step, v, r]),
    hand = (...L) => P.hand.push(...L),
    slap = RLSLAP[k];
  if (jam) {
    const beat = [
        [0.06, 0],
        [0.2, 1],
        [0.3, 1],
        [0.35, 0],
        [0.56, 0],
        [0.7, 1],
        [0.76, 1],
        [0.81, 0]
      ],
      ch = { rev: 'cyl', brk: 'hinge', bow: 'pull' }[kind] || 'rack';
    P.T = RELOAD.jam;
    P[ch].push(...beat);
    if (kind === 'bolt' || kind === 'lever') P.grip.push([0.06, 'rk'], [0.84, 'rk'], [1.02, 'grip']);
    else if (kind === 'mill') P.grip.push([0.1, 'mseat'], [0.84, 'mseat'], [1.02, 'grip']);
    else if (kind !== 'brk')
      hand([0.06, kind === 'rev' ? 'cyl' : 'rk'], [0.84, kind === 'rev' ? 'cyl' : 'rk'], [1.02, 'fore']);
    P.gun.push([0, 0.1, -0.3, 0.9, -2, 0, 0], [0.2, 0.2, -0.3, 1, -4, 0, 0.5], [0.35, 0.05, -0.3, 0.9, -1, 0, 0]);
    P.gun.push([0.56, 0.1, -0.3, 0.9, -2, 0, 0], [0.7, 0.2, -0.3, 1, -4, 0, 0.5], [0.81, 0.05, -0.3, 0.9, -1, 0, 0]);
    say(0.1, 'rack_back');
    say(0.34, 'rack_home');
    say(0.62, 'rack_back', 0.9);
    say(0.79, 'rack_home');
    return P;
  }
  if (kind === 'tube') {
    const S = RELOAD.lift * q,
      E = RELOAD.shell * q,
      up = [1.0, -0.35, 0.55, -3, 0, -3];
    P.gun.push([0, ...up]);
    for (let i = 0; i < n; i++) {
      const t = S + i * E;
      hand([t - (i ? E * 0.02 : 0), 'chest'], [t + E * 0.5, 'port'], [t + E * 0.72, 'portin'], [t + E * 0.84, 'port']);
      P.item.push([t, t + E * 0.72, 'shell']);
      P.gun.push([t + E * 0.5, ...up], [t + E * 0.74, 1.08, -0.35, 0.55, -3, 0, -1.9], [t + E, ...up]);
      P.load.push(t + E * 0.72);
      say(t + E * 0.58, 'round_in');
    }
    const t = S + n * E;
    P.T = t + (dry ? RELOAD.pump : RELOAD.close) * q;
    if (dry) {
      hand([t + 0.12 * q, 'rk'], [t + 0.36 * q, 'rk'], [P.T, 'fore']);
      P.gun.push([t + 0.14 * q, 0.5, -0.2, 0.15, -2, 0, 0], [t + 0.24 * q, 0.62, -0.2, 0.15, -4, 0, 1]);
      P.gun.push([t + 0.35 * q, 0.3, -0.1, 0, 0, 0, 0]);
      P.rack.push([t + 0.13 * q, 0], [t + 0.24 * q, 1], [t + 0.27 * q, 1], [t + 0.35 * q, 0]);
      say(t + 0.14 * q, 'rack_back');
      say(t + 0.3 * q, 'rack_home');
    } else hand([P.T, 'fore']);
  } else if (kind === 'brk') {
    const z = one ? q : T / (RELOAD.lift + RELOAD.shell + RELOAD.close),
      S = RELOAD.lift * z,
      E = RELOAD.shell * z,
      t1 = S + n * E,
      open = [0.5, -0.35, 0.35, -2, 0, -2];
    P.gun.push([0, 0.1, -0.1, 0, 0, 0, 0], [S * 0.4, 0.62, -0.35, 0.3, -2, 0, 1], [S, ...open]);
    P.hinge.push([S * 0.35, 0], [S * 0.8, 1], [t1 + 0.04 * z, 1], [t1 + 0.13 * z, 0]);
    say(S * 0.35, 'open');
    for (let i = 0; i < n; i++) {
      const t = S + i * E;
      hand([t, 'chest'], [t + E * 0.5, 'breechup' + (i % 2)], [t + E * 0.74, 'breech' + (i % 2)]);
      hand([t + E * 0.84, 'breechup' + (i % 2)]);
      P.item.push([t, t + E * 0.74, 'shell']);
      P.load.push(t + E * 0.74);
      say(t + E * 0.6, 'round_in');
    }
    P.T = t1 + RELOAD.close * z;
    // shut with a flick of the wrist
    P.gun.push(
      [t1, ...open],
      [t1 + 0.05 * z, 0.3, -0.35, 0.3, -2, 0, -3],
      [t1 + 0.13 * z, 0.95, -0.2, 0.1, -1, 0, 1.5]
    );
    hand([t1 + 0.06 * z, 'chest'], [P.T, 'fore']);
    say(t1 + 0.09 * z, 'close');
  } else if (kind === 'rev') {
    P.cyl.push([a(0.06), 0], [a(0.13), 1], [a(0.86), 1], [a(0.9), 0]);
    P.gun.push(
      [a(0.08), 0.2, -0.4, 0.3, -3, 0, 0],
      [a(0.2), 1.15, -0.5, 0.3, -4, 0, 2],
      [a(0.27), 1.15, -0.5, 0.3, -4, 0, 3]
    );
    P.gun.push(
      [a(0.36), -0.45, -0.5, 0.3, -4, 0, 0],
      [a(0.84), -0.4, -0.5, 0.3, -4, 0, 0],
      [a(0.91), 0.25, -0.2, -0.3, -2, 0, 1]
    );
    hand([a(0.1), 'cyl'], [a(0.2), 'ejector'], [a(0.33), 'chest']);
    const m = Math.min(6, n);
    for (let i = 0; i < m; i++) {
      const t = a(0.36 + (i * 0.46) / m),
        w = a(0.46 / m);
      hand([t + w * 0.35, 'cylup'], [t + w * 0.8, 'cyl']);
      say(t + w * 0.7, 'round_in');
    }
    P.item.push([a(0.33), a(0.82), 'rounds']);
    hand([a(0.85), 'cylup'], [a(0.9), 'cyl'], [T, 'fore']);
    say(a(0.06), 'open');
    say(a(0.19), 'mag_out', 0.4, 1.2);
    say(a(0.89), 'close');
  } else if (kind === 'bolt') {
    P.grip.push(
      [a(0.12), 'rk'],
      [a(0.28), 'rk'],
      [a(0.4), 'beltr'],
      [a(0.54), 'clip'],
      [a(0.64), 'clipin'],
      [a(0.7), 'clip']
    );
    P.grip.push([a(0.78), 'rk'], [a(0.9), 'rk'], [T, 'grip']);
    P.rack.push([a(0.12), 0], [a(0.26), 1], [a(0.8), 1], [a(0.89), 0]);
    P.item.push([a(0.4), a(0.64), 'clip']);
    P.gun.push(
      [a(0.12), 0.25, -0.2, -0.3, 0, 0, 0],
      [a(0.26), 0.35, -0.2, -0.35, -2, 0, 0],
      [a(0.54), 0.3, -0.25, -0.1, 0, 0, -1]
    );
    P.gun.push(
      [a(0.64), 0.22, -0.25, -0.1, 0, 0, -2.4],
      [a(0.78), 0.3, -0.2, -0.3, 0, 0, 0],
      [a(0.89), 0.15, -0.1, -0.2, 1, 0, 0]
    );
    say(a(0.1), 'open');
    say(a(0.18), 'rack_back', 0.9);
    say(a(0.48), 'belt', 0.5, 1.1);
    say(a(0.6), 'mag_in', 0.8, 1.1);
    say(a(0.85), 'rack_home');
    say(a(0.91), 'open', 0.6, 0.9);
  } else if (kind === 'lever') {
    const m = Math.min(4, n),
      end = dry ? 0.72 : 0.84;
    P.gun.push([a(0.12), 0.55, -0.35, -0.5, -2, 0, -2], [a(end), 0.55, -0.35, -0.5, -2, 0, -2]);
    for (let i = 0; i < m; i++) {
      const w = a((end - 0.12) / m),
        t = a(0.12) + i * w;
      hand([t, 'chest'], [t + w * 0.5, 'gate'], [t + w * 0.72, 'gatein']);
      P.item.push([t, t + w * 0.72, 'round']);
      say(t + w * 0.6, 'round_in');
    }
    hand([a(end + 0.1), 'fore']);
    if (dry) {
      P.grip.push([a(0.74), 'grip'], [a(0.78), 'rk'], [a(0.95), 'rk'], [T, 'grip']);
      P.rack.push([a(0.77), 0], [a(0.85), 1], [a(0.87), 1], [a(0.94), 0]);
      P.gun.push([a(0.8), 0.3, -0.1, 0, 0, 0, 0], [a(0.86), 0.75, -0.1, 0, -1, 0, 2], [a(0.94), 0.1, 0, 0, 0, 0, 0]);
      say(a(0.79), 'rack_back');
      say(a(0.9), 'rack_home');
    }
  } else if (kind === 'bow') {
    P.pull = [
      [0, 1],
      [a(0.16), 1],
      [a(0.42), 0]
    ];
    P.gun.push(
      [a(0.14), -0.45, -0.2, 0, 0, 0, -4],
      [a(0.42), -0.3, -0.2, 0, 2, 0, -3],
      [a(0.6), 0.2, -0.2, 0, 0, 0, 0]
    );
    P.gun.push([a(0.82), 0.1, -0.1, 0, 0, 0, 0]);
    hand([a(0.14), 'rk'], [a(0.43), 'rk'], [a(0.56), 'chest'], [a(0.72), 'arrowup'], [a(0.82), 'arrow'], [T, 'fore']);
    P.item.push([a(0.56), a(0.82), 'arrow']);
    say(a(0.2), 'rack_back', 0.9);
    say(a(0.42), 'open');
    say(a(0.78), 'mag_in', 0.6, 1.2);
  } else if (kind === 'mill') {
    P.grip.push([a(0.08), 'mseat'], [a(0.14), 'mseat'], [a(0.26), 'mback'], [a(0.38), 'mback'], [a(0.54), 'mout']);
    P.grip.push([a(0.6), 'mseat'], [a(0.68), 'mout'], [a(0.73), 'mseat'], [a(0.82), 'mseat'], [a(0.92), 'grip']);
    P.mag.push([a(0.14), 'hand'], [a(0.6), 'in']);
    P.gun.push([a(0.1), 0.12, 0, 0, 0, 0, -1], [a(0.57), 0.12, 0, 0, 0, 0, -1], [a(0.6), 0.04, 0, 0, 0, 0, -2.4]);
    P.gun.push([a(0.68), 0.1, 0, 0, 0, 0, -1], [a(0.73), 0.0, 0, 0, 0, 0, -2.6], [a(0.9), 0, 0, 0, 0, 0, 0]);
    say(a(0.07), 'cover', 1, 0.9);
    say(a(0.14), 'mag_out', 0.9, 0.75);
    say(a(0.44), 'belt', 0.8, 0.9);
    say(a(0.59), 'mag_in', 1, 0.72);
    say(a(0.73), 'cover', 1, 1.05);
    say(a(0.86), 'rack_back', 1, 0.8);
    say(a(0.89), 'rack_home', 1, 0.8);
  } else {
    // a magazine or a drum
    const belt = kind === 'belt',
      big = GUNS[k].kg > 5,
      r = big ? 0.75 : pistol || GUNS[k].kg < 1.8 ? 1.12 : 1,
      tip = pistol ? [0.6, -0.5, 0.6, -3, 0, 2] : [0.38, -0.3, 0.42, -2, 0, 0],
      bump = [tip[0] + 0.14, tip[1], tip[2], tip[3], 0, tip[5] + 2],
      side = pistol ? [0.12, -0.55, 0.85, -4, 0, 1] : [0.12, -0.2, 0.15, -1, 0, 0],
      yank = pistol ? [0.5, -0.6, 0.95, -7, 0, 2.6] : [0.2, -0.2, 0.15, -3, 0, 0.6],
      snap = pistol ? [-0.05, -0.45, 0.7, 0.5, 0, 0] : [0.02, -0.15, 0.1, 1, 0, -0.5];
    if (slap && dry) {
      // handle back and locked, magazine, then the slap
      const c = belt ? 1 : 0;
      P.gun.push([a(0.05), ...side], [a(0.13), ...yank], [a(0.22), ...tip]);
      hand([a(0.05), 'rk'], [a(0.14), 'rk']);
      P.rack.push([a(0.05), 0], [a(0.13), 1], [a(0.82), 1], [a(0.845), 0]);
      say(a(0.07), 'rack_back', 0.85, r);
      hand([a(0.22), 'seat'], [a(0.25), 'seat'], [a(0.31), 'pullout'], [a(0.38), 'belt'], [a(0.42), 'belt']);
      hand([a(0.51), 'pullout'], [a(0.57), 'seat'], [a(0.61), 'seat']);
      P.mag.push([a(0.25), 'hand'], [a(0.4), 'hand'], [a(0.57), 'in']);
      if (c) {
        P.cover.push([a(0.14), 0], [a(0.19), 1], [a(0.68), 1], [a(0.71), 0]);
        hand([a(0.65), 'top'], [a(0.71), 'topin']);
        say(a(0.17), 'cover', 1, 0.9);
        say(a(0.62), 'belt', 0.8, 0.9);
        say(a(0.7), 'cover', 1, 1.05);
      }
      hand([a(0.76), 'high'], [a(0.79), 'high'], [a(0.84), 'rk'], [a(0.87), 'past'], [T, 'fore']);
      P.gun.push([a(0.51), ...tip], [a(0.57), ...bump], [a(0.63), ...tip], [a(0.76), ...side], [a(0.81), ...side]);
      P.gun.push([a(0.85), -0.1, -0.1, 0, 0.5, 0, -2.4], [a(0.92), 0.04, 0, 0, 0, 0, 0]);
      say(a(0.25), 'mag_out', 0.8, r);
      say(a(0.53), 'mag_in', 1, r);
      say(a(0.825), 'slap', 1, r);
      say(a(0.83), 'rack_home', 1, r);
    } else {
      const d = dry && !belt,
        t = dry ? [0.06, 0.06, 0.16, 0.3, 0.36, 0.48, 0.56, 0.62] : [0.1, 0.14, 0.24, 0.38, 0.46, 0.62, 0.71, 0.78];
      P.gun.push([a(0.1), ...tip], [a(t[5]), ...tip], [a(t[6]), ...bump], [a(t[7]), ...tip]);
      if (d) {
        // empty: it falls out on its own while the hand is already going for the next
        P.mag.push([a(0.06), 'gone'], [a(0.33), 'hand'], [a(t[6]), 'in']);
        P.falls = a(0.06);
        hand([a(0.26), 'belt'], [a(0.36), 'belt']);
      } else {
        hand([a(t[0]), 'seat'], [a(t[1]), 'seat'], [a(t[2]), 'pullout'], [a(t[3]), 'belt'], [a(t[4]), 'belt']);
        P.mag.push([a(t[1]), 'hand'], [a(t[6]), 'in']);
      }
      hand([a(t[5]), 'pullout'], [a(t[6]), 'seat'], [a(t[7]), 'seat']);
      if (belt) {
        P.cover.push([a(0.04), 0], [a(0.1), 1], [a(0.84), 1], [a(0.88), 0]);
        hand([a(0.82), 'top'], [a(0.88), 'topin']);
        say(a(0.05), 'cover', 1, 0.9);
        say(a(0.78), 'belt', 0.8, 0.9);
        say(a(0.87), 'cover', 1, 1.05);
      }
      say(a(t[1]) - 0.02, 'mag_release', 0.85, r);
      say(a(t[1]) + 0.02, 'mag_out', 0.8, r);
      say(a(t[6]) - 0.06, 'mag_in', 1, r);
      if (!pistol && GUNS[k].kg > 2.4) say(a(t[7]) - 0.04, 'slap', 0.5, r);
      if (dry) {
        // and only then is there nothing in the chamber: take hold of it, all the way back, let go
        if (pistol) P.rack.push([0.01, 0], [0.04, 0.5], [a(0.77), 0.5]);
        else P.rack.push([a(0.76), 0]);
        P.rack.push([a(0.86), 1], [a(0.885), 1], [a(0.91), 0]);
        hand([a(0.73), 'rk'], [a(0.885), 'rk'], [a(0.93), 'past'], [T, 'fore']);
        P.gun.push([a(0.74), ...side], [a(0.86), ...yank], [a(0.885), ...yank], [a(0.92), ...snap]);
        say(a(0.78), 'rack_back', 0.85, r);
        say(a(0.885), 'rack_home', 1, r);
      } else hand([T, 'fore']);
    }
  }
  return P;
}
const rlGap = (K_, e) => {
    let i = K_.length - 1;
    while (i > 0 && K_[i][0] > e) i--;
    const a = K_[i],
      b = K_[i + 1] || a;
    return [a, b, b === a ? 0 : smooth(0, 1, (e - a[0]) / Math.max(1e-4, b[0] - a[0]))];
  },
  rlNum = (K_, e) => {
    const [a, b, s] = rlGap(K_, e);
    return a[1] + (b[1] - a[1]) * s;
  };

/* ---------- loading ---------- */
const rlSay = (step, g, more) =>
  eventBus.emit('audio:event', { name: 'weapon:reload_step', step, weapon_id: g.k, ...more });
function rlBegin(g, jam = 0) {
  const room = Math.min(magOf(g) - g.mag, count('a' + GUNS[g.k].cal + g.am));
  RL = rlPlan(g.k, { dry: g.mag <= 0 ? 1 : 0, n: Math.max(1, room), T: reloadT(g), jam, q: 1 - (g.up.rl || 0) });
  RL.g = g;
  RL.got = RL.at = 0;
  RL.held = inp.fire; // a trigger already down does not count as a new pull
  reload = RL.T;
  eventBus.emit('audio:event', {
    name: 'weapon:reload_start',
    weapon_id: g.k,
    rounds_to_load: jam ? 0 : room,
    duration_s: RL.T,
    clearing_jam: !!jam
  });
}
function rlTick() {
  const R_ = RL,
    g = R_?.g;
  if (!R_) return;
  if (g !== gun()) {
    reload = 0;
    RL = null;
    return;
  }
  if (!inp.fire) R_.held = 0;
  R_.e = Math.min(R_.T, R_.T - reload);
  for (; R_.at < R_.steps.length && R_.steps[R_.at][0] <= R_.e; R_.at++) {
    const [, step, v, r] = R_.steps[R_.at];
    rlSay(step, g, { force: v ?? 1, pace: r ?? 1 });
  }
  if (R_.falls && R_.e >= R_.falls) {
    R_.falls = 0;
    rlDrop(g.k);
  }
  while (R_.one && !R_.cut && R_.got < R_.n && R_.e >= R_.load[R_.got]) rlPut(g);
}
function rlPut(g) {
  RL.got++;
  if (g.mag >= magOf(g) || !take('a' + GUNS[g.k].cal + g.am, 1)) return;
  g.mag++;
  stats();
}
function rlStop(g) {
  // firing with a shell in hand: leave it, close up, and shoot with what is in there
  const R_ = RL;
  if (!R_?.one || R_.cut || R_.held || g.mag <= 0 || inJar(G.x, G.y)) return;
  const pump = R_.dry && R_.kind === 'tube',
    d = (pump ? RELOAD.cutDry : RELOAD.cut) * R_.q;
  R_.cut = { e: R_.e, pump };
  R_.T = R_.e + d;
  R_.at = 0;
  R_.steps = pump
    ? [
        [R_.e + d * 0.4, 'rack_back'],
        [R_.e + d * 0.8, 'rack_home']
      ]
    : R_.kind === 'brk'
      ? [[R_.e + d * 0.5, 'close']]
      : [];
  reload = d;
}
function rlDrop(k) {
  const a = G.ang;
  drops.push({
    brass: 1,
    mg: GUNS[k].kg < 1.2 ? 1 : 1.5,
    b: 1,
    x: G.x + Math.cos(a) * 11,
    y: G.y + Math.sin(a) * 11,
    z: 32,
    vx: Math.cos(a - 1) * 14,
    vy: Math.sin(a - 1) * 14,
    vz: -20
  });
}

/* ---------- the picture ---------- */
// gq: where a point of the gun lands, with the gun level. Q: the same for the body. Gives back the two hands
function reloadHold(R_, gq, Q, H, L, k, aim) {
  const cut = R_.cut,
    e = cut ? cut.e : R_.e,
    gone = cut ? smooth(0, 1, (R_.e - cut.e) / Math.max(0.01, R_.T - cut.e)) : 0,
    { kind, pistol } = R_,
    env = smooth(0, 0.15, e) * (cut ? 1 - gone : 1 - smooth(R_.T - 0.17, R_.T, e)),
    [ga, gb, gs] = rlGap(R_.gun, e),
    [pi, yw, ro, df, dr, du] = [1, 2, 3, 4, 5, 6].map(i => (ga[i] + (gb[i] - ga[i]) * gs) * env),
    rack = cut ? (cut.pump ? Math.sin(3.1416 * clamp((gone - 0.3) / 0.65, 0, 1)) : 0) : rlNum(R_.rack, e),
    hinge = rlNum(R_.hinge, e) * 0.75 * (1 - smooth(0, 0.6, gone)),
    cyl = rlNum(R_.cyl, e),
    cover = rlNum(R_.cover, e),
    pull = rlNum(R_.pull, e),
    f0 = pistol ? 14 : 5,
    pv = pistol ? [14, 3, 41] : kind === 'mill' ? [7, 6, 25] : [9, 3, 39],
    [cp, sp, cy, sy, cr, sr] = [pi, yw, ro].flatMap(v => [Math.cos(v), Math.sin(v)]),
    T = (f, r, u) => {
      if (hinge > 0 && f > f0 + 13) {
        const a = f - f0 - 13,
          c = u - 40;
        f = f0 + 13 + a * Math.cos(hinge) + c * Math.sin(hinge);
        u = 40 - a * Math.sin(hinge) + c * Math.cos(hinge);
      }
      const a = f - pv[0],
        b0 = r - pv[1],
        c0 = u - pv[2],
        b = b0 * cr + c0 * sr,
        c = c0 * cr - b0 * sr,
        x = a * cp - c * sp,
        z = a * sp + c * cp;
      return gq(pv[0] + df + x * cy - b * sy, pv[1] + dr + x * sy + b * cy, pv[2] + du + z);
    },
    at = (d, s, h) => T(f0 + d, 3 + s, 41 - h),
    mg = rlMagAt(k),
    lift = Math.min(1, rack * 4),
    rk = () =>
      kind === 'tube'
        ? at(17.5 - 4.5 * rack, 0, 1.2)
        : kind === 'bolt'
          ? at(4.8 - 5 * rack, 1.4, 1.6 - 3 * lift)
          : kind === 'lever'
            ? at(4.4 + 2.6 * rack, 0.4, 4.4 + 3.6 * rack)
            : kind === 'bow'
              ? at(4 + pull * 9, 0, -2)
              : pistol
                ? at(2.4 - 4.4 * rack, -0.5, -2.2)
                : RLSLAP[k]
                  ? at(16 - 4.5 * rack, -3, -2.4)
                  : at(7 - 4 * rack, -2.4, -0.8),
    W = {
      rk,
      seat: () => (kind === 'mill' ? Q(0, 0, 0) : at(mg[0], 0, mg[1])),
      pullout: () => at(mg[0] - 1, -2.5, mg[1] + 7),
      belt: () => Q(3, -9.4, H + 0.5),
      beltr: () => Q(3, 9.6, H + 1),
      chest: () => Q(8.2, -6.4, H + 3.5),
      port: () => at(7.4, -1.4, 4.6),
      portin: () => at(11, -0.4, 2.6),
      breech0: () => at(12.4, -1.1, -1),
      breech1: () => at(12.4, 1.1, -1),
      breechup0: () => at(8.6, -2.4, -4),
      breechup1: () => at(8.6, -0.4, -4),
      cyl: () => at(2.4, -4 * cyl - 0.6, 0.2),
      cylup: () => at(-1.6, -4 * cyl - 1, -1.4),
      ejector: () => at(8, -4 * cyl - 0.4, 0),
      gate: () => at(5.6, -3, 1),
      gatein: () => at(8.8, -1.6, 0.4),
      clip: () => at(8, 0, -6),
      clipin: () => at(8, 0, -2.4),
      arrowup: () => at(9, -2, -5),
      arrow: () => at(11, 0, -3),
      top: () => at(5, -1, -9),
      topin: () => at(5, 0, -2.6),
      high: () => at(18, -7, -13),
      past: () => (pistol ? at(-5, -2.5, -3) : RLSLAP[k] ? at(17, -5, 4) : at(-1, -4, -1.5)),
      mseat: () => Q(4, 9.6, H - 3.5),
      mout: () => Q(5, 14, H + 3),
      mback: () => Q(-6, 13, H + 3)
    },
    track = (K_, own, home) => {
      const [a, b, s] = rlGap(K_, e),
        A = W[a[1]]?.() || own,
        B = W[b[1]]?.() || own || A,
        p = v3.mix(A || B, B, s);
      if (!cut || !own) return p;
      return v3.mix(p, home || own, smooth(0, 0.35, gone));
    },
    where = rlGap(R_.mag, e)[0][1],
    held = kind === 'mill' ? () => v3.sub(track(R_.grip), W.mseat()) : () => v3.sub(track(R_.hand), W.seat());
  let h;
  RLP = {
    rack: kind === 'bow' ? 0 : rack,
    cyl,
    pull,
    mag: where === 'gone' ? 0 : 1,
    md: where === 'hand' ? held() : null,
    arrow: kind !== 'bow' || e >= R_.T * 0.82 || R_.jam ? 1 : 0
  };
  try {
    h = gunShape(T, k, L, aim + (1 - aim) * env, kind === 'bow' ? pull : 0, 0);
  } finally {
    RLP = RLP0;
  }
  // the small parts that only show while somebody is at them
  const hi = '#8b8780';
  if (kind === 'belt' && cover > 0.02) {
    const t = cover * 1.25;
    tube([at(12, 0, -2), at(12 - 9 * Math.cos(t), 0, -2 - 9 * Math.sin(t))], [1.5, 1.4], '#4d4a48', L, 3);
  }
  if ((kind === 'mag' || kind === 'belt') && !pistol && rack > 0.01) {
    const d = RLSLAP[k] ? 16 - 4.5 * rack : 7 - 4 * rack,
      u = RLSLAP[k] ? -1.2 : -0.6;
    tube([at(d, 0, u), at(d, -2.8, u - 0.8)], [0.75, 0.85], hi, L, 3);
  }
  const h1 = track(R_.grip, h[0]),
    h2 = track(R_.hand, h[1], cut?.pump ? v3.mix(rk(), h[1], smooth(0.8, 1, gone)) : h[1]),
    it = !cut && R_.item.find(i => e >= i[0] && e < i[1]);
  if (it) {
    const c = kind === 'bolt' ? h1 : h2,
      o = at(0, 0, 0),
      way = (d, s = 0, u = 0) => v3.add(c, v3.sub(at(d, s, -u), o)),
      bar = (d0, d1, w, col, s, u) => tube([way(d0, s, u), way(d1, s, u)], [w, w], col, L, 4);
    if (it[2] === 'shell') {
      bar(0.6, 4.4, 1.15, '#b23a28', 0, 0.5);
      bar(-0.4, 0.8, 1.2, '#d0a44e', 0, 0.5);
    } else if (it[2] === 'round') bar(0, 3.6, 0.75, '#d0a44e', 0, 0.5);
    else if (it[2] === 'rounds') for (const s of [-1, 0, 1]) bar(0.6, 3, 0.6, '#d0a44e', s, 0.4);
    else if (it[2] === 'clip') for (const u of [0, -1.5, -3]) bar(-1.6, 3, 0.7, '#d0a44e', 0, u);
    else if (it[2] === 'arrow') bar(-7, 12, 0.6, '#c9a86a', 0, 0.4);
  }
  return [h1, h2];
}
