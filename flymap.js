// Slack Water: the map travels. Choosing a job, a place or yourself slides and zooms there instead of cutting to it.
const FLY = { id: 0, to: null };
let flySel = null;
function flyStop(land) {
  if (!FLY.id) return;
  cancelAnimationFrame(FLY.id);
  FLY.id = 0;
  if (land && MV && FLY.to) Object.assign(MV, FLY.to);
  FLY.to = null;
}
function flyFrom(A) {
  // A: what was in view a moment ago. MV already holds where we want to end up
  const c = $('#mapc');
  if (!A || !MV || !c || calm || $('#panel').hidden) return;
  const w = c.clientWidth,
    h = c.clientHeight;
  if (!w) return;
  holdView({ _v: MV }, w, h);
  const B = { x: MV.x, y: MV.y, k: MV.k },
    a = [A.x + w / 2 / A.k, A.y + h / 2 / A.k],
    b = [B.x + w / 2 / B.k, B.y + h / 2 / B.k],
    z = Math.log(B.k / A.k),
    far = hyp((b[0] - a[0]) * B.k, (b[1] - a[1]) * B.k);
  if (far < 3 && Math.abs(z) < 0.01) return;
  const D = clamp(300 + far * 0.45 + Math.abs(z) * 160, 340, 760),
    V = MV;
  FLY.to = B;
  let t0 = 0;
  const at = u => {
    const e = u * u * u * (u * (u * 6 - 15) + 10),
      k = A.k * Math.exp(z * e);
    V.k = k;
    V.x = a[0] + (b[0] - a[0]) * e - w / 2 / k;
    V.y = a[1] + (b[1] - a[1]) * e - h / 2 / k;
  };
  at(0);
  const step = t => {
    FLY.id = 0;
    if (MV !== V || $('#panel').hidden || !$('#mapc')) {
      FLY.to = null;
      return;
    }
    t0 ||= t;
    const u = Math.min(1, (t - t0) / D);
    if (u < 1) {
      at(u);
      FLY.id = requestAnimationFrame(step);
    } else {
      Object.assign(V, B);
      FLY.to = null;
    }
    const m = $('#mapc');
    m._v = V;
    paintIt(m);
    curAt();
  };
  cancelAnimationFrame(FLY.id);
  FLY.id = requestAnimationFrame(step);
}
const flying =
  f =>
  (...q) => {
    const A = MV && { x: MV.x, y: MV.y, k: MV.k };
    if (FLY.id) flyStop();
    f(...q);
    flyFrom(A);
  };
ACT.mpick = flying(ACT.mpick);
{
  const m0 = mapToMe;
  mapToMe = () => {
    const A = MV && { x: MV.x, y: MV.y, k: MV.k };
    flyStop();
    m0();
    flyFrom(A);
  };
  // your own hand on the map always wins
  for (const e of ['pointerdown', 'wheel'])
    document.addEventListener(
      e,
      v => {
        if (FLY.id && v.target.closest?.('.mz')) flyStop();
      },
      { capture: true, passive: true }
    );
  const c0 = closePanel;
  closePanel = () => {
    flyStop(true);
    flySel = null;
    c0();
  };
  const r0 = render;
  render = () => {
    r0();
    const j = $('.jcard');
    if (j && JOBSEL !== flySel && !calm)
      j.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }
      );
    flySel = j ? JOBSEL : null;
  };
}
