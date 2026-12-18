import { env } from "node:process";
import nodemailer from "nodemailer";
import { profile } from "./profile.js";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

function credentials(settings) {
  const user = settings.CHAT_EMAIL_FROM?.trim();
  const pass = settings.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!/^[a-z0-9.]+@gmail\.com$/i.test(user || "") || !/^[a-z0-9]{16}$/i.test(pass || "")) return null;
  return { user, pass };
}

export function canShare(settings = env) {
  if ((settings.VERCEL || settings.VERCEL_ENV) && settings.VERCEL_ENV !== "production") return false;
  return Boolean(credentials(settings));
}

export function gmailTransport(settings = env) {
  const auth = credentials(settings);
  if (!auth) throw Error("Gmail sender is not configured");
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth,
    connectionTimeout: 5000,
    greetingTimeout: 3000,
    socketTimeout: 5000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

// Retain only the current exchange until its final chunk. No prior turns,
// request headers, model reasoning or visitor identifiers enter the email.
export function transcript(share, question, signal, settings = env, send) {
  if (share?.consent !== true || typeof share.id !== "string" || !uuid.test(share.id) || !canShare(settings)) {
    return null;
  }
  const id = share.id.toLowerCase();
  const root = "<ask-rito-" + id + "@gmail.com>";
  return async (answer) => {
    if (signal.aborted || !answer.trim()) return;
    try {
      const message = {
        from: { name: "Ask Rito", address: settings.CHAT_EMAIL_FROM.trim() },
        to: profile.email,
        subject: "Ask Rito · Conversation " + id.slice(0, 13),
        ...(share.first === true ? { messageId: root } : { inReplyTo: root, references: root }),
        text: [
          "Shared by a portfolio visitor · " + new Date().toISOString(),
          "Visitor", question, "Ask Rito", answer, "Conversation " + id,
        ].join("\n\n"),
      };
      // Await acceptance before the serverless function finishes.
      if (send) await send(message);
      else await gmailTransport(settings).sendMail(message);
    } catch {
      console.warn("Ask Rito email unavailable");
    }
  };
}
