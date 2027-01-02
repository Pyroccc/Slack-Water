// Slack Water: up to four of you. No server: the browsers talk straight to each other, and the only thing passed by hand is a code each way.
// Everybody runs the creatures and people that turned up near them; the others see those as echoes. Hits travel to whoever owns the thing.
let NET = null;
const NICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] },
  NCOL = ['#ffd27a', '#9fe8ff', '#c7f59a', '#ffb3c7'];
const canNet = () => typeof RTCPeerConnection === 'function',
  b64u = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  unb = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
function packSdp(sdp, tag) {
  const g = r => (sdp.match(r) || [])[1] || '',
    fp = g(/a=fingerprint:sha-256 ([0-9A-F:]+)/i)
      .split(':')
      .map(h => String.fromCharCode(parseInt(h, 16)))
      .join(''),
    C = [...sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gi)]
      .map(m => m[1] + '|' + m[2] + '|' + m[3][0])
      .slice(0, 6);
  return 'SW' + tag + b64u([g(/a=ice-ufrag:(\S+)/), g(/a=ice-pwd:(\S+)/), C.join(',')].join('~') + '~' + fp);
}
function openSdp(code) {
  const m = String(code).match(/SW([OA])([0-3])([A-Za-z0-9_-]{60,})/);
  if (!m) return null;
  const s = unb(m[3]),
    i = s.length - 32,
    [uf, pw, cs] = s.slice(0, i - 1).split('~'),
    fp = [...s.slice(i)].map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(':');
  if (!uf || !pw) return null;
  let n = 0;
  const cand = (cs || '')
    .split(',')
    .filter(Boolean)
    .map(c => {
      const [a, p, t] = c.split('|');
      n++;
      return `a=candidate:${n} 1 udp ${t === 'h' ? 2122260223 - n : 1686052607 - n} ${a} ${p} typ ${t === 'h' ? 'host' : 'srflx raddr 0.0.0.0 rport 0'}\r\n`;
    })
    .join('');
  return {
    type: m[1] === 'O' ? 'offer' : 'answer',
    slot: +m[2],
    sdp: `v=0\r\no=- 4611731400430051336 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\na=msid-semantic: WMS\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\n${cand}a=ice-ufrag:${uf}\r\na=ice-pwd:${pw}\r\na=ice-options:trickle\r\na=fingerprint:sha-256 ${fp}\r\na=setup:${m[1] === 'O' ? 'actpass' : 'active'}\r\na=mid:0\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n`
  };
}
const gathered = pc =>
  new Promise(r => {
    if (pc.iceGatheringState === 'complete') return r();
    const t = setTimeout(r, 3500);
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(t);
        r();
      }
    });
  });
