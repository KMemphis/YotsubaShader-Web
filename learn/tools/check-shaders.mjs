// Compiles every shader example in the five code styles: node tools/check-shaders.mjs [slug ...]
// Needs the .NET SDK and the tool: dotnet tool install --global YotsubaShader.Tool
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { STYLE_ORDER, slugs, readEffect, fullShader } from '../lib/shader-code.mjs';

const VERSION = '1.1.2'; // YotsubaShader packages used to compile the examples
const SYNTAX = { glsl: 'Glsl', hlsl: 'Hlsl', msl: 'Msl', wgsl: 'Wgsl', spirv: 'Spirv' };
const chosen = process.argv.slice(2);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ys-examples-'));

const compile = (style) => new Promise((done) => {
  const dir = path.join(work, style); let count = 0;
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.writeFileSync(path.join(dir, `${style}.csproj`), `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net10.0</TargetFramework><Nullable>enable</Nullable><NoWarn>CS8981;CS0649</NoWarn></PropertyGroup><ItemGroup><PackageReference Include="YotsubaShader.Language" Version="${VERSION}"/><PackageReference Include="YotsubaShader.${SYNTAX[style]}Syntax" Version="${VERSION}"/></ItemGroup></Project>`);
  for (const slug of slugs()) {
    if (chosen.length && !chosen.includes(slug)) continue;
    for (const layer of readEffect(slug).layers) {
      // every file declares the same structures: one namespace per file keeps them apart
      const code = fullShader(layer, style), at = code.indexOf('\n\npublic struct');
      fs.writeFileSync(path.join(dir, 'src', `${layer.name}.cs`), `${code.slice(0, at)}\n\nnamespace Examples.${layer.name}_;${code.slice(at)}`);
      count++;
    }
  }
  let log = '';
  const run = spawn('yotsuba', ['compile', `${style}.csproj`, '--target', 'spirv', '--output', 'out'], { cwd: dir });
  run.stdout.on('data', (d) => (log += d)); run.stderr.on('data', (d) => (log += d));
  run.on('error', (e) => done({ style, count, code: 1, log: e.message }));
  run.on('close', (code) => done({ style, count, code, log }));
});

const results = await Promise.all(STYLE_ORDER.map(compile));
for (const r of results) {
  console.log(`${r.style}: ${r.count} shaders, ${r.code === 0 ? 'ok' : `failed (exit code ${r.code})`}`);
  if (r.code !== 0) console.log(r.log.split('\n').filter((l) => /error|YS\d{4}/i.test(l)).slice(0, 20).join('\n') || r.log.slice(-1500));
}
fs.rmSync(work, { recursive: true, force: true });
process.exit(results.every((r) => r.code === 0) ? 0 : 1);
