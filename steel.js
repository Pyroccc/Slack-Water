// Slack Water: the balance sheet. Every number here came out of the firing range and the fight bots. Guns people carry against you are held where they were.
const RETUNE = {
  // damage, seconds between shots, spread, armor each round ignores by itself
  tender: [28],
  rowhouse: [64, 0.5, 0, 0.3],
  taconic: [73, 0.8, 0, 0.25],
  laureate: [43, 0.35, 0, 0.15],
  ninth: [28],
  ridge: [114, 1.02, 0, 0.5],
  poesten: [74, 0.42, 0, 0.35],
  adair: [31.5],
  verdict: [102, 0.46, 0, 0.3],
  flywheel: [46, 0.1, 0.058],
  slackline: [228, 1.18, 0, 0.65],
  mill: [36, 0.052, 0.07]
};
for (const k in RETUNE) {
  const D = GUNS[k],
    [d, r = D.rate, s, a] = RETUNE[k],
    hold = (D.dmg / d) * (r / D.rate);
  if (k !== 'taconic') D.npc = +((D.npc || 1) * hold).toFixed(3);
  D.dmg = d;
  D.rate = r;
  if (s) D.spread = s;
  if (a) D.ap = a;
}
for (const [k, a] of Object.entries({ warden: 74, exos: 73, exoh: 81, mail: 54, contract: 62, brig: 27 }))
  SUITS[k].armor = a;
AM.h.d = 0.97;
AM.h.t = 'Steel core. Goes through most armor, but hits bare skin a little softer than ball.';
{
  const T = (kind, b, t, n, fx, d) => {
    const q = TREES_[kind].find(z => z[0] === b)[2 + t][n];
    q[1] = fx;
    q[2] = d;
  };
  T('gun', 'mech', 2, 1, { rel: 0.045, rl: 0.12 }, 'Jams much less often, 12% faster reload');
  T('gun', 'body', 2, 1, { qt: 1, body: 0.5 }, '+5% damage, and shots carry less than half as far');
  T('gun', 'opt', 1, 0, { opt: 1, crit: 0.035 }, '15% tighter, 12% longer, +3.5% head shots');
  T('gun', 'opt', 2, 0, { opt: 1.2, crit: 0.045 }, '18% tighter, 14% longer, +4.5% head shots');
  T('gun', 'opt', 2, 1, { st: 1, crit: 0.025 }, 'Moving and hurt arms spoil aim half as much, +2.5% head shots');
  T('gun', 'opt', 3, 0, { opt: 0.8, rng: 0.25, crit: 0.055 }, '35% longer, 12% tighter, +5.5% head shots');
  T('gun', 'opt', 3, 1, { crit: 0.13 }, '+13% chance of a head shot');
  T('hat', 'harm', 1, 0, { harm: 9 }, '+9 head armor');
  T('hat', 'harm', 2, 0, { harm: 14 }, '+14 head armor');
  T('hat', 'harm', 2, 1, { bal: 7 }, '+7% bullet resist, all over');
}
// a helmet turns glancing hits, so a good one helps a little wherever you are struck
{
  stats.after(() => {
    if (G?.head) {
      const k = (S.hat || 0) * 0.11;
      S.bal = (S.bal || 0) + k;
      S.cut = (S.cut || 0) + k;
    }
  });
}
// what a round shrugs off is part of what a gun is, so the card says so
{
  const d0 = doesWhat;
  doesWhat = i => {
    const L = d0(i),
      a = i?.gun && GUNS[i.k].ap;
    if (a) L.push(`Its rounds ignore ${Math.round(a * 100)}% of armor, whatever you load.`);
    if (i?.hat && HATS[i.k].armor > 12)
      L.push(`Also takes about ${Math.round(armorOf(i) * 0.11)}% off bullets and claws everywhere.`);
    const t = i?.suit && { 3: 12, 4: 22, 5: 34, 6: 50 }[SUITS[i.k].g];
    if (t) L.push(`Blunts armor-piercing rounds by ${t}%.`);
    return L;
  };
}
{
  startWorld.after(() => {
    const each = i => {
      if (i && i.tree && (i.gun || i.suit || i.hat)) tally(i);
    };
    for (const L of [G.guns, G.inv, G.stash || [], ...Object.values(G.chest || {}), [G.suit, G.head]])
      if (Array.isArray(L)) L.forEach(each);
  });
} // gear from an older save gets the new numbers
