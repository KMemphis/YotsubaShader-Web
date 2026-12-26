// Shader examples: gallery filter, pills with the code style, and the complete files in the chosen style (loaded on demand).
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const filters = $$('.fx-filter button');
  const show = (group) => {
    filters.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === group));
    $$('.fx-grid .fx-card').forEach((c) => (c.hidden = !!group && c.dataset.group !== group));
  };
  filters.forEach((b) => b.addEventListener('click', () => { show(b.dataset.filter); history.replaceState(null, '', b.dataset.filter ? '#' + b.dataset.filter : location.pathname); }));
  if (filters.some((b) => b.dataset.filter && '#' + b.dataset.filter === location.hash)) show(location.hash.slice(1));

  let last = 'glsl';
  const files = $$('.fx-full');
  const load = async (style) => {
    $$('[data-pick-style]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pickStyle === style));
    if (style === last) return;
    last = style;
    const { highlight } = await import('/js/highlight.js');
    for (const box of files) {
      try {
        const res = await fetch(box.dataset.file.replace('{style}', style));
        if (!res.ok || last !== style) continue;
        box.querySelector('code').innerHTML = highlight('csharp', await res.text());
      } catch {}
    }
  };
  document.addEventListener('codestyle', (e) => load(e.detail));
  const now = document.documentElement.dataset.code;
  if (files.length && now) load(now);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) $$('.fx-hero video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
})();
