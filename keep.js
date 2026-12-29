// Slack Water: keeping saves safe. A second copy on this device, a backup file or code to move elsewhere, and the help window that explains it.

/* ---------- where the game is being played from ---------- */
const WHERE =
  window.claude || self !== top || /claude/.test(location.hostname)
    ? 'link'
    : location.protocol === 'file:'
      ? 'file'
      : 'git'; // the shared link's page blocks ordinary downloads
let dl_ = null,
  kTab = WHERE,
  kMsg = '',
  kCode = '',
  kPaste = false,
  kBusy = false;
const keepSet = (k, v) => {
  store.set(k, v);
};

/* ---------- a second copy in the browser's database, in case the first one is lost ---------- */
const kdb = () =>
  new Promise((ok, no) => {
    const r = indexedDB.open('slackwater', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('slots');
    r.onsuccess = () => ok(r.result);
    r.onerror = r.onblocked = () => no(r.error);
  });
const kdo = async (mode, f) => {
  const d = await kdb();
  try {
    return await new Promise((ok, no) => {
      const t = d.transaction('slots', mode),
        q = f(t.objectStore('slots'));
      t.oncomplete = () => ok(q?.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally {
    d.close();
  }
};
let mirror = Promise.resolve();
const mirrorDo = f => (mirror = mirror.then(() => kdo('readwrite', f)).catch(() => {}));
{
  const p0 = putSlot;
  putSlot = (n, o, m) => {
    const ok = p0(n, o, m);
    if (ok) {
      const c = { o: JSON.parse(JSON.stringify(o)), m };
      mirrorDo(s => s.put(c, n));
      try {
        navigator.storage?.persist?.().catch(() => {});
      } catch (e_) {
        oops(e_, 'keep');
      }
    }
    return ok;
  };
}
const dropSlot = n => {
  localStorage.removeItem(SLOT(n));
  localStorage.removeItem(META(n));
  mirrorDo(s => s.delete(n));
};
async function mend() {
  // at start-up, put back anything missing, and copy anything that is not mirrored yet
  try {
    const keys = await kdo('readonly', s => s.getAllKeys());
    let back = 0;
    for (let n = 1; n <= SLOTS; n++) {
      const o = readJ(SLOT(n)),
        m = readJ(META(n));
      if (o && m) {
        if (!keys.includes(n)) mirrorDo(s => s.put({ o, m }, n));
      } else if (keys.includes(n)) {
        const c = await kdo('readonly', s => s.get(n));
        if (c?.o?.G && !readJ(SLOT(n))) {
          try {
            localStorage.setItem(SLOT(n), JSON.stringify(c.o));
            localStorage.setItem(META(n), JSON.stringify(c.m));
            back++;
          } catch (e_) {
            oops(e_, 'keep');
          }
        }
      }
    }
    if (back) {
      $('#cont').hidden = !newest();
      if (!$('#saves').hidden) drawSaves();
    }
  } catch (e_) {
    oops(e_, 'keep');
  }
}

/* ---------- backups ---------- */
const packAll = only => {
  const slots = {};
  for (const m of metas())
    if (m && (!only || m.n === only)) {
      const o = readJ(SLOT(m.n));
      if (o) slots[m.n] = { o, when: m.when };
    }
  return { app: 'slackwater', v: 1, made: Date.now(), slots };
};
const b64 = u => {
    let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(s);
  },
  unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
  BKMAX = 12e6;
async function drain(st) {
  const r = st.getReader(),
    L = [];
  let n = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    n += value.length;
    if (n > BKMAX) {
      r.cancel();
      throw Error('big');
    }
    L.push(value);
  }
  const u = new Uint8Array(n);
  n = 0;
  for (const c of L) {
    u.set(c, n);
    n += c.length;
  }
  return u;
}
async function toCode(d) {
  const u = new TextEncoder().encode(JSON.stringify(d));
  return self.CompressionStream
    ? 'SW1.' + b64(await drain(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip')))) + '.'
    : 'SW0.' + b64(u) + '.';
}
async function readBackup(t) {
  // a file's text or a pasted code; anything odd is turned away
  if (t.length > BKMAX) throw Error('big');
  t = t.replace(/^\uFEFF/, '').trim();
  if (t[0] !== '{') {
    t = t.replace(/\s+/g, '');
    if (/^SW[01]\./.test(t) && !/^SW[01]\.[A-Za-z0-9+/=]+\.$/.test(t)) throw Error('cut');
    const k = t.match(/^SW([01])\.([A-Za-z0-9+/=]+)\.$/);
    if (!k) throw Error('not');
    let u = unb64(k[2]);
    if (k[1] === '1') {
      if (!self.DecompressionStream) throw Error('old');
      u = await drain(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')));
    }
    t = new TextDecoder().decode(u);
  }
  const d = JSON.parse(t, (k, v) => (k === '__proto__' ? undefined : v));
  if (d?.app !== 'slackwater' || !d.slots) throw Error('not');
  const out = [];
  for (let n = 1; n <= SLOTS; n++) {
    const s = d.slots[n],
      g = s?.o?.G;
    if (!s) continue;
    if (
      !safe(s.o) ||
      !g?.limb ||
      !FK.includes(g.f) ||
      !Object.keys(LIMB).every(l => Number.isFinite(g.limb[l]?.hp)) ||
      !['x', 'y', 'day', 't', 'cash'].every(q => Number.isFinite(g[q])) ||
      !Array.isArray(g.inv) ||
      !Array.isArray(g.guns) ||
      !Array.isArray(g.tasks)
    )
      continue;
    out.push({ n, o: s.o, when: Number.isFinite(s.when) ? s.when : Date.now() });
  }
  if (!out.length) throw Error('none');
  return out;
}
const safe = v =>
  typeof v === 'string'
    ? !/[<>"`]/.test(v)
    : Array.isArray(v)
      ? v.every(safe)
      : v && typeof v === 'object'
        ? Object.entries(v).every(([k, q]) => !/[<>"`]/.test(k) && safe(q))
        : true; // saves come from friends too, so nothing that could act as page code gets in
const sameRun = (a, m) => a && a.when === m.when && a.name === m.name && a.day === m.day;
function takeIn(L) {
  // never writes over a save that is already here
  let put = 0,
    had = 0,
    no = 0;
  for (const s of L) {
    const m = metaOf(s.o.G, s.when),
      now = metas();
    if (now.some(a => sameRun(a, m))) {
      had++;
      continue;
    }
    const n = !now[s.n - 1] ? s.n : now.findIndex(a => !a) + 1;
    if (n < 1) {
      no++;
      continue;
    }
    putSlot(n, s.o, m) ? put++ : no++;
  }
  $('#cont').hidden = !newest();
  if (!$('#saves').hidden) drawSaves();
  const w = n => n + ' save' + (n === 1 ? '' : 's');
  return [
    put ? `Brought in ${w(put)}. Nothing here was replaced.` : '',
    had ? `${w(had)} already here.` : '',
    no ? `${w(no)} did not fit. Delete an old slot and try again.` : ''
  ]
    .filter(Boolean)
    .join(' ');
}
const BADS = {
  cut: 'Part of that code is missing. Copy all of it, from SW to the last dot.',
  big: 'That file is too big to be a Slack Water backup.',
  old: 'This browser is too old to read a code. Use a backup file.',
  none: 'That backup has no saves this game can read.'
};
async function bringIn(get) {
  kBusy = true;
  kMsg = 'Reading...';
  drawKeep();
  try {
    kMsg = takeIn(await readBackup(await get()));
    kPaste = false;
  } catch (e) {
    kMsg = BADS[e.message] || 'That is not a Slack Water backup.';
  }
  kBusy = false;
  drawKeep();
}
const stamp_ = () => {
  const d = new Date(),
    z = v => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
const marked = () => keepSet('slackwater-backup', Date.now());
async function fileOut() {
  const name = `slack-water-saves-${stamp_()}.json`,
    data = JSON.stringify(packAll());
  try {
    if (WHERE === 'link') {
      await dl_.save({ filename: name, data });
      kMsg = 'Backup file handed to your device.';
    } else {
      const f = new File([data], name, { type: 'application/json' });
      if (TOUCH && navigator.canShare?.({ files: [f] })) {
        try {
          await navigator.share({ files: [f], title: 'Slack Water saves' });
          marked();
          kMsg = 'Backup file shared.';
          return drawKeep();
        } catch (e) {
          if (e.name === 'AbortError') {
            kMsg = 'No backup made.';
            return drawKeep();
          }
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f);
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      kMsg = `Look for ${name} in your downloads.`;
    }
    marked();
  } catch {
    kMsg = 'No file was saved. You can copy a code instead.';
  }
  drawKeep();
}
async function codeOut(n) {
  const made = toCode(packAll(n));
  let put;
  try {
    put = navigator.clipboard.write([
      new ClipboardItem({ 'text/plain': made.then(t => new Blob([t], { type: 'text/plain' })) })
    ]);
    put.catch(() => {});
  } catch (e_) {
    oops(e_, 'keep');
  }
  kCode = await made;
  try {
    put ? await put.catch(() => navigator.clipboard.writeText(kCode)) : await navigator.clipboard.writeText(kCode);
    kMsg = 'Code copied. Paste it into an email to yourself or a notes app, and keep all of it.';
    marked();
  } catch {
    kMsg = 'Copy all of the code below and keep it somewhere safe.';
  }
  drawKeep();
}

/* ---------- the window behind every i ---------- */
const HOWTO = {
  link: [
    'The shared link',
    `<ul><li>Always open the link in the same browser. Telegram's own browser keeps separate saves, so choose <b>Open in Chrome</b> or <b>Open in Safari</b> first.</li><li>Game updates do not touch your saves.</li><li>If no backup file button shows here, use <b>Copy a code</b>.</li></ul>`
  ],
  git: [
    'GitHub version',
    `<ul><li><b>Played as a web page</b> (an address ending in github.io): saves stay in the browser you use. Updates do not touch them as long as the address stays the same.</li><li><b>Downloaded from GitHub:</b> see the Downloaded file tab.</li><li>Saves are never sent to GitHub, and saves from the shared link do not show up by themselves. Move them with a backup.</li></ul>`
  ],
  file: [
    'Downloaded file',
    `<ul><li>Keep the file in the same folder, with the same name, and open it in the same browser. Moving or renaming it can hide your saves.</li><li><b>Before you switch to a new version of the game</b>, back up. Then open the new one and bring the backup in.</li></ul>`
  ]
};
const agoOf = w => {
  const d = Math.floor((Date.now() - w) / 864e5);
  return d < 1 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
};
function drawKeep() {
  const M = metas().filter(Boolean),
    w = readJ('slackwater-backup'),
    late = M.length && (!w || M.some(m => m.when > w)),
    canFile = WHERE !== 'link' || dl_,
    y = $('#kbody').scrollTop;
  $('#kbody').innerHTML =
    `<p class="kst ${late ? 'bad' : ''}"><b>${M.length ? `${M.length} save${M.length > 1 ? 's' : ''} on this device.` : 'No saves on this device yet.'}</b> ${M.length ? (w ? `Last backup: ${agoOf(w)}.${late ? ' You have saved since then.' : ''}` : 'Not backed up yet.') : ''}</p>${kMsg ? `<p class="msg" role="status">${kMsg}</p>` : ''}
<p>Your saves live in this browser, on this device. Clearing your browsing data erases them, and another browser, device or private tab cannot see them. Safari can also clear them if you stay away for a week or more. <b>A backup is the only thing that brings them back.</b></p>
<div class="kg2"><section><h3>1. Back up</h3>${canFile ? `<button data-k="file" class="go" ${M.length ? '' : 'disabled'}>Get a backup file</button>` : ''}<button data-k="code" ${canFile ? '' : 'class="go"'} ${M.length ? '' : 'disabled'}>Copy a code${M.length > 1 ? ', all saves' : ''}</button>${M.length > 1 ? `<button data-k="new">Copy a code, newest save only</button>` : ''}<small>Keep it off this device: cloud storage, or an email to yourself. Telegram can carry the file, but it cuts long codes.</small></section>
<section><h3>2. Bring it back</h3><button data-k="pick" ${kBusy ? 'disabled' : ''}>Open a backup file</button><button data-k="paste">${kPaste ? 'Hide the box' : 'Paste a code'}</button><small>Works on any device and any version of the game. It fills empty slots and never replaces a save.</small></section></div>
${kCode ? `<textarea id="kout" readonly rows="3" aria-label="Your save code">${kCode}</textarea>` : ''}${kPaste ? `<textarea id="kin" rows="4" placeholder="Paste the whole code here" aria-label="Paste a save code" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button data-k="load" class="go">Bring in this code</button>` : ''}
<h3>Where are you playing?</h3><div class="ktabs">${Object.keys(HOWTO)
      .map(
        k =>
          `<button data-kt="${k}" class="${k === kTab ? 'on' : ''}" aria-pressed="${k === kTab}">${HOWTO[k][0]}${k === WHERE ? '<small>You are here</small>' : ''}</button>`
      )
      .join('')}</div>${HOWTO[kTab][1]}
<h3>Moving to a new phone or computer</h3><ol><li>On the old device, save beside a bonfire, then come here and back up.</li><li>Send yourself the file or code.</li><li>On the new device, open the game, tap the <b class="ib_">i</b> on the title screen and bring it back.</li></ol>`;
  $('#kbody').scrollTop = y;
}
function openKeep() {
  kMsg = kCode = '';
  kPaste = false;
  kTab = WHERE;
  $('#keep').hidden = false;
  drawKeep();
  $('#kbody').scrollTop = 0;
  if (WHERE === 'link' && !dl_)
    Promise.resolve(window.claude?.use?.('downloads'))
      .then(d => {
        dl_ = d || null;
        if (d && !$('#keep').hidden && !$('#kin')) drawKeep();
      })
      .catch(() => {});
}
const closeKeep = () => {
  $('#keep').hidden = true;
  if (!$('#panel').hidden) render();
};
$('#kclose').addEventListener('click', closeKeep);
$('#keep').addEventListener('click', e => {
  if (e.target.id === 'keep') return closeKeep();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.kt) {
    kTab = b.dataset.kt;
    const v = $('#kin')?.value;
    drawKeep();
    if (v) $('#kin').value = v;
    return;
  }
  const k = b.dataset.k;
  if (k === 'file') fileOut();
  if (k === 'code') codeOut();
  if (k === 'new') codeOut(newest()?.n);
  if (k === 'pick') $('#kfile').click();
  if (k === 'paste') {
    kPaste = !kPaste;
    kMsg = kCode = '';
    drawKeep();
    $('#kin')?.focus();
  }
  if (k === 'load') {
    const v = $('#kin').value;
    v.trim() ? bringIn(async () => v) : $('#kin').focus();
  }
});
$('#keep').addEventListener('focusin', e => {
  if (e.target.id === 'kout') e.target.select();
});
$('#kfile').addEventListener('change', e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f)
    bringIn(() => {
      if (f.size > BKMAX) throw Error('big');
      return f.text();
    });
});
for (const t of ['keydown', 'keyup'])
  addEventListener(
    t,
    e => {
      if ($('#keep').hidden) return;
      e.stopPropagation();
      if (t === 'keydown' && e.key === 'Escape') closeKeep();
    },
    true
  );
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('[data-keep]')) {
      e.stopPropagation();
      audioOn();
      openKeep();
    }
  },
  true
);
const IB = '<button class="ibt" data-keep aria-label="How to keep your saves safe">i</button>';
{
  const v0 = VIEW.saves;
  VIEW.saves = () =>
    v0()
      .replace('<h2>Bonfire</h2>', `<div class="ph"><h2>Bonfire</h2>${IB}</div>`)
      .replace(
        '<div class="sls">',
        '<p><small>Saves stay on this device. Tap the <b class="ib_">i</b> to back them up or move them.</small></p><div class="sls">'
      );
}
{
  const p0 = TP.play;
  TP.play = () =>
    p0().replace(
      'Every faction keeps a fire burning in its yard.</p>',
      'Every faction keeps a fire burning in its yard.</p><p>Saves stay in this browser on this device. Tap the <b class="ib_">i</b> on the title screen or in the bonfire window to back them up or move them.</p>'
    );
}

/* ---------- the studio card ---------- */
let splT = 0;
function endSplash() {
  endCover(1);
  const s = $('#splash');
  if (!s || s.dataset.end) return;
  s.dataset.end = 1;
  clearTimeout(splT);
  s.classList.add('bye');
  setTimeout(
    () => {
      s.remove();
      PF = null;
    },
    calm ? 0 : 420
  );
}
let musLive = 0;
for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend'])
  addEventListener(
    e,
    () => {
      if (e === 'pointerdown') musLive = !!MU;
      if (SET.music !== 0 && AC?.state !== 'running' && document.body.className !== 'play') audioOn();
    },
    true
  ); // sound can only wake on a real press, so the first one of any kind does it
{
  const s = $('#splash');
  s.addEventListener('click', endSplash);
  addEventListener(
    'keydown',
    e => {
      if ($('#splash') && !$('#splash').dataset.end) {
        e.preventDefault();
        e.stopImmediatePropagation();
        endSplash();
      }
    },
    true
  );
  endCover.then(() => {
    splT = setTimeout(endSplash, calm ? 2200 : 4300);
  });
}
mend();
