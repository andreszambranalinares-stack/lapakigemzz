const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Menú ---------- */
const toggle = $('.menu-toggle');
const nav = $('.main-nav');
const setMenu = (open) => {
  toggle.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
};
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width: 981px)').addEventListener('change', () => setMenu(false));

/* ---------- Scroll: cabecera, progreso y sección activa ---------- */
const header = $('[data-header]');
const bar = $('[data-progress]');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  header.classList.toggle('scrolled', scrollY > 24);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    const link = $(`.main-nav a[href="#${en.target.id}"]`);
    link?.classList.toggle('current', en.isIntersecting);
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => spy.observe(s));

// El botón flotante se esconde donde ya hay botones de reserva
const hideOn = new Set();
const bookObserver = new IntersectionObserver((entries) => {
  entries.forEach((en) => hideOn[en.isIntersecting ? 'add' : 'delete'](en.target));
  $('[data-mobile-book]').classList.toggle('away', hideOn.size > 0);
});
$$('.hero .actions, .studio, .final, .site-footer').forEach((el) => bookObserver.observe(el));

/* ---------- Apariciones ---------- */
const reveal = new IntersectionObserver((entries) => {
  entries.filter((en) => en.isIntersecting).forEach((en, i) => {
    const el = en.target;
    el.style.transitionDelay = `${i * 70}ms`;
    el.classList.add('in');
    reveal.unobserve(el);
    setTimeout(() => { el.style.transitionDelay = ''; el.classList.add('done'); }, 900 + i * 70);
  });
}, { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach((el) => reveal.observe(el));

/* ---------- Galería y visor ---------- */
const shots = $$('.shot');
$$('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    const apply = () => shots.forEach((s) => {
      s.hidden = button.dataset.filter !== 'all' && s.dataset.cat !== button.dataset.filter;
      s.classList.add('in', 'done');
    });
    if (document.startViewTransition && !calm) document.startViewTransition(apply);
    else apply();
  });
});
shots.forEach((s, i) => { s.style.viewTransitionName = `shot-${i}`; });

const box = $('[data-lightbox]');
let current = 0;
const visibleShots = () => shots.filter((s) => !s.hidden);
const show = (index) => {
  const list = visibleShots();
  current = (index + list.length) % list.length;
  const img = $('img', list[current]);
  const view = $('[data-lb-img]');
  view.src = img.src;
  view.alt = img.alt;
  $('[data-lb-caption]').textContent = `${$('span', list[current]).textContent} · ${current + 1}/${list.length}`;
};
shots.forEach((s) => s.addEventListener('click', () => {
  show(visibleShots().indexOf(s));
  box.showModal();
}));
box.addEventListener('click', (e) => {
  const action = e.target.dataset.lb;
  if (action === 'prev') show(current - 1);
  else if (action === 'next') show(current + 1);
  else if (action === 'close' || e.target === box) box.close();
});
box.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});
let touchX = null;
box.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
box.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 45) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ---------- Arte de las familias del catálogo ---------- */
if (window.Gems) {
  const picks = {
    round: ['RD-05', 'RD-02', 'RD-07'],
    shape: ['FS-05', 'FS-04', 'FS-03'],
    gold: ['AU-03', 'AU-02', 'AU-01'],
    glow: ['GL-02', 'GL-01', 'GL-05'],
  };
  $$('[data-family]').forEach((card) => {
    $('[data-art]', card).innerHTML = picks[card.dataset.family].map((c) => {
      const g = window.Gems.byCode.get(c);
      return `<span style="--g:${g.color.startsWith('#') ? g.color : '#9fb4ff'}">${window.Gems.icon(g)}</span>`;
    }).join('');
  });
}

/* ---------- Efectos de puntero (solo ratón) ---------- */
if (fine && !calm) {
  $$('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
      card.style.setProperty('--ry', `${(x - 0.5) * 11}deg`);
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.16}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
  const visual = $('.hero-visual');
  $('.hero').addEventListener('pointermove', (e) => {
    visual.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
    visual.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
  });
}

/* ---------- Cielo de destellos ---------- */
(() => {
  const canvas = $('[data-sky]');
  const ctx = canvas.getContext('2d');
  let w, h, stars = [], trail = [], comet = null, raf;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.min(150, Math.round((w * h) / 9000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.2,
      p: Math.random() * 7, d: Math.random() * 0.8 + 0.2,
    }));
    if (calm) draw(0);
  };
  const sparkle = (x, y, r, alpha) => {
    ctx.fillStyle = `rgba(215,228,255,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  };
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    stars.forEach((s) => {
      const y = ((s.y - scrollY * s.d * 0.12) % h + h) % h;
      const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.0006 * s.d + s.p));
      sparkle(s.x, y, s.r > 1.25 ? s.r * 4 : s.r * 1.6, a);
    });
    if (!comet && Math.random() < 0.003) comet = { x: Math.random() * w, y: Math.random() * h * 0.4, life: 1 };
    if (comet) {
      const g = ctx.createLinearGradient(comet.x, comet.y, comet.x - 120, comet.y - 50);
      g.addColorStop(0, `rgba(255,255,255,${comet.life})`);
      g.addColorStop(1, 'rgba(120,150,255,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(comet.x, comet.y);
      ctx.lineTo(comet.x - 120, comet.y - 50);
      ctx.stroke();
      comet.x += 9;
      comet.y += 3.7;
      comet.life -= 0.018;
      if (comet.life <= 0) comet = null;
    }
    trail = trail.filter((p) => (p.life -= 0.03) > 0);
    trail.forEach((p) => sparkle(p.x, (p.y += 0.6), 7 * p.life, p.life));
  }
  const loop = (t) => { draw(t); raf = requestAnimationFrame(loop); };
  const play = () => {
    cancelAnimationFrame(raf);
    if (!calm && !document.hidden) raf = requestAnimationFrame(loop);
  };
  addEventListener('resize', () => { if (innerWidth !== w || Math.abs(innerHeight - h) > 120) resize(); });
  if (fine && !calm) {
    addEventListener('pointermove', (e) => {
      if (trail.length < 24 && Math.random() < 0.35) trail.push({ x: e.clientX, y: e.clientY, life: 1 });
    }, { passive: true });
  }
  document.addEventListener('visibilitychange', play);
  resize();
  play();
})();

$('[data-year]').textContent = new Date().getFullYear();
