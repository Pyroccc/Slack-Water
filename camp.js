// Slack Water: fires you can save beside, ten save slots, your name, the job board's four walls, and which stash comes when.

/* ---------- a fire that is always lit at every base ---------- */
for (const f of FK) { const c = campOf(f); let s = null; for (let r = 62; r < 230 && !s; r += 12) for (let i = 0; i < 16 && !s; i++) { const a = i * .3927 + .8, x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r, b = blockAt(x, y); if (freeAt(x, y, 40) && !(b && [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]].some(([p, q]) => inBld(b, x + p, y + q))) && !PYRES.some(p => hyp(p.x - x, p.y - y) < 90)) s = [x, y]; } s ??= [c.x + 60, c.y + 60]; PYRES.push({ id: PYRES.length, x: Math.round(s[0]), y: Math.round(s[1]), r: 240, camp: f }); }
const campFire = f => PYRES.find(p => p.camp === f), SAVEGAP = 600;
function campInit() { G.chest ??= {}; G.saveIn ??= 0; G.name ??= 'Stranger'; for (const p of PYRES) if (p.camp) G.fires[p.id] = 900; }
function campTick(dt) { if (G.saveIn > 0) G.saveIn = Math.max(0, G.saveIn - dt); for (const p of PYRES) if (p.camp && !(G.fires[p.id] > 400)) G.fires[p.id] = 900; }
const mmss = s => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
{ const i0 = sysInit; sysInit = () => { i0(); campInit(); globs = []; booms = []; }; const n0 = newGame; newGame = (f, at) => { n0(f, at); G.name = heroName(); const near = [...PYRES].sort((a, b) => hyp(a.x - G.x, a.y - G.y) - hyp(b.x - G.x, b.y - G.y))[0]; if (!near.camp) G.fires[near.id] = 900; ACT.sort(); stats(); }; }

