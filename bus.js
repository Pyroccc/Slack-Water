// Slack Water: the event bus. Play says what happened; whoever cares is listening. Saying it never waits, never answers and never throws.
const eventBus = {
  L: new Map(),
  on(name, f) {
    if (!this.L.has(name)) this.L.set(name, new Set());
    this.L.get(name).add(f);
  },
  off(name, f) {
    this.L.get(name)?.delete(f);
  },
  emit(name, data) {
    for (const f of this.L.get(name) || [])
      try {
        f(data);
      } catch (e_) {
        oops(e_, 'bus ' + name);
      }
  }
};
