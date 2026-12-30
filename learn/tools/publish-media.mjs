// Copies the big files (see lib/media.mjs) to a checkout of KMemphis/YotsubaShader.Resources and writes lib/media.json, the list
// that lets a clean checkout of this repo build without them:
//   node tools/publish-media.mjs <folder of the Resources checkout>
// Then commit and push that repo first, and this one after.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isResource } from '../lib/media.mjs';

const learn = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out || !fs.existsSync(path.join(out, '.git'))) { console.error('usage: node tools/publish-media.mjs <folder of the Resources checkout>'); process.exit(1); }
const files = {};
let copied = 0, total = 0;
for (const [dir, at] of [['content/assets', '/assets'], ['audio', '/audio']]) {
  for (const f of fs.readdirSync(path.join(learn, dir), { recursive: true }).map((x) => String(x).split(path.sep).join('/')).sort()) {
    const url = `${at}/${f}`;
    if (!isResource(url)) continue;
    const from = path.join(learn, dir, f), to = path.join(out, url), { size } = fs.statSync(from);
    files[url] = size; total += size;
    if (fs.existsSync(to) && fs.statSync(to).size === size && fs.readFileSync(to).equals(fs.readFileSync(from))) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to); copied++;
  }
}
fs.writeFileSync(path.join(learn, 'lib/media.json'), JSON.stringify(files, null, 1) + '\n');
console.log(`${Object.keys(files).length} files, ${(total / 1e6).toFixed(0)} MB; ${copied} new or changed`);
if (total > 950e6) console.warn('Close to the 1 GB that GitHub Pages gives per site.');