const netName = () => ($('#nm')?.value || $('#pname')?.value || NET?.nm || G?.name || 'Stranger').slice(0, 18);
function wire(P) {
  P.pc = new RTCPeerConnection(NICE);
  P.r = P.pc.createDataChannel('r', { negotiated: true, id: 0 });
  P.u = P.pc.createDataChannel('u', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
  for (const c of [P.r, P.u])
    c.onmessage = e => {
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      P.at = performance.now();
      netIn(P, m);
    };
  P.r.onopen = () => {
    P.up = 1;
    P.st = 'on';
    P.at = performance.now();
    if (NET.host) netTo(P, { t: 'hi', id: P.id, nm: NET.nm, f: NET.f });
    else netTo(P, { t: 'me', nm: NET.nm, look: LOOK0 });
    drawCoop();
  };
  const gone = () => {
    if (P.dead) return;
    P.dead = 1;
    dropPeer(P);
  };
  P.r.onclose = gone;
  P.pc.onconnectionstatechange = () => {
    if (P.pc.connectionState === 'failed') {
      P.st = 'bad';
      if (P.up) gone();
      drawCoop();
    }
  };
  return P;
}
const netTo = (P, m) => {
    try {
      if (P?.r?.readyState === 'open') P.r.send(JSON.stringify(m));
    } catch (e_) {
      oops(e_, 'net');
    }
  },
  netFast = (P, m) => {
    try {
      if (P?.u?.readyState === 'open' && P.u.bufferedAmount < 60000) P.u.send(JSON.stringify(m));
    } catch (e_) {
      oops(e_, 'net');
    }
  };
const links = () => (NET ? NET.L.filter(P => P.up && !P.dead) : []),
  netAll = (m, fast) => {
    if (!NET) return;
    m.o = NET.id;
    for (const P of links()) (fast ? netFast : netTo)(P, m);
  };
const netOn = () => !!NET?.live;
function hostGame() {
  NET = { host: 1, id: 0, L: [], P: {}, live: 0, nm: netName(), f: chosen };
  drawCoop();
}
async function invite(i) {
  const old = NET.L.find(P => P.id === i);
  if (old) {
    old.dead = 1;
    try {
      old.pc.close();
    } catch (e_) {
      oops(e_, 'net');
    }
    NET.L = NET.L.filter(P => P !== old);
  }
  const P = { id: i, st: 'code' };
  NET.L.push(P);
  try {
    wire(P);
    await P.pc.setLocalDescription(await P.pc.createOffer());
    drawCoop();
    await gathered(P.pc);
    P.code = packSdp(P.pc.localDescription.sdp, 'O' + i);
    P.st = 'wait';
  } catch (e) {
    P.st = 'bad';
    P.err = e.message;
  }
  drawCoop();
}
async function takeReply(txt) {
  const a = openSdp(txt);
  if (!a || a.type !== 'answer') {
    NET.msg = 'That is not a reply code. It should start with SWA.';
    return drawCoop();
  }
  const P = NET.L.find(q => q.id === a.slot);
  if (!P || P.up) {
    NET.msg = 'That reply belongs to an invitation that is no longer open. Send a new one.';
    return drawCoop();
  }
  try {
    await P.pc.setRemoteDescription({ type: 'answer', sdp: a.sdp });
    P.st = 'join';
    NET.msg = '';
    setTimeout(() => {
      if (P.st === 'join') {
        P.st = 'bad';
        drawCoop();
      }
    }, 20000);
  } catch (e) {
    NET.msg = 'That code did not open: ' + e.message;
  }
  drawCoop();
}
async function joinGame(txt) {
  const o = openSdp(txt);
  if (!o || o.type !== 'offer') {
    NET = { join: 1, L: [], P: {}, msg: 'That is not an invitation. It should start with SWO.' };
    return drawCoop();
  }
  NET = { host: 0, id: o.slot, L: [], P: {}, live: 0, nm: netName(), join: 1 };
  const P = { id: 0, st: 'code' };
  NET.L.push(P);
  try {
    wire(P);
    await P.pc.setRemoteDescription({ type: 'offer', sdp: o.sdp });
    await P.pc.setLocalDescription(await P.pc.createAnswer());
    drawCoop();
    await gathered(P.pc);
    P.code = packSdp(P.pc.localDescription.sdp, 'A' + o.slot);
    P.st = 'wait';
  } catch (e) {
    P.st = 'bad';
    P.err = e.message;
  }
  drawCoop();
}
function dropPeer(P) {
  const id = P.id,
    nm = NET?.P[id]?.nm || 'Your friend';
  if (!NET) return;
  NET.L = NET.L.filter(q => q !== P);
  if (NET.host) {
    delete NET.P[id];
    ents = ents.filter(e => e.co !== id && e.gh !== id);
    netAll({ t: 'bye', id });
    if (NET.live) note(`${nm} left.`, 5);
  } else {
    ents = ents.filter(e => !e.co && e.gh === undefined);
    const was = NET.live;
    NET = null;
    if (was) note('The connection to the host is gone. You carry on alone from here.', 8);
    else {
      NET = { join: 1, L: [], P: {}, msg: 'The host closed the game.' };
    }
  }
  drawCoop();
}
function netQuit() {
  if (!NET) return;
  for (const P of NET.L) {
    P.dead = 1;
    try {
      P.pc.close();
    } catch (e_) {
      oops(e_, 'net');
    }
  }
  ents = ents.filter(e => !e.co && e.gh === undefined);
  NET = null;
  drawCoop();
}
/* ---------- what comes in ---------- */
const roster = () => ({
  t: 'who',
  L: Object.entries(NET.P)
    .map(([id, p]) => [+id, p.nm, p.look])
    .concat([[0, NET.nm, G?.look || LOOK0]])
});
function netIn(P, m) {
  if (!NET) return;
  if (NET.host) {
    m.o = P.id;
    if (m.to !== undefined && m.to !== 0) {
      const Q = links().find(q => q.id === m.to);
      return Q && netTo(Q, m);
    }
    if (m.to === undefined && !['me'].includes(m.t))
      for (const Q of links()) if (Q !== P) (m.t === 's' ? netFast : netTo)(Q, m);
  }
  const o = m.o,
    p = NET.P[o];
  switch (m.t) {
    case 'hi':
      NET.id = m.id;
      NET.f = m.f;
      NET.P[0] = { nm: m.nm };
      P.st = 'on';
      drawCoop();
      break;
    case 'fac':
      NET.f = m.f;
      drawCoop();
      break;
    case 'me':
      NET.P[o] = { ...(NET.P[o] || {}), nm: String(m.nm || 'Friend').slice(0, 18), look: m.look };
      netAll(roster());
      if (NET.live) netTo(P, goMsg());
      drawCoop();
      break;
    case 'who': {
      for (const [id, nm, look] of m.L) if (id !== NET.id) NET.P[id] = { ...(NET.P[id] || {}), nm, look };
      for (const id in NET.P) if (!m.L.some(q => q[0] === +id)) delete NET.P[id];
      drawCoop();
      break;
    }
    case 'bye': {
      const n = NET.P[m.id]?.nm;
      delete NET.P[m.id];
      ents = ents.filter(e => e.co !== m.id && e.gh !== m.id);
      if (NET.live && n) note(`${n} left.`, 5);
      drawCoop();
      break;
    }
    case 'go':
      netGo(m);
      break;
    case 's':
      if (p && NET.live) peerState(o, p, m);
      break;
    case 'c':
      if (p) {
        p.c = m.c;
      }
      break;
    case 'n':
      if (NET.live) for (const d of m.L) ghostAdd(o, d);
      break;
    case 'x':
      for (const i of m.L) ents = ents.filter(e => !(e.gh === o && e.rid === i));
      break;
    case 'f':
      if (NET.live) for (const q of m.L) ghostFire(o, q);
      break;
    case 'h':
      if (NET.live) ownHit(o, m);
      break;
    case 'pd':
      if (NET.live) takeHit(m);
      break;
    case 'd':
      if (NET.live) ghostDie(o, m);
      break;
    case 'pa': {
      const e = ents.find(e => e.id === m.i && !e.gh);
      if (e) {
        e.par = 0;
        e.safe = 0.3;
        e.stag = e.stun = PARSTUN;
        e.bite = PARSTUN + 0.3;
        e.leap = e.wind = e.chg = 0;
      }
      break;
    }
    case 'w':
      if (NET.live && !NET.host) worldIn(m);
      break;
    case 'sn':
      if (NET.live) {
        G.snags = m.L;
        nsG = null;
      }
      break;
    case 'e': {
      const e = coOf(o);
      if (e && EMO[m.k]) {
        e.emo = { k: m.k, t: 0 };
        emoSeen(m.k, e);
      }
      break;
    }
    case 'dn': {
      const e = coOf(o);
      note(m.up ? `${p?.nm || 'Your friend'} is back on their feet.` : `${p?.nm || 'Your friend'} went down.`, 5);
      if (e) e.down = m.up ? 0 : 1;
      break;
    }
    case 'ek': {
      const L = ents
        .filter(e => e.elite && e.f === m.f && hyp(e.x - m.x, e.y - m.y) < 260)
        .sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y))[0];
      if (L) {
        NET.q = 1;
        try {
          die(L, null);
        } finally {
          NET.q = 0;
        }
      }
      break;
    }
  }
}
/* ---------- starting ---------- */
const goMsg = () => ({
  t: 'go',
  f: G.f,
  mode: G.mode,
  run: G.run,
  T: [G.t, G.day, G.nextTurn, G.turn],
  x: here().x,
  y: here().y,
  sn: G.snags
});
function netStart() {
  NET.live = 1;
  NET.f = G.f;
  ghostClear();
  for (const id in NET.P) NET.P[id].ent = null;
  netAll(goMsg());
  netAll(roster());
  $('#coop').hidden = true;
  note('Your game is open. Friends start at your side.', 6);
}
function netGo(m) {
  if (NET.live) {
    G.snags = m.sn;
    nsG = null;
    return;
  }
  const a = R(0, 6.28);
  let p = { x: m.x + Math.cos(a) * 46, y: m.y + Math.sin(a) * 46 };
  for (let i = 0; i < 24 && !freeAt(p.x, p.y, 12); i++)
    p = { x: m.x + Math.cos(a + i) * (30 + i * 5), y: m.y + Math.sin(a + i) * (30 + i * 5) };
  chosen = m.f;
  NET.run = m.run;
  $('#coop').hidden = true;
  endSplash();
  audioOn();
  const md = MODE0;
  MODE0 = m.mode;
  const old = store.get('slackwater-coop');
  if (!(old?.run === m.run && load(old.s))) {
    newGame(m.f, p);
    G.name = NET.nm;
  }
  MODE0 = md;
  G.mode = m.mode;
  G.x = p.x;
  G.y = p.y;
  G.in = null;
  G.coop = m.run;
  [G.t, G.day, G.nextTurn, G.turn] = m.T;
  G.snags = m.sn;
  nsG = null;
  G.hint = G.hintC = 1;
  NET.live = 1;
  stats();
  play();
  note(
    `You are in ${NET.P[0]?.nm || 'your friend'}'s game. Hold ${padLive ? 'View' : coarse ? 'nothing: tap the hand' : kn('emote')} for gestures.`.replace(
      'Hold nothing: tap the hand for gestures',
      'Tap the hand for gestures'
    ),
    7
  );
}
{
  play.after(() => {
    if (NET?.host && !NET.live && !SCH_()) netStart();
    else if (NET?.host && NET.live) {
      ghostClear();
      netAll(goMsg());
    }
  });
}
/* ---------- friends in the street ---------- */
const coOf = id => ents.find(e => e.co === id),
  ghostClear = () => {
    ents = ents.filter(e => !e.co && e.gh === undefined);
  };
