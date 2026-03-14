const ADD_FLUSH_MS = 10_000;
const GET_FLUSH_MS = 1_000;

const addPending = new Map();
let addTimer = null;
let orderPending = null;
const getPending = new Map();
let getTimer = null;

function flushAdd(store) {
  addTimer = null;
  if (addPending.size === 0) return;
  const all = [];
  for (const v of addPending.values()) all.push(...(Array.isArray(v) ? v : [v]));
  addPending.clear();
  const unique = [...new Set(all.map(Number).filter((n) => Number.isInteger(n) && n >= 1))];
  if (unique.length) store.addIds(unique);
}

function flushGet(store) {
  getTimer = null;
  if (orderPending) {
    store.setSelectedOrder(orderPending);
    orderPending = null;
  }
  for (const { handler, arg } of getPending.values()) handler(store, arg);
  getPending.clear();
}

export function scheduleAdd(idOrIds, store) {
  const k = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
  const key = [...new Set(k.map(Number))].sort((a, b) => a - b).join(",");
  if (addPending.has(key)) return;
  addPending.set(key, k);
  if (!addTimer) addTimer = setTimeout(() => flushAdd(store), ADD_FLUSH_MS);
}

export function scheduleGet(key, arg, handler, store) {
  if (getPending.has(key)) return;
  getPending.set(key, { handler, arg });
  if (!getTimer) getTimer = setTimeout(() => flushGet(store), GET_FLUSH_MS);
}

export function scheduleSetOrder(order, store) {
  orderPending = order;
  if (!getTimer) getTimer = setTimeout(() => flushGet(store), GET_FLUSH_MS);
}
