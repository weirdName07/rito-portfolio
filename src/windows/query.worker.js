import initSql from "sql.js/dist/sql-wasm-browser.js";
import wasm from "sql.js/dist/sql-wasm-browser.wasm?url";

const ready = initSql({ locateFile: () => wasm });
self.onmessage = async ({ data: { sql, rows } }) => {
  let db;
  try {
    const SQL = await ready;
    db = new SQL.Database();
    db.run("CREATE TABLE financials (ticker TEXT, company TEXT, year INTEGER, revenue INTEGER, operating INTEGER, income INTEGER)");
    const insert = db.prepare("INSERT INTO financials VALUES (?,?,?,?,?,?)");
    rows.forEach(row => insert.run([row.ticker, row.company, row.year, row.revenue, row.operating, row.income]));
    insert.free();
    db.run("CREATE TABLE customers (id INTEGER, plan TEXT, tenure INTEGER, mrr INTEGER, churned INTEGER)");
    const add = db.prepare("INSERT INTO customers VALUES (?,?,?,?,?)");
    for (let i = 1; i <= 300; i++) {
      const plan = i % 3;
      const months = 1 + i * 17 % 35;
      const churn = (i * 37 % 101) < (24 - plan * 7 + (months < 6 ? 12 : 0));
      add.run([i, ["Basic", "Plus", "Pro"][plan], months, [19, 49, 89][plan], Number(churn)]);
    }
    add.free();
    db.run("PRAGMA query_only=ON");
    if (sql.length > 2500 || !/^\s*(SELECT|WITH)\b/i.test(sql) || sql.trim().replace(/;$/, "").includes(";") ||
      /\b(randomblob|zeroblob|printf|format|load_extension|writefile|readfile)\s*\(/i.test(sql)) {
      throw new Error("Run one short SELECT or WITH query at a time.");
    }
    const stmt = db.prepare(sql);
    const columns = stmt.getColumnNames();
    const values = [];
    while (values.length < 100 && stmt.step()) values.push(stmt.get().map(value => String(value ?? "NULL").slice(0, 500)));
    const more = values.length === 100 && stmt.step();
    stmt.free();
    self.postMessage({ columns, values, more });
  } catch (error) {
    self.postMessage({ error: error.message || "Query failed" });
  } finally {
    db?.close();
  }
};
