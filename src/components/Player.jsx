import { useEffect, useRef, useState } from "react";
import { Music, ListMusic, Pause, Play, SkipBack, SkipForward, Volume, Volume1, Volume2, VolumeX } from "lucide-react";
import usePreferences from "#store/preferences";
import Loading from "./Loading";

function VolumeSlider() {
  const { volume, change } = usePreferences();
  const lastVolume = useRef(50);
  const Speaker = !volume ? VolumeX : volume < 33 ? Volume : volume < 66 ? Volume1 : Volume2;

  function setVolume(value) {
    if (volume > 0) lastVolume.current = volume;
    change({ volume: value });
  }
  return (
    <div className="volume">
      <button onClick={() => setVolume(volume ? 0 : lastVolume.current)} aria-label={volume ? "Mute" : "Unmute"}>
        <Speaker key={Speaker.displayName} />
      </button>
      <label>
        <span style={{ width: volume + "%" }} />
        <input type="range" aria-label="Music volume" min="0" max="100" value={volume}
          aria-valuetext={volume + "%"} onChange={event => setVolume(Number(event.target.value))} />
      </label>
      <output>{volume}%</output>
    </div>
  );
}

const formatTime = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");

function Timeline({ getAudio, preview }) {
  const [{ position, duration }, setTime] = useState({ position: 0, duration: 0 });
  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;
    const tick = () => setTime({
      position: audio.currentTime, duration: Number.isFinite(audio.duration) ? audio.duration : 0,
    });
    const controller = new AbortController();
    for (const event of ["durationchange", "timeupdate", "emptied"]) {
      audio.addEventListener(event, tick, { signal: controller.signal });
    }
    tick();
    return () => controller.abort();
  }, [getAudio]);

  return (
    <div className="timeline">
      <span>{formatTime(position)}</span>
      <input type="range" aria-label="Playback position" value={position}
        min="0" max={duration} step="0.1" disabled={!duration}
        onChange={event => {
          const next = event.currentTarget.valueAsNumber;
          setTime({ position: next, duration });
          getAudio().currentTime = next;
        }} />
      <span>{duration ? formatTime(duration) : preview ? "0:30" : "–:––"}</span>
    </div>
  );
}

export default function Player({ music }) {
  const [expanded, setExpanded] = useState(false);
  const { track, status, tracks, skip, toggle, index, select, getAudio, preview } = music;
  if (!track) return <Loading {...music} />;
  const playing = status === "playing";
  const loading = status === "loading";
  const label = loading ? "Loading…" : playing ? "Pause" : status === "paused" ? "Resume" : "Play";

  return (
    <div className="music-card">
      <div className="now-playing">
        <button className="track-title" onClick={toggle} aria-label={label + " " + track.name}>
          {track.cover ? <img src={track.cover} alt="" /> : <Music />}
          <span><strong>{track.name}</strong><small>{track.artist}</small></span>
        </button>
        {playing && <span className="levels" aria-label="Playing"><i /><i /><i /><i /></span>}
      </div>
      <Timeline getAudio={getAudio} preview={preview} />
      <div className="transport">
        <button aria-label="Previous track" onClick={() => skip(-1)}><SkipBack /></button>
        <button onClick={toggle} aria-busy={loading}>
          {playing || loading ? <Pause aria-hidden /> : <Play aria-hidden />} {label}
        </button>
        <button aria-label="Next track" onClick={() => skip(1)}><SkipForward /></button>
      </div>
      <VolumeSlider />
      {status === "error" && <p role="alert">Audio unavailable. Press Play to retry.</p>}
      <div className="audio-tools">
        <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-label="Track list">
          <ListMusic /> {expanded ? "Hide tracks" : "Tracks (" + tracks.length + ")"}
        </button>
        <small>{music.fallback ? "Local music" : preview ? "30-second preview" : "Full track"}</small>
      </div>
      {music.fallback && <small>{tracks[index].name} didn’t load. Choose a track to retry.</small>}
      {expanded && <div className="playlist">
        {tracks.map((item, i) => <button key={item.sample} aria-current={i === index && !music.fallback ? "true" : undefined}
          onClick={() => select(i)}>
          <img src={item.cover} alt="" /><span>{item.name}<small>{item.artist}</small></span>
        </button>)}
      </div>}
    </div>
  );
}
