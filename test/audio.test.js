import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { statSync } from "node:fs";
import { includeAsset } from "../server/build-assets.js";
import { playlist } from "../server/music.js";
import { byteRange } from "../server/stream.js";
import { seal, unseal } from "../server/audio-codec.js";

test("catalog only references the stream endpoint and ships no static audio", () => {
  assert.deepEqual(playlist.map(item => item.id),
    ["wnba", "hours-in-silence", "3am-on-glenwood", "delilah", "adore-u"]);
  for (const { id, source, cover } of playlist) {
    assert.equal(source, "/api/portfolio?view=audio&track=" + id);
    assert.ok(cover.startsWith("https://"));
    assert.ok(statSync("server/audio/" + id + ".enc").size > 28);
  }
  assert.equal(new Set(playlist.map(t => t.cover)).size, 4);
  assert.equal(playlist[1].cover, playlist[2].cover);
  for (const path of ["public/music/wnba.mp3", "music/new.MP3", "server/audio/wnba.enc", ".DS_Store"]) {
    assert.equal(includeAsset(path), false);
  }
  assert.equal(includeAsset("files/resume-DA.pdf"), true);
});

test("authenticated audio rejects corruption, swapped tracks and the wrong key", () => {
  const bytes = randomBytes(1000);
  const key = randomBytes(32);
  const packed = seal("one", bytes, key);
  assert.deepEqual(unseal("one", packed, key), bytes);
  assert.throws(() => unseal("two", packed, key));
  assert.throws(() => unseal("one", packed, randomBytes(32)));
  packed[100] ^= 1;
  assert.throws(() => unseal("one", packed, key));
});

test("playback accepts partial, open-ended and suffix ranges and rejects invalid ranges", () => {
  assert.deepEqual(byteRange(null, 500), [0, 499]);
  assert.deepEqual(byteRange("bytes=100-300", 500), [100, 300]);
  assert.deepEqual(byteRange("bytes=250-", 500), [250, 499]);
  assert.deepEqual(byteRange("bytes=100-501", 500), [100, 499]);
  assert.deepEqual(byteRange("bytes=-22", 500), [478, 499]);
  for (const bad of ["bytes=-", "bytes=500-", "bytes=2-1", "bytes=1-2,4-5", "bytes=-0"]) {
    assert.equal(byteRange(bad, 500), null);
  }
});
