import { ArrowUpRight, Globe, Search } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { previewable } from "./address";

const pageKey = address => {
  const { hostname, pathname } = new URL(address);
  return hostname.replace(/^www\./, "") + pathname.replace(/\/$/, "");
};

function Website({ site }) {
  const { data, failed } = usePortfolio("preview&site=" + encodeURIComponent(site.origin + site.pathname));
  const live = data?.embeddable && previewable(site.href);
  return (
    <>
      <div className="link-card">
        <Globe />
        <div>
          <small>{site.hostname}</small>
          <h3>{data?.title || (site.pathname === "/" ? site.hostname : site.pathname)}</h3>
          <p>{data?.description || (!data && !failed ? "Looking up this page…" :
            live ? "Live preview below" : "Open this page in your browser to see the full site.")}</p>
        </div>
      </div>
      {live && <iframe src={site.href} referrerPolicy="no-referrer"
        title={site.hostname} sandbox="allow-scripts allow-forms" />}
    </>
  );
}

export default function SitePreview({ url, content }) {
  const { article, featured, socials, profile } = content;
  const site = new URL(url);
  const matches = address => pageKey(url) === pageKey(address);
  const social = socials.find(item => matches(item.link));
  const search = site.hostname === "www.google.com" && site.pathname === "/search";
  let kind = "Website preview";
  let body;
  if (matches(featured.demo) || social?.text === "GitHub") {
    const atlas = matches(featured.demo);
    kind = "Website snapshot";
    body = <a className="snapshot" href={url} target="_blank" rel="noopener noreferrer">
      <img src={atlas ? featured.image : social.image}
        alt={atlas ? "ATLAS market dashboard" : profile.name + " on GitHub"} />
    </a>;
  } else if (social?.text === "LinkedIn") {
    kind = "LinkedIn · Profile snapshot";
    body = <article className="linkedin-preview">
      <span className="linkedin-brand">LinkedIn</span>
      <img src={profile.linkedin.image} alt={profile.name} />
      <h3>{profile.name}</h3>
      <strong>{profile.linkedin.headline}</strong><p>{profile.location} · {profile.linkedin.connections}</p>
      <a className="inline-link" href={social.link} target="_blank" rel="noopener noreferrer">linkedin.com/in/ritosuvra-ray ↗</a>
      <hr /><h4>About</h4><p>{profile.linkedin.about}</p>
      <hr /><h4>Featured activity · Seekho</h4><p>{profile.linkedin.activity}</p>
      <hr />
      <strong>{profile.timeline[0].title} · {profile.timeline[0].where}</strong>
      <p>{profile.timeline[0].when}</p>
      <hr /><h4>Education</h4><strong>{profile.timeline[1].where}</strong><p>{profile.timeline[1].title}</p><p>{profile.timeline[1].detail}</p>
      <a className="inline-link" href={social.link} target="_blank" rel="noopener noreferrer">View on LinkedIn ↗</a>
    </article>;
  } else if (matches(article.link) || matches(article.canonical)) {
    kind = "Substack article";
    body = <article className="article-preview">
      <small>{article.author} on Substack · {article.date}</small>
      <h3>{article.title}</h3>
      <p>{article.summary}</p>
      <img src={article.image} alt="" />
      <a href={article.canonical} target="_blank" rel="noopener noreferrer">Read on Substack ↗</a>
    </article>;
  } else if (search) {
    kind = "Google Search";
    body = <div className="link-card"><Search /><div><small>Search Google for</small>
      <h3>{site.searchParams.get("q")}</h3>
      <p>Use Open in browser to see your search results.</p></div></div>;
  } else {
    body = <Website site={site} />;
  }

  return (
    <>
      <div className="preview-bar">
        <span>{kind}</span>
        <a target="_blank" rel="noopener noreferrer" href={url}>Open in browser <ArrowUpRight size={16} /></a>
      </div>
      <div className="scroll-pane site-preview">{body}</div>
    </>
  );
}
