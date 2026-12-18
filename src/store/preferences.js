import { create } from "zustand";
import { persist } from "zustand/middleware";

const usePreferences = create(persist(set => ({
  wallpaper: "sunrise", dark: false, volume: 25, widgets: true,
  change: patch => set(patch),
}), {
  name: "rito-desktop-preferences",
  version: 3,
  migrate: (saved, version) => {
    if (version < 2) {
      const { dark, wallpaper, volume = 25 } = saved;
      return { dark, wallpaper, volume };
    }
    // Newest badges are first. Preserve read state for the remaining apps.
    const { order, visited = [], read = 0 } = saved;
    const keep = id => id !== "world";
    return {
      ...saved,
      order: order?.filter(keep),
      visited: visited.filter(keep),
      read: visited.slice(visited.length - read).filter(keep).length,
    };
  },
}));

export default usePreferences;
