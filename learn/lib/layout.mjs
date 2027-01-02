// HTML templates: shell (top bar, footer), home, section viewer, 404.

import { bindSpeech } from './stage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc } from './highlight.mjs';
import { speakable } from './tts.mjs';
import { onlyStyle, STYLE_ORDER } from './adv-styles.mjs';
import { MEDIA, effectTitle } from './shader-pages.mjs';
import { SITE, LANGS, SECTIONS, ENGINES, ROUTES, SOURCE_LANGUAGES, UI } from '../site.config.mjs';

/** a section shows up in a language when its pages are written in it (the examples are made from the shaders) */
const written = (id, lang) => SECTIONS.find((s) => s.id === id).examples || fs.existsSync(new URL(`../content/${lang}/${id}`, import.meta.url));

/** Cloudflare Web Analytics (cookieless). Not emitted by the local dev server (`--serve`). */
const ANALYTICS = process.argv.includes('--serve')
  ? ''
  : `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "df2764a440624c31860de3f6241f8183"}'></script>`;

const ICONS = {
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  puzzle: '<path d="M10 4a2 2 0 1 1 4 0v1h4a1 1 0 0 1 1 1v4h-1a2 2 0 1 0 0 4h1v4a1 1 0 0 1-1 1h-4v-1a2 2 0 1 0-4 0v1H6a1 1 0 0 1-1-1v-4h1a2 2 0 1 0 0-4H5V6a1 1 0 0 1 1-1h4z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="2.6"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>',
  heart: '<path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1z"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
};
export const icon = (n, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const url = (...p) => '/' + p.filter(Boolean).join('/') + (p.length ? '/' : '');

const subbarOf = (body) => (body.match(/<!--SUBBAR:([\s\S]*?)-->/) || [])[1] || '';

function shell({ lang, title, description, path, alt, body, bodyClass = '', section = null, noindex = false, usesStyles = false, only = null, route = null, routeAlt = null, stage = false }) {
  const t = UI[lang];
  const fullTitle = path === '' ? `${t.homeTitle}` : `${title} · ${t.siteName} ${t.siteTag}`;
  const canon = SITE.url + (path === '' ? url(lang) : url(lang, path));
  const alternates = Object.keys(LANGS)
    .filter((l) => alt?.[l] !== undefined)
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE.url}${alt[l]}">`)
    .join('');
  // The five tutorials (`step`) share one link in the top menu, Get Started: it opens the learning path of the home page.
  const pathLink = `<a href="${url(lang)}#path"${section === 'get-started' ? ' aria-current="true"' : ''}>${t.sections['get-started'].short}</a>`;
  const sectionLinks = pathLink + SECTIONS.filter((s) => !s.hidden && !s.step && written(s.id, lang)).map(
    (s) => `<a href="${url(lang, s.id)}"${section === s.id ? ' aria-current="page"' : ''}>${t.sections[s.id].short}</a>`,
  ).join('');
  const otherLangs = Object.keys(LANGS)
    .map((l) => `<a href="${alt?.[l] ?? url(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${LANGS[l].label}</a>`)
    .join('');
  return `<!doctype html>
<html lang="${LANGS[lang].html}" data-lang="${lang}" data-code="${only?.[0] ?? 'glsl'}"${only ? ` data-only="${only.join(' ')}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || t.metaDescription)}">
<meta name="color-scheme" content="light dark">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canon}">${alternates}`}
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description || t.metaDescription)}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE.url}/img/logo.png">
<link rel="icon" href="/img/favicon.png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<script>try{var th=localStorage.getItem('ys-theme');if(th)document.documentElement.dataset.theme=th;var cs=localStorage.getItem('ys-style');var on=document.documentElement.dataset.only;if(cs&&(!on||on.split(' ').includes(cs)))document.documentElement.dataset.code=cs}catch(e){}</script>
<link rel="stylesheet" href="/css/learn.css">
${bodyClass === 'home' ? '<link rel="stylesheet" href="/css/banner.css">' : ''}
${section === 'examples' ? '<link rel="stylesheet" href="/css/examples.css">' : ''}
${stage ? '<link rel="stylesheet" href="/css/stage.css">' : ''}
${ANALYTICS}
</head>
<body class="${bodyClass}" data-uses-styles="${usesStyles}"${route ? ` data-route="${route}"` : ''}>
<a class="skip" href="#main">${t.skip}</a>
<header class="topbar">
  <div class="topbar-in">
    <button class="icon-btn only-narrow" id="menu-btn" type="button" aria-label="${t.menu}" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
    <a class="brand" href="${url(lang)}"><img src="/img/logo.png" alt="" width="28" height="28"><span>${t.siteName}</span><em>${t.siteTag}</em></a>
    <nav class="sections" aria-label="${t.siteName}">${sectionLinks}</nav>
    <div class="topbar-end">
      <a class="mcp-link" href="${url(lang, 'reference', 'mcp')}" title="${esc(t.mcpTitle)}" aria-label="${esc(t.mcpTitle)}">${icon('plug')}<span>${t.mcp}</span></a>
      <button class="search-btn" id="search-btn" type="button" aria-label="${t.search}">${icon('search')}<span>${t.search}</span><kbd>⌘K</kbd></button>
      <div class="menu-wrap">
        <button class="icon-btn" id="settings-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="${t.language} / ${t.theme}">${icon('globe')}</button>
        <div class="popover" id="settings" hidden>
          <div class="pop-label">${t.language}</div><div class="pop-list">${otherLangs}</div>
          <div class="pop-label">${t.theme}</div>
          <div class="seg" id="theme-seg" role="group" aria-label="${t.theme}">${['auto', 'light', 'dark'].map((k) => `<button type="button" data-theme="${k}">${t.themes[k]}</button>`).join('')}</div>
        </div>
      </div>
    </div>
  </div>
