import { useEffect, useState } from "react";
import { applications } from "#constants";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";
import "./activity.css";

const badges = {
  slack: "Conversation starter",
  world: "Globe trotter",
  studio: "Number cruncher",
  journal: "Page turner",
  arcade: "Secret level",
  terminal: "Command line regular",
};
function useAchievements() {
  useEffect(
    () =>
      useWindowStore.subscribe(({ windows }) => {
        const { visited = [], change } = usePreferences.getState();
        const opened = Object.keys(badges).filter((id) => windows[id]?.isOpen && !visited.includes(id));
        if (opened.length) change({ visited: [...opened, ...visited] });
      }),
    [],
  );
}

export function Intro() {
  useAchievements();
  const [active, set] = useState(
    () =>
      window.innerWidth >= 640 &&
      !localStorage.getItem("rito-intro") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      location.pathname === "/",
  );
  useEffect(() => {
    if (!active) return;
    const finish = () => set(false);
    localStorage.setItem("rito-intro", "shown");
    const timer = setTimeout(finish, 1550);
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
  }, [active]);
  return (
    active && (
      <div className="boot">
        <div>
          Rito<span>.</span>
          <i />
        </div>
        <button onClick={() => set(false)}>Skip intro</button>
      </div>
    )
  );
}

export default function Activity({ dismiss, music }) {
  const { visited = [], read = 0, change } = usePreferences();
  const open = useWindowStore((s) => s.openWindow);
  return (
    <div className="panel activity">
      <h3>Notification Center</h3>
      {music.track && (
        <button onClick={music.toggle}>
          <img src={music.track.cover} alt="" />
          <span>
            {music.track.name}
            <small>
              {music.status === "playing" ? "Pause" : "Play"} · {music.track.artist}
            </small>
          </span>
        </button>
      )}
      {visited.length > read ? (
        <>
          <button onClick={() => change({ read: visited.length })}>Clear notifications</button>
          {visited.slice(0, visited.length - read).map((id) => (
            <button
              key={id}
              onClick={() => {
                open(id);
                dismiss();
              }}
            >
              <img src={"/images/" + applications[id][1]} alt="" />
              <span>
                {badges[id]}
                <small>Unlocked in {applications[id][0]}</small>
              </span>
            </button>
          ))}
        </>
      ) : (
        <p>No new alerts</p>
      )}
      <h4>
        Discoveries · {visited.length} of {Object.keys(badges).length}
      </h4>
      <div>
        {Object.entries(badges).map(([id, name]) => (
          <span key={id} data-found={visited.includes(id)}>
            {visited.includes(id)
              ? "✓ " + name
              : id === "arcade"
                ? "Try arcade in Terminal"
                : applications[id][0]}
          </span>
        ))}
      </div>
    </div>
  );
}
