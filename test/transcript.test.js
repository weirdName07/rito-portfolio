import test from "node:test";
import assert from "node:assert/strict";
import { ask } from "../server/ask.js";
import { canShare } from "../server/transcript.js";
import { profile } from "../server/profile.js";

const settings = {
  VERCEL_ENV: "production",
  BOT_API_KEY: "test-chat",
  RESEND_API_KEY: "test-email",
  CHAT_EMAIL_FROM: "chat@example.org",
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
  const send = async (url, options) => {
    sent.push({ url, options });
    return new Response("{}");
  };
  for (const turns of [messages, [{ role: "user", content: "hey" }]]) {
    const res = await ask(request(), { messages: turns, share: agreed }, generate, settings, send);
    await res.text();
  }
  assert.equal(sent.length, 2);
  assert.equal(sent[0].url, "https://api.resend.com/emails");
  assert.equal(sent[0].options.headers.Authorization, "Bearer test-email");
  const [first, second] = sent.map(item => JSON.parse(item.options.body));
  assert.deepEqual(first.to, [profile.email]);
  assert.equal(first.subject, second.subject);
  assert.equal(first.headers.References, second.headers.References);
  assert.match(first.text, /dog\?[\s\S]*Bono/);
  assert.doesNotMatch(first.text, /earlier|secret|test-chat|test-email/);
  assert.doesNotMatch(second.text, /Bono/);
});

test("mail failure leaves the chat reply intact", async () => {
  const res = await ask(request(), { messages, share: agreed }, generate, settings,
    async () => { throw Error("simulated outage"); });
  assert.equal(await res.text(), "Bono");
});
