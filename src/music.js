import { readPlayback, writePlayback } from "./playback";
import { useLayoutEffect, useEffect, useRef, useState, useCallback } from "react";
import { usePortfolio } from "./hooks/usePortfolio";
import usePreferences from "#store/preferences";

// One player for the page lifetime. Closing the panel must never stop playback.
function createPlayer(audio, tracks, update, saved) {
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
  let current = Math.max(0, tracks.findIndex(track => track.id === saved?.id));
  let staged = tracks[current].id === saved?.id ? saved : null;
  let resume = staged?.playing === true;
  let status = staged ? "paused" : "idle";
  let lastWrite = 0;
  function timeline() {
    return staged || {
      position: audio.currentTime,
      duration: Number.isFinite(audio.duration) ? audio.duration : 0,
    };
  }

  function save() {
    if (status === "error" || status === "idle") return;
    const { position, duration } = timeline();
    writePlayback(tracks[current].id, position, duration, resume || status === "playing");
    lastWrite = performance.now();
  }

  function seek(value) {
    if (staged) {
      staged = { ...staged, position: value };
      audio.dispatchEvent(new Event("timeupdate"));
    } else audio.currentTime = value;
    save();
  }
  window.addEventListener("pagehide", save);
  function background() {
    if (document.hidden) save();
  }
  document.addEventListener("visibilitychange", background);
  let request = 0;

  function report(value) {
    status = value;
    if (value === "playing" || value === "paused") save();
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
    previous.onseeked = previous.onloadedmetadata = previous.ontimeupdate =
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
    resume = false;
    const position = index === current ? staged?.position : 0;
    staged = null;
    current = index;
    const url = new URL(tracks[index].source, window.location.href).href;
    if (audio.src !== url || audio.error) {
      audio.src = url;
      if (position > 0) {
        // Set the initial playback position before play() and verify after metadata on WebKit.
        audio.currentTime = position;
        audio.onloadedmetadata = () => {
          audio.onloadedmetadata = null;
          if (position < audio.duration && Math.abs(audio.currentTime - position) > .5) audio.currentTime = position;
        };
      } else audio.onloadedmetadata = null;
    }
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
    audio.onseeked = save;
    audio.ontimeupdate = () => {
      if (performance.now() - lastWrite > 1000) save();
      transition();
    };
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
    timeline,
    seek,
    unlock() { if (resume) play(current); },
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
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", background);
      audio.onloadedmetadata = audio.onseeked = audio.ontimeupdate = audio.onerror = audio.onended = audio.onpause = audio.onplaying = null;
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
  const [saved] = useState(readPlayback);
  const [state, update] = useState(null);
  const unlocked = useRef(false);
  const savedIndex = tracks?.findIndex(track => track.id === saved?.id) ?? -1;
  const index = state?.index ?? Math.max(0, savedIndex);
  const status = state?.status ?? (savedIndex >= 0 ? "paused" : "idle");
  const player = useRef(null);
  const [repeat, setRepeat] = useState(false);
  const getAudio = useCallback(() => player.current?.audio, []);
  const getAnalyser = useCallback(() => player.current?.getAnalyser(), []);
  const volume = usePreferences((state) => state.volume);

  const timeline = useCallback(() => player.current?.timeline(), []);
  const seek = useCallback(value => player.current?.seek(value), []);

  useLayoutEffect(() => {
    if (!tracks?.length) return;
    const audio = new Audio();
    audio.volume = usePreferences.getState().volume / 100;
    const controller = createPlayer(audio, tracks, update, saved);
    player.current = controller;
    if (unlocked.current) queueMicrotask(() => { if (player.current === controller) controller.unlock(); });
    return () => {
      controller.destroy();
      player.current = null;
    };
  }, [tracks, saved]);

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
    index, status, tracks,
    track: tracks?.[index],
    timeline, seek,
    resumeOnUnlock: !state && savedIndex >= 0 && saved?.playing,
    unlock() {
      unlocked.current = true;
      player.current?.unlock();
    },
    getAudio,
    getAnalyser,
    repeat,
    toggleRepeat() {
      player.current.audio.loop = !repeat;
      setRepeat(!repeat);
    },
    restart() {
      seek(0);
    },
    select: (next) => player.current?.play(next),
    skip: (step) => {
      if (tracks.length === 1) player.current.audio.currentTime = 0;
      player.current?.play((index + step + tracks.length) % tracks.length);
    },
    toggle: () => player.current?.toggle(),
  };
}
