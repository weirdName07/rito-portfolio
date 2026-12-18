import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { env } from "node:process";
import { studies } from "./profile.js";
import { projectPath, slugs } from "../src/project-routes.js";

const encode = s => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export default {
  name: "static-project-pages",
  apply: "build",
  enforce: "post",
  writeBundle: {
    order: "post",
    handler({ dir }) {
      const base = "https://" + (env.VERCEL_PROJECT_PRODUCTION_URL || "rito-portfolio.vercel.app");
      const shell = readFileSync(join(dir, "index.html"), "utf8");
      const urls = [base + "/"];
      for (const [id, study] of Object.entries(studies)) {
        const path = projectPath(id);
        const url = base + path;
        const title = encode(study.name + " | Ritosuvra Ray");
        const summary = encode(study.goal);
        const image = base + "/cards/" + slugs[id-1] + ".jpg";
        const html = shell.replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
          .replace(/<meta (?:name|property)="(?:description|og:.*?|twitter:.*?)"[^>]*>/g, "")
          .replace(/<link rel="canonical"[^>]*>/g, "")
          .replace("</head>", [
            '<link rel="canonical" href="' + url + '">',
            '<meta name="description" content="' + summary + '">',
            '<meta property="og:url" content="' + url + '">',
            '<meta property="og:type" content="article">',
            '<meta property="og:title" content="' + title + '">',
            '<meta property="og:description" content="' + summary + '">',
            '<meta property="og:image" content="' + image + '">',
            '<meta name="twitter:card" content="summary_large_image">',
            '<meta name="twitter:image" content="' + image + '">',
            "</head>",
          ].join("\n"))
          .replace("<noscript>", "<noscript><h2>" + title + "</h2><p>" + summary + "</p><p>" + encode(study.decision) + "</p>");
        mkdirSync(join(dir, path), { recursive: true });
        writeFileSync(join(dir, path, "index.html"), html);
        urls.push(url);
      }
      writeFileSync(join(dir, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        urls.map(url => "<url><loc>" + encode(url) + "</loc></url>").join("") + "</urlset>");
      writeFileSync(join(dir, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n");
    },
  },
};
