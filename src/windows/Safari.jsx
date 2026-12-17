import WindowControls from "#components/WindowControls";
import WindowWrapper from "#hoc/WindowWrapper";
import { ChevronLeft, ChevronRight, Plus, Search, House, X, Globe } from "lucide-react";
import { useState, useRef } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import Loading from "#components/Loading";
import SitePreview from "./SitePreview";
import { resolveAddress } from "./address";

function StartPage({ visit, content }) {
  const { article, featured, socials } = content;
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
      <button className="reading" onClick={() => visit(article.link)}>
        <img src={article.image} alt="" />
        <span>
          <small>{article.author} on Substack · {article.date}</small>
          <strong>{article.title}</strong>
          <span>Preview article →</span>
        </span>
      </button>
    </div>
  );
}

const blank = id => ({ id, pages: [""], index: 0 });
const label = tab => tab.pages[tab.index] ? (new URL(tab.pages[tab.index]).hostname || "About Rito") : "Start Page";

function Safari() {
  const [tabs, setTabs] = useState([blank(1)]);
  const next = useRef(2);
  const [id, setId] = useState(1);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const view = usePortfolio("safari");
  const address = useRef(null);
  const tab = tabs.find(item => item.id === id);
  const url = tab.pages[tab.index];

  function select(item) {
    setId(item.id);
    setInput(item.pages[item.index]);
    setError(false);
  }
  function replace(item) {
    setTabs(tabs.map(old => old.id === item.id ? item : old));
    select(item);
  }
  function visit(value) {
    const target = value.trim().toLowerCase() === "about:rito" ? "about:rito" : resolveAddress(value);
    if (target === null) return setError(true);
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
          <button type="submit" title="Preview website">Go</button>
        </form>
      </div>
      <div className="tabs">
        {tabs.map(item => <div key={item.id} data-selected={item === tab}>
          <button aria-pressed={item === tab} onClick={() => select(item)}>{label(item)}</button>
          <button aria-label={"Close tab " + label(item)} onClick={() => close(item)}><X size={14} /></button>
        </div>)}
      </div>
      {error && <p role="alert" className="p-3">Enter a valid HTTP or HTTPS address.</p>}
      {!view.data ? <Loading {...view} /> : !url ? <StartPage visit={visit} content={view.data} /> :
        url === "about:rito" ? <article className="article-preview scroll-pane"><small>Internal report · 3 AM</small><h3>One more query.</h3><p>Queries run since “one more query” — 47.</p><p>Root cause — a trailing space.</p><p>Recommendation — go to bed.</p></article> : <SitePreview key={url} url={url} content={view.data} />}
    </>
  );
}

const SafariWindow = WindowWrapper(Safari, "safari");
export default SafariWindow;
