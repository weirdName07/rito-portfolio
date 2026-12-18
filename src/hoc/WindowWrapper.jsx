import useWindowMotion from "./useWindowMotion";
import { useLayoutEffect, useRef, useState } from "react";
import { applications } from "#constants";
import useWindowStore, { frontWindow } from "#store/window";
import { fit, place } from "./geometry";

function desktop() {
  const root = document.querySelector(".workspace");
  return { width: root.clientWidth, height: root.clientHeight };
}

const WindowWrapper = (Component, id) => {
  function Wrapped(props) {
    const { zIndex, minimized, maximized, closing } = useWindowStore(state => state.windows[id]);
    const active = useWindowStore(frontWindow) === id;
    const { focusWindow, toggleMaximize } = useWindowStore.getState();
    const ref = useRef(null);
    const gesture = useRef(null);
    const [rect, setRect] = useState(null);
    const [snap, setSnap] = useState(null);
    useWindowMotion(ref, id, minimized, maximized, rect);

    useLayoutEffect(() => {
      const updateBounds = () => {
        const area = desktop();
        if (window.innerWidth < 640) return;
        setRect(current => current ? fit(current, area) : place(id, area));
      };
      updateBounds();
      const observer = new ResizeObserver(updateBounds);
      observer.observe(ref.current.parentElement);
      return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
      if (!active) return;
      const el = ref.current;
      // Wait until a restored window is visible and no longer inert.
      const frame = requestAnimationFrame(() => {
        if (el.contains(document.activeElement)) return;
        const input = window.innerWidth >= 640 && ["terminal", "safari"].includes(id) && el.querySelector("input");
        (input || el).focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }, [active]);

    function start(event) {
      focusWindow(id);
      if (maximized || event.button !== 0 || !rect || window.innerWidth < 640) return;
      const resize = event.target.closest(".resize-grip");
      if (!resize && (!event.target.closest(".window-header") ||
          event.target.closest("button, input, a, select, .window-controls"))) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = { x: event.clientX, y: event.clientY, resize, rect, pointer: event.pointerId };
    }

    function move(event) {
      const g = gesture.current;
      if (!g || g.pointer !== event.pointerId) return;
      const dx = event.clientX - g.x;
      const dy = event.clientY - g.y;
      const r = g.rect;
      const area = desktop();
      if (g.resize) {
        setRect(fit({ ...r, width: Math.min(area.width - r.left, r.width + dx),
          height: Math.min(area.height - r.top, r.height + dy) }, area));
      } else {
        setRect(fit({ ...r, left: r.left + dx, top: r.top + dy }, area));
        setSnap(area.width < 740 ? null : event.clientX <= 12 ? "left" :
          event.clientX >= window.innerWidth - 12 ? "right" : null);
      }
    }

    function finish(event) {
      if (gesture.current?.pointer !== event.pointerId) return;
      if (snap && event.type === "pointerup") setRect(place(id, desktop(), snap));
      gesture.current = null;
      setSnap(null);
    }

    return (
      <>
        {snap && <div className={"snap-target " + snap} style={{ zIndex: zIndex - 1 }} />}
        <section ref={ref} id={id} tabIndex={-1} aria-label={applications[id][0]}
          className={"app-window" + (maximized ? " maximized" : "")}
          style={{ ...(maximized ? {} : rect), zIndex }}
          data-active={active} data-closing={!!closing} data-minimized={minimized} inert={minimized || !!closing}
          onPointerDownCapture={start} onPointerMove={move} onPointerUp={finish}
          onPointerCancel={finish} onLostPointerCapture={finish}
          onFocusCapture={() => focusWindow(id)}
          onDoubleClick={event => {
            if (window.innerWidth >= 640 && event.target.closest(".window-header") && !event.target.closest("button,input,a,.window-controls")) {
              toggleMaximize(id);
            }
          }}>
          <Component {...props} />
          {!maximized && <div className="resize-grip" aria-hidden="true" />}
        </section>
      </>
    );
  }
  Wrapped.displayName = "WindowWrapper(" + id + ")";
  return Wrapped;
};

export default WindowWrapper;
