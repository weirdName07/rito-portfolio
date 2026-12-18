import { useEffect, useRef } from "react";
import "@fontsource/space-grotesk/latin-400.css";
import { attachParticles } from "./particles";

export default function Welcome() {
  const canvas = useRef(null);
  useEffect(() => attachParticles(canvas.current), []);

  return (
    <section id="welcome">
      <canvas ref={canvas} aria-hidden="true" />
      <h1><span>Welcome to</span> Rito’s Personal Portfolio</h1>
    </section>
  );
}
