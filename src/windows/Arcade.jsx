import { useEffect, useState } from "react";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
const size = 13;
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const initial = { snake: [84, 83, 82], food: 88, dir: "ArrowRight", running: false };
function tick(state) {
  if (!state.running) return state;
  const [dx, dy] = directions[state.dir];
  const x = (state.snake[0] % size) + dx,
    y = Math.floor(state.snake[0] / size) + dy;
  const head = y * size + x;
  const eat = head === state.food;
  const snake = eat ? state.snake : state.snake.slice(0, -1);
  if (x < 0 || x >= size || y < 0 || y >= size || snake.includes(head))
    return { ...state, running: false, over: true };
  const next = [head, ...snake];
  let food = state.food;
  while (eat && next.length < size * size && next.includes(food)) food = (food + 47) % (size * size);
  return {
    ...state,
    food,
    snake: next,
    running: next.length < size * size,
    over: next.length === size * size,
  };
}
function turn(key, set) {
  set((s) => {
    const [x, y] = directions[key];
    return s.snake[0] + x + y * size === s.snake[1] ? s : { ...s, dir: key };
  });
}
function Arcade() {
  const [state, set] = useState(initial);
  useEffect(() => {
    if (!state.running) return;
    const timer = setInterval(() => {
      if (document.querySelector("#arcade[data-active=true]") && !document.hidden) set(tick);
    }, 210);
    return () => clearInterval(timer);
  }, [state.running]);
  function start() {
    set((s) => (s.over ? { ...initial, running: true } : { ...s, running: !s.running }));
  }
  return (
    <>
      <div className="window-header">
        <WindowControls target="arcade" />
        <h2>Arcade</h2>
      </div>
      <div
        className="snake scroll-pane"
        tabIndex={0}
        onKeyDown={(e) => {
          if (Object.hasOwn(directions, e.key)) {
            e.preventDefault();
            turn(e.key, set);
          }
        }}
      >
        <h3>DATA SNAKE · {state.snake.length - 3}</h3>
        <div>
          {Array.from({ length: size * size }, (_, i) => (
            <i
              key={i}
              style={{
                background: state.snake.includes(i) ? "#51efc3" : i === state.food ? "#ff6d79" : "#183243",
              }}
            />
          ))}
        </div>
        <button onClick={start}>{state.over ? "Play again" : state.running ? "Pause" : "Start"}</button>
        {Object.keys(directions).map((d, i) => (
          <button key={d} aria-label={d} onClick={() => turn(d, set)}>
            {"←→↑↓"[i]}
          </button>
        ))}
      </div>
    </>
  );
}
const ArcadeWindow = WindowWrapper(Arcade, "arcade");
export default ArcadeWindow;
