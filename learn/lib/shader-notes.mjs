// The explanations of the "Shader examples" tutorials: reads learn/shaders/notes and pairs every line of code with its text.
import fs from 'node:fs';
import path from 'node:path';
import { DIR } from './shader-code.mjs';

const read = (name) => fs.readFileSync(path.join(DIR, 'notes', name), 'utf8').split('\n').filter((l) => !/^# [^|]*$/.test(l));
const both = (text, where) => {
  const at = text.indexOf(' | ');
  if (at < 0) throw new Error(`${where}: the Spanish text is missing in "${text.slice(0, 60)}"`);
  return { en: text.slice(0, at).trim(), es: text.slice(at + 3).trim() };
};
export const norm = (s) => s.trim().replace(/(?<![A-Za-z_])-?\d+(\.\d+)?f?/g, '#').replace(/ [-+] #/g, ' + #').replace(/\s+/g, ' ');

const usual = new Map(read('_lines.txt').filter((l) => l.includes(' => ')).map((l) => {
  const [code, text] = l.split(' => ');
  return [norm(code), both(text, code)];
}));
export const usualNote = (line) => usual.get(norm(line));

/** Rows of code that need an explanation: braces and blank lines do not, and a statement written on two lines is one row. */
export function rowsOf(fn) {
  const rows = [];
  let open = false;
  for (const line of fn.lines) {
    if (!line.trim()) { rows.push({ gap: true }); continue; }
    if (/^\s*[{}]\s*$/.test(line)) { rows.push({ brace: true, text: line }); continue; }
    if (open) rows.at(-1).text += '\n' + line; else rows.push({ text: line });
    open = !/[;{}]\s*$/.test(line) && !/^\s*(if|for|else)\b.*\)?\s*$/.test(rows.at(-1).text.split('\n')[0]);
  }
  return rows;
}

/** Sections of a notes file: "=== name filter" -> { why, steps: [{ heading, why, items: [{ count, tag, en, es }] }] } */
function sections(lines, where) {
  const out = [];
  let cur = null;
  for (const line of lines) {
    if (!line.trim()) continue;
    if (line.startsWith('=== ')) {
      const [, name, rest] = /^=== (\S+)\s*(.*)$/.exec(line);
      const has = /has:(.*?)(?: \{(\w+)\})?$/.exec(rest);
      out.push(cur = { name, has: has?.[1].trim() ?? '', sort: has?.[2] ?? '', layer: Number(/^\d+$/.exec(rest)?.[0] ?? 1), steps: [{ items: [] }] });
      continue;
    }
    if (!cur && line.startsWith('#')) continue;
    if (!cur) throw new Error(`${where}: text before the first section`);
    if (line.startsWith('# ')) { cur.steps.push({ heading: both(line.slice(2), where), items: [] }); continue; }
    if (line.startsWith('? ')) { const s = cur.steps.at(-1); (s.why ??= []).push(both(line.slice(2), where)); continue; }
    const m = /^(\d+) (?:\{(\w+)\} )?(.*)$/.exec(line);
    if (!m) throw new Error(`${where}: cannot read "${line.slice(0, 80)}"`);
    cur.steps.at(-1).items.push({ count: Number(m[1]), tag: m[2], ...both(m[3], where) });
  }
  for (const s of out) if (!s.steps[0].items.length && !s.steps[0].why) s.steps.shift();
  return out;
}

const shared = sections(read('_shared.txt'), '_shared.txt').map((s) => ({ ...s, shared: true }));
export const sharedNotes = (name, text = '') => shared.find((s) => s.name === name && s.has.split(' & ').every((part) => text.includes(part)));

export function readNotes(slug) {
  const lines = read(slug + '.txt');
  const top = {};
  let i = 0;
  for (; i < lines.length && !lines[i].startsWith('=== '); i++) {
    const m = /^(\w+): (.*)$/.exec(lines[i]);
    if (m) (top[m[1]] ??= []).push(both(m[2], slug));
  }
  return { ...top, functions: sections(lines.slice(i), slug) };
}

/** Pairs a function with its notes: steps of { heading, why, rows: [{ code: [rows], en, es }] }. Throws if they do not match. */
export function explain(fn, notes, where) {
  const queue = rowsOf(fn);
  const steps = [];
  let pending = [];
  const take = (step, count, note) => {
    const code = pending; pending = [];
    let left = count;
    while (left > 0) {
      if (!queue.length) throw new Error(`${where}: there are more explanations than code at "${note.en.slice(0, 60)}"`);
      const row = queue.shift();
      code.push(row);
      if (!row.brace && !row.gap) left--;
    }
    while (queue[0]?.brace && queue[0].text.trim() === '}') code.push(queue.shift());
    step.rows.push({ code, en: note.en, es: note.es });
  };
  const usualRows = (step) => {
    for (;;) {
      const at = queue.findIndex((r) => !r.brace && !r.gap);
      const note = at >= 0 && usualNote(queue[at].text);
      if (!note) return;
      pending.push(...queue.splice(0, at));
      take(step, 1, note);
    }
  };
  for (const s of notes.steps) {
    const step = { heading: s.heading, why: s.why ?? [], rows: [] };
    steps.push(step);
    for (const item of s.items) { if (!notes.shared) usualRows(step); take(step, item.count, item); }
    if (!notes.shared) { const last = s === notes.steps.at(-1); if (last) usualRows(step); }
  }
  const left = queue.filter((r) => !r.brace && !r.gap);
  if (left.length) throw new Error(`${where}: without explanation: "${left[0].text.trim()}" (${left.length} left)`);
  if (queue.length) steps.at(-1).rows.at(-1).code.push(...queue);
  return steps;
}
