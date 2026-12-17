import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import { includeAsset } from "../server/build-assets.js";
import { createPlaylist } from "../server/music.js";

test("the development catalog only lists files that exist and keeps playback order", () => {
  const all = createPlaylist("/music/");
  assert.deepEqual(all.map(item => item.id),
    ["wnba", "hours-in-silence", "3am-on-glenwood", "delilah", "adore-u"]);
  for (const track of all) assert.equal(track.source, "/music/" + track.id + ".mp3");
  assert.deepEqual(createPlaylist("/music", id => id === "adore-u"), [all[4]]);
  assert.deepEqual(createPlaylist("/music", () => false), []);
});

test("each track keeps its album artwork across local and hosted playback", () => {
  const covers = createPlaylist("/music").map(track => track.cover);
  assert.ok(covers.every(url => url?.startsWith("https://")));
  assert.equal(new Set(covers).size, 4);
  assert.equal(covers[1], covers[2]); // Both tracks are from Her Loss.
  assert.deepEqual(createPlaylist("https://assets.example.org/catalog").map(track => track.cover), covers);
});

test("the build includes every catalog file and excludes other MP3s", () => {
  for (const { source } of createPlaylist("/music")) {
    const file = join("public", source);
    assert.equal(includeAsset(file), true);
    assert.ok(statSync(file).size > 0);
  }
  assert.equal(includeAsset("public/music/new.MP3"), false);
  assert.equal(includeAsset("public/other/wnba.mp3"), false);
  assert.equal(includeAsset("files/resume-DA.pdf"), true);
  assert.equal(includeAsset(".DS_Store"), false);
});

test("an external catalog supports full MP3s without a preview endpoint", () => {
  const [track] = createPlaylist("https://assets.example.org/catalog/");
  assert.equal(track.source, "https://assets.example.org/catalog/wnba.mp3");
  assert.ok(!("sample" in track));
});
