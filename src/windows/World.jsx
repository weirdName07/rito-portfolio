import { useEffect, useRef, useState } from "react";
import { geoOrthographic, geoGraticule10, geoPath, geoDistance } from "d3-geo";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-110m.json";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import { usePortfolio } from "../hooks/usePortfolio";
import "./world.css";

const land = feature(atlas, atlas.objects.countries).features;
const grid = geoGraticule10();
const routes = {
  "Suez Canal": [
    [104, 1],
    [80, 5],
    [60, 12],
    [44, 12],
    [33, 28],
    [32.5, 31.3],
    [15, 36],
    [-5, 36],
    [-10, 43],
    [-5, 49],
    [4, 52],
  ],
  "Cape of Good Hope": [
    [104, 1],
    [80, 5],
    [54, -14],
    [42, -31],
    [20, -37],
    [6, -31],
    [-15, -1],
    [-20, 17],
    [-11, 40],
    [-5, 49],
    [4, 52],
  ],
  "Trans-Pacific": [
    [122, 31],
    [142, 33],
    [170, 43],
    [-160, 43],
    [-122, 35],
    [-118, 34],
  ],
};
const fmt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });
const metric = (pair, unit = "") =>
  pair
    ? (unit === "$" ? "$" : "") + fmt.format(pair[0]) + (unit === "%" ? "%" : "") + " · " + pair[1]
    : "Unavailable";

