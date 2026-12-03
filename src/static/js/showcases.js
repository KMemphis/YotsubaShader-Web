// Scales each live thumbnail (a 1280x800 iframe) down to the width of its box.
for (const box of document.querySelectorAll('.thumb')) {
  const fit = () => box.style.setProperty('--thumb-scale', String(box.clientWidth / 1280));
  new ResizeObserver(fit).observe(box);
  fit();
}
