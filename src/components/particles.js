// Two offset waves of points frame the greeting. Keep the middle open for type.
function field() {
  let seed = 71;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const points = [];
  for (const side of [-1, 1]) {
    for (let row = 0; row < 9; row++) {
      const layer = row / 8;
      for (let column = 0; column < 89; column++) {
        const x = (column + random() * .18) / 44 - 1;
        const wave = Math.sin(5 * x + layer * 2.6 + side * .7);
        const y = side * (.49 + .23 * layer - .24 * x * x) + wave * (.10 + .16 * x * x);
        const fade = Math.pow(1 - Math.abs(x), .53);
        points.push({ x, y, depth: layer, size: .62 + random() * .63,
          alpha: (.15 + random() * .55) * fade * (1 - .46 * layer) });
      }
    }
  }
  for (let i = 0; i < 148; i++) {
    const x = 2 * random() - 1;
    const y = 2 * random() - 1;
    if (x * x + y * y > .98 || (Math.abs(x) < .7 && Math.abs(y) < .35)) continue;
    points.push({ x, y, depth: random(), size: .75 + random() * 1.05,
      alpha: .28 + random() * .47, cross: i % 10 === 0 });
  }
  return points;
}

export function attachParticles(canvas) {
  const desktop = matchMedia("(min-width: 640px)");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const parent = canvas.parentElement;
  let dispose;
  function setup() {
    dispose?.();
    if (!desktop.matches) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const particles = field();
    let frame, width, height, left, top, heading;
    let x = 0, y = 0, targetX = 0, targetY = 0, strength = 0, target = 0;

    function draw() {
      frame = null;
      x += (targetX - x) * .15;
      y += (targetY - y) * .15;
      strength += (target - strength) * .12;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#fff";
      for (const point of particles) {
        let px = width * (.5 + .48 * point.x);
        let py = height * (.5 + .46 * point.y);
        const dx = px - x, dy = py - y;
        const distance = Math.hypot(dx, dy);
        const proximity = Math.max(0, 1 - distance / (height * .56));
        const force = strength * proximity * proximity;
        const offset = force * (46 + point.depth * 36) / Math.max(18, distance);
        px += dx * offset + strength * (x / width - .5) * point.depth * 20;
        py += dy * offset + strength * (y / height - .5) * point.depth * 16;
        // Fade before reaching the letters, even when the pointer pushes a wave inward.
        const gap = Math.max(Math.abs(px - width / 2) - heading.width / 2,
          Math.abs(py - height / 2) - heading.height / 2);
        if (gap <= 0) continue;
        const radius = point.size + force * 1.4;
        context.globalAlpha = Math.min(1, gap / 16, point.alpha * (1 + force * 2));
        if (point.cross) {
          context.fillRect(px - 3.5, py - .5, 7, 1);
          context.fillRect(px - .5, py - 3.5, 1, 7);
        } else {
          context.beginPath();
          context.arc(px, py, radius, 0, 2 * Math.PI);
          context.fill();
        }
      }
      // Settle to a completely idle canvas between pointer movements.
      if (Math.abs(target - strength) > .001 || Math.hypot(targetX - x, targetY - y) > .1) schedule();
    }
    function schedule() {
      if (frame == null) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const bounds = canvas.getBoundingClientRect();
      ({ width, height, left, top } = bounds);
      heading = parent.querySelector("h1").getBoundingClientRect();
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      cancelAnimationFrame(frame);
      draw();
    }
    function leave() {
      target = 0;
      schedule();
    }
    function move(event) {
      const u = event.clientX - left, v = event.clientY - top;
      if (u < 0 || u > width || v < 0 || v > height) return leave();
      if (strength < .01) { x = u; y = v; }
      targetX = u;
      targetY = v;
      target = 1;
      schedule();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent.querySelector("h1"));
    window.addEventListener("resize", resize);
    if (motion.matches) {
      parent.addEventListener("pointermove", move);
      parent.addEventListener("pointerleave", leave);
    }
    dispose = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", resize);
    };
  }
  setup();
  desktop.addEventListener("change", setup);
  motion.addEventListener("change", setup);
  return () => {
    dispose?.();
    desktop.removeEventListener("change", setup);
    motion.removeEventListener("change", setup);
  };
}
