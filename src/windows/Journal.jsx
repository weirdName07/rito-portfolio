import { useState } from "react";
import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";
import useWindowStore from "#store/window";
import { usePortfolio } from "../hooks/usePortfolio";
import { openProject } from "../projects";
import Loading from "#components/Loading";
import "./studio.css";
import "./journal.css";

function Books({ books }) {
  const [selection, select] = useState(0);
  const book = books[selection];
  return <>
    <small>ON MY NIGHTSTAND</small><h3>Currently reading</h3>
    <div className="shelf">{books.map((item,i) =>
      <button key={item.title} onClick={() => select(i)} aria-pressed={i === selection}>
        <span>{item.title}</span><i aria-hidden="true" /><em>{item.by}</em>
      </button>)}</div>
    <h4>{book.title} · {book.by}</h4><p>{book.note}</p>
    <a className="inline-link" target="_blank" rel="noreferrer" href={"https://books.google.com/books?q=" + encodeURIComponent(book.title + " " + book.by)}>Find on Google Books ↗</a>
  </>;
}
function Journal() {
  const view = usePortfolio("about");
  const profile = view.data?.profile;
  const tab = useWindowStore(state => state.windows.journal.data?.tab) || "now";
  const open = useWindowStore(state => state.openWindow);
  return <>
    <div className="window-header"><WindowControls target="journal" /><h2>Now & Books</h2></div>
    <article className="scroll-pane journal" key={tab}>
      <div className="chips">{["now", "books"].map(id => <button key={id} onClick={() => open("journal", { tab: id })} aria-pressed={id === tab}>{id === "now" ? "Now" : "Bookshelf"}</button>)}</div>
      {!profile ? <Loading {...view}/> : tab === "books" ? <Books books={profile.books}/> : <>
        <small>FROM BENGALURU</small><h3>What I’m learning and building</h3>
        <p>{profile.interests}</p>
        {profile.now.map(([name, note, id]) => <section key={name}>
          <h4>{name}</h4><p>{note}</p>
          <button className="inline-link" onClick={() => openProject(id)}>Related project ↗</button>
        </section>)}
      </>}
    </article>
  </>;
}
const JournalWindow = WindowWrapper(Journal, "journal");
export default JournalWindow;
