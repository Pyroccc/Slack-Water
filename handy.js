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
