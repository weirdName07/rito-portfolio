// A bounded, per-instance backstop for the routes that do external work.
// No client identifiers are persisted or sent to analytics.
export function createLimit(max, interval = 60000, capacity = 2048) {
  const clients = new Map();
  return (client, now = Date.now()) => {
    let entry = clients.get(client);
    if (!entry || entry.until <= now) {
      if (clients.size >= capacity) clients.delete(clients.keys().next().value);
      entry = { until: now + interval, count: 0 };
      clients.set(client, entry);
    }
    return ++entry.count <= max;
  };
}
const limits = {
  news: createLimit(30), ask: createLimit(12), audio: createLimit(180), preview: createLimit(30), terminal: createLimit(120), issue: createLimit(12),
};
export function allowed(request, view) {
  if (!Object.hasOwn(limits, view)) return true;
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return limits[view](ip || "local");
}
