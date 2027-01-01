// Slack Water: the eight portal masters. Each faction robes its own. Cut from the same carving as the creatures, and lit by whatever they carry.
const MASTERLIT = {
  pick: [15.3, -13.4, 66, '#ffb45a'],
  lock: [8.6, 6, 28, '#7fe0cf'],
  cord: [11, -13.4, 69, '#ffb45a'],
  surv: [15.4, 0, 44, '#a890ff'],
  whel: [6, 0, 57, '#ff9a4a'],
  coll: [14, 0, 42, '#ffb95e'],
  meri: [15.7, -13.4, 65, '#ffb45a'],
  calm: [12, 0, 21, '#7fe0cf']
}; // where the light sits on them, and its color
function masterArt(o, a, x = o.x, y = o.y) {
  const id = 'gate_' + o.f;
  if (!BEA[id] || o.hp <= 0) return false;
  const go = a.mv > 0.06,
    f = go ? 1 + ((((Math.floor(((o.step || 0) / 6.2832) * 6) % 6) + 6) % 6) | 0) : 0,
    p = iso(x, y),
    sway = go || calm ? 0 : Math.sin(tick * 1.1 + (o.id || 0)) * 0.25;
  X.save();
  X.fillStyle = 'rgba(0,0,0,.34)';
  X.beginPath();
  X.ellipse(p[0] + 4, p[1] + 1, 17, 8, 0, 0, 7);
  X.fill();
  X.restore();
  if (
    !beastPic(
      id,
      f,
      a.ang,
      a.L.map(v => v * 0.92),
      p[0],
      p[1] + sway,
      0.97
    )
  )
    return false;
  const q = MASTERLIT[o.f];
  if (q) {
    const c = Math.cos(a.ang),
      s = Math.sin(a.ang),
      w = iso(x + c * q[0] - s * q[1], y + s * q[0] + c * q[1], q[2]),
      n = clamp(1.25 - Math.max(...a.L), 0.15, 1),
      fl = calm ? 1 : 0.9 + Math.sin(tick * 9 + x) * 0.06 + Math.sin(tick * 23) * 0.04;
    shineAt(w[0], w[1], 20, q[3], 0.75 * n * fl);
  }
  return true;
}
{
  const s0 = stamp;
  stamp = (o, a) => (o?.role === 'gate' && masterArt(o, a)) || s0(o, a);
  const p0 = person1;
  person1 = (x, y, a) => (a.who?.role === 'gate' && masterArt(a.who, a, x, y)) || p0(x, y, a);
}
