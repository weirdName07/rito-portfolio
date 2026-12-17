import { existsSync } from "node:fs";
import { join } from "node:path";
import { createPlaylist } from "./music.js";
import api from "../api/portfolio.js";

// Run the same Web Request handler in Vite dev and preview as in production.
function mount(server, local = false) {
  server.middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname !== "/api/portfolio") return next();
    try {
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        body: req.method === "POST" ? req : undefined,
        duplex: "half",
      });
      const localMusic = local && req.method === "GET" && url.searchParams.get("view") === "music";
      const response = localMusic
        ? Response.json({ tracks: createPlaylist("/music", id => existsSync(join(server.config.publicDir, "music", id + ".mp3"))) },
          { headers: { "Cache-Control": "no-store" } })
        : await api.fetch(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(new Uint8Array(await response.arrayBuffer()));
    } catch (error) {
      next(error);
    }
  });
}

export default {
  name: "portfolio-api",
  configureServer: server => mount(server, true),
  configurePreviewServer: mount,
};