const peerState = hookable(function peerState(id, p, m) {
  let e = coOf(id);
  const c = p.c || {};
  if (!e) {
    e = {
      id: uid++,
      man: 1,
      co: id,
      f: G.f,
      x: m.x,
      y: m.y,
      hp: 100,
      max: 100,
      arm: 0,
      rk: 5,
      tier: 1,
      ang: 0,
      g: newGun('tender', 80, 80),
      cd: 9,
      r: 12,
      vx: 0,
      vy: 0,
      nerve: 9,
      st: 0,
      side: 1,
      nm: p.nm
    };
    ents.push(e);
    note(`${p.nm} is with you.`, 4);
  }
  e.nm = p.nm;
  if (hyp(m.x - e.x, m.y - e.y) > 260) {
    e.x = m.x;
    e.y = m.y;
  }
  e.tx = m.x;
  e.ty = m.y;
  e.ta = m.a / 100;
  e.mv = m.m / 100;
  e.aim_ = m.i;
  e.cr = m.c;
  e.room = m.r || undefined;
  e.hp = Math.max(1, m.h);
  e.pkt = tick;
  e.gun_ = m.g;
  peerLoad(e, m.l);
  e.fT = m.k;
  if (e.csig !== c.sig) {
    e.csig = c.sig;
    e.cos = c;
    e.suit = c.suit;
    e.hat = c.hat;
  }
  if (m.e && !(e.emo?.k === m.e)) e.emo = { k: m.e, t: 0 };
  if (!m.e && e.emo && !EMO[e.emo.k][1]) e.emo = null;
});
// a friend's reload: they say how far along it is, and the same plan is drawn here
function peerLoad(e, l) {
  if (!Array.isArray(l) || !GUNS[e.gun_]) {
    e.rl_ = null;
    return;
  }
  const [at, T, q, dry, n, jam] = l.map(v => clamp(+v || 0, 0, 900)),
    was = e.rl_;
  if (!was || was.k !== e.gun_ || at / 100 < was.from)
    e.rl_ = rlPlan(e.gun_, { T: Math.max(0.3, T / 100), q: clamp(q / 100, 0.1, 1), dry, n: clamp(n, 1, 20), jam });
  e.rl_.e = e.rl_.from = at / 100;
  e.rl_.seen = tick;
}
const coArgs = o => {
  const c = o.cos || {},
    p = NET?.P[o.co];
  return {
    me: 1,
    co: 1,
    look: p?.look || LOOK0,
    suit: c.suit,
    hat: c.hat,
    pk: c.pk,
    gun: o.gun_ || 0,
    mv: o.mv || 0,
    cr: o.cr || 0,
    aim: o.aim_ || 0,
    reload: o.rl_ ? { ...o.rl_, e: Math.min(o.rl_.T, o.rl_.e + tick - o.rl_.seen) } : 0,
    rec: 0,
    wound: 0,
    seed: 3 + o.co,
    fall: o.down ? 1 : 0,
    band: 0
  };
};
function netMove(e, dt) {
  if (e.tx === undefined) return;
  const ox = e.x,
    oy = e.y,
    k = 1 - Math.exp(-dt * 11);
  e.x += (e.tx - e.x) * k;
  e.y += (e.ty - e.y) * k;
  const v = hyp(e.x - ox, e.y - oy) / (dt || 0.016);
  e.ang += Math.atan2(Math.sin(e.ta - e.ang), Math.cos(e.ta - e.ang)) * Math.min(1, dt * 14);
  e.step = (e.step || 0) + v * dt;
  if (!e.co) e.go = Math.min(1.7, v / 78);
  if (e.hurt > 0) e.hurt -= dt;
  if (e.gh !== undefined) {
    if (e.par > 0) e.par -= dt;
    if (e.stun > 0) e.stun -= dt;
  }
}
{
  const t0 = think;
  think = (e, dt) => {
    if (e.co !== undefined || e.gh !== undefined) return netMove(e, dt);
    t0(e, dt);
  };
  const p0 = populate;
  populate = dt => {
    if (!netOn()) return p0(dt);
    p0(dt);
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (!(d > 0)) return;
    if (e.co !== undefined) {
      if (!NET || by === P0 || by?.co !== undefined || by?.gh !== undefined || by?.crew || e.down) return;
      bleedFx(e, d);
      e.hurt = 0.12;
      return netTo(NET.host ? links().find(q => q.id === e.co) : links()[0], {
        t: 'pd',
        o: NET.id,
        to: e.co,
        d: Math.round(d * 10) / 10,
        w: by?.man ? by.f : by?.k ? 'a ' + BEASTS[by.k]?.name : '',
        m: by?.man ? 1 : 0,
        x: by?.x | 0,
        y: by?.y | 0
      });
    }
    if (e.gh !== undefined) {
      if ((by !== P0 && !by?.crew) || !NET) return;
      e.hurt = 0.12;
      bleedFx(e, d);
      if (by === P0) {
        sfx('tick', 0.7);
        fought = tick;
      }
      return netTo(NET.host ? links().find(q => q.id === e.gh) : links()[0], {
        t: 'h',
        o: NET.id,
        to: e.gh,
        i: e.rid,
        d: Math.round(d * 10) / 10,
        a: ap || 0,
        x: G.x | 0,
        y: G.y | 0
      });
    }
    h0(e, d, by, ap);
  };
  const m0 = hurtMe;
  hurtMe = (d, l, p, w) => {
    if (d > 0) m0(d, l, p, w);
  };
  const i0 = isFoe;
  isFoe = e => e.co === undefined && i0(e);
  const f0 = foe;
  foe = (a, b) =>
    b?.down || a?.co !== undefined || a?.gh !== undefined ? false : b?.gh !== undefined && a !== P0 ? false : f0(a, b);
  const d0 = die;
  die = (e, by) => {
    const own = netOn() && e.gh === undefined && e.co === undefined && !NET.q,
      el = e.elite,
      inn = own && NET.seen?.has(e.id),
      k = e.lastCo;
    if (inn && by?.co !== undefined) by = !G.dead && hyp(e.x - G.x, e.y - G.y) < 900 ? P0 : null;
    d0(e, by);
    if (inn) {
      NET.seen.delete(e.id);
      netAll({ t: 'd', i: e.id, k: k ?? (by === P0 ? NET.id : -1), x: e.x | 0, y: e.y | 0 });
    } else if (own && el) netAll({ t: 'ek', f: e.f, x: e.x | 0, y: e.y | 0 });
  };
  const r0 = fire;
  fire = (s, g, a, o) => {
    r0(s, g, a, o);
    if (!netOn() || NET.q) return;
    if (o === P0) (NET.F ??= []).push([-1, G.x | 0, G.y | 0, Math.round(a * 100), g.k]);
    else if (o?.id && NET.seen?.has(o.id)) (NET.F ??= []).push([o.id, o.x | 0, o.y | 0, Math.round(a * 100), g.k]);
    if (NET.F?.length > 40) NET.F.length = 40;
  };
  const y0 = tryParry;
  tryParry = only => {
    const L = ents.filter(e => e.gh !== undefined && e.par > 0);
    y0(only);
    for (const e of L) if (!(e.par > 0)) netAll({ t: 'pa', to: e.gh, i: e.rid });
  };
}
/* ---------- echoes of what the others are running ---------- */
const NOSEND = new Set([
    'id',
    'x',
    'y',
    'tgt',
    'route',
    'pth',
    'home',
    'act',
    'hunt',
    'raid',
    'esc',
    'emo',
    'emoIn',
    'rider',
    'occ',
    'lastBy',
    'sn_'
  ]),
  mineToShow = e =>
    e.hp > 0 &&
    e.co === undefined &&
    e.gh === undefined &&
    !e.fix &&
    !e.guard &&
    !e.role &&
    !e.elite &&
    !e.room &&
    !e.rider &&
    !e.boss &&
    !e.kick_ &&
    e.k !== 'dummy' &&
    !e.hid;
