const DEFAULT_PAGE_SIZE = 20;
const MAX_LIMIT = 100;

export function parseListQuery(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_PAGE_SIZE));
  const filter = query.filter != null ? String(query.filter) : "";
  return { page, limit, filter };
}

export function listKey(prefix, page, limit, filter) {
  return `${prefix}:${page}:${limit}:${filter}`;
}
