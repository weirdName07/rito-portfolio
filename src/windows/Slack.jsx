import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  AtSign,
  Bookmark,
  ChevronDown,
  Hash,
  Home,
  Menu,
  MessageSquare,
  Search,
  SendHorizontal,
  Smile,
  Square,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";
import useWindowStore from "#store/window";
import { usePortfolio } from "../hooks/usePortfolio";
import { openProject } from "../projects";
import "./slack.css";

const portrait = "/images/rito-linkedin.jpeg";
const name = "Ritosuvra Ray";
const channels = ["projects", "reading-room", "off-topic"];
const starters = ["What did you do at Mu Sigma?", "Show me ATLAS", "What are you reading?"];
const hello = "hey, i’m Rito 👋 how’s it going? always up for a chat.";
const clock = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
function Message({ item, saved, save }) {
  const me = item.role === "user";
  return (
    <article className="dm-row">
      {me ? (
        <span className="dm-guest">
          <UserRound size={22} />
        </span>
      ) : (
        <img src={portrait} alt="" />
      )}
      <div>
        <strong>{me ? "You" : name}</strong>
        <time>{item.time}</time>
        <p>{item.content}</p>
        {item.id && (
          <button className="dm-link" onClick={() => openProject(item.id)}>
            Open case study <ArrowUpRight size={14} />
          </button>
        )}
      </div>
      {save && (
        <button aria-label={saved ? "Remove bookmark" : "Save message"} aria-pressed={saved} onClick={save}>
          <Bookmark size={16} />
        </button>
      )}
    </article>
  );
}

function Channel({ channel, data, open }) {
  if (!data) return <p>Loading workspace…</p>;
  const { profile, studies } = data;
  const items =
    channel === "projects"
      ? Object.entries(studies).map(([id, s]) => [s.name, s.goal, () => openProject(+id)])
      : channel === "reading-room"
        ? profile.books.map((book) => [book.title, book.note, () => open("journal", { tab: "books" })])
        : [
            ["Geopolitics", profile.interests, () => open("journal", { tab: "garden" })],
            ["Experiments", profile.now[0][1], () => open("journal", { tab: "now" })],
          ];
  return items.map(([title, body, action]) => (
    <button key={title} onClick={action} className="dm-topic">
      <strong>{title} ↗</strong>
      <p>{body}</p>
    </button>
  ));
}

