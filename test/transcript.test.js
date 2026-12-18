import test from "node:test";
import assert from "node:assert/strict";
import { ask } from "../server/ask.js";
import nodemailer from "nodemailer";
import { canShare, gmailTransport } from "../server/transcript.js";
import { profile } from "../server/profile.js";

const settings = {
  VERCEL_ENV: "production",
  BOT_API_KEY: "test-chat",
  GMAIL_APP_PASSWORD: "aaaa bbbb cccc dddd",
  CHAT_EMAIL_FROM: "example.sender@gmail.com",
};
const id = "e90fbced-a564-4ce8-abed-ea74c1234fff";
const agreed = { consent: true, id };
const messages = [
  { role: "user", content: "earlier question" },
  { role: "assistant", content: "earlier answer" },
  { role: "user", content: "dog?" },
];
const request = () => new Request("https://example.org/api/portfolio?view=ask", {
  headers: { origin: "https://example.org", "sec-fetch-site": "same-origin" },
});
const generate = async () => new Response(
  'data: {"choices":[{"delta":{"reasoning":"secret","content":"Bono"}}]}\n\ndata: [DONE]\n',
);

test("transcript requires configured delivery and explicit consent for each turn", async () => {
  assert.equal(canShare({}), false);
  assert.equal(canShare({ ...settings, VERCEL_ENV: "preview" }), false);
  assert.equal(canShare(settings), true);
  assert.equal(canShare({ ...settings, GMAIL_APP_PASSWORD: "bad" }), false);
  assert.equal(canShare({ ...settings, CHAT_EMAIL_FROM: "other@example.org" }), false);
  assert.equal(canShare({ ...settings, CHAT_EMAIL_FROM: "a@gmail.com\nBcc: b@gmail.com" }), false);
  const transport = gmailTransport(settings);
  assert.equal(transport.options.host, "smtp.gmail.com");
  assert.equal(transport.options.secure, true);
  assert.equal(transport.options.port, 465);
  assert.equal(transport.options.auth.pass, "aaaabbbbccccdddd");
  transport.close();
  let attempts = 0;
  for (const share of [undefined, { id }, { id, consent: false }, { ...agreed, id: id + "\nBcc: invalid" }]) {
    const res = await ask(request(), { messages, share }, generate, settings, () => attempts++);
    assert.equal(await res.text(), "Bono");
  }
  const broken = await ask(request(), { messages, share: agreed },
    async () => new Response('data: {"choices":[{"delta":{"content":"partial"}}]}\n'),
    settings, () => attempts++);
  await assert.rejects(broken.text(), /Incomplete/);
  assert.equal(attempts, 0);
});

test("emails group completed turns and exclude history and private model content", async () => {
  const sent = [];
  const send = async message => sent.push(message);
  for (const turns of [messages, [{ role: "user", content: "hey" }]]) {
    const share = { ...agreed, first: sent.length === 0 };
    const res = await ask(request(), { messages: turns, share }, generate, settings, send);
    await res.text();
  }
  assert.equal(sent.length, 2);
  const [first, second] = sent;
  assert.equal(first.to, profile.email);
  assert.equal(first.from.address, settings.CHAT_EMAIL_FROM);
  assert.equal(first.subject, second.subject);
  assert.equal(first.messageId, second.references);
  assert.equal(first.messageId, second.inReplyTo);
  assert.ok(first.messageId.includes(id));
  const offline = nodemailer.createTransport({ streamTransport: true, buffer: true });
  const mime = (await offline.sendMail(second)).message.toString();
  assert.ok(mime.includes("References: " + first.messageId));
  assert.ok(mime.includes("In-Reply-To: " + first.messageId));
  assert.ok(mime.includes("To: " + profile.email));
  assert.doesNotMatch(mime, /aaaabbbbccccdddd|test-chat|Bono/);
  assert.match(first.text, /dog\?[\s\S]*Bono/);
  assert.doesNotMatch(first.text, /earlier|secret|test-chat|test-email/);
  assert.doesNotMatch(second.text, /Bono/);
});

test("mail failure leaves the chat reply intact", async () => {
  const res = await ask(request(), { messages, share: agreed }, generate, settings,
    async () => { throw Error("simulated outage"); });
  assert.equal(await res.text(), "Bono");
});
