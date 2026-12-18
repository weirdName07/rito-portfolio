import Spectrum from "./Spectrum";
import { useRef } from "react";
import { PhoneIndicators } from "./StatusIcons";
import { Music, X } from "lucide-react";
import { applications } from "#constants";
import useWindowStore, { frontWindow } from "#store/window";
import "./phone.css";

export function StatusBar({ now, online, music, toggle }) {
  const active = useWindowStore(frontWindow);
  const start = useRef(null);
  return (
    <div className="status-bar" data-in-app={!!active} onTouchStart={e => { start.current = e.touches[0].clientY; }}
      onTouchEnd={e => { if (e.changedTouches[0].clientY - start.current > 45) toggle("controls"); }}>
      <time>{now.format("h:mm")}</time>
      {music.track ? <button className="music-toggle island" onClick={() => toggle("music")} aria-label="Open music player" aria-haspopup="dialog">
        {music.track?.cover ? <img alt="" src={music.track.cover} /> : <Music size={16} />}
        <Spectrum compact music={music} />
      </button> : <span className="island" aria-hidden="true" />}
      <button className="indicators" aria-label="Control Center" onClick={() => toggle("controls")}>
        <PhoneIndicators online={online}/>
      </button>
    </div>
  );
}

export function HomeIndicator({ toggle }) {
  const active = useWindowStore(frontWindow);
  const start = useRef(null);
  if (!active) return null;
  function home() {
    document.activeElement?.blur();
    useWindowStore.getState().minimizeAll();
  }
  return (
    <button className="home-indicator" aria-label="Go to Home Screen" title="Swipe up for Home or hold for apps"
      onPointerDown={e => {
        start.current = { y: e.clientY, time: performance.now() };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={e => {
        if (!start.current) return;
        if (performance.now() - start.current.time > 400) toggle("switcher");
        else if (start.current.y - e.clientY >= -12) home();
        start.current = null;
      }}
      onClick={e => { if (!e.detail) home(); }} />
  );
}

export function AppSwitcher({ dismiss }) {
  const { windows, openWindow, closeWindow } = useWindowStore();
  const recent = Object.keys(windows).filter(id => windows[id].isOpen).sort((a,b) => windows[b].zIndex - windows[a].zIndex);
  const touch = useRef(0);
  function close(id, row) {
    const finish = () => {
      closeWindow(id);
      if (recent.length === 1) dismiss();
    };
    if (!row.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    if (row.getAnimations().some(animation=>animation.id==="dismiss-recent")) return;
    row.animate([
      {opacity:1,transform:"none",height:row.offsetHeight+"px"},
      {opacity:0,transform:"translateY(-28px) scale(.9)",height:"0px",margin:"0px",paddingBlock:"0px"}
    ],{id:"dismiss-recent",duration:210,easing:"ease-in-out"}).onfinish=finish;
  }
  return (
    <div className="panel switcher">
      <h2>Recent apps</h2>
      {recent.map(id => <div key={id} onTouchStart={e => { touch.current = e.touches[0].clientY; }}
        onTouchEnd={e => { if (touch.current - e.changedTouches[0].clientY > 50) close(id, e.currentTarget); }}>
        <button onClick={() => { openWindow(id); dismiss(); }}>
          <img src={"/images/" + applications[id][1]} alt="" />{applications[id][0]}
        </button>
        <button aria-label={"Close " + applications[id][0]} onClick={e => close(id,e.currentTarget.parentElement)}><X /></button>
      </div>)}
      <button className="inline-link" onClick={dismiss}>Done</button>
    </div>
  );
}
