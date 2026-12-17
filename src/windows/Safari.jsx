import WindowControls from "#components/WindowControls";
import WindowWrapper from "#hoc/WindowWrapper";
import { ChevronLeft, ChevronRight, Plus, Search, ExternalLink, House, X, Globe } from "lucide-react";
import { useState, useRef } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import Loading from "#components/Loading";
import { previewable, resolveAddress } from "./address";

function StartPage({ visit }) {
  const view = usePortfolio("safari");
  if (!view.data) return <Loading {...view} />;
  const { blogPosts, featured, socials } = view.data;
  return (
    <div className="scroll-pane start-page">
      <h3>Favourites</h3>
      <div className="favorites">
        {[...socials, { text: featured.name, link: featured.demo }].map(site => (
          <button key={site.text} onClick={() => visit(site.link)}>
            <span>{site.icon ? <img src={site.icon} alt="" /> : <Globe />}</span>{site.text}
          </button>
        ))}
      </div>
      <h3>Reading list</h3>
      <div className="reading">
        {blogPosts.map(post => <button key={post.id} onClick={() => visit(post.link)}>
          <img src={post.image} alt="" /><small>JavaScript Mastery · {post.date}</small>
          <strong>{post.title} ↗</strong>
        </button>)}
      </div>
    </div>
  );
}

const blank = id => ({ id, pages: [""], index: 0 });
const label = tab => tab.pages[tab.index] ? new URL(tab.pages[tab.index]).hostname : "Start Page";

function Safari() {
  const [tabs, setTabs] = useState([blank(1)]);
  const next = useRef(2);
  const [id, setId] = useState(1);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [preview, setPreview] = useState(false);
  const address = useRef(null);
  const tab = tabs.find(item => item.id === id);
  const url = tab.pages[tab.index];

  function select(item) {
    setId(item.id);
    setInput(item.pages[item.index]);
    setPreview(false);
    setError(false);
  }
  function replace(item) {
    setTabs(tabs.map(old => old.id === item.id ? item : old));
    select(item);
  }
  function visit(value) {
    const target = resolveAddress(value);
    if (target === null) return setError(true);
    if (target) window.open(target, "_blank", "noopener,noreferrer");
    const pages = [...tab.pages.slice(0, tab.index + 1), target];
    replace({ ...tab, pages, index: pages.length - 1 });
  }
  function add() {
    const item = blank(next.current++);
    setTabs([...tabs, item]);
    select(item);
    address.current.focus();
  }
  function close(item) {
    const others = tabs.filter(old => old !== item);
    if (!others.length) others.push(blank(next.current++));
    setTabs(others);
    if (item === tab) select(others.at(-1));
  }

  return (
    <>
      <div className="window-header">
        <WindowControls target="safari" />
        <h2>Safari</h2>
        <button onClick={add} aria-label="New tab"><Plus size={18} /></button>
      </div>
      <div className="toolbar">
        <button aria-label="Back" disabled={!tab.index} onClick={() => replace({ ...tab, index: tab.index - 1 })}><ChevronLeft size={18} /></button>
        <button aria-label="Forward" disabled={tab.index === tab.pages.length - 1} onClick={() => replace({ ...tab, index: tab.index + 1 })}><ChevronRight size={18} /></button>
        <button aria-label="Home" onClick={() => visit("")}><House size={17} /></button>
        <form onSubmit={event => { event.preventDefault(); visit(input); }}>
          <Search size={15} />
          <input ref={address} aria-label="Search or enter website" placeholder="Search or enter website"
            type="text" autoComplete="off" autoCapitalize="off" onFocus={e => e.target.select()}
            value={input} onChange={e => { setInput(e.target.value); setError(false); }} />
          <button type="submit" title="Open in browser tab">Go <ExternalLink size={13} /></button>
        </form>
      </div>
      <div className="tabs">
        {tabs.map(item => <div key={item.id} data-selected={item === tab}>
          <button aria-pressed={item === tab} onClick={() => select(item)}>{label(item)}</button>
          <button aria-label={"Close tab " + label(item)} onClick={() => close(item)}><X size={14} /></button>
        </div>)}
      </div>
      {error && <p role="alert" className="p-3">Enter a valid HTTP or HTTPS address.</p>}
      {!url ? <StartPage visit={visit} /> : (
        <>
          <div className={"destination" + (preview ? " compact" : "")}>
            <strong>{label(tab)}</strong>
            {!preview && <p>Websites open in a separate browser tab. If the tab didn’t appear, use the link below.</p>}
            <div className="actions">
              <a target="_blank" rel="noopener noreferrer" href={url}>Open in browser ↗</a>
              {previewable(url) && <button onClick={() => setPreview(!preview)}>{preview ? "Hide preview" : "Preview here"}</button>}
            </div>
          </div>
          {preview && <iframe key={url} className="flex-1 w-full" src={url}
            referrerPolicy="no-referrer" title={label(tab)} sandbox="allow-scripts allow-forms" />}
        </>
      )}
    </>
  );
}

const SafariWindow = WindowWrapper(Safari, "safari");
export default SafariWindow;
