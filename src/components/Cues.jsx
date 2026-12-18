import { useState, useEffect } from "react";

// Only render when the server catalog supplies rights-cleared [timeInSeconds, line] pairs.
export default function Cues({ lines, getAudio }) {
  const [position, set] = useState(0);
  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;
    const update = () => set(audio.currentTime);
    update();
    audio.addEventListener("timeupdate", update);
    return () => audio.removeEventListener("timeupdate", update);
  }, [getAudio, lines]);
  const i = lines.findLastIndex(([at]) => at <= position);
  return <p className="lyric-cue">{lines[i]?.[1]}</p>;
}
