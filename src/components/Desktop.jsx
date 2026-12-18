import Activity, { Intro } from "./Activity";
import Widgets from "./Widgets";
import Mission from "./Mission";
import { HomeIndicator, AppSwitcher } from "./Phone";
import Explore from "./Explore";
import { useEffect, useRef, useState } from "react";
import { LayoutGrid, CircleUserRound, BookOpen, ChevronRight, ChartSpline, Lock, GalleryHorizontalEnd, Moon, Search, Sun } from "lucide-react";
import dayjs from "dayjs";
import { applications, dockApps } from "#constants";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";
import useLocationStore from "#store/location";
import { usePortfolio } from "../hooks/usePortfolio";
import { usePlayer } from "../music";
import Player from "./Player";
import Navbar from "./Navbar";

function Spotlight({ dismiss }) {
  const { data } = usePortfolio("finder");
  const [term, setTerm] = useState("");
  const [index, setIndex] = useState(0);
  const results = [
    ...[...dockApps, "about", "note", "journal"].map(id => ({ id, name: applications[id][0], icon: "/images/" + applications[id][1] })),
    ...(data?.locations.work.children || []).map(item => ({ ...item, id: "finder", key: "project-" + item.id })),
  ].filter(item => (item.name.replace("SENT1NEL", "SENT1NEL Sentinel") + " " + item.id + (item.id === "finder" ? " projects" : "")).toLowerCase().includes(term.toLowerCase().trim()));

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
        {!results.length && <p className="p-4">{term.trim() === "42" ? "The answer to life, the universe and everything. Still waiting on the business question." : "No matches"}</p>}
      </div>
    </div>
  );
}

function PhoneHome({ toggle }) {
  const { openWindow, windows } = useWindowStore();
  const today = dayjs();
  const {order=["photos","about","terminal","note","studio","journal","slack","world"],change}=usePreferences();
  const [edit,editing]=useState(false);
  const [first,select]=useState(null);
  function launch(id) {
    if(!edit || !order.includes(id)) return openWindow(id);
    if(!first) return select(id);
    change({order:order.map(key=>key===first?id:key===id?first:key)});
    select(null);
  }
  const recent = ["txtfile", "imgfile"].filter(id => windows[id].isOpen);
  const icon = id => (
    <button key={id} aria-label={applications[id][0]} onClick={() => launch(id)} data-id={id} data-selected={first===id}>
      <img src={"/images/" + applications[id][1]} alt="" />
      <span>{({txtfile:"Text",imgfile:"Preview",photos:"Photos",about:"Rito",note:"Notes",journal:"Journal",world:"World"})[id] || applications[id][0]}</span>
    </button>
  );

  return (
    <div className="phone-home">
      <div className="phone-widgets">
        <button onClick={() => openWindow("about")}><small>{today.format("dddd, MMM D")}</small>
          <strong>Hi, I’m Rito.</strong><span>Data Analyst</span></button>
        <button onClick={() => { useLocationStore.getState().setActiveKey("work"); openWindow("finder"); }}><img src="/images/folder.png" alt="" />
          <strong>Projects</strong><ChevronRight size={17} /></button>
      </div>
      <div className="phone-grid">
        {[...order,...recent].map(icon)}
      </div>
      <div className="phone-tools">
        {edit && <small>Tap two app icons to swap them</small>}
        <button className="phone-search" onClick={()=>{editing(!edit);select(null);}}>{edit?"Done":"Edit"}</button>
        {Object.values(windows).some(win => win.isOpen) && <button className="phone-search" onClick={() => toggle("switcher")}>Recent apps</button>}
        <button className="phone-search" onClick={() => toggle("search")}><Search size={15} /> Search</button>
      </div>
      <div className="phone-dock">{["finder", "safari", "resume", "contact"].map(icon)}</div>
    </div>
  );
}

function Controls({ music, setPanel }) {
  const { wallpaper, dark, change, widgets, compact } = usePreferences();
  return (
    <div className="panel control-center">
      <h2>Control Center</h2>
      <div className="toggles">
        <button aria-pressed={dark} onClick={() => change({ dark: !dark })}>
          {dark ? <Moon /> : <Sun />}Dark mode</button>
        <button onClick={() => setPanel("lab")}><ChartSpline />Data Lab</button>
        <button onClick={() => setPanel("tour")}><GalleryHorizontalEnd />Project tour</button>
        <button onClick={() => setPanel("lock")}><Lock />Lock screen</button>
        <button className="brief-toggle" onClick={() => { useWindowStore.getState().openWindow("studio", { tab: "tour" }); setPanel(null); }}><CircleUserRound /> Recruiter mode</button>
        <button aria-pressed={widgets} className="widget-toggle" onClick={() => change({ widgets: !widgets })}><LayoutGrid /> Widgets</button>
        <button onClick={() => { useWindowStore.getState().openWindow("journal", { tab: "books" }); setPanel(null); }}><BookOpen /> Bookshelf</button>
      </div>
      <div className="small-options"><button onClick={()=>setPanel("alerts")}>Notifications</button><button className="widget-toggle" onClick={()=>change({compact:!compact})}>{compact?"Expand widgets":"Compact widgets"}</button></div>
      <h3>Wallpaper</h3>
      <div className="swatches">
        {["sunrise", "coast", "dusk", "forest", "midnight", "auto"].map(name => (
          <button key={name} aria-pressed={wallpaper === name} onClick={() => change({ wallpaper: name })}>
            <span className={name} />{name[0].toUpperCase() + name.slice(1)}
          </button>
        ))}
      </div>
      <Player music={music} />
    </div>
  );
}

function Desktop({ panel, setPanel, toggle }) {
  const { openWindow } = useWindowStore();
  const music = usePlayer();
  const widgets = usePreferences(state => state.widgets);
  const popup = useRef(null);
  const dismiss = () => setPanel(null);

  useEffect(() => {
    if (!panel) return;
    const dialog = popup.current;
    dialog.showModal();
    dialog.querySelector(".spotlight input")?.focus();
    return () => dialog.close();
  }, [panel]);

  function menuAction(id) {
    if (id === "mission" || id === "controls" || id === "lock") return setPanel(id);
    openWindow(id);
    dismiss();
  }

  return (
    <>
      <Intro/>
      <Navbar toggle={toggle} music={music} />
      {widgets && <Widgets music={music} toggle={toggle} />}
      <div className="desktop-files">
        <button onClick={() => { useLocationStore.getState().setActiveKey("work"); openWindow("finder"); }}>
          <img src="/images/folder.png" alt="" />Projects
        </button>
        <button onClick={() => openWindow("resume")}><img src="/images/pdf.png" alt="" />Resume.pdf</button>
        <button onClick={() => openWindow("about")}><img src="/images/txt.png" alt="" />About me</button>
        <button onClick={() => openWindow("journal", { tab: "now" })}><img src="/images/books.svg" alt="" />Now & Books</button>
      </div>
      <PhoneHome toggle={toggle} />
      <HomeIndicator toggle={toggle} />
      {panel && <dialog ref={popup} className="popover" aria-label={panel === "alerts" ? "Notification Center" : panel === "mission" ? "Mission Control" : panel === "music" ? "Now playing" : panel === "switcher" ? "Recent apps" : panel === "lab" ? "Data Lab" : panel === "tour" ? "Project tour" : panel === "controls" ? "Control Center" : panel === "search" ? "Spotlight" : "Desktop menu"} onCancel={dismiss}
        onClick={event => { if (event.target === popup.current && panel !== "lock") dismiss(); }}>
        {panel === "alerts" ? <Activity dismiss={dismiss} music={music}/> : panel === "mission" ? <Mission dismiss={dismiss} /> : panel === "music" ? <Player music={music} collapse={dismiss} /> : panel === "switcher" ? <AppSwitcher dismiss={dismiss} /> : ["lab", "tour"].includes(panel) ? <Explore panel={panel} setPanel={setPanel} /> :
          panel === "search" ? <Spotlight dismiss={dismiss} /> :
          panel === "controls" ? <Controls music={music} setPanel={setPanel} /> :
          panel === "lock" ? (
            <div className="lock-screen">
              <img src="/images/rito02.jpg" alt="" /><h2>Rito’s Portfolio</h2>
              <button onClick={dismiss}>Enter as guest <ChevronRight size={18} /></button>
              {music.track && <Player music={music}/>}
            </div>
          ) : (
            <div className="panel desktop-menu" style={typeof panel === "object" ? {
              left: Math.max(6, Math.min(panel.x, innerWidth - 232)),
              top: Math.max(6, Math.min(panel.y, innerHeight - 255)),
            } : {}}>
              {[["about", "About Rito"], ["finder", "Open Finder"], ["controls", "Change wallpaper…"],
                ["mission", "Mission Control"], ["note", "Sticky note"], ["lock", "Lock screen"]].map(([id, text]) =>
                <button key={id} onClick={() => menuAction(id)}>{text}</button>)}
            </div>
          )}
      </dialog>}
    </>
  );
}

export default Desktop;
