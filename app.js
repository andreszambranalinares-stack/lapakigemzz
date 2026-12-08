/* Cabecera: fondo sólido al bajar */
const top_ = document.querySelector('[data-top]');
new IntersectionObserver(([e]) => top_.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-80% 0px 0px 0px' })
  .observe(document.querySelector('.hero'));

/* Piezas del catálogo */
document.querySelectorAll('[data-stones]').forEach((list) => {
  list.innerHTML = window.Gems[list.dataset.stones]
    .map((g) => `<li>${window.Gems.icon(g)}<span>${g.name}</span></li>`)
    .join('');
});

/* Visor de fotos */
const photos = [...document.querySelectorAll('.wall img')];
const viewer = document.querySelector('[data-viewer]');
const view = viewer.querySelector('[data-view]');
let current = 0;
const show = (i) => {
  current = (i + photos.length) % photos.length;
  view.src = photos[current].dataset.full;
  view.alt = photos[current].alt;
};
photos.forEach((img, i) => img.parentElement.addEventListener('click', () => { show(i); viewer.showModal(); }));
viewer.addEventListener('click', (e) => {
  const go = e.target.dataset.go;
  if (go === '0' || e.target === viewer) viewer.close();
  else if (go) show(current + Number(go));
});
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});
let startX = 0;
view.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
view.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 45) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });
