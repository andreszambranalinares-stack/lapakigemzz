/* Diamante talla brillante en 3D sobre canvas, sin librerías. */
(() => {
  const canvas = document.querySelector('[data-diamond]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ring = (n, r, y, off = 0) => Array.from({ length: n }, (_, i) => {
    const a = ((i + off) / n) * Math.PI * 2;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const table = ring(8, 0.55, 0.5);
  const star = ring(8, 0.8, 0.34, 0.5);
  const girdle = ring(16, 1, 0.1);
  const low = ring(16, 1, 0.03);
  const mid = ring(8, 0.52, -0.46, 0.5);
  const culet = [0, -0.92, 0];

  const faces = [table];
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, h = (i + 7) % 8, g = i * 2;
    faces.push([table[i], star[i], table[j]]);
    faces.push([table[i], star[h], girdle[g], star[i]]);
    faces.push([star[i], girdle[g], girdle[g + 1]]);
    faces.push([star[i], girdle[g + 1], girdle[(g + 2) % 16]]);
    faces.push([low[g], low[g + 1], mid[i]]);
    faces.push([low[g + 1], low[(g + 2) % 16], mid[i]]);
    faces.push([mid[h], low[g], mid[i], culet]);
  }
  for (let i = 0; i < 16; i++) {
    const j = (i + 1) % 16;
    faces.push([girdle[i], girdle[j], low[j], low[i]]);
  }

  let size = 0, yaw = 0.4, pitch = 0.42, spin = 0.006, dragging = false, last = null, visible = true, raf = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render(0);
  };

  const rotate = ([x, y, z]) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };

  function render(time) {
    ctx.clearRect(0, 0, size, size);
    const projected = faces.map((face, index) => {
      const v = face.map(rotate);
      const c = v.reduce((a, p) => [a[0] + p[0] / v.length, a[1] + p[1] / v.length, a[2] + p[2] / v.length], [0, 0, 0]);
      const a = v[1].map((n, k) => n - v[0][k]), b = v[2].map((n, k) => n - v[0][k]);
      let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const len = Math.hypot(...n) || 1;
      n = n.map((x) => x / len);
      // La normal siempre hacia fuera (la gema es convexa)
      if (n[0] * c[0] + n[1] * (c[1] + 0.1) + n[2] * c[2] < 0) n = n.map((x) => -x);
      const pts = v.map(([x, y, z]) => {
        const f = 3.6 / (3.6 - z);
        return [size / 2 + x * f * size * 0.38, size * 0.46 - y * f * size * 0.38];
      });
      return { pts, n, z: c[2], index };
    }).sort((p, q) => p.z - q.z);

    const t = time * 0.001;
    for (const { pts, n, index } of projected) {
      const front = n[2] > 0;
      const d = Math.max(0, n[0] * -0.5 + n[1] * 0.65 + n[2] * 0.55);
      const spark = Math.pow(Math.max(0, Math.sin(n[0] * 5 + n[1] * 4 + yaw * 3 + index)), 8);
      const hue = 232 + 42 * Math.sin(index * 1.7 + yaw * 2 + t * 0.4);
      const light = Math.min(98, 24 + d * 62 + spark * 45);
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = `hsla(${hue}, 100%, ${light}%, ${front ? 0.8 : 0.35})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(215, 228, 255, ${front ? 0.55 : 0.14})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (front && spark > 0.9) flare(pts[0][0], pts[0][1], size * 0.05 * spark);
    }
  }

  function flare(x, y, r) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  }

  function loop(time) {
    if (!dragging) {
      yaw += spin;
      spin += (0.006 - spin) * 0.02;
      pitch += (0.42 - pitch) * 0.02;
    }
    render(time);
    raf = requestAnimationFrame(loop);
  }
  const play = () => {
    cancelAnimationFrame(raf);
    if (visible && !still && !document.hidden) raf = requestAnimationFrame(loop);
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    last = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    last = [e.clientX, e.clientY];
    yaw += dx * 0.01;
    pitch = Math.max(-0.9, Math.min(1.3, pitch + dy * 0.008));
    spin = Math.max(-0.08, Math.min(0.08, dx * 0.004));
    if (still) render(0);
  });
  const release = () => { dragging = false; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); }).observe(canvas);
  document.addEventListener('visibilitychange', play);
})();
