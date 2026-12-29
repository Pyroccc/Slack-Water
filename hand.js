// Slack Water: controller by default, stick clicks on release, one-tap ammo, weight on the HUD, and a card that says what an item does.
SET.music ??= 1;
if (!SET.mus2) {
  SET.music = 1;
  SET.mus2 = 1;
} // the old button read backwards, so anyone it switched off starts with music again

/* ---------- swapping what is in the magazine ---------- */

function swapAmmo() {
  const g = gun();
  if (!g || !running) return;
  if (reload > 0) return;
  const c = GUNS[g.k].cal,
    T = AMK,
    i = T.indexOf(g.am),
    n = [1, 2, 3, 4].map(q => T[(i + q) % 5]).find(t => count('a' + c + t));
  foley('dial', 0.6);
  if (!n) return note(`No other ${CAL[c]} rounds in your pack.`);
  if (g.mag) give('a' + c + g.am, g.mag);
  g.mag = 0;
  g.am = n;
  jammed = false;
  stats();
  buzz(16);
  note('Loading ' + AM[n].w + '.', 3);
  startReload();
}
$('#amm').addEventListener('click', () => {
  audioOn();
  swapAmmo();
});

/* ---------- HUD ---------- */
{
  let lk = '';
  updateHud.after(() => {
    const g = gun(),
      a = $('#amm');
    a.hidden = !g;
    if (g) {
      const c = GUNS[g.k].cal,
        o = AMK.some(t => t !== g.am && count('a' + c + t)),
        k = count('a' + c + g.am) + g.mag,
        t = `<b>${k}</b><span>${CAL[c]}</span><span class="am_ ${g.am}">${AM[g.am].n}</span>${padLive ? '<i class="hx">Hold RB</i>' : !TOUCH && lastPt !== 'touch' ? `<i class="hx kx">${kn('ammo')}</i>` : o ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L2 9h4v7h2V9h4zM17 20l5-5h-4V8h-2v7h-4z"/></svg>' : ''}`;
      if (a._t2 !== t) a.innerHTML = a._t2 = t;
      a.classList.toggle('one', !o);
    }
    const w = $('#b-kg'),
      q = S.kg / S.carry;
    w.firstChild.style.width = clamp(q, 0, 1) * 100 + '%';
    w.className = 'bar kgb' + (q > 1 ? ' bad' : q > 0.85 ? ' mid' : '');
    put('#kgn', `${Math.round(S.kg)}/${Math.round(S.carry)}`);
    $('#kgn').className = q > 1 ? 'bad' : '';
    for (const [id, v] of [
      ['food', G.food],
      ['water', G.water],
      ['rest', G.rest],
      ['silt', 100 - G.silt]
    ]) {
      const e = $('#b-' + id),
        r = id === 'silt' ? e.parentElement : e,
        f = v > 60;
      if (r._f !== f) {
        r._f = f;
        if (id === 'silt') r.classList.toggle('calm', f);
        r.previousElementSibling.classList.toggle('calm', f);
      }
    }
    const u = $('#lvup'),
      k = padLive ? 'p' : 't';
    if (lk !== k) {
      lk = k;
      u._t ??= u.innerHTML;
      u.innerHTML = padLive ? '<i class="stk">LS</i><em>+</em><i class="stk">RS</i>' : u._t;
      u.classList.toggle('sticks', padLive);
      u.setAttribute('aria-label', padLive ? 'Click both sticks to level up' : 'Level up');
    }
  });
}

