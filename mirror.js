// Slack Water: the mirror. Who you are before you put a hat on it: on the start page, and later from the Body tab.
try {
  const o = JSON.parse(localStorage.getItem('slackwater-face'));
  if (o && SKINS[o.skin] && HAIRS[o.hair] && HAIRC[o.col]) Object.assign(LOOK0, o);
} catch (e_) {
  oops(e_, 'mirror');
}
const swat = c => {
  const q = i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * 1.16 + 10));
  return `rgb(${q(1)},${q(3)},${q(5)})`;
};
function drawLook(cvs, k, ang, face) {
  // the same figure the street draws, larger
  const W_ = cvs.clientWidth || 150,
    H_ = cvs.clientHeight || 200,
    d = Math.min(3, dpr || 2),
    n = Math.round(W_ * d),
    m = Math.round(H_ * d);
  if (cvs.width !== n || cvs.height !== m) {
    cvs.width = n;
    cvs.height = m;
  }
  const g = cvs.getContext('2d'),
    oX = X,
    oM = M0,
    z = (H_ / 43) * d;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, n, m);
  X = g;
  M0 = face ? [m / 17.5, n / 2, m * 0.53 + (47.7 * m) / 17.5] : [z, n / 2, m * 1.46];
  upright();
  try {
    const s = X.createRadialGradient(0, 0, 0, 0, 0, 17);
    s.addColorStop(0, 'rgba(0,0,0,.55)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    X.save();
    X.scale(1, 0.5);
    X.fillStyle = s;
    X.beginPath();
    X.arc(0, 0, 17, 0, 7);
    X.fill();
    X.restore();
    person(0, 0, {
      f: chosen || 'pick',
      me: 1,
      look: k,
      ang,
      step: 0,
      mv: 0,
      seed: 3,
      wound: 0,
      L: [1.24, 1.17, 1.06],
      suit: 'coat'
    });
  } finally {
    X = oX;
    M0 = oM;
  }
}
const DARKN = [
  'Porcelain',
  'Fair',
  'Light gold',
  'Rose beige',
  'Olive',
  'Tan',
  'Warm tan',
  'Honey',
  'Chestnut',
  'Bronze',
  'Umber',
  'Deep brown',
  'Espresso',
  'Ebony'
];
const PKS = {
    fc_: 'Face',
    ey: 'Eyes',
    ns: 'Nose',
    mo: 'Mouth',
    hair: 'Hair',
    beard: 'Facial hair',
    skin: 'Skin',
    col: 'Hair color',
    ec: 'Eye color'
  },
  SWA = { skin: 1, col: 1, ec: 1 };
const pkList = (k, key) =>
  key === 'fc_'
    ? FACEO[k.fem ? 1 : 0].map(i => [i, (k.fem ? FACE_F : FACE_M)[i][0]])
    : {
        ey: () => EYESH.map(e => e[0]),
        ns: () => NOSES.map(e => e[0]),
        mo: () => MOUTHS.map(e => e[0]),
        hair: () => HAIRS,
        beard: () => (k.fem ? ['None'] : BEARDS),
        skin: () => DARKN,
        col: () => HAIRC.map(c => c[0]),
        ec: () => EYEN
      }
        [key]()
        .map((n, i) => [i, n]);
const pkVal = (k, key) =>
    key === 'ey'
      ? (k.ey ?? faceRow(k)[13])
      : key === 'ns'
        ? (k.ns ?? faceRow(k)[12])
        : key === 'mo'
          ? (k.mo ?? faceRow(k)[14])
          : key === 'ec'
            ? irisOf(k)
            : key === 'beard' && k.fem
              ? 0
              : k[key] || 0,
  pkCol = (key, i) => (key === 'skin' ? swat(SKINS[i]) : key === 'col' ? swat(HAIRC[i][1]) : swat(EYES_[i]));
const pkSet = (k, key, v) => {
    k[key] = v;
    if (key === 'fc_') {
      delete k.ey;
      delete k.ns;
      delete k.mo;
    }
  },
  pkPic = (key, i) =>
    SWA[key] ? `<i style="background:${pkCol(key, i)}"></i>` : `<canvas data-pk="${key}" data-pi="${i}"></canvas>`;
