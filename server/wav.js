import { Buffer } from "node:buffer";
import decode from "@audio/decode-aac";

// A 30 s stereo PCM preview at 32 kHz stays below 4 MB. Decode only for
// browsers without working AAC support, keeping the result in this request.
export async function asWav(upstream) {
  const { channelData, sampleRate } = await decode(await upstream.arrayBuffer());
  const rate = 32000;
  const step = sampleRate / rate;
  const count = Math.min(Math.floor(channelData[0].length / step), 31 * rate);
  const wav = Buffer.alloc(44 + count * 4);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  for (let channel = 0; channel < 2; channel++) {
    const input = channelData[channel] || channelData[0];
    for (let i = 0; i < count; i++) {
      const index = Math.floor(i * step);
      const fraction = i * step - index;
      const sample = input[index] * (1 - fraction) + (input[index + 1] || 0) * fraction;
      wav.writeInt16LE(Math.round(Math.min(1, Math.max(-1, sample)) * 32767), 44 + 4 * i + channel * 2);
    }
  }
  return wav;
}

export function wavResponse(wav, range) {
  const headers = new Headers({
    "Content-Type": "audio/wav", "Accept-Ranges": "bytes", "Cache-Control": "private, no-store",
  });
  const [from, to] = range ? range.slice(6).split("-") : ["0", ""];
  const start = from ? Number(from) : Math.max(0, wav.length - Number(to));
  const end = from && to ? Math.min(wav.length - 1, Number(to)) : wav.length - 1;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + wav.length } });
  if (range) headers.set("Content-Range", "bytes " + start + "-" + end + "/" + wav.length);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(wav.subarray(start, end + 1), { status: range ? 206 : 200, headers });
}
