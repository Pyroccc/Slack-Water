// Slack Water: rats, mice and squirrels. They live off what everyone else drops, sit up when they hear you, and are gone before you get there. Things eat them.
const VRM = [];
let vrT = 1;
const VKIND = {
  rat: { im: 'rat', k: 0.86, sp: 158, go: 62 },
  mouse: { im: 'rat', k: 0.56, sp: 140, go: 50, tn: [1.35, 1.2, 1] },
  sq: { im: 'sq', k: 0.95, sp: 182, go: 74 }
};
const vOff = (x, y) => {
  const dx = x - G.x,
    dy = y - G.y;
  return Math.abs(dx - dy) * 0.82 > vw / 2 / zoom + 24 || Math.abs(dx + dy) * 0.5 > vh / 2 / zoom + 40;
};
function nearHole(x, y, R_, tree, tx, ty) {
  // the closest thing to vanish behind or up, on the side away from the trouble
  let b = null;
  for (let i = Math.floor((x - R_) / GC); i <= Math.floor((x + R_) / GC); i++)
    for (let j = Math.floor((y - R_) / GC); j <= Math.floor((y + R_) / GC); j++) {
      const L = grid.get(gk(i, j));
      if (L)
        for (const s of L) {
          if (s.t === 'water' || tree !== (s.t === 'tree') || (!tree && s.w * s.h < 90)) continue;
          const px = clamp(x, s.x, s.x + s.w),
            py = clamp(y, s.y, s.y + s.h),
            d = hyp(px - x, py - y);
          if (d > R_ || d < 0.1) continue;
          let c = d;
          if (tx !== undefined) {
            const a = Math.atan2(py - y, px - x) - Math.atan2(ty - y, tx - x);
            c += Math.cos(a) > 0.3 ? 160 * Math.cos(a) : 0;
          }
          if (!b || c < b.c) b = { x: px, y: py, d, c, s };
        }
    }
  return b;
}
function vSpawn() {
  if (VRM.length >= [5, 8, 11][LV]) return;
  const a = R(0, 6.283),
    d = R(300, 640),
    x = G.x + Math.cos(a) * d,
    y = G.y + Math.sin(a) * d;
  if (!vOff(x, y) || y < 60 || !freeAt(x, y, 7)) return;
  const c = Math.floor((x - OX) / CW),
    r = Math.floor(y / CH),
    rur = isRural(c, r),
    q = rnd(),
    camp = campHere(x, y);
  let k = rur ? (q < 0.6 ? 'sq' : q < 0.82 ? 'mouse' : 'rat') : q < 0.62 ? 'rat' : q < 0.86 ? 'mouse' : 'sq';
  if (k === 'sq' && (camp || isNight() || (G.wx?.rain || 0) > 0.5)) k = 'rat';
  let p = { x, y };
  if (k === 'sq') {
    const t = nearHole(x, y, 200, true);
    if (!t) return;
    const o = R(18, 60),
      g = R(0, 6.28);
    p = { x: t.x + Math.cos(g) * o, y: t.y + Math.sin(g) * o };
    if (!freeAt(p.x, p.y, 5) || !vOff(p.x, p.y)) return;
  } else if (rnd() < 0.7) {
    const h = nearHole(x, y, 130, false);
    if (h) {
      const g = Math.atan2(y - h.y, x - h.x);
      p = { x: h.x + Math.cos(g) * R(9, 26), y: h.y + Math.sin(g) * R(9, 26) };
      if (!freeAt(p.x, p.y, 4)) return;
    }
  }
  if (rnd() < 0.5) {
    const c = corpses.find(c => !c.bag && (c.age || 0) > 10 && hyp(c.x - G.x, c.y - G.y) < 760 && vOff(c.x, c.y));
    if (c && !camp) {
      const g = R(0, 6.28);
      k = 'rat';
      p = { x: c.x + Math.cos(g) * 15, y: c.y + Math.sin(g) * 15 };
      if (!freeAt(p.x, p.y, 4)) return;
      VRM.push({
        k,
        x: c.x - Math.cos(g) * 14,
        y: c.y - Math.sin(g) * 14,
        ang: g,
        st: 'sit',
        t: R(2, 8),
        step: 0,
        up: 0,
        z: 0,
        al: 1,
        vf: R(0.72, 1.06),
        look: 0.1
      });
    }
  } // the dead do not lie alone for long
  for (let i = 0, n = k === 'rat' && rnd() < 0.35 ? RI(2, 3) : 1; i < n; i++)
    VRM.push({
      k,
      x: p.x + (i ? R(-14, 14) : 0),
      y: p.y + (i ? R(-14, 14) : 0),
      ang: R(0, 6.28),
      st: 'sit',
      t: R(0.4, 3),
      step: 0,
      up: 0,
      z: 0,
      al: 1,
      vf: R(0.72, 1.06),
      look: R(0, 0.2)
    });
}
const campHere = (x, y) =>
  FK.some(f => Math.abs(baseOf(f).x - x) < 700 && Math.abs(baseOf(f).y - y) < 700 && inCamp(f, x, y));
