import WindowControls from "#components/WindowControls";
import WindowWrapper from "#hoc/WindowWrapper";
import { ChevronLeft, ChevronRight, Plus, Search, Share, ExternalLink } from "lucide-react";
import { useState, useRef } from "react";

const makeId = () => Math.random().toString(36).slice(2, 9);

const Safari = () => {
  const iframeRef = useRef(null);
  const [tabs, setTabs] = useState([
    { id: makeId(), title: "Google", url: "https://www.google.com", external: false },
  ]);
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [input, setInput] = useState(tabs[0].url);

  const activeTab = tabs.find((t) => t.id === activeId) || tabs[0];

  const addTab = (url = "about:blank") => {
    const id = makeId();
    const newTab = { id, title: url, url, external: false };
    setTabs((s) => [...s, newTab]);
    setActiveId(id);
    setInput(url);
  };

  const closeTab = (id) => {
    const newTabs = tabs.filter((t) => t.id !== id);
    if (newTabs.length === 0) {
      // create a new blank tab instead of leaving none
      const nid = makeId();
      const blank = { id: nid, title: "New Tab", url: "about:blank", external: false };
      setTabs([blank]);
      setActiveId(nid);
      setInput(blank.url);
      return;
    }

    setTabs(newTabs);
    if (id === activeId) {
      setActiveId(newTabs[0].id);
      setInput(newTabs[0].url);
    }
  };

  const isBlockedDomain = (host) => {
    const blocked = [
      "google.com",
      "www.google.com",
      "youtube.com",
      "www.youtube.com",
      "accounts.google.com",
      "linkedin.com",
      "www.linkedin.com",
      "github.com",
      "www.github.com",
    ];
    return blocked.some((b) => host.includes(b));
  };

  const navigate = (url) => {
    let final = url;
    if (!/^https?:\/\//i.test(url)) final = `https://${url}`;

    try {
      const host = new URL(final).host;
      if (isBlockedDomain(host)) {
        // Open in real browser when site disallows framing
        window.open(final, "_blank");
        // mark tab as external and update url
        setTabs((s) => s.map((t) => (t.id === activeId ? { ...t, url: final, external: true } : t)));
        setInput(final);
        return;
      }
    } catch (e) {
      // ignore URL parse errors
    }

    setTabs((s) => s.map((t) => (t.id === activeId ? { ...t, url: final, external: false } : t)));
    setInput(final);
  };

  const onGo = () => {
    const url = input.trim();
    navigate(url);
  };

  return (
    <>
      <div id="window-header">
        <WindowControls target="safari" />

        <div className="flex items-center gap-2 ml-4">
          <ChevronLeft className="icon" />
          <ChevronRight className="icon" />
        </div>

        <div className="flex-1 flex-col">
          <div className="tabs flex items-center gap-2 overflow-x-auto max-w-full">
            {tabs.map((t) => (
              <div
                key={t.id}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-md cursor-pointer ${t.id === activeId ? "bg-white/70" : "bg-transparent"}`}
                onClick={() => {
                  setActiveId(t.id);
                  setInput(t.url);
                }}
              >
                <span className="text-sm">{t.title.length > 20 ? t.title.slice(0, 18) + "…" : t.title}</span>
                <button
                  className="ml-2 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(t.id);
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
            <button className="icon" onClick={() => addTab("https://www.google.com")} title="New tab">
              <Plus />
            </button>
          </div>

          <div className="search mt-2 flex items-center gap-2 bg-white/10 rounded px-3 py-1">
            <Search className="icon" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onGo()}
              className="flex-1 bg-transparent outline-none placeholder:text-sm text-black"
            />
            <button className="px-3 py-1 bg-white/20 rounded" onClick={onGo}>
              Go
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Share className="icon" />
        </div>
      </div>

      <div className="browser-window bg-white p-2">
        {activeTab?.external ? (
          <div className="p-6 text-center">
            <p className="mb-3">This site cannot be embedded. It was opened in a new browser tab.</p>
            <a href={activeTab.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded">
              Open Link <ExternalLink size={14} />
            </a>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            src={activeTab?.url}
            title={activeTab?.title}
            className="w-full h-[60vh] border-none"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
          />
        )}
      </div>
    </>
  );
};

const SafariWindow = WindowWrapper(Safari, "safari");

export default SafariWindow;
