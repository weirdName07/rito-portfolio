import { create } from "zustand";
import { persist } from "zustand/middleware";

// Remember navigation without storing copies of server documents.
const useLocationStore = create(persist(
  set => ({
    activeKey: "work",
    setActiveKey: activeKey => set({ activeKey }),
  }),
  {
    name: "macos-portfolio-location-store",
    version: 1,
    migrate: previous => ({ activeKey: previous.activeLocation?.type || "work" }),
  },
));

export default useLocationStore;
