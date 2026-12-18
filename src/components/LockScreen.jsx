import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Camera, ChevronRight, Flashlight, LockKeyhole } from "lucide-react";
import dayjs from "dayjs";
import { PhoneIndicators } from "./StatusIcons";
import Player from "./Player";
import Wallpaper from "./Wallpaper";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";
import "./lock.css";

const phone = matchMedia("(max-width: 639px)");
function subscribe(listener) {
  phone.addEventListener("change", listener);
  return () => phone.removeEventListener("change", listener);
}

function PhoneLock({ music, dismiss }) {
  const wallpaper = usePreferences((state) => state.wallpaper);
  const [now, tick] = useState(() => dayjs());
  const [lit, light] = useState(false);
  const [art, expand] = useState(false);
  const start = useRef(null);
  const track = music.track;

  useEffect(() => {
    const timer = setInterval(() => tick(dayjs()), 1000);
    return () => clearInterval(timer);
  }, []);

  function release(event) {
    if (start.current === null) return;
    const dy = start.current - event.clientY;
    start.current = null;
    const el = event.currentTarget;
    if (event.type === "pointerup" && dy > 55) dismiss();
    else {
      el.style.transition = "translate .24s ease-out";
      el.style.translate = "0 0";
    }
  }

  return (
    <div
      className="phone-lock"
      data-lit={lit}
      data-art={art}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || event.target.closest("button:not(.unlock),input,a"))
          return;
        start.current = event.clientY;
        event.currentTarget.style.transition = "none";
        if (!event.target.closest(".unlock")) event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (start.current === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const distance = Math.max(0, start.current - event.clientY);
        event.currentTarget.style.translate = "0 " + -distance * 0.72 + "px";
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <Wallpaper name={wallpaper} />
      <div className="lock-status">
        <span>Rito</span>
        <span className="island" aria-hidden="true" />
        <span className="indicators">
          <PhoneIndicators online={navigator.onLine} />
        </span>
      </div>
      <div className="lock-clock">
        <LockKeyhole size={20} strokeWidth={2.4} aria-hidden="true" />
        <p>{now.format("dddd, D MMMM")}</p>
        <time dateTime={now.format("HH:mm")}>{now.format("h:mm")}</time>
      </div>
      {track && (
        <div className="lock-media">
          <button
            disabled={!art}
            className="large-cover"
            aria-label="Shrink album art"
            onClick={() => expand(false)}
          >
            <img src={track.cover} alt={track.name} />
          </button>
          <Player music={music} lockArt={() => expand((value) => !value)} />
        </div>
      )}
      <div className="lock-shortcuts">
        <button aria-label="Screen light" aria-pressed={lit} onClick={() => light(!lit)}>
          <Flashlight size={23} />
        </button>
        <button
          aria-label="Open Gallery"
          onClick={() => {
            useWindowStore.getState().openWindow("photos");
            dismiss();
          }}
        >
          <Camera size={25} strokeWidth={2.3} />
        </button>
      </div>
      <button className="unlock" aria-label="Unlock" onClick={dismiss}>
        {music.resumeOnUnlock ? "Swipe up to resume music" : "Swipe up to open"}
      </button>
    </div>
  );
}

export default function LockScreen({ music, dismiss }) {
  const mobile = useSyncExternalStore(subscribe, () => phone.matches);
  if (mobile) return <PhoneLock music={music} dismiss={dismiss} />;
  return (
    <div className="lock-screen">
      <img src="/images/rito02.jpg" alt="" />
      <h2>Rito’s Portfolio</h2>
      <button onClick={dismiss}>
        Enter as guest <ChevronRight size={18} />
      </button>
      {music.resumeOnUnlock && <small>Music will resume when you enter</small>}
      {music.track && <Player music={music} />}
    </div>
  );
}
