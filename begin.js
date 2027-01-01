// Slack Water: the Start button. It opens onto two questions' worth of choices, once, and can be told to stop asking.
SET.ask ??= 1; // 1: Start asks about the tutorials first. 0: it just starts
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#bgn{position:fixed;inset:0;z-index:60;display:flex;justify-content:flex-end;align-items:flex-end;padding:14px max(16px,var(--sr,0px)) max(14px,env(safe-area-inset-bottom)) 16px;background:linear-gradient(#0a080a55,#0a080ae6);opacity:.999;animation:bgf .16s ease-out}
#bgn[hidden]{display:none}
#bgn>div{display:grid;gap:10px;width:min(400px,100%);animation:bgu .24s cubic-bezier(.2,.9,.3,1)}
#bgn button{display:block;width:100%;min-height:56px;padding:9px 18px;text-align:left;line-height:1.2}
#bgn button b{display:block;font-size:18px}
#bgn button small{display:block;margin-top:2px;font-size:14px;opacity:.82}
#bgn .go2,#bgn .go3,#bgn .go4{background:none;border:0 solid #0000;border-radius:0;border-image:var(--p-go2) 32 fill/16px/0 repeat;color:#fff3e0;font-weight:700;text-shadow:0 1px 1px #000,0 0 3px #0009;filter:drop-shadow(0 2px 2px #0009)}
#bgn .go3{border-image-source:var(--p-go3)}
#bgn .go4{border-image-source:var(--p-go4)}
#bgn .go2:active,#bgn .go3:active,#bgn .go4:active{filter:brightness(.78)}
#bgn .go2 small,#bgn .go3 small{color:#f2dcc2;opacity:1;font-weight:600}
#bgn .go small{color:#1c0d06;opacity:1;font-weight:600;text-shadow:none}
#bgn #bgno{min-height:44px;text-align:center}
@keyframes bgf{from{opacity:0}}
@keyframes bgu{from{transform:translateY(26px);opacity:0}}
@media(orientation:portrait){#bgn{justify-content:center}}
@media(prefers-reduced-motion:reduce){#bgn,#bgn>div{animation:none}}</style>`
);
document.body.insertAdjacentHTML(
  'beforeend',
  `<div id="bgn" role="dialog" aria-modal="true" aria-label="How to start" hidden><div>
<button class="go" data-bg="with"><b>Start with tutorials</b><small>Short cards explain things the first time they matter</small></button>
<button class="go2" data-bg="without"><b>Start without tutorials</b><small>No cards this time</small></button>
<button class="go3" data-bg="never"><b>Start without tutorials, don't ask again</b><small>You can bring this back in Settings, Play</small></button>
<button class="go4" id="bgno" data-bg="back">Back</button></div></div>`
);
let asked = 0; // set while the real start is going through
function closeBegin() {
  $('#bgn').hidden = true;
  $('#start').focus({ preventScroll: true });
}
$('#start').addEventListener(
  'click',
  e => {
    if (asked || !SET.ask) return;
    e.stopImmediatePropagation();
    audioOn();
    foley('leather', 0.6);
    $('#bgn').hidden = false;
    if (!coarse) $('#bgn .go').focus({ preventScroll: true });
  },
  true
);
$('#bgn').addEventListener('click', e => {
  const b = e.target.closest('[data-bg]')?.dataset.bg;
  if (!b && e.target.id !== 'bgn') return;
  if (!b || b === 'back') {
    foley('cloth', 0.5);
    return closeBegin();
  }
  SET.tips = b === 'with' ? 1 : 0;
  if (b === 'never') SET.ask = 0;
  saveSettings();
  $('#bgn').hidden = true;
  startNow();
});
function startNow() {
  asked = 1;
  try {
    $('#start').click();
  } finally {
    asked = 0;
  }
}
addEventListener(
  'keydown',
  e => {
    if (e.key !== 'Escape' || $('#bgn').hidden) return;
    e.stopImmediatePropagation();
    closeBegin();
  },
  true
);
$('#gearm').addEventListener(
  'click',
  e => {
    const v = e.target.closest('[data-gr]')?.dataset.gr;
    if (v !== 'askon' && v !== 'askoff') return;
    e.stopImmediatePropagation();
    foley('dial', 0.5);
    setS('ask', v === 'askon' ? 1 : 0);
    drawGear();
  },
  true
);
