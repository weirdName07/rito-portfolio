import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import api from "../api/portfolio.js";

// Serve the same Web Request handler in dev, production preview and Vercel.
function mount(server) {
  server.middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
    if (url.pathname !== "/api/portfolio") return next();
    try {
      const controller = new AbortController();
      res.once('close', () => { if (!res.writableEnded) controller.abort(); });
      const request = new Request(url, {
        signal: controller.signal,
        method: req.method,
        headers: req.headers,
        body: req.method === "POST" ? req : undefined,
        duplex: "half",
      });
      const response = await api.fetch(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body) await pipeline(Readable.fromWeb(response.body), res);
      else res.end();
    } catch (error) {
      if (!res.destroyed) next(error);
    }
  });
}

export default {
  name: "portfolio-api",
  configureServer: mount,
  configurePreviewServer: mount,
};
