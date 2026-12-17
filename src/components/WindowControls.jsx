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
  function perform(action, button) {
    if (action === minimizeWindow) {
      const windowEl = button.closest(".app-window");
      const dock = document.querySelector('#dock [data-id="' + target + '"]');
      if (dock) {
        const dest = dock.getBoundingClientRect();
        const source = windowEl.getBoundingClientRect();
        windowEl.style.setProperty("--dock-x", dest.x + (dest.width - source.width) / 2 - source.x + "px");
        windowEl.style.setProperty("--dock-y", dest.y + (dest.height - source.height) / 2 - source.y + "px");
      }
    }
    action(target);
  }
  return (
    <div className="window-controls" role="group" aria-label="Window controls"
      onPointerDown={event => event.stopPropagation()} onDoubleClick={event => event.stopPropagation()}>
      {actions.map(([key, label, icon, action]) => (
        <button key={key} className={key} type="button" title={label}
          aria-label={label + " " + target} onClick={event => perform(action, event.currentTarget)}>
          <span>{createElement(icon, { size: 11, strokeWidth: 3, "aria-hidden": true })}</span>
        </button>
      ))}
    </div>
  );
}
