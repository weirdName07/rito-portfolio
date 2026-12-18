import { projectPath } from "../project-routes";
import { openStudio } from "../projects";
import { useRef, useState } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";
import useLocationStore from "#store/location";
import useWindowStore from "#store/window";
import Loading from "#components/Loading";
import { usePortfolio } from "../hooks/usePortfolio";

const keyOf = item => item.type || "project-" + item.id;

function Folders({ locations, studies }) {
  const openWindow = useWindowStore(state => state.openWindow);
  const { activeKey, setActiveKey } = useLocationStore();
  const [query, setQuery] = useState("");
  const dialog=useRef(null);
  const [peek,preview]=useState(null);
  const [shared, setShared] = useState("");
  const favorites = Object.values(locations);
  const projects = locations.work.children;
  const current = [...favorites, ...projects].find(item => keyOf(item) === activeKey) || locations.work;
  const study = !current.type && studies[current.id];
  const results = query.trim() ? [...projects, ...locations.about.children, ...locations.resume.children]
    .filter(item => item.name.replace("SENT1NEL", "SENT1NEL Sentinel").toLowerCase().includes(query.toLowerCase().trim())) : current.children;

  function closePeek(launch) {
    const node = dialog.current;
    const finish = () => {
      node.close();
      if (launch) openItem(peek);
    };
    if (!node.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    if (node.getAnimations().some(animation=>animation.id==="dismiss-preview")) return;
    node.animate([{opacity:1,transform:"none"},{opacity:0,transform:"scale(.9)"}],{
      id:"dismiss-preview",duration:190,easing:"ease-in"
    }).onfinish=finish;
  }

  function openItem(item) {
    setQuery("");
    if (item.kind === "folder") return setActiveKey(keyOf(item));
    if (item.fileType === "pdf") return openWindow("resume");
    openWindow(item.fileType + "file", item);
  }

  function list(title, items) {
    return (
      <div>
        <h3>{title}</h3>
        {items.map(item => (
          <button key={keyOf(item)} onClick={() => openItem(item)}
            title={item.name} aria-current={item === current ? "page" : undefined}>
            <img src={item.icon} alt="" /><span>{item.name}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="finder-body">
      <dialog className="peek" ref={dialog} aria-label="Quick Look" onCancel={event=>{event.preventDefault();closePeek(false);}} onKeyDown={e=>{if(e.key==="Escape" || e.code==="Space"){e.preventDefault();e.stopPropagation();closePeek(false);}}}>
        {peek && <><img src={peek.imageUrl || peek.icon} alt=""/><strong>{peek.name}</strong><p>{peek.kind==="folder"?studies[peek.id]?.goal:peek.description?.toString().slice(0,240) || peek.fileType}</p>
          <button onClick={()=>closePeek(true)}>Open</button><button onClick={()=>closePeek(false)}>Done</button></>}
      </dialog>
      <div className="sidebar">
        {list("Favourites", favorites)}
        {list("Work", projects)}
      </div>
      <div className="files">
        <div className="file-tools">
          <button onClick={() => openItem(locations.work)} disabled={current === locations.work && !query} aria-label="Back to Work">
            <ChevronLeft size={18} />
          </button>
          <b>{query ? "Results" : current.name}</b>
          <label><Search size={15} /><input type="search" placeholder="Search" aria-label="Search Finder"
            value={query} onChange={event => setQuery(event.target.value)} /></label>
        </div>
        <div className="scroll-pane" key={activeKey}>
          <ul className="content" aria-label={current.name}>
            {results.map(item => (
              <li key={item.name}>
                <button onKeyDown={e=>{if(e.code==="Space"){e.preventDefault();preview(item);dialog.current.showModal();}}} onClick={() => openItem(item)}>
                  <img src={item.icon} alt="" />
                  <span>{item.name}</span>
                </button>
              </li>
            ))}
            {!results.length && <li className="col-span-full">{query.trim() === "404" ? "404 • The file you’re looking for was last seen in Downloads." : query ? "No matches" : "Folder is empty"}</li>}
          </ul>
          {study && !query && <article className="study">
            <small>{study.date}</small>
            <h3>{current.name}</h3>
            <h4>Business question</h4><p>{study.goal}</p><h4>Approach</h4>
            <ol aria-label="Analysis workflow">{study.flow.map(step => <li key={step}>{step}</li>)}</ol>
            <h4>Findings and decisions</h4><p>{study.decision}</p>
            <details><summary>Read the full case study</summary>{study.description.map(line => <p key={line}>{line}</p>)}</details>
            <div className="case-links">
              <button onClick={async () => {
                const link = new URL(projectPath(current.id), location.origin).href;
                try { await navigator.clipboard.writeText(link); setShared("Link copied"); }
                catch { setShared(link); }
              }}>Copy project link</button>
              <button onClick={() => openStudio(current.id === 4 ? "dashboard" : current.id === 1 ? "sql" : "skills")}>
                {current.id === 4 ? "Explore the financials" : current.id === 1 ? "Try SQL" : "Explore skills"}
              </button>
            </div>
            {shared && <p role="status">{shared}</p>}
            {study.demo && <a className="inline-link mr-4" href={study.demo} target="_blank" rel="noreferrer">Open {study.name} ↗</a>}
            {study.repo && <a className="inline-link" href={study.repo} target="_blank" rel="noreferrer">View source on GitHub ↗</a>}
          </article>}
        </div>
      </div>
    </div>
  );
}

function Finder() {
  const view = usePortfolio("finder");
  const key = useLocationStore(state => state.activeKey);
  return (
    <>
      <div className="window-header"><WindowControls target="finder" /><h2>Finder</h2></div>
      {view.data ? <Folders key={key} {...view.data} /> : <Loading {...view} />}
    </>
  );
}

const FinderWindow = WindowWrapper(Finder, "finder");
export default FinderWindow;
