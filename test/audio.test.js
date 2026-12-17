import test from "node:test";
import assert from "node:assert/strict";
import api from "../api/portfolio.js";
import { wavResponse } from "../server/wav.js";

test("the music catalog uses local audio paths and only accepts track IDs", async () => {
  const root = "https://example.org/api/portfolio?view=";
  const { tracks } = await (await api.fetch(new Request(root + "music"))).json();
  assert.equal(tracks.length, 5);
  for (const track of tracks) {
    assert.equal(track.sample, "/api/portfolio?view=audio&track=" + track.id);
  }
  assert.equal((await api.fetch(new Request(root + "audio&track=unlisted"))).status, 404);
  assert.equal((await api.fetch(new Request(root + "audio&track=wnba", {
    headers: { Range: "bytes=0-12,20-30" },
  }))).status, 416);
});

test("WAV playback accepts byte ranges and rejects invalid offsets", async () => {
  const audio = new Uint8Array([1, 2, 3, 4]);
  const response = wavResponse(audio, "bytes=1-2");
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 1-2/4");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [2,3]);
  assert.equal(wavResponse(audio, "bytes=8-").status, 416);
  assert.equal(wavResponse(audio, null).status, 200);
});
