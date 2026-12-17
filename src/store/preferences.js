import { create } from "zustand";
import { persist } from "zustand/middleware";

const usePreferences = create(persist(set => ({
  wallpaper: "sunrise", dark: false, sounds: false, motion: true,
  change: patch => set(patch),
}), { name: "rito-desktop-preferences" }));

export default usePreferences;