function World() {
  const { data: places, failed: error } = usePortfolio("world");
  const feed = usePortfolio("news");
  const stories = feed.data?.stories;
  const [id, choose] = useState("356");
  const [center, turn] = useState([71, 22]);
  const [route, setRoute] = useState("Suez Canal");
  const [show, toggle] = useState(true);
  const canvas = useRef(null);
  const start = useRef(null);
  const hit = useRef([]);
  const place = places?.[id];
  function select(key) {
    if (!places?.[key]) return;
    choose(key);
    turn(places[key].center);
  }
  useEffect(() => {
    const node = canvas.current;
    const ctx = node.getContext("2d");
    const project = geoOrthographic().scale(229).translate([250, 250]).rotate([-center[0], -center[1]]);
    const path = geoPath(project, ctx);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 500, 500);
    const sea = ctx.createRadialGradient(173, 103, 30, 250, 250, 236);
    sea.addColorStop(0, "#0b4262");
    sea.addColorStop(1, "#041425");
    function draw(shape, stroke, width, fill) {
      ctx.beginPath();
      path(shape);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    draw({ type: "Sphere" }, "#4199ad", 1.25, sea);
    draw(grid, "#4491a555", 0.45);
    for (const country of land) draw(country, "#091e35", 0.65, country.id === id ? "#55e5d0" : "#235a74");
    if (show) {
      ctx.setLineDash([4, 3]);
      draw({ type: "LineString", coordinates: routes[route] }, "#ffca70", 2);
      ctx.setLineDash([]);
    }
    hit.current = [];
    for (const key of new Set([...(stories || []).map((s) => s.id), id])) {
      const location = places?.[key]?.center;
      if (!location || geoDistance(location, center) > Math.PI / 2) continue;
      const [x, y] = project(location);
      hit.current.push({ x, y, key });
      ctx.fillStyle = key === id ? "white" : "#ffa754";
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, 2 * Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }, [center, places, id, stories, route, show]);
  return (
    <>
      <div className="window-header">
        <WindowControls target="world" />
        <h2>World Intelligence</h2>
      </div>
      <div className="geo">
        <section>
          <small>WORLD INTELLIGENCE &nbsp; / &nbsp; 01</small>
          <canvas
            width="1000"
            height="1000"
            ref={canvas}
            aria-label="Rotating globe. Drag to rotate or use the country selector."
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              start.current = { x: e.clientX, y: e.clientY, center };
            }}
            onPointerMove={(e) => {
              const s = start.current;
              if (!s) return;
              const factor = 180 / e.currentTarget.clientWidth;
              turn([
                s.center[0] - (e.clientX - s.x) * factor,
                Math.max(-85, Math.min(85, s.center[1] + (e.clientY - s.y) * factor)),
              ]);
            }}
            onLostPointerCapture={() => (start.current = null)}
            onPointerUp={(e) => {
              const s = start.current;
              start.current = null;
              if (!s || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) return;
              const r = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - r.left) * 500) / r.width,
                y = ((e.clientY - r.top) * 500) / r.height;
              const pin = hit.current.find((p) => Math.hypot(p.x - x, p.y - y) < 10);
              if (pin) select(pin.key);
              else {
                const ctx = e.currentTarget.getContext("2d");
                const path = geoPath(
                  geoOrthographic().scale(229).translate([250, 250]).rotate([-center[0], -center[1]]),
                  ctx,
                );
                select(
                  land.find((country) => {
                    ctx.beginPath();
                    path(country);
                    return ctx.isPointInPath(2 * x, 2 * y);
                  })?.id,
                );
              }
            }}
          />
          <p>
            Drag to rotate · Tap a country · <em>● Headline mentions</em>
          </p>
          <label>
            <input type="checkbox" checked={show} onChange={() => toggle(!show)} /> Trade route
            <select
              aria-label="Trade route"
              value={route}
              onChange={(e) => {
                setRoute(e.target.value);
                toggle(true);
                turn(
                  e.target.value === "Trans-Pacific"
                    ? [180, 31]
                    : e.target.value === "Suez Canal"
                      ? [49, 25]
                      : [43, -7],
                );
              }}
            >
              {Object.keys(routes).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <p>Illustrative paths · No live vessel tracking</p>
        </section>
        <aside>
          <small>ECONOMY</small>
          <select aria-label="Economy" value={id} onChange={(e) => select(e.target.value)}>
            {Object.entries(places || {})
              .sort((a, b) => a[1].name.localeCompare(b[1].name))
              .map(([key, v]) => (
                <option key={key} value={key}>
                  {v.name}
                </option>
              ))}
          </select>
          {place ? (
            <>
              <p>
                GDP · USD <b>{metric(place.gdp, "$")}</b>
              </p>
              <p>
                Inflation <b>{metric(place.inflation, "%")}</b>
              </p>
              <p>
                Population <b>{metric(place.population)}</b>
              </p>
              <a href={"https://data.worldbank.org/country/" + place.iso} target="_blank" rel="noreferrer">
                World Bank snapshot ↗
              </a>
            </>
          ) : error ? (
            "Indicators unavailable"
          ) : (
            "Loading…"
          )}
          <div className="take">
            <small>RITO’S TAKE</small>
            {route === "Suez Canal"
              ? "I’d compare the time a shipment spends waiting at port with its time at sea. Which one actually changed the delivery date?"
              : route === "Cape of Good Hope"
                ? "I’d track the extra days of inventory tied up on a longer voyage. Who pays for that buffer?"
                : "I’d look at empty containers heading back across the Pacific before drawing conclusions from one busy port."}
          </div>
          <small>UN NEWS · WORLD</small>
          {feed.data?.checked && <div>Checked {new Date(feed.data.checked).toLocaleString()}</div>}
          {feed.failed || feed.data?.offline ? (
            <p>
              Feed offline.{" "}
              <a href="https://news.un.org/en/" target="_blank" rel="noreferrer">
                Open UN News ↗
              </a>
            </p>
          ) : (
            !stories && "Loading headlines…"
          )}
          {stories?.map((s) => (
            <article key={s.link}>
              {s.id && places?.[s.id] && <button onClick={() => select(s.id)}>● {places[s.id].name}</button>}
              <a href={s.link} target="_blank" rel="noreferrer">
                {s.title} ↗
              </a>
              {s.date && <time>{new Date(s.date).toLocaleDateString()}</time>}
            </article>
          ))}
        </aside>
      </div>
    </>
  );
}
const WorldWindow = WindowWrapper(World, "world");
export default WorldWindow;
