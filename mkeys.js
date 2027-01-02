// Slack Water: menu shortcuts for a keyboard. Whatever key a button answers to is printed on it, and the bar along the bottom lists what works on the thing under the mouse.
const MKEY = {
  kitfix: ['KeyF', 'KeyH', 'KeyL'],
  fix: ['KeyF', 'KeyH', 'KeyL'],
  rebar: ['KeyF', 'KeyH', 'KeyL'],
  lootammo: 'KeyR',
  lootstrip: 'KeyZ',
  lstrip: 'KeyC',
  lequip: ['KeyB'],
  sort: 'KeyS',
  qt: 'KeyC',
  qs: 'KeyC',
  rep: 'KeyV',
  use: 'KeyF',
  equip: ['KeyF', 'KeyH'],
  off: 'KeyF',
  drop: 'KeyG',
  strip: ['KeyX', 'KeyF', 'KeyH'],
  mark: ['KeyT', 'KeyY'],
  tinin: ['KeyF', 'KeyL'],
  torch: 'KeyF',
  tinout: 'KeyL',
  whet: ['KeyF', 'KeyH'],
  buy: 'KeyF',
  sell: ['KeyF', 'KeyX'],
  sellj: 'KeyG',
  sellm: 'KeyB',
  sellno: 'KeyN',
  unsell: 'KeyU',
  stowkeep: 'KeyR',
  stowall: 'KeyT',
  unlockall: 'KeyG',
  stash: 'KeyF',
  craft: 'KeyF',
  craftn: ['KeyX', 'KeyG'],
  medic: 'KeyF',
  techfix: 'KeyF',
  gate: 'KeyF',
  hand: 'KeyF',
  turnin: 'KeyF',
  mtake: 'KeyF',
  mtrack: 'KeyF',
  unway: 'KeyC',
  backtech: 'KeyB',
  charge: 'KeyC'
};
const kbOn = () => document.documentElement.classList.contains('kbm');
function keyUp() {
  // print the keys, first come first served, so no key means two things on one page
  const P = $('#pb');
  if (!P || !kbOn()) return;
  const used = {};
  for (const b of P.querySelectorAll('button[data-a]')) {
    b.removeAttribute('data-key');
    const a = b.dataset.a;
    if (b.disabled || !b.offsetWidth) continue;
    let L = a === 'quick' && /^\d$/.test(b.textContent.trim()) ? 'Digit' + b.textContent.trim() : MKEY[a];
    if (!L) continue;
    const c = [].concat(L).find(c => !used[c]);
    if (!c) continue;
    used[c] = 1;
    b.dataset.key = codeName(c);
    b._c = c;
  }
}
const KBARS = {
  loot: ['Over an item', ['Click', 'Take'], ['F', 'Equip'], ['X', 'Take apart'], '', ['E', 'Take all'], ['Q', 'Leave']],
  pack: [
    'Over an item',
    ['F', 'Use or wear'],
    ['X', 'Take apart'],
    ['G', 'Drop'],
    ['1 to 5', 'Quick slot'],
    ['T Y', 'Junk or keep'],
    '',
    ['S', 'Sort'],
    ['Q E', 'Pages'],
    ['Esc', 'Close']
  ],
  buy: ['Over an item', ['Click', 'Details'], ['F', 'Buy'], '', ['S', 'Sort'], ['Q E', 'Pages'], ['Esc', 'Close']],
  sell: [
    'Over an item',
    ['F', 'Sell one'],
    ['X', 'Sell the stack'],
    '',
    ['S', 'Sort'],
    ['Q E', 'Pages'],
    ['Esc', 'Close']
  ],
  chest: [
    'Over an item',
    ['F', 'Move across'],
    '',
    ['R', 'Deposit, keep supplies'],
    ['T', 'Deposit all'],
    ['S', 'Sort'],
    ['Esc', 'Close']
  ],
  make: [
    ['F', 'Make'],
    ['Q E', 'Pages'],
    ['Esc', 'Close']
  ],
  tabs: [
    ['Q E', 'Pages'],
    ['Arrows and Enter', 'Choose'],
    ['Esc', 'Close']
  ],
  base: [
    ['Arrows and Enter', 'Choose'],
    ['Esc', 'Close']
  ]
};
const KBAR = document.createElement('div');
KBAR.id = 'keybar';
KBAR.setAttribute('aria-hidden', 'true');
$('#panel').append(KBAR);
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#keybar{display:none}.kbm #panel:not(.fmap) #keybar.on{display:flex;position:absolute;left:0;right:0;z-index:5;justify-content:center;flex-wrap:wrap;gap:3px 13px;padding:5px 12px;background:linear-gradient(#0b090900,#0b0909e6 30%);font:600 12.5px/1.35 Barlow,sans-serif;color:#b9ad9d;pointer-events:none}#keybar i,.kbm #pb [data-key]::before{font:700 11px/1 Barlow,sans-serif;font-style:normal;display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 4px;margin-right:5px;border-radius:3px;background:linear-gradient(#4b433d,#2c2623);color:#f1e7d6;box-shadow:0 1px 0 #0b0807,inset 0 1px 0 #7d7166;text-shadow:none;box-sizing:border-box;vertical-align:1px}#keybar em{font-style:normal;color:#82786b}#keybar u{text-decoration:none;width:1px;background:#4a413a}.kbm #pb [data-key]::before{content:attr(data-key)}.kbm #thumbs [data-key]::before{position:absolute;left:0;top:0;margin:0}.kbm #panel:not(.fmap) #pb{padding-bottom:46px!important}.kbm #pb [data-a=quick][data-key]::before{display:none}</style>'
);
function keyBar() {
  const P = $('#panel'),
    v = view?.t,
    k =
      v === 'loot'
        ? 'loot'
        : v === 'chest'
          ? 'chest'
          : ['trade', 'medic', 'smith'].includes(v)
            ? view.mode === 'sell'
              ? 'sell'
              : view.mode === 'buy' || (!view.mode && v !== 'trade')
                ? 'buy'
                : 'tabs'
            : v
              ? 'base'
              : tab === 'pack'
                ? 'pack'
                : tab === 'make'
                  ? 'make'
                  : 'tabs';
  KBAR.classList.toggle('on', kbOn());
  if (!kbOn()) return;
  if (KBAR._k !== k) {
    KBAR._k = k;
    KBAR.innerHTML = KBARS[k]
      .map(q => (q === '' ? '<u></u>' : typeof q === 'string' ? `<em>${q}</em>` : `<span><i>${q[0]}</i>${q[1]}</span>`))
      .join('');
  }
  const x = $('#px');
  KBAR.style.bottom = x.offsetHeight && x.offsetTop > P.offsetHeight / 2 ? x.offsetHeight + 'px' : '0';
}
{
  const r0 = render;
  render = () => {
    r0();
    if ($('#panel').hidden) return;
    keyUp();
    keyBar();
  };
  const m0 = menuKey;
  menuKey = (e, c) => {
    const root = padRoot();
    if (root?.id !== 'panel' || e.repeat || !kbOn() || e.ctrlKey || e.metaKey || e.altKey) return m0(e, c);
    const A = actsOf(c),
      page = Object.keys(PAGES_).some(p => A.includes(p)),
      hit = () => [...$('#pb').querySelectorAll('[data-key]')].find(b => b._c === c && !b.disabled),
      stop = () => {
        e.preventDefault();
        e.stopImmediatePropagation();
      };
    if (page || c === 'Escape' || /^Arrow|Enter/.test(c)) return m0(e, c);
    const v = view?.t;
    if (v === 'loot') {
      if (c === 'KeyQ') {
        stop();
        return closePanel();
      }
      if (c !== 'KeyX' && c !== 'KeyF') {
        const b = hit();
        if (b) {
          stop();
          return b.click();
        }
      }
      return m0(e, c);
    }
    if (v === 'chest' && c === 'KeyF') {
      stop();
      if (hovC?.isConnected) hovC.click();
      return;
    }
    const itemKey = ['KeyF', 'KeyG', 'KeyX', 'KeyT', 'KeyY', 'KeyH', 'KeyL'].includes(c) || /^Digit[1-5]$/.test(c),
      h = hovC?.isConnected ? REG[hovC.dataset.n] : null,
      sheet = $('.sheet:hover');
    if (itemKey && h?.i && !sheet && (!v ? tab === 'pack' : ['trade', 'medic', 'smith'].includes(v)) && !QT) {
      // pick the thing under the mouse, press its button, and put the sheet away again
      stop();
      const id = String(h.i.id || h.i.k),
        buying = h.src !== 'inv' && v,
        was = sel,
        open = buying ? shopSel === h.idx : String(sel) === id;
      if (!open) {
        hovC.click();
        keyUp();
      }
      const b = hit();
      if (b) {
        b.click();
        if (!open && !buying && !$('#panel').hidden && sel !== null && String(sel) === id) {
          sel = was;
          render();
        }
      } else if (!open && !buying) {
        sel = was;
        render();
      }
      return;
    }
    const b = hit();
    if (b) {
      stop();
      return b.click();
    }
    m0(e, c);
  };
}
{
  let on = null;
  updateHud.after(() => {
    const k = kbOn();
    if (k !== on) {
      on = k;
      if (!$('#panel').hidden) {
        keyUp();
        keyBar();
      }
    }
  });
}
TP.keys = (
  k0 => () =>
    k0().replace(
      '<h3>On the map</h3>',
      `<h3>Over an item in your pack</h3>${pmap([
        ['F', 'Use it, wear it, or sell one'],
        ['X', 'Take it apart, or sell the stack'],
        ['G', 'Drop it'],
        ['T and Y', 'Mark it Junk or Keep'],
        ['S', 'Sort the pack'],
        ['1 to 5', 'Put it in that quick slot']
      ])}<p>Buttons show their key. <b>Double-click</b> a job on the map to take it and go.</p><h3>On the map</h3>`
    )
)(TP.keys);
