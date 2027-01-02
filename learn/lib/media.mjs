// Where the big files are published. GitHub Pages gives 1 GB per site and learn has more than 2 GB, so its videos and part of
// its narration are served from two other sites. `--serve` uses the local files.
import fs from 'node:fs';

const RESOURCES = 'https://kmemphis.github.io/YotsubaShader.Resources'; // repo KMemphis/YotsubaShader.Resources, filled by tools/publish-media.mjs
const BLENDER = 'https://kmemphis.github.io/YotsubaShader.Blender'; // repo KMemphis/YotsubaShader.Blender: everything big of the tutorial `blender`
const BLENDER2 = 'https://kmemphis.github.io/YotsubaShader.Blender.2'; // repo KMemphis/YotsubaShader.Blender.2: the same, from level 3 on, and two code styles of the narration of `production`
const SITE = 'https://yotsubashader.com/learn-audio'; // copied by the build of the main site (../build.mjs)

// The tutorial `blender` needs two sites. A file belongs to the first chapter that shows it, and the chapters from LEVEL3 on
// use the second site, so nothing has to be listed by hand.
const LEVEL3 = 34;
const late = (() => {
  const at = (p) => new URL('../' + p, import.meta.url), first = new Map(), pages = new Set();
  const note = (url, order) => first.set(url, Math.min(order, first.get(url) ?? Infinity));
  for (const lang of ['es', 'en']) {
    const dir = at(`content/${lang}/blender/`);
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.md')) : []) {
      const page = f.slice(0, -3), text = fs.readFileSync(new URL(f, dir), 'utf8'), order = +(/^order:\s*(\d+)/m.exec(text)?.[1] ?? 0);
      if (order >= LEVEL3) pages.add(page);
      const stage = at(`stage/blender/${page}.mjs`);
      for (const [url] of (text + (fs.existsSync(stage) ? fs.readFileSync(stage, 'utf8') : '')).matchAll(/\/?assets\/blender\/[\w./-]+\.(?:mp4|blend|glb)/g)) note(url.startsWith('/') ? url : '/' + url, order);
    }
  }
  return { file: (url) => (first.get(url) ?? 0) >= LEVEL3, page: (page) => pages.has(page) };
})();

const RULES = [
  [/^\/assets\/blender\/.+\.(mp4|blend|glb)$/, (p) => (late.file(p) ? BLENDER2 : BLENDER) + p],
  [/^\/audio\/\w+\/blender[/.].*mp3$/, (p) => (late.page(/\/blender\/([^./]+)/.exec(p)?.[1]) ? BLENDER2 : BLENDER) + p],
  [/^\/assets\/(advanced|expert|production)\/.+\.mp4$/, (p) => RESOURCES + p],
  [/^\/audio\/\w+\/production\/[^/]+\.(wgsl|spirv)\.mp3$/, (p) => BLENDER2 + p], // learn has no room for these
  [/^\/audio\/\w+\/production\/.+\.(hlsl|msl|wgsl|spirv)\.mp3$/, () => null], // learn has room for these
  [/^\/audio\/\w+\/production\/[^/]+\/.+\.mp3$/, (p) => RESOURCES + p], // the pages of each engine
  [/^\/audio\/\w+\/(advanced|expert|production|reference|api|custom-engine|engines)\/.+\.mp3$/, (p) => SITE + p.slice('/audio'.length)],
];

/** The public address of a file that learn does not serve itself, or null. */
export const remote = (p) => RULES.find(([re]) => re.test(p))?.[1](p) ?? null;
/** The files that the main site serves for learn. */
export const isSite = (p) => remote(p)?.startsWith(SITE + '/') ?? false;
/** The files of the Resources repo: they are not in this repo, so a clean checkout knows them by this list. */
export const isResource = (p) => remote(p)?.startsWith(RESOURCES + '/') ?? false;
export const isBlender = (p) => remote(p)?.startsWith(BLENDER + '/') ?? false;
export const isBlender2 = (p) => remote(p)?.startsWith(BLENDER2 + '/') ?? false;
export const published = new Set(['./media.json', './media-blender.json', './media-blender2.json'].map((f) => new URL(f, import.meta.url)).filter((f) => fs.existsSync(f)).flatMap((f) => Object.keys(JSON.parse(fs.readFileSync(f, 'utf8')))));
/** Every address of a video (or of a Blender file) inside HTML or JSON, changed to the public one. */
export const withRemote = (text) => text.replace(/(?<=["'(])\/assets\/[^"'()\s]+\.(?:mp4|blend|glb)/g, (p) => remote(p) ?? p);
