// Slack Water: every keyboard and mouse control, what it is bound to, and how to say its name.
const KSTORE = 'slackwater-keys',
  KACT = [
    [
      'Moving',
      [
        ['up', 'Up', ['KeyW', 'ArrowUp']],
        ['down', 'Down', ['KeyS', 'ArrowDown']],
        ['left', 'Left', ['KeyA', 'ArrowLeft']],
        ['right', 'Right', ['KeyD', 'ArrowRight']],
        ['run', 'Run (hold)', ['ShiftLeft', 'ShiftRight']],
        ['walk', 'Walk quietly (hold)', ['KeyZ', '']]
      ]
    ],
    [
      'Fighting',
      [
        ['fire', 'Fire (hold)', ['Mouse0', '']],
        ['stance', 'Shooting stance (on, off)', ['KeyC', '']],
        ['aim', 'Shooting stance (hold)', ['', '']],
        ['dash', 'Parry, or run to cover in stance', ['Space', '']],
        ['reload', 'Reload or clear a jam', ['KeyR', '']],
        ['ammo', 'Swap ammo type', ['KeyB', '']],
        ['swap', 'Swap guns', ['KeyF', 'Wheel']],
        ['melee', 'Melee (twice to parry)', ['Mouse2', 'KeyV']],
        ['strafe', 'Strafe', ['KeyX', '']],
        ['scrap', 'Throw scrap', ['KeyQ', 'Mouse1']]
      ]
    ],
    [
      'Doing things',
      [
        ['use', 'Use, open, talk, take all', ['KeyE', '']],
        ['lamp', 'Flashlight', ['KeyL', '']],
        ['heal', 'Quick heal', ['KeyH', '']],
        ['q1', 'Quick slot 1', ['Digit1', '']],
        ['q2', 'Quick slot 2', ['Digit2', '']],
        ['q3', 'Quick slot 3', ['Digit3', '']],
        ['q4', 'Quick slot 4', ['Digit4', '']],
        ['q5', 'Quick slot 5', ['Digit5', '']]
      ]
    ],
    [
      'Screens',
      [
        ['pack', 'Pack', ['Tab', 'KeyI']],
        ['map', 'Map', ['KeyM', '']],
        ['jobs', 'Tasks', ['KeyJ', '']],
        ['make', 'Crafting', ['KeyK', '']],
        ['body', 'Body and skills', ['KeyP', '']],
        ['folk', 'Factions', ['KeyO', '']]
      ]
    ]
  ];
const KDEF = Object.fromEntries(KACT.flatMap(g => g[1]).map(([a, , d]) => [a, d]));
let KB = {};
{
  let s = {};
  s = store.get(KSTORE, {});
  for (const a in KDEF)
    KB[a] = Array.isArray(s[a]) ? [0, 1].map(i => (typeof s[a][i] === 'string' ? s[a][i] : '')) : [...KDEF[a]];
}
{
  // the first layout had stance on the right button: anyone who never changed those keys gets the new one
  const was = { aim: ['Mouse2', ''], stance: ['KeyC', ''], melee: ['KeyV', 'Mouse3'] },
    same = a => KB[a][0] === was[a][0] && KB[a][1] === was[a][1];
  if (Object.keys(was).every(same)) for (const a in was) KB[a] = [...KDEF[a]];
}
{
  // Ctrl used to be the stance key. Ctrl and W together shut the window, which looked just like a crash on the way to cover
  const k = KB.stance.indexOf('ControlLeft');
  if (k >= 0 && !store.get('slackwater-ctrl', 0)) {
    KB.stance = [KB.stance[1 - k] || 'KeyC', ''];
    store.set(KSTORE, KB);
  }
  store.set('slackwater-ctrl', 1);
}
const keepKeys = () => {
  store.set(KSTORE, KB);
};
const KNAME = {
  Mouse0: 'Left mouse',
  Mouse1: 'Middle mouse',
  Mouse2: 'Right mouse',
  Mouse3: 'Mouse 4',
  Mouse4: 'Mouse 5',
  Wheel: 'Mouse wheel',
  ShiftLeft: 'Shift',
  ShiftRight: 'Right Shift',
  ControlLeft: 'Ctrl',
  ControlRight: 'Right Ctrl',
  AltLeft: 'Alt',
  AltRight: 'Right Alt',
  ArrowUp: 'Up arrow',
  ArrowDown: 'Down arrow',
  ArrowLeft: 'Left arrow',
  ArrowRight: 'Right arrow',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backslash: '\\',
  CapsLock: 'Caps Lock',
  PageUp: 'Page Up',
  PageDown: 'Page Down'
};
const codeName = c => (!c ? '' : KNAME[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num '));
const kn = a => codeName(KB[a]?.[0] || KB[a]?.[1]) || 'no key set'; // what to call the key for something
const kx = s => s.replace(/\{(\w+)\}/g, (_, a) => kn(a)); // "Press {use}" reads with whatever it is bound to
const actsOf = c => (c ? Object.keys(KB).filter(a => KB[a].includes(c)) : []);
const keyCode = e =>
  e.code ||
  (/^[a-z]$/i.test(e.key)
    ? 'Key' + e.key.toUpperCase()
    : /^\d$/.test(e.key)
      ? 'Digit' + e.key
      : e.key === ' '
        ? 'Space'
        : e.key);
