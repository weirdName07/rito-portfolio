import { useEffect, useRef } from "react";

export default function Spectrum({ music, compact = false }) {
  const bars = useRef(null);
  const { getAnalyser } = music;
  const active = music.status === "playing";
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const el = bars.current;
    let frame;
    const analyser = getAnalyser();
    const bins = analyser && new Uint8Array(analyser.frequencyBinCount);
    const items = [...el.children];
    let last = 0;
    const draw = time => {
      if (!active || !motion.matches || document.hidden) return;
      if (time - last > 40) {
        last = time;
        analyser?.getByteFrequencyData(bins);
        items.forEach((bar, i) => {
          const band = Math.floor(Math.pow(i / items.length, 2) * 84) + 1;
          const value = bins ? bins[band] / 255 : .48 + .35 * Math.sin(i * 1.9 + time * .013);
          bar.style.transform = "scaleY(" + (.14 + .86 * value) + ")";
        });
      }
      frame = requestAnimationFrame(draw);
    };
    function refresh() {
      cancelAnimationFrame(frame);
      items.forEach(bar => bar.style.removeProperty("transform"));
      draw(performance.now());
    }
    refresh();
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [active, getAnalyser]);
  return <span ref={bars} aria-hidden="true" className={"spectrum" + (compact ? " mini" : "")}>
    {Array.from({ length: compact ? 8 : 23 }, (_, i) => <i key={i} />)}
  </span>;
}