const defOfEnt = e => {
  const d = { i: e.id, x: e.x | 0, y: e.y | 0 };
  for (const k in e) {
    const v = e[k];
    if (!NOSEND.has(k) && ((typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && v.length < 40)))
      d[k] = v;
  }
  if (e.g) d.g = { k: e.g.k, am: e.g.am, up: e.g.up, att: e.g.att, fin: e.g.fin };
  return d;
};
function ghostAdd(o, d) {
  if (ents.some(e => e.gh === o && e.rid === d.i)) return;
  const { i, g, ...q } = d;
  const e = { ...q, id: uid++, gh: o, rid: i, tx: d.x, ty: d.y, ta: d.ang || 0, tgt: null };
  delete e.crew;
  delete e.mad;
  if (g) {
    e.g = newGun(g.k, 40, 70);
    Object.assign(e.g, g, { up: { ...e.g.up, ...g.up } });
    e.g.mag = 6;
  }
  ents.push(e);
}
function ghostFire(o, [i, x, y, a, k]) {
  const e = i < 0 ? coOf(o) : ents.find(e => e.gh === o && e.rid === i);
  if (!e || !GUNS[k] || hyp(x - G.x, y - G.y) > 1500) return;
  const g = i < 0 ? newGun(k, 80, 80) : e.g,
    n = bullets.length;
  NET.q = 1;
  try {
    fire({ x, y }, g, a / 100, e);
  } catch (e_) {
    oops(e_, 'net');
  } finally {
    NET.q = 0;
  }
  for (let j = n; j < bullets.length; j++) bullets[j].dmg = 0;
  e.bst = 1;
  e.cd = 0.06;
}
function ownHit(o, m) {
  const e = ents.find(e => e.id === m.i && mineToShow(e));
  if (!e) return;
  const c = coOf(o);
  e.lastCo = o;
  hurt(e, m.d, c || null, m.a);
  if (e.hp > 0 && c) {
    e.tgt = c;
    e.mem = 6;
    e.lx = c.x;
    e.ly = c.y;
  }
}
function takeHit(m) {
  if (G.dead) return;
  const w = m.m ? FACTIONS[m.w]?.name || FACTIONS[FK[0]].name : m.w || 'a Mudlark',
    q = rnd();
  hits.push({ a: Math.atan2(m.y - G.y, m.x - G.x), l: 0.9 });
  hurtMe(m.d * (m.m ? 1 : 0.9), q < 0.1 ? 'head' : q < 0.55 ? 'torso' : q < 0.78 ? 'arms' : 'legs', m.m ? 0.1 : 0, w);
}
function ghostDie(o, m) {
  const e = ents.find(e => e.gh === o && e.rid === m.i);
  if (!e) return;
  e.x = m.x;
  e.y = m.y;
  delete e.gh;
  e.hp = 0;
  const near = hyp(e.x - G.x, e.y - G.y) < 900 && !G.dead;
  NET.q = 1;
  try {
    die(e, m.k === NET.id || near ? P0 : null);
  } finally {
    NET.q = 0;
  }
  ents = ents.filter(q => q !== e);
}
/* ---------- what goes out ---------- */
function netSend() {
  if (!netOn() || !G || SCH_()) return;
  const now = performance.now(),
    Ps = Object.keys(NET.P)
      .map(id => coOf(+id))
      .filter(Boolean);
  NET.seen ??= new Set();
  const g = gun(),
    c = {
      suit: G.suit?.k,
      hat: G.head?.k,
      pk: G.back?.k,
      fin: g?.fin,
      charm: g?.charm,
      att: g?.att,
      dye: G.suit?.dye,
      sc: G.fe?.sc
    };
  c.sig = JSON.stringify(c);
  if (NET.csig !== c.sig || now - (NET.cT || 0) > 6000) {
    NET.csig = c.sig;
    NET.cT = now;
    netAll({ t: 'c', c });
  }
  const E = ents.filter(e => mineToShow(e) && Ps.some(p => hyp(e.x - p.x, e.y - p.y) < 1150)).slice(0, 46),
    ids = new Set(E.map(e => e.id)),
    fresh = E.filter(e => !NET.seen.has(e.id)),
    lost = [...NET.seen].filter(i => !ids.has(i));
  if (fresh.length) {
    netAll({ t: 'n', L: fresh.map(defOfEnt) });
    for (const e of fresh) NET.seen.add(e.id);
  }
  if (lost.length) {
    netAll({ t: 'x', L: lost });
    for (const i of lost) NET.seen.delete(i);
  }
  netAll(
    {
      t: 's',
      x: Math.round(G.x),
      y: Math.round(G.y),
      a: Math.round(G.ang * 100),
      m: Math.round(moving / 1.1),
      h: G.dead ? 0 : Math.round(soundPc('torso') * 100),
      g: HOLS || using || mel ? 0 : g?.k || 0,
      i: Math.round(RDY * 10) / 10,
      l: reload > 0 && RL && !HOLS ? [RL.e, RL.T, RL.q].map(v => Math.round(v * 100)).concat(RL.dry, RL.n, RL.jam) : 0,
      c: Math.round(crouch * 10) / 10,
      r: G.in?.r,
      e: emoLive(EMON) ? EMON.k : 0,
      E: E.map(e => [
        e.id,
        Math.round(e.x),
        Math.round(e.y),
        Math.round(e.ang * 100),
        Math.round(e.hp),
        e.par > 0 ? Math.round(e.par * 100) : 0,
        e.wind > 0 ? 1 : 0,
        e.tgt ? 1 : 0,
        e.stun > 0 ? Math.round(e.stun * 100) : 0
      ])
    },
    1
  );
  if (NET.F?.length) {
    netAll({ t: 'f', L: NET.F }, 0);
    NET.F = [];
  }
  if (NET.host && now - (NET.wT || 0) > 1000) {
    NET.wT = now;
    const w = G.wx || {};
    netAll({ t: 'w', T: [Math.round(G.t * 10) / 10, G.day, Math.round(G.nextTurn * 10) / 10, G.turn], wx: w });
  }
  if (!NET.host && now - (NET.svT || 0) > 45000) {
    NET.svT = now;
    store.set('slackwater-coop', { run: NET.run, s: packState() });
  }
}
{
  peerState.after((id, p, m) => {
    for (const [i, x, y, a, hp, par, wind, t, st] of m.E || []) {
      const e = ents.find(e => e.gh === id && e.rid === i);
      if (!e) continue;
      e.tx = x;
      e.ty = y;
      e.ta = a / 100;
      e.hp = hp;
      e.par = par / 100;
      e.wind = wind ? 0.2 : 0;
      e.stun = st / 100;
      e.tgt = t ? { x: x + Math.cos(e.ta) * 200, y: y + Math.sin(e.ta) * 200, hp: 1 } : null;
      e.see = t;
      if (hyp(x - e.x, y - e.y) > 220) {
        e.x = x;
        e.y = y;
      }
    }
  });
}
function worldIn(m) {
  const [t, d, n, u] = m.T;
  if (Math.abs(G.t - t) > 4 || G.day !== d) {
    G.t = t;
    G.day = d;
  }
  if (G.turn === u && Math.abs(G.nextTurn - n) > 0.8 && !(u === 2 && n > TURN.len)) G.nextTurn = n;
  if (m.wx) Object.assign((G.wx ??= {}), m.wx);
}
{
  placeSnags.after(() => {
    if (netOn() && NET.host) setTimeout(() => netAll({ t: 'sn', L: G.snags }), 60);
  });
}
setInterval(netSend, 85);
setInterval(() => {
  if (!netOn()) return;
  const now = performance.now();
  for (const e of ents) if (e.co !== undefined && tick - e.pkt > 14) e.down = 0;
  for (const P of links())
    if (now - P.at > 15000) {
      P.dead = 1;
      dropPeer(P);
    }
  if (document.hidden && G && !G.dead && !LOADING) for (let i = 0; i < 5; i++) netBg(0.1);
}, 1000);
/* ---------- a menu does not stop the others ---------- */
function netBg(dt) {
  if (!netOn() || !G || G.dead || running || LOADING) return;
  const K = { ...keys },
    I = { ...inp },
    b = document.body.className;
  for (const k in keys) keys[k] = false;
  Object.assign(inp, { mx: 0, my: 0, ax: 0, ay: 0, fire: 0 });
  running = true;
  try {
    update(dt);
  } catch (e) {
    console.warn(e);
  } finally {
    if (!G.dead) {
      running = false;
      document.body.className = b;
    }
    Object.assign(keys, K);
    Object.assign(inp, I, { fire: 0 });
  }
}
{
  let l = 0;
  setInterval(() => {
    const n = performance.now(),
      dt = Math.min(0.05, (n - l) / 1000);
    l = n;
    if (netOn() && !running && !document.hidden) netBg(dt);
  }, 33);
}
/* ---------- going down ---------- */
{
  const o0 = onDeath;
  onDeath = (why, part) => {
    if (!netOn()) return o0(why, part);
    document.body.className = 'play';
    inp.fire = 0;
    if (using) {
      using = null;
      UE().hidden = true;
    }
    $('#panel').hidden = true;
    view = null;
    netAll({ t: 'dn' });
    let e = $('#ndn');
    if (!e) {
      e = document.createElement('div');
      e.id = 'ndn';
      document.body.append(e);
    }
    let s = 6;
    const say = () => {
      e.innerHTML = `<b>You went down</b><p>${esc(howDied(why))}. Your people carry you home. ${s}</p>`;
    };
    say();
    e.hidden = false;
    const iv = setInterval(() => {
      if (--s > 0) return say();
      clearInterval(iv);
      e.hidden = true;
      if (!G) return;
      const b = baseOf(G.f);
      G.in = null;
      G.x = b.x + 190;
      G.y = b.y + 200;
      collide(G, 11);
      G.dead = 0;
      for (const k in G.limb) {
        const L = G.limb[k];
        L.w = Math.max(L.w, LMAX(k) * 0.5);
        L.hp = Math.max(L.hp, L.w);
      }
      G.bleed = 0;
      G.silt = Math.min(G.silt, 30);
      G.food = Math.max(G.food, 25);
      G.water = Math.max(G.water, 25);
      if (typeof G.ps === 'number') G.ps = Math.max(G.ps, 50);
      const lost = Math.round(G.cash * 0.1);
      G.cash -= lost;
      for (const q of ents)
        if (q.tgt === P0) {
          q.tgt = null;
          q.mem = 0;
        }
      trail = [];
      red = 0;
      netAll({ t: 'dn', up: 1 });
      running = true;
      camx = G.x;
      camy = G.y;
      wakeUp();
      stats();
      note(lost ? `It cost you ${money(lost)}.` : 'You are on your feet.', 5);
    }, 1000);
  };
}
{
  const i0 = interact;
  interact = (...a) => {
    const o = i0(...a);
    return o?.e && (o.e.co !== undefined || (o.e.gh !== undefined && o.t === 'talk')) ? null : o;
  };
}
/* ---------- where they are ---------- */
{
  updateHud.after(() => {
    let b = $('#nfr');
    if (!netOn()) {
      if (b) b.hidden = true;
      return;
    }
    if (!b) {
      b = document.createElement('div');
      b.id = 'nfr';
      $('#loc').after(b);
    }
    const L = Object.entries(NET.P)
      .map(([id, p]) => {
        const e = coOf(+id),
          d = e ? hyp(e.x - G.x, e.y - G.y) : 0;
        return `<span style="color:${NCOL[id]}"><i style="background:${NCOL[id]}"></i>${esc(p.nm)}<em>${!e ? 'on the way' : e.down ? 'down' : d > 300 ? Math.round(d / 12) + ' m' : Math.round(e.hp) + '%'}</em></span>`;
      })
      .join('');
    if (b._h !== L) {
      b._h = L;
      b.innerHTML = L;
    }
    b.hidden = false;
  });
  drawAir.after(() => {
    if (!netOn() || G.in) return;
    for (const e of ents)
      if (e.co !== undefined && !e.room) {
        const hw = vw / zoom / 2 - 34,
          hh = vh / zoom / 2 - 62,
          c = camIso(),
          p = iso(e.x, e.y, 40),
          dx = p[0] - c[0],
          dy = p[1] - c[1];
        if (Math.abs(dx) < hw && Math.abs(dy) < hh) continue;
        const k = Math.min(hw / Math.abs(dx || 1), hh / Math.abs(dy || 1)),
          x = c[0] + dx * k,
          y = c[1] + dy * k;
        X.save();
        X.translate(x, y);
        X.fillStyle = '#0b0908b0';
        X.strokeStyle = NCOL[e.co];
        X.lineWidth = 1.6;
        X.beginPath();
        X.arc(0, 0, 9, 0, 7);
        X.fill();
        X.stroke();
        X.fillStyle = NCOL[e.co];
        X.beginPath();
        X.arc(0, -2.6, 2.7, 0, 7);
        X.fill();
        X.beginPath();
        X.ellipse(0, 4, 4.6, 3.2, 0, 3.1416, 6.2832);
        X.fill();
        X.rotate(Math.atan2(dy, dx));
        X.beginPath();
        X.moveTo(17, 0);
        X.lineTo(11.5, -4);
        X.lineTo(11.5, 4);
        X.fill();
        X.restore();
      }
  });
  const m0 = drawMap;
  drawMap = (...a) => {
    const r = m0(...a);
    setTimeout(coopPins, 0);
    return r;
  };
}
function coopPins() {
  const c = $('#mapc'),
    k = c?._k;
  $('#npins')?.remove();
  if (!netOn() || !k || view || tab !== 'map') return;
  const d = document.createElement('div');
  d.id = 'npins';
  const P = c.parentElement;
  if (getComputedStyle(P).position === 'static') P.style.position = 'relative';
  d.innerHTML = ents
    .filter(e => e.co !== undefined && !e.room)
    .map(
      e =>
        `<i style="left:${c.offsetLeft + mapXY(c, e.x, e.y)[0]}px;top:${c.offsetTop + mapXY(c, e.x, e.y)[1]}px;background:${NCOL[e.co]}"><b>${esc(e.nm)}</b></i>`
    )
    .join('');
  P.append(d);
}
setInterval(() => {
  if (netOn() && !$('#panel').hidden) coopPins();
}, 250);
function netEmo(k) {
  if (netOn()) netAll({ t: 'e', k });
}
/* ---------- the window ---------- */
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="coop" hidden role="dialog" aria-label="Play together"><div class="nwh"><h2>Play together</h2><div class="cph"><button class="ibt" id="cpi" aria-label="About playing together">i</button><button id="cpx">Close</button></div></div><div id="cpb"></div></div>'
);
const COOPI = `<p><b>This is an experiment.</b> It works, but expect rough edges, and tell your friends the same.</p><ul><li>Up to four of you. One hosts, the others join with a code.</li><li><b>There is no server.</b> The codes let your devices find each other, then you are connected directly. Phone networks that hide your device can refuse: Wi-Fi usually works. If it will not connect, let someone else host.</li><li>The host picks the faction and the difficulty. Everyone keeps their own look, name, pack, money, level and jobs.</li><li>Time, weather, the Turn and snags are the host's. Creatures and patrols are shared, and a kill counts for everybody close by. Everyone finds their own copy of what a body carries.</li><li>Opening a menu does not stop the world while you are together.</li><li>If you go down, you wake at the base a tenth poorer. Nobody loses the game.</li><li>Your character is kept on your device for the next time you join the same host's game. Save at a bonfire to keep it as a game of your own.</li><li>Hold <b>${'G'}</b>, hold <b>View</b> on a controller, or tap the hand on a phone for gestures.</li></ul>`;
const ncode = c =>
  `<textarea class="ncd" readonly rows="3" aria-label="Your code">${c}</textarea><div class="acts"><button data-c="copy" data-v="${c}">Copy</button>${navigator.share ? `<button data-c="share" data-v="${c}">Send</button>` : ''}</div>`;