const mirHtml = k => {
  const dd = key => {
    const v = pkVal(k, key),
      off = key === 'beard' && k.fem;
    return `<button class="mdd m_${key}" data-mk="open" data-key="${key}" aria-haspopup="listbox" aria-label="${PKS[key]}: ${pkList(k, key).find(q => q[0] === v)?.[1]}"${off ? ' disabled' : ''}>${off ? '<i class="mno"></i>' : pkPic(key, v)}<span><small>${PKS[key]}</small><b>${pkList(k, key).find(q => q[0] === v)?.[1] || ''}</b></span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.500l5 5 5-5"/></svg></button>`;
  };
  return `<div class="mpv"><canvas aria-label="How you look. Drag to turn."></canvas><button class="mzo" data-mk="zoom"></button></div><div class="mop"><div class="mbd" role="group" aria-label="Body">${['Male', 'Female'].map((l, i) => `<button class="mtx ${(k.fem || 0) === i ? 'on' : ''}" data-mk="fem" data-mv="${i}" aria-pressed="${(k.fem || 0) === i}">${l}</button>`).join('')}<button class="mtx" data-mk="rand">Random</button></div>${['fc_', 'ey', 'ns', 'mo', 'hair', 'col', 'beard', 'skin', 'ec'].map(dd).join('')}<button class="mtx mmore" data-mk="more">Everything else</button></div>`;
};
const HEADY = { fc_: 1, ey: 1, ns: 1, mo: 1, beard: 1, ec: 1, hair: 1, col: 1, skin: 1 };
let PKO = null;
const pkClose = () => {
  if (!PKO) return;
  const o = PKO;
  PKO = null;
  o.end?.();
  o.el.remove();
};
function pkOpen(at, k, key, pick, end, live) {
  // the drop-down: pictures, inside the game, so the phone never turns its own menu upright
  pkClose();
  const el = document.createElement('div'),
    W = typeof LW !== 'undefined' && LW ? LW : innerWidth,
    H = typeof LH !== 'undefined' && LH ? LH : innerHeight,
    sw = SWA[key],
    L = pkList(k, key);
  el.id = 'pkm';
  el.innerHTML = `<div class="pkb" role="listbox" aria-label="${PKS[key]}"><header><b>${PKS[key]}</b><button data-px="1">Done</button></header><div class="pkg${sw ? ' sw' : key === 'ey' ? ' wd' : ''}">${L.map(([i, n]) => `<button role="option" data-pv="${i}" aria-selected="${i === pkVal(k, key)}">${pkPic(key, i)}<span>${n}</span></button>`).join('')}</div></div>`;
  let box = null;
  const root = $('#mirr').parentNode;
  root.append(el);
  const b = el.firstChild;
  if (H > 560 && W > 760 && !(typeof ROT !== 'undefined' && ROT)) {
    let x = 0,
      y = 0,
      z = at.offsetHeight;
    const r = at.getBoundingClientRect(),
      R0 = el.getBoundingClientRect(),
      s = R0.width / el.offsetWidth || 1;
    x = (r.left - R0.left) / s;
    y = (r.top - R0.top) / s;
    const w = Math.min(sw ? 380 : 470, W - 24),
      below = H - y - z - 16,
      above = y - 16,
      up = below < 300 && above > below;
    b.style.cssText = `left:${clamp(x + at.offsetWidth - w, 12, W - w - 12)}px;width:${w}px;max-height:${Math.min(560, up ? above : below)}px;${up ? `bottom:${H - y + 6}px` : `top:${y + z + 6}px`}`;
  } else {
    el.classList.add('side');
    if (live) {
      box = document.createElement('div');
      box.className = 'pkv';
      el.prepend(box);
      live.style.visibility = '';
      box.append(live);
    }
  }
  const pics = () => {
    for (const c of el.querySelectorAll('canvas[data-pk]')) {
      const r = { ...k };
      pkSet(r, key, +c.dataset.pi);
      ptThumb(c, r, key);
    }
  };
  el.addEventListener('pointerdown', e => {
    if (e.target === el || e.target === box) {
      e.preventDefault();
      setTimeout(pkClose, 0);
    }
  });
  el.addEventListener('click', e => {
    e.stopPropagation();
    const q = e.target.closest('button');
    if (!q) return;
    if (q.dataset.px) return pkClose();
    pick(+q.dataset.pv);
    for (const o of el.querySelectorAll('[data-pv]')) o.setAttribute('aria-selected', o === q);
  });
  PKO = { el, end, pics, box };
  pics();
  el.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  el.querySelector('[aria-selected=true]')?.focus({ preventScroll: true });
}
addEventListener(
  'keydown',
  e => {
    if (PKO && e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      pkClose();
    }
  },
  true
);
function lookEd(el, k, done) {
  // fills el with the editor for look k
  let ang = 0.785,
    down = null,
    zoom = 0,
    zt = 0,
    anim = 0,
    fine = 0,
    sig = '';
  let pv = null;
  const cv = () => (pv ||= el.querySelector('.mpv canvas')),
    seen = () => {
      const c = cv();
      return !!c && c.isConnected && c.offsetParent !== null && c.clientWidth > 0;
    };
  const shot = full => {
    const c = cv();
    if (!seen()) return;
    if (PTR.st !== 2) {
      ptStart();
      if (PTR.st < 0)
        try {
          drawLook(c, k, ang);
        } catch (e) {
          console.warn(e);
        }
      else if (!c.dataset.w) {
        c.dataset.w = 1;
        try {
          drawLook(c, k, ang);
        } catch (e_) {
          oops(e_, 'mirror');
        }
      }
      return;
    }
    const g = bestGun();
    if (g) ptGun(g);
    const w = c.clientWidth,
      h = c.clientHeight,
      d = Math.min(2.5, dpr || 2),
      W0 = Math.round(w * d),
      H0 = Math.round(h * d),
      z = zoom * zoom * (3 - 2 * zoom),
      wide = Math.max(1, 0.74 / (w / h)),
      hold = g && PTR.gk === g,
      r = PTR.rate || 300,
      sc = full ? Math.min(1, Math.sqrt((r * 1400) / (W0 * H0))) : clamp(Math.sqrt((r * 15) / (W0 * H0)), 0.2, 1),
      n = Math.max(24, Math.round(W0 * sc)),
      m = Math.max(24, Math.round(H0 * sc));
    const u = {
      ...ptLook(k, ptCoat()),
      uCam: [ang - 0.785 + 0.3, -2.95 + z * 2.75, (9.6 * (1 - z) + 3.25 * z) * (1 + (wide - 1) * (1 - z * 0.4))],
      uAA: full && r > (W0 * H0 * 4) / 1600 ? 2 : 1,
      uPose: hold ? 1 : 0,
      ...(hold ? PTR.gun : {})
    };
    sig = [g, PTR.gk, ptCoat(), w, h].join();
    ptJob({
      u,
      w: n,
      h: m,
      pri: 5,
      tag: el.id || (el.id = 'mir' + Math.random().toString(36).slice(2, 7)),
      live: seen,
      done: im => {
        const q = cv();
        if (!q) return;
        if (q.width !== W0 || q.height !== H0) {
          q.width = W0;
          q.height = H0;
        }
        const x = q.getContext('2d');
        x.clearRect(0, 0, W0, H0);
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, 0, 0, n, m, 0, 0, W0, H0);
        if (!full && !anim && !down) {
          clearTimeout(fine);
          fine = setTimeout(() => shot(1), 60);
        }
      }
    });
  };
  const glideZ = () => {
      cancelAnimationFrame(anim);
      let l = performance.now();
      const go = t => {
        const dt = Math.min(0.05, (t - l) / 1000);
        l = t;
        const s = Math.sign(zt - zoom);
        zoom = clamp(zoom + (s * dt) / 0.42, 0, 1);
        if (s > 0 ? zoom >= zt : zoom <= zt) zoom = zt;
        anim = zoom === zt ? 0 : requestAnimationFrame(go);
        shot();
      };
      if (calm_()) {
        zoom = zt;
        anim = 0;
        shot();
      } else anim = requestAnimationFrame(go);
      label();
    },
    calm_ = () => typeof calm !== 'undefined' && (typeof calm === 'function' ? calm() : calm),
    label = () => {
      const b = el.querySelector('.mzo');
      if (b) b.textContent = zt ? 'Full figure' : 'Face';
    };
  const pics = () => {
      for (const c of el.querySelectorAll('canvas[data-pk]')) if (c.offsetParent) ptThumb(c, k, c.dataset.pk);
    },
    all = () => {
      shot();
      pics();
    };
  const bind = c => {
    c.addEventListener('pointerdown', e => {
      down = [e.clientX, e.clientY, ang];
      c.setPointerCapture?.(e.pointerId);
    });
    c.addEventListener('pointermove', e => {
      if (!down) return;
      const d = typeof ROT !== 'undefined' && ROT ? e.clientY - down[1] : e.clientX - down[0];
      ang = down[2] - d / 70;
      shot();
    });
    for (const q of ['pointerup', 'pointercancel'])
      c.addEventListener(q, () => {
        if (down) {
          down = null;
          shot();
        }
      });
  };
  const fill = () => {
    const old = pv,
      t = el.querySelector('.mop')?.scrollTop || 0;
    el.innerHTML = mirHtml(k);
    {
      const n = el.querySelector('.mpv canvas');
      if (!old) {
        pv = n;
        bind(n);
      } else if (PKO?.box?.contains(old)) n.style.visibility = 'hidden';
      else n.replaceWith(old);
    }
    label();
    const o = el.querySelector('.mop');
    if (o) o.scrollTop = t;
    all();
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-mk]');
    if (!b) return;
    e.stopPropagation();
    const key = b.dataset.mk;
    if (key === 'zoom') {
      zt = zt ? 0 : 1;
      glideZ();
      foley('dial', 0.3);
      return;
    }
    if (key === 'more') {
      openMirr(k, () => {
        fill();
        done(k);
      });
      return;
    }
    if (key === 'open') {
      const q = b.dataset.key,
        was = zt;
      if (HEADY[q] && !zt) {
        zt = 1;
        glideZ();
      }
      foley('dial', 0.4);
      pkOpen(
        b,
        k,
        q,
        v => {
          pkSet(k, q, v);
          foley(q === 'hair' ? 'cloth' : 'dial', 0.4);
          fill();
          done(k);
        },
        () => {
          const n = el.querySelector('.mpv canvas');
          if (n && n !== pv) n.replaceWith(pv);
          if (zt !== was) {
            zt = was;
            glideZ();
          } else shot();
          el.querySelector(`[data-key="${q}"]`)?.focus({ preventScroll: true });
        },
        pv
      );
      shot();
      return;
    }
    if (key === 'rand') {
      const f = rnd() < 0.5 ? 1 : 0,
        O = FACEO[f];
      for (const q of ['ey', 'ns', 'mo', 'ec']) delete k[q];
      Object.assign(k, {
        fem: f,
        skin: RI(0, SKINS.length - 1),
        hair: RI(0, HAIRS.length - 1),
        col: rnd() < 0.8 ? RI(0, 6) : RI(7, HAIRC.length - 1),
        beard: RI(0, 2),
        fc_: O[Math.floor(rnd() ** 1.4 * O.length)]
      });
      if (rnd() < 0.5) k.ns = RI(0, NOSES.length - 1);
      if (rnd() < 0.5) k.ey = RI(0, EYESH.length - 1);
      if (rnd() < 0.5) k.mo = RI(0, MOUTHS.length - 1);
      foley('cards' in FOLEY ? 'cards' : 'cloth', 0.6);
    } else {
      k[key] = +b.dataset.mv;
      foley('dial', 0.4);
    }
    fill();
    if (key !== 'rand')
      el.querySelector(`[data-mk="${key}"][data-mv="${b.dataset.mv}"]`)?.focus({ preventScroll: true });
    done(k);
  });
  PTW.add(all);
  const iv = setInterval(() => {
    if (seen() && PTR.st === 2) {
      const c = cv();
      if (sig && sig !== [bestGun(), PTR.gk, ptCoat(), c.clientWidth, c.clientHeight].join()) shot();
    }
  }, 500);
  fill();
  return {
    fill,
    paint: all,
    stop: () => {
      clearInterval(iv);
      PTW.delete(all);
      pkClose();
    }
  };
}
function openMirr(k, done) {
  mirOn?.stop();
  const e = $('#mirr'),
    h = document.createElement('div');
  h.className = 'mir';
  e.querySelector('.mir').replaceWith(h);
  e.hidden = false;
  mirOn = lookEd(h, k, done);
}
function placeMirror() {
  const at = $('#mg');
  if (at && !$('#mlk')) {
    const d = document.createElement('section');
    d.id = 'mlk';
    d.innerHTML = '<h2>You</h2><div class="mir"></div>';
    (document.body.classList.contains('desk') || document.documentElement.classList.contains('desk')
      ? $('#slo')
      : at
    ).append(d);
    const m = lookEd(d.querySelector('.mir'), LOOK0, k => {
      store.set('slackwater-face', k);
    });
    let t = 0;
    addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const w = document.querySelector('.desk') ? $('#slo') : $('#mg');
        if (d.parentNode !== w) w.append(d);
        m.paint();
      }, 260);
    });
    if ('IntersectionObserver' in window)
      new IntersectionObserver(L => {
        if (L.some(q => q.isIntersecting)) m.paint();
      }).observe(d);
  }
}
placeMirror();
document.addEventListener('DOMContentLoaded', () => setTimeout(placeMirror, 0));
{
  const s0 = showTitle;
  showTitle = (...a) => {
    const r = s0(...a);
    placeMirror();
    return r;
  };
}
{
  startWorld.after(() => {
    G.look ??= { ...LOOK0 };
    PEC.clear();
  });
}
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="mirr" hidden role="dialog" aria-label="How you look"><div class="nwh"><h2>You</h2><button id="mirx">Done</button></div><div class="mir"></div></div>'
);
let mirOn = null;
ACT.mirror = () =>
  openMirr(G.look, () => {
    PEC.clear();
  });