function vScare(v, x, y, del = 0) {
  if (v.st === 'flee' || v.st === 'dead' || v.st === 'gone' || v.st === 'climb') return;
  v.fx = x;
  v.fy = y;
  if (del > 0) {
    v.st = 'alert';
    v.t = del;
    v.ang = Math.atan2(y - v.y, x - v.x);
    return;
  }
  v.st = 'flee';
  v.up = 0;
  v.t = 7;
  v.hole = nearHole(v.x, v.y, 330, v.k === 'sq', x, y) || (v.k === 'sq' ? nearHole(v.x, v.y, 330, false, x, y) : null);
  if (hyp(v.x - G.x, v.y - G.y) < 210 && AC?.state === 'running' && G.vol)
    layerN(AC.currentTime, 900, 0.13, 0.05, 'lowpass');
}
function vKill(v, who) {
  if (v.st === 'dead') return;
  v.st = 'dead';
  v.t = who === P0 ? 46 : 9;
  v.al = 1;
  v.z = 0;
  v.eaten = who !== P0;
  for (let i = 0; i < 3; i++) decal(v.x + R(-4, 4), v.y + R(-4, 4), R(0.05, 0.11), '#4a100c');
  if (hyp(v.x - G.x, v.y - G.y) < 460) foley('wet', who === P0 ? 0.5 : 0.35);
}
function vTick(dt) {
  if (!running || G.dead || G.in || SCH_()) {
    return;
  }
  if ((vrT -= dt) <= 0) {
    vrT = 0.7;
    vSpawn();
    if (!G.turn) vHunt();
  }
  const pv = moving > 6 ? (crouch > 0.5 || stance ? 46 : moving > 170 ? 165 : 112) : crouch > 0.5 || stance ? 26 : 58;
  for (let i = VRM.length - 1; i >= 0; i--) {
    const v = VRM[i],
      K_ = VKIND[v.k],
      dp = hyp(v.x - G.x, v.y - G.y);
    if (dp > 980 || (v.st === 'dead' && (v.t -= dt) <= 0)) {
      VRM.splice(i, 1);
      continue;
    }
    if (v.st === 'dead') {
      v.al = v.eaten ? clamp(v.t - 7.4, 0, 1) : Math.min(1, v.t);
      continue;
    }
    if (v.st === 'gone') {
      if ((v.t -= dt) <= 0) {
        if (vOff(v.x, v.y) || dp > 330) {
          VRM.splice(i, 1);
        } else v.t = 5;
      }
      continue;
    }
    if (v.st === 'climb') {
      v.z += dt * 105;
      v.step += dt * 24;
      v.al = clamp((66 - v.z) / 16, 0, 1);
      if (v.z > 66) {
        v.st = 'gone';
        v.t = R(14, 30);
      }
      continue;
    }
    if (v.st === 'slip') {
      v.al -= dt * 5;
      if (v.al <= 0) {
        v.st = 'gone';
        v.t = R(12, 26);
      }
      continue;
    }
    if ((v.look -= dt) <= 0) {
      v.look = 0.13;
      if (v.st !== 'flee') {
        if (dp < pv) vScare(v, G.x, G.y);
        else if (dp < pv * 1.45 && v.st !== 'alert') vScare(v, G.x, G.y, R(0.35, 0.9));
        else {
          for (const e of ents)
            if (!e.fix && e.hp > 0 && Math.abs(e.x - v.x) < 120 && Math.abs(e.y - v.y) < 120) {
              const d = hyp(e.x - v.x, e.y - v.y),
                m = e.man ? ((e.mv || e.go || 0) > 0.06 ? 88 : 34) : e.prey === v ? 31 : e.tgt ? 95 : 54;
              if (d < m) {
                vScare(v, e.x, e.y);
                break;
              }
            }
        }
        if (G.turn === 2) vScare(v, v.x + R(-9, 9), v.y + R(-9, 9));
      }
    }
    let sp = 0;
    if (v.st === 'alert') {
      v.up = Math.min(1, v.up + dt * 9);
      if ((v.t -= dt) <= 0) {
        if (dp < pv * 1.2 || v.loud) {
          v.loud = 0;
          v.st = 'sit';
          vScare(v, v.fx, v.fy);
        } else {
          v.st = 'sit';
          v.t = R(0.5, 2);
        }
      }
    } else if (v.st === 'sit') {
      v.up = Math.max(0, v.up - dt * 7);
      if ((v.t -= dt) <= 0) {
        if (rnd() < 0.3) {
          v.up = 1;
          v.t = R(0.5, 1.6);
          v.st = 'nib';
        } else {
          v.st = 'go';
          v.t = R(0.25, 0.9);
          v.ang += R(-1.5, 1.5);
        }
      }
    } else if (v.st === 'nib') {
      v.up = 1;
      if ((v.t -= dt) <= 0) {
        v.st = 'sit';
        v.t = R(0.3, 1.6);
      }
    } else if (v.st === 'go') {
      v.up = 0;
      sp = K_.go;
      if ((v.t -= dt) <= 0) {
        v.st = 'sit';
        v.t = R(0.4, 2.6);
      }
    } else if (v.st === 'flee') {
      sp = K_.sp * v.vf;
      v.t -= dt;
      const h = v.hole;
      if (h) {
        const d = hyp(h.x - v.x, h.y - v.y);
        if (d < 7) {
          v.ang = Math.atan2(h.y - v.y, h.x - v.x);
          if (h.s.t === 'tree') {
            v.st = 'climb';
            v.z = 0;
          } else v.st = 'slip';
          continue;
        }
        if (!(v.dod > 0)) {
          const w = Math.atan2(h.y - v.y, h.x - v.x) + Math.sin(tick * 7 + i) * 0.16;
          let q = (w - v.ang) % 6.2832;
          if (q > 3.1416) q -= 6.2832;
          if (q < -3.1416) q += 6.2832;
          v.ang += clamp(q, -dt * 13, dt * 13);
        }
      } else if (!(v.dod > 0)) {
        v.ang = Math.atan2(v.y - v.fy, v.x - v.fx) + Math.sin(tick * 5 + i) * 0.3;
      }
      if (v.t <= 0) {
        v.st = dp > 260 ? 'sit' : 'flee';
        v.t = 2;
        if (v.st === 'flee') {
          v.fx = G.x;
          v.fy = G.y;
          v.hole = nearHole(v.x, v.y, 400, v.k === 'sq', G.x, G.y);
        }
      }
    }
    v.dod = Math.max(0, (v.dod || 0) - dt);
    if (sp) {
      const nx = v.x + Math.cos(v.ang) * sp * dt,
        ny = v.y + Math.sin(v.ang) * sp * dt;
      if (freeAt(nx, ny, 1.5) || (v.hole && hyp(v.hole.x - nx, v.hole.y - ny) < 12)) {
        v.x = nx;
        v.y = ny;
        v.bk = 0;
      } else {
        v.ang += (v.sd ??= rnd() < 0.5 ? 1 : -1) * 1.1;
        v.dod = 0.16;
        if ((v.bk = (v.bk || 0) + 1) > 9) {
          v.st = 'slip';
        }
      }
      v.step += (dt * sp) / 4.4;
    }
  }
}
/* ---------- something hungry ---------- */
const HUNGRY = { lark: 1, wader: 1, spindle: 1, crab: 1, gullet: 1, fitter: 0.5 };
function vHunt() {
  for (const e of ents) {
    if (e.man || e.fix || e.tgt || e.prey || e.hp <= 0 || !HUNGRY[e.k] || e.eat > 0 || rnd() > 0.5 * HUNGRY[e.k])
      continue;
    let b = null,
      bd = 250;
    for (const v of VRM) {
      if (v.st === 'dead' || v.st === 'gone' || v.st === 'climb' || v.st === 'slip') continue;
      const d = hyp(v.x - e.x, v.y - e.y);
      if (d < bd && los(e.x, e.y, v.x, v.y)) {
        bd = d;
        b = v;
      }
    }
    if (b) {
      e.prey = b;
      e.preyT = 6;
    }
  }
}
{
  const i0 = idleGo;
  idleGo = (e, dt) => {
    if (e.man || !(e.prey || e.eat > 0)) return i0(e, dt);
    if (e.eat > 0) {
      e.eat -= dt;
      return null;
    }
    const v = e.prey;
    e.preyT -= dt;
    if (G.turn || e.preyT <= 0 || ['dead', 'gone', 'climb', 'slip'].includes(v.st)) {
      e.prey = null;
      return i0(e, dt);
    }
    if (hyp(v.x - e.x, v.y - e.y) < (e.r || 12) + 9) {
      vKill(v, e);
      e.prey = null;
      e.eat = 1.7;
      e.ang = Math.atan2(v.y - e.y, v.x - e.x);
      return null;
    }
    e.stuck = 0;
    return { x: v.x, y: v.y, sp: Math.max(130, (BEASTS[e.k]?.sp || 120) * 1.3) };
  };
}
/* ---------- you: bullets go over them, a boot or a blade does not ---------- */
{
  const m0 = melee;
  melee = () => {
    if (
      VRM.length &&
      G &&
      !G.in &&
      !G.dead &&
      !(melCd > 0) &&
      !ents.some(e => !e.fix && e.hp > 0 && (!e.man || hostile(e.f)) && hyp(e.x - G.x, e.y - G.y) < 120)
    ) {
      let b = null,
        bd = 66;
      for (const v of VRM)
        if (v.st !== 'dead' && v.st !== 'gone' && !(v.z > 26)) {
          const d = hyp(v.x - G.x, v.y - G.y);
          if (d < bd) {
            bd = d;
            b = v;
          }
        }
      if (b) G.ang = Math.atan2(b.y - G.y, b.x - G.x);
    }
    m0();
  };
  const h0 = meleeHit;
  meleeHit = () => {
    const m = mel;
    h0();
    if (!m || G.in) return;
    for (const v of VRM) {
      if (v.st === 'dead' || v.st === 'gone' || v.z > 30) continue;
      const d = hyp(v.x - G.x, v.y - G.y),
        a = Math.atan2(v.y - G.y, v.x - G.x) - m.a;
      if (d > m.reach + 6 || (d > 16 && Math.cos(a) < 0.2)) continue;
      vKill(v, P0);
      v.x += Math.cos(m.a) * 5;
      v.y += Math.sin(m.a) * 5;
    }
  };
  const f0 = fire;
  fire = (s, g, a, o) => {
    f0(s, g, a, o);
    if (G && !G.in)
      for (const v of VRM) {
        const x = o === P0 ? G.x : (s?.x ?? G.x),
          y = o === P0 ? G.y : (s?.y ?? G.y);
        if (hyp(v.x - x, v.y - y) < (g?.k === 'xbow' ? 130 : 640)) {
          v.loud = 1;
          vScare(v, x, y, v.st === 'sit' || v.st === 'nib' ? R(0.02, 0.25) : 0);
        }
      }
  };
}
{
  stepWorld.after(dt => {
    vTick(dt);
  });
  startWorld.after(() => {
    VRM.length = 0;
    vrT = 1;
  });
  drawExtras.after((Q, vis) => {
    if (G.in) return;
    for (const v of VRM)
      if (v.st !== 'gone' && v.al > 0.02 && vis(v.x, v.y, 30))
        Q.push([
          v.x + v.y + (v.st === 'climb' ? 7 : 0),
          7,
          () => {
            const K_ = VKIND[v.k],
              p = iso(v.x, v.y),
              L = lit(v.x, v.y).map((n, i) => (n * 1.12 + 0.04) * (K_.tn?.[i] || 1)),
              run = v.st === 'flee' || v.st === 'go';
            if (v.st !== 'climb' && LV) {
              X.fillStyle = `rgba(4,4,6,${0.34 * v.al})`;
              X.beginPath();
              X.ellipse(p[0], p[1] + 0.6, 6.4 * K_.k, 2.7 * K_.k, 0, 0, 7);
              X.fill();
            }
            const f =
              v.st === 'dead'
                ? 8
                : run || v.st === 'climb'
                  ? 1 + (((Math.floor((v.step / 6.2832) * 6) % 6) + 6) % 6)
                  : v.up > 0.5
                    ? 7
                    : 0;
            if (v.st === 'climb') {
              X.save();
              X.translate(p[0], p[1] - v.z);
              X.rotate(-1.5708);
              beastPic(K_.im, f, 0.785 - 1.571 + 0, L, 0, 0, K_.k, v.al);
              X.restore();
            } else beastPic(K_.im, f, v.ang, L, p[0], p[1] - (v.z || 0), K_.k, v.al);
          }
        ]);
  });
}
