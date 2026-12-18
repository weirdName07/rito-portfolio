import { useState } from "react";
import { analyze, summary } from "./csv";

export default function Import() {
  const [file, set] = useState(null);
  const [index, pick] = useState(0);
  const [error, fail] = useState("");
  const [selected, select] = useState(0);
  async function read(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    set(null);
    fail("");
    try {
      if (file.size > 1048576) throw Error("Choose a CSV up to 1 MB.");
      const result = analyze(await file.text());
      pick(
        Math.max(
          0,
          result.columns.findIndex((c) => c.median != null),
        ),
      );
      set(result);
      select(0);
    } catch (err) {
      fail(err.message);
    }
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([summary(file)], { type: "text/plain;charset=utf-8" }));
    a.download = "data-review.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const bars = file?.rows.slice(0, 30).map((row) => row[index].trim());
  const max = bars ? Math.max(1, ...bars.map((v) => Math.abs(+v))) : 1;
  return (
    <div className="csv-view">
      <small>PRIVATE · ON THIS DEVICE</small>
      <h3>Explore a CSV</h3>
      <p>
        Choose a file with a header row. Data stays in this tab and clears when you leave this view. Up to 1
        MB.
      </p>
      <input aria-label="Open CSV" type="file" accept=".csv,text/csv" onChange={read} />
      {error && <p role="alert">{error}</p>}
      {file && (
        <>
          <div className="chips">
            <b>
              {file.rows.length} rows · {file.columns.length} columns
            </b>
            <button className="primary" onClick={download}>
              Export report
            </button>
            <button onClick={() => set(null)}>Clear file</button>
          </div>
          <div className="result-table">
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Missing</th>
                  <th>Median</th>
                  <th>Outliers</th>
                </tr>
              </thead>
              <tbody>
                {file.columns.map((c, i) => (
                  <tr key={i}>
                    <td>{c.label}</td>
                    <td>{c.missing}</td>
                    <td>{c.median ?? "—"}</td>
                    <td>{c.outliers ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Outliers fall more than 1.5 interquartile ranges beyond the lower or upper quartile.</p>
          {file.columns[index].median != null && (
            <>
              <div className="studio-top">
                <b>First {bars.length} rows · absolute values</b>
                <select aria-label="Plot column" value={index} onChange={(e) => pick(+e.target.value)}>
                  {file.columns.map(
                    (c, i) =>
                      c.median != null && (
                        <option key={i} value={i}>
                          {c.label}
                        </option>
                      ),
                  )}
                </select>
              </div>
              <div className="csv-bars">
                {bars.map((v, i) => (
                  <button
                    key={i}
                    title={v || "Missing"}
                    aria-label={"Row " + (i + 1)}
                    aria-pressed={selected === i}
                    onClick={() => select(i)}
                    style={{ height: Math.max(3, (100 * Math.abs(+v)) / max) + "%" }}
                  />
                ))}
              </div>
              <strong>
                Row {selected + 1} · {file.columns[index].label} · {bars[selected] || "Missing"}
              </strong>
            </>
          )}
        </>
      )}
    </div>
  );
}
