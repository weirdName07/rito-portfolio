import test from "node:test";
import assert from "node:assert/strict";
import { ask, chatProvider } from "../server/ask.js";

const production = { VERCEL: "1", VERCEL_ENV: "production", BOT_API_KEY: "test-placeholder" };
const site = "https://portfolio.example";
const request = (origin = site, fetchSite = "same-origin") =>
  new Request(site + "/api/portfolio?view=ask", {
    headers: { origin, "sec-fetch-site": fetchSite },
  });
const body = { messages: [{ role: "user", content: "Show me ATLAS", extra: "discard" }] };

test("chat runs only on loopback or configured production and checks origin before inference", async () => {
  const local = new Request("http://127.0.0.1:5182");
  assert.equal(chatProvider(local, {}), "ollama");
  assert.equal(chatProvider(local, { BOT_API_KEY: "example" }), "groq");
  assert.equal(chatProvider(request(), production), "groq");
  for (const settings of [{}, { ...production, VERCEL_ENV: "preview" }, { ...production, BOT_API_KEY: " " }]) {
    assert.equal(chatProvider(request(), settings), "unavailable");
    assert.equal((await ask(request(), body, assert.fail, settings)).status, 403);
  }
  for (const req of [request("https://elsewhere.example"), request(site, "cross-site")]) {
    assert.equal((await ask(req, body, assert.fail, production)).status, 403);
  }
});

test("Groq streams only public text across split events and multibyte characters", async () => {
  const response = await ask(request(), body, async (url, options) => {
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer test-placeholder");
    const payload = JSON.parse(options.body);
    assert.equal(payload.model, "openai/gpt-oss-20b");
    assert.equal(payload.include_reasoning, false);
    assert.equal(payload.stream, true);
    assert.deepEqual(payload.messages[1], { role: "user", content: "Show me ATLAS" });
    assert.match(payload.messages[0].content, /Bono/);
    const bytes = new TextEncoder().encode([
      ": ping",
      'data: {"choices":[{"delta":{"reasoning":"private"}}]}',
      'data: {"choices":[{"delta":{"content":"hey "}}]}',
      'data: {"choices":[{"delta":{"content":"👋"}}]}',
      "data: [DONE]",
    ].join("\r\n\r\n"));
    return new Response(new ReadableStream({
      start(controller) {
        for (let i = 0; i < bytes.length; i++) controller.enqueue(bytes.subarray(i, i + 1));
        controller.close();
      },
    }));
  }, production);
  assert.equal(await response.text(), "hey 👋");
  assert.equal(response.headers.get("x-project"), "4");
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("Groq failures stay private and partial replies fail", async () => {
  for (const status of [401, 429, 500]) {
    const response = await ask(request(), body, async () => new Response("private", { status }), production);
    assert.equal(response.status, status === 429 ? 429 : 503);
    assert.doesNotMatch(await response.text(), /private|test-placeholder/);
  }
  const partial = await ask(request(), body, async () =>
    new Response('data: {"choices":[{"delta":{"content":"hey"}}]}\n'), production);
  await assert.rejects(partial.text(), /Incomplete/);
});
