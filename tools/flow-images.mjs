// Draws the "C# -> Yotsuba Shader -> shader formats -> graphics APIs" figure of the home page as images, one pair (wide and tall) per language.
// Run it again after changing the text or the list of formats:
//   node tools/flow-images.mjs
// Needs rsvg-convert, dwebp and cwebp on the PATH (macOS: brew install librsvg webp).
//
// Output: src/static/img/l10n/<lang>/flow-wide.webp and flow-tall.webp (the site serves the folder that matches the page
// language) and src/flow-sizes.json (their pixel sizes, read by src/diagram.mjs).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMG = path.join(ROOT, 'src', 'static', 'img');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-'));

const TEXT = {
  en: {
    step1: 'Write it in C#',
    step2: 'Compile with Yotsuba Shader',
    step3: 'Get your format',
    step4: 'Graphics API',
    hub1: 'Yotsuba Shader',
  },
  es: {
    step1: 'Escríbelo en C#',
    step2: 'Compila con Yotsuba Shader',
    step3: 'Obtén tu formato',
    step4: 'API gráfica',
    hub1: 'Yotsuba Shader',
  },
};

const COLOR = {
  text: '#f5f5f7',
  dim: '#86868b',
  accent: '#FA679F',
  emerald: '#00B89F',
  card: '#121212',
  chip: '#18181b',
  line: '#38383a',
};
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------------------------------------------------------------- assets */
const dataUri = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
const png = path.join(TMP, 'yotsuba.png');
execFileSync('dwebp', [path.join(IMG, 'yotsuba-shader.webp'), '-o', png], { stdio: 'ignore' });
const YOTSUBA = dataUri(png, 'image/png');

