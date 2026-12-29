// Slack Water: a bandage in reach while you bleed. One tap uses the worst dressing you own, on the part that needs it most.
const DRESSO = ['bandage', 'dband', 'kit', 'trauma'],
  worstDress = () => {
    const L = Object.keys(ITEMS).filter(k => ITEMS[k].bleed && ITEMS[k].t === 'med' && count(k) > 0);
    return (
      L.sort(
        (a, b) => ((DRESSO.indexOf(a) + 9) % 9) - ((DRESSO.indexOf(b) + 9) % 9) || ITEMS[a].val - ITEMS[b].val
      )[0] || ''
    );
  };
{
  const h = $('#hst'),
    b = document.createElement('button');
  b.id = 'bfix';
  b.hidden = true;
  h.after(b);
  let had = '',
    t = 0;
  const show = () => {
    t = tick;
    const k = running && !G.dead && G.bleed > 0.2 && !using ? worstDress() : '',
      s = k ? k + count(k) : '';
    if (s === had) return;
    had = s;
    b.hidden = !k;
    if (!k) return;
    b.dataset.k = k;
    b.setAttribute('aria-label', `Stop the bleeding with: ${ITEMS[k].name}`);
    b.innerHTML = `<img alt="" src="${PIC[k] || 'data:image/webp;base64,' + PRINTS[k]}"><span>${ITEMS[k].name}</span><i>${count(k)}</i>`;
  };
  drawExtras.after((Q, vis) => {
    if (Math.abs(tick - t) > 0.15) show();
  });
  const go = e => {
    e.preventDefault();
    e.stopPropagation();
    const k = worstDress();
    if (!k || using || !(G.bleed > 0.1)) return;
    const d = ITEMS[k],
      L = ['head', 'torso', 'arms', 'legs'],
      ok = L.filter(q => canFix(d, q)),
      q = (ok.length ? ok : L).sort((a, b) => limbPc(a) - limbPc(b))[0];
    if (!canUse(k) && G.bleed <= 0.1) return note(whyNot(k));
    startUse(k, q);
    had = '?';
    show();
  };
  b.addEventListener('pointerdown', go);
  b.addEventListener('click', e => {
    e.stopPropagation();
    if (e.detail === 0) go(e);
  });
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>#bfix{pointer-events:auto;display:inline-flex;align-items:center;gap:6px;margin:4px 0 0;min-height:40px;padding:3px 10px 3px 4px!important;border-radius:7px;background:#2a1512e6!important;border:1px solid #a8483a!important;color:#f3dfcf!important;font:600 14px Barlow,sans-serif;touch-action:none;width:max-content}#bfix[hidden]{display:none}#bfix img{width:32px;height:32px;object-fit:contain}#bfix i{font-style:normal;color:#d8b9a4;font-size:12.500px}</style>'
  );
}
