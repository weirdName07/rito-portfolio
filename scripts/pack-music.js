import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { env, loadEnvFile } from "node:process";
import { Buffer } from "node:buffer";
import { seal, unseal } from "../server/audio-codec.js";
import { playlist } from "../server/music.js";

if (existsSync(".env.local")) loadEnvFile(".env.local");
if (!env.PORTFOLIO_MUSIC_KEY) {
  env.PORTFOLIO_MUSIC_KEY = randomBytes(32).toString("hex");
  writeFileSync(".env.local", "\nPORTFOLIO_MUSIC_KEY=" + env.PORTFOLIO_MUSIC_KEY + "\n", { flag: "a", mode: 0o600 });
}
const key = Buffer.from(env.PORTFOLIO_MUSIC_KEY, "hex");
mkdirSync("server/audio", { recursive: true });
for (const { id } of playlist) {
  const bytes = readFileSync(".private/music/" + id + ".mp3");
  const path = "server/audio/" + id + ".enc";
  if (existsSync(path) && unseal(id, readFileSync(path), key).equals(bytes)) continue;
  const file = seal(id, bytes, key);
  if (!unseal(id, file, key).equals(bytes)) throw new Error("Packing failed");
  writeFileSync(path, file);
  console.log("Packed", id);
}
