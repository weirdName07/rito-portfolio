import { createElement, useState } from "react";
import { ArrowUpRight, CircleUserRound, ChartColumn, CodeXml, Network } from "lucide-react";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import useWindowStore from "#store/window";
import { usePortfolio } from "../hooks/usePortfolio";
import { openProject, openStudio } from "../projects";
import Loading from "#components/Loading";
import Import from "./Import";
import { FileSpreadsheet } from "lucide-react";
import Playground from "./Playground";
import "./studio.css";

const tabs = [
  ["dashboard", "Dashboard", ChartColumn], ["sql", "SQL", CodeXml],
  ["csv","CSV",FileSpreadsheet], ["skills", "Skills", Network], ["tour", "Recruiter mode", CircleUserRound],
];
const measures = { revenue: "Revenue", operating: "Operating income", income: "Net income" };
const usd = value => "$" + (value / 1000).toFixed(1) + "B";

function Dashboard({ financials }) {
  const [ticker, choose] = useState("MSFT");
  const [metric, measure] = useState("revenue");
  const [year, select] = useState(2025);
  const data = financials.filter(row => row.ticker === ticker);
  const current = data.find(row => row.year === year);
  const max = Math.max(...data.map(row => row[metric]));
  const prior = data.find(row => row.year === year - 1);
  const growth = prior && 100 * (current[metric] / prior[metric] - 1);
  return <>
    <div className="studio-top"><div><small>ATLAS · FY 2021–25</small><h3>Company financials</h3></div>
      <select aria-label="Company" value={ticker} onChange={event => choose(event.target.value)}>
        {financials.filter(row => row.year === 2025).map(row => <option key={row.ticker} value={row.ticker}>{row.company}</option>)}
      </select>
    </div>
    <div className="metrics">{Object.entries(measures).map(([key, label]) =>
      <button key={key} aria-pressed={metric === key} onClick={() => measure(key)}>{label}<strong>{usd(current[key])}</strong></button>)}</div>
    <div className="bar-plot" role="group" aria-label={measures[metric] + " by fiscal year"}>
      {data.map(row => <button key={row.year} onClick={() => select(row.year)} aria-pressed={year === row.year}>
        <small>{usd(row[metric])}</small><i style={{ height: row[metric] / max * 72 + "%" }} />{row.year}
      </button>)}
    </div>
    <h4>{current.company} · FY {year}</h4>
    <p aria-live="polite">{measures[metric]} totalled {usd(current[metric])}{prior && ", " + (growth >= 0 ? "up " : "down ") + Math.abs(growth).toFixed(1) + "% year over year"}. Net margin was {(100 * current.income / current.revenue).toFixed(1)}%.</p>
    <small>Fiscal year ended {current.date} · USD billions · <a className="inline-link" href={current.source} target="_blank" rel="noreferrer">SEC filing ↗</a></small>
    <div className="chips"><button onClick={() => openProject(4)}>ATLAS case study ↗</button><button onClick={() => openStudio("sql")}>Query these tables</button></div>
  </>;
}

function Skills({ skills, studies }) {
  const [selected, set] = useState("SQL");
  return <>
    <small>EXPERIENCE BY TOOL</small><h3>Where I used it</h3>
    <div className="skill-map">{Object.entries(skills).map(([skill, ids]) => <button key={skill} aria-pressed={skill === selected} onClick={() => set(skill)}>
      {skill}<i style={{ width: ids.length * 23 + "%" }} />{ids.length}
    </button>)}</div>
    <h4>{selected} · projects</h4>
    {skills[selected].map(id => <button key={id} className="example" onClick={() => openProject(id)}>
      <span>{studies[id].name}<small>{studies[id].goal}</small></span><ArrowUpRight size={17}/></button>)}
  </>;
}

function Brief({ profile, studies }) {
  const open = useWindowStore(state => state.openWindow);
  return <>
    <div className="brief">
      <img src={profile.linkedin.image} alt="" />
      <small>RECRUITER MODE · 1 MIN READ</small>
      <h3>{profile.name}</h3><p>{profile.role} · Bengaluru, India</p>
      <div className="chips"><button onClick={() => open("resume")}>Résumé</button><button onClick={() => open("contact")}>Contact Rito</button></div>
    </div>
    <h4>Experience</h4><p><b>{profile.timeline[0].title}, Mu Sigma</b> · {profile.timeline[0].when}</p>
    <p>Built testing pipelines that cut analysis turnaround by 40% and a Power BI dashboard used by three teams.</p>
    <h4>Selected work</h4>
    {["89% churn prediction accuracy across a study of 500K+ records.", "About 70% lower reporting latency for workforce analysis.", "Reporting queries went from hours to under five minutes."].map((text, i) =>
      <button className="example" key={i} onClick={() => openProject(i+1)}><span>{studies[i+1].name}<small>{text}</small></span><ArrowUpRight size={17}/></button>)}
    <h4>Education</h4><p>{profile.timeline[1].title} · NHCE · 2025</p><p>{profile.timeline[1].detail}</p>
  </>;
}
function Studio() {
  const tab = useWindowStore(state => state.windows.studio.data?.tab) || "dashboard";
  const view = usePortfolio("studio");
  const Screen = { csv: Import, dashboard: Dashboard, tour: Brief, skills: Skills, sql: Playground }[tab] || Dashboard;
  return <>
    <div className="window-header"><WindowControls target="studio"/><h2>Data Studio</h2></div>
    <div className="studio">
      <div className="studio-tabs">{tabs.map(([key, name, Icon]) =>
        <button key={key} aria-pressed={tab === key} onClick={() => openStudio(key)}>{createElement(Icon, { size: 17 })}{name}</button>)}</div>
      <div className="scroll-pane studio-view" key={tab}>
        {view.data ? <Screen {...view.data} rows={view.data.financials} /> : <Loading {...view}/>}
      </div>
    </div>
  </>;
}
const StudioWindow = WindowWrapper(Studio, "studio");
export default StudioWindow;
