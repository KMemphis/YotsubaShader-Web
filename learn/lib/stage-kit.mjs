// Short names for the stage files of the advanced, the expert and the production tutorial (stage/advanced/*.mjs, stage/expert/*.mjs, stage/production/*.mjs). The kinds are drawn by static/js/stage-3d.js.
// Moments are written '#block.sentence' (see bindSpeech in stage.mjs).
import fs from 'node:fs';
const read = (f) => (fs.existsSync(new URL(f, import.meta.url)) ? JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')) : { en: {}, es: {} });
const CLIPS = { advanced: read('./clips.json'), expert: read('./clips-expert.json'), production: read('./clips-production.json'), blender: read('./clips-blender.json') }; // seconds of every action in the Shader Viewer recordings
export const L = (en, es) => ({ en, es });
export const cs = (title, code) => ({ title, code, lang: 'csharp' });
export const kick = (en, es, x) => ({ k: 'kicker', text: L(en, es), ...x });
export const say = (en, es, at, x) => ({ k: 'text', text: L(en, es), at, ...x });
export const slot = (...items) => ({ k: 'slot', items });
export const row = (at, ...items) => ({ k: 'row', at, items });
export const model = (geo, x) => ({ k: 'model', geo, ...x });
export const code = (at, en, es, x) => ({ k: 'code', at, code: L(cs(...en), cs(...es)), cls: 's-short', ...x });
/** a Shader Viewer recording; keys: [['#19', 'choose'], ['#21', 'slide:Ambient'], ['#22', 12.5]]. An action is named like in clips.json; 'turn+1' is one second later, 'click:2' the third click. */
export function clip(name, keys, x = {}, section = 'advanced') {
  const one = (lang) => {
    const c = CLIPS[section][lang][name]; if (!c) throw new Error(`no recording ${lang}/${name}`);
    return keys.map(([at, m]) => {
      if (typeof m === 'number') return [at, m];
      const [, key, n, plus] = /^(.*?)(?:@(\d+))?([+-][\d.]+)?$/.exec(m), hits = c.marks.filter(([k]) => k === key || k.startsWith(key + ':'));
      if (!hits[+(n || 0)]) throw new Error(`clip ${name} (${lang}): no action "${m}" in ${c.marks.map((q) => q.join(' ')).join(', ')}`);
      return [at, Math.max(0, +(hits[+(n || 0)][1] - 0.15 + +(plus || 0)).toFixed(2))];
    });
  };
  return { k: 'clip', src: L(`/assets/${section}/en/see-${name}.mp4`, `/assets/${section}/es/see-${name}.mp4`), len: L(CLIPS[section].en[name].dur, CLIPS[section].es[name].dur), cues: L(one('en'), one('es')), ...x };
}
/** boxes in one line joined by arrows: chain('#3', ['#3', 'Glow', 'Resplandor'], …); the last one is highlighted */
export function chain(at, ...parts) {
  const n = parts.length, x = (i) => 50 + (i - (n - 1) / 2) * (n > 3 ? 27 : 33);
  return { k: 'flow', at, aspect: 5, h: 16, nodes: parts.map(([a, en, es], i) => ({ id: `n${i}`, x: x(i), y: 50, at: a, t: L(en, es ?? en), ...(i === n - 1 && { cls: 'accent' }) })), edges: parts.slice(1).map(([a], i) => ({ a: `n${i}`, b: `n${i + 1}`, at: a })) };
}

/* ---------------------------------------------------------------- shorter still, for the expert tutorial */
/** 'x' is the same in both languages; ['en', 'es'] is not */
export const tr = (v) => (Array.isArray(v) ? L(v[0], v[1]) : v);
export const see = (name, keys, x) => clip(name, keys, x, 'expert');
export const watch = (name, keys, x) => clip(name, keys, x, 'production');
/** Blender tutorial: `act` is a recording of Blender (one for both languages), `hub` one of the Shader Viewer, `mesh` a model being made */
export const act = (name, keys, x) => clip('b-' + name, keys, { src: `/assets/blender/clips/${name}.mp4`, ...x }, 'blender');
export const hub = (name, keys, x) => clip(name, keys, x, 'blender');
export const mesh = (src, seq, x) => ({ k: 'mesh', ...(typeof src === 'string' ? { src: `/assets/blender/mesh/${src}.json` } : { states: src }), seq, ...x });
export const pic = (name, at, x) => ({ k: 'img', src: `/assets/blender/${name}.jpg`, w: 92, at, ...x });
export const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: tr(t), at, ...x });
/** a picture drawn by a fragment: U is the place in it (0 to 1, y up), T the time, A to F the params */
export const plane = (at, frag, x) => ({ k: 'plane', at, w: 84, aspect: 1.6, frag, ...x });
/** table('1fr 1fr', [['#5', 'a', ['b', 'b es']], …]); lit: each row stays bright until the next one */
export const table = (cols, rows, { lit, head, ...x } = {}) => ({ k: 'rows', cols, w: 84, ...(head && { head: head.map(tr) }), ...x, rows: rows.map(([at, ...c], i) => ({ at, c: c.map(tr), ...(lit && { hl: [[at, ...(rows[i + 1] ? [rows[i + 1][0]] : [])]] }) })) });
/** nodes: [id, x, y, at, text, more]; edges: [from, to, at, more] */
export const flow = (nodes, edges, x) => ({ k: 'flow', aspect: 1.6, h: 44, nodes: nodes.map(([id, nx, ny, at, t, m]) => ({ id, x: nx, y: ny, at, ...(t && { t: tr(t) }), ...m, ...(m?.sub && { sub: tr(m.sub) }) })), edges: edges.map(([a, b, at, m]) => ({ a, b, at, ...m, ...(m?.label && { label: tr(m.label) }) })), ...x });
/** the questions that lead from the goal to the piece that solves it: need(['#4', question, answer], …) */
export const need = (...q) => table('1fr 1.5fr', q, { lit: true });
/** short sentences that replace one another: lines(['#4', en, es], …) */
export const lines = (...l) => slot(...l.map(([at, en, es], i) => say(en, es, at, l[i + 1] && { out: l[i + 1][0] })));
