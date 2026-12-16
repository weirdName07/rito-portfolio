import { useRef } from "react";
import useWindowStore from "#store/window";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";

const WindowWrapper = (Component, windowKey) => {
  function Wrapped(props) {
    const focusWindow = useWindowStore(state => state.focusWindow);
    const zIndex = useWindowStore(state => state.windows[windowKey].zIndex);
    const ref = useRef(null);

    useGSAP(() => {
      const el = ref.current;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.from(el, { scale: 0.96, opacity: 0, duration: 0.2, ease: "power3.out" });
      }
      const [instance] = Draggable.create(el, {
        trigger: el.querySelector("#window-header"),
        dragClickables: false,
        bounds: "main",
      });
      return () => instance.kill();
    }, []);

    return (
      <section id={windowKey} ref={ref} style={{ zIndex }} className="absolute"
        onPointerDownCapture={() => focusWindow(windowKey)}>
        <Component {...props} />
      </section>
    );
  }
  Wrapped.displayName = "WindowWrapper(" + windowKey + ")";
  return Wrapped;
};

export default WindowWrapper;
