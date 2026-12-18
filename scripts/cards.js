import { Buffer } from "node:buffer";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { studies } from "../server/profile.js";
import { slugs } from "../src/project-routes.js";

mkdirSync("public/cards", { recursive: true });
for (const [id, study] of Object.entries(studies)) {
  const title = study.name.split(" · ")[0].replaceAll("&", "&amp;");
  const label = study.flow[0].replaceAll("&", "&amp;");
  const bars = [100,175,122,245,180,305,280,350,290,430].map((height,index) =>
    '<rect rx="19" width="39" x="'+(510+index*69)+'" y="'+(810-height)+'" height="'+height+'" fill="#69ffe0" opacity="'+(.22+index*.05)+'"/>').join("");
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Arial,sans-serif" fill="white">' +
    '<defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#101934"/><stop offset="1" stop-color="#155960"/></linearGradient></defs>'+
    '<rect width="1200" height="630" fill="url(#b)"/>'+bars+
    '<text x="76" y="100" font-size="28" letter-spacing="4" fill="#99f1dc">RITOSUVRA RAY  /  DATA ANALYST</text>'+
    '<text x="76" y="264" font-weight="bold" font-size="'+(title.length>29?54:64)+'">'+title+'</text>'+
    '<text x="78" y="337" font-size="36" fill="#e2eff7">'+label+'</text>'+
    '<text x="78" y="548" font-size="30">Case study 0'+id+'  /  09</text></svg>';
  await sharp(Buffer.from(svg)).jpeg({quality:92}).toFile("public/cards/"+slugs[id-1]+".jpg");
}
