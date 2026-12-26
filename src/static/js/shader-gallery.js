// Shader examples of the home page: filter, "show all", and the short video of each effect.
(() => {
  const grid = document.getElementById('shader-grid');
  if (!grid) return;
  const items = [...grid.children];
  const filters = [...document.querySelectorAll('.shader-filter button')];
  const more = document.querySelector('.shader-more');
  let group = '', all = false;

  const draw = () => {
    const limit = matchMedia('(max-width: 760px)').matches ? 8 : matchMedia('(max-width: 1000px)').matches ? 12 : 18;
    const match = items.filter((li) => !group || li.dataset.group === group);
    items.forEach((li) => (li.hidden = true));
    match.forEach((li, n) => (li.hidden = !all && n >= limit));
    more.hidden = all || match.length <= limit;
  };
  filters.forEach((b) => b.addEventListener('click', () => {
    group = b.dataset.filter; all = false;
    filters.forEach((x) => x.setAttribute('aria-pressed', x === b));
    draw();
  }));
  more.addEventListener('click', () => {
    const next = items.find((li) => li.hidden && (!group || li.dataset.group === group));
    all = true; draw();
    next?.querySelector('a').focus({ preventScroll: true });
  });
  addEventListener('resize', () => { if (!all) draw(); });
  draw();

  // Videos: the three of the header play while they are on screen; the rest, on hover or keyboard focus.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const play = (a) => {
    let v = a.querySelector('video');
    if (!v) {
      v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, src: a.dataset.video });
      v.setAttribute('aria-hidden', 'true');
      v.addEventListener('playing', () => v.classList.add('on'));
      a.querySelector('img').after(v);
    }
    v.play().catch(() => {});
  };
  const stop = (a) => { const v = a.querySelector('video'); if (v) { v.pause(); v.classList.remove('on'); } };
  const seen = new IntersectionObserver((list) => list.forEach((x) => (x.isIntersecting ? play(x.target) : stop(x.target))), { threshold: .3 });
  document.querySelectorAll('.shader-gallery a[data-play]').forEach((a) => seen.observe(a));
  grid.querySelectorAll('a').forEach((a) => {
    a.addEventListener('pointerenter', () => play(a)); a.addEventListener('pointerleave', () => stop(a));
    a.addEventListener('focus', () => play(a)); a.addEventListener('blur', () => stop(a));
  });
})();
