import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, Pause, Play, Images } from "lucide-react";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";
import Spectrum from "./Spectrum";
import { openProject } from "../projects";
import { usePortfolio } from "../hooks/usePortfolio";

function ProjectWidget() {
  const { data } = usePortfolio("finder");
  const [id, set] = useState(4);
  const study = data?.studies[id];
  if (!study) return null;
  return <div className="widget project-widget">
    <button onClick={() => openProject(id)}><small>PROJECT {String(id).padStart(2,"0")} <ArrowUpRight size={15}/></small>
      <strong>{study.name}</strong><span>{study.flow[0]}</span></button>
    <div>{Object.keys(data.studies).map(key => <button key={key} aria-label={"Show project " + key}
      aria-pressed={id === +key} onClick={() => set(+key)}><i /></button>)}</div>
  </div>;
}
function Calendar() {
  const [today, set] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => set(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  return <div className="widget calendar-widget">
    <small><CalendarDays size={15}/> {today.toLocaleDateString("en-GB", {month:"long",year:"numeric"})}</small>
    <div>{Array.from({length:7}, (_, i) => {
      const day = new Date(today);
      day.setDate(today.getDate() - ((today.getDay()+6)%7) + i);
      return <span key={i}>{"MTWTFSS"[i]}<b aria-current={day.getDate() === today.getDate() ? "date" : undefined}>{day.getDate()}</b></span>;
    })}</div>
  </div>;
}
function Slideshow({ photos }) {
  const open = useWindowStore(state => state.openWindow);
  const [first] = useState(() => photos[Math.floor(Math.random() * photos.length)]);

  const [current, show] = useState(first);
  useEffect(() => {
    // Deal a full set before reshuffling, including at the boundary between sets.
    let last = first;
    let remaining = photos.filter(photo => photo !== last);
    const interval = setInterval(() => {
      if (!remaining.length) remaining = [...photos];
      const choices = remaining.filter(photo => photo !== last);
      if (!choices.length) return;
      last = choices[Math.floor(Math.random() * choices.length)];
      remaining = remaining.filter(photo => photo !== last);
      show(last);
    }, 30000);
    return () => clearInterval(interval);
  }, [photos, first]);

  return (
    <button className="widget photo-widget" aria-label="My photos" title={current.name}
      onClick={() => open("photos", { selected: current.url, request: Date.now() })}>
      {photos.map(photo => (
        <img key={photo.url} src={photo.url} alt="" decoding="async"
          style={{objectPosition: photo.focus}} data-current={photo === current}/>
      ))}
      <span><Images size={15}/> My photos</span>
    </button>
  );
}

function PhotoWidget() {
  const { data } = usePortfolio("gallery");
  return data?.photos?.length ? <Slideshow photos={data.photos}/> : null;
}

const desktopSize = "(min-width:1061px) and (min-height:641px)";
export default function Widgets({ music, toggle }) {
  const [largeScreen, setLargeScreen] = useState(() => matchMedia(desktopSize).matches);
  useEffect(() => {
    const screen = matchMedia(desktopSize);
    const update = () => setLargeScreen(screen.matches);
    screen.addEventListener("change", update);
    return () => screen.removeEventListener("change", update);
  }, []);
  const compact=usePreferences(state=>state.compact);
  if (!largeScreen) return null;
  return <aside data-size={compact?"compact":"regular"} aria-label="Desktop widgets" className="widget-stack">
    <Calendar/>
    <ProjectWidget/>
    <PhotoWidget/>
    {music.track && <div className="widget song-widget">
      <button onClick={() => toggle("music")} aria-label="Open Now Playing">
        <img src={music.track.cover} alt="" /><span>{music.track.name}<Spectrum compact music={music}/></span>
      </button>
      <button onClick={music.toggle} aria-label="Toggle widget playback">{music.status === "playing" ? <Pause/> : <Play/>}</button>
    </div>}
  </aside>;
}
