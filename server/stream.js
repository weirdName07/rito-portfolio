import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cwd, env } from "node:process";
import { unseal } from "./audio-codec.js";
import { playlist } from "./music.js";

export function musicKey() {
  const key = env.PORTFOLIO_MUSIC_KEY;
  return /^[a-f0-9]{64}$/i.test(key) ? Buffer.from(key, "hex") : null;
}

// Use a separate signing key so a copied stream URL alone cannot start a session.
function signature(key, token) {
  const signingKey = hkdfSync("sha256", key, "", "portfolio-playback", 32);
  return createHmac("sha256", signingKey).update(token).digest("hex");
}

export function playerCookie(key, secure) {
  const expiry = String(Date.now() + 24 * 60 * 60 * 1000);
  return "portfolio_player=" + expiry + "." + signature(key, expiry) +
    "; Path=/api/portfolio; HttpOnly; SameSite=Strict" + (secure ? "; Secure" : "");
}

function validSession(key, cookie) {
  const match = /(?:^|;\s*)portfolio_player=(\d{13})\.([a-f0-9]{64})(?:;|$)/.exec(cookie);
  return !!match && Number(match[1]) > Date.now() &&
    timingSafeEqual(Buffer.from(match[2]), Buffer.from(signature(key, match[1])));
}

export function byteRange(value, size) {
  if (!value) return [0, size - 1];
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start <= end ? [start, end] : null;
}

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
};

// Anonymous playback is public. Discourage hotlinks and address-bar downloads.
export async function streamTrack(request, id) {
  const key = musicKey();
  if (!key || !playlist.some(track => track.id === id)) return new Response(null, { status: 404, headers });
  const site = request.headers.get("sec-fetch-site");
  const destination = request.headers.get("sec-fetch-dest");
  const cookie = request.headers.get("cookie") || "";
  if ((site && site !== "same-origin") || (destination && destination !== "audio") ||
      !validSession(key, cookie)) {
    return new Response(null, { status: 403, headers });
  }
  try {
    const file = await readFile(join(cwd(), "server", "audio", id + ".enc"));
    const size = file.length - 28;
    const range = request.headers.get("range");
    const bounds = byteRange(range, size);
    if (!bounds) return new Response(null, {
      status: 416, headers: { ...headers, "Content-Range": "bytes */" + size },
    });
    const [start, end] = bounds;
    const audio = unseal(id, file, key).subarray(start, end + 1);
    return new Response(new Blob([audio]).stream(), {
      status: range ? 206 : 200,
      headers: {
        ...headers,
        "Content-Type": "audio/mpeg",
        "Content-Disposition": "inline",
        "Accept-Ranges": "bytes",
        "Content-Length": String(audio.length),
        ...(range && { "Content-Range": "bytes " + start + "-" + end + "/" + size }),
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
