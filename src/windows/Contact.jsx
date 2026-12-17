import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useState } from "react";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import Loading from "#components/Loading";
import { usePortfolio } from "../hooks/usePortfolio";

function Contact() {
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
          <img className="portrait" src={profile.image} alt="" />
          <h3>{profile.name}</h3>
          <p>{profile.role}</p>
          <div className="contact-links">
            <div>
              <a href={"mailto:" + profile.email}><Mail size={19} />{profile.email}</a>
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
