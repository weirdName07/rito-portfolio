import { env } from "node:process";
import { profile } from "./profile.js";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export function canShare(settings = env) {
  if ((settings.VERCEL || settings.VERCEL_ENV) && settings.VERCEL_ENV !== "production") return false;
  return Boolean(settings.RESEND_API_KEY?.trim() &&
    /^[^\s<>@,]+@[^\s<>@,]+\.[^\s<>@,]+$/.test(settings.CHAT_EMAIL_FROM || ""));
}

// Retain only the current exchange until its final chunk. No prior turns,
// request headers, model reasoning or visitor identifiers enter the email.
export function transcript(share, question, signal, settings, send = fetch) {
  if (share?.consent !== true || typeof share.id !== "string" || !uuid.test(share.id) || !canShare(settings)) {
    return null;
  }
  const id = share.id.toLowerCase();
  const from = settings.CHAT_EMAIL_FROM;
  return async (answer) => {
    if (signal.aborted || !answer.trim()) return;
    try {
      const response = await send("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(3500),
        headers: {
          Authorization: "Bearer " + settings.RESEND_API_KEY.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Ask Rito <" + from + ">",
          to: [profile.email],
          subject: "Ask Rito · Conversation " + id.slice(0, 13),
          headers: { References: "<ask-rito-" + id + "@" + from.split("@")[1] + ">" },
          text: [
            "Shared by a portfolio visitor · " + new Date().toISOString(),
            "Visitor", question, "Ask Rito", answer, "Conversation " + id,
          ].join("\n\n"),
        }),
      });
      await response.body?.cancel();
      if (!response.ok) console.warn("Ask Rito email failed", response.status);
    } catch {
      console.warn("Ask Rito email unavailable");
    }
  };
}
