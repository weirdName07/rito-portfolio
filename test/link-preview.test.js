import test from "node:test";
import assert from "node:assert/strict";
import { metadata, publicAddress, publicPage } from "../server/link-preview.js";

test("previews only request public HTTPS pages and discard query strings", () => {
  assert.equal(publicPage("https://example.org/news?q=private#read").href, "https://example.org/news");
  for (const page of ["file:///a", "https://localhost", "https://127.1", "https://[::1]",
    "http://example.org", "https://guest@example.org", "https://example.org:8080", "https://x.local"]) {
    assert.equal(publicPage(page), null);
  }
  for (const ip of ["127.0.0.1", "10.1.2.3", "192.168.1.1", "169.254.169.254", "100.64.0.1", "::1", "0.0.0.0"]) {
    assert.equal(publicAddress(ip), false);
  }
  assert.equal(publicAddress("93.184.216.34"), true);
});

test("read text metadata and respect framing policies", () => {
  const html = '<title>Fallback</title><meta content="Data &amp; analytics" property="og:title">' +
    '<meta name="description" content="  A   study "><script>document.title = "Script"</script>';
  assert.deepEqual(metadata(html), { title: "Data & analytics", description: "A study", embeddable: true });
  assert.equal(metadata(html, { "x-frame-options": "DENY" }).embeddable, false);
  assert.equal(metadata(html, { "content-security-policy": "frame-ancestors 'none'" }).embeddable, false);
});
