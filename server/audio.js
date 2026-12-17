import { tracks } from "./music.js";

// Only serve catalog previews. Visitors cannot choose a remote host or path.
export async function audioResponse(id, request) {
  const track = tracks.find(item => item.id === id);
  if (!track) return new Response(null, { status: 404 });
  const range = request.headers.get("range");
  const wav = new URL(request.url).searchParams.get("format") === "wav";
  if (range && !/^bytes=(?:\d{1,9}-\d{0,9}|-\d{1,9})$/.test(range)) {
    return new Response(null, { status: 416 });
  }
  try {
    const upstream = await fetch(track.sample, {
      headers: range && !wav ? { Range: range } : {},
      signal: AbortSignal.timeout(7000),
    });
    if (![200, 206].includes(upstream.status) || !upstream.headers.get("content-type")?.startsWith("audio/")) {
      await upstream.body?.cancel();
      return new Response(null, { status: upstream.status === 416 ? 416 : 502 });
    }
    if (wav) {
      const { asWav, wavResponse } = await import("./wav.js");
      return wavResponse(await asWav(upstream), range);
    }
    // These AAC previews arrive labelled audio/x-m4p. Serve their MP4 container
    // type and preserve range responses so browser players can seek.
    const headers = new Headers({
      "Content-Type": "audio/mp4", "Cache-Control": "private, no-store", "Accept-Ranges": "bytes",
    });
    for (const name of ["content-length", "content-range"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return new Response(null, { status: 502 });
  }
}
