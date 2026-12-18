import { Buffer } from "node:buffer";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Each track has its own random nonce. Authenticate its ID along with the bytes.
export function seal(id, audio, key) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(Buffer.from(id));
  const encrypted = Buffer.concat([cipher.update(audio), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), encrypted]);
}

export function unseal(id, file, key) {
  const cipher = createDecipheriv("aes-256-gcm", key, file.subarray(0, 12));
  cipher.setAAD(Buffer.from(id));
  cipher.setAuthTag(file.subarray(12, 28));
  return Buffer.concat([cipher.update(file.subarray(28)), cipher.final()]);
}