let cpInfo = 0;
function drawCoop() {
  const e = $('#cpb');
  if (!e || $('#coop').hidden) return;
  const keep = e.querySelector('#cpt')?.value || '';
  let h = '';
  if (cpInfo) h = COOPI + '<div class="acts"><button data-c="back" class="go">Back</button></div>';
  else if (!canNet())
    h = '<p class="bad">This browser cannot make a direct connection, so playing together is not available here.</p>';
  else if (!NET || (NET.join && !NET.L.length))
    h = `<p class="ntc"><b>Experimental.</b> Two to four players, no account and no server. You trade one code each way, in any chat.</p>${NET?.msg ? `<p class="bad">${esc(NET.msg)}</p>` : ''}<label class="nnm">Your name<input id="nm" maxlength="18" value="${esc(netName())}"></label><div class="cp2"><section><h3>Host</h3><p>Your game, your faction. You send the invitations.</p><button class="go" data-c="host">Host a game</button></section><section><h3>Join</h3><p>Paste the invitation your friend sent you.</p><textarea id="cpt" rows="3" placeholder="SWO0..." aria-label="Invitation code">${esc(keep)}</textarea><button class="go" data-c="join">Join</button></section></div>`;
  else if (NET.host) {
    const live = NET.live;
    h = `${NET.msg ? `<p class="bad">${esc(NET.msg)}</p>` : ''}${live ? '<p class="ntc">Your game is running. New friends arrive beside you.</p>' : `<h3>Faction</h3><div class="cpf">${FK.map(f => `<button data-c="fac" data-v="${f}" class="${NET.f === f ? 'on' : ''}" aria-label="${FACTIONS[f].name}">${emblem(f)}<span>${FACTIONS[f].name}</span></button>`).join('')}</div>`}<h3>Players</h3><div class="cps"><div class="cpl on"><b style="color:${NCOL[0]}">${esc(NET.nm)}</b><span>You, hosting</span></div>${[
      1, 2, 3
    ]
      .map(i => {
        const P = NET.L.find(q => q.id === i),
          n = NET.P[i]?.nm;
        if (P?.up)
          return `<div class="cpl on"><b style="color:${NCOL[i]}">${esc(n || 'Friend')}</b><span>Ready</span></div>`;
        if (!P) return `<div class="cpl"><b>Open place</b><button data-c="inv" data-v="${i}">Invite</button></div>`;
        if (P.st === 'bad')
          return `<div class="cpl"><b>Could not connect</b><span>Their network may be blocking it. Try again on Wi-Fi, or let them host.</span><button data-c="inv" data-v="${i}">New invitation</button></div>`;
        if (P.st === 'join') return `<div class="cpl wt"><b>Connecting</b><i class="dts"></i></div>`;
        return `<div class="cpl wt"><b>Invitation ${i}</b>${P.code ? `<span>1. Send this to one friend.</span>${ncode(P.code)}<span>2. Paste their reply below.</span>` : '<span>Writing the invitation</span><i class="dts"></i>'}</div>`;
      })
      .join(
        ''
      )}</div>${NET.L.some(P => P.st === 'wait') ? `<label class="nnm">Their reply<textarea id="cpt" rows="3" placeholder="SWA0...">${esc(keep)}</textarea></label><button data-c="reply" class="go">Connect</button>` : ''}<div class="acts cpe">${live ? '' : `<button class="go" data-c="start"${links().length ? '' : ' disabled'}>${links().length ? 'Start the game' : 'Waiting for a friend'}</button><button data-c="saved">Use a saved game</button>`}<button data-c="quit">Close the ${live ? 'connection' : 'lobby'}</button></div>`;
  } else {
    const P = NET.L[0];
    h = P?.up
      ? `<div class="cpw">${emblem(NET.f || 'pick')}<h3>${esc(NET.P[0]?.nm || 'The host')} is getting ready</h3><p>You are in. You will play as ${FACTIONS[NET.f]?.name || 'their faction'}. The game starts when the host starts it.</p><i class="dts"></i></div><div class="cps">${Object.entries(
          { ...NET.P, [NET.id]: { nm: NET.nm + ' (you)' } }
        )
          .map(([id, p]) => `<div class="cpl on"><b style="color:${NCOL[id]}">${esc(p.nm || '')}</b></div>`)
          .join('')}</div>`
      : P?.st === 'bad'
        ? `<p class="bad">That did not work${P.err ? ': ' + esc(P.err) : '. Your network may be blocking it. Try Wi-Fi, or host the game yourself.'}</p>`
        : P?.code
          ? `<p><b>Send this reply back to the host.</b> Keep this window open while they paste it.</p>${ncode(P.code)}<p>Waiting for the host</p><i class="dts"></i>`
          : '<p>Reading the invitation</p><i class="dts"></i>';
    h += '<div class="acts cpe"><button data-c="quit">Leave</button></div>';
  }
  e.innerHTML = h;
}
$('#coop').addEventListener('click', async e => {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  e.stopPropagation();
  audioOn();
  const c = b.dataset.c,
    v = b.dataset.v,
    t = $('#cpt')?.value || '';
  foley('dial', 0.4);
  if ($('#nm')) {
    const n = $('#nm').value.trim().slice(0, 18) || 'Stranger';
    if ($('#pname')) $('#pname').value = n;
    if (NET) NET.nm = n;
  }
  if (c === 'host') hostGame();
  else if (c === 'join') await joinGame(t);
  else if (c === 'inv') invite(+v);
  else if (c === 'reply') {
    $('#cpt').value = '';
    await takeReply(t);
  } else if (c === 'fac') {
    NET.f = v;
    chosen = v;
    try {
      drawFac();
      drawPlace();
      drawKit();
    } catch (e_) {
      oops(e_, 'net');
    }
    netAll({ t: 'fac', f: v });
    drawCoop();
  } else if (c === 'back') {
    cpInfo = 0;
    drawCoop();
  } else if (c === 'quit') {
    netQuit();
    if (G && !$('#panel').hidden) $('#coop').hidden = true;
  } else if (c === 'saved') {
    $('#coop').hidden = true;
    openSaves();
  } else if (c === 'start') {
    chosen = NET.f;
    $('#coop').hidden = true;
    startNow();
  } else if (c === 'copy') {
    try {
      await navigator.clipboard.writeText(v);
      b.textContent = 'Copied';
    } catch {
      const q = b.closest('.cpl,#cpb').querySelector('.ncd');
      q.focus();
      q.select();
      try {
        document.execCommand('copy');
        b.textContent = 'Copied';
      } catch {
        b.textContent = 'Select and copy it';
      }
    }
  } else if (c === 'share') {
    try {
      await navigator.share({ text: v });
    } catch (e_) {
      oops(e_, 'net');
    }
  }
});
$('#cpx').addEventListener('click', () => {
  cpInfo = 0;
  $('#coop').hidden = true;
});
$('#cpi').addEventListener('click', () => {
  cpInfo ^= 1;
  drawCoop();
  $('#cpb').scrollTop = 0;
});
const openCoop = () => {
  $('#coop').hidden = false;
  cpInfo = 0;
  drawCoop();
  $('#cpb').scrollTop = 0;
  foley('cloth', 0.6);
};
{
  const b = document.createElement('button'),
    t = $('#newsb');
  b.id = 'coopb';
  b.className = t.className;
  b.textContent = 'Play together';
  b.addEventListener('click', e => {
    e.stopPropagation();
    audioOn();
    openCoop();
  });
  t.before(b);
  ACT.coop = openCoop;
  const p0 = PAGE.help;
  PAGE.help = () =>
    `<h3>Play together</h3><p>Experimental, up to four players. ${netOn() ? 'You are connected.' : ''}</p><div class="acts">${btn('coop', netOn() ? 'See who is here' : 'Open your game to friends')}</div>${p0()}`;
  const k0 = drawKeep;
  drawKeep = () => {
    k0();
    const B = $('#kbody');
    if (B && !B.querySelector('.kco')) {
      const d = document.createElement('details');
      d.className = 'kco nwo';
      d.innerHTML = `<summary><b>Playing together (experimental)</b></summary>${COOPI}`;
      B.append(d);
    }
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#coop{position:fixed;inset:0;z-index:32;background:#141110;opacity:.999;display:flex;flex-direction:column}#coop[hidden]{display:none}.cph{display:flex;gap:10px;align-items:center}#cpb{overflow-y:auto;flex:1;padding:14px 18px 40px}#cpb>*{max-width:900px;margin-inline:auto}#cpb ul{line-height:1.5;padding-left:20px}.ntc{padding:10px 14px;border-radius:7px;background:#2b2119;border:1px solid #6b4d28}.nnm{display:grid;gap:5px;margin:12px auto;font-weight:600}.nnm input,#cpb textarea{width:100%;box-sizing:border-box;min-height:44px;padding:9px 11px;border-radius:6px;border:1px solid #4a3f39;background:#0f0c0b;color:#efe4cf;font:600 16px Barlow,sans-serif;resize:none}#cpb textarea{font:500 13px/1.35 ui-monospace,monospace;word-break:break-all}.cp2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px}.cp2 section{padding:12px 16px 16px;border-radius:9px;background:#1c1816;border:1px solid #352c26}.cp2 h3{margin:0 0 4px}.cpf{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:7px}.cpf button{display:grid;justify-items:center;gap:4px;padding:7px 5px!important;font-size:13px;line-height:1.1;background:#1c1816;border:1px solid #352c26;border-radius:8px;color:#d6c9b2}.cpf button.on{border-color:#e9b75c;background:#3a2c1b!important;color:#f7e6c4!important}.cpf svg,.cpf img,.cpf canvas{width:46px;height:46px}.cps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:9px}.cpl{padding:11px 14px;border-radius:8px;background:#1a1614;border:1px dashed #40362f;display:grid;gap:6px;align-content:start}.cpl.on{border-style:solid;background:#241d18!important;color:#e6dac5!important}.cpl b{font-size:17px}.cpl span{font-size:14.5px;color:#bfae93}.cpe{margin-top:16px}.cpw{display:grid;justify-items:center;text-align:center;padding:18px 0}.cpw svg,.cpw img,.cpw canvas{width:92px;height:92px}.dts{display:block;height:4px;width:120px;margin:10px auto;border-radius:3px;background:linear-gradient(90deg,#0000,#e9b75c,#0000) 0 0/60px 100% no-repeat #2a231e;animation:dts 1.4s infinite}.cpl .dts{margin:4px 0}@keyframes dts{0%{background-position:-60px 0}100%{background-position:120px 0}}#nfr{display:grid;gap:1px;margin-top:3px;font:600 12.5px/1.25 Barlow,sans-serif;text-shadow:0 1px 3px #000}#nfr[hidden]{display:none}.wide #nfr{position:absolute;left:215px;top:2px;white-space:nowrap}#nfr span{display:flex;gap:5px;align-items:center}#nfr i{width:7px;height:7px;border-radius:50%}#nfr em{font-style:normal;opacity:.75;color:#e4dac6}#ndn{position:fixed;inset:0;z-index:24;display:grid;place-content:center;text-align:center;background:radial-gradient(circle,#1a0605b8,#050202ee);color:#f0e2c8}#ndn[hidden]{display:none}#ndn b{font:800 40px/1 Rokkitt,serif}#ndn p{font-size:18px;margin:10px 20px}#npins{position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden}#npins i{position:absolute;width:14px;height:14px;margin:-7px;border-radius:50%;border:2px solid #14100d;box-shadow:0 1px 5px #000}#npins b{position:absolute;left:50%;top:14px;transform:translateX(-50%);font:700 13px/1 Barlow,sans-serif;color:#fff;text-shadow:0 1px 3px #000,0 0 3px #000;white-space:nowrap}</style>`
);
