import codes from "i18n-iso-countries";
import { writeFileSync } from "node:fs";

const root = "https://api.worldbank.org/v2/country";
const results = {};
const get = async (path) => {
  const response = await fetch(root + path, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error(response.status);
  const [meta, rows] = await response.json();
  if (meta.pages !== 1 || rows.length < 150) throw Error("Incomplete dataset");
  return rows;
};
for (const row of await get("?format=json&per_page=400")) {
  const code = codes.alpha3ToNumeric(row.id);
  if (code && row.region.id !== "NA")
    results[code] = { name: row.name, iso: row.id, center: [+row.longitude, +row.latitude] };
}
for (const [key, indicator] of Object.entries({
  gdp: "NY.GDP.MKTP.CD",
  population: "SP.POP.TOTL",
  inflation: "FP.CPI.TOTL.ZG",
})) {
  for (const row of await get("/all/indicator/" + indicator + "?format=json&mrnev=1&per_page=400")) {
    const economy = results[codes.alpha3ToNumeric(row.countryiso3code)];
    if (economy && row.value !== null) economy[key] = [+row.value.toFixed(2), row.date];
  }
}
console.log(Object.keys(results).length, results["356"]);
writeFileSync("server/economies.json", JSON.stringify(results, null, 1) + "\n");
