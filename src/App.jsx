import { nextMotionLayer } from "./hoc/useWindowMotion";
import usePanels from "./components/usePanels";
import Wallpaper from "./components/Wallpaper";
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { Welcome, Dock } from "#components";
import useWindowStore, { frontWindow } from "#store/window";
import Desktop from "./components/Desktop";
import usePreferences from "./store/preferences";

const apps = {
  arcade: lazy(() => import("#windows/Arcade")),
  world: lazy(() => import("#windows/World")),
  slack: lazy(() => import("#windows/Slack")),
  studio: lazy(() => import("#windows/Studio")),
  journal: lazy(() => import("#windows/Journal")),
  note: lazy(() => import("#windows/Note")),
  terminal: lazy(() => import("#windows/Terminal")),
  safari: lazy(() => import("#windows/Safari")),
  resume: lazy(() => import("#windows/Resume")),
  finder: lazy(() => import("#windows/Finder")),
  txtfile: lazy(() => import("#windows/Text")),
  imgfile: lazy(() => import("#windows/Image")),
  photos: lazy(() => import("#windows/Photos")),
  contact: lazy(() => import("#windows/Contact")),
  about: lazy(() => import("#windows/About")),
};

function DesktopWindow({ name }) {
  const Window = apps[name];
  const isOpen = useWindowStore(state => state.windows[name].isOpen);
  const closing = useWindowStore(state => state.windows[name].closing);

  // Keep the live surface (including PDFs and iframes) until its exit finishes.
  useLayoutEffect(() => {
    if (!closing) return;
    const finish = () => useWindowStore.getState().finishClose(name);
    const el = document.getElementById(name);
    if (!el?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        getComputedStyle(el).visibility === "hidden") {
      finish();
      return;
    }
    const { transform, opacity, borderRadius } = getComputedStyle(el);
    const phone = innerWidth < 640;
    el.getAnimations().forEach(animation => animation.cancel());
    const motionLayer = nextMotionLayer();
    const exit = el.animate([
      { transform, opacity, borderRadius, zIndex: motionLayer },
      { opacity: Number(opacity) * .84, offset:.35 },
      { transform: phone ? "translateY(-12%) scale(.74)" : "translateY(18px) scale(.85)",
        borderRadius: phone ? "48px" : "21px", opacity:0, zIndex: motionLayer },
    ], { id:"close", duration:phone ? 355 : 300, easing:"cubic-bezier(.28,.03,.32,1)", fill:"forwards" });
    exit.onfinish = finish;
    return () => {
      exit.onfinish = null;
      exit.cancel();
    };
  }, [closing, name]);

  if (!isOpen && !closing) return null;
  return (
    <Suspense fallback={<div role="status" className="abs-center rounded-md bg-white px-4 py-2">Loading…</div>}>
      <Window />
    </Suspense>
  );
}

export default function App() {
  const [quiet,tidy] = useState(false);
  const {initial, panel, setPanel, exiting, finish} = usePanels();
  const { wallpaper, dark } = usePreferences();
  const active = useWindowStore(frontWindow);
  const toggle = name => setPanel(current => current === name ? null : name);

  useEffect(() => {
    function keyboard(event) {
      if (event.defaultPrevented || panel === "lock") return;
      const key = event.key.toLowerCase();
      const store = useWindowStore.getState();
      if (!panel && event.altKey && event.code==="KeyP"){ event.preventDefault(); tidy(on=>!on); }
      else if (!panel && event.altKey && event.code === "Backquote") {
        const ids = Object.keys(store.windows).filter(id => store.windows[id].isOpen)
          .sort((a,b) => store.windows[a].zIndex - store.windows[b].zIndex);
        if (ids.length) store.openWindow(ids[0]);
        event.preventDefault();
      } else if ((!panel || exiting) && (event.altKey || event.metaKey || event.ctrlKey) && ["m", "w"].includes(key) && active) {
        event.preventDefault();
        if (key === "w") store.closeWindow(active);
        else store.minimizeWindow(active);
      } else if (event.altKey && key === "a") {
        event.preventDefault();
        setPanel(current => current === "mission" ? null : "mission");
      } else if (event.key === "Escape") {
        if (panel) { event.preventDefault(); setPanel(null); }
        else if (active) useWindowStore.getState().closeWindow(active);
      } else if ((event.metaKey || event.ctrlKey) &&
          (event.code === "Space" || event.key.toLowerCase() === "k")) {
        event.preventDefault();
        setPanel(current => current === "search" ? null : "search");
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [panel, active, setPanel, exiting]);

  return (
    <main data-quiet={quiet} data-wallpaper={wallpaper} data-dark={dark}
      onContextMenu={event => {
        if (window.innerWidth < 640 || panel === "lock") return;
        if (event.target.closest(".app-window,button,a,input,.panel")) return;
        event.preventDefault();
        setPanel({ x: event.clientX, y: event.clientY });
      }}>
      <Wallpaper name={wallpaper} />
      <Welcome />
      <Desktop initial={initial} exiting={exiting} finish={finish} panel={panel} setPanel={setPanel} toggle={toggle} />
      <div className="workspace">
        {Object.keys(apps).map(name => <DesktopWindow key={name} name={name} />)}
      </div>
      <Dock />
    </main>
  );
}
