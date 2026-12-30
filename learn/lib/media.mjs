// Where the big files are published. GitHub Pages gives 1 GB per site and learn has more than 2 GB, so its videos and part of
// its narration are served from two other sites. `--serve` uses the local files.
import fs from 'node:fs';

const RESOURCES = 'https://kmemphis.github.io/YotsubaShader.Resources'; // repo KMemphis/YotsubaShader.Resources, filled by tools/publish-media.mjs
const SITE = 'https://yotsubashader.com/learn-audio'; // copied by the build of the main site (../build.mjs)

const RULES = [
  [/^\/assets\/(advanced|expert|production)\/.+\.mp4$/, (p) => RESOURCES + p],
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
const list = new URL('./media.json', import.meta.url);
export const published = new Set(fs.existsSync(list) ? Object.keys(JSON.parse(fs.readFileSync(list, 'utf8'))) : []);
/** Every address of a video inside HTML or JSON, changed to the public one. */
export const withRemote = (text) => text.replace(/(?<=["'(])\/assets\/[^"'()\s]+\.mp4/g, (p) => remote(p) ?? p);
