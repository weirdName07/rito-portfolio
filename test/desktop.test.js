import test from "node:test";
import assert from "node:assert/strict";
import { fit, place, sizes } from "../src/hoc/geometry.js";
import { previewable, resolveAddress } from "../src/windows/address.js";
import { siteTags } from "../server/site-meta.js";
import api from "../api/portfolio.js";

test("all default windows, moves and resizes stay inside the work area", () => {
  for (const area of [{ width: 632, height: 315 }, { width: 1920, height: 900 }]) {
    for (const id of Object.keys(sizes)) {
      const initial = place(id, area);
      for (const rect of [initial, fit({ ...initial, left: -100, top: 9999 }, area),
        fit({ ...initial, width: 10000, height: 0 }, area)]) {
        assert.ok(rect.left >= 0 && rect.top >= 0);
        assert.ok(rect.left + rect.width <= area.width);
        assert.ok(rect.top + rect.height <= area.height);
      }
    }
  }
});

test("addresses distinguish searches, destinations, and unsupported protocols", () => {
  assert.equal(resolveAddress("  github.com  "), "https://github.com/");
  assert.equal(resolveAddress("a & b"), "https://www.google.com/search?q=a%20%26%20b");
  assert.equal(resolveAddress("javascript:void(0)"), null);
  assert.equal(resolveAddress("file:///example"), null);
  assert.equal(resolveAddress("https://"), null);
  assert.equal(previewable("https://www.github.com"), false);
  assert.equal(previewable("https://example.org"), true);
});

test("public desktop views return content with case studies for every project", async () => {
  for (const view of ["contact", "about", "safari", "gallery", "finder"]) {
    const response = await api.fetch(new Request("https://example.com/api/portfolio?view=" + view));
    assert.equal(response.status, 200);
    const data = await response.json();
    if (view === "finder") {
      for (const project of data.locations.work.children) assert.ok(data.studies[project.id].flow.length);
    }
    if (view === "gallery") assert.ok(data.photos.every(item => item.url.startsWith("/images/")));
  }
});

test("social links use the production origin and omit an unknown canonical URL", () => {
  const tags = siteTags("portfolio.example");
  assert.equal(tags.find(t => t.tag === "link").attrs.href, "https://portfolio.example/");
  assert.ok(tags.some(t => t.attrs.content === "https://portfolio.example/images/analyst-preview.jpg"));
  assert.ok(siteTags().every(t => t.tag !== "link"));
});

test("sudo coffee stays a guest command", async () => {
  const response = await api.fetch(new Request("https://example.org/api/portfolio", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: "sudo coffee" }),
  }));
  assert.match((await response.json()).output, /espresso/);
});
