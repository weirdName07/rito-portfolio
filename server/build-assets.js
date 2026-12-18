import { cwd } from "node:process";
import { cpSync } from "node:fs";
import { basename, extname, join } from "node:path";

export function includeAsset(path) {
  return basename(path) !== ".DS_Store" && ![".mp3", ".enc"].includes(extname(path).toLowerCase());
}

export default {
  name: "portfolio-public-assets",
  apply: "build",
  config: () => ({ build: { copyPublicDir: false } }),
  writeBundle({ dir }) {
    cpSync(join(cwd(), "public"), dir, { recursive: true, filter: includeAsset });
  },
};