/* ---------- what an item does, in plain words ---------- */
const DOES = {
  bandage: `Heals one ${INJ} body part and slows bleeding.`,
  dband: 'Heals more than a plain bandage and stops more bleeding.',
  kit: `Heals one ${INJ} body part a lot and slows bleeding.`,
  trauma: `Heals every ${INJ} body part at once and slows bleeding.`,
  aspirin: `Makes every ${INJ} part at 70 or better ${SND} again, at 40. Also eases pain, for 8% P/S.`,
  antib: `Makes every ${INJ} part at 70 or better fully ${SND}.`,
  herb: 'Weak on its own. Press it into a bandage for a better one.',
  alcohol: 'Turns plain bandages into disinfecting ones.',
  perox: 'Turns plain bandages into disinfecting ones.',
  flush: 'Clears 50% of your silt.',
  chalk: 'Throw it to reveal snags and set the small ones off.',
  matches: 'Lights a bonfire, where you can heal and save.',
  whet: 'Sharpens a knife or axe.',
  knife: 'For melee, and for skinning creatures.',
  axe: 'For melee, and for chopping dead trees into wood.',
  tin: 'Seal one piece of drift inside to stop it leaking silt. Drag one onto the other.',
  fork: 'Tempers drift at a bench, so it works better.',
  plate: 'One of three that unlock the dam wheelhouse. Keep it.',
  meat: 'Cook it on a stove before you eat it. Raw, it adds silt.',
  pills: 'Lets you sleep when you are not tired.'
};
window.count_ = (...a) => count(...a);
const madeInto = k => {
  const L = [...new Set(RECIPES.filter(r => r.need[k]).map(r => defOf(ghostOf(r)).name.toLowerCase()))];
  return L.length ? `Used to make ${L.slice(0, 3).join(', ')}${L.length > 3 ? ` and ${L.length - 3} more` : ''}.` : '';
};
let doesWhat = i => {
  const count = k => (G ? window.count_(k) : 0),
    GN = G ? G.guns : [],
    D = defOf(i),
    k = i.k,
    n = Math.round;
  if (i.gun)
    return [
      `Fires ${CAL[D.cal]}. ${n(dmgOf(i))}${D.pel ? ' ×' + D.pel : ''} damage, ${magOf(i)} rounds, ${(1 / D.rate).toFixed(1)} shots a second.`,
      `Jams on ${(jamOf(i) * 100).toFixed(1)}% of shots. ${!G ? '' : 'You carry ' + AMK.reduce((a, t) => a + count('a' + D.cal + t), 0) + ' rounds for it.'}`
    ];
  if (i.part)
    return [
      `Fits a ${GUNS[k].name}. ${{ barrel: 'The barrel sets how hard it hits.' }[i.part] || 'A better one means fewer jams.'}`,
      GN.some(g => g?.k === k)
        ? `Yours is at ${Math.max(...GN.filter(g => g?.k === k).map(g => g.parts[i.part]))}%. This one is ${i.cond}%.`
        : 'You are not carrying that gun.'
    ];
  if (i.suit)
    return [
      `Wear it. Armor ${n(D.armor + i.up.arm * 6)}, snag resist ${n(D.env + i.up.lin * 8)}, carry +${n(D.carry + i.up.har * 5)} kg.`,
      G && i !== G.suit && G.suit ? `What you have on has armor ${n(SUITS[G.suit.k].armor + G.suit.up.arm * 6)}.` : ''
    ];
  if (i.hat)
    return [
      `Wear it. Head armor ${D.armor}, snag resist ${D.env}.`,
      G && i !== G.head && G.head ? `What you have on has head armor ${HATS[G.head.k].armor}.` : ''
    ];
  if (i.pack) return [`Wear it to carry ${D.carry} kg more, with ${D.rows} more rows.`];
  if (i.hide || i.drift)
    return [
      `Wear it on your belt: ${fxs(i)}.`,
      i.drift
        ? i.tin
          ? 'Sealed in lead: it leaks nothing and does nothing. Take it out to use it.'
          : 'Loose in your pack, it leaks silt into you. Put it in a lead tin to stop that.'
        : ''
    ];
  if (isBlade(k)) return [k === 'axe' ? DOES.axe : DOES.knife, bladeNote(k)];
  const t = D.t,
    F = [];
  if (t === 'food' && k !== 'meat') {
    if (D.food) F.push(`${D.food}% food`);
    if (D.water) F.push(`${D.water}% water`);
    if (D.rest) F.push(`${D.rest}% rest`);
    return [`Gives back ${F.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`];
  }
  if (t === 'ammo') {
    const g = GN.filter(g => g && GUNS[g.k].cal === D.cal).map(g => GUNS[g.k].name);
    const a = AM[k.at(-1)];
    return [
      `${a.t} ${a.d === 1 ? '' : `${Math.round(a.d * 100)}% damage.`}`,
      g.length ? `Fits your ${g.join(' and ')}.` : G ? 'Fits nothing you are carrying.' : `Fits any ${CAL[D.cal]} gun.`
    ];
  }
  if (t === 'trophy') return [`${D.d} Sell it, or keep it for crafting.`, madeInto(k)];
  const m = madeInto(k);
  return [DOES[k] || D.d, m && !['med', 'gk', 'sk', 'bk', 'up'].includes(t) ? m : ''];
};
let cardT = 0,
  cardFor = null;
const card = $('#icard'),
  hideCard = () => {
    clearTimeout(cardT);
    cardFor = null;
    card.hidden = true;
  };
