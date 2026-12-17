import { useRef } from "react";
import { Tooltip } from "react-tooltip";
import gsap from "gsap";
import { applications, dockApps } from "#constants";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";

export default function Dock() {
  const { openWindow, windows } = useWindowStore();
  const motion = usePreferences(state => state.motion);
  const dockRef = useRef(null);
  const extra = Object.keys(windows).filter(id => windows[id].isOpen && !dockApps.includes(id));

  function magnify(event) {
    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    for (const icon of dockRef.current.querySelectorAll(".dock-icon")) {
      const { left, width } = icon.getBoundingClientRect();
      const distance = event ? event.clientX - left - width / 2 : Infinity;
      const intensity = Math.exp(-(distance ** 2) / 2700);
      gsap.to(icon.querySelector("img"), {
        scale: 1 + 0.33 * intensity, y: -10 * intensity, duration: 0.18, overwrite: "auto",
      });
    }
  }

  return (
    <section id="dock" aria-label="Dock">
      <div ref={dockRef} className="dock-container" onMouseMove={magnify} onMouseLeave={() => magnify(null)}>
        {[...dockApps, ...extra].map(id => {
          const [name, icon] = applications[id];
          const win = windows[id];
          return (
            <button key={id} type="button" className="dock-icon" data-id={id}
              data-running={win.isOpen} data-hidden={win.minimized}
              aria-label={name} data-tooltip-id="dock-tooltip"
              data-tooltip-content={win.minimized ? "Restore " + name : name}
              data-tooltip-delay-show={200} onClick={() => openWindow(id)}>
              <img src={"/images/" + icon} alt="" draggable="false" />
            </button>
          );
        })}
      </div>
      <Tooltip id="dock-tooltip" place="top" className="tooltip" />
    </section>
  );
}
