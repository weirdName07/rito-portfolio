import { env } from "node:process";

const artwork = path => "https://is1-ssl.mzstatic.com/image/thumb/" + path + "/300x300bb.jpg";
const herLoss = artwork("Music112/v4/e1/6e/6a/e16e6a89-3e6d-1936-1a9c-b51680bcd4c1/22UM1IM29132.rgb.jpg");

const songs = [
  ["wnba", "WNBA", "Drake",
    artwork("Music211/v4/62/58/98/62589807-decc-d418-eb07-5060de9a2d3e/26UMGIM63617.rgb.jpg")],
  ["hours-in-silence", "Hours In Silence", "Drake & 21 Savage", herLoss],
  ["3am-on-glenwood", "3AM on Glenwood", "21 Savage", herLoss],
  ["delilah", "Delilah (pull me out of this)", "Fred again.. & Delilah Montagu",
    artwork("Music122/v4/b0/9c/b7/b09cb72c-cca9-5d66-bc9d-a9b5e5f86b22/5054197236389.jpg")],
  ["adore-u", "adore u", "Fred again.. & Obongjayar",
    artwork("Music116/v4/7f/97/dd/7f97ddab-43e6-6e83-923a-e243d37d722c/5054197770555.jpg")],
];

export function createPlaylist(base, available = () => true) {
  const root = base?.trim().replace(/\/+$/, "");
  if (!root) return [];
  return songs.filter(([id]) => available(id)).map(([id, name, artist, cover]) => ({
    id, name, artist, cover, source: root + "/" + id + ".mp3",
  }));
}

export const playlist = createPlaylist(env.PORTFOLIO_MUSIC_BASE?.trim() || "/music");
