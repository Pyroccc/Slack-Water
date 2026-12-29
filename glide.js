// Slack Water: how menus move. Lists glide to where you are, the stick coasts, and one highlight slides from button to button.
const GLIDES = new Map();
let SPN = null;
function glideBy(s, by) {
  if (calm) {
    s.scrollTop += by;
    return;
  }
  const to = clamp(s.scrollTop + by, 0, s.scrollHeight - s.clientHeight);
  GLIDES.set(s, { to, at: s.scrollTop });
  if (SPN?.s === s) SPN = null;
}
function spin(s, v) {
  if (!s) return;
  GLIDES.delete(s);
  if (!SPN || SPN.s !== s) SPN = { s, v: 0, at: s.scrollTop };
  SPN.on = performance.now();
  SPN.want = v;
}
for (const t of ['wheel', 'touchstart', 'pointerdown'])
  addEventListener(
    t,
    () => {
      GLIDES.clear();
      SPN = null;
    },
    { passive: true, capture: true }
  );
document.body.insertAdjacentHTML('beforeend', '<div id="pfr"></div>');
const RNG = { x: 0, y: 0, w: 0, h: 0, r: 4, on: 0, root: null };
// runs only while something is gliding or a controller is choosing; a still menu costs nothing
let glOn = 1;
const glBusy = () => GLIDES.size || SPN || RNG.on || (padLive && !running);
setInterval(() => {
  if (!glOn && glBusy()) {
    glOn = 1;
    requestAnimationFrame(glideLoop);
  }
}, 40);
let glT = 0;
function glideLoop(now) {
  if (glBusy()) requestAnimationFrame(glideLoop);
  else glOn = 0;
  const dt = Math.min(0.05, (now - glT) / 1000 || 0);
  glT = now;
  for (const [s, q] of GLIDES) {
    if (!s.isConnected || Math.abs(q.to - q.at) < 0.6) {
      s.scrollTop = q.to;
      GLIDES.delete(s);
      continue;
    }
    q.at += (q.to - q.at) * (1 - Math.exp(-dt * 13));
    s.scrollTop = q.at;
  }
  if (SPN) {
    const live_ = now - SPN.on < 40;
    SPN.v +=
      ((live_ ? Math.sign(SPN.want) * Math.abs(SPN.want) ** 1.35 * 1150 : 0) - SPN.v) *
      (1 - Math.exp(-dt * (live_ ? 11 : 7)));
    SPN.at = clamp(SPN.at + SPN.v * dt, 0, SPN.s.scrollHeight - SPN.s.clientHeight);
    SPN.s.scrollTop = SPN.at;
    if (!live_ && Math.abs(SPN.v) < 5) SPN = null;
  }
  const e = $('#pfr'),
    F = padLive && PF && PF.isConnected && !running && PF.getClientRects().length ? PF : null;
  document.documentElement.classList.toggle('ring', !!F);
  if (!F) {
    if (RNG.on) {
      RNG.on = 0;
      e.classList.remove('up_');
    }
    return;
  }
  const b = boxOf(F),
    g = 4,
    T = { x: b.left - g, y: b.top - g, w: b.width + g * 2, h: b.height + g * 2 },
    k = calm || !RNG.on || RNG.root !== PFroot ? 1 : 1 - Math.exp(-dt * 21);
  if (RNG.el !== F) {
    RNG.el = F;
    RNG.r = Math.min(b.height / 2 + g, (parseFloat(getComputedStyle(F).borderRadius) || 3) + g);
  }
  for (const q of ['x', 'y', 'w', 'h']) RNG[q] += (T[q] - RNG[q]) * k;
  RNG.root = PFroot;
  e.style.transform = `translate(${RNG.x.toFixed(2)}px,${RNG.y.toFixed(2)}px)`;
  e.style.width = RNG.w.toFixed(2) + 'px';
  e.style.height = RNG.h.toFixed(2) + 'px';
  e.style.borderRadius = RNG.r + 'px';
  if (!RNG.on) {
    RNG.on = 1;
    e.classList.add('up_');
  }
}
requestAnimationFrame(glideLoop);
{
  clickPF.before((...a) => {
    if (RNG.on) {
      const e = $('#pfr');
      e.classList.remove('hit');
      void e.offsetWidth;
      e.classList.add('hit');
    }
  });
}
