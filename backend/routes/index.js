import * as store from "../store.js";
import * as queue from "../queue.js";
import { parseListQuery, listKey } from "../lib/parseQuery.js";

function handleGetList(req, res, getList) {
  const { page, limit, filter } = parseListQuery(req.query);
  const key = listKey(getList === store.getAvailableIds ? "items" : "selected", page, limit, filter);
  queue.scheduleGet(
    key,
    { page, limit, filter, res },
    (s, arg) => {
      const list = getList();
      const data = store.getPaginated(list, arg.page, arg.limit, arg.filter);
      arg.res.json(data);
    },
    store
  );
}

function parseIdsBody(body) {
  if (Array.isArray(body)) return body;
  if (body?.ids && Array.isArray(body.ids)) return body.ids;
  if (body?.id != null) return [body.id];
  return [];
}

export function registerRoutes(app) {
  app.get("/api/items", (req, res) => handleGetList(req, res, store.getAvailableIds));

  app.get("/api/selected", (req, res) => handleGetList(req, res, store.getSelectedOrder));

  app.get("/api/selected/order", (req, res) => {
    queue.scheduleGet(
      "selected:order",
      { res },
      (s, arg) => arg.res.json({ order: [...store.getSelectedOrder()] }),
      store
    );
  });

  app.post("/api/items", (req, res) => {
    const ids = parseIdsBody(req.body);
    if (ids.length === 0) {
      res.status(400).json({ error: "ids required" });
      return;
    }
    const allIds = store.getAllIds();
    const alreadyInPool = ids.filter((id) => allIds.has(Number(id))).length;
    const toAdd = ids.filter((id) => !allIds.has(Number(id)));
    if (toAdd.length) queue.scheduleAdd(toAdd, store);
    res.status(202).json({ queued: toAdd.length, alreadyInPool });
  });

  app.put("/api/selected", (req, res) => {
    const order = Array.isArray(req.body) ? req.body : req.body?.order;
    if (!order || !Array.isArray(order)) {
      res.status(400).json({ error: "order array required" });
      return;
    }
    queue.scheduleSetOrder(order.map(Number), store);
    res.status(202).json({ ok: true });
  });

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
}
