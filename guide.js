// Slack Water: in the lessons, whatever you should touch next is green, and the words sit under the menu instead of on top of it.
const inP = q => [...document.querySelectorAll('#panel ' + q)].filter(e => e.offsetParent !== null && !e.disabled),
  byWord = (r, q = 'button') => inP(q).find(e => r.test(e.textContent)),
  cellBy = f =>
    inP('.ci').find(e => {
      const r = REG[e.dataset.n];
      return r?.i && f(r.i, r.src);
    }),
  pickBtn = (f, a) => {
    const s = theSel();
    return s && f(s, 'inv') ? inP(a)[0] : cellBy(f);
  };
const jobBtn = r => {
  const b = inP('button').filter(e => /take|accept|claim/i.test(e.textContent));
  return (
    b.find(e => {
      let p = e.parentElement;
      for (let i = 0; i < 3 && p; i++, p = p.parentElement)
        if (r.test(p.textContent)) return p.textContent.length < 420;
      return 0;
    }) || inP('button,.job,.rec').find(e => r.test(e.textContent) && e.textContent.length < 420)
  );
};
const NEXTP = {
  'Wear better gear': () =>
    pickBtn((i, s) => i.suit && i.k === 'wax' && s === 'inv', '[data-a=equip]') || byWord(/^Pack$/),
  'Quick slots': () => pickBtn((i, s) => i.k === 'bread' && s === 'inv', '[data-a=quick]') || byWord(/^Pack$/),
  'Take things apart': () =>
    pickBtn((i, s) => i.hat && i.k === 'cap' && s === 'inv', '[data-a=strip]') || byWord(/^Pack$/),
  'Spend a level point': () =>
    tab === 'body' && !view ? inP('[data-a=perk]')[0] : inP('[data-a=tab][data-v=body]')[0],
  'Take a hunt': () => jobBtn(/Clear 2 Mudlarks/),
  'Bring supplies': () => (mine('fetch') ? inP('[data-a=turnin],[data-a=hand]')[0] : jobBtn(/Bring 6 lengths/)),
  'Get paid': () => inP('[data-a=turnin],[data-a=hand]')[0],
  Sell: () =>
    view?.t === 'trade' && view.mode !== 'sell'
      ? byWord(/^Sell$/)
      : inP('[data-a=sellj],[data-a=sell]')[0] || cellBy((i, s) => s === 'inv' && i.k === 't_comb'),
  Buy: () =>
    view?.t === 'trade' && view.mode === 'sell'
      ? byWord(/^Buy$/)
      : inP('[data-a=buy]')[0] || cellBy((i, s) => s === 'shop'),
  'See the medic': () => inP('[data-a=medic]')[0],
  'Craft something': () => inP('[data-a=craft],[data-a=craftn]')[0] || byWord(/bench|make/i),
  'Your chest': () => inP('[data-a=stow],[data-a=put]')[0] || cellBy((i, s) => s === 'inv'),
  'Search a body': () => inP('[data-a=lootall]')[0],
  'Open a stash': () => inP('[data-a=lootall]')[0],
  'Supply crate': () => inP('[data-a=lootall]')[0],
  'Stop the bleeding': () => pickBtn((i, s) => i.k === 'bandage' && s === 'inv', '[data-a=use]'),
  Ibuprofen: () => pickBtn((i, s) => i.k === 'aspirin' && s === 'inv', '[data-a=use]'),
  Drink: () => pickBtn((i, s) => i.k === 'water' && s === 'inv', '[data-a=use]'),
  'Wear it': () => pickBtn((i, s) => i.drift && s === 'inv', '[data-a=equip]'),
  'Wash out silt': () => pickBtn((i, s) => i.k === 'flush' && s === 'inv', '[data-a=use]')
};
let NXE = null,
  nxT = 0,
  NXS = 0;
const nxSee = () => {
  if (!NXS || performance.now() < NXS || !NXE?.isConnected) return;
  NXS = 0;
  const r = boxOf(NXE),
    v = boxOf($('#panel')),
    b = boxOf($('#sch')),
    end = b.height ? Math.min(b.top, v.top + v.height) : v.top + v.height;
  if (r.top < v.top + 50 || r.top + r.height > end - 4)
    NXE.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
};
function nextGlow() {
  if (!SCH || SCH.dn || SCH.hub || $('#panel').hidden) {
    if (NXE) {
      NXE.classList.remove('schg');
      NXE = null;
    }
    return;
  }
  let e = null;
  try {
    e = NEXTP[cardOf().t]?.() || null;
    if (!e && cardOf().hl) e = inP('').length ? document.querySelector('#panel ' + cardOf().hl) : null;
  } catch (e_) {
    oops(e_, 'guide');
  }
  if (e === NXE) return;
  NXE?.classList.remove('schg');
  NXE = e;
  if (!e) return;
  e.classList.add('schg');
  NXS = performance.now() + 90;
}
{
  const r0 = render;
  render = () => {
    NXE = null;
    r0();
    if (SCH) nextGlow();
  };
  const l = () => {
    setTimeout(l, SCH ? 110 : 600);
    nextGlow();
    nxSee();
    if (SCH && document.body.classList.contains('paused')) {
      const h = $('#sch').hidden ? 0 : $('#sch').offsetHeight;
      if (h !== nxT) {
        nxT = h;
        document.body.style.setProperty('--sts', h + 'px');
      }
    } else if (nxT) {
      nxT = 0;
      document.body.style.removeProperty('--sts');
    }
  };
  l();
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>button.schg,.schg.ci{outline:3px solid #6fe08f!important;outline-offset:1px;box-shadow:0 0 0 1px #0b1a10,0 0 18px #6fe08faa!important;z-index:6;animation:schg 1s infinite alternate ease-in-out}#panel button.schg.schg:not(.ci){border-image:none!important;background:linear-gradient(#3f9a5e,#246b3e)!important;color:#f0fff4!important;border-color:#8ff0ab!important;text-shadow:0 1px 1px #0008}.schg.ci{background-color:#2a7a45cc!important}@keyframes schg{to{outline-color:#6fe08f66;box-shadow:0 0 0 1px #0b1a10,0 0 5px #6fe08f55}}
.schon.paused #sch{max-height:34vh;overflow:auto}.schon.paused.paused #sch,.schon.paused #sch.min{position:fixed}.schon.paused #panel{bottom:var(--sts)!important}</style>`
);
