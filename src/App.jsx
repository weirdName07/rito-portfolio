import { lazy, Suspense } from "react";
import { Navbar, Welcome, Dock } from "#components";
import useWindowStore from "#store/window";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";

gsap.registerPlugin(Draggable);

const apps = {
  terminal: lazy(() => import("#windows/Terminal")),
  safari: lazy(() => import("#windows/Safari")),
  resume: lazy(() => import("#windows/Resume")),
  finder: lazy(() => import("#windows/Finder")),
  txtfile: lazy(() => import("#windows/Text")),
  imgfile: lazy(() => import("#windows/Image")),
};

function DesktopWindow({ name }) {
  const Window = apps[name];
  const isOpen = useWindowStore(state => state.windows[name].isOpen);
  if (!isOpen) return null;
  return (
    <Suspense fallback={<div role="status" className="abs-center rounded-md bg-white px-4 py-2">Loading…</div>}>
      <Window />
    </Suspense>
  );
}

export default function App() {
  return (
    <main>
      <Navbar />
      <Welcome />
      <Dock />
      {Object.keys(apps).map(name => (
        <DesktopWindow key={name} name={name} />
      ))}
    </main>
  );
}
