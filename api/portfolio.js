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
    if (request.method === "GET") {
      const params = new URL(request.url).searchParams;
      const view = params.get("view");
      if (view === "preview") return json(await linkPreview(params.get("site")));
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
      if (view === "gallery") return json({ photos: [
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
    const tooLarge = () => json({ error: "Request too large" }, 413);
    if (Number(request.headers.get("content-length")) > MAX_BYTES) return tooLarge();

    let body;
    try {
      const bytes = new Uint8Array(MAX_BYTES);
      let length = 0;
      for await (const chunk of request.body) {
        if (length + chunk.length > MAX_BYTES) return tooLarge();
        bytes.set(chunk, length);
        length += chunk.length;
      }
      body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)));
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    const { command, cwd = "/" } = body ?? {};
    if (typeof command !== "string" || !command.trim() || command.length > 256 ||
        typeof cwd !== "string" || cwd.length > 128 || /[\p{Cc}]/u.test(command + cwd)) {
      return json({ error: "Expected a single command of up to 256 characters" }, 400);
    }
    return json(runCommand(command, cwd));
  },
};
