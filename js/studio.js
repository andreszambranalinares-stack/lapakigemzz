/* Simulador: coloca gemas sobre una sonrisa y envía el pedido por Instagram. */
(() => {
  const root = document.querySelector('[data-studio]');
  if (!root || !window.Gems) return;
  const { Gems } = window;
  const $ = (s) => root.querySelector(s);
  const svg = $('[data-mouth]');
  const NS = 'http://www.w3.org/2000/svg';
  const MAX = 40;

  /* ---------- La boca ---------- */
  // [x, ancho, alto, nombre]. Fila superior colgando de la encía, inferior apoyada abajo.
  const upper = [[132, 52, 70, 'premolar derecho'], [188, 60, 92, 'colmillo derecho'], [252, 66, 88, 'incisivo lateral derecho'], [322, 76, 108, 'incisivo central derecho'],
    [402, 76, 108, 'incisivo central izquierdo'], [482, 66, 88, 'incisivo lateral izquierdo'], [552, 60, 92, 'colmillo izquierdo'], [616, 52, 70, 'premolar izquierdo']];
  const lower = [[176, 56], [236, 54], [294, 50], [348, 50], [402, 50], [456, 50], [510, 54], [568, 56]];
  const bend = (cx) => Math.pow((cx - 400) / 270, 2);

  const upperPath = upper.map(([x, w, h]) => {
    const top = 176 - bend(x + w / 2) * 6, end = 176 + h - bend(x + w / 2) * 20;
    return `M${x} ${top - 20}H${x + w}L${x + w - 3} ${end - 18}Q${x + w - 4} ${end} ${x + w - 22} ${end}H${x + 22}Q${x + 4} ${end} ${x + 3} ${end - 18}Z`;
  });
  const lowerPath = lower.map(([x, w]) => {
    const k = bend(x + w / 2), top = 308 - k * 34, base = 384 - k * 30;
    return `M${x} ${base}L${x + 3} ${top + 14}Q${x + 4} ${top} ${x + 18} ${top}H${x + w - 18}Q${x + w - 4} ${top} ${x + w - 3} ${top + 14}L${x + w} ${base}Z`;
  });

  const lips = 'M62 238C130 190 238 78 330 84C366 86 384 108 400 108C416 108 434 86 470 84C562 78 670 190 738 238C668 330 566 442 400 442C234 442 132 330 62 238Z';
  const opening = 'M96 236C170 190 260 152 400 156C540 152 630 190 704 236C630 322 540 392 400 392C260 392 170 322 96 236Z';

  svg.innerHTML = `
    <defs>
      <linearGradient id="lip" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e0617f"/><stop offset=".45" stop-color="#a92c55"/><stop offset=".75" stop-color="#d4506f"/><stop offset="1" stop-color="#8e1f45"/></linearGradient>
      <linearGradient id="tooth" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#d9d3cc"/><stop offset=".3" stop-color="#fffdf8"/><stop offset=".7" stop-color="#f6f1ea"/><stop offset="1" stop-color="#cfc8c2"/></linearGradient>
      <linearGradient id="gum" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8f2d48"/><stop offset="1" stop-color="#d1697d"/></linearGradient>
      <clipPath id="open"><path d="${opening}"/></clipPath>
    </defs>
    <path d="${lips}" fill="url(#lip)"/>
    <path d="M150 210C230 150 290 112 332 112C360 112 380 130 400 130" fill="none" stroke="#ff9db2" stroke-width="9" stroke-linecap="round" opacity=".35"/>
    <path d="M300 418Q400 436 500 418" fill="none" stroke="#ffc1cf" stroke-width="14" stroke-linecap="round" opacity=".45"/>
    <path d="${opening}" fill="#2a0713"/>
    <g clip-path="url(#open)">
      <ellipse cx="400" cy="388" rx="190" ry="70" fill="#a83451"/>
      <g data-lower>${lowerPath.map((d) => `<path class="tooth" d="${d}"/>`).join('')}</g>
      <path d="M96 372C250 400 550 400 704 372V480H96Z" fill="url(#gum)"/>
      <g data-upper>${upperPath.map((d, i) => `<path class="tooth" tabindex="0" role="button" aria-label="Colocar gema en ${upper[i][3]}" data-i="${i}" d="${d}"/>`).join('')}</g>
      <path d="M96 100H704V196C640 168 625 190 616 170C600 150 565 158 552 172C540 155 500 160 482 176C465 150 420 150 402 168C400 150 400 150 398 168C380 150 335 150 318 176C300 160 260 155 248 172C235 158 200 150 184 170C175 190 160 168 96 196Z" fill="url(#gum)"/>
    </g>
    <path d="${opening}" fill="none" stroke="#6d1331" stroke-width="5"/>
    <g data-layer></g>`;

  // En móvil se recorta el margen para que los dientes se vean más grandes
  const narrow = matchMedia('(max-width: 640px)');
  const frame = () => svg.setAttribute('viewBox', narrow.matches ? '50 70 700 390' : '0 0 800 480');
  narrow.addEventListener('change', frame);
  frame();

  const layer = svg.querySelector('[data-layer]');
  const teeth = [...svg.querySelectorAll('.tooth')];

  /* ---------- Estado ---------- */
  const state = { tab: 'round', piece: Gems.round[0], color: 'ab', size: 1, gems: [], history: [] };
  const TABS = [['round', 'Cristales'], ['shape', 'Formas'], ['gold', 'Oro 18k'], ['glow', 'Glow & FX']];
  const COLORS = ['#dfe6f5', 'ab', '#86b6f0', '#1f55c9', '#f3aecb', '#e0309c', '#b3163a', '#14875f', '#8a4fc2', '#20222c'];
  const status = $('[data-status]');

  const snapshot = () => {
    state.history.push(JSON.stringify(state.gems));
    if (state.history.length > 60) state.history.shift();
  };
  const colorOf = (g) => {
    const piece = Gems.byCode.get(g.c);
    return g.k && piece.code.startsWith('FS') ? g.k : piece.color;
  };
  const colorName = (hex) => (hex === 'ab' ? 'Aurore Boreale' : Gems.round.find((r) => r.color === hex)?.name || '');

  /* ---------- Pintado ---------- */
  function paint(popIndex = -1) {
    layer.innerHTML = state.gems.map((g, i) => {
      const piece = Gems.byCode.get(g.c);
      const glow = piece.glow ? ` class="placed glows" style="--g:${piece.color}"` : ' class="placed"';
      return `<g transform="translate(${g.x} ${g.y})" data-g="${i}"${glow}><g transform="scale(${(g.s * 1.45).toFixed(2)})"><g class="${i === popIndex ? 'pop' : ''}">${Gems.draw(piece, colorOf(g))}</g></g></g>`;
    }).join('');

    const counts = new Map();
    state.gems.forEach((g) => {
      const piece = Gems.byCode.get(g.c);
      const extra = piece.code.startsWith('FS') ? colorName(colorOf(g)) : '';
      const label = `${piece.code} · ${piece.name}${piece.gold ? ' (oro 18k)' : ''}${extra ? ' en ' + extra : ''}`;
      const entry = counts.get(label) || { n: 0, piece, color: colorOf(g) };
      entry.n++;
      counts.set(label, entry);
    });
    $('[data-count]').textContent = state.gems.length;
    $('[data-list]').innerHTML = counts.size
      ? [...counts].map(([label, e]) => `<li>${Gems.icon(e.piece, e.color)}<span>${label}</span><b>×${e.n}</b></li>`).join('')
      : '<li class="empty">Aún no has puesto ninguna gema.</li>';
    try { localStorage.setItem('lapaki-set', encode()); } catch { /* almacenamiento bloqueado */ }
  }

  function renderPanel() {
    $('[data-tabs]').innerHTML = TABS.map(([id, label]) => `<button type="button" data-tab="${id}" aria-pressed="${id === state.tab}">${label}</button>`).join('');
    $('[data-swatches]').innerHTML = Gems[state.tab].map((p) => {
      const color = state.tab === 'shape' ? state.color : p.color;
      return `<button type="button" data-code="${p.code}" aria-pressed="${p.code === state.piece.code}" title="${p.code} ${p.name}">${Gems.icon(p, color)}<span>${p.name}</span></button>`;
    }).join('');
    $('[data-colors]').hidden = state.tab !== 'shape';
    $('[data-color-list]').innerHTML = COLORS.map((c) => `<button type="button" data-color="${c}" aria-pressed="${c === state.color}" aria-label="${colorName(c)}" style="--c:${c === 'ab' ? 'conic-gradient(#ffd1f1,#b9f4ff,#fff3b0,#d9c8ff,#ffd1f1)' : c}"></button>`).join('');
  }

  /* ---------- Colocar, mover, quitar ---------- */
  const toLocal = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: Math.round(p.x), y: Math.round(p.y) };
  };
  const say = (text) => { status.textContent = text; };

  function add(x, y) {
    if (state.gems.length >= MAX) return say(`Máximo ${MAX} piezas por set.`);
    snapshot();
    state.gems.push({ c: state.piece.code, x, y, s: state.size, k: state.piece.code.startsWith('FS') ? state.color : undefined });
    paint(state.gems.length - 1);
    navigator.vibrate?.(8);
    say(`${state.piece.name} colocada.`);
  }
  function remove(i) {
    snapshot();
    state.gems.splice(i, 1);
    paint();
  }

  let drag = null;
  svg.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('[data-g]');
    if (!target) return;
    e.preventDefault();
    drag = { i: Number(target.dataset.g), moved: false, start: toLocal(e), before: JSON.stringify(state.gems) };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = toLocal(e);
    if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 6) return;
    drag.moved = true;
    const g = state.gems[drag.i];
    g.x = Math.max(110, Math.min(690, p.x));
    g.y = Math.max(160, Math.min(390, p.y));
    layer.children[drag.i].setAttribute('transform', `translate(${g.x} ${g.y})`);
  });
  let swallowClick = false;
  svg.addEventListener('pointerup', () => {
    if (!drag) return;
    swallowClick = true;
    setTimeout(() => { swallowClick = false; }, 0);
    if (drag.moved) { state.history.push(drag.before); paint(); } else remove(drag.i);
    drag = null;
  });
  svg.addEventListener('pointercancel', () => { drag = null; paint(); });
  svg.addEventListener('click', (e) => {
    if (swallowClick || !e.target.classList.contains('tooth')) return;
    const { x, y } = toLocal(e);
    add(x, y);
  });
  svg.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.dataset.i) return;
    e.preventDefault();
    const box = e.target.getBBox();
    add(Math.round(box.x + box.width / 2), Math.round(box.y + box.height * 0.65));
  });

  /* ---------- Sets de inspiración ---------- */
  const at = (c, x, y, s = 1, k) => ({ c, x, y, s, k });
  const PRESETS = {
    Solo: [at('RD-02', 515, 232, 1.2)],
    Duo: [at('RD-01', 515, 232, 1.1), at('RD-01', 285, 232, 1.1)],
    Constellation: [at('FS-05', 505, 218, 1.1, 'ab'), at('RD-01', 535, 244, 0.7), at('RD-01', 492, 245, 0.7), at('RD-02', 582, 228, 0.8), at('RD-01', 455, 255, 0.7)],
    'Heart mix': [at('FS-04', 362, 238, 1.5, '#e0309c'), at('FS-04', 440, 238, 1.5, '#f3aecb'), at('RD-06', 515, 236, 0.8), at('RD-06', 285, 236, 0.8)],
    'Gold + crystal': [at('AU-01', 440, 232, 1.4), at('RD-01', 420, 262, 0.7), at('RD-01', 462, 204, 0.7), at('AU-04', 218, 232, 1.2)],
    Freestyle: [at('AU-03', 360, 232, 1.3), at('FS-03', 440, 238, 1.2, '#1f55c9'), at('GL-01', 515, 226, 0.9), at('GL-05', 285, 230, 0.9), at('FS-06', 582, 232, 1, '#8a4fc2'), at('RD-03', 218, 236, 0.8)],
  };
  $('[data-presets]').innerHTML = Object.keys(PRESETS).map((n) => `<button type="button" data-preset="${n}">${n}</button>`).join('');

  /* ---------- Compartir ---------- */
  const encode = () => state.gems.map((g) => [g.c, g.x, g.y, Math.round(g.s * 100), g.k ? COLORS.indexOf(g.k) : ''].join('_')).join('~');
  const decode = (text) => text.split('~').slice(0, MAX).map((part) => {
    const [c, x, y, s, k] = part.split('_');
    if (!Gems.byCode.has(c) || !(+x >= 0 && +x <= 800) || !(+y >= 0 && +y <= 480)) return null;
    return { c, x: +x, y: +y, s: Math.min(1.6, Math.max(0.7, s / 100 || 1)), k: k ? COLORS[k] : undefined };
  }).filter(Boolean);
  const shareURL = () => `${location.origin}${location.pathname}?set=${encodeURIComponent(encode())}#estudio`;

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
  };
  const orderText = () => {
    const lines = [...$('[data-list]').querySelectorAll('li:not(.empty)')].map((li) => `• ${li.querySelector('span').textContent} ${li.querySelector('b').textContent}`);
    return `¡Hola! He diseñado este set en la web:\n${lines.join('\n')}\n\nMíralo aquí: ${shareURL()}\n¿Me dices precio y disponibilidad?`;
  };

  function saveImage() {
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', NS);
    clone.setAttribute('width', 1600);
    clone.setAttribute('viewBox', '0 0 800 480');
    clone.setAttribute('height', 960);
    const style = document.createElementNS(NS, 'style');
    style.textContent = '.tooth{fill:url(#tooth);stroke:#b9aea6;stroke-width:1.5}';
    clone.prepend(style);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#090e2e';
      ctx.fillRect(0, 0, 1600, 1120);
      ctx.drawImage(img, 0, 20, 1600, 960);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '700 54px Unbounded, Arial';
      ctx.fillText('LA.PAKI GEMZZ', 800, 1020);
      ctx.font = '500 30px Manrope, Arial';
      ctx.fillStyle = '#aab8ff';
      ctx.fillText('Mi set · @lapakigemzz · Jerez', 800, 1072);
      const a = document.createElement('a');
      a.download = 'mi-set-lapaki.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
      say('Imagen guardada.');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }

  /* ---------- Controles ---------- */
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.tab) {
      state.tab = d.tab;
      state.piece = Gems[d.tab][0];
      renderPanel();
    } else if (d.code) {
      state.piece = Gems.byCode.get(d.code);
      renderPanel();
      $(`[data-code="${d.code}"]`).focus({ preventScroll: true });
    } else if (d.color) {
      state.color = d.color;
      renderPanel();
    } else if (d.preset) {
      snapshot();
      state.gems = PRESETS[d.preset].map((g) => ({ ...g }));
      paint();
      say(`Set "${d.preset}" cargado.`);
    } else if (d.act === 'undo') {
      if (state.history.length) { state.gems = JSON.parse(state.history.pop()); paint(); }
    } else if (d.act === 'clear') {
      if (state.gems.length) { snapshot(); state.gems = []; paint(); }
    } else if (d.act === 'lights') {
      const off = $('[data-stage]').classList.toggle('dark');
      b.setAttribute('aria-pressed', off);
      b.textContent = off ? '☀ Encender luz' : '☾ Apagar luz';
      if (off && !state.gems.some((g) => Gems.byCode.get(g.c).glow)) say('Pon una pieza Glow para verla brillar a oscuras.');
    } else if (d.act === 'image') {
      saveImage();
    } else if (d.act === 'link') {
      if (!state.gems.length) return say('Coloca al menos una gema primero.');
      say((await copy(shareURL())) ? 'Enlace copiado.' : shareURL());
    } else if (d.act === 'send') {
      if (!state.gems.length) return say('Coloca al menos una gema primero.');
      const text = orderText();
      const copied = copy(text);
      window.open('https://ig.me/m/lapakigemzz', '_blank', 'noopener');
      say((await copied) ? 'Pedido copiado. Pégalo en el chat de Instagram.' : text);
    }
  });
  $('[data-size]').addEventListener('input', (e) => { state.size = Number(e.target.value); });

  const shared = new URLSearchParams(location.search).get('set');
  let saved = shared;
  if (!saved) try { saved = localStorage.getItem('lapaki-set'); } catch { /* sin almacenamiento */ }
  state.gems = saved ? decode(saved) : PRESETS.Duo.map((g) => ({ ...g }));
  renderPanel();
  paint();
  teeth.forEach((t) => t.setAttribute('fill', 'url(#tooth)'));
})();
