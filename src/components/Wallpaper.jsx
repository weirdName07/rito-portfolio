import { useEffect, useState } from "react";

const cycle = ["dusk", "sunrise", "coast", "forest", "dusk"];
const stops = [0, 7, 13, 17, 21];
function time() {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}
export default function Wallpaper({ name }) {
  const [hour, set] = useState(time);
  useEffect(() => {
    if (name !== "auto") return;
    const timer = setInterval(() => set(time()), 60000);
    return () => clearInterval(timer);
  }, [name]);
  const index = stops.findLastIndex(start => start <= hour);
  const base = name === "auto" ? (hour<1?"midnight":cycle[index]) : name;
  const next = name === "auto" && (hour<1 ? "dusk" : cycle[index + 1]);
  const amount = next ? hour < 1 ? hour : (hour - stops[index]) / (stops[index+1] - stops[index]) : 0;
  return <div className="wallpaper" aria-hidden="true">
    <div className={base}/>
    {next && <div className={next} style={{ opacity: amount }} />}
  </div>;
}
