import { useEffect, useRef, useState, useCallback } from "react";
import { usePortfolio } from "./hooks/usePortfolio";
import usePreferences from "#store/preferences";

// One player for the page lifetime. Closing the panel must never stop playback.
function createPlayer(audio, tracks, update) {
  let context, analyser, fading, gain;
  const gains = new WeakMap();
  function connect() {
    if (!window.AudioContext) return;
    try {
      if (!context) {
        context = new AudioContext();
        analyser = context.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.68;
        analyser.connect(context.destination);
      }
      gain = gains.get(audio);
      if (!gain) {
        gain = context.createGain();
        context.createMediaElementSource(audio).connect(gain);
        gain.connect(analyser);
        gains.set(audio, gain);
      }
    } catch {
      gain = null;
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

  function finishFade() {
    if (!fading) return;
    clearTimeout(fading.timer);
    fading.audio.pause();
    fading.audio.removeAttribute("src");
    fading.audio.load();
    fading = null;
    if (gain) {
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.value = 1;
    }
  }

  function transition() {
    if (
      !gain ||
      fading ||
      audio.paused ||
      audio.seeking ||
      audio.loop ||
      tracks.length < 2 ||
      !(audio.duration > 15 && audio.duration - audio.currentTime < 3) ||
      !usePreferences.getState().crossfade
    )
      return;
    const previous = audio;
    const outgoing = gain;
    previous.ontimeupdate =
      previous.onended =
      previous.onpause =
      previous.onplaying =
      previous.onerror =
        null;
    audio = new Audio();
    audio.volume = previous.volume;
    bind();
    connect();
    if (!gain) previous.pause();
    else {
      const now = context.currentTime;
      const duration = Math.max(0.1, previous.duration - previous.currentTime);
      outgoing.gain.setValueAtTime(1, now);
      outgoing.gain.linearRampToValueAtTime(0, now + duration);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + duration);
    }
    fading = { audio: previous, timer: setTimeout(finishFade, 3100) };
    play((current + 1) % tracks.length, true);
  }

  function play(index, transitionActive = false) {
    if (!transitionActive) finishFade();
    connect();
    const ticket = ++request;
    current = index;
    const url = new URL(tracks[index].source, window.location.href).href;
    if (audio.src !== url || audio.error) audio.src = url;
    report("loading");

    function fail() {
      if (request !== ticket) return;
      finishFade();
      report("error");
    }
    audio.onerror = fail;
    audio
      .play()
      .then(() => {
        if (request === ticket) report("playing");
      })
      .catch((error) => {
        if (request !== ticket) return;
        if (error.name === "NotAllowedError") report("idle");
        else fail();
      });
  }

  // Use the normal end event when crossfade is disabled or unsupported.
  function bind() {
    audio.ontimeupdate = transition;
    audio.onended = () => play((current + 1) % tracks.length);
    audio.onpause = () => {
      if (!audio.ended && audio.paused && status === "playing") {
        finishFade();
        report("paused");
      }
    };
    audio.onplaying = () => {
      report("playing");
      const { recent = [], change } = usePreferences.getState();
      const id = tracks[current].id;
      change({ recent: [id, ...recent.filter((x) => x !== id)].slice(0, 5) });
    };
  }
  bind();

  return {
    get audio() {
      return audio;
    },
    setVolume(value) {
      audio.volume = value;
      if (fading) fading.audio.volume = value;
    },
    getAnalyser: () => analyser,
    play,
    toggle() {
      if (status === "playing" || status === "loading") {
        request++;
        finishFade();
        audio.pause();
        report("paused");
      } else play(current);
    },
    destroy() {
      request++;
      finishFade();
      audio.ontimeupdate = audio.onerror = audio.onended = audio.onpause = audio.onplaying = null;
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
  const volume = usePreferences((state) => state.volume);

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
      player.current?.setVolume(start + (target - start) * progress);
      if (progress < 1) frame = requestAnimationFrame(ramp);
    }
    frame = requestAnimationFrame(ramp);
    return () => cancelAnimationFrame(frame);
  }, [volume]);

  return {
    ...catalog,
    ...state,
    tracks,
    track: tracks?.[state.index],
    getAudio,
    getAnalyser,
    repeat,
    toggleRepeat() {
      player.current.audio.loop = !repeat;
      setRepeat(!repeat);
    },
    restart() {
      player.current.audio.currentTime = 0;
    },
    select: (next) => player.current?.play(next),
    skip: (step) => {
      if (tracks.length === 1) player.current.audio.currentTime = 0;
      player.current?.play((state.index + step + tracks.length) % tracks.length);
    },
    toggle: () => player.current?.toggle(),
  };
}
