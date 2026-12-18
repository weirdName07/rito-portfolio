import { useState } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import useWindowStore from "#store/window";
import { openProject } from "../projects";

export default function Garden({ profile }) {
  const article = usePortfolio("safari").data?.article;
  const photos = usePortfolio("gallery").data?.photos;
  const open = useWindowStore((s) => s.openWindow);
  const [topic, set] = useState("All");
  return (
    <>
      <small>FIELD NOTES</small>
      <h3>Digital garden</h3>
      <div className="chips">
        {["All", "Writing", "Experiments", "Timeline"].map((t) => (
          <button key={t} aria-pressed={topic === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {["All", "Writing"].includes(topic) && (
        <>
          {article && (
            <section>
              <small>SUBSTACK · {article.date}</small>
              <h4>{article.title}</h4>
              <p>{article.summary}</p>
              <a className="inline-link" href={article.canonical} target="_blank" rel="noreferrer">
                Read on Substack ↗
              </a>
            </section>
          )}
          <section>
            <small>GEOPOLITICS</small>
            <h4>Following the long way round</h4>
            <p>
              If a container goes around the Cape instead of through Suez, the first thing I’d want to see is
              how much inventory the buyer has left. The same delay can mean very different things to two
              shops on the same street.
            </p>
            <button className="inline-link" onClick={() => open("world")}>
              Compare routes ↗
            </button>
          </section>
        </>
      )}
      {["All", "Experiments"].includes(topic) &&
        profile.now
          .filter((_, i) => i !== 2)
          .map(([title, body, id]) => (
            <section key={id}>
              <small>AI EXPERIMENT</small>
              <h4>{title}</h4>
              <p>{body}</p>
              <button className="inline-link" onClick={() => openProject(id)}>
                View project ↗
              </button>
            </section>
          ))}
      {["All", "Timeline"].includes(topic) && (
        <>
          {profile.log.map(([month, title, body]) => (
            <section key={month}>
              <small>{month}</small>
              <h4>{title}</h4>
              <p>{body}</p>
            </section>
          ))}
          {profile.timeline.map((event, i) => (
            <section className="garden-event" key={event.where}>
              {photos?.[i] && (
                <button onClick={() => open("photos")}>
                  <img alt={"Open gallery · " + photos[i].name} src={photos[i].url} />
                </button>
              )}
              <small>{event.when}</small>
              <h4>{event.where}</h4>
              <p>{event.detail}</p>
            </section>
          ))}
        </>
      )}
    </>
  );
}
