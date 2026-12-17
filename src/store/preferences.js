import { create } from "zustand";
import { persist } from "zustand/middleware";

const usePreferences = create(persist(set => ({
  wallpaper: "sunrise", dark: false, volume: 25, focus: false,
  change: patch => set(patch),
}), {
  name: "rito-desktop-preferences",
  version: 1,
  migrate: ({ dark, wallpaper }) => ({ dark, wallpaper }),
}));

export default usePreferences;