$('#mirx').addEventListener('click', () => {
  $('#mirr').hidden = true;
  mirOn?.stop();
  mirOn = null;
  PEC.clear();
  if (G && !$('#panel').hidden) render();
});
{
  const p0 = PAGE.body;
  PAGE.body = () => `${p0()}<h3>In the mirror</h3><div class="acts">${btn('mirror', 'Change how you look')}</div>`;
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#mirr{position:fixed;inset:0;z-index:31;background:#141110;opacity:.999;display:flex;flex-direction:column}#mirr[hidden]{display:none}#mirr .mir{flex:1;min-height:0;overflow-y:auto;padding:14px 18px 30px}.mir{display:flex;gap:16px;align-items:stretch}.mpv{flex:none;width:158px}.mpv canvas{display:block;width:158px;height:212px;border-radius:6px;background:radial-gradient(ellipse at 50% 42%,#4a4036,#211b18 72%);touch-action:pan-y;cursor:grab}.mop{flex:1;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 12px;align-content:start;max-width:640px}.mbd{grid-column:1/-1;display:flex;gap:7px}.mtx{padding:8px 14px!important;min-height:42px;border-radius:6px}.mtx.on{background:#ece4d4!important;color:#1a1411!important}.mdd{display:grid;gap:3px;font-size:13.5px;color:#c4b69f}.mds{display:flex;align-items:center;gap:8px}.mds i{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid #0008}.mds select{flex:1;min-width:0;min-height:42px;padding:6px 8px;font:600 15px Barlow,sans-serif;color:#efe4cf;background:#1b1715;border:1px solid #4a3f39;border-radius:5px;cursor:pointer}.mds select:focus-visible{outline:3px solid #e3c17e;outline-offset:1px}#mlk{margin:18px 0}#mlk h2{margin-bottom:8px}@media(max-width:520px){.mpv{width:120px}.mpv canvas{width:120px;height:170px}.mir{gap:12px}.mop{grid-template-columns:1fr}.mtx{padding:8px 10px!important}}
.mmore{display:none}.mfc{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px}.mth{padding:3px 3px 4px!important;border-radius:7px;background:#1d1916;border:1px solid #3a312b;display:grid;gap:2px;justify-items:center;color:#cdbfa6;min-height:0}.mth.on{border-color:#e9b75c;box-shadow:0 0 0 1px #e9b75c;background:#33281b!important;color:#f7e6c4!important}.mth canvas{width:100%;max-width:92px;aspect-ratio:1;height:auto;border-radius:5px;background:radial-gradient(circle at 50% 40%,#5a4d40,#241d19 80%);pointer-events:none}.mth span{font:600 11.500px/1.1 Barlow,sans-serif}.m_fc_{display:none}.moff{opacity:.4}
#mirr .mir{align-items:flex-start;gap:clamp(14px,3vw,46px);max-width:1200px;width:100%;box-sizing:border-box;margin-inline:auto}#mirr .mpv{width:min(38%,430px);position:sticky;top:0}#mirr .mpv canvas{width:100%;height:auto;aspect-ratio:3/4;max-height:calc(var(--lh,100vh) - 130px)}#mirr .mfc{grid-template-columns:repeat(4,1fr);max-width:480px}
.desk #title{overflow:hidden auto!important}.desk #tin>p:first-child{right:860px!important;font-size:13px!important;line-height:1.3!important}.desk #kwarn{margin:4px 0 0;font-size:13px}.desk #fcard{flex:1 1 0;max-height:none}.desk #plans button{padding:5px 10px;min-height:34px;font-size:13.5px}.desk #plans{gap:5px}
.desk #mlk{margin:8px 0 0;align-self:stretch;min-height:0}.desk #mlk h2{display:none}.desk #mlk .mir{gap:12px;height:100%}.desk #mlk .mpv{width:124px}.desk #mlk .mpv canvas{width:124px;height:100%;min-height:118px;max-height:210px}.desk #mlk .mop{grid-template-columns:1fr 1fr;gap:5px 10px;max-width:none}.desk #mlk .mfc,.desk #mlk .m_skin,.desk #mlk .m_col,.desk #mlk .m_beard{display:none}.desk #mlk .m_fc_{display:grid}.desk #mlk .mtx{min-height:30px;padding:3px 9px!important;font-size:13.5px}.desk #mlk .mbd{gap:5px}.desk #mlk .mmore{display:block;grid-column:1/-1;min-height:34px}.desk #mlk .mdd{font-size:12.500px;gap:1px}.desk #mlk .mds select{min-height:32px;padding:3px 6px;font-size:14px}
.desk:not(.xwide) #tin>p:first-child{display:none}.desk.xwide #mg #slo{grid-template-columns:calc(var(--c)*8 + 4px) minmax(330px,400px) minmax(0,1fr)}.desk.xwide #mg #slo>#pickr{grid-column:3}.desk.xwide #mg #slo>#mlk{grid-column:2;grid-row:1/span 6;margin:0;overflow-y:auto}.xwide #mlk h2{display:block!important;margin:0 0 6px}.xwide #mlk .mir{display:grid!important;grid-template-columns:47% minmax(0,1fr);grid-template-rows:repeat(5,auto);gap:5px 12px!important;height:auto!important}.xwide #mlk .mop{display:contents!important}.xwide #mlk .mpv{grid-row:1/span 5;width:100%!important}.xwide #mlk .mpv canvas{width:100%!important;height:100%!important;min-height:236px;max-height:none!important}.xwide #mlk .mbd{grid-column:2;grid-row:1;gap:4px}.xwide #mlk .mbd .mtx{padding:3px 7px!important;flex:1;font-size:13px}.xwide #mlk .mdd{grid-column:2}.xwide #mlk .mfc{display:grid!important;grid-row:6;grid-template-columns:repeat(4,1fr);margin-top:5px}.xwide #mlk .m_skin,.xwide #mlk .m_col,.xwide #mlk .m_beard{display:grid!important}.xwide #mlk .m_fc_,.xwide #mlk .mmore{display:none!important}.xwide #mlk .mds i{width:22px;height:22px}
.mpv{position:relative}.mzo{position:absolute;right:6px;bottom:6px;min-height:34px!important;padding:4px 10px!important;font-size:13px;border-radius:6px;background:#14110fd9!important;color:#efe4cf!important;border:1px solid #5b4d42}.mdd{display:flex!important;align-items:center;gap:9px;text-align:left;min-height:50px;padding:4px 10px 4px 5px!important;border-radius:7px;background:#1b1715!important;border:1px solid #4a3f39;color:#efe4cf!important;min-width:0}.mdd canvas,.mdd i{flex:none;width:40px;height:40px;border-radius:5px;background:#3a322b;box-sizing:border-box}.mdd i{border-radius:50%;width:32px;height:32px;margin:0 4px;border:2px solid #0008}.mdd .mno{background:#2a2420}.mdd span{flex:1;min-width:0;display:grid;line-height:1.15}.mdd small{font-size:12.500px;color:#b9aa93}.mdd b{font:600 15px/1.2 Barlow,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mdd svg{flex:none;width:12px;fill:none;stroke:#b9aa93;stroke-width:2}.mdd:disabled{opacity:.4}.m_fc_{display:flex!important}
#pkm{position:fixed;inset:0;z-index:34;background:#0004}#pkm .pkb{position:absolute;display:flex;flex-direction:column;background:#191512;border:1px solid #5b4d42;border-radius:9px;box-shadow:0 12px 40px #000b;overflow:hidden}#pkm.side .pkb{right:0;top:0;bottom:0;width:min(58%,460px);border-radius:9px 0 0 9px}#pkm header{display:flex;align-items:center;justify-content:space-between;padding:8px 10px 8px 14px;border-bottom:1px solid #3a312b}#pkm header b{font:600 17px Barlow,sans-serif;color:#efe4cf}#pkm header button{min-height:38px;padding:5px 16px}.pkg{flex:1;min-height:0;overflow-y:auto;padding:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;align-content:start;overscroll-behavior:contain}.pkg button{display:grid;gap:4px;justify-items:center;padding:4px 4px 6px!important;min-height:0;border-radius:7px;background:#241e1a!important;border:2px solid #3a312b;color:#d8cab3!important}.pkg button[aria-selected=true]{border-color:#e9b75c;background:#33281b!important;color:#f7e6c4!important}.pkg canvas{width:100%;aspect-ratio:1;border-radius:5px;background:#3a322b;pointer-events:none}.pkg.wd canvas{aspect-ratio:1.45}.pkg.wd{grid-template-columns:repeat(auto-fill,minmax(112px,1fr))}.pkg{grid-auto-rows:max-content}.pkg button{height:auto!important;max-height:none!important;align-content:start}#mlk{grid-column:1/-1}html:not(.desk) #mlk{display:block!important}#pkm.side{background:#120f0e}.pkv{position:absolute;left:0;top:0;bottom:0;right:min(58%,460px)}.pkv canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab;background:radial-gradient(ellipse at 50% 42%,#4a4036,#1a1512 78%)}.upr #pkm.side .pkb{left:0;right:0;width:auto;top:46%;border-radius:9px 9px 0 0}.upr .pkv{right:0;bottom:54%}.pkg i{width:46px;height:46px;border-radius:50%;border:2px solid #0008;margin-top:4px}.pkg.sw{grid-template-columns:repeat(auto-fill,minmax(80px,1fr))}.pkg span{font:600 13px/1.15 Barlow,sans-serif;text-align:center}
.desk #mlk .mdd{min-height:40px;font-size:13px;gap:7px;display:none!important}.desk #mlk .m_fc_,.desk #mlk .m_hair,.xwide #mlk .mdd{display:flex!important}.desk #mlk .mdd canvas{width:32px;height:32px}.desk #mlk .mdd i{width:26px;height:26px}.desk #mlk .mdd b{font-size:14px}.desk:not(.xwide) #mlk .mdd{gap:5px;padding-right:4px!important}.desk:not(.xwide) #mlk .mdd svg{display:none}.desk:not(.xwide) #mlk .mdd canvas{width:28px;height:28px}.xwide #mlk .mir{grid-template-rows:auto!important;align-items:start}.xwide #mlk .mop{display:grid!important;grid-template-columns:1fr!important;gap:5px!important;grid-column:2;grid-row:1}.xwide #mlk .mpv{grid-row:1!important;position:sticky;top:0}.xwide #mlk .mpv canvas{aspect-ratio:3/5;height:auto!important}.xwide #mlk .mbd{grid-row:auto!important;grid-column:auto!important}.xwide #mlk .mdd{grid-column:auto!important}
#mirr .mpv{width:min(42%,430px)}@media(max-width:520px){.mdd{min-height:46px}}</style>`
);
