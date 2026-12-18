import { useEffect, useRef, useState } from "react";
import { Terminal as TerminalIcon } from "lucide-react";
import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";
import useWindowStore from "#store/window";
import { requestPortfolio, usePortfolio } from "../hooks/usePortfolio";
import { complete } from "../terminal/completion";
import "./terminal.css";

const LIMIT = 100;

function Prompt({ cwd }) {
  return <span className="prompt">guest@rito <span>{cwd}</span> $ </span>;
}

function Session({ initial }) {
  const [cwd, setCwd] = useState("/");
  const [line, setLine] = useState("");
  const [entries, setEntries] = useState([{ cwd: "/", command: "skills", output: initial.skills }]);
  const [pending, setPending] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const history = useRef([]);
  const cursor = useRef(0);
  const draft = useRef("");
  const request = useRef(null);
  const input = useRef(null);
  const screen = useRef(null);
  const openWindow = useWindowStore(state => state.openWindow);
  const closeWindow = useWindowStore(state => state.closeWindow);

  useEffect(() => {
    if (input.current.closest("[data-active=true]")) input.current.focus({ preventScroll: true });
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    screen.current.scrollTop = screen.current.scrollHeight;
  }, [entries, pending, suggestions]);

  async function run(value) {
    const command = value.trim();
    if (!command || request.current) return;
    history.current = [...history.current, command].slice(-LIMIT);
    cursor.current = history.current.length;
    setLine("");
    setSuggestions([]);
    input.current.focus();
    const append = result => setEntries(old =>
      [...old, { ...result, command, cwd }].slice(-LIMIT)
    );
    if (command === "exit") return closeWindow("terminal");
    if (command === "clear") return setEntries([]);
    if (command === "history") {
      return append({ output: history.current.map((c, i) => (i + 1) + "  " + c).join("\n") });
    }

    const controller = new AbortController();
    request.current = controller;
    setPending(command);
    try {
      const result = await requestPortfolio("terminal", controller.signal, { command, cwd });
      if (controller.signal.aborted) return;
      setCwd(result.cwd);
      append(result);
      if (["sql", "dashboard", "tour"].includes(result.action)) openWindow("studio", { tab: result.action });
      if (["books", "now"].includes(result.action)) openWindow("journal", { tab: result.action });
      if (["slack","arcade","world","contact"].includes(result.action)) openWindow(result.action);
      if (result.action === "resume") openWindow("resume");
    } catch {
      append({ error: controller.signal.aborted ? "^C" : "Couldn’t reach the portfolio. Press ↑ then Enter to retry." });
    } finally {
      request.current = null;
      setPending(false);
    }
  }

  function keyDown(event) {
    if (event.nativeEvent.isComposing) return;
    const { key, ctrlKey, shiftKey } = event;
    if (ctrlKey && key === "c" && pending) {
      request.current?.abort();
    } else if (ctrlKey && key === "l") {
      event.preventDefault();
      setEntries([]);
      setSuggestions([]);
    } else if (!pending && (key === "ArrowUp" || key === "ArrowDown")) {
      event.preventDefault();
      const end = history.current.length;
      if (cursor.current === end) draft.current = line;
      cursor.current = Math.max(0, Math.min(end, cursor.current + (key === "ArrowUp" ? -1 : 1)));
      setLine(history.current[cursor.current] ?? draft.current);
      setSuggestions([]);
    } else if (!pending && key === "Tab" && !shiftKey && !suggestions.length) {
      const matches = complete(line, cwd, initial);
      if (!matches.length || matches[0] === line) return;
      event.preventDefault();
      if (matches.length === 1) setLine(matches[0]);
      else setSuggestions(matches);
    }
  }

  return (
    <>
      <div ref={screen} className="shell" onClick={() => {
        if (window.getSelection()?.isCollapsed) input.current.focus();
      }}>
        <div role="log" aria-label="Terminal output">
          {entries.map(({ cwd, command, output, error }, i) => (
            <div className="entry" key={i}>
              <div><Prompt cwd={cwd} />{command}</div>
              {output && <pre>{output}</pre>}
              {error && <pre className="failure">{error}</pre>}
            </div>
          ))}
          {suggestions.length > 0 && <pre>{suggestions.join("\n")}</pre>}
        </div>
        <form onSubmit={event => { event.preventDefault(); run(line); }}>
          <Prompt cwd={cwd} />
          <input ref={input} value={pending || line} readOnly={!!pending}
            aria-label="Terminal command" autoComplete="off" autoCapitalize="off"
            spellCheck={false} maxLength={256} placeholder="Type help to explore"
            onChange={event => { setLine(event.target.value); setSuggestions([]); }}
            onKeyDown={keyDown} />
          {pending && <span role="status">Running…</span>}
        </form>
      </div>
      <footer aria-label="Run a command">
        {["help", "ls", "projects", "contact", "resume"].map(command => (
          <button key={command} disabled={!!pending} onClick={() => run(command)}>{command}</button>
        ))}
      </footer>
    </>
  );
}

function Terminal() {
  const { data, failed, retry } = usePortfolio("terminal");
  return (
    <>
      <div className="window-header">
        <WindowControls target="terminal" />
        <h2><TerminalIcon size={16} /> Terminal — guest@rito</h2>
      </div>
      {data ? <Session initial={data} /> : (
        <div className="shell" role="status">
          {failed ? <>Couldn’t start Terminal. <button className="underline" onClick={retry}>Retry</button></>
            : "Loading skills…"}
        </div>
      )}
    </>
  );
}

const TerminalWindow = WindowWrapper(Terminal, "terminal");
export default TerminalWindow;
