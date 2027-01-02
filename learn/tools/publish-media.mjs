// Copies the big files (see lib/media.mjs) to a checkout of KMemphis/YotsubaShader.Resources and writes lib/media.json, the list
// that lets a clean checkout of this repo build without them:
//   node tools/publish-media.mjs <folder of the Resources checkout>
//   node tools/publish-media.mjs <folder of the YotsubaShader.Blender checkout> blender     (writes lib/media-blender.json)
//   node tools/publish-media.mjs <folder of the YotsubaShader.Blender.2 checkout> blender2   (writes lib/media-blender2.json)
// Then commit and push that repo first, and this one after.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isBlender, isBlender2, isResource } from '../lib/media.mjs';

const learn = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
const [mine, list] = { blender: [isBlender, 'media-blender'], blender2: [isBlender2, 'media-blender2'] }[process.argv[3]] ?? [isResource, 'media'];
if (!out || !fs.existsSync(path.join(out, '.git'))) { console.error('usage: node tools/publish-media.mjs <folder of the Resources checkout>'); process.exit(1); }
const files = {};
let copied = 0, total = 0;
for (const [dir, at] of [['content/assets', '/assets'], ['audio', '/audio']]) {
  for (const f of fs.readdirSync(path.join(learn, dir), { recursive: true }).map((x) => String(x).split(path.sep).join('/')).sort()) {
    const url = `${at}/${f}`;
    if (!mine(url)) continue;
    const from = path.join(learn, dir, f), to = path.join(out, url), { size } = fs.statSync(from);
    files[url] = size; total += size;
    if (fs.existsSync(to) && fs.statSync(to).size === size && fs.readFileSync(to).equals(fs.readFileSync(from))) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to); copied++;
  }
}
fs.writeFileSync(path.join(learn, `lib/${list}.json`), JSON.stringify(files, null, 1) + '\n');
console.log(`${Object.keys(files).length} files, ${(total / 1e6).toFixed(0)} MB; ${copied} new or changed`);
if (total > 950e6) console.warn('Close to the 1 GB that GitHub Pages gives per site.');
