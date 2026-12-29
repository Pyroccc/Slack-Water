// Slack Water: the few tools every other file leans on. Loaded first.

/* ---------- hooks ---------- */
// A step of the game that other files can add to without replacing it.
//
//   const stepWorld = hookable(function stepWorld(dt) { ... });
//   stepWorld.after(dt => growWeeds(dt));     // runs once the step is done, in the order added
//   stepWorld.before(() => { wind = 0; });    // runs first, the latest addition before the earlier ones
//
// Hooks get the same arguments as the step. Anything that has to change the arguments, or skip the step,
// still wraps the function itself; see "Overrides" in the README.
function hookable(base) {
  const before = [],
    after = [];
  const step = (...args) => {
    for (const hook of before) hook(...args);
    base(...args);
    for (const hook of after) hook(...args);
  };
  step.before = hook => {
    before.unshift(hook);
  };
  step.after = hook => {
    after.push(hook);
  };
  return step;
}

/* ---------- errors ---------- */
// For the places where one failure must not stop the game (a missing sound, a picture that will not decode).
// Nothing is thrown away: the first of each kind goes to the console, and all of them are counted for the tests.
const OOPS = new Map();
function oops(error, where) {
  const key = `${where}: ${error?.message ?? error}`;
  OOPS.set(key, (OOPS.get(key) || 0) + 1);
  if (OOPS.get(key) === 1) console.warn('[slack water]', key);
}

/* ---------- what the browser remembers ---------- */
// Private windows and full disks refuse storage. The game carries on; it just forgets.
const store = {
  get(key, fallback = null) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (e) {
      oops(e, `reading ${key}`);
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      oops(e, `saving ${key}`);
      return false;
    }
  },
  getText(key, fallback = '') {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch (e) {
      oops(e, `reading ${key}`);
      return fallback;
    }
  },
  setText(key, text) {
    try {
      localStorage.setItem(key, text);
      return true;
    } catch (e) {
      oops(e, `saving ${key}`);
      return false;
    }
  }
};
const saveSettings = () => store.set('slackwater-set', SET);