/* ---------- ten slots ---------- */
const SLOT = n => 'slackwater-4-' + n, META = n => 'slackwater-4m-' + n, SLOTS = 10, readJ = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const metas = () => Array.from({ length: SLOTS }, (_, i) => { const m = readJ(META(i + 1)); return m ? { ...m, n: i + 1 } : null; }), newest = () => metas().filter(Boolean).sort((a, b) => b.when - a.when)[0] || null;
const metaOf = (g, when) => ({ name: g.name || 'Stranger', f: g.f, day: g.day, t: g.t, lvl: g.lvl || 1, cash: g.cash, done: g.done, when, at: (() => { const p = g.in ? g.in.gate : g; return streetAt(p.x, p.y).split(' at ')[0]; })() });
function putSlot(n, o, m) { try { localStorage.setItem(SLOT(n), JSON.stringify(o)); localStorage.setItem(META(n), JSON.stringify(m)); return true; } catch { return false; } }
{ const old = readJ('slackwater-3'); if (old?.G?.limb && !metas().some(Boolean)) { try { if (putSlot(1, old, metaOf(old.G, Date.now()))) localStorage.removeItem('slackwater-3'); } catch { } } } // a save from before slots moves into slot 1
let armed = null; const canSave = () => { const p = nearPyre(); return !!p && !(G.saveIn > 0); };
function saveTo(n) { if (!nearPyre()) { msg = 'You need to be beside a lit bonfire.'; return false; } if (G.saveIn > 0) return false; const was = G.saveIn; G.saveIn = SAVEGAP; if (!putSlot(n, packState(), metaOf(G, Date.now()))) { G.saveIn = was; msg = 'This browser would not keep the save. Its storage may be full or switched off.'; return false; } msg = `Saved in slot ${n}. You can save again in 10 minutes.`; foley('bell', .4); foley('tear', .6); return true; }
function loadSlot(n) { const o = readJ(SLOT(n)); if (!o || !load(o)) { say_('That save could not be read.'); return; } $('#saves').hidden = true; play(); }
const say_ = t => { $('#sbody').insertAdjacentHTML('afterbegin', `<p class="msg" role="status">${t}</p>`); };
const slotRow = (m, n, mode) => { const h = m ? Math.floor(m.t / 60) : 0, a = armed === n; return `<div class="sl${m ? '' : ' mt_'}"><u>${n}</u>${m ? emblem(m.f, 'emb sm') : '<span></span>'}<div><b>${m ? esc(m.name) : 'Empty'}</b><small>${m ? `Day ${m.day}, ${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}, level ${m.lvl}, ${money(m.cash)}. ${esc(m.at || '')}.<br>${new Date(m.when).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : mode === 'save' ? 'Nothing here yet.' : ''}</small></div><div class="sb_">${mode === 'save' ? btn('slot', m ? a ? 'Replace it?' : 'Save over' : 'Save here', n, '', G.saveIn > 0, a ? 'bad' : 'go') : m ? `<button data-l="${n}" class="go">Load</button><button data-d="${n}" class="${a ? 'bad' : ''}">${a ? 'Really delete?' : 'Delete'}</button>` : ''}</div></div>`; };
VIEW.saves = () => `<h2>Bonfire</h2><p>${G.saveIn > 0 ? `You saved recently. You can save again in <b>${mmss(G.saveIn)}</b> of play.` : 'Nobody bothers you beside a lit fire long enough to write it all down. Pick a slot.'}</p><div class="sls">${metas().map((m, i) => slotRow(m, i + 1, 'save')).join('')}</div>`;
VIEW.quit = () => { const p = nearPyre(); return `<h2>Quit to the title?</h2><p>The game only saves when you save it, beside a lit bonfire. Anything since your last save is lost.${p && !(G.saveIn > 0) ? ' There is a fire right here.' : ''}</p><div class="acts">${p && !(G.saveIn > 0) ? btn('tosaves', 'Save first', '', '', 0, 'go') : ''}${btn('title', 'Quit without saving')}${btn('close', 'Keep playing')}</div>`; };
ACT.tosaves = () => { view = { t: 'saves' }; armed = null; }; ACT.slot = v => { const n = +v; if (metas()[n - 1] && armed !== n) { armed = n; return; } armed = null; saveTo(n); };
function drawSaves() { $('#sbody').innerHTML = `<div class="sls">${metas().map((m, i) => slotRow(m, i + 1, 'load')).join('')}</div>`; }
function openSaves() { armed = null; $('#saves').hidden = false; drawSaves(); $('#sbody').scrollTop = 0; }
$('#sclose').addEventListener('click', () => { $('#saves').hidden = true; }); $('#sbody').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; audioOn(); if (b.dataset.l) loadSlot(+b.dataset.l); if (b.dataset.d) { const n = +b.dataset.d; if (armed !== n) armed = n; else { armed = null; dropSlot(n); $('#cont').hidden = !newest(); if (!$('#dead').hidden) $('#again').hidden = $('#other').hidden = !newest(); } drawSaves(); } });

/* ---------- your name ---------- */
const heroName = () => ($('#pname').value.trim().replace(/\s+/g, ' ').slice(0, 18)) || 'Stranger'; { const n = readJ('slackwater-name'); if (typeof n === 'string') $('#pname').value = n; $('#pname').addEventListener('change', () => { try { localStorage.setItem('slackwater-name', JSON.stringify($('#pname').value.trim().slice(0, 18))); } catch { } }); $('#pname').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); }); }

/* ---------- the note every new game opens with ---------- */
function openTip() { const p = [...PYRES].filter(p => G.fires[p.id] > 0).sort((a, b) => hyp(a.x - G.x, a.y - G.y) - hyp(b.x - G.x, b.y - G.y))[0], d = Math.round(hyp(p.x - G.x, p.y - G.y) / 12); running = false; inp.fire = 0; $('#tiptx').innerHTML = `<b>You can only save beside a lit bonfire</b>, once every 10 minutes. Nothing saves by itself.<br><br>Every faction keeps one burning in its yard. The nearest lit fire is <b>${d} m</b> away. Out in the city, light one with matches.`; $('#tip').hidden = false; }
$('#tipok').addEventListener('click', () => { $('#tip').hidden = true; audioOn(); if (G && !G.dead && $('#panel').hidden) { running = true; last = performance.now(); } });

/* ---------- which stash comes when ---------- */
const EVERY = [0, 2, 4, 6, 10]; // white, green, blue, purple
const dueTiers = n => [4, 3, 2, 1].filter(t => n > 0 && n % EVERY[t] === 0), nextStash = () => [1, 2, 3, 4].map(t => { const n = EVERY[t] - G.done % EVERY[t]; return `<span style="--k:${TIER[t].c}">${TIER[t].n} in ${n}</span>`; }).join('');
const stashBar = () => `<div class="nst"><small>Next stashes, in finished jobs</small><div>${nextStash()}</div></div>`;
function payStash() { let out = ''; for (const t of dueTiers(G.done)) { const m = markStash(t); if (!m) continue; out += ` <span style="color:${{ 1: '#5d5548', 2: '#1f6b2a', 3: '#1c5a94', 4: '#6a35a0' }[t]}">A ${TIER[t].n.toLowerCase()} stash is marked on your map.</span>`; if (!G.way) G.way = { x: m.x, y: m.y, mark: m.id }; } return out; }