function Slack() {
  const { data, failed, retry } = usePortfolio("studio");
  const provider = data?.chatProvider;
  const available = provider === "ollama" || provider === "groq";
  const open = useWindowStore((state) => state.openWindow);
  const [room, go] = useState(name);
  const [drawer, show] = useState(false);
  const [query, search] = useState("");
  const [text, edit] = useState("");
  const [share, setShare] = useState(null);
  const [entries, write] = useState([]);
  const [reply, stream] = useState(null);
  const [problem, report] = useState("");
  const [saved, mark] = useState([]);
  const [emoji, pick] = useState(false);
  const [clear, confirm] = useState(false);
  const log = useRef(null);
  const request = useRef(null);
  const input = useRef(null);
  const pending = reply !== null;
  const dm = room === name && !query;
  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
  }, []);
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = dm ? el.scrollHeight : 0;
  }, [entries, reply, dm, room, problem]);
  function navigate(id) {
    go(id);
    show(false);
    search("");
    confirm(false);
    pick(false);
  }
  function stop() {
    request.current?.abort();
    request.current = null;
    stream(null);
  }
  async function send(value) {
    const prompt = value.trim();
    if (!available || request.current || pending || !prompt) return;
    const control = new AbortController();
    request.current = control;
    const next = [...entries, { role: "user", content: prompt, time: clock() }];
    write(next);
    stream("");
    edit("");
    report("");
    pick(false);
    confirm(false);
    let answer = "";
    try {
      const response = await fetch("/api/portfolio?view=ask", {
        method: "POST",
        signal: control.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(share && data?.sharing ? { share } : {}),
          messages: next
            .slice(-7)
            .map(({ role, content }) => ({ role, content: content.slice(0, role === "user" ? 600 : 1200) })),
        }),
      });
      if (!response.ok)
        throw Error(
          response.status === 429
            ? "Too many messages. Give it a minute."
            : provider === "groq" ? "Couldn’t reach the chat. Try again in a moment."
            : "Couldn’t reach the local AI. Check Ollama and try again.",
        );
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        answer += chunk;
        if (request.current === control) stream(answer);
      }
      if (!answer.trim()) throw Error("Empty response. Please retry.");
      if (request.current === control && share?.first) setShare({ ...share, first: false });
      if (request.current === control)
        write([
          ...next,
          {
            role: "assistant",
            content: answer,
            time: clock(),
            id: Number(response.headers.get("X-Project")) || null,
          },
        ]);
    } catch (err) {
      if (request.current === control) {
        report(err.name === "Error" ? err.message : "Reply interrupted. Please retry.");
        edit(prompt);
        write(entries);
        mark((items) => items.filter((item) => entries.includes(item)));
      }
    } finally {
      if (request.current === control) {
        stream(null);
        request.current = null;
        if (window.innerWidth >= 640)
          requestAnimationFrame(() => {
            if (input.current?.closest("[data-active=true]")) input.current.focus();
          });
      }
    }
  }
  const hits = query
    ? entries.filter((e) => e.content.toLowerCase().includes(query.toLowerCase()))
    : room === "Saved"
      ? saved
      : entries;
  const choose = (item) => mark(saved.includes(item) ? saved.filter((x) => x !== item) : [...saved, item]);
  return (
    <>
      <div className="window-header">
        <WindowControls target="slack" />
        <h2>Slack · Ask Rito</h2>
      </div>
      <div className="slack-shell" data-drawer={drawer}>
        <div className="dm-search">
          <label>
            <Search size={16} />
            <input
              aria-label="Search messages"
              placeholder="Search messages in Rito’s workspace"
              value={query}
              onChange={(e) => {
                show(false);
                search(e.target.value);
              }}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => search("")}>
                <X size={15} />
              </button>
            )}
          </label>
        </div>
        <div className="slack-rail">
          <b>R</b>
          <button onClick={() => navigate("projects")}>
            <Home />
            Home
          </button>
          <button onClick={() => navigate(name)}>
            <MessageSquare />
            DMs
          </button>
          <button onClick={() => navigate("Saved")}>
            <Bookmark />
            Saved
          </button>
          <img src={portrait} alt="" />
        </div>
        <aside>
          <strong>Rito’s workspace</strong>
          <button onClick={() => navigate("Saved")}>
            <Bookmark size={16} /> Saved messages
          </button>
          <h4>
            <ChevronDown size={15} /> Channels
          </h4>
          {channels.map((c) => (
            <button key={c} aria-pressed={room === c} onClick={() => navigate(c)}>
              <Hash size={16} />
              {c}
            </button>
          ))}
          <h4>
            <ChevronDown size={15} /> Direct messages
          </h4>
          <button aria-pressed={room === name} onClick={() => navigate(name)}>
            <img src={portrait} alt="" />
            {name}
          </button>
          <button onClick={() => open("contact")}>
            <AtSign size={16} /> Contact Rito ↗
          </button>
        </aside>
        <section className="dm-main">
          <header>
            <button className="dm-menu" aria-label="Toggle channels" onClick={() => show(!drawer)}>
              {drawer ? <X /> : <Menu />}
            </button>
            {dm && <img src={portrait} alt="" />}
            <div className="dm-identity"><b>{query ? "Search results" : channels.includes(room) ? "# " + room : room}</b>
              {dm && <span>AI portfolio assistant</span>}
            </div>
            {dm && (
              <>
                <button aria-label="Clear conversation" onClick={() => confirm(!clear)}>
                  <Trash2 size={17} />
                </button>
              </>
            )}
          </header>
          {clear && dm && (
            <div className="dm-clear">
              Clear messages and bookmarks?{" "}
              <button
                onClick={() => {
                  stop();
                  setShare(null);
                  write([]);
                  mark([]);
                  edit("");
                  confirm(false);
                  report("");
                }}
              >
                Clear
              </button>{" "}
              <button onClick={() => confirm(false)}>Cancel</button>
            </div>
          )}
          <div className="dm-log" role="log" aria-label="Workspace messages" ref={log}>
            {dm && (
              <>
                <div className="dm-intro">
                  <img src={portrait} alt="" />
                  <h3>{name}</h3>
                  <p>
                    {failed ? <button onClick={retry}>Retry connecting</button>
                      : !data ? "Connecting…"
                      : provider === "groq"
                        ? "AI portfolio assistant · Groq processes up to 7 recent messages. Leave out private details. Closing Slack clears your local chat."
                        : provider === "ollama"
                          ? "AI portfolio assistant · Runs locally. This chat clears when you close Slack."
                          : "Chat is offline. Explore the channels or open Contact."}
                  </p>
                </div>
                <div className="dm-day">
                  <span>Today</span>
                </div>
                <Message item={{ content: hello }} />
              </>
            )}
            {!query && channels.includes(room) ? (
              failed ? (
                <button onClick={retry}>Retry loading channels</button>
              ) : (
                <Channel channel={room} data={data} open={open} />
              )
            ) : (
              hits.map((item, i) => (
                <Message key={i} item={item} saved={saved.includes(item)} save={() => choose(item)} />
              ))
            )}
            {!dm && (query || !channels.includes(room)) && !hits.length && (
              <p>{query ? "No matching messages." : "Bookmark a message to find it here."}</p>
            )}
            {dm && !entries.length && available && (
              <div className="dm-suggestions">
                {starters.map((prompt) => (
                  <button key={prompt} onClick={() => send(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            {dm &&
              pending &&
              (reply ? (
                <Message item={{ content: reply }} />
              ) : (
                <p className="dm-typing" role="status">
                  Ritosuvra Ray is typing…
                </p>
              ))}
            {dm && problem && <p role="alert">{problem}</p>}
          </div>
          {dm && available ? (
            <div className="dm-composer">
              {data?.sharing && (
                <label className="dm-share">
                  <input type="checkbox" checked={!!share} disabled={pending}
                    onChange={event => setShare(event.target.checked ? { consent: true, id: crypto.randomUUID(), first: true } : null)} />
                  <span>Email Rito each new message and AI reply via Gmail
                    {share && <small>Uncheck to stop. Clearing the chat won’t delete emails already sent.</small>}
                  </span>
                </label>
              )}
              <textarea
                ref={input}
                maxLength={600}
                rows="2"
                aria-label="Message Ritosuvra Ray"
                placeholder="Message Ritosuvra Ray"
                value={text}
                disabled={pending}
                onChange={(e) => edit(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(text);
                  }
                }}
              />
              <div>
                <button aria-label="Add emoji" onClick={() => pick(!emoji)}>
                  <Smile size={19} />
                </button>
                {emoji ? (
                  ["👋", "😂", "🔥", "🤔", "🙌"].map((icon) => (
                    <button
                      key={icon}
                      onClick={() => {
                        if (text.length + icon.length <= 600) edit(text + icon);
                        pick(false);
                        input.current?.focus();
                      }}
                    >
                      {icon}
                    </button>
                  ))
                ) : (
                  <span>{text.length > 500 ? text.length + "/600" : "Shift + Enter for a new line"}</span>
                )}
                {pending ? (
                  <button
                    className="dm-send"
                    aria-label="Stop reply"
                    onClick={() => {
                      stop();
                      edit(entries.at(-1).content);
                      write(entries.slice(0, -1));
                      mark(saved.filter((x) => x !== entries.at(-1)));
                    }}
                  >
                    <Square size={16} />
                  </button>
                ) : (
                  <button
                    className="dm-send"
                    aria-label="Send message"
                    disabled={!text.trim()}
                    onClick={() => send(text)}
                  >
                    <SendHorizontal size={18} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button className="dm-back" onClick={() => (dm ? open("contact") : navigate(name))}>
              {dm ? "Contact Rito ↗" : "Back to direct messages"}
            </button>
          )}
        </section>
      </div>
    </>
  );
}
const SlackWindow = WindowWrapper(Slack, "slack");
export default SlackWindow;
