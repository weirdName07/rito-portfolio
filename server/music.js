import { env } from "node:process";

const songs = [
  ["wnba", "WNBA", "Drake"],
  ["hours-in-silence", "Hours In Silence", "Drake & 21 Savage"],
  ["3am-on-glenwood", "3AM on Glenwood", "21 Savage"],
  ["delilah", "Delilah (pull me out of this)", "Fred again.. & Delilah Montagu"],
  ["adore-u", "adore u", "Fred again.. & Obongjayar"],
];

export function createPlaylist(base, available = () => true) {
  const root = base?.trim().replace(/\/+$/, "");
  if (!root) return [];
  return songs.filter(([id]) => available(id)).map(([id, name, artist]) => ({
    id, name, artist, source: root + "/" + id + ".mp3",
  }));
}

export const playlist = createPlaylist(env.PORTFOLIO_MUSIC_BASE);
