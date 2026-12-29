// Slack Water: outcasts abroad. The Undertow and the Rawbone leave their dens now and then, one or two at a time, and very rarely as a hunting party.
const STRAY = { wait: [110, 260], party: 0.07, partyLevel: 5, cap: 3, near: 760, far: 1450 };
let strayT = 60;

// A street corner out of sight, on dry land that nobody friendly is holding. Null when a few tries find nothing.
function strayCorner() {
  const at = nearNode(G.x, G.y);
  for (let i = 0; i < 14; i++) {
    const c = at.c + RI(-5, 5),
      r = at.r + RI(-5, 5);
    if (!okN(c, r)) continue;
    const n = node(c, r),
      d = hyp(n.x - G.x, n.y - G.y);
    if (d < STRAY.near || d > STRAY.far || siltAt(n.x, n.y) || onRoute(n.x, n.y)) continue;
    if (FK.some(f => hyp(campOf(f).x - n.x, campOf(f).y - n.y) < 620)) continue;
    return n;
  }
  return null;
}

// Whichever den is closer sends them, most of the time.
function strayFaction(n) {
  const [close, other] = [...OUT].sort(
    (a, b) => hyp(denMid(a).x - n.x, denMid(a).y - n.y) - hyp(denMid(b).x - n.x, denMid(b).y - n.y)
  );
  return rnd() < 0.7 ? close : other;
}

function sendStrays() {
  const n = strayCorner();
  if (!n) return false;
  const level = G.lvl || 1,
    party = level >= STRAY.partyLevel && rnd() < STRAY.party;
  const f = strayFaction(n),
    sq = uid++,
    size = party ? RI(4, 5) : rnd() < 0.55 ? 1 : 2;
  const rank = () => clamp(Math.round(level / 5) + RI(0, party ? 2 : 1), 1, 8);
  const mounted = party && f === 'raw' && level >= 9;
  for (let i = 0; i < size; i++) {
    const x = n.x + R(-34, 34),
      y = n.y + R(-34, 34),
      o = { sq, stray: party ? 2 : 1 };
    const e = mounted && i === size - 1 ? mkRider(x, y, rank(), o) : mkMan(f, x, y, { ...o, rk: rank() });
    if (party && e.man) {
      e.route = byStreet(e, { x: G.x + R(-260, 260), y: G.y + R(-260, 260) });
      e.rT = 0;
    } // they follow a trail that passes close to yours
    ents.push(e);
  }
  lead1(sq);
  if (party)
    note(
      f === 'raw'
        ? 'Somewhere out there a horn sounds twice. The Rawbone are hunting.'
        : 'Wet footprints cross the street in a line. The Undertow are hunting.',
      6
    );
  return true;
}

{
  const populate0 = populate;
  populate = dt => {
    populate0(dt);
    if (G.in || G.turn || SCH_()) return;
    strayT -= dt;
    if (strayT > 0) return;
    const abroad = ents.filter(e => e.stray && e.hp > 0).length;
    strayT = abroad >= STRAY.cap || !sendStrays() ? 25 : R(...STRAY.wait);
  };

  startWorld.after(() => {
    strayT = R(50, 120);
  });
}
