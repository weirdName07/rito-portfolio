import { inject } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";
import { projectId, projectPath } from "./project-routes";

// Keep search terms, user-entered addresses and fragments out of reporting.
function beforeSend(event) {
  const url = new URL(event.url, location.origin);
  const id = projectId(url.pathname);
  return { ...event, url: location.origin + (id ? projectPath(id) : "/") };
}
export function monitor() {
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  inject({ beforeSend });
  injectSpeedInsights({ beforeSend });
  const reported = new Set();
  function report(kind) {
    if (reported.has(kind)) return;
    reported.add(kind);
    navigator.sendBeacon?.("/api/portfolio?view=issue&kind=" + kind);
  }
  window.addEventListener("error", () => report("script"));
  window.addEventListener("unhandledrejection", () => report("promise"));
}
