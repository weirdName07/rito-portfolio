import Papa from "papaparse";

function describe(label, cells) {
  const valid = cells.filter((s) => s !== "");
  const missing = cells.length - valid.length;
  const values = valid.map(Number);
  if (!values.length || !values.every(Number.isFinite)) return { label, missing };
  values.sort((a, b) => a - b);
  const q = (f) => {
    const i = (values.length - 1) * f;
    return values[Math.floor(i)] + (values[Math.ceil(i)] - values[Math.floor(i)]) * (i % 1);
  };
  const low = q(0.25),
    high = q(0.75),
    fence = (high - low) * 1.5;
  return {
    label,
    missing,
    median: q(0.5),
    outliers: values.filter((v) => v < low - fence || v > high + fence).length,
  };
}
export function analyze(csv) {
  const parsed = Papa.parse(csv, { skipEmptyLines: "greedy", delimiter: ",", preview: 10002 });
  const [head, ...rows] = parsed.data;
  if (
    !head ||
    !rows.length ||
    head.length > 50 ||
    rows.length > 10000 ||
    parsed.errors.length ||
    rows.some((row) => row.length !== head.length)
  )
    throw Error(
      "Use a comma-separated file with headers, consistent rows, up to 50 columns and 10,000 data rows.",
    );
  const columns = head.map((s, i) =>
    describe(
      s.trim().slice(0, 80) || "Column " + (i + 1),
      rows.map((r) => r[i].trim()),
    ),
  );
  return { columns, rows };
}
export function summary({ columns, rows }) {
  return [
    "Data Studio · " + rows.length + " rows",
    "Outliers use 1.5 × IQR",
    "",
    ...columns.map(
      (c) =>
        c.label +
        " · " +
        c.missing +
        " missing" +
        (c.median != null ? " · median " + c.median + " · " + c.outliers + " outliers" : " · text"),
    ),
  ].join("\n");
}
