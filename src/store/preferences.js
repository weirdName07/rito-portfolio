import { create } from "zustand";
import { persist } from "zustand/middleware";

const usePreferences = create(persist(set => ({
  wallpaper: "sunrise", dark: false, volume: 25, widgets: true,
  change: patch => set(patch),
}), {
  name: "rito-desktop-preferences",
  version: 2,
  migrate: ({ dark, wallpaper, volume = 25 }) => ({ dark, wallpaper, volume }),
}));

export default usePreferences;