</header>
${subbarOf(body)}
${body}
<footer class="footer"><div class="wrap"><span>${t.footer}</span><span><a href="${SITE.mainSite}">${t.mainSite}</a> · ${t.trademarks}</span></div></footer>
<div class="scrim" id="scrim" hidden></div>
<dialog id="search-dialog" aria-label="${t.search}"><form method="dialog"><div class="sd-box">${icon('search')}<input id="search-input" type="search" placeholder="${t.searchPlaceholder}" autocomplete="off" spellcheck="false" aria-label="${t.search}"><button class="sd-close" value="close" aria-label="${t.close}">Esc</button></div></form><ul id="search-results" role="listbox"></ul></dialog>
<script>window.LEARN=${JSON.stringify({ lang, routes: routeAlt, ui: { copy: t.copy, copied: t.copied, noResults: t.noResults, progress: t.progress, routeNotice: t.routeNotice('{name}'), listen: t.listen, pause: t.listenPause, resume: t.listenResume, loading: t.listenLoading, error: t.listenError } })}</script>
<script src="/js/learn.js" defer></script>
${bodyClass === 'home' ? '<script src="/js/banner.js" defer></script>' : ''}
${section === 'examples' ? '<script src="/js/examples.js" defer></script>' : ''}
${stage && ['advanced', 'expert', 'production', 'blender'].includes(section) ? '<script src="/js/stage-3d.js" defer></script>' : ''}
${stage ? '<script src="/js/stage.js" defer></script>' : ''}

