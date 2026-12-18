import { useEffect, useRef, useState, useCallback } from "react";
import { usePortfolio } from "./hooks/usePortfolio";
import usePreferences from "#store/preferences";

// One player for the page lifetime. Closing the panel must never stop playback.
function createPlayer(audio, tracks, update) {
  let context, analyser;
  function connect() {
    if (!window.AudioContext) return;
    if (!context) {
      try {
        context = new AudioContext();
        const output = context.createMediaElementSource(audio);
        output.connect(context.destination);
        analyser = context.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = .68;
        output.connect(analyser);
      } catch {
        // Native playback remains available on browsers without Web Audio.
      }
    }
    if (context?.state !== "running") context?.resume().catch(() => {});
  }
  let current = 0;
  let status = "idle";
  let request = 0;

  function report(value) {
    status = value;
    update({ index: current, status });
  }

  function play(index) {
    connect();
    const ticket = ++request;
    current = index;
    const url = new URL(tracks[index].source, window.location.href).href;
    if (audio.src !== url || audio.error) audio.src = url;
    report("loading");

    function fail() {
      if (request !== ticket) return;
      report("error");
    }
    audio.onerror = fail;
    audio.play().then(() => {
      if (request === ticket) report("playing");
    }).catch(error => {
      if (request !== ticket) return;
      if (error.name === "NotAllowedError") report("idle");
      else fail();
    });
  }

  // Only advance after a track the visitor started has finished.
  audio.onended = () => play((current + 1) % tracks.length);
  audio.onpause = () => {
    if (!audio.ended && audio.paused && status === "playing") report("paused");
  };
  audio.onplaying = () => report("playing");

  return {
    audio, getAnalyser: () => analyser,
    play,
    toggle() {
      if (status === "playing" || status === "loading") {
        request++;
        audio.pause();
        report("paused");
      } else play(current);
    },
    destroy() {
      request++;
      audio.onerror = audio.onended = audio.onpause = audio.onplaying = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      context?.close().catch(() => {});
    },
  };
}

export function usePlayer() {
  const catalog = usePortfolio("music");
  const tracks = catalog.data?.tracks;
  const [state, update] = useState({ index: 0, status: "idle" });
  const player = useRef(null);
  const [repeat, setRepeat] = useState(false);
  const getAudio = useCallback(() => player.current?.audio, []);
  const getAnalyser = useCallback(() => player.current?.getAnalyser(), []);
  const volume = usePreferences(state => state.volume);

  useEffect(() => {
    if (!tracks?.length) return;
    const audio = new Audio();
    audio.volume = usePreferences.getState().volume / 100;
    const controller = createPlayer(audio, tracks, update);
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
    ...catalog, ...state, tracks, track: tracks?.[state.index],
    getAudio, getAnalyser, repeat,
    toggleRepeat() {
      player.current.audio.loop = !repeat;
      setRepeat(!repeat);
    },
    restart() { player.current.audio.currentTime = 0; },
    select: next => player.current?.play(next),
    skip: step => {
      if (tracks.length === 1) player.current.audio.currentTime = 0;
      player.current?.play((state.index + step + tracks.length) % tracks.length);
    },
    toggle: () => player.current?.toggle(),
  };
}
