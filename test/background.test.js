import assert from "node:assert/strict";
import test from "node:test";
import { background, personality } from "../server/background.js";
import { context } from "../server/ask.js";

// Fictional fixtures. Real biographical details belong in server configuration.
const raw = JSON.stringify({
  birth: "2000-05-11", place: "Example Town",
  class10: "First School. English 76.", class12: "Second School. English 87.",
});
const user = content => ({ role: "user", content });

test("Ask Rito uses Bengaluru midnight for birthdays", () => {
  const facts = (question, now) => background([user(question)], raw, new Date(now)).join("\n");
  assert.match(facts("How old are you?", "2026-05-10T18:29Z"), /11 May 2000 in Example Town. I'm 25/);
  assert.match(facts("How old are you?", "2026-05-10T18:30Z"), /I'm 26/);
  const dog = facts("When was Bono born?", "2027-02-01T18:30Z");
  assert.match(dog, /golden retriever, born 2 February 2023. He's 4/);
  assert.doesNotMatch(dog, /Example Town/);
});

test("School follow-ups use server facts without attaching them to unrelated prompts", () => {
  const settings = { RITO_BACKGROUND: raw };
  const turns = [user("Which school did you go to?"), { role: "assistant", content: "First School" }, user("How much in English?")];
  const { system } = context(turns, settings);
  assert.match(system, /Class 10.*English 76/);
  assert.match(system, /Class 12.*English 87/);
  assert.doesNotMatch(system, /Example Town/);
  assert.doesNotMatch(context([user("Show me ATLAS")], settings).system, /First School|Example Town/);
});

test("Missing or invalid configuration leaves the rest of Ask Rito usable", () => {
  for (const value of [undefined, "{", "null", '{"birth":"2020-02-31"}']) {
    assert.deepEqual(background([user("Birthday and schooling?")], value), []);
    assert.match(background([user("your dog?")], value).join(" "), /Bono/);
  }
});

test("voice stays consistent while personal notes follow the current topic", () => {
  const raw = JSON.stringify({
    voice: "Use short replies",
    "weekend|free time": "I paint on Sundays",
    "plans|goals": "I want to learn pottery",
  });
  const settings = { RITO_PERSONALITY: raw };
  const turns = [user("What do you do in your free-time?")];
  assert.match(context(turns, settings).system, /I paint on Sundays/);
  turns.push({ role: "assistant", content: "I paint." }, user("tell me more"));
  assert.deepEqual(personality(turns, raw).notes, ["Use short replies", "I paint on Sundays"]);
  turns.push(user("Any goals?"));
  assert.deepEqual(personality(turns, raw).notes, ["Use short replies", "I want to learn pottery"]);
  turns.push(user("Tell me about goalsetting tools"));
  assert.deepEqual(personality(turns, raw).notes, ["Use short replies"]);
  for (const malformed of ["", "{", "null", "[]", '{"voice":4,"plans":false}']) {
    assert.deepEqual(personality([user("plans")], malformed).notes, []);
  }
});

test("specific first-person replies are kept verbatim and scoped to the current question", () => {
  const raw = JSON.stringify({ replies: { "painting|art class": "I paint on Sundays." } });
  const turns = [user("Tell me about your art class.")];
  assert.equal(personality(turns, raw).reply, "I paint on Sundays.");
  turns.push({ role: "assistant", content: "I paint on Sundays." }, user("Why?"));
  assert.equal(personality(turns, raw).reply, null);
  assert.deepEqual(personality(turns, raw).notes, ["I paint on Sundays."]);
  assert.equal(personality([user("Is this a repainting job?")], raw).reply, null);
});
