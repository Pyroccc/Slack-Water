// Slack Water: your quarry waits for you. Four in five targets of a kill job cannot be finished by anything else, and nothing bothers them until you are near.
const HUNTFREE = 0.18,
  oursBy = by => by === P0 || (!!by && (by.crew || by.co !== undefined || by.gh !== undefined)),
  keptFor = e => !!e.hunt && e.hp > 0 && !(e.free_ ??= rnd() < HUNTFREE) && G.tasks.some(t => t.id === e.hunt && !t.ok);
{
  const f0 = foe;
  foe = (a, b) => {
    if ((a?.hunt || b?.hunt) && a !== P0 && b !== P0 && a !== G && b !== G) {
      const q = a.hunt && keptFor(a) ? a : b.hunt && keptFor(b) ? b : null;
      if (q && !(q.mine > 0) && hyp(q.x - G.x, q.y - G.y) > 430) return false;
    }
    return f0(a, b);
  };
  const h0 = hurt;
  hurt = (e, d, by, ap) => {
    if (!e.hunt || oursBy(by) || !keptFor(e)) return h0(e, d, by, ap);
    if (!(e.mine > 0) && hyp(e.x - G.x, e.y - G.y) > 430) return;
    const left = e.hp - Math.max(1, (e.max || e.hp) * 0.1);
    if (left <= 0) {
      e.hurt = 0.12;
      return;
    }
    const b4 = e.hp;
    h0(e, Math.min(d * 0.5, left * 0.3), by, 0);
    if (e.hp < b4 - left) e.hp = b4 - left;
  };
}
