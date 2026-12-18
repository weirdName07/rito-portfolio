import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import Loading from "#components/Loading";
import { usePortfolio } from "../hooks/usePortfolio";
import useWindowStore from "#store/window";

function About() {
  const view = usePortfolio("about");
  const { profile, featured } = view.data || {};
  const open = useWindowStore(state => state.openWindow);
  return (
    <>
      <div className="window-header"><WindowControls target="about" /><h2>About Rito</h2></div>
      {!profile ? <Loading {...view} /> : <article className="scroll-pane bio">
        <img className="portrait" src={profile.image} alt={profile.name} />
        <small>{profile.role}</small>
        <h3>{profile.name}</h3>
        <p>{profile.bio}</p><p>{profile.story}</p><p>{profile.interests}</p>
        <div className="actions">
          <button onClick={() => open("journal", { tab: "now" })}>Now & books</button>
          <button onClick={() => open("resume")}>View résumé</button>
          <button onClick={() => open("contact")}>Get in touch</button>
        </div>
        <h4>Experience & education</h4>
        {profile.timeline.map((item, index) => <details key={item.where} open={index === 0}>
          <summary><strong>{item.where}</strong> <small>{item.when}</small></summary>
          <h5>{item.title}</h5><p>{item.detail}</p>
        </details>)}
        <h4>{featured.name}</h4><p>{featured.description}</p>
        <div className="actions">
          <a href={featured.demo} target="_blank" rel="noreferrer">Open markets dashboard ↗</a>
          <a href={featured.repo} target="_blank" rel="noreferrer">Source on GitHub ↗</a>
        </div>
      </article>}
    </>
  );
}

const AboutWindow = WindowWrapper(About, "about");
export default AboutWindow;
