import { useEffect, useRef, useState } from "react";
import { ChevronRight, Lock, Moon, Music2, Pause, Play, Search, SkipForward, Sun, Volume2, Wind } from "lucide-react";
import dayjs from "dayjs";
import { applications, dockApps } from "#constants";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";
import useLocationStore from "#store/location";
import { usePortfolio } from "../hooks/usePortfolio";
import { play, tracks } from "../music";

function Spotlight({ dismiss }) {
  const { data } = usePortfolio("finder");
  const [term, setTerm] = useState("");
  const [index, setIndex] = useState(0);
  const results = [
    ...[...dockApps, "about", "note"].map(id => ({ id, name: applications[id][0], icon: "/images/" + applications[id][1] })),
    ...(data?.locations.work.children || []).map(item => ({ ...item, id: "finder", key: "project-" + item.id })),
  ].filter(item => (item.name + " " + item.id + (item.id === "finder" ? " projects" : "")).toLowerCase().includes(term.toLowerCase().trim()));

  function launch(item) {
    if (!item) return;
    if (item.id === "finder") useLocationStore.getState().setActiveKey(item.key || "work");
    useWindowStore.getState().openWindow(item.id);
    dismiss();
  }
  return (
    <div className="panel spotlight" role="search" aria-label="Spotlight search">
      <label><Search size={23} />
        <input autoFocus aria-label="Search apps and projects" placeholder="Search apps and projects"
          value={term} onChange={event => { setTerm(event.target.value); setIndex(0); }}
          onKeyDown={event => {
            if (event.key === "Enter") launch(results[index]);
            if (["ArrowDown", "ArrowUp"].includes(event.key) && results.length) {
              event.preventDefault();
              const next = (index + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
              setIndex(next);
              document.getElementById("result-" + next)?.scrollIntoView({ block: "nearest" });
            }
          }} />
      </label>
      <div className="scroll-pane">
        {results.map((item, i) => <button key={item.name} id={"result-" + i} data-current={i === index}
          onClick={() => launch(item)}>
          <img src={item.icon} alt="" />{item.name}<small>{item.key ? "Project" : "Application"}</small>
        </button>)}
        {!results.length && <p className="p-4">No matches</p>}
      </div>
    </div>
  );
}

function PhoneHome({ toggle }) {
  const { openWindow, windows } = useWindowStore();
  const today = dayjs();
  const recent = ["txtfile", "imgfile"].filter(id => windows[id].isOpen);
  const icon = id => (
    <button key={id} onClick={() => openWindow(id)} data-id={id}>
      <img src={"/images/" + applications[id][1]} alt="" />
      {applications[id][0]}
    </button>
  );

  return (
    <div className="phone-home">
      <div className="phone-widgets">
        <button onClick={() => openWindow("about")}><small>{today.format("dddd, MMM D")}</small>
          <strong>Hi, I’m Rito.</strong><span>Software Engineer</span></button>
        <button onClick={() => { useLocationStore.getState().setActiveKey("work"); openWindow("finder"); }}><img src="/images/folder.png" alt="" />
          <strong>Projects</strong><ChevronRight size={17} /></button>
      </div>
      <div className="phone-grid">
        {["safari", "photos", "about", "terminal", "note", ...recent].map(icon)}
      </div>
      <button className="phone-search" onClick={() => toggle("search")}><Search size={15} /> Search</button>
      <div className="phone-dock">{["finder", "resume", "contact"].map(icon)}</div>
    </div>
  );
}

function Controls({ music, setMusic, setPanel }) {
  const { wallpaper, dark, sounds, motion, change } = usePreferences();
  return (
    <div className="panel control-center">
      <h2>Control Center</h2>
      <div className="toggles">
        <button aria-pressed={dark} onClick={() => change({ dark: !dark })}>
          {dark ? <Moon /> : <Sun />}Dark mode</button>
        <button aria-pressed={sounds} onClick={() => change({ sounds: !sounds })}><Volume2 />Sounds</button>
        <button aria-pressed={motion} onClick={() => change({ motion: !motion })}><Wind />Motion</button>
        <button onClick={() => setPanel("lock")}><Lock />Lock screen</button>
      </div>
      <h3>Wallpaper</h3>
      <div className="swatches">
        {["sunrise", "coast", "dusk", "auto"].map(name => (
          <button key={name} aria-pressed={wallpaper === name} onClick={() => change({ wallpaper: name })}>
            <span className={name} />{name[0].toUpperCase() + name.slice(1)}
          </button>
        ))}
      </div>
      <div className="player">
        <Music2 /><div><small>Ambient</small><strong>{tracks[music.track].name}</strong></div>
        <button aria-label={music.playing ? "Pause" : "Play"} onClick={() => setMusic({ ...music, playing: !music.playing })}>
          {music.playing ? <Pause /> : <Play />}
        </button>
        <button aria-label="Next track" onClick={() => setMusic({ ...music, track: (music.track + 1) % tracks.length })}>
          <SkipForward />
        </button>
      </div>
    </div>
  );
}

function Desktop({ panel, setPanel, toggle }) {
  const { openWindow, minimizeAll } = useWindowStore();
  const [music, setMusic] = useState({ playing: false, track: 0 });
  const popup = useRef(null);
  const dismiss = () => setPanel(null);

  useEffect(() => {
    if (music.playing && window.AudioContext) return play(music.track);
  }, [music]);

  useEffect(() => {
    if (!panel) return;
    const dialog = popup.current;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => dialog.close();
  }, [panel]);

  function menuAction(id) {
    if (id === "controls" || id === "lock") return setPanel(id);
    if (id === "desktop") minimizeAll();
    else openWindow(id);
    dismiss();
  }

  return (
    <>
      <div className="desktop-files">
        <button onClick={() => { useLocationStore.getState().setActiveKey("work"); openWindow("finder"); }}>
          <img src="/images/folder.png" alt="" />Projects
        </button>
        <button onClick={() => openWindow("resume")}><img src="/images/pdf.png" alt="" />Resume.pdf</button>
        <button onClick={() => openWindow("about")}><img src="/images/txt.png" alt="" />About me</button>
      </div>
      <PhoneHome toggle={toggle} />
      {panel && <dialog ref={popup} className="popover" aria-label={panel === "controls" ? "Control Center" : panel === "search" ? "Spotlight" : "Desktop menu"} onCancel={dismiss}
        onClick={event => { if (event.target === popup.current && panel !== "lock") dismiss(); }}>
        {panel === "search" ? <Spotlight dismiss={dismiss} /> :
          panel === "controls" ? <Controls music={music} setMusic={setMusic} setPanel={setPanel} /> :
          panel === "lock" ? (
            <div className="lock-screen">
              <img src="/images/rito02.jpg" alt="" /><h2>Rito’s Portfolio</h2>
              <button onClick={dismiss}>Enter as guest <ChevronRight size={18} /></button>
            </div>
          ) : (
            <div className="panel desktop-menu" style={typeof panel === "object" ? {
              left: Math.max(6, Math.min(panel.x, innerWidth - 232)),
              top: Math.max(6, Math.min(panel.y, innerHeight - 255)),
            } : {}}>
              {[["about", "About Rito"], ["finder", "Open Finder"], ["controls", "Change wallpaper…"],
                ["note", "Sticky note"], ["desktop", "Show desktop"], ["lock", "Lock screen"]].map(([id, text]) =>
                <button key={id} onClick={() => menuAction(id)}>{text}</button>)}
            </div>
          )}
      </dialog>}
    </>
  );
}

export default Desktop;
