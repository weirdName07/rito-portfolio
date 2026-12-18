import { parseFeed } from "htmlparser2";
import economies from "./economies.json" with { type: "json" };

const names = new Map(Object.entries(economies).map(([id, e]) => [e.name, id]));
for (const [name, id] of Object.entries({
  Russia: "643",
  Iran: "364",
  Gaza: "275",
  Palestine: "275",
  Türkiye: "792",
  Syria: "760",
  Venezuela: "862",
  "South Korea": "410",
  "DR Congo": "180",
  "United States": "840",
  Afghanistan: "004",
  Yemen: "887",
}))
  names.set(name, id);
const patterns = [...names]
  .sort(([a], [b]) => b.length - a.length)
  .map(([n, id]) => [new RegExp("(?<![a-z])" + n.replace(/[.()]/g, "\\$&") + "(?![a-z])", "i"), id]);
let cached,
  expiry = 0;
export function headlines(xml) {
  return (parseFeed(xml)?.items || [])
    .flatMap((item) => {
      if (!item.title || !/^https:\/\/news\.un\.org\/(?:feed\/view\/)?en\//.test(item.link)) return [];
      const id = patterns.find(([pattern]) => pattern.test(item.title))?.[1];
      return [
        {
          title: item.title.slice(0, 220),
          link: item.link,
          date: item.pubDate,
          id: economies[id] ? id : null,
        },
      ];
    })
    .slice(0, 25);
}
export async function news() {
  if (expiry > Date.now()) return cached;
  try {
    const response = await fetch("https://news.un.org/feed/subscribe/en/news/all/rss.xml", {
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) throw Error();
    const stories = headlines(await response.text());
    if (!stories.length) throw Error();
    cached = { stories, checked: new Date() };
    expiry = Date.now() + 900000;
  } catch {
    cached = { ...cached, stories: cached?.stories || [], offline: true };
    expiry = Date.now() + 60000;
  }
  return cached;
}