const svgLogo = (logo, dark = true) => {
  const filePath = path.join(ROOT, 'src', 'static', logo.replace(/^\//, ''));
  let svgContent = fs.readFileSync(filePath, 'utf8');
  if (dark) {
    if (logo.includes('spirv')) {
      svgContent = svgContent.replace(/#004BA9/gi, '#FFFFFF');
    } else if (logo.includes('opengl')) {
      svgContent = svgContent.replace(/#5586A4/gi, '#FFFFFF');
    } else if (logo.includes('webgl')) {
      svgContent = svgContent.replace(/#990000/gi, '#FFFFFF');
    } else if (logo.includes('cuda')) {
      svgContent = svgContent.replace(/#000000/gi, '#FFFFFF');
    } else if (logo.includes('webgpu')) {
      svgContent = svgContent
        .replace(/#005a9c/gi, '#2997ff')
        .replace(/#0066b0/gi, '#4ba7ff')
        .replace(/#0076cc/gi, '#6eb7ff')
        .replace(/#0086e8/gi, '#91c7ff')
        .replace(/#0093ff/gi, '#b8dbff');
    }
  }
  return `data:image/svg+xml;base64,${Buffer.from(svgContent).toString('base64')}`;
};

const CSHARP_LOGO = svgLogo('/img/csharp.svg', false);

const TARGETS = [
  { format: 'SPIR-V', api: 'Vulkan', logo: '/img/backends/vulkan.svg', ratio: 1300 / 500 },
  { format: 'HLSL', api: 'DirectX', logo: '/img/apis/directx.svg', ratio: 2.5 },
  { format: 'MSL', api: 'Metal', logo: '/img/apis/metal.svg', ratio: 1, iconOnly: true, apiLabel: 'Metal' },
  { format: 'WGSL', api: 'WebGPU', logo: '/img/backends/webgpu.svg', ratio: 768 / 600, iconOnly: true, apiLabel: 'WebGPU' },
  { format: 'GLSL', api: 'OpenGL', logo: '/img/backends/opengl.svg', ratio: 1200 / 500 },
  { format: 'GLSL ES', api: 'WebGL', logo: '/img/backends/webgl.svg', ratio: 1200 / 500 },
  { format: 'CUDA', api: 'CUDA', logo: '/img/backends/cuda.svg', ratio: 260 / 96 },
  { format: 'C++ (CPU)', api: null, logo: null },
];

const fit = (ratio, boxW, boxH) => {
  const w = Math.min(boxW, boxH * ratio);
  return { w, h: w / ratio };
};

/* ---------------------------------------------------------------- pieces */
const DEFS = `<defs>
  <filter id="surface-shadow" x="-10%" y="-18%" width="120%" height="144%">
    <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000" flood-opacity=".28"/>
  </filter>
  <linearGradient id="output-chip-bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#242426"/>
    <stop offset="1" stop-color="#1b1b1d"/>
  </linearGradient>
  <filter id="output-chip-shadow" x="-12%" y="-24%" width="124%" height="164%">
    <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity=".3"/>
  </filter>
  <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="${COLOR.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker>
  <marker id="ahe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="${COLOR.emerald}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker>
</defs>`;

const arrow = (d, opacity = 1) => `<path d="${d}" fill="none" stroke="${COLOR.accent}" stroke-opacity="${opacity}" stroke-width="3" marker-end="url(#ah)"/>`;
const arrowEmerald = (d, opacity = 1) => `<path d="${d}" fill="none" stroke="${COLOR.emerald}" stroke-opacity="${opacity}" stroke-width="3" marker-end="url(#ahe)"/>`;

function step(n, text, x, y, size = 26) {
  return `<circle cx="${x + 18}" cy="${y - 10}" r="18" fill="${COLOR.accent}"/>`
    + `<text x="${x + 18}" y="${y - 2}" text-anchor="middle" font-family="${SANS}" font-size="21" font-weight="700" fill="#fff">${n}</text>`
    + `<text x="${x + 46}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="600" fill="${COLOR.text}">${esc(text)}</text>`;
}

function formatChip(o, x, cy, w, h, scale = 1) {
  const y = cy - h / 2;
  const radius = 20;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="url(#output-chip-bg)" filter="url(#output-chip-shadow)"/>`
    + `<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="${radius - 0.75}" fill="none" stroke="#fff" stroke-opacity=".11" stroke-width="1.5"/>`
    + `<text x="${x + 26 * scale}" y="${cy + 10 * scale}" font-family="${SANS}" font-size="${28 * scale}" font-weight="600" letter-spacing="-.25" fill="${COLOR.text}">${esc(o.format)}</text>`;
}

function apiChip(o, x, cy, w, h, scale = 1) {
  if (!o.logo) return '';
  const y = cy - h / 2;
  const radius = 20;
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="url(#output-chip-bg)" filter="url(#output-chip-shadow)"/>`;
  out += `<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="${radius - 0.75}" fill="none" stroke="#fff" stroke-opacity=".11" stroke-width="1.5"/>`;
  if (o.iconOnly) {
    const l = fit(o.ratio, 42 * scale, h * 0.62);
    const lx = x + 28 * scale;
    out += `<image href="${svgLogo(o.logo, true)}" x="${lx}" y="${cy - l.h / 2}" width="${l.w}" height="${l.h}"/>`;
    out += `<text x="${lx + l.w + 16 * scale}" y="${cy + 9 * scale}" font-family="${SANS}" font-size="${25 * scale}" font-weight="600" fill="${COLOR.text}">${esc(o.apiLabel)}</text>`;
  } else {
    const l = fit(o.ratio, w - 52 * scale, h * 0.56);
    out += `<image href="${svgLogo(o.logo, true)}" x="${x + (w - l.w) / 2}" y="${cy - l.h / 2}" width="${l.w}" height="${l.h}"/>`;
  }
  return out;
}

function csharpNode(x, cy, w, h) {
  const y = cy - h / 2;
  const logoH = h * 0.68;
  const logoW = logoH * (128 / 144);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#1c1c1e" filter="url(#surface-shadow)"/>`
    + `<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="21.25" fill="none" stroke="#fff" stroke-opacity=".11" stroke-width="1.5"/>`
    + `<image href="${CSHARP_LOGO}" x="${x + 28}" y="${cy - logoH / 2}" width="${logoW}" height="${logoH}"/>`
    + `<text x="${x + 28 + logoW + 20}" y="${cy + 14}" font-family="${SANS}" font-size="40" font-weight="700" letter-spacing="-.5" fill="${COLOR.text}">C#</text>`;
}

/* ---------------------------------------------------------------- wide */
function wide(t) {
  const W = 1760;
  const rows = TARGETS.length;
  const ROW0 = 148;
  const ROW_H = 88;
  const H = ROW0 + (rows - 1) * ROW_H + 86;
  const CY_ALL = ROW0 + ((rows - 1) * ROW_H) / 2;

  const CS = { x: 50, w: 210, h: 102 };
  const HUB = { x: 430, size: 128 };
  const FMT = { x: 860, w: 250, h: 68 };
  const API = { x: 1320, w: 260, h: 68 };
  const parts = [DEFS];

  // Step headers
  parts.push(step(1, t.step1, 50, 56, 26));
  parts.push(step(2, t.step2, HUB.x - 105, 56, 26));
  parts.push(step(3, t.step3, FMT.x, 56, 26));
  parts.push(step(4, t.step4, API.x, 56, 26));

  // Step 1: C# node
  parts.push(csharpNode(CS.x, CY_ALL - 10, CS.w, CS.h));

  // Arrow: C# -> Yotsuba Shader
  parts.push(arrow(`M${CS.x + CS.w + 12} ${CY_ALL - 10} H ${HUB.x - 16}`));

  // Step 2: Yotsuba Shader hub
  parts.push(`<image href="${YOTSUBA}" x="${HUB.x}" y="${CY_ALL - HUB.size / 2 - 14}" width="${HUB.size}" height="${HUB.size}"/>`);
  parts.push(`<text x="${HUB.x + HUB.size / 2}" y="${CY_ALL + HUB.size / 2 + 24}" text-anchor="middle" font-family="${SANS}" font-size="23" font-weight="600" fill="${COLOR.text}">${esc(t.hub1)}</text>`);

  // Step 3 & 4: Branching curves from Yotsuba Shader to each format chip, then arrow to Graphics API chip
  const hubRight = HUB.x + HUB.size + 16;
  const hubCy = CY_ALL - 10;
  TARGETS.forEach((o, i) => {
    const cy = ROW0 + i * ROW_H;
    parts.push(arrowEmerald(`M${hubRight} ${hubCy} C ${hubRight + 115} ${hubCy}, ${FMT.x - 115} ${cy}, ${FMT.x - 12} ${cy}`, 0.92));
    parts.push(formatChip(o, FMT.x, cy, FMT.w, FMT.h));
    if (o.logo) {
      parts.push(arrowEmerald(`M${FMT.x + FMT.w + 14} ${cy} H ${API.x - 14}`, 0.92));
      parts.push(apiChip(o, API.x, cy, API.w, API.h));
    }
  });

  return { W, H, svg: parts.join('\n') };
}

/* ---------------------------------------------------------------- tall (phones) */
function tall(t) {
  const W = 750;
  const parts = [DEFS];
  let y = 44;

  // Step 1: Write it in C#
  parts.push(step(1, t.step1, 30, y, 26));
  y += 32;
  parts.push(csharpNode(270, y + 48, 210, 96));
  y += 96 + 16;
  parts.push(arrow(`M375 ${y} V ${y + 42}`));
  y += 42 + 48;

  // Step 2: Compile with Yotsuba Shader
  parts.push(step(2, t.step2, 30, y, 26));
  y += 38;
  const rowCy2 = y + 48;
  parts.push(`<image href="${YOTSUBA}" x="210" y="${rowCy2 - 48}" width="96" height="96"/>`);
  parts.push(`<text x="322" y="${rowCy2 + 8}" font-family="${SANS}" font-size="26" font-weight="600" fill="${COLOR.text}">${esc(t.hub1)}</text>`);
  y = rowCy2 + 48 + 18;
  parts.push(arrowEmerald(`M375 ${y} V ${y + 42}`, 0.92));
  y += 42 + 48;

  // Step 3 & 4: Format -> Graphics API rows
  parts.push(step(3, `${t.step3} → ${t.step4}`, 30, y, 24));
  y += 48;

  TARGETS.forEach((o, i) => {
    const cy = y + i * 86 + 34;
    parts.push(formatChip(o, 30, cy, 270, 68, 0.92));
    if (o.logo) {
      parts.push(arrowEmerald(`M312 ${cy} H 416`, 0.92));
      parts.push(apiChip(o, 430, cy, 290, 68, 0.92));
    }
  });

  const H = y + TARGETS.length * 86 + 20;
  return { W, H, svg: parts.join('\n') };
}

/* ---------------------------------------------------------------- output */
function write(lang, kind, { W, H, svg }) {
  const file = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n${svg}\n</svg>`;
  const svgPath = path.join(TMP, `${lang}-${kind}.svg`);
  const pngPath = path.join(TMP, `${lang}-${kind}.png`);
  const outDir = path.join(IMG, 'l10n', lang);
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, `flow-${kind}.webp`);
  fs.writeFileSync(svgPath, file);
  // Rasterize at 2× while keeping the logical dimensions in flow-sizes.json.
  // This prevents text and thin arrows from becoming soft on high-density displays.
  execFileSync('rsvg-convert', ['-w', String(W * 2), svgPath, '-o', pngPath]);
  if (process.env.FLOW_REVIEW) execFileSync('rsvg-convert', ['-b', '#000000', '-w', String(W), svgPath, '-o', path.join(process.env.FLOW_REVIEW, `${lang}-${kind}.png`)]);
  execFileSync('cwebp', ['-quiet', '-lossless', '-z', '9', pngPath, '-o', out]);
  console.log(`${path.relative(ROOT, out)}  ${W}x${H}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
  return { W, H };
}

const sizes = {};
for (const [lang, t] of Object.entries(TEXT)) {
  sizes.wide = write(lang, 'wide', wide(t));
  sizes.tall = write(lang, 'tall', tall(t));
}
fs.writeFileSync(path.join(ROOT, 'src', 'flow-sizes.json'), JSON.stringify(sizes) + '\n');
fs.rmSync(TMP, { recursive: true, force: true });
