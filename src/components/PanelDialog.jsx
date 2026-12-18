import { useLayoutEffect, useRef } from "react";
import useWindowStore, { frontWindow } from "#store/window";
import "./motion.css";

const titles = {
  alerts: "Notification Center",
  mission: "Mission Control",
  music: "Now playing",
  switcher: "Recent apps",
  lab: "Data Lab",
  tour: "Project tour",
  controls: "Control Center",
  search: "Spotlight",
  lock: "Lock screen",
};

function motion(panel, phone) {
  switch (panel) {
    case "music":
      return ["translateY(-5px) scale(.34,.12)", 320];
    case "lock":
      return phone ? ["translateY(-100%)", 410] : ["scale(1.06)", 340];
    case "alerts":
      return ["translateX(106%)", 285];
    case "mission":
      return ["none", 260];
    case "controls":
    case "lab":
    case "tour":
      return [phone ? "translateY(-42px) scale(.86)" : "translateY(-13px) scale(.92)", 255];
    case "search":
      return ["translateY(-14px) scale(.94)", 225];
    case "switcher":
      return ["translateY(40px) scale(.9)", 260];
    default:
      return ["translateY(-6px) scale(.94)", 185];
  }
}

export default function PanelDialog({ initial, panel, exiting, finish, dismiss, children }) {
  const popup = useRef(null);
  const interrupted = useRef(null);

  useLayoutEffect(() => {
    const dialog = popup.current;
    const previous = frontWindow(useWindowStore.getState());
    dialog.showModal();
    dialog.querySelector(".spotlight input")?.focus();
    return () => {
      dialog.close();
      // A panel can launch a window before the native dialog releases its focus trap.
      const active = frontWindow(useWindowStore.getState());
      if (active && active !== previous) {
        const win = document.getElementById(active);
        const input =
          innerWidth >= 640 && ["terminal", "safari"].includes(active) && win?.querySelector("input");
        (input || win)?.focus({ preventScroll: true });
      }
    };
  }, []);

  useLayoutEffect(() => {
    const surface = popup.current.firstElementChild;
    if (initial) return;
    if (!surface?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (exiting) finish(panel);
      return;
    }
    const phone = innerWidth < 640;
    const [transform, duration] = motion(panel, phone);
    const unlock = phone && panel === "lock" && exiting;
    const pill = panel === "music";
    const hidden = { transform, opacity: 0 };
    const full = { transform: "none", opacity: 1 };
    const from = interrupted.current;
    interrupted.current = null;
    const frames = exiting
      ? [
          from || full,
          ...(from
            ? []
            : unlock
              ? [{ opacity: 1, offset: 0.65 }]
              : pill
                ? [{ opacity: 0.95, offset: 0.44 }]
                : []),
          hidden,
        ]
      : [from || (panel === "lock" ? { opacity: 0, transform: "scale(1.04)" } : hidden), full];
    const animation = surface.animate(frames, {
      id: exiting ? "panel-exit" : "panel-enter",
      duration: exiting ? duration : Math.max(220, duration),
      easing: unlock
        ? "cubic-bezier(.3,.02,.16,1)"
        : exiting
          ? "cubic-bezier(.35,0,.35,1)"
          : "cubic-bezier(.2,.82,.24,1)",
      fill: exiting ? "forwards" : "none",
    });
    if (exiting) animation.onfinish = () => finish(panel);
    return () => {
      if (animation.playState === "running" && animation.currentTime > 0) {
        const { opacity, transform } = getComputedStyle(surface);
        interrupted.current = { opacity, transform };
      }
      animation.onfinish = null;
      animation.cancel();
    };
  }, [initial, panel, exiting, finish]);

  return (
    <dialog
      ref={popup}
      className="popover"
      data-initial={initial}
      data-panel={typeof panel === "string" ? panel : "menu"}
      data-exiting={exiting}
      aria-label={titles[panel] || "Desktop menu"}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === popup.current && panel !== "lock") dismiss();
      }}
    >
      {children}
    </dialog>
  );
}