</body></html>`;
}

const LOGOS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'static', 'img', 'engines');

const quickButton = (lang, page) => `<a class="slide-link slide-quick" href="${url(lang, ...page)}">${icon('spark', 'quick-ico')}<span>${UI[lang].quickSetup}</span><i>${icon('right')}</i></a>`;
const engineLogo = (id) => {
  const ext = ['svg', 'png'].find((x) => fs.existsSync(path.join(LOGOS, `${id}.${x}`)));
  return ext ? `<img class="engine-logo" src="/img/engines/${id}.${ext}" alt="" width="32" height="32">` : '';
};

/* ----------------------------------------------------------------- banners */
// One banner per source language, stacked one under the other. On the left, squares choose what is shown: the
// language name alone, or an example shader written in that language; on the right, a card; along the bottom, the sections as buttons. Each
// button opens the chapter of that section written for the language (or the section index when it has none of its
// own, as C# does for the original chapters).
function banners(lang) {
  const t = UI[lang];
  const slides = SOURCE_LANGUAGES.map((s) => {
    const copy = t.banners[s.id];
    const links = s.buttons
      ? s.buttons.map((b) => `<a class="slide-link" href="${url(lang, ...b.page)}"><img class="engine-logo${b.wide ? ' wide' : ''}" src="/img/apis/${b.logo}" alt="" width="${b.wide ? 76 : 32}" height="32"><span>${esc(b.name)}</span><i>${icon('right')}</i></a>`).join('')
      : ENGINES.filter((e) => ROUTES.some((x) => x.id === e.id)).map((e) => {
      const r = ROUTES.find((x) => x.id === e.id);
      const href = r ? url(lang, 'get-started', r.prefix.replace(/\/$/, '') || undefined) : url(lang, 'engines', e.id);
      return `<a class="slide-link" href="${href}"${r ? ` data-pick-route="${r.id}"` : ''}>${engineLogo(e.id)}<span>${esc(e.name)}</span><i>${icon('right')}</i></a>`;
    }).join('');
    const dots = [t.paneLogo, t.paneExample]
      .map((label, n) => `<li><button type="button" data-pane="${n}" aria-label="${esc(label)}" title="${esc(label)}" aria-current="${n === 0}"></button></li>`)
      .join('');
    return `<article class="slide" id="${s.id}" style="--c1:${s.c1};--c2:${s.c2};--c3:${s.c3}" aria-label="${esc(s.name)}">
      <ol class="slide-dots" aria-label="${t.examplesLabel(s.name)}">${dots}</ol>
      <div class="slide-art">
        <div class="art-pane art-logo is-active" aria-hidden="true"><span class="art-word${s.name.length > 4 ? ' long' : ''}">${esc(s.name)}</span></div>
        <pre class="art-pane art-code" aria-hidden="true">${esc(s.example)}</pre>
      </div>
      <div class="slide-card">
        <p class="kicker">${t.bannerKicker} · ${esc(s.name)}</p>
        <h2>${esc(copy.title)}</h2>
        <p class="slide-text">${esc(copy.text)}</p>
        ${s.quick ? quickButton(lang, s.quick) : ''}
      </div>
      <nav class="slide-links" aria-label="${esc(s.name)}">${links}</nav>
    </article>`;
  }).join('');
  return `<section class="banner" id="banner" aria-label="${t.bannerLabel}">${slides}</section>`;
}

/* ------------------------------------------------------------------- home */
// Looping videos of the home page. learn.js plays each one only while it is on screen (`data-loop`).
const loop = (src, poster) => `<video data-loop data-src="${src}" data-poster="${poster}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`;
// The examples shown on the home page: the two sides of the title, then the wall.
const HERO_FX = [
  ['phoenix-fan', 'galaxy-fox', 'magma-nautilus', 'soulfire-scepter', 'cosmic-sphere', 'abyssal-octopus', 'sun-engine', 'tidecaller-staff'],
  ['neon-citadel', 'solar-fenrir', 'foxfire-spirit', 'fire-fan', 'peacock-fan', 'thunder-empress', 'neon-car', 'worldtree-guardian'],
];
const WALL_FX = ['nebula-tiger', 'dawn-valkyrie', 'totem-spirit', 'blood-moon-staff', 'mycelium-dream', 'inferno-hotrod',
  'aurora-fox', 'geode-ancient', 'legendary-weapon', 'storm-titan', 'crimson-lotus', 'corrosive-beast'];
