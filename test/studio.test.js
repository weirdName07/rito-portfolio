import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createLimit } from "../server/limits.js";
import { studio } from "../server/studio.js";
import { projectId, projectPath, slugs } from "../src/project-routes.js";
import { runCommand } from "../server/terminal.js";

test("the portfolio links every project, skill and social card to a valid study", () => {
  assert.equal(new Set(slugs).size, Object.keys(studio.studies).length);
  for (const id of Object.keys(studio.studies)) {
    assert.equal(projectId(projectPath(id)), Number(id));
    assert.ok(existsSync("public/cards/" + slugs[id-1] + ".jpg"));
  }
  for (const id of Object.values(studio.skills).flat()) assert.ok(studio.studies[id]);
  for (const path of ["/projects/nope", "/projects/atlas/other", "/"]) assert.equal(projectId(path),0);
});

test("the ATLAS dataset covers each fiscal year once per company", () => {
  assert.equal(studio.financials.length, 15);
  const years = new Set();
  for (const row of studio.financials) {
    years.add([row.ticker, row.year].join("-"));
    assert.match(row.source, /^https:\/\/www\.sec\.gov\/Archives\//);
    assert.ok(row.year >= 2021 && row.year <= 2025);
    assert.ok(row.revenue > row.income);
  }
  assert.equal(years.size, 15);
});

test("exploration shortcuts open only supported panels", () => {
  for (const cmd of ["sql","dashboard","tour","books","now"]) assert.equal(runCommand(cmd).action,cmd);
  assert.equal(runCommand("select").action,undefined);
});

test("request limits are independent and expire", () => {
  const allow = createLimit(2, 1000);
  assert.ok(allow("a", 0) && allow("a", 0));
  assert.equal(allow("a", 1), false);
  assert.ok(allow("b", 1));
  assert.ok(allow("a", 1000));
});