const whole = i => (i.gun && !i.parts ? newGun(i.k, 70, 70) : i.suit && !i.up ? newSuit(i.k, 80) : i);
function itemAt(el) {
  if (!el) return null;
  const c = el.closest('.ci');
  if (c) {
    if (c.dataset.n !== undefined) return [c, REG[c.dataset.n]?.i];
    const k = c.dataset.sub;
    return k && typeof poolOf === 'function' && poolOf(k) ? [c, whole(asItem(poolOf(k)))] : null;
  }
  const pa = el.closest('.pa');
  if (pa) {
    const o = poolOf(pa.dataset.add);
    return o ? [pa, whole(asItem(o))] : null;
  }
  const q = el.closest('.q');
  if (q?.dataset.slot) {
    const k = G?.quick[+q.dataset.slot[1]];
    return k ? [q, { k, n: count(k) }] : null;
  }
  const b = el.closest('.it[data-a="buy"]');
  if (b && view?.f) return [b, stockOf(view.f)[+b.dataset.v]];
  return null;
}
function showCard(el, i) {
  if (!i || !defOf(i) || !el.isConnected) return;
  let L;
  try {
    L = doesWhat(i).filter(Boolean);
  } catch {
    L = [defOf(i).d || ''];
  }
  card.innerHTML = `<b>${esc(nameOf(i))}</b>${L.map(t => `<span>${t}</span>`).join('')}<small>${kgOf(i).toFixed(kgOf(i) < 1 ? 2 : 1)} kg</small>`;
  card.hidden = false;
  cardFor = el;
  const a = boxOf(el),
    w = card.offsetWidth,
    h = card.offsetHeight;
  let x = a.right + 9,
    y = a.top - 4;
  if (x + w > LW - 6) x = a.left - w - 9;
  if (x < 6) {
    x = clamp((a.left + a.right) / 2 - w / 2, 6, LW - w - 6);
    y = a.top - h - 9;
    if (y < 6) y = a.bottom + 9;
  }
  card.style.left = x + 'px';
  card.style.top = clamp(y, 6, Math.max(6, LH - h - (padLive ? 46 : 6))) + 'px';
}
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const r = itemAt(e.target);
  if (!r || !r[1]) return hideCard();
  if (r[0] === cardFor) return;
  hideCard();
  cardT = setTimeout(() => {
    if (!drag?.on) showCard(...r);
  }, 160);
});
let held = null;
document.addEventListener(
  'pointerdown',
  e => {
    hideCard();
    if (e.pointerType === 'mouse') return;
    const r = itemAt(e.target);
    if (!r || !r[1]) return;
    held = { r, x: lx(e), y: ly(e), on: 0 };
    cardT = setTimeout(() => {
      if (held) {
        held.on = 1;
        showCard(...held.r);
        buzz(8);
      }
    }, 330);
  },
  true
);
document.addEventListener(
  'pointermove',
  e => {
    if (held && hyp(lx(e) - held.x, ly(e) - held.y) > 12) {
      held.on = held.on ? 2 : 0;
      if (!held.on) held = null;
      hideCard();
    }
  },
  true
);
for (const k of ['pointerup', 'pointercancel'])
  document.addEventListener(
    k,
    () => {
      if (!held) return clearTimeout(cardT);
      const h = held;
      held = null;
      hideCard();
      if (h.on) {
        noTap = performance.now() + 350;
      }
    },
    true
  );
let noTap = 0;
document.addEventListener(
  'click',
  e => {
    if (performance.now() < noTap && itemAt(e.target)) {
      noTap = 0;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
); // letting go after reading does not buy, take or open
{
  const r0 = render;
  render = () => {
    hideCard();
    r0();
  };
  const p0 = closePanel;
  closePanel = () => {
    hideCard();
    p0();
  };
  const s0 = setPF;
  setPF = (e, q) => {
    s0(e, q);
    hideCard();
    const r = padLive && itemAt(e);
    if (r && r[1] && !PFsheet())
      cardT = setTimeout(() => {
        if (PF === e && padLive && !PFsheet()) showCard(...r);
      }, 240);
  };
}

/* ---------- a word about strafing ---------- */
TIPS.strafe = [
  'Keep facing them',
  () =>
    TS(
      '<circle cx="60" cy="36" r="8"/><path d="M60 26V10M55 15l5-6 5 6" stroke="#e2563a"/><path d="M44 48H20M27 41l-8 7 8 7M76 48h24M93 41l8 7-8 7" stroke="#c99a4b"/>'
    ),
  () =>
    `<p><b>LB</b> turns strafing on and off. With it on, you keep facing the same way while you move, so you can back off and still shoot.</p><p>It starts off. If you ever find yourself walking backward, press <b>LB</b> again.</p>`
];
{
  const d0 = tipDue;
  let used = 0;
  tipDue = () => {
    const k = d0();
    if (k) return k;
    if (padLive && !G.tips.strafe && (strafe || ((G.tips.base || G.tips.beast || G.tips.man) && (used += 0.25) > 14)))
      return 'strafe';
    return null;
  };
}
