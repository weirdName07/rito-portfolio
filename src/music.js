import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "./hooks/usePortfolio";
import usePreferences from "#store/preferences";

// One player for the page lifetime. Closing the panel must never stop playback.
function startPlaylist(audio, tracks, update) {
  let current = 0;
  let fallback = false;
  let status = "idle";
  let request = 0;
  const events = new AbortController();

  function report(value) {
    status = value;
    update({ index: current, status, fallback });
  }

  function play(index, useBackup = false) {
    const ticket = ++request;
    current = index;
    fallback = useBackup;
    const path = useBackup ? "/music/night-shift.mp3" : tracks[index].source;
    const url = new URL(path, window.location.href).href;
    if (audio.src !== url || audio.error) audio.src = url;
    report("loading");

    function fail() {
      if (request !== ticket) return;
      if (!useBackup && tracks[index].id !== "night-shift") play(index, true);
      else report("error");
    }
    audio.onerror = fail;
    audio.play().then(() => {
      if (request === ticket) report("playing");
    }).catch(error => {
      if (request !== ticket) return;
      if (error.name === "NotAllowedError") report("waiting");
      else fail();
    });
  }

  function unlock(event) {
    if (status !== "waiting" || event.target.closest?.(".music-toggle,.music-card")) return;
    play(current, fallback);
  }

  for (const event of ["click", "keydown", "touchend"]) {
    window.addEventListener(event, unlock, { capture: true, signal: events.signal });
  }
  audio.onended = () => play((current + 1) % tracks.length);
  audio.onpause = () => {
    if (!audio.ended && audio.paused && status === "playing") report("paused");
  };
  audio.onplaying = () => report("playing");
  // Browsers that require interaction reject this once. The first ordinary
  // page gesture retries it. Explicit pauses never arm the gesture handler.
  queueMicrotask(() => { if (!events.signal.aborted) play(0); });

  return {
    audio,
    play,
    toggle() {
      if (status === "playing" || status === "loading") {
        request++;
        audio.pause();
        report("paused");
      } else play(current, fallback);
    },
    destroy() {
      request++;
      events.abort();
      audio.onerror = audio.onended = audio.onpause = audio.onplaying = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    },
  };
}

export function usePlayer() {
  const catalog = usePortfolio("music");
  const tracks = catalog.data?.tracks;
  const [state, update] = useState({ index: 0, status: "idle", fallback: false });
  const player = useRef(null);
  const volume = usePreferences(state => state.volume);

  useEffect(() => {
    if (!tracks?.length) return;
    const audio = new Audio();
    audio.volume = usePreferences.getState().volume / 100;
    const controller = startPlaylist(audio, tracks, update);
    player.current = controller;
    return () => {
      controller.destroy();
      player.current = null;
    };
  }, [tracks]);

  useEffect(() => {
    const audio = player.current?.audio;
    if (!audio) return;
    const target = volume / 100;
    const start = audio.volume;
    const time = performance.now();
    let frame;
    function ramp(now) {
      const progress = Math.min(1, Math.max(0, (now - time) / 95));
      audio.volume = start + (target - start) * progress;
      if (progress < 1) frame = requestAnimationFrame(ramp);
    }
    frame = requestAnimationFrame(ramp);
    return () => cancelAnimationFrame(frame);
  }, [volume]);

  return {
    ...catalog, ...state, tracks, track: state.fallback ? { name: "Night Shift", artist: "Portfolio instrumental" } : tracks?.[state.index],
    getAudio: () => player.current?.audio,
    select: next => player.current?.play(next),
    skip: step => {
      if (tracks.length === 1) player.current.audio.currentTime = 0;
      player.current?.play((state.index + step + tracks.length) % tracks.length);
    },
    toggle: () => player.current?.toggle(),
  };
}
