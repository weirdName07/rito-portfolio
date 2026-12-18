import { useLayoutEffect, useRef } from "react";
import { applications } from "#constants";
import useWindowStore from "#store/window";
import { X } from "lucide-react";

export default function Mission({ dismiss }) {
  const { windows, closeWindow, openWindow } = useWindowStore();
  const ids = Object.keys(windows).filter(id => windows[id].isOpen).sort((a,b) => windows[b].zIndex - windows[a].zIndex);
  const root = useRef(null);
  useLayoutEffect(() => {
    const host = root.current;
    const workspace = document.querySelector(".workspace");
    const windows = [...host.querySelectorAll("[data-surface]")].map(slot =>
      [slot, document.getElementById(slot.dataset.surface)]).filter(([, surface]) => surface);
    function align() {
      const origin = workspace.getBoundingClientRect();
      for (const [slot, surface] of windows) {
        const rect = slot.getBoundingClientRect();
        const scale = Math.min(rect.width / surface.offsetWidth, rect.height / surface.offsetHeight);
        const x = rect.left - origin.left - surface.offsetLeft + (rect.width - surface.offsetWidth * scale) / 2;
        const y = rect.top - origin.top - surface.offsetTop + (rect.height - surface.offsetHeight * scale) / 2;
        surface.style.setProperty("--overview", "translate(" + x + "px," + y + "px) scale(" + scale + ")");
      }
    }
    const resize = new ResizeObserver(align);
    resize.observe(host);
    resize.observe(workspace);
    align();
    host.addEventListener("scroll", align);
    return () => {
      resize.disconnect();
      host.removeEventListener("scroll", align);
      windows.forEach(([, surface]) => surface.style.removeProperty("--overview"));
    };
  }, [windows]);
  return <div className="panel mission" ref={root}>
    <h2>Mission Control</h2><p>{ids.length ? "Choose a window to bring it forward." : "Open an app to start your workspace."}</p>
    <div>{(ids.length ? ids : ["finder", "studio", "journal", "terminal"]).map(id => <section key={id}>
      <button onClick={() => { openWindow(id); dismiss(); }}>
        {ids.length > 0 ? <span data-surface={id}/> : <img src={"/images/" + applications[id][1]} alt="" />}{applications[id][0]}
        <small>{windows[id].minimized ? "Minimised" : windows[id].maximized ? "Full screen" : windows[id].isOpen ? "Open" : "Launch"}</small>
      </button>
      {ids.length > 0 && <button aria-label={"Close " + applications[id][0]} onClick={() => closeWindow(id)}><X size={16}/></button>}
    </section>)}</div>
    <small>Alt + M to minimise · Alt + W to close · Alt + backtick to switch apps</small>
    <button className="inline-link" onClick={dismiss}>Done</button>
  </div>;
}
