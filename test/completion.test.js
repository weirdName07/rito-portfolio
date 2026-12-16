import test from "node:test";
import assert from "node:assert/strict";
import { welcome } from "../server/terminal.js";
import { complete } from "../src/terminal/completion.js";

test("Tab completion suggests commands, folders and files relative to cwd", () => {
  const data = welcome();
  assert.deepEqual(complete("sk", "/", data), ["skills"]);
  assert.deepEqual(complete("cd p", "/", data), ["cd projects/"]);
  assert.deepEqual(complete("cd a", "/", data), []);
  assert.deepEqual(complete("cat ent", "/projects", data), ["cat enterprise-rag-web-application.txt"]);
  assert.deepEqual(complete("cat /ab", "/projects", data), ["cat /about.txt"]);
  assert.deepEqual(complete("", "/", data), []);
});
