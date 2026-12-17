// Optional local audio. Create the context only after a user gesture.
let context;
function tone(hz, duration, gain, delay = 0) {
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume();
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.frequency.value = hz;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(gain, start + Math.min(.1, duration / 5));
  volume.gain.exponentialRampToValueAtTime(.0001, start + duration);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
  return oscillator;
}

export function sound() {
  if (window.AudioContext) tone(800, .065, .025);
}

export const tracks = [
  { name: "After hours", notes: [220, 329.63, 440, 523.25, 659.25, 493.88, 440, 329.63] },
  { name: "Daybreak", notes: [261.63, 392, 493.88, 587.33, 659.25, 783.99, 659.25, 392] },
  { name: "Cloud cover", notes: [196, 293.66, 369.99, 440, 493.88, 587.33, 440, 293.66] },
];

export function play(track) {
  let position = 0;
  const notes = tracks[track].notes;
  const nodes = new Set();
  function beat() {
    const node = tone(notes[position++ % notes.length], 2.7, .044);
    nodes.add(node);
    node.onended = () => nodes.delete(node);
  }
  beat();
  const timer = setInterval(beat, 650);
  return () => {
    clearInterval(timer);
    for (const node of nodes) node.stop();
  };
}
