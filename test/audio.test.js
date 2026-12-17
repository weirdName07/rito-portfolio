import test from "node:test";
import assert from "node:assert/strict";
import { includeAsset } from "../server/build-assets.js";
import { createPlaylist, nightShift } from "../server/music.js";

test("the private catalog only lists files that exist and keeps playback order", () => {
  const all = createPlaylist("/music/");
  assert.deepEqual(all.map(item => item.id),
    ["wnba", "hours-in-silence", "3am-on-glenwood", "delilah", "adore-u"]);
  for (const track of all) assert.equal(track.source, "/music/" + track.id + ".mp3");
  assert.deepEqual(createPlaylist("/music", id => id === "adore-u"), [all[4]]);
  assert.deepEqual(createPlaylist("/music", () => false), [nightShift]);
});

test("a default production build only includes the portfolio instrumental", () => {
  assert.deepEqual(createPlaylist(), [nightShift]);
  for (const { source } of createPlaylist("/music")) assert.equal(includeAsset(source), false);
  assert.equal(includeAsset("music/new.MP3"), false);
  assert.equal(includeAsset("music/night-shift.mp3"), true);
  assert.equal(includeAsset("files/resume-DA.pdf"), true);
  assert.equal(includeAsset(".DS_Store"), false);
});

test("an external catalog supports full MP3s without a preview endpoint", () => {
  const [track] = createPlaylist("https://assets.example.org/catalog/");
  assert.equal(track.source, "https://assets.example.org/catalog/wnba.mp3");
  assert.ok(!("sample" in track));
});
