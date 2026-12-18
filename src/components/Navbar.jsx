import { Battery, ControlsGlyph, Wireless } from "./StatusIcons";
import { StatusBar } from "./Phone";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { PanelsTopLeft, CirclePlay, CirclePause, Search, UserCircle } from "lucide-react";
import { applications, navLinks } from "#constants";
import useLocationStore from "#store/location";
import useWindowStore from "#store/window";

export default function Navbar({ toggle, music }) {
  const active = music.status === "playing" || music.status === "loading";
  const open = useWindowStore(state => state.openWindow);
  const [now, setNow] = useState(dayjs());
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const id = setInterval(() => setNow(dayjs()), 1000);
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("offline", update);
    window.addEventListener("online", update);
    return () => {
      clearInterval(id);
      window.removeEventListener("offline", update);
      window.removeEventListener("online", update);
    };
  }, []);

  return (
    <>
    <StatusBar now={now} online={online} music={music} toggle={toggle} />
    <nav className="menubar">
      <button aria-label="Desktop menu" onClick={() => toggle("menu")}><img src="/images/logo.svg" alt="" /></button>
      <strong>Rito’s Portfolio</strong>
      {navLinks.map(id => <button key={id} className="nav-link" onClick={() => {
          if (id === "finder") useLocationStore.getState().setActiveKey("work");
          open(id);
        }}>
        {id === "finder" ? "Projects" : applications[id][0]}
      </button>)}
      <button onClick={() => open("studio", { tab: "tour" })}>Recruiter mode</button>
      <span className="grow" />
      <button className="overview-btn" aria-label="Mission Control" title="Mission Control · Alt + A" onClick={() => toggle("mission")}><PanelsTopLeft size={17}/></button>
      {music.track && <button className="music-toggle" onClick={music.toggle}
        aria-label={active ? "Pause music" : "Play music"} title={(active ? "Pause " : "Play ") + music.track.name}>
        {active ? <CirclePause size={17} /> : <CirclePlay size={17} />}
      </button>}
      <span className="mac-power" title={online ? "Online" : "Offline"}><Battery desktop/><Wireless online={online}/></span>
      <button aria-label="Spotlight" onClick={() => toggle("search")}><Search size={17} strokeWidth={2.35} /></button>
      <button className="nav-link" aria-label="Profile" onClick={() => open("about")}><UserCircle size={17} /></button>
      <button aria-label="Control Center" onClick={() => toggle("controls")}><ControlsGlyph/></button>
      <button aria-label="Notification Center" onClick={()=>toggle("alerts")}><time dateTime={now.format("HH:mm")}><i>{now.format("ddd D MMM")}</i><b>{now.format("h:mm A")}</b></time></button>
    </nav>
    </>
  );
}
