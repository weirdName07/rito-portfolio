import { env } from "node:process";
import { news } from "../server/world.js";
import economies from "../server/economies.json" with { type:"json" };
import { ask } from "../server/ask.js";
import { allowed } from "../server/limits.js";
import { studio } from "../server/studio.js";
import { musicKey, playerCookie, streamTrack } from "../server/stream.js";
import { linkPreview } from "../server/link-preview.js";
import { playlist } from "../server/music.js";
import { article } from "../server/reading.js";
import { profile, featured, studies } from "../server/profile.js";
import { locations, socials, gallery } from "../server/portfolio.js";
import { runCommand, welcome } from "../server/terminal.js";

const MAX_BYTES = 2048;
const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

export default {
  async fetch(request) {
    const params = new URL(request.url).searchParams;
    const view = request.method === "POST" && !["issue","ask"].includes(params.get("view")) ? "terminal" : params.get("view");
    if (!allowed(request, view)) return json({ error: "Try again in a minute." }, 429, { "Retry-After": "60" });
    if (request.method === "POST" && view === "issue") {
      const kind = params.get("kind");
      if (request.headers.get("sec-fetch-site") !== "same-origin" || !["script", "promise"].includes(kind)) {
        return json({ error: "Invalid report" }, 400);
      }
      console.error("Portfolio client error", kind);
      return new Response(null, { status: 204 });
    }
    if (request.method === "GET") {
      if (view === "world") return json(economies);
      if (view === "news") return json(await news());
      if (view === "preview") return json(await linkPreview(params.get("site")));
      if (view === "studio") return json(studio);
      if (view === "finder") return json({ locations, studies });
      if (view === "contact") return json({ profile, socials });
      if (view === "about") return json({ profile, featured });
      if (view === "audio") return streamTrack(request, params.get("track"));
      if (view === "music") {
        const key = musicKey();
        if (!key) return json({ tracks: [] });
        return json({ tracks: playlist }, 200, {
          "Set-Cookie": playerCookie(key, request.url.startsWith("https:")),
        });
      }
      if (view === "safari") return json({ article, featured, socials, profile });
      if (view === "gallery") return json({ scenes: ["sunrise", "coast", "dusk", "forest"].map(name => ({ name, url: "/scenes/" + name + ".webp" })), photos: [
        ...locations.about.children.filter(item => item.imageUrl).map(item => ({ url: item.imageUrl, name: item.name })),
        ...gallery.map(photo => ({ url: photo.img, name: "Gallery photo " + photo.id })),
      ] });
      if (view === "terminal") return json(welcome());
      return json({ error: "Unknown portfolio view" }, 400);
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, { Allow: "GET, POST" });
    }
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return json({ error: "Expected JSON" }, 415);
    }
    const limit = view === "ask" ? 24576 : MAX_BYTES;
    const tooLarge = () => json({ error: "Request too large" }, 413);
    if (Number(request.headers.get("content-length")) > limit) return tooLarge();

    let body;
    try {
      const bytes = new Uint8Array(limit);
      let length = 0;
      for await (const chunk of request.body) {
        if (length + chunk.length > limit) return tooLarge();
        bytes.set(chunk, length);
        length += chunk.length;
      }
      body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)));
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    if (view === "ask") return env.VERCEL ? json({error:"Local review only"},403) : ask(request, body);
    const { command, cwd = "/" } = body ?? {};
    if (typeof command !== "string" || !command.trim() || command.length > 256 ||
        typeof cwd !== "string" || cwd.length > 128 || /[\p{Cc}]/u.test(command + cwd)) {
      return json({ error: "Expected a single command of up to 256 characters" }, 400);
    }
    return json(runCommand(command, cwd));
  },
};
