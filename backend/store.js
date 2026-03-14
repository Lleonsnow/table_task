const MIN_ID = 1;
const MAX_ID = 1_000_000;

const allIds = new Set();
for (let i = MIN_ID; i <= MAX_ID; i++) allIds.add(i);

const selectedOrder = [];

export function getAllIds() {
  return allIds;
}

export function getSelectedOrder() {
  return selectedOrder;
}

export function getAvailableIds() {
  const sel = new Set(selectedOrder);
  return [...allIds].filter((id) => !sel.has(id)).sort((a, b) => a - b);
}

export function addIds(ids) {
  const added = [];
  for (const id of ids) {
    const n = Number(id);
    if (Number.isInteger(n) && n >= 1 && !allIds.has(n)) {
      allIds.add(n);
      added.push(n);
    }
  }
  return added;
}

export function setSelectedOrder(order) {
  selectedOrder.length = 0;
  const valid = order.filter((id) => allIds.has(id));
  selectedOrder.push(...valid);
}

export function getPaginated(list, page, limit, filter) {
  let arr = [...list];
  if (filter != null && filter !== "") {
    const f = String(filter).trim();
    if (f) {
      const num = parseInt(f, 10);
      if (!Number.isNaN(num)) {
        arr = arr.filter((id) => id === num || String(id).includes(f));
      } else {
        arr = arr.filter((id) => String(id).includes(f));
      }
    }
  }
  arr.sort((a, b) => a - b);
  const start = (page - 1) * limit;
  return {
    items: arr.slice(start, start + limit),
    total: arr.length,
    page,
    limit,
  };
}
