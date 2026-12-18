import atlas from "./atlas.json" with { type: "json" };
import { profile, studies } from "./profile.js";

// Five fiscal years from the original ATLAS seed. USD in millions.
export const financials = Object.entries(atlas).flatMap(([ticker, company]) =>
  company.rows.map(([date, revenue, operating, income], i) => ({
    ticker, company: company.name, year: Number(date.slice(0, 4)), date,
    revenue, operating, income, source: company.sources[i < 3 ? 0 : 1],
  })));

const skills = {
  "SQL": [1, 3, 6, 9], "Python": [1, 2, 3, 9], "Power BI": [1, 2, 3],
  "Machine learning": [1, 2, 8], "Databricks": [1, 3], "Generative AI": [4, 5],
  "Data engineering": [3, 5, 6, 7],
};

export const studio = { profile, studies, financials, skills };
