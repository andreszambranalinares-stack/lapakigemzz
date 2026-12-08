/* Catálogo de piezas (mismos códigos que el PDF) y dibujo SVG de cada gema. */
(() => {
  const round = [
    ['RD-01', 'Crystal', '#dfe6f5'], ['RD-02', 'Aurore Boreale', 'ab'], ['RD-03', 'Aquamarine', '#7fd6dd'],
    ['RD-04', 'Light Sapphire', '#86b6f0'], ['RD-05', 'Sapphire', '#1f55c9'], ['RD-06', 'Light Rose', '#f3aecb'],
    ['RD-07', 'Fuchsia', '#e0309c'], ['RD-08', 'Siam', '#b3163a'], ['RD-09', 'Light Topaz', '#e6bd6e'],
    ['RD-10', 'Golden Shadow', '#c2a57b'], ['RD-11', 'Peridot', '#9ccc4a'], ['RD-12', 'Emerald', '#14875f'],
    ['RD-13', 'Amethyst', '#8a4fc2'], ['RD-14', 'Black Diamond', '#6d7584'], ['RD-15', 'Jet', '#20222c'],
  ].map(([code, name, color]) => ({ code, name, color, shape: 'round' }));

  const shape = [
    ['FS-01', 'Baguette', 'baguette', '#dfe6f5'], ['FS-02', 'Rectángulo', 'rect', '#7fd6dd'], ['FS-03', 'Gota', 'drop', '#86b6f0'],
    ['FS-04', 'Corazón', 'heart', '#f3aecb'], ['FS-05', 'Estrella', 'star', 'ab'], ['FS-06', 'Marquise', 'marquise', '#8a4fc2'],
    ['FS-07', 'Triángulo', 'triangle', '#9ccc4a'], ['FS-08', 'Cuadrado', 'square', '#c2a57b'], ['FS-09', 'Óvalo', 'oval', '#1f55c9'],
    ['FS-10', 'Media luna', 'moon', '#b9c2d3'],
  ].map(([code, name, s, color]) => ({ code, name, shape: s, color }));

  const gold = [
    ['AU-01', 'Estrella', 'star'], ['AU-02', 'Corazón', 'heart'], ['AU-03', 'Rayo', 'bolt'], ['AU-04', 'Luna', 'moon'],
    ['AU-05', 'Mariposa', 'butterfly'], ['AU-06', 'Cruz', 'cross'], ['AU-07', 'Triángulo', 'triangle'],
    ['AU-08', 'Cuadrado', 'square'], ['AU-09', 'Hexágono', 'hexagon'], ['AU-10', 'Dollar', 'dollar'],
  ].map(([code, name, s]) => ({ code, name, shape: s, color: '#e3b341', gold: true }));

  const glow = [
    ['GL-01', 'Glow Lime', '#aaff4d'], ['GL-02', 'Glow Aqua', '#4dffe0'], ['GL-03', 'Glow Blue', '#4db8ff'],
    ['GL-04', 'Glow Lilac', '#c58bff'], ['GL-05', 'Glow Pink', '#ff6fc4'], ['GL-06', 'Glow Amber', '#ffc24d'],
    ['FX-01', 'Aurora', 'ab'], ['FX-02', 'Chrome', 'chrome'],
  ].map(([code, name, color]) => ({ code, name, color, shape: 'round', glow: code.startsWith('GL') }));

  const all = [...round, ...shape, ...gold, ...glow];

  const poly = (list) => list.map(([x, y]) => [x * 10, y * 10]);
  const curve = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2));
  const OUTLINES = {
    round: curve(16, (t) => [Math.cos(t), Math.sin(t)]),
    oval: curve(16, (t) => [Math.cos(t) * 0.72, Math.sin(t) * 1.05]),
    baguette: [[-0.35, -1.05], [0.35, -1.05], [0.48, -0.9], [0.48, 0.9], [0.35, 1.05], [-0.35, 1.05], [-0.48, 0.9], [-0.48, -0.9]],
    rect: [[-0.55, -0.95], [0.55, -0.95], [0.75, -0.75], [0.75, 0.75], [0.55, 0.95], [-0.55, 0.95], [-0.75, 0.75], [-0.75, -0.75]],
    square: [[-0.65, -0.88], [0.65, -0.88], [0.88, -0.65], [0.88, 0.65], [0.65, 0.88], [-0.65, 0.88], [-0.88, 0.65], [-0.88, -0.65]],
    drop: [[0, -1.2], [0.28, -0.7], [0.56, -0.25], [0.72, 0.2], [0.66, 0.65], [0.38, 0.95], [0, 1.05], [-0.38, 0.95], [-0.66, 0.65], [-0.72, 0.2], [-0.56, -0.25], [-0.28, -0.7]],
    heart: curve(24, (t) => [
      Math.pow(Math.sin(t), 3) * 1.05,
      -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15,
    ]),
    star: Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.5 : 1.18;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
    marquise: [[0, -1.25], [0.34, -0.8], [0.55, -0.35], [0.62, 0], [0.55, 0.35], [0.34, 0.8], [0, 1.25], [-0.34, 0.8], [-0.55, 0.35], [-0.62, 0], [-0.55, -0.35], [-0.34, -0.8]],
    triangle: [[0, -1.1], [1.05, 0.75], [-1.05, 0.75]],
    hexagon: curve(6, (t) => [Math.cos(t), Math.sin(t)]),
    moon: [[0.45, -0.95], [-0.15, -1], [-0.75, -0.65], [-1.02, 0], [-0.75, 0.65], [-0.15, 1], [0.45, 0.95], [-0.05, 0.62], [-0.3, 0], [-0.05, -0.62]],
    bolt: [[0.2, -1.25], [-0.65, 0.15], [-0.08, 0.15], [-0.3, 1.25], [0.68, -0.25], [0.1, -0.25], [0.55, -1.25]],
    cross: [[-0.28, -1.15], [0.28, -1.15], [0.28, -0.5], [0.85, -0.5], [0.85, 0.06], [0.28, 0.06], [0.28, 1.15], [-0.28, 1.15], [-0.28, 0.06], [-0.85, 0.06], [-0.85, -0.5], [-0.28, -0.5]],
    butterfly: [[0, -0.35], [0.5, -0.95], [1.1, -0.8], [1.1, -0.25], [0.6, 0], [1, 0.35], [0.85, 0.85], [0.35, 0.9], [0, 0.35], [-0.35, 0.9], [-0.85, 0.85], [-1, 0.35], [-0.6, 0], [-1.1, -0.25], [-1.1, -0.8], [-0.5, -0.95]],
    dollar: curve(16, (t) => [Math.cos(t), Math.sin(t)]),
  };
  Object.keys(OUTLINES).forEach((k) => { OUTLINES[k] = poly(OUTLINES[k]); });

  const mix = (hex, to, k) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const ch = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
    return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  };
  const AB = ['#ffd1f1', '#b9f4ff', '#d9c8ff', '#fff3b0', '#c4ffd9', '#9fc4ff'];
  const CHROME = ['#f7f9ff', '#8d97ad', '#dfe4f0', '#525b73', '#ffffff', '#aab3c8'];
  const SHADE = [0.55, 0.12, -0.28, 0.3, -0.45, 0.05, 0.7, -0.15];

  const facet = (color, i) => {
    if (color === 'ab') return AB[i % AB.length];
    if (color === 'chrome') return CHROME[i % CHROME.length];
    const k = SHADE[i % SHADE.length];
    return k >= 0 ? mix(color, '#ffffff', k) : mix(color, '#05061a', -k);
  };
  const pts = (list) => list.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ');

  /* Devuelve el contenido SVG de una gema centrada en 0,0 con radio ~10. */
  const draw = (gem, color = gem.color) => {
    const out = OUTLINES[gem.shape];
    const inner = out.map(([x, y]) => [x * 0.52, y * 0.52]);
    let s = '';
    out.forEach((p, i) => {
      const j = (i + 1) % out.length;
      s += `<polygon points="${pts([p, out[j], inner[j], inner[i]])}" fill="${facet(color, i)}"/>`;
    });
    const table = color === 'ab' ? '#f1ecff' : color === 'chrome' ? '#eef1fa' : mix(color, '#ffffff', 0.35);
    s += `<polygon points="${pts(inner)}" fill="${table}"/>`;
    if (gem.shape === 'dollar') s += `<text y="4.6" text-anchor="middle" font-size="13" font-weight="900" font-family="Arial" fill="#6d4a05">$</text>`;
    s += `<polygon points="${pts(out)}" fill="none" stroke="${gem.gold ? '#8a6410' : 'rgba(255,255,255,.75)'}" stroke-width=".7" stroke-linejoin="round"/>`;
    s += '<path d="M-3.4-5.4q.5 2 2.5 2.500-2 .5-2.500 2.5-.5-2-2.500-2.500 2-.5 2.5-2.5z" fill="#fff"/>';
    return s;
  };

  const icon = (gem, color) => `<svg viewBox="-13 -13 26 26" aria-hidden="true">${draw(gem, color)}</svg>`;

  window.Gems = { round, shape, gold, glow, all, draw, icon, byCode: new Map(all.map((g) => [g.code, g])) };
})();
