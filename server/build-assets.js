import { cwd } from "node:process";
import { cpSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { createPlaylist } from "./music.js";

const publicDir = join(cwd(), "public");
const musicFiles = new Set(createPlaylist("/music").map(track => join(publicDir, track.source)));

// Only the five catalog entries are public, even if more MP3s exist locally.
export function includeAsset(path) {
  return basename(path) !== ".DS_Store" &&
    (extname(path).toLowerCase() !== ".mp3" || musicFiles.has(resolve(path)));
}

export default {
  name: "portfolio-public-assets",
  apply: "build",
  config: () => ({ build: { copyPublicDir: false } }),
  writeBundle({ dir }) {
    cpSync(publicDir, dir, { recursive: true, filter: includeAsset });
  },
};
