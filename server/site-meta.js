import { env } from "node:process";

export function siteTags(domain) {
  const origin = domain ? new URL("https://" + domain).origin : "";
  const image = origin + "/images/portfolio-preview.jpg";
  const tags = [
    { tag: "meta", attrs: { property: "og:image", content: image } },
    { tag: "meta", attrs: { name: "twitter:image", content: image } },
  ];
  if (origin) {
    tags.push({ tag: "link", attrs: { rel: "canonical", href: origin + "/" } });
    tags.push({ tag: "meta", attrs: { property: "og:url", content: origin + "/" } });
  }
  return tags;
}

export default {
  name: "portfolio-metadata",
  transformIndexHtml() {
    return siteTags(env.VERCEL_PROJECT_PRODUCTION_URL);
  },
};
