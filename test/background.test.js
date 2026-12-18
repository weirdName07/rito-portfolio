import assert from "node:assert/strict";
import test from "node:test";
import { background } from "../server/background.js";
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
