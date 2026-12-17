import { resolve4 } from "node:dns/promises";
import { get } from "node:https";
import { isIP } from "node:net";
import ipaddr from "ipaddr.js";
import { Parser } from "htmlparser2";

export function publicPage(value) {
  if (!value || value.length > 2048) return null;
  try {
    const url = new URL(value);
    const host = url.hostname;
    if (url.protocol !== "https:" || url.username || url.password || url.port || isIP(host) ||
        !/^[\da-z.-]+\.[a-z]{2,}$/.test(host) || /\.(local|internal|localhost|lan|home|test|invalid)$/.test(host)) return null;
    url.search = url.hash = "";
    return url;
  } catch {
    return null;
  }
}

export function publicAddress(address) {
  return isIP(address) === 4 && ipaddr.parse(address).range() === "unicast";
}

// Check the address on the actual socket lookup, without a second DNS resolution.
function lookup(host, options, callback) {
  resolve4(host).then(addresses => {
    const ip = addresses.find(publicAddress);
    if (ip) callback(null, ip, 4);
    else callback(new Error("No public address"));
  }, callback);
}

export function metadata(html, headers = {}) {
  let title = "", inTitle = false;
  const fields = new Map();
  const parser = new Parser({
    onopentag(tag, attrs) {
      if (tag === "title") inTitle = true;
      if (tag === "meta" && attrs.content) {
        fields.set((attrs.property || attrs.name || "").toLowerCase(), attrs.content);
      }
    },
    ontext(text) { if (inTitle) title += text; },
    onclosetag(tag) { if (tag === "title") inTitle = false; },
  });
  parser.end(html);
  const clean = (text, length) => (text || "").replace(/\s+/g, " ").trim().slice(0, length);
  return {
    title: clean(fields.get("og:title") || title, 120),
    description: clean(fields.get("og:description") || fields.get("description"), 240),
    embeddable: !headers["x-frame-options"] && !/frame-ancestors/i.test(headers["content-security-policy"]),
  };
}

export async function linkPreview(value) {
  const url = publicPage(value);
  if (!url) return {};
  try {
    const response = await new Promise((resolve, reject) => {
      get(url, {
        lookup, family: 4, agent: false, autoSelectFamily: false,
        signal: AbortSignal.timeout(3500), headers: { Accept: "text/html" },
      }, resolve).on("error", reject);
    });
    // Do not follow redirects or proxy response bodies, cookies or remote assets.
    if (response.statusCode !== 200 || !/^text\/html\b/i.test(response.headers["content-type"])) {
      response.destroy();
      return {};
    }
    let remaining = 65536;
    let html = "";
    const decoder = new TextDecoder();
    for await (const chunk of response) {
      html += decoder.decode(chunk.subarray(0, remaining), { stream: true });
      remaining -= chunk.length;
      if (remaining <= 0 || /<\/head\s*>/i.test(html)) break;
    }
    return metadata(html, response.headers);
  } catch {
    return {};
  }
}
