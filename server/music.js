import { env } from "node:process";

const base = env.PORTFOLIO_MUSIC_BASE?.replace(/\/+$/, "");

export const tracks = [
  {
    "name": "WNBA",
    "artist": "Drake",
    "id": "wnba",
    "source": base ? base + "/wnba.mp3" : null,
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/62/58/98/62589807-decc-d418-eb07-5060de9a2d3e/26UMGIM63617.rgb.jpg/100x100bb.jpg",
    "sample": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/7b/a2/47/7ba247f6-bd1c-6e69-aa56-497d5cd0050b/mzaf_3995090724403091216.plus.aac.p.m4a"
  },
  {
    "name": "Hours In Silence",
    "artist": "Drake & 21 Savage",
    "id": "hours-in-silence",
    "source": base ? base + "/hours-in-silence.mp3" : null,
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/e1/6e/6a/e16e6a89-3e6d-1936-1a9c-b51680bcd4c1/22UM1IM29132.rgb.jpg/100x100bb.jpg",
    "sample": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b9/4c/db/b94cdbbf-dbfc-50b2-f5e4-b7ffee251b75/mzaf_4715612110850089519.plus.aac.p.m4a"
  },
  {
    "name": "3AM on Glenwood",
    "artist": "21 Savage",
    "id": "3am-on-glenwood",
    "source": base ? base + "/3am-on-glenwood.mp3" : null,
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/e1/6e/6a/e16e6a89-3e6d-1936-1a9c-b51680bcd4c1/22UM1IM29132.rgb.jpg/100x100bb.jpg",
    "sample": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/30/7d/35/307d3565-46d3-d750-97ba-622235065d2f/mzaf_14337626993655181190.plus.aac.p.m4a"
  },
  {
    "name": "Delilah (pull me out of this)",
    "artist": "Fred again.. & Delilah Montagu",
    "id": "delilah",
    "source": base ? base + "/delilah.mp3" : null,
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/b0/9c/b7/b09cb72c-cca9-5d66-bc9d-a9b5e5f86b22/5054197236389.jpg/100x100bb.jpg",
    "sample": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b7/52/49/b75249d5-f30c-15bd-b6b6-2b2592a8273f/mzaf_16220054371150220513.plus.aac.p.m4a"
  },
  {
    "name": "adore u",
    "artist": "Fred again.. & Obongjayar",
    "id": "adore-u",
    "source": base ? base + "/adore-u.mp3" : null,
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/7f/97/dd/7f97ddab-43e6-6e83-923a-e243d37d722c/5054197770555.jpg/100x100bb.jpg",
    "sample": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d2/bb/35/d2bb35e8-cc43-fef6-bbcb-2ccb6e49b786/mzaf_10723061851435265005.plus.aac.p.m4a"
  }
];

export const playlist = tracks.map(({ id, name, artist, cover, source }) => ({
  id, name, artist, cover, source, sample: "/api/portfolio?view=audio&track=" + id,
}));
