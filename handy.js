// Slack Water: the small things your hands do in a menu, and the moment you get better at all this.
let MQUIT = 0;
const quitCost = t => (t.t === 'fetch' ? 2 : 4);
ACT.mquit = v => {
  MQUIT = +v;
  foley('cloth', 0.4);
};
ACT.mkeep = () => {
  MQUIT = 0;
};
ACT.mquit2 = v => {
  MQUIT = 0;
  const at = jobAt(+v);
  ACT.quit(v);
  JOBSEL = null;
  foley('tear', 1);
  setTimeout(() => stampAt(at, 'Abandoned', 1), 30);
};
{
  const c0 = ACT.mclose;
  ACT.mclose = (...a) => {
    MQUIT = 0;
    return c0?.(...a);
  };
}
const jobAt = id => {
  const c = $('#mapc'),
    q = c?._jobs?.find(q => q.id === id);
  return q ? [q.x, q.y] : null;
};
function stampAt(at, word, bad) {
  // a stamp comes down on the job
  const c = $('#mapc');
  if (!at || !c || $('#panel').hidden) return;
  const p = c.parentElement;
  if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
  const d = document.createElement('div');
  d.className = 'jst' + (bad ? ' bad' : '');
  d.style.left = at[0] + c.offsetLeft + 'px';
  d.style.top = at[1] + c.offsetTop + 'px';
  d.innerHTML = `<i></i><i></i><b>${word}</b>`;
  p.append(d);
  setTimeout(() => d.remove(), 1500);
}
{
  const t0 = ACT.mtake;
  ACT.mtake = v => {
    const n = G.tasks.length,
      at = jobAt(+v);
    t0(v);
    if (G.tasks.length > n) {
      buzz(24);
      if (AC?.state === 'running' && G.vol) {
        const t = AC.currentTime;
        layerN(t + 0.1, 260, 0.09, 0.9, 'lowpass');
        layerT(t + 0.1, 92, 0.16, 0.7, 'triangle', 48);
        layerT(t + 0.2, 660, 0.4, 0.05, 'sine');
      }
      setTimeout(() => stampAt(jobAt(+v) || at, 'Claimed'), 30);
    }
  };
}
// messages in a menu lie on top of it: the page underneath stays where your hand is
let msgT = 0;
{
  const r0 = render;
  render = (...a) => {
    const pb = $('#pb'),
      st = pb?.scrollTop || 0,
      was = view ? view.t + (view.mode || '') : tab,
      same = render._w === was;
    r0(...a);
    render._w = was;
    if (same && pb && Math.abs(pb.scrollTop - st) > 1) pb.scrollTop = st;
    const m = pb?.querySelector('.msg');
    if (m) {
      clearTimeout(msgT);
      msgT = setTimeout(() => m.classList.add('go'), Math.max(2200, m.textContent.length * 62));
    }
  };
}
// a second click uses it, wears it or loads it: bandages, bread, coats, guns
{
  let last = null,
    at = 0;
  $('#pb').addEventListener(
    'click',
    e => {
      const c = e.target.closest('.ci');
      if (!c || view || lastPt === 'touch' || padLive) return;
      const r = REG[c.dataset.n];
      if (!r?.i || r.src !== 'inv') {
        last = null;
        return;
      }
      const key = r.i.id || r.i.k,
        now = performance.now();
      if (last !== key || now - at > 480) {
        last = key;
        at = now;
        return;
      }
      last = null;
      const i = r.i;
      if (!(i.gun || i.suit || i.hat || i.pack || canWear(i) || USET[i.k])) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      audioOn();
      if (i.gun) ACT.equip(i.id, G.guns[0] && !G.guns[1] ? 1 : G.cur);
      else if (i.suit || i.hat || i.pack) ACT.equip(i.id, 0);
      else if (canWear(i)) wearNow(i);
      else return ACT.use(i.k);
      if (!$('#panel').hidden) render();
    },
    true
  );
}
/* ---------- a level ---------- */
{
  const b = $('#lvup');
  b.innerHTML =
    '<u></u><svg viewBox="0 0 40 40" aria-hidden="true"><path class="p" d="M20 2L36 11V29L20 38L4 29V11Z"/><path class="c" d="M9 21L20 11L31 21V26L20 16L9 26Z"/><path class="c c2" d="M9 28L20 18L31 28V33L20 23L9 33Z"/></svg><span>Level up</span><em></em>';
  b._t = b.innerHTML;
}
let lvPt = -1;
{
  updateHud.after(() => {
    if (G.pts !== lvPt) {
      lvPt = G.pts;
      const e = $('#lvup em');
      if (e) e.textContent = G.pts > 1 ? '×' + G.pts : '';
    }
  });
}
document.body.insertAdjacentHTML('beforeend', '<div id="lvm" hidden aria-live="polite"></div>');
const levelMoment = hookable(function levelMoment(n) {
  const m = $('#lvm');
  m.innerHTML = `<div class="lm"><svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="lmg"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".75"/><stop offset=".5" stop-color="#d9772a" stop-opacity=".25"/><stop offset="1" stop-color="#d9772a" stop-opacity="0"/></radialGradient><linearGradient id="lmp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d6d58"/><stop offset=".4" stop-color="#3a322b"/><stop offset="1" stop-color="#15110f"/></linearGradient></defs><circle class="gl_" r="96" fill="url(#lmg)"/><g class="tk">${Array.from({ length: 36 }, (_, i) => `<path d="M0 -${i % 3 ? 78 : 74}V-84" transform="rotate(${i * 10})"/>`).join('')}</g><circle class="r1" r="70" pathLength="1"/><path class="pl" d="M0 -58L50 -29V29L0 58L-50 29V-29Z" fill="url(#lmp)"/><path class="in" d="M0 -50L43 -25V25L0 50L-43 25V-25Z"/><path class="ch" d="M-26 -30L0 -48L26 -30"/></svg><b>${n}</b>${calm ? '' : Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 25.7}deg;--d:${70 + ((i * 37) % 60)}px;--w:${((i * 53) % 30) / 100}s"></i>`).join('')}</div><p>Level ${n}</p><small>One point to spend</small>`;
  m.hidden = false;
  m.classList.remove('on');
  void m.offsetWidth;
  m.classList.add('on');
  clearTimeout(levelMoment.t);
  levelMoment.t = setTimeout(() => {
    m.hidden = true;
    m.innerHTML = '';
  }, 3300);
  if (AC?.state === 'running' && G.vol) {
    const t = AC.currentTime;
    layerT(t, 74, 0.7, 0.8, 'triangle', 36);
    layerN(t, 240, 0.3, 0.6, 'lowpass');
  }
  buzz(60);
  for (let i = 0; i < (LV ? 26 : 12); i++) {
    const a = i * 0.5,
      v = R(40, 130);
    fx.push({
      t: 'em',
      x: G.x,
      y: G.y,
      z: R(2, 10),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      vz: R(60, 190),
      l: R(0.5, 1.2)
    });
  }
});
{
  const x0 = addXp;
  addXp = n => {
    const l = G.lvl;
    x0(n);
    if (G.lvl > l && running && !G.dead) levelMoment(G.lvl);
  };
}
/* ---------- spending the point: a steel tag for every skill, and a notch punched in it for every point ---------- */
const SKICON = {
  scav: 'M12.500 17.500L26 10.500l4 2-13.500 7zM12.500 24L23 28.500V38l-10.500-5zM35.500 24L25 28.500V38l10.500-5zM13.500 22L24 17.500 34.500 22 24 26.500z',
  bart: 'M22.800 11h2.400v2.300H36v2.200h-1.600l4 10.500q0 4.500-5 4.500t-5-4.500l4-10.500h-7.200V34H30v2.500H18V34h4.800V15.500h-7.200l4 10.500q0 4.500-5 4.500t-5-4.500l4-10.500H12v-2.200h10.800zM14.600 18.500L11.800 26h5.600zM33.400 18.500L30.600 26h5.600z',
  vit: 'M19.500 20.500Q16 17.500 17.500 13.500Q18.500 10.500 24 10.500T30.500 13.500Q32 17.500 28.500 20.500Q34 23.500 34 29.500Q34 34.500 31 37.500H17Q14 34.500 14 29.500Q14 23.500 19.500 20.500zM22 19.500H26Q28.500 16.500 27.500 14.500Q27 13.200 24 13.200T20.500 14.500Q19.500 16.500 22 19.500z',
  hunt: 'M24 23.500q4.500 0 7 5.500 2.500 6.500-2.500 7.500-2.500 0-4.500-1t-4.500 1q-5-1-2.500-7.500 2.500-5.500 7-5.500zM19.800 11.500q2.800 0 3 4.500t-2.500 4.500-3.300-4.300 2.800-4.700zM28.200 11.500q-2.800 0-3 4.500t2.500 4.500 3.300-4.300-2.800-4.700zM13 18.500q2.500-.8 4 2.800t-.8 4.700-4.400-2.700 1.200-4.800zM35 18.500q-2.500-.8-4 2.800t.8 4.700 4.400-2.700-1.200-4.800z',
  per: 'M9.500 24Q24 8.500 38.500 24Q24 39.500 9.500 24zM24 16.800a7.200 7.200 0 100 14.400 7.200 7.200 0 000-14.400zM24 19.300a4.700 4.700 0 014.700 4.700 4.700 4.700 0 01-9.400 0q0-1.200.5-2.200 1.200 1.500 2.700.5t.3-2.700q.6-.3 1.200-.3z'
};
// the last one punched, so that drawing the page again carries its blow on from where it was
const SKTIME = 1500;
let skillHit = null;
document.body.insertAdjacentHTML(
  'beforeend',
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="skp" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#8b8176"/><stop offset=".35" stop-color="#4d4640"/><stop offset=".6" stop-color="#37312d"/><stop offset="1" stop-color="#1c1816"/></linearGradient><linearGradient id="skb" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e3bd7c"/><stop offset=".55" stop-color="#a97b3e"/><stop offset="1" stop-color="#6b4822"/></linearGradient></defs></svg>'
);
function skillPlate(k) {
  const n = perk(k),
    full = n >= PMAX,
    ago = skillHit?.k === k ? performance.now() - skillHit.at : SKTIME,
    hit = ago < SKTIME,
    chips = Array.from(
      { length: 9 },
      (_, i) =>
        `<u style="--x:${(i - 4) * 9 + ((i * 7) % 5)}px;--y:${-8 - ((i * 11) % 17)}px;--r:${i * 77 - 300}deg"></u>`
    ).join('');
  return `<div class="skl${hit ? ' hit' : ''}${n ? ' has' : ''}${full ? ' full' : ''}" style="--e:-${Math.round(ago)}ms"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="tg" d="M24 2L43 13V35L24 46L5 35V13Z"/><path class="rim" d="M24 5L40.400 14.500V33.500L24 43L7.600 33.500V14.500Z"/><path class="lo" d="${SKICON[k]}"/><path class="ic" d="${SKICON[k]}"/></svg><div><b>${PERKS[k][0]}</b><small>${PERKS[k][1]}</small></div><p class="nch" role="img" aria-label="${n} of ${PMAX}">${Array.from({ length: PMAX }, (_, i) => `<i class="${i < n ? 'pn' : ''}${hit && i === n - 1 ? ' new' : ''}">${hit && i === n - 1 && !calm ? chips : ''}</i>`).join('')}<em>${n}/${PMAX}</em></p>${btn('perk', full ? 'Full' : 'Improve', k, '', !G.pts || full, G.pts && !full ? 'go' : '')}</div>`;
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.skl{position:relative;display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:0 13px;align-items:center;max-width:760px;box-sizing:border-box;margin-top:7px;padding:9px 13px 9px 10px;border-radius:3px;background:linear-gradient(180deg,#ffffff0d,#0000 30%,#0000004d),repeating-linear-gradient(91deg,#ffffff05 0 1px,#0000 1px 4px),#211d1b;box-shadow:inset 0 1px 0 #ffffff1f,inset 0 -1px 0 #000,inset 0 0 0 1px #00000080,0 2px 5px #0009}
.skl>svg{grid-row:1/3;width:58px;height:58px;overflow:visible;filter:drop-shadow(0 2px 2px #000a)}.skl .tg{fill:url(#skp);stroke:#0d0b0a;stroke-width:1.5;stroke-linejoin:round}.skl .rim{fill:none;stroke:#00000073;stroke-width:1.2}.skl .lo{fill:#ffffff38;fill-rule:evenodd;transform:translateY(1px)}.skl .ic{fill:#161210;fill-rule:evenodd}.skl.has .ic{fill:url(#skb);stroke:#1a120b;stroke-width:.7}
.skl>div>b{display:block;font:700 18px/1.15 Rokkitt,serif;letter-spacing:.02em}.skl>div>small{display:block;line-height:1.3}.skl>button{grid-column:3;grid-row:1/3;min-width:92px}.skl>button:not(.go){background:none;border:0 solid #0000;border-radius:0;border-image:var(--p-st) 32 fill/16px/0 repeat}.skl.full>button{border-image:none;opacity:1;color:#c79a58;font:700 18px/1 Rokkitt,serif;text-shadow:0 -1px 0 #000}
.nch{grid-column:2;display:flex;align-items:center;gap:5px;margin:7px 0 1px}.nch i{position:relative;flex:0 1 16px;height:13px;border-radius:2px;background:#0b0908;box-shadow:inset 0 2px 2px #000,0 1px 0 #ffffff24}.nch i.pn{background:linear-gradient(180deg,#5e3f1d,#a87a3d 30%,#d9b06c 62%,#8a602c);box-shadow:inset 0 1px 1px #000c,0 1px 0 #ffffff24}.nch em{margin-left:5px;font:700 14px/1 Barlow,sans-serif;color:#cdbf9f;white-space:nowrap}
.nch u{position:absolute;left:50%;top:50%;width:4px;height:2px;background:#ffb25e;opacity:0;pointer-events:none}
#pb p.ok:has(+.skl){font:700 18px/1.2 Rokkitt,serif;color:#e3bd7c;margin:10px 0 2px}
.skl.hit{z-index:2;animation:skj .3s var(--e) both}.skl.hit>svg{animation:skd .34s var(--e) both}.nch .new{animation:skn 1.45s var(--e) both}.nch .new::after{content:'';position:absolute;left:50%;bottom:0;width:16px;height:54px;margin-left:-8px;border-radius:3px 3px 1px 1px;background:linear-gradient(90deg,#2b2725,#a39a90 32%,#5f5751 55%,#1d1a18);box-shadow:0 2px 5px #000b;opacity:0;animation:skh .36s var(--e) both;pointer-events:none}.nch .new u{animation:skc .62s calc(var(--e) + 55ms) cubic-bezier(.2,.6,.5,1) both}
@keyframes skj{0%,16%{transform:none}24%{transform:translateY(4px) rotate(.25deg)}52%{transform:translateY(-1px)}100%{transform:none}}@keyframes skd{0%,16%{transform:none}28%{transform:translateY(2px) scale(.96)}100%{transform:none}}
@keyframes skh{0%{opacity:0;transform:translateY(-34px)}8%{opacity:1}16%,42%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-26px)}}
@keyframes skn{0%,3.500%{background:#0b0908;box-shadow:inset 0 2px 2px #000}4%{background:#fff0cf;box-shadow:0 0 0 1px #ffcf8a,0 0 16px 4px #ff9a3c}30%{background:#f08a3a;box-shadow:0 0 9px 1px #e0702a99}65%{background:#a8522a;box-shadow:0 0 3px #e0702a44}100%{background:#b58847}}
@keyframes skc{0%{opacity:1;transform:none}45%{opacity:1;background:#ff8a3a}100%{opacity:0;background:#5a4a3c;transform:translate(var(--x),calc(var(--y) + 46px)) rotate(var(--r))}}
@media(max-width:520px){.upr .skl{grid-template-columns:50px minmax(0,1fr) auto;gap:0 10px;padding:8px 9px}.upr .skl>svg{width:50px;height:50px}.upr .nch{gap:3px;grid-column:2/4}.upr .skl>button{grid-row:1;min-width:84px}.upr .nch i{flex-basis:18px}}
@media(prefers-reduced-motion:reduce){.nch .new::after,.nch u{display:none}}</style>`
);
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#pb{user-select:none;-webkit-user-select:none}#pb input,#pb textarea{user-select:text;-webkit-user-select:text}#pb{position:relative}
#pb>.msg,#pb .msg.mmsg{position:sticky;top:6px;z-index:12;height:0;padding:0!important;margin:0!important;background:none!important;overflow:visible;transition:opacity .35s;pointer-events:none}#pb>.msg{font-size:0}#pb>.msg::after{content:attr(data-m);display:none}
.msg.go{opacity:0}
#amm .kx{display:inline-grid!important;place-items:center;width:auto!important;min-width:19px;height:19px!important;padding:0 5px!important;margin:3px 0 0!important;border:0!important;border-radius:4px!important;background:#efe6d6!important;color:#17100e!important;font:800 12px/1 Barlow,sans-serif!important;box-shadow:inset 0 -2px 0 #0005!important;text-shadow:none}
.jst{position:absolute;z-index:6;width:0;height:0;pointer-events:none}.jst i{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;border:3px solid #f0c465;opacity:0;animation:jsr .8s .1s cubic-bezier(.15,.7,.3,1)}.jst i+i{animation-delay:.24s}.jst b{position:absolute;left:0;top:-44px;padding:4px 11px 3px;border:2.5px solid #f0c465;border-radius:4px;background:#1a1310ee;color:#f0c465;font:800 17px/1 Rokkitt,serif;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;animation:jsb 1.45s cubic-bezier(.2,.8,.3,1) both}.jst.bad i{border-color:#c4553c}.jst.bad b{color:#e8806a;border-color:#c4553c}@keyframes jsr{0%{opacity:.95;transform:scale(.5)}100%{opacity:0;transform:scale(3.4)}}@keyframes jsb{0%{opacity:0;transform:translateX(-50%) rotate(-7deg) scale(2.3)}14%{opacity:1;transform:translateX(-50%) rotate(-7deg) scale(.94)}20%{transform:translateX(-50%) rotate(-7deg) scale(1.03)}26%,78%{opacity:1;transform:translateX(-50%) rotate(-7deg) scale(1)}100%{opacity:0;transform:translateX(-50%) translateY(-8px) rotate(-7deg)}}
#lvup:not(.sticks){position:relative;display:inline-flex;align-items:center;gap:7px;padding:2px 13px 2px 34px!important;min-height:30px;border:0!important;border-radius:0;background:linear-gradient(90deg,#2b2019f2,#16100ef2 78%,#16100e00)!important;color:#ffe2a4;font:800 15px/1 Rokkitt,serif;letter-spacing:.05em;text-transform:uppercase;overflow:visible;text-shadow:0 1px 2px #000,0 0 9px #e08a3a88;box-shadow:none!important;clip-path:none}#lvup[hidden]{display:none!important}#lvup:not(.sticks)::after{content:'';position:absolute;left:16px;right:0;top:0;bottom:0;background:linear-gradient(105deg,transparent 40%,#fff1c955 50%,transparent 60%) 160% 0/260% 100% no-repeat;border-top:1px solid #c8924a88;border-bottom:1px solid #c8924a55;animation:lvs 3.2s infinite;pointer-events:none}#lvup:not(.sticks) svg{position:absolute;left:-7px;top:50%;width:38px;height:38px;margin-top:-19px;z-index:2;overflow:visible;fill:none;filter:drop-shadow(0 1px 2px #000)}#lvup .p{fill:#241a14;stroke:#e0a552;stroke-width:2.2;stroke-linejoin:round}#lvup .c{fill:#ffd98a;animation:lvc 1.5s infinite}#lvup .c2{animation-delay:-.75s;fill:#e08a3a}#lvup u{position:absolute;left:-19px;top:50%;width:62px;height:62px;margin-top:-31px;background:radial-gradient(circle,#ffb65a99,#e0702a33 45%,transparent 68%);animation:lvg 1.5s infinite;pointer-events:none}#lvup em{font-style:normal;color:#fff}@keyframes lvs{0%,55%{background-position:160% 0}100%{background-position:-80% 0}}@keyframes lvc{0%,100%{opacity:.35;transform:translateY(2px)}45%{opacity:1;transform:translateY(-1px)}}@keyframes lvg{50%{opacity:.4;transform:scale(.86)}}#lv.up{animation:none;color:#ffd98a;text-shadow:0 0 8px #e08a3a}
#lvm,#lvm.on{background:none!important;border:0;box-shadow:none}#lvm{position:fixed;left:50%;top:calc(var(--vh,1vh)*9);z-index:7;transform:translateX(-50%);text-align:center;pointer-events:none;color:#f3e6cc}#lvm[hidden]{display:none}#lvm .lm{position:relative;width:168px;height:168px;margin:auto}#lvm svg{position:absolute;inset:0;overflow:visible}#lvm .tk{stroke:#e0a552;stroke-width:2;fill:none}#lvm .r1{fill:none;stroke:#ffd98a;stroke-width:2.6;stroke-dasharray:1;transform:rotate(-90deg)}#lvm .pl{stroke:#c8924a;stroke-width:3;stroke-linejoin:round}#lvm .in{fill:none;stroke:#00000088;stroke-width:2}#lvm .ch{fill:none;stroke:#ffd98a;stroke-width:5;stroke-linecap:square}#lvm b{position:absolute;inset:0;display:grid;place-items:center;font:800 54px/1 Rokkitt,serif;padding-top:12px;color:#fff0cc;text-shadow:0 2px 0 #1a100a,0 0 18px #e0803a}#lvm p{margin:-4px 0 0;font:800 25px/1 Rokkitt,serif;letter-spacing:.16em;text-transform:uppercase;text-shadow:0 2px 8px #000}#lvm small{font:600 14px Barlow,sans-serif;color:#d8c39a;text-shadow:0 1px 4px #000}#lvm i{position:absolute;left:50%;top:50%;width:3px;height:3px;border-radius:50%;background:#ffc46a;box-shadow:0 0 6px #ff8a2a;opacity:0}
#lvm.on{animation:lma 3.2s both}#lvm.on .pl,#lvm.on .in,#lvm.on .ch,#lvm.on b{animation:lmp .5s cubic-bezier(.2,.9,.25,1) both;transform-origin:center}#lvm.on .gl_{animation:lmg 3s both}#lvm.on .r1{animation:lmr .9s .12s cubic-bezier(.3,.7,.2,1) both}#lvm.on .tk{animation:lmt 3.2s cubic-bezier(.1,.6,.2,1) both}#lvm.on i{animation:lme 1.3s calc(.1s + var(--w)) cubic-bezier(.1,.7,.3,1) both}#lvm.on p{animation:lmw .7s .18s both}#lvm.on small{animation:lmw .7s .34s both}
@keyframes lma{0%,82%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-14px)}}@keyframes lmp{0%{opacity:0;transform:scale(2.4)}55%{opacity:1;transform:scale(.93)}100%{transform:none}}@keyframes lmg{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:scale(1.25)}100%{opacity:.35;transform:none}}@keyframes lmr{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}@keyframes lmt{0%{opacity:0;transform:rotate(-70deg) scale(1.2)}15%{opacity:1}100%{opacity:.8;transform:rotate(12deg)}}@keyframes lme{0%{opacity:1;transform:rotate(var(--a)) translateY(-30px)}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--d)*-1.4)) scale(.4)}}@keyframes lmw{0%{opacity:0;letter-spacing:.5em}100%{opacity:1}}
@media(prefers-reduced-motion:reduce){#lvm *,#lvm,#lvup *,#lvup::after{animation:none!important}}</style>`
);
// the floating message itself
{
  const r1 = render;
  render = (...a) => {
    r1(...a);
    const m = document.querySelector('#pb .msg');
    if (m && !m.firstElementChild?.classList.contains('mgi')) {
      const s = document.createElement('span');
      s.className = 'mgi';
      s.innerHTML = m.innerHTML;
      m.innerHTML = '';
      m.append(s);
    }
  };
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>#pb .mgi{position:absolute;left:0;top:0;max-width:min(720px,100%);width:max-content;padding:10px 15px;border-radius:5px;background:var(--ink);color:#17100e;font:600 16px/1.35 Barlow,sans-serif;box-shadow:0 6px 24px #000c,0 0 0 1px #0006;animation:mgi .2s ease-out}@keyframes mgi{0%{opacity:0;transform:translateY(-6px)}}</style>'
  );
}
