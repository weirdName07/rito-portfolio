import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import useLocationStore from "#store/location";
import useWindowStore from "#store/window";
import Loading from "./Loading";

function RetentionLab({ open }) {
  const [loss, setLoss] = useState(6);
  const [lift, setLift] = useState(2);
  const remaining = (rate, months) => Math.round(10000 * (1 - rate / 100) ** months);
  const saved = remaining(loss - lift, 12) - remaining(loss, 12);
  const line = rate => Array.from({ length: 13 }, (_, i) =>
    (i * 24) + "," + (128 - remaining(rate, i) * .012)).join(" ");
  return (
    <>
      <small>DATA LAB · RETENTION</small>
      <h2>What if fewer customers left?</h2>
      <p>Start with 10,000 customers. Assume constant monthly churn and no new signups.</p>
      <strong>+{saved.toLocaleString("en-US")}</strong> customers after a year
      <svg viewBox="0 0 288 132" role="img" aria-label="Remaining customers over twelve months">
        {[8,38,68,98,128].map(y => <path key={y} d={"M0 " + y + "h288"} stroke="currentColor" opacity=".13" />)}
        <polyline points={line(loss)} stroke="currentColor" strokeDasharray="4 4" />
        <polyline points={line(loss-lift)} stroke="var(--blue)" />
      </svg>
      <p>Dashed line shows current churn. Blue shows the lower rate.</p>
      <label>Current monthly churn <b>{loss}%</b>
        <input type="range" min="1" max="12" value={loss} onChange={e => {
          setLoss(+e.target.value);
          setLift(Math.min(lift, +e.target.value));
        }} />
      </label>
      <label>New monthly churn <b>{loss-lift}%</b>
        <input type="range" min="0" max={loss} step=".5" value={loss-lift} onChange={e => setLift(loss - Number(e.target.value))} />
      </label>
      <button className="explore-link" onClick={() => open(1)}>Read my churn study <ArrowUpRight /></button>
    </>
  );
}

function Tour({ open }) {
  const view = usePortfolio("finder");
  const [step, setStep] = useState(0);
  if (!view.data) return <Loading {...view} />;
  const list = Object.entries(view.data.studies);
  const [id, project] = list[step];
  return (
    <>
      <small>PROJECT TOUR · {step + 1} / {list.length}</small>
      <h2>{project.name}</h2>
      <p>{project.goal}</p>
      <ol>{project.flow.map(label => <li key={label}>{label}</li>)}</ol>
      <p>{project.decision}</p>
      <div className="tour-nav">
        <button aria-label="Previous project" onClick={() => setStep((step + list.length - 1) % list.length)}><ChevronLeft /></button>
        <button className="explore-link" onClick={() => open(id)}>Open in Finder <ArrowUpRight /></button>
        <button aria-label="Next project" onClick={() => setStep((step + 1) % list.length)}><ChevronRight /></button>
      </div>
    </>
  );
}

export default function Explore({ panel, setPanel }) {
  function open(id) {
    useLocationStore.getState().setActiveKey("project-" + id);
    useWindowStore.getState().openWindow("finder");
    setPanel(null);
  }
  return (
    <div className="panel explore">
      <button className="back-controls" onClick={() => setPanel("controls")}><ChevronLeft />Control Center</button>
      {panel === "lab" ? <RetentionLab open={open} /> : <Tour open={open} />}
    </div>
  );
}
