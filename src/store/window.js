import { INITIAL_Z_INDEX, WINDOW_CONFIG } from '#constants';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';

const useWindowStore = create(
    persist(
        immer((set) => ({
            windows: WINDOW_CONFIG,
            nextZIndex: INITIAL_Z_INDEX + 1,

            openWindow: (windowId, data = null) =>
                set((state) => {
                    const win = state.windows[windowId];
                    if (!win) return;
                    win.isOpen = true;
                    win.zIndex = state.nextZIndex;
                    win.data = data ?? win.data;
                    state.nextZIndex++;
                }),

            closeWindow: (windowId) =>
                set((state) => {
                    const win = state.windows[windowId];
                    if (!win) return;
                    win.isOpen = false;
                    win.zIndex = INITIAL_Z_INDEX - 1;
                    win.data = null;
                }),

            focusWindow: (windowId) =>
                set((state) => {
                    const win = state.windows[windowId];
                    if (!win) return;
                    win.zIndex = state.nextZIndex++;
                }),
        })),
        {
            name: 'macos-portfolio-window-store',
            version: 1,
            migrate: () => ({}),
            partialize: ({ windows, nextZIndex }) => ({
                windows: { ...windows, txtfile: WINDOW_CONFIG.txtfile, imgfile: WINDOW_CONFIG.imgfile },
                nextZIndex,
            }),
        },
    ),
);

export default useWindowStore;