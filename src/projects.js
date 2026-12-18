import useLocationStore from "#store/location";
import useWindowStore from "#store/window";

export function openProject(id) {
  useLocationStore.getState().setActiveKey("project-" + id);
  useWindowStore.getState().openWindow("finder");
}

export function openStudio(tab) {
  useWindowStore.getState().openWindow("studio", { tab });
}