const fxCard = (lang, slug, named) => `<a class="fx-loop" href="${url(lang, 'examples', slug)}"${named ? '' : ' tabindex="-1" aria-hidden="true"'}>${loop(`${MEDIA}/${slug}.mp4`, `${MEDIA}/${slug}.webp`)}${named ? `<span>${esc(effectTitle(slug, lang))}</span>` : ''}</a>`;
export function homePage({ lang, sections, alt }) {
  const t = UI[lang];
  const steps = SECTIONS.filter((s) => s.step && written(s.id, lang));
  const path = steps.map((s, n) => {
    const info = sections[s.id], copy = t.sections[s.id], p = t.path[s.id];
    // A tutorial with one version per engine starts from the button of an engine; the others, from one button.
    const engines = s.routes ? `<div class="step-engines"><p id="pick-${s.id}">${t.pathPick}</p><ul aria-labelledby="pick-${s.id}">${ROUTES.map((r) => `<li><a class="engine-btn" href="${url(lang, s.id, r.prefix.replace(/\/$/, '') || undefined)}" data-pick-route="${r.id}">${engineLogo(r.id)}<span>${esc(ENGINES.find((e) => e.id === r.id)?.name ?? r.id)}</span><i>${icon('right')}</i></a></li>`).join('')}</ul></div>` : '';
    return `<li class="step step-${s.id}" data-step="${url(lang, s.id)}" data-total="${info.count}" data-routes="${ROUTES.map((r) => r.id).join(' ')}">
      <span class="step-n" aria-hidden="true">${n + 1}</span>
      <div class="step-card"><div class="step-body">
        <h3><a href="${url(lang, s.id)}">${copy.title}</a></h3>
        <dl><dt>${t.pathCan}</dt><dd>${p.can}</dd></dl>
        <div class="step-foot">${s.routes ? '' : `<a class="step-go" href="${url(lang, s.id)}" data-go="${t.pathGo}">${t.pathStart}</a>`}<span class="meta">${t.chapters(info.count)} · ${t.minutes(info.minutes)}</span><span class="step-read" data-text="${esc(t.pathDone('{a}', '{b}'))}" hidden></span></div>
      </div>
      <a class="step-pic" href="${url(lang, s.id)}" tabindex="-1" aria-hidden="true">${loop(`/assets/home/${s.step}.mp4`, `/assets/home/${s.step}.jpg`)}</a>${engines}</div>
    </li>`;
  }).join('');
  const cards = SECTIONS.filter((s) => !s.hidden && !s.step && !s.examples && written(s.id, lang)).map((s, n) => {
    const info = sections[s.id];
    const copy = t.sections[s.id];
    const engines =
      s.id === 'engines'
        ? `<ul class="engine-row" aria-label="${t.enginesRowLabel}">${ENGINES.map(
            (e) => { const r = ROUTES.find((x) => x.id === e.id); return `<li><a href="${r ? url(lang, 'get-started', r.prefix.replace(/\/$/, '') || undefined) : url(lang, 'engines', e.id)}" title="${e.name}">${e.name}</a></li>`; },
          ).join('')}</ul>`
        : '';
    return `<article class="tile tile-${s.id}">
      <a class="tile-link" href="${url(lang, s.id)}" aria-label="${copy.title}"></a>
      <div class="tile-ico">${icon(s.icon, 'big')}</div>
      <h2>${copy.title}</h2>
      <p>${copy.blurb}</p>
      ${engines}
      <div class="tile-foot"><span class="meta">${t.chapters(info.count)} · ${t.minutes(info.minutes)}</span><span class="open">${t.open}${icon('chevron')}</span></div>
    </article>`;
  }).join('');
  return shell({
    lang, title: t.homeTitle, path: '', alt, bodyClass: 'home',
    body: `<main id="main"><section class="hero">${HERO_FX.map((side) => `<div class="hero-side">${side.map((slug) => fxCard(lang, slug)).join('')}</div>`).join('')}<div class="hero-text"><h1>${t.homeTitle}</h1><p>${t.homeLead}</p>
      <div class="hero-go">${quickButton(lang, ['quick-setup'])}<a class="hero-path" href="#path">${t.homePath}${icon('chevron')}</a></div>
      <button class="hero-search" id="hero-search" type="button">${icon('search')}<span>${t.searchPlaceholder}</span><kbd>⌘K</kbd></button>
      <button class="hero-pause" id="loops-toggle" type="button" data-pause="${t.loopsPause}" data-play="${t.loopsPlay}" hidden>${t.loopsPause}</button></div></section>
      <section class="path wrap" id="path"><header class="home-head path-head"><div><h2>${t.pathTitle}</h2><p>${t.pathLead}</p></div><div class="donate"><p id="donate-why">${t.donateWhy}</p><a class="slide-link" href="${SITE.sponsorUrl}" target="_blank" rel="noopener" aria-describedby="donate-why">${icon('heart', 'quick-ico')}<span>${t.donate}</span><i>${icon('right')}</i></a></div></header><ol class="steps">${path}</ol></section>
      <section class="wall"><header class="home-head wrap"><h2>${t.sections.examples.title}</h2><p>${t.sections.examples.blurb}</p></header><div class="wall-grid">${WALL_FX.map((slug) => fxCard(lang, slug, true)).join('')}</div><p class="wall-go"><a class="step-go" href="${url(lang, 'examples')}">${t.wallAll}</a></p></section>
      <section id="project"><header class="home-head wrap"><h2>${t.homeProject}</h2><p>${t.homeProjectLead}</p></header>${banners(lang)}</section>
      <section class="wrap"><header class="home-head"><h2>${t.homeLookup}</h2></header><div class="tiles">${cards}</div></section></main>`,
  });
}

