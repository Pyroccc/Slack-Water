// Slack Water: menus that use the monitor they are on. The pack is laid out three ways, whichever comes out biggest is kept, and it is scaled to fill what is left.
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
.desk.w900:not(.wide) .eq .doll{grid-column:1/-1;grid-row:5;padding:8px 0 4px;border:1px solid #4a3f39;border-radius:3px;background:#0c0a0a99}
.desk.w900:not(.wide) .eq .doll .fig{height:176px;width:auto;max-width:100%}
.desk.w900:not(.wide) .eq .mini{grid-column:1/-1}
.desk #pb.roomy{padding-left:20px;padding-right:20px}
.desk #pb.roomy>.fitz{margin:0 auto;align-content:start}
.bodyc{display:grid;align-content:start;justify-items:center;border:1px solid #4a3f39;border-radius:3px;background:#0c0a0a99;padding:14px 12px 12px;min-width:0}
.bodyc .doll{display:grid;justify-items:center;width:100%;grid-column:auto;grid-row:auto}
.bodyc .doll .fig,.desk.w900:not(.wide) .bodyc .doll .fig{width:100%;height:auto;max-height:none}
.bodyc .doll small{font-size:22px;margin-top:4px}
.w900 .inv.r4{width:1560px;grid-template-columns:290px 460px auto minmax(0,1fr);gap:20px}
.w900 .inv.r5{width:1790px;grid-template-columns:290px 460px auto minmax(0,1fr);gap:20px}
.w900 .inv.r4 .eq .mini,.w900 .inv.r5 .eq .mini{grid-column:1/-1}
.w900 .inv.r5 .pk{width:auto;display:grid;grid-template-columns:232px calc(var(--c)*8 + 2px);column-gap:16px;align-content:start;align-items:start}
.w900 .inv.r5 .pk>*{grid-column:1}
.desk .inv.r5 .pk>.ground{width:auto!important;min-width:0;max-width:232px;box-sizing:border-box}
.w900 .inv.r5 .pk>.grid{grid-column:2;grid-row:1/span 9}
.w900 .inv.r5 .pk .ph{flex-wrap:wrap;row-gap:10px}
.w900 .inv.r5 .pk .kg{flex:1 1 100%;order:3}
.w900 .inv.r5 .ichips{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:12px 0}
.w900 .inv.r5 .ichips button{width:100%}
</style>`
);
const ROOMQ = { k: '', z: 1, c: '' }; // what was decided for this window and this many rows
function fillRoom() {
  const b = $('#pb'),
    el = !$('#panel').hidden && view?.t !== 'loot' && b.querySelector(':scope>.inv,:scope>.duo,:scope>.shop'),
    big = document.documentElement.classList.contains('desk') && LW >= 1000 && LH >= 560;
  b.classList.toggle('roomy', !!(el && big));
  if (!el || !big) return;
  el.classList.add('fitz');
  const pack = el.classList.contains('inv'),
    doll = pack && el.querySelector('.eq>.doll');
  const lay_ = c => {
    el.classList.remove('r4', 'r5');
    if (c) el.classList.add(c);
    if (!doll) return;
    let box = el.querySelector('.bodyc');
    if (c && !box) {
      box = document.createElement('section');
      box.className = 'bodyc';
      el.prepend(box);
      box.append(doll);
    } else if (!c && box) {
      el.querySelector('.eq').insertBefore(doll, el.querySelector('.eq .mini'));
      box.remove();
    }
  };
  const key = [
    LW | 0,
    LH | 0,
    parseFloat(getComputedStyle(b).paddingBottom) | 0, // key hints make room for themselves after the first look
    pack ? 'p' + (filt === 'all' ? S.rows + S.crowd : -1) : el.className + (view?.t || tab)
  ].join();
  if (ROOMQ.k !== key) {
    const cs = getComputedStyle(b),
      W_ = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      H_ = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
    let best = 0;
    for (const c of pack ? ['', 'r4', 'r5'] : ['']) {
      lay_(c);
      el.style.zoom = 1;
      const w = { '': 1220, r4: 1560, r5: 1790 }[c];
      el.style.width = c ? '' : Math.min(w, W_) + 'px';
      const z = clamp(Math.min(W_ / w, Math.max(1, H_ / el.offsetHeight)), Math.min(1, W_ / w), 2.4),
        s = z * (1 + (0.15 * w * z) / W_); // bigger is better, and so is filling the width
      if (z >= 1 || !c)
        if (s > best) {
          best = s;
          ROOMQ.z = z;
          ROOMQ.c = c;
        }
    }
    ROOMQ.k = key;
  }
  lay_(ROOMQ.c);
  el.style.width = ROOMQ.c ? '' : '1220px';
  if (!ROOMQ.c && 1220 * ROOMQ.z > b.clientWidth) el.style.width = '100%';
  el.style.zoom = ROOMQ.z;
}
{
  const r0 = render;
  render = (...a) => {
    r0(...a);
    fillRoom();
  };
  let t = 0;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      ROOMQ.k = '';
      if (G && !$('#panel').hidden) fillRoom();
    }, 60);
  });
}
