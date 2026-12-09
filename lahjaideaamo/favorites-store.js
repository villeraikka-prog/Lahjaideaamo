/* One backwards-compatible favourite list for the finder and gift guides. */
function createFavoritesStore({getStorage, eventTarget} = {}) {
  const key = 'lahjaideaamo.suosikit.v1';
  const storage = getStorage || (() => window.localStorage);
  const target = eventTarget || (typeof window !== 'undefined' ? window : null);
  const listeners = new Set();
  const pending = new Map();
  const isId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,119}$/.test(id);
  const clean = value => Array.isArray(value) ? [...new Set(value.filter(isId))] : [];
  let ids = [];
  let canStore = true;

  function get() { return {ids: [...ids], canStore, pending: pending.size}; }
  function read() {
    const raw = storage().getItem(key);
    try { return clean(JSON.parse(raw || '[]')); }
    catch { return []; } // Malformed data does not disable an otherwise usable store.
  }
  function applyChanges(latest) {
    const next = new Set(latest);
    for (const [id, saved] of pending) {
      if (saved) next.add(id);
      else next.delete(id);
    }
    return [...next];
  }
  function notify(reason, change = {}) {
    const state = {...get(), reason, ...change};
    for (const listener of listeners) {
      try { listener({...state, ids: [...state.ids]}); }
      catch { /* One view must not prevent the remaining views from updating. */ }
    }
    return state;
  }
  function refresh(reason = 'refresh') {
    try {
      ids = applyChanges(read());
      canStore = pending.size === 0;
    } catch { canStore = false; }
    return notify(reason);
  }
  function set(id, saved) {
    if (!isId(id)) return {...get(), id: null, saved: false, invalid: true};
    const wanted = Boolean(saved);
    pending.set(id, wanted);
    let latest = ids;
    try { latest = read(); } catch { /* Retain this page's list when access is blocked. */ }
    ids = applyChanges(latest);
    try {
      storage().setItem(key, JSON.stringify(ids));
      pending.clear();
      canStore = true;
    } catch { canStore = false; }
    return notify('local', {id, saved: wanted});
  }
  function toggle(id) {
    // Merge another tab's changes before deciding which state to toggle to.
    try { ids = applyChanges(read()); } catch { /* Keep current memory state. */ }
    return set(id, !ids.includes(id));
  }
  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  try { ids = read(); } catch { canStore = false; }
  target?.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    try { if (event.storageArea && event.storageArea !== storage()) return; }
    catch { return; }
    refresh('storage');
  });
  target?.addEventListener('pageshow', () => refresh('pageshow'));
  return {key, get, set, toggle, subscribe, refresh};
}

if (typeof window !== 'undefined' && !window.LahjaFavorites) window.LahjaFavorites = createFavoritesStore();
if (typeof module !== 'undefined') module.exports = {createFavoritesStore};