/* ---------------------------------------------------------------- chapter */
export function chapterPage({ lang, section, pages, page, index, alt, speech, routes = null, stage = null, stageStyles = null, styled = false, extra = null, stageError = null }) {
  const t = UI[lang];
  const sec = t.sections[section];
  const prev = pages[index - 1], next = pages[index + 1];
  const sidebar = pages
    .map((p, i) => `${p.part && p.part !== pages[i - 1]?.part ? `<li class="part">${esc(p.part)}</li>` : ''}<li><a href="${p.href || p.url}" data-page="${p.id}"${p === page ? ' aria-current="page"' : ''}><span class="num">${p.num}</span><span class="lbl">${esc(p.title)}</span>${p.status === 'planned' ? `<span class="badge">${t.planned}</span>` : ''}<span class="done" aria-hidden="true">${icon('check')}</span></a></li>`)
    .join('');
  const toc = page.headings.length
    ? `<nav class="toc" aria-label="${t.onThisPage}"><div class="toc-title">${t.onThisPage}</div><ul>${page.headings.map((h) => `<li class="l${h.level}"><a href="#${h.id}">${h.html ?? esc(h.text)}</a></li>`).join('')}</ul></nav>`
    : '';
  const STYLE_OPTIONS = { glsl: 'GLSL', hlsl: 'HLSL', msl: 'MSL (Metal)', wgsl: 'WGSL', spirv: 'SPIR-V' };
  // Like Apple's documentation: a bar under the header with a "Language" dropdown on the right; here it picks the code style.
  const routePicker = routes
    ? `<div class="route-pick" id="route-pick" role="group" aria-label="${t.route}"><span>${t.route}:</span>${routes.map((r) => `<a href="${r.url}" data-route="${r.id}" title="${esc(r.hint)}"${r.current ? ' aria-current="true"' : ''}>${esc(r.name)}</a>`).join('')}</div>`
    : '';
  const styleSelect = page.usesStyles
    ? `<label class="style-select"><span>${t.codeStyle}:</span><select id="style-select" aria-label="${t.codeStyle}">${Object.entries(STYLE_OPTIONS).filter(([k]) => !page.only || page.only.includes(k)).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>`
    : '';
  const styleBar = page.usesStyles || routes
    ? `<div class="subbar" id="style-picker"><div class="subbar-in"><span class="subbar-title">${sec.title}</span><div class="subbar-end">${routePicker}${styleSelect}</div></div></div>`
    : '';
  const sectionUrl = pages.find((p) => p.slug === 'index')?.url || url(lang, section);
  const pager = `<nav class="pager" aria-label="${t.chaptersLabel}">${
    prev ? `<a class="prev" href="${prev.url}"><small>${icon('left')}${t.prev}</small><span>${esc(prev.title)}</span></a>` : '<span></span>'
  }${next ? `<a class="next" href="${next.url}"><small>${t.next}${icon('right')}</small><span>${esc(next.title)}</span></a>` : '<span></span>'}</nav>`;
  const edit = SITE.editUrl ? `<a class="edit" href="${SITE.editUrl}/${lang}/${page.file}" rel="noopener" target="_blank">${t.edit}</a>` : '';
  const v = page.video;
  const videoCard = v
    ? `<figure class="video-card"><video controls preload="metadata" playsinline${v.poster ? ` poster="${v.poster}"` : ''} aria-label="${esc(v.title || page.title)}"><source src="${v.src}" type="video/mp4">${v.vtt ? `<track kind="subtitles" src="${v.vtt}" srclang="${lang}" label="${t.videoSubtitles}" default>` : ''}</video><figcaption><button class="vc-tag" type="button" aria-pressed="false">${icon('play', 'i-play')}${icon('pause', 'i-pause')}${t.video}</button><span>${esc(v.title || page.title)}</span>${v.minutes ? `<span class="vc-min">${t.videoMin(v.minutes)}</span>` : ''}</figcaption></figure>`
    : '';
  const rawArticle = `<header><div class="title-row"><h1>${esc(page.title)}</h1><!--LISTEN--></div><p class="meta">${t.minRead(page.minutes)}${page.status === 'planned' ? ` · <span class="badge">${t.planned}</span>` : ''}</p>${page.summary ? `<p class="lead">${esc(page.summary)}</p>` : ''}</header>
      ${videoCard}
      ${page.status === 'planned' ? `<aside class="callout planned" role="note"><div class="callout-title">${t.planned}</div><p>${t.planNote}</p></aside>` : ''}
      ${page.html}`;
  // every spoken word gets its own <span> so the player can light it up; speech.audioFor() says if matching audio exists
  const spoken = speech ? speakable(rawArticle) : { html: rawArticle, blocks: [] };
  let audioSrc = speech && !styled ? speech.audioFor(spoken.blocks) : null;
  // the first spoken block after each `> [!SCENE] id` cue, as a reader of that style hears it
  const cueBlocks = (style) => {
    const html = speakable(styled ? onlyStyle(rawArticle, style) : rawArticle).html;
    return Object.fromEntries([...html.matchAll(/class="scene-cue" data-scene="([^"]+)"/g)].map((m) => [m[1], +(/data-b="(\d+)"/.exec(html.slice(m.index))?.[1] ?? 0)]));
  };
  // Pages in five code styles: every style has its own spoken text, audio and animation. `other` = { hlsl: { audio, stage } }
  const other = {};
  if (styled && speech) {
    const [base, ...rest] = page.only ?? STYLE_ORDER;
    spoken.blocks = speakable(onlyStyle(rawArticle, base)).blocks;
    audioSrc = speech.audioFor(spoken.blocks);
    for (const st of rest) {
      const { blocks } = speakable(onlyStyle(rawArticle, st)), audio = speech.audioFor(blocks, st, spoken.blocks);
      other[st] = { audio };
      if (stageStyles?.[st]?.length) { const r = bindSpeech(stageStyles[st], blocks, cueBlocks(st)); r.errors.forEach((e) => stageError?.(`${st}: ${e}`)); other[st].scenes = r.scenes; }
    }
  }
  if (stage?.length) { const r = bindSpeech(stage, spoken.blocks, cueBlocks(page.only?.[0] ?? 'glsl')); r.errors.forEach((e) => stageError?.(e)); stage = r.scenes; }
  // Only what is different from the page as written gets a file of its own.
  const styleFiles = {};
  for (const [st, o] of Object.entries(other)) {
    const file = `stage/${lang}/${page.path}.${st}.json`, text = o.scenes && JSON.stringify({ lang, seek: t.stageSeek, scenes: o.scenes });
    const own = text && text !== JSON.stringify({ lang, seek: t.stageSeek, scenes: stage });
    if (own) extra(file, text);
    styleFiles[st] = { audio: o.audio, ...(own && { stage: '/' + file }) };
  }
  const listenBtn = audioSrc
    ? `<button class="listen" id="listen" type="button" data-src="${audioSrc}"${styled ? ` data-styles="${esc(JSON.stringify(styleFiles))}"` : ''} aria-pressed="false" title="${t.listenTitle}">${icon('play', 'i-play')}${icon('pause', 'i-pause')}<span>${t.listen}</span></button>`
    : '';
  const article = spoken.html.replace('<!--LISTEN-->', listenBtn);
  // the stage: motion graphics on the right half while the page is read aloud (desktop only, see stage.js)
  const hasStage = !!(audioSrc && stage?.length);
  const stageHtml = hasStage
    ? `<aside class="stage" id="stage" aria-label="${t.stageLabel}" hidden><div class="stage-screen" id="stage-screen"></div><button class="stage-close" id="stage-close" type="button" aria-label="${t.stageClose}" title="${t.stageClose}">${icon('close')}</button><div class="stage-bar" id="stage-bar" aria-hidden="true"><span id="stage-progress"></span></div></aside>
  <button class="stage-dots" id="stage-dots" type="button" aria-label="${t.stageMenu}" title="${t.stageMenu}" aria-controls="sidebar" aria-expanded="false" hidden>${icon('dots')}</button>
  <script type="application/json" id="stage-data">${JSON.stringify({ lang, seek: t.stageSeek, scenes: stage }).replace(/</g, '\\u003c')}</script>`
    : '';
  const body = `<!--SUBBAR:${styleBar}-->
<div class="doc${hasStage ? ' has-stage' : ''}">
  <aside class="sidebar" id="sidebar" aria-label="${t.chaptersLabel}">
    <div class="side-head"><a class="crumb-sec" href="${sectionUrl}">${sec.title}</a><button class="icon-btn only-narrow" id="side-close" type="button" aria-label="${t.close}">✕</button></div>
    <div class="progress" aria-hidden="true"><span id="progress-bar"></span></div>
    <ol class="chapters">${sidebar}</ol>
  </aside>
  <main id="main" class="article-wrap">
    <nav class="crumbs" aria-label="breadcrumb"><a href="${url(lang)}">${t.siteTag}</a>${icon('chevron')}<a href="${sectionUrl}">${sec.short}</a>${icon('chevron')}<span>${esc(page.title)}</span></nav>
    <article class="article">${article}
      ${edit}
    </article>
    ${pager}
  </main>
  ${toc}
  ${stageHtml}
</div>`;
  return shell({ lang, title: page.title, description: page.summary, path: page.path, alt, body, bodyClass: 'doc-page', section, usesStyles: page.usesStyles, only: page.only, route: page.route, routeAlt: routes ? Object.fromEntries(routes.map((r) => [r.id, { url: r.url, name: r.name }])) : null, stage: hasStage });
}

export function notFoundPage(lang) {
  const t = UI[lang];
  return shell({ lang, title: t.notFound, path: '404', noindex: true, body: `<main id="main" class="wrap nf"><h1>${t.notFound}</h1><p>${t.notFoundText}</p><a class="btn" href="${url(lang)}">${t.backHome}</a></main>` });
}

export function rootRedirect() {
  const langs = Object.keys(LANGS);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Yotsuba Shader Learn</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="${SITE.url}/${SITE.defaultLang}/">${langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE.url}/${l}/">`).join('')}<link rel="alternate" hreflang="x-default" href="${SITE.url}/${SITE.defaultLang}/"><meta http-equiv="refresh" content="1;url=/${SITE.defaultLang}/"><script>try{var s=localStorage.getItem('ys-lang');var l=s||((navigator.language||'en').slice(0,2));location.replace('/'+(${JSON.stringify(langs)}.indexOf(l)>=0?l:'${SITE.defaultLang}')+'/')}catch(e){location.replace('/${SITE.defaultLang}/')}</script></head><body><p>${langs.map((l) => `<a href="/${l}/">${LANGS[l].label}</a>`).join(' · ')}</p></body></html>`;
}
