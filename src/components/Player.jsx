import Cues from "./Cues";
import Spectrum from "./Spectrum";
import "./island.css";
import { useEffect, useRef, useState } from "react";
import { Repeat1, RotateCcw, ChevronUp, Music, ListMusic, Pause, Play, Rewind, FastForward, Volume, Volume1, Volume2, VolumeX } from "lucide-react";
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
  function stretch(event) {
    const input = event.currentTarget;
    if (input.parentElement.dataset.dragging !== "true") return;
    const { left, right } = input.getBoundingClientRect();
    setVolume(Math.round(100 * Math.min(1, Math.max(0, (event.clientX - left) / (right - left)))));
    const offset = Math.max(0, left - event.clientX, event.clientX - right);
    const rail = input.parentElement;
    rail.style.setProperty("--stretch", String(1.04 + .08 * (1 - Math.exp(-offset / 45))));
    rail.firstElementChild.style.transformOrigin = event.clientX < left ? "right" : event.clientX > right ? "left" : "center";
  }

  return (
    <div className="volume">
      <button onClick={() => setVolume(volume ? 0 : lastVolume.current)} aria-label={volume ? "Mute" : "Unmute"}>
        <Speaker key={Speaker.displayName} />
      </button>
      <label>
        <span className="rail"><span style={{ width: volume + "%" }} /></span>
        <input type="range" aria-label="Music volume" min="0" max="100" value={volume}
          onPointerDown={event => {
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.parentElement.dataset.dragging = "true";
            stretch(event);
          }}
          onPointerMove={stretch}
          onLostPointerCapture={event => { event.currentTarget.parentElement.dataset.dragging = "false"; }}
          aria-valuetext={volume + "%"} onChange={event => setVolume(Number(event.target.value))} />
      </label>
      <output>{volume}%</output>
    </div>
  );
}

const formatTime = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");

function Cover({ track }) {
  return track.cover ? <img src={track.cover} alt="" /> :
    <span aria-hidden="true" className={"record " + track.id}><Music size={18} /></span>;
}

function Timeline({ getAudio, track }) {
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
  }, [getAudio, track]);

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
      <span>{duration ? formatTime(duration) : "–:––"}</span>
    </div>
  );
}

export default function Player({ music, collapse, lockArt }) {
  const start = useRef(null);
  const { recent = [], crossfade = false, change } = usePreferences();
  const [history, showHistory] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { track, status, tracks, skip, toggle, select, getAudio } = music;
  if (tracks?.length === 0) return null;
  if (!track) return <Loading {...music} />;
  const playing = status === "playing";
  const loading = status === "loading";
  const label = loading ? "Loading…" : playing ? "Pause" : status === "paused" ? "Resume" : "Play";

  return (
    <div data-spinning={playing} style={{"--art":"url("+track.cover+")"}} className={collapse ? "music-card music-pill" : "music-card"}
      onTouchStart={e => { start.current = e.touches[0].clientY; }}
      onTouchEnd={e => {
        if (collapse && !expanded && !e.target.closest("input") && start.current - e.changedTouches[0].clientY > 55) collapse();
      }}>
      <div className="now-playing">
        <button className="track-title" onClick={lockArt || toggle} aria-label={lockArt ? "Toggle album art" : label + " " + track.name}>
          <Cover track={track} />
          <span><strong>{track.name}</strong><small>{track.artist}</small></span>
        </button>
        <span className={playing ? "levels" : ""} aria-label={playing ? "Playing" : undefined}><Spectrum music={music} compact={!collapse} /></span>
      </div>
      {track.lyrics?.length>0 && <Cues getAudio={getAudio} lines={track.lyrics}/>}
      <Timeline getAudio={getAudio} track={track.id} />
      <div className="transport">
        <button className="aux" aria-label="Replay from start" onClick={music.restart}><RotateCcw /></button>
        <button aria-label={tracks.length === 1 ? "Restart track" : "Previous track"} onClick={() => skip(-1)}><Rewind /></button>
        <button onClick={toggle} aria-label={label} aria-busy={loading}>
          {playing || loading ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
        {tracks.length > 1 && <button aria-label="Next track" onClick={() => skip(1)}><FastForward /></button>}
        <button className="aux" aria-pressed={music.repeat} aria-label="Repeat track" onClick={music.toggleRepeat}><Repeat1 /></button>
      </div>
      <VolumeSlider />
      {status === "error" && <p role="alert">Audio unavailable. Press Play to retry.</p>}
      <div className="audio-tools">
        <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-label="Track list">
          <ListMusic /> {expanded ? "Hide tracks" : "Tracks (" + tracks.length + ")"}
        </button>
        {collapse ? <button aria-label="Collapse player" onClick={collapse}><ChevronUp size={18} /> Collapse</button> : <small>Full track</small>}
      </div>
      <div className="track-drawer" data-open={expanded} inert={!expanded}><div>
          <div className="list-options"><button aria-pressed={history} onClick={()=>showHistory(!history)}>Recently played</button>
          <button aria-pressed={crossfade} onClick={()=>change({crossfade:!crossfade})}>Crossfade · {crossfade?"3s":"Off"}</button></div>
          {history && (!recent.length ? <small>No listening history yet.</small> : <button onClick={()=>change({recent:[]})}>Clear history</button>)}
        <div className="playlist">{(history ? recent.map(id=>tracks.find(t=>t.id===id)).filter(Boolean) : tracks).map(item => <button key={item.id} aria-current={item.id === track.id ? "true" : undefined}
          onClick={() => select(tracks.indexOf(item))}>
          <Cover track={item} /><span>{item.name}<small>{item.artist}</small></span>
        </button>)}
      </div></div></div>
    </div>
  );
}
