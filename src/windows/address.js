export function resolveAddress(value) {
  const text = value.trim();
  if (!text) return "";
  if (/^[a-z][\w+.-]*:/i.test(text) && !/^https?:\/\//i.test(text) && !/^[\w.-]+:\d+(\/|$)/.test(text)) return null;
  if (!/^https?:\/\//i.test(text) && (/\s/.test(text) || !text.includes("."))) {
    return "https://www.google.com/search?q=" + encodeURIComponent(text);
  }
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

export function previewable(address) {
  const { hostname, protocol } = new URL(address);
  return protocol === "https:" && !["google.com", "youtube.com", "github.com", "linkedin.com", "x.com", "substack.com", "atlas-teal-one.vercel.app"]
    .some(domain => hostname === domain || hostname.endsWith("." + domain));
}
