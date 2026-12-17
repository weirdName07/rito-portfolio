import api from "../api/portfolio.js";

// Run the same Web Request handler in Vite dev and preview as in production.
function mount(server) {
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
      const response = await api.fetch(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(new Uint8Array(await response.arrayBuffer()));
    } catch (error) {
      next(error);
    }
  });
}

export default {
  name: "portfolio-api",
  configureServer: mount,
  configurePreviewServer: mount,
};
