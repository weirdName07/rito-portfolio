// Keep the listening position local to this tab. Never store audio, URLs or credentials.
const key = "rito.playback.v1";

export function readPlayback() {
  try {
    const item = JSON.parse(sessionStorage.getItem(key));
    if (typeof item?.id !== "string" || !Number.isFinite(item.position) || item.position < 0 ||
        !Number.isFinite(item.duration) || item.duration <= 0 || item.position >= item.duration) return null;
    return {
      id: item.id, position: item.position, duration: item.duration,
      playing: item.playing === true && performance.getEntriesByType("navigation")[0]?.type === "reload",
    };
  } catch {
    return null;
  }
}

export function writePlayback(id, position, duration, playing) {
  if (!(duration > 0) || !Number.isFinite(duration) || !Number.isFinite(position)) return;
  try {
    sessionStorage.setItem(key, JSON.stringify({id, position, duration, playing}));
  } catch {
    // Storage can be unavailable in private browsing. Playback still works.
  }
}
