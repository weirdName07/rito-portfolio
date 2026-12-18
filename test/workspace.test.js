import test from "node:test";
import assert from "node:assert/strict";
import { ask, context } from "../server/ask.js";
import { headlines } from "../server/world.js";
import { analyze, summary } from "../src/windows/csv.js";
import { runCommand } from "../server/terminal.js";

const request = () =>
  new Request("http://localhost:5182/api/portfolio?view=ask", {
    headers: { origin: "http://localhost:5182", "sec-fetch-site": "same-origin" },
  });
const question = (content) => ({ role: "user", content });

test("Ask Rito rejects missing origin and accepts only alternating text", async () => {
  const messages = [question("What is ATLAS?")];
  assert.equal((await ask(new Request("https://example.org"), { messages })).status, 403);
  for (const invalid of [
    [],
    [{ role: "system", content: "test" }],
    [question("a".repeat(601))],
    [...messages, ...messages],
    null,
  ]) {
    assert.equal((await ask(request(), { messages: invalid }, assert.fail, {})).status, 400);
  }
  assert.equal(context(messages).project, 4);
  assert.equal(context([question("What did you do at Mu Sigma?")]).project, null);
});

test("Ask Rito sends facts, streams text only and never returns model reasoning", async () => {
  const response = await ask(request(), { messages: [question("ATLAS")] }, async (url, options) => {
    assert.equal(url, "http://127.0.0.1:11434/api/chat");
    const body = JSON.parse(options.body);
    assert.match(body.messages[0].content, /Mu Sigma/);
    assert.equal(body.think, false);
    return new Response(
      [
        JSON.stringify({ message: { thinking: "private", content: "hey" } }),
        JSON.stringify({ message: { content: " there" }, done: true }),
        "",
      ].join("\n"),
    );
  }, {});
  assert.equal(await response.text(), "hey there");
  assert.equal(response.headers.get("x-project"), "4");
});

test("headlines keep dated UN links and identify the country named in a headline", () => {
  const stories = headlines(
    '<rss version="2.0"><channel><item><title>India update</title><link>https://news.un.org/feed/view/en/story/2026/12/1</link></item><item><title>Bad</title><link>https://example.com/</link></item></channel></rss>',
  );
  assert.equal(stories.length, 1);
  assert.equal(stories[0].id, "356");
});
test("CSV handles quoted fields, missing values, outliers and bad row widths", () => {
  const data = analyze('label,value\n"a,b",1\na,2\na,2\na,3\nb,99\nb,');
  assert.equal(data.rows[0][0], "a,b");
  assert.deepEqual(data.columns[1], { label: "value", median: 2, missing: 1, outliers: 1 });
  assert.match(summary(data), /6 rows/);
  assert.throws(() => analyze("a,b\nc"));
});
test("new console shortcuts only launch internal windows", () => {
  for (const [cmd, id] of [
    ["arcade", "arcade"],
    ["sudo hire rito", "contact"],
    ["slack", "slack"],
    ["world", "world"],
  ]) {
    assert.equal(runCommand(cmd, "/").action, id);
  }
});
