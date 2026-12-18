import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";

const queries = {
  Margins:
    "SELECT ticker, year, revenue,\n  ROUND(100.0 * income / revenue, 1) AS margin_pct\nFROM financials WHERE year = 2025\nORDER BY margin_pct DESC",
  Growth:
    "WITH reports AS (\n  SELECT ticker, year, revenue,\n    LAG(revenue) OVER (PARTITION BY ticker ORDER BY year) AS prior\n  FROM financials\n) SELECT ticker, year, ROUND((revenue * 1.0 / prior - 1) * 100, 1) AS growth_pct\nFROM reports WHERE prior IS NOT NULL",
  Churn:
    "SELECT plan, COUNT(*) AS customers,\n  ROUND(AVG(churned) * 100, 1) AS churn_pct,\n  SUM(mrr * churned) AS lost_mrr\nFROM customers GROUP BY plan ORDER BY churn_pct DESC",
};

export default function Playground({ rows }) {
  const [challenge, setChallenge] = useState(false);
  const [sql, edit] = useState(queries.Margins);
  const [result, set] = useState(null);
  const stop = useRef(null);
  useEffect(() => () => stop.current?.(), []);

  function run() {
    stop.current?.();
    set("pending");
    const worker = new Worker(new URL("./query.worker.js", import.meta.url), { type: "module" });
    const timer = setTimeout(() => finish({ error: "Query timed out. Try a smaller query." }), 5000);
    function finish(value) {
      stop.current();
      set(value);
    }
    stop.current = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    worker.onmessage = (event) => finish(event.data);
    worker.onerror = () => finish({ error: "SQLite could not start. Reload and try again." });
    worker.postMessage({ rows, sql });
  }
  return (
    <div className="playground">
      <h3>SQL Playground</h3>
      <p>Read-only SQLite in your browser. Try a query or write your own.</p>
      <div className="chips">
        <button
          aria-pressed={challenge}
          onClick={() => {
            setChallenge(!challenge);
            set(null);
            edit(challenge ? queries.Margins : "SELECT ");
          }}
        >
          SQL challenge
        </button>
      </div>
      {challenge && (
        <p>
          Return one row with two columns. Count the customers who churned and total their lost monthly
          revenue using the customers table.
        </p>
      )}
      <details>
        <summary>Tables</summary>
        <p>
          <b>financials</b> · ticker, company, year, revenue, operating, income
          <br />
          ATLAS filings in USD millions
        </p>
        <p>
          <b>customers</b> · id, plan, tenure, mrr, churned
          <br />
          300 simulated customers · months, monthly revenue in USD, churn flag (0 or 1)
        </p>
      </details>
      <div className="chips">
        {Object.entries(queries).map(([label, value]) => (
          <button
            key={label}
            aria-pressed={sql === value}
            onClick={() => {
              edit(value);
              set(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <textarea
        spellCheck="false"
        value={sql}
        aria-label="SQL query"
        maxLength={2500}
        onChange={(e) => edit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            run();
          }
        }}
      />
      <div className="chips">
        <button className="primary" onClick={run} disabled={result === "pending"}>
          <Play size={14} /> Run query
        </button>
        <button
          onClick={() => {
            stop.current?.();
            edit(challenge ? "SELECT " : queries.Margins);
            set(null);
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
        <small role="status">
          {result === "pending"
            ? "Running…"
            : result?.values
              ? result.more
                ? "First 100 rows"
                : result.values.length + " rows"
              : "Ctrl / ⌘ + Enter"}
        </small>
      </div>
      {challenge && result?.values && (
        <p role="status">
          {result.values.length === 1 &&
          result.columns.length === 2 &&
          +result.values[0][0] === 53 &&
          +result.values[0][1] === 2317
            ? "Solved! 53 customers, $2,317 in lost MRR."
            : "Try again. Filter on churned = 1, then use COUNT and SUM."}
        </p>
      )}
      {result?.error && <p role="alert">{result.error}</p>}
      {result?.values && (
        <div className="result-table">
          <table>
            <thead>
              <tr>
                {result.columns.map((c, i) => (
                  <th key={i}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.values.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
