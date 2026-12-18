import { existsSync } from "node:fs";
import { loadEnvFile, exit } from "node:process";
import { canShare, gmailTransport } from "../server/transcript.js";

if (existsSync(".env.local")) loadEnvFile(".env.local");
if (!canShare()) {
  console.error("Configure CHAT_EMAIL_FROM and GMAIL_APP_PASSWORD for a dedicated Gmail account.");
  exit(1);
}
try {
  await gmailTransport().verify();
  console.log("Gmail accepted the SMTP login. No message was sent.");
} catch (error) {
  console.error(error.code === "EAUTH" ? "Gmail rejected the login. Check the account and app password."
    : "Could not connect to Gmail. Check network access to smtp.gmail.com on port 465.");
  exit(1);
}
