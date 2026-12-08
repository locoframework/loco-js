// Callbacks waiting for notifications: identity -> key -> Set. A record is
// keyed by its id, a whole class by CLASS.
const registry = new Map();
const CLASS = Symbol("class");

const callbacks = (identity, key) =>
  registry.get(identity)?.get(key) ?? new Set();

const subscribe = ({ to, with: fn }) => {
  const identity = to.getIdentity();
  const key = typeof to === "function" ? CLASS : String(to.id);
  if (!registry.has(identity)) registry.set(identity, new Map());
  const byKey = registry.get(identity);
  if (!byKey.has(key)) byKey.set(key, new Set());
  const fns = byKey.get(key);
  if (fns.has(fn)) return () => {};
  fns.add(fn);
  return () => fns.delete(fn);
};

// copies, so a callback can unsubscribe while being notified
const forRecord = (identity, id) => [...callbacks(identity, String(id))];
const forClass = (identity) => [...callbacks(identity, CLASS)];

export { subscribe, forRecord, forClass };
