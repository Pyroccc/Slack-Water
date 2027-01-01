// Slack Water: what you have on, beside what you are taking. What is put on or taken off is carried across by belt.js.
const wornRow = () =>
  `<div class="wrn">${slot('g0', 'Gun 1', G.guns[0], 'wg' + (G.cur === 0 ? ' cur' : ''))}${slot('g1', 'Gun 2', G.guns[1], 'wg' + (G.cur === 1 ? ' cur' : ''))}${slot('head', 'Head', G.head, 'wh')}${slot('suit', 'Suit', G.suit, 'wh')}</div>`;
{
  const v0 = VIEW.loot;
  VIEW.loot = () => {
    const h = v0(),
      i = h.indexOf('<div class="grid" data-g="inv"'),
      j = h.lastIndexOf('<div class="gs', i),
      k = j > 0 && i - j < 80 ? j : i;
    return i < 0 ? h : h.slice(0, k) + wornRow() + h.slice(k);
  };
  const t0 = tapCell;
  tapCell = r => {
    if (view?.t === 'loot' && r?.src === 'eq') {
      if (r.i.gun) {
        const n = G.guns.indexOf(r.i);
        if (n >= 0 && n !== G.cur) {
          G.cur = n;
          reload = 0;
          foley('gun', 0.5);
          stats();
          render();
        }
      }
      return;
    }
    t0(r);
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.wrn{display:grid;grid-template-columns:2.1fr 2.1fr 1fr 1fr;gap:5px;margin:0 0 7px;width:100%}.wrn .slot{height:46px;min-width:0}.wrn .slot>small{z-index:1;font-size:10.5px;left:4px;top:2px}.wrn .slot .ci{width:100%!important;height:100%!important;left:0!important;top:0!important}.wrn .cur{border-color:#c99a4b;box-shadow:inset 0 0 0 1px #c99a4b66}
.n900 .lt_:not(.two) .wrn .slot{height:58px}.desk .wrn .slot{height:min(96px,calc(var(--vh)*12))}.desk .wrn .slot>small{font-size:13px}.desk .wrn{gap:8px;margin-bottom:12px}.desk #panel.loot .ph button{zoom:1.18}</style>`
);
