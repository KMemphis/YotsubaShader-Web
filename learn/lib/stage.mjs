// The listen "stage": motion graphics shown next to the text while a page is read aloud (static/js/stage.js draws them).
// Scenes are written in stage/<section>/<page>.mjs (default export: an array of scenes) and placed in the text with
// `> [!SCENE] id` cues. This module loads those files and turns them into the JSON the page carries:
//  - { en: '…', es: '…' } becomes the text of the page's language
//  - {{var}} is replaced with the route's vars (engine name, …)
//  - { code: '…', lang: 'csharp' } gets `lines`: the code highlighted line by line, with the same tok-* classes as the article
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { highlight } from './highlight.mjs';
import { shownToStyle, toStyle } from './adv-styles.mjs';

/** stage dir -> Map('get-started/what-is-a-shader' -> scenes). Imported fresh every time so the dev server sees edits. */
export async function loadStages(dir) {
  const out = new Map();
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    if (!String(f).endsWith('.mjs')) continue;
    const mod = await import(pathToFileURL(path.join(dir, f)).href + '?t=' + Date.now());
    out.set(String(f).replace(/\\/g, '/').replace(/\.mjs$/, ''), mod.default);
  }
  return out;
}

/** keys whose text the reader sees; the rest are ids, moments and the GLSL that draws the pictures */
const SHOWN = new Set(['text', 'c', 't', 'cap', 'dot', 'label']);

/** `style`: the page's code is written in the GLSL style; any other one gets its own words (lib/adv-styles.mjs) */
export function resolveStage(scenes, lang, langs, vars = {}, route = null, style = 'glsl') {
  const errors = [];
  const isText = (o) => { const k = Object.keys(o); return k.length > 0 && k.every((x) => langs.includes(x)); };
  const sub = (s) => s.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (k in vars ? vars[k] : (errors.push(`unknown var {{${k}}}`), m)));
  const walk = (v, key) => {
    if (typeof v === 'string') return SHOWN.has(key) ? shownToStyle(sub(v), style, lang) : sub(v);
    if (Array.isArray(v)) return v.map((x) => walk(x, key));
    if (!v || typeof v !== 'object') return v;
    if (isText(v)) return walk(v[lang] ?? v.en, key);
    // { style: { hlsl: …, default: … } }: a text written by hand for one code style
    if (Object.keys(v).length === 1 && v.style && typeof v.style === 'object') return v.style[style] ?? v.style.default;
    // { route: { godot: …, default: … } }: the value for the page's route (Get Started has one page per engine)
    if (Object.keys(v).length === 1 && v.route && typeof v.route === 'object') return walk(route && route in v.route ? v.route[route] : v.route.default, key);
    const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    if (typeof o.code === 'string' && typeof o.lang === 'string') o.code = toStyle(o.code, style, lang);
    // the sampler that some styles declare is one line more: the lit lines below it move down
    if (o.code?.lang && o.hl) {
      const extra = o.code.code.split('\n').findIndex((l) => /\b(SamplerState|Sampler|sampler) (Filtro|Filter);$/.test(l));
      if (extra >= 0) o.hl = o.hl.map((x) => (x.lines ? { ...x, lines: x.lines.map((i) => (i >= extra ? i + 1 : i)) } : x));
    }
    if (typeof o.code === 'string' && typeof o.lang === 'string') o.lines = o.code.replace(/\n$/, '').split('\n').map((l) => highlight(o.lang || '', l) || ' ');
    return o;
  };
  const ids = new Set();
  for (const s of scenes) {
    if (!s.id || !Array.isArray(s.items)) errors.push(`scene without id or items: ${JSON.stringify(s).slice(0, 80)}`);
    if (ids.has(s.id)) errors.push(`scene "${s.id}" is defined twice`);
    ids.add(s.id);
  }
  return { scenes: walk(scenes), errors };
}

/* ---------------------------------------------------------------- moments by sentence number */
// Instead of `> [!SCENE]` cues and phrases, a stage file can point at the spoken text by number, the same for every language:
//   from: '#12'          the scene starts at the first word of block 12 (blocks are counted like in .tts/<lang>/<page>.json)
//   at: '#12.2'          the third sentence of block 12 (sentences end at . ? ! : ; and …)
//   at: '#12.2~0.5+0.3'  half way through that sentence, plus 0.3 seconds
// They become beats { b: block, c: letters before the word }, which stage.js looks up among the spoken words.
const REF = /^#(\d+)(?:\.(\d+))?(?:~(\d*\.?\d+))?(\s*[+-]\s*[\d.]+)?$/;
const SENTENCE = /[.?!:;…]+["»”’)\]]*$/;
export function bindSpeech(scenes, blocks, cues = {}) {
  const errors = [];
  //   '#rows+3.1'          sentence 1 of the third block after `> [!SCENE] rows`: for pages with one version per engine, where the numbers change
  scenes = JSON.parse(JSON.stringify(scenes), (k, v) => {
    const m = typeof v === 'string' && /^#([a-z]\w*)(?:\+(\d+))?((?:\.\d+)?(?:~\d*\.?\d+)?(?:\s*[+-]\s*[\d.]+)?)$/.exec(v);
    if (!m || (!(m[1] in cues) && !m[2])) return v; // a color such as #fff
    if (!(m[1] in cues)) errors.push(`${v}: the page has no cue "${m[1]}"`);
    return `#${(cues[m[1]] ?? 0) + +(m[2] || 0)}${m[3]}`;
  });
  const place = (m, where) => {
    const words = (blocks[+m[1]] || '').split(/\s+/).filter(Boolean);
    if (!words.length) { errors.push(`${where}: ${m[0]} points at an empty block`); return { b: +m[1], c: 0 }; }
    const starts = [0];
    words.forEach((w, i) => { if (i < words.length - 1 && SENTENCE.test(w) && !w.startsWith('max(...')) starts.push(i + 1); });
    const s = +(m[2] || 0);
    if (s >= starts.length) { errors.push(`${where}: block ${m[1]} has ${starts.length} sentences, ${m[0]} does not exist`); return { b: +m[1], c: 0 }; }
    const end = starts[s + 1] ?? words.length, i = Math.min(end - 1, starts[s] + Math.floor((end - starts[s]) * +(m[3] || 0)));
    return { b: +m[1], c: words.slice(0, i).join('').length };
  };
  const out = scenes.map((scene) => {
    const beats = { ...(scene.beats || {}) };
    const walk = (v) => {
      if (typeof v === 'string') { const m = REF.exec(v); if (!m) return v; const name = `b${m[1]}_${m[2] || 0}_${(m[3] || '0').replace('.', '_')}`; beats[name] ??= place(m, scene.id); return name + (m[4] || '').replace(/\s/g, ''); }
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
      return v;
    };
    const items = walk(scene.items), m = typeof scene.from === 'string' ? REF.exec(scene.from) : null;
    return { ...scene, ...(m ? { from: place(m, scene.id) } : {}), ...(scene.cam ? { cam: walk(scene.cam) } : {}), items, beats };
  });
  return { scenes: out, errors };
}
