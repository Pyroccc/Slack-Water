// Slack Water: hands every menu the finished pictures of items. Anything without one still draws the old way.
const PIC = {},
  PREV_ = [];
{
  let how = 0; // blob first, then data, then the plain drawings
  const bytes = s => {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s);
    const b = atob(s),
      a = new Uint8Array(b.length);
    for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i);
    return a;
  };
  const put_ = f => {
      for (const k in PRINTS) PIC[k] = f(PRINTS[k]);
    },
    tryOne = () => {
      const m = new Image();
      m.onload = () => {
        for (const k in PIC) {
          const p = new Image();
          p.decoding = 'sync';
          p.src = PIC[k];
          PREV_.push(p);
        }
      };
      m.onerror = () => {
        if (how++ < 1) {
          put_(s => 'data:image/webp;base64,' + s);
          tryOne();
        } else for (const k in PIC) delete PIC[k];
        if (G && !running && !$('#panel').hidden) render();
      };
      m.src = PIC.coat;
    };
  try {
    put_(s => URL.createObjectURL(new Blob([bytes(s)], { type: 'image/webp' })));
  } catch {
    how = 1;
    put_(s => 'data:image/webp;base64,' + s);
  }
  tryOne();
}
{
  const a0 = art;
  art = (i, cls = 'art') => {
    const am = !i.drift && !i.part && !i.hide && ITEMS[i.k]?.t === 'ammo',
      k = i.drift ? 'd_' + i.k : i.part ? 'p_' + i.part : i.k,
      u = PIC[k];
    if (!u) return a0(i, cls);
    const [w, h] = sizeOf(i).map(v => v * 40);
    const D = am && ITEMS[i.k].cal,
      tag = !am
        ? ''
        : `<text x="38" y="8.500" font-size="8.500" font-weight="700" text-anchor="end" fill="#d8cbb4" stroke="#120d0b" stroke-width="2.500" paint-order="stroke" font-family="Barlow,sans-serif">${D === '12' ? '12ga' : D === '556' ? '5.56' : D === '9' ? '9mm' : '.' + D}</text>`;
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${i.drift ? `<circle cx="20" cy="20" r="18.500" fill="${QC[i.q]}" fill-opacity=".10" stroke="${QC[i.q]}" stroke-opacity=".55" stroke-width="1"/>` : ''}<image href="${u}" width="${w}" height="${h}" decoding="sync"/>${tag}</svg>`;
  };
}
