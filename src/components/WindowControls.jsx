import { createElement } from "react";
import { Minus, X, Maximize2, Minimize2 } from "lucide-react";
import useWindowStore from "#store/window";

export default function WindowControls({ target }) {
  const { closeWindow, minimizeWindow, toggleMaximize, windows } = useWindowStore();
  const { maximized } = windows[target];
  const actions = [
    ["close", "Close", X, closeWindow],
    ["minimize", "Minimize", Minus, minimizeWindow],
    ["maximize", maximized ? "Restore" : "Maximize", maximized ? Minimize2 : Maximize2, toggleMaximize],
  ];
  return (
    <div className="window-controls" role="group" aria-label="Window controls"
      onPointerDown={event => event.stopPropagation()} onDoubleClick={event => event.stopPropagation()}>
      {actions.map(([key, label, icon, action]) => (
        <button key={key} className={key} type="button" title={label}
          aria-label={label + " " + target} onClick={() => action(target)}>
          <span>{createElement(icon, { size: 11, strokeWidth: 3, "aria-hidden": true })}</span>
        </button>
      ))}
    </div>
  );
}
