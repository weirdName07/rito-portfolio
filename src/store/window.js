import { INITIAL_Z_INDEX, WINDOW_CONFIG } from "#constants";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { persist } from "zustand/middleware";

export function frontWindow({ windows }) {
  return Object.keys(windows).reduce((front, id) => {
    const win = windows[id];
    return win.isOpen && !win.minimized && (!front || win.zIndex > windows[front].zIndex)
      ? id : front;
  }, null);
}

function raise(state, id) {
  const win = state.windows[id];
  if (win?.isOpen && !win.minimized && win.zIndex !== state.nextZIndex - 1) {
    win.zIndex = state.nextZIndex++;
  }
}

const useWindowStore = create(persist(immer(set => ({
  windows: WINDOW_CONFIG,
  nextZIndex: INITIAL_Z_INDEX + 1,
  openWindow: (id, data) => set(state => {
    const win = state.windows[id];
    if (!win) return;
    win.isOpen = true;
    win.closing = false;
    win.minimized = false;
    if (data) win.data = data;
    raise(state, id);
  }),
  focusWindow: id => set(state => raise(state, id)),
  minimizeWindow: id => set(state => {
    state.windows[id].minimized = true;
  }),
  minimizeAll: () => set(state => {
    for (const win of Object.values(state.windows)) {
      if (win.isOpen) win.minimized = true;
    }
  }),
  toggleMaximize: id => set(state => {
    const win = state.windows[id];
    win.maximized = !win.maximized;
    raise(state, id);
  }),
  closeWindow: id => set(state => {
    const win = state.windows[id];
    if (!win?.isOpen) return;
    if (win.minimized) state.windows[id] = WINDOW_CONFIG[id];
    else {
      win.isOpen = false;
      win.closing = true;
    }
  }),
  finishClose: id => set(state => {
    if (state.windows[id].closing) state.windows[id] = WINDOW_CONFIG[id];
  }),
})), {
  name: "macos-portfolio-window-store",
  version: 8,
  migrate: (saved, version) => version >= 2
    ? {
        ...saved,
        windows: Object.fromEntries(Object.entries(WINDOW_CONFIG).map(([id, defaults]) =>
          [id, saved.windows?.[id] ?? defaults]
        )),
      }
    : {},
  partialize: ({ windows, nextZIndex }) => ({
    windows: Object.fromEntries(Object.entries(windows).map(([id, win]) => [
      id, win.closing || id === "txtfile" || id === "imgfile" ? WINDOW_CONFIG[id] : win,
    ])),
    nextZIndex,
  }),
}));

export default useWindowStore;
