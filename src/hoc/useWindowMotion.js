import { useLayoutEffect, useRef } from "react";

// Focus can move to another app while a surface is still animating.
// This layer is local to .workspace, below the Dock and menu bar.
let topMotion = 1000000000;
export function nextMotionLayer() {
  return ++topMotion;
}

const mix = (a, b, progress) => a + (b - a) * progress;
function ease(t) {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
}

function transform(x, y, width, height, source) {
  return "translate3d(" + x + "px," + y + "px,0) scale(" + width / source.width + "," + height / source.height + ")";
}

// The lower edge bends into the icon first. The upper edge then follows it down.
// Keep both boundaries inside one transformed surface, including for off-centre windows.
function genieFrames(source, icon) {
  const motionLayer = nextMotionLayer();
  const x = icon.left + icon.width / 2 - source.left;
  const y = icon.top + icon.height / 2 - source.top;
  const tip = icon.width * .23;
  const rows = Array.from({ length: 21 }, (_, i) => i / 20);
  return Array.from({ length: 37 }, (_, i) => {
    const t = i / 36;
    const top = (y - tip) * ease((t - .19) / .81);
    const bottom = mix(source.height, y + tip, ease(t / .62));
    const leading = ease(t / .55);
    const trailing = ease((t - .3) / .7);
    // Project the entire live surface onto a trapezoid so its contents also
    // narrow towards the Dock. Limit perspective to keep the title bar legible.
    const upperX = (x - tip) * trailing;
    const upperWidth = mix(source.width, tip * 2, trailing);
    const lowerWidth = mix(source.width, tip * 2, leading);
    const depth = Math.min(2.1, upperWidth / lowerWidth);
    const lowerX = mix(source.width / 2, x, leading) - upperWidth / depth / 2;
    const matrix = [
      upperWidth / source.width, 0, 0, 0,
      (lowerX * depth - upperX) / source.height, (bottom * depth - top) / source.height, 0, (depth - 1) / source.height,
      0, 0, 1, 0,
      upperX, top, 0, 1,
    ];

    // Convert the curved silhouette back to unprojected coordinates for clipping.
    function point(row, start, end) {
      const bend = mix(trailing, leading, ease(row));
      const local = row / (depth + row * (1 - depth));
      const width = mix(upperWidth, upperWidth / depth, row);
      const offset = mix(upperX, lowerX, row);
      const percent = 100 * (mix(start, end, bend) - offset) / width;
      return percent.toFixed(3) + "% " + (local * 100).toFixed(3) + "%";
    }
    const edge1 = rows.map(row => point(row, 0, x - tip));
    const edge2 = rows.map(row => point(row, source.width, x + tip)).reverse();
    return {
      zIndex: motionLayer, visibility: "visible", transformOrigin: "0 0", opacity: 1 - ease((t - .8) / .2),
      transform: "matrix3d(" + matrix.join(",") + ")",
      clipPath: "polygon(" + [...edge1, ...edge2].join(",") + ")",
    };
  });
}

export default function useWindowMotion(ref, id, minimized, maximized, rect) {
  const previous = useRef({ minimized, maximized });
  const running = useRef(null);

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { minimized, maximized };
    const docking = before.minimized !== minimized;
    if (!docking && before.maximized === maximized) return;
    const el = ref.current;
    if (!el.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      running.current?.cancel();
      return;
    }
    if (docking && running.current?.id === "genie" && running.current.playState === "running") {
      running.current.reverse();
      return;
    }
    running.current?.cancel();
    const box = el.getBoundingClientRect();
    if (docking) {
      const mobile = window.innerWidth < 640;
      const root = mobile ? ".phone-home" : "#dock";
      const icon = document.querySelector(root + ' [data-id="' + id + '"]')?.getBoundingClientRect();
      if (!icon?.width) return;
      // On phones some icons are above the centre of the app. Collapse directly into them.
      const frames = mobile ? [
        { transform: "none", opacity: 1, visibility: "visible", transformOrigin: "0 0" },
        { transform: transform(icon.left - box.left, icon.top - box.top, icon.width, icon.height, box),
          opacity: 0, visibility: "visible", transformOrigin: "0 0" },
      ] : genieFrames(box, icon);
      running.current = el.animate(frames, {
        id: "genie", direction: minimized ? "normal" : "reverse",
        duration: mobile ? 310 : 540, easing: mobile ? "ease-in-out" : "linear",
      });
    } else if (rect && window.innerWidth >= 640) {
      // Lay out once at the new size, then animate from the previous bounds.
      const area = el.parentElement.getBoundingClientRect();
      const from = maximized ? { ...rect, left: area.left + rect.left, top: area.top + rect.top } : area;
      running.current = el.animate([
        { transformOrigin: "0 0", transform: transform(from.left - box.left, from.top - box.top, from.width, from.height, box) },
        { transformOrigin: "0 0", transform: "none" },
      ], { id: "zoom", duration: 380, easing: "cubic-bezier(.22,.76,.2,1)" });
    }
  }, [ref, id, minimized, maximized, rect]);
}
