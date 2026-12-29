// Slack Water: going through a bookshelf. The ring shows a shelf being rummaged, and what you pull off it falls out of the ring.
const BKC = ['#7a3a2c', '#8f8566', '#3f5a5a', '#9c7a3c', '#6a6d70', '#5a4a6a', '#53603c', '#8a4a36'],
  BKLIVE = 14; // never more than this many in the air
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#using.books #uart{inset:15px 17px 25px}#uart .bkc{width:100%;height:100%;overflow:visible}
.bkc g{transform-box:fill-box;transform-origin:50% 100%;animation:bkpull 1.05s cubic-bezier(.5,0,.3,1) infinite}
@keyframes bkpull{0%,100%{transform:none}18%{transform:rotate(-9deg)}42%{transform:translateY(-5px) rotate(7deg)}64%{transform:translateY(-2px) rotate(15deg)}82%{transform:rotate(-4deg)}}
#using .bkx{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;will-change:transform;animation:bkx var(--T) linear both}
#using .bkx>svg.bkb{filter:none;position:absolute;left:-15px;top:-11px;width:30px;height:22px;overflow:visible;will-change:transform,opacity;animation:bky var(--T) linear both}
@keyframes bkx{0%{transform:translateX(var(--x))}100%{transform:translateX(var(--X))}}
@keyframes bky{0%{transform:translateY(4px) rotate(var(--r)) scale(.35);opacity:0;animation-timing-function:cubic-bezier(.2,.7,.4,1)}16%{transform:translateY(-14px) rotate(calc(var(--r) + var(--R)*.14)) scale(.9);opacity:1;animation-timing-function:cubic-bezier(.5,0,.9,.6)}82%{opacity:1}100%{transform:translateY(178px) rotate(calc(var(--r) + var(--R)));opacity:0}}
@media(prefers-reduced-motion:reduce){.bkc g{animation:none}#using .bkx{display:none}}</style>`
);
const bkShelf = () => {
  // two boards of books of every height, some of them being tugged at
  let s = '';
  [27, 55].forEach((y, r) => {
    let x = 4;
    for (let i = 0; x < 57; i++) {
      const w = R(4.6, 8.4),
        h = R(15, 22),
        c = pick(BKC),
        pull = rnd() < 0.55 ? ` style="animation-delay:${(-R(0, 1.05)).toFixed(2)}s"` : ' style="animation:none"';
      if (x + w > 61) break;
      s += `<g${pull}><rect x="${x.toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx=".7" fill="${c}"/><path d="M${(x + 0.5).toFixed(1)} ${(y - h + 3).toFixed(1)}h${(w - 1).toFixed(1)}M${(x + 0.5).toFixed(1)} ${(y - 3).toFixed(1)}h${(w - 1).toFixed(1)}" stroke="#e3c17e" stroke-opacity=".6" stroke-width="1"/><rect x="${x.toFixed(1)}" y="${(y - h).toFixed(1)}" width="1.200" height="${h.toFixed(1)}" fill="#fff" fill-opacity=".2"/></g>`;
      x += w + (rnd() < 0.18 ? R(2, 4) : 0.5);
    }
    s += `<rect x="1" y="${y}" width="62" height="3.400" rx=".6" fill="#6b4c31"/><rect x="1" y="${y}" width="62" height="1" fill="#a17a50"/>`;
    if (!r) s += '<path d="M1 3v56M63 3v56" stroke="#4d3623" stroke-width="2.600"/>';
  });
  return `<svg class="bkc" viewBox="0 0 64 60" aria-hidden="true">${s}</svg>`;
};
const bkFall = () => {
  // one book, shut or flapping open, or a loose page
  const c = pick(BKC),
    q = rnd(),
    d = document.createElement('div'),
    x = R(-26, 26);
  d.className = 'bkx';
  d.innerHTML = `<svg class="bkb" viewBox="0 0 30 22">${
    q < 0.5
      ? `<rect x="4" y="2" width="21" height="17" rx="1.200" fill="${c}"/><path d="M6 17.500h19v2.500H6z" fill="#e6dabd"/><path d="M4 2h3.200v17H4z" fill="#0004"/><path d="M11 6.500h10M11 9h7" stroke="#e3c17e" stroke-width="1.200" stroke-opacity=".8"/>`
      : q < 0.86
        ? `<path d="M15 6Q8 0 0 4l2 14q7-3 13 1 6-4 13-1l2-14q-8-4-15 2z" fill="${c}"/><path d="M15 6.500Q9 1.500 2 4.500l1.700 12q6-2 11.300 1 5.300-3 11.300-1l1.700-12q-7-3-13 2z" fill="#e9dfc6"/><path d="M15 6.500v11M5 8q4-1.500 8 .5M5.500 11q4-1.500 7.500.5M25 8q-4-1.500-8 .5M24.500 11q-4-1.500-7.500.5" stroke="#8d7d62" stroke-width=".9" fill="none"/>`
        : '<path d="M7 2l14 1.500-1.500 17L6 18z" fill="#e6dabd"/><path d="M9 6l9 1M8.800 9l9 1M8.600 12l6 .7" stroke="#8d7d62" stroke-width="1"/>'
  }</svg>`;
  const T = q < 0.86 ? R(0.8, 1.05) : R(1.3, 1.6);
  for (const [k, v] of [
    ['--x', x + 'px'],
    ['--X', x + (x + R(-14, 14)) * R(1, 2.4) + 'px'],
    ['--r', R(-50, 50) + 'deg'],
    ['--R', R(120, 330) * (rnd() < 0.5 ? -1 : 1) + 'deg'],
    ['--T', T + 's']
  ])
    d.style.setProperty(k, v);
  d.addEventListener('animationend', e => e.target === d && d.remove());
  return d;
};
timed.after(() => {
  const o = using,
    u = UE();
  if (!o?.books) return;
  u.classList.add('books');
  $('#uart').innerHTML = bkShelf();
  if (calm) return;
  const next = () => {
    if (using !== o) return;
    if (running && u.querySelectorAll('.bkx').length < BKLIVE) u.append(bkFall());
    setTimeout(next, 95);
  };
  setTimeout(next, 120);
});
{
  // whatever was still falling goes with the ring
  const clear = () => document.querySelectorAll('#using .bkx').forEach(e => e.remove());
  timed.before(clear);
  const s0 = stopUse;
  stopUse = m => {
    s0(m);
    clear();
  };
}
