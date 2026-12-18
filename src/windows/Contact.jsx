import Signature from "#components/Signature";
import useWindowStore from "#store/window";
import { ArrowUpRight, Check, Copy, Mail, MapPin, FileText, BookOpen } from "lucide-react";
import { useState } from "react";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import Loading from "#components/Loading";
import { usePortfolio } from "../hooks/usePortfolio";

function Contact() {
  const open = useWindowStore(state => state.openWindow);
  const view = usePortfolio("contact");
  const [message, setMessage] = useState("");
  const { profile, socials } = view.data || {};

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setMessage("Copied");
    } catch {
      setMessage("Select the address to copy it");
    }
  }

  return (
    <>
      <div className="window-header"><WindowControls target="contact" /><h2>Contact</h2></div>
      {!profile ? <Loading {...view} /> : (
        <div className="scroll-pane contact-card">
          <div className="cover-scene"><Signature /></div>
          <img className="portrait" src={profile.linkedin.image} alt="" />
          <h3>{profile.name}</h3>
          <p>{profile.role} · SQL, Python & Power BI</p>
          <p className="city"><MapPin size={14}/> {profile.location}</p>
          <p className="contact-intro">Working on something in data or AI? I’d love to hear about it. I’m also always up for a book recommendation or a good geopolitics rabbit hole.</p>
          <div className="contact-actions">
            <a href={"mailto:" + profile.email + "?subject=Hello%20Rito"}><Mail size={16}/> Write to me</a>
            <button onClick={() => open("resume")}><FileText size={16}/> Résumé</button>
            <button onClick={() => open("journal", { tab: "now" })}><BookOpen size={16}/> Now</button>
          </div>
          <div className="contact-links">
            <div>
              <span className="email-address"><Mail size={19} />{profile.email}</span>
              <button onClick={copy} title="Copy email" aria-label="Copy email">
                {message === "Copied" ? <Check size={18} /> : <Copy size={18} />}
              </button>
            </div>
            {socials.map(link => <a key={link.id} href={link.link} target="_blank" rel="noopener noreferrer">
              <img src={link.icon} alt="" />{link.text}<ArrowUpRight size={17} />
            </a>)}
          </div>
          <p role="status">{message}</p>
        </div>
      )}
    </>
  );
}

const ContactWindow = WindowWrapper(Contact, "contact");
export default ContactWindow;
