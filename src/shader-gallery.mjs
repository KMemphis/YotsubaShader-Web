// "Shader examples" section of the home page: every effect in learn/shaders/effects, each linked to its tutorial.
// The Spanish titles come from the effect files too (see src/i18n/index.mjs), so a new effect needs no translation here.
import { slugs, readEffect } from '../learn/lib/shader-code.mjs';
import { GROUPS } from '../learn/lib/shader-pages.mjs';
import { icon } from './components.mjs';
import { esc } from '../learn/lib/highlight.mjs';

/** The ones that open the section, and the first ones of the grid: varied colors, models and techniques. */
const STARS = ['geode-ancient', 'dawn-valkyrie', 'abyssal-kraken'];
const FIRST = ['cosmic-sphere', 'galaxy-fox', 'phoenix-fan', 'storm-wolf', 'mycelium-dream', 'kintsugi-tiger', 'neon-citadel', 'jade-empress', 'sunpiercer-bow', 'liquid-chrome', 'glacier-warlord', 'peacock-fan'];

export const effects = slugs().map((slug) => { const e = readEffect(slug); return { slug, title: e.title, model: e.model, group: GROUPS.find((g) => g.models.includes(e.model)).id }; });

/** The rest alternate the models, so the same one does not appear twice in a row. */
function ordered() {
  const rest = effects.filter((e) => !FIRST.includes(e.slug) && !STARS.includes(e.slug));
  const queues = Object.values(Object.groupBy(rest, (e) => e.model)).sort((a, b) => b.length - a.length);
  const mixed = [];
  for (let n = 0; queues.some((q) => q[n]); n++) mixed.push(...queues.map((q) => q[n]).filter(Boolean));
  const pick = (list) => list.map((s) => effects.find((e) => e.slug === s));
  return [...pick(FIRST), ...mixed, ...pick(STARS)];
}

const video = (slug) => `data-video="/shaders/${slug}.mp4"`;
const link = (slug) => `__LEARNPAGE__/examples/${slug}/`;

export function shaderGallery() {
  const star = (slug) => {
    const e = effects.find((x) => x.slug === slug);
    return `<a href="${link(slug)}" ${video(slug)} data-play aria-label="${esc(e.title.en)}"><img src="/img/shaders/${slug}.webp" alt="" width="360" height="480"></a>`;
  };
  return `
<section class="shader-gallery" id="shader-examples" aria-labelledby="shader-gallery-title">
  <div class="container">
    <div class="shader-gallery-card">
      <div class="shader-gallery-top">
        <div class="shader-gallery-copy">
          <h2 class="h-lg" id="shader-gallery-title">Make your models look like this. <span class="shader-gallery-grad">${effects.length} shaders, explained line by line.</span></h2>
          <p>Choose an effect. Its tutorial builds the shader with you, step by step, from the plain model to the finished result.</p>
          <a class="btn btn-primary" href="${link(STARS[1])}">Start with Dawn Valkyrie ${icon('arrow-right')}</a>
        </div>
        <div class="shader-gallery-art">${STARS.map(star).join('')}</div>
      </div>
      <div class="shader-filter" role="group" aria-label="Filter the shaders">
        <button type="button" data-filter="" aria-pressed="true">All</button>
        ${GROUPS.map((g) => `<button type="button" data-filter="${g.id}" aria-pressed="false">${g.en}</button>`).join('')}
      </div>
      <ul class="shader-grid" id="shader-grid">
        ${ordered().map((e) => `<li data-group="${e.group}"><a href="${link(e.slug)}" ${video(e.slug)}><img src="/img/shaders/${e.slug}.webp" alt="" width="360" height="480" loading="lazy"><span>${esc(e.title.en)}</span></a></li>`).join('\n        ')}
      </ul>
      <button class="shader-more" type="button" aria-controls="shader-grid" hidden>Show all the shaders</button>
    </div>
  </div>
</section>`;
}

/** English -> translated text of the names, for src/i18n. */
export const galleryTexts = (lang) => Object.fromEntries([...effects.map((e) => [esc(e.title.en), esc(e.title[lang])]), ...GROUPS.map((g) => [g.en, g[lang]])]);
