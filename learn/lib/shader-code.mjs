// The shaders of the "Shader examples" section: reads learn/shaders/effects/<slug>.cs and writes each one
// as a complete Yotsuba Shader class in the five authoring styles (HLSL, GLSL, MSL, SPIR-V and WGSL).
//
// An effect is one or more layers. Each layer is a shader of its own, with this code around it (SHELL below):
// the parameters, the vertex stage, the shared tools it uses and the fragment stage.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'shaders');
export const STYLE_ORDER = ['glsl', 'hlsl', 'msl', 'wgsl', 'spirv'];
const NS = { glsl: 'Glsl', hlsl: 'Hlsl', msl: 'Msl', wgsl: 'Wgsl', spirv: 'Spirv' };

/* ------------------------------------------------------------------ tools that several effects share */
export const TOOLS = {
  BaseColor: `float4 BaseColor(float2 uv)
{
    return BaseMap.SampleLevel(Smp, uv, 0f);
}`,
  Rotate: `float3 Rotate(float3 v, float3 axis, float angle)
{
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * (dot(axis, v) * (1f - c));
}`,
  Wrap: `float Wrap(float value, float period)
{
    return value - floor(value / period) * period;
}`,
  Hash: `float Hash(float3 q)
{
    float x = frac(q.X * 0.1031f + 0.0959f);
    float y = frac(q.Y * 0.1030f);
    float z = frac(q.Z * 0.0973f);
    float d = x * (y + 33.33f) + y * (z + 33.33f) + z * (x + 33.33f);
    return frac((x + y + 2f * d) * (z + d));
}`,
  Noise3: `float Noise3(float3 q, float periodY)
{
    float ix = floor(q.X);
    float iy = floor(q.Y);
    float iz = floor(q.Z);
    float fx = q.X - ix;
    float fy = q.Y - iy;
    float fz = q.Z - iz;
    fx = fx * fx * (3f - 2f * fx);
    fy = fy * fy * (3f - 2f * fy);
    fz = fz * fz * (3f - 2f * fz);
    float y0 = Wrap(iy, periodY);
    float y1 = Wrap(iy + 1f, periodY);
    float a = lerp(Hash(float3(ix, y0, iz)), Hash(float3(ix + 1f, y0, iz)), fx);
    float b = lerp(Hash(float3(ix, y1, iz)), Hash(float3(ix + 1f, y1, iz)), fx);
    float c = lerp(Hash(float3(ix, y0, iz + 1f)), Hash(float3(ix + 1f, y0, iz + 1f)), fx);
    float d = lerp(Hash(float3(ix, y1, iz + 1f)), Hash(float3(ix + 1f, y1, iz + 1f)), fx);
    return lerp(lerp(a, b, fy), lerp(c, d, fy), fz);
}`,
  Fbm3: `float Fbm3(float3 q, float periodY)
{
    float sum = 0f;
    float weight = 0f;
    float amp = 1f;
    for (int i = 0; i < 4; i++)
    {
        sum += amp * Noise3(q, periodY);
        weight += amp;
        q = q * 2f;
        periodY = periodY * 2f;
        amp *= 0.5f;
    }
    return sum / weight;
}`,
  Mix: `float4 Mix(float4 a, float4 b, float t)
{
    return a + (b - a) * t;
}`,
  Ramp: `float4 Ramp(float t)
{
    float s = clamp(t, 0f, 1f) * 4f;
    if (s < 1f) return Mix(P.Color0, P.Color1, s);
    if (s < 2f) return Mix(P.Color1, P.Color2, s - 1f);
    if (s < 3f) return Mix(P.Color2, P.Color3, s - 2f);
    return Mix(P.Color3, P.Color4, clamp(s - 3f, 0f, 1f));
}`,
  Light: `float Light(float3 n)
{
    return 0.35f + 0.65f * max(0f, dot(n, normalize(float3(0.5f, 0.8f, 0.6f))));
}`,
  Fresnel: `float Fresnel(float3 p, float3 n)
{
    float3 view = normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
    float facing = 1f - saturate(abs(dot(n, view)));
    return facing * facing;
}`,
};

export const PARAMS = ['float4 ClipX', 'float4 ClipY', 'float4 ClipZ', 'float4 ClipW', 'float4 CameraPos', 'float4 Color0', 'float4 Color1',
  'float4 Color2', 'float4 Color3', 'float4 Color4', 'float Phase'];

export const VERTEX = `[ShaderStage(Stage.Vertex)]
public VertexOutput Vertex(VertexInput input)
{
    VertexOutput output;
    float3 n = normalize(input.Normal);
    float3 moved = input.Position + Displace(input.Position, n, input.Uv);

    float3 side = float3(0f, 1f, 0f);
    if (abs(n.Y) > 0.99f) side = float3(1f, 0f, 0f);
    float3 first = normalize(cross(n, side));
    float3 second = cross(n, first);
    float3 a = input.Position + first * 0.01f;
    float3 b = input.Position + second * 0.01f;
    float3 bent = cross(a + Displace(a, n, input.Uv) - moved, b + Displace(b, n, input.Uv) - moved);
    float size = length(bent);

    float4 h = float4(moved.X, moved.Y, moved.Z, 1f);
    output.Position = float4(dot(P.ClipX, h), dot(P.ClipY, h), dot(P.ClipZ, h), dot(P.ClipW, h));
    output.Uv = input.Uv;
    output.Local = input.Position;
    output.Normal = n;
    if (size > 0.000001f) output.Normal = bent / size;
    return output;
}`;

/** The vertex stage of the layers that do not move the surface. */
export const VERTEX_STILL = `[ShaderStage(Stage.Vertex)]
public VertexOutput Vertex(VertexInput input)
{
    VertexOutput output;
    float4 h = float4(input.Position.X, input.Position.Y, input.Position.Z, 1f);
    output.Position = float4(dot(P.ClipX, h), dot(P.ClipY, h), dot(P.ClipZ, h), dot(P.ClipW, h));
    output.Uv = input.Uv;
    output.Local = input.Position;
    output.Normal = normalize(input.Normal);
    return output;
}`;
export const vertexOf = (layer) => (layer.functions.some((f) => f.name === 'Displace') ? VERTEX : VERTEX_STILL);

export const FRAGMENT = `[ShaderStage(Stage.Fragment)]
[return: SV_Target]
public float4 Fragment(FragmentInput input)
{
    float4 color = Surface(input.Local, normalize(input.Normal), input.Uv);
    color.W = clamp(color.W, 0f, 1f);
    if (color.W < 0.02f) discard();
    return color;
}`;

/* ------------------------------------------------------------------ reading the source files */
export const slugs = () => fs.readdirSync(path.join(DIR, 'effects')).filter((f) => f.endsWith('.cs')).map((f) => f.slice(0, -3)).sort();

const pair = (s) => { const [en, es] = s.split('|').map((x) => x.trim()); return { en, es: es ?? en }; };

export function readEffect(slug) {
  const [head, ...parts] = fs.readFileSync(path.join(DIR, 'effects', slug + '.cs'), 'utf8').split(/^== /m);
  const field = (text, name) => new RegExp(`^${name}: *(.*)$`, 'm').exec(text)?.[1].trim();
  return {
    slug,
    model: field(head, 'model'),
    title: pair(field(head, 'title')),
    loop: Number(field(head, 'loop')),
    layers: parts.map((part) => {
      const [spec, en, es] = part.slice(0, part.indexOf('\n')).split('|').map((s) => s.trim());
      const [kind, name, blend = 'normal', faces = 'all'] = spec.split(' ');
      const code = part.slice(part.indexOf('\n', part.search(/^controls:/m)) + 1).trim();
      return {
        kind, name, blend, faces, label: { en, es },
        palette: field(part, 'palette').split(/\s+/),
        controls: field(part, 'controls').split(',').map((c) => {
          const [, id, value, label] = /^\s*(\w+)=([\d.]+)\s+(.+)$/.exec(c);
          return { id, value: Number(value), label: pair(label) };
        }),
        functions: functionsOf(code),
      };
    }),
  };
}

/** C# text -> [{ name, head, lines: [{ text, depth }] }], one entry of `lines` per source line; '' marks a blank line. */
export function functionsOf(code) {
  return code.split(/\n\s*\n(?=\w[^\n]*\)\n\{)/).map((text) => {
    const [head, open, ...rest] = text.trim().split('\n');
    if (open !== '{' || rest.at(-1) !== '}') throw new Error(`Cannot read the function that starts with "${head}"`);
    return { name: /^\S+ (\w+)\(/.exec(head)[1], head, lines: rest.slice(0, -1).map((l) => l.replace(/^ {4}/, '').trimEnd()), text: text.trim() };
  });
}

/** Names of the shared tools that a text calls, directly or through another tool, in the order they are declared. */
export function toolsOf(text) {
  const used = new Set();
  const visit = (t) => { for (const name of Object.keys(TOOLS)) if (!used.has(name) && new RegExp(`\\b${name}\\(`).test(t)) { used.add(name); visit(TOOLS[name]); } };
  visit(text);
  return Object.keys(TOOLS).filter((n) => used.has(n));
}

/* ------------------------------------------------------------------ the five styles */
const FN = {
  glsl: { frac: 'fract', lerp: 'mix', atan2: 'atan' },
  msl: { frac: 'fract', lerp: 'mix', discard: 'discard_fragment' },
  wgsl: { frac: 'fract', lerp: 'mix' },
  spirv: {
    frac: 'Fract', lerp: 'FMix', atan2: 'Atan2', dot: 'OpDot', abs: 'FAbs', min: 'FMin', max: 'FMax', clamp: 'FClamp', sign: 'FSign', discard: 'OpKill',
    sin: 'Sin', cos: 'Cos', floor: 'Floor', cross: 'Cross', normalize: 'Normalize', length: 'Length', sqrt: 'Sqrt', smoothstep: 'SmoothStep', exp: 'Exp',
    reflect: 'Reflect', pow: 'Pow', distance: 'Distance', step: 'Step',
  },
  hlsl: {},
};
const ATTR = {
  hlsl: { pos: 'SV_Position', loc: (n) => `TEXCOORD(${n})`, out: 'SV_Target', in: ['POSITION', 'NORMAL', 'TEXCOORD(0)'] },
  glsl: { pos: 'gl_Position', loc: (n) => `location(${n})`, out: 'location(0)' },
  msl: { pos: 'position', loc: (n) => `attribute(${n})`, out: 'color(0)' },
  wgsl: { pos: '@builtin_position', loc: (n) => `@location(${n})`, out: '@location(0)' },
  spirv: { pos: 'BuiltIn_Position', loc: (n) => `Location(${n})`, out: 'Location(0)' },
};
export const RESOURCES = {
  hlsl: ['[register("t0")] public Texture2D BaseMap;', '[register("s0")] public SamplerState Smp;', '[cbuffer, register("b0")] public EffectParams P;'],
  glsl: ['[layout(0, 0)] public sampler2D BaseMap;', null, '[uniform, layout(0, 1)] public EffectParams P;'],
  msl: ['[texture(0)] public Texture BaseMap;', '[sampler(1)] public Sampler Smp;', '[constant, buffer(2)] public EffectParams P;'],
  wgsl: ['[@group(0), @binding(0)] public texture_2d<float> BaseMap;', '[@group(0), @binding(1)] public sampler Smp;', '[uniform, @group(0), @binding(2)] public EffectParams P;'],
  spirv: ['[DescriptorSet(0), Binding(0)] public sampler2D BaseMap;', null, '[Uniform, DescriptorSet(0), Binding(1)] public EffectParams P;'],
};
const SAMPLE = {
  glsl: 'textureLod(BaseMap, uv, 0f)', wgsl: 'textureSampleLevel(BaseMap, Smp, uv, 0f)', spirv: 'OpImageSampleExplicitLod(BaseMap, uv, 0f)',
};

/** HLSL and MSL have saturate(); the other styles write clamp(x, 0f, 1f). */
function withoutSaturate(code, clamp) {
  let at;
  while ((at = code.search(/\bsaturate\(/)) >= 0) {
    let depth = 0, end = at + 8;
    for (; end < code.length; end++) { if (code[end] === '(') depth++; if (code[end] === ')' && --depth === 0) break; }
    code = `${code.slice(0, at)}${clamp}(${code.slice(at + 9, end)}, 0f, 1f)${code.slice(end + 1)}`;
  }
  return code;
}

export function toStyle(code, style) {
  if (style === 'hlsl') return code;
  // Metal's sample() returns vec4<float>, so its four components are copied into a float4.
  let out = (style === 'msl' ? code.replace('return BaseMap.SampleLevel(Smp, uv, 0f);', 'vec4<float> c = BaseMap.sample(Smp, uv, new level(0f));\n    return float4(c.X, c.Y, c.Z, c.W);') : code)
    .replace('BaseMap.SampleLevel(Smp, uv, 0f)', SAMPLE[style]).replace('[return: SV_Target]', `[return: ${ATTR[style].out}]`);
  if (style === 'glsl') out = withoutSaturate(out, 'clamp');
  for (const [from, to] of Object.entries(FN[style])) out = out.replace(new RegExp(`(?<![\\w.])${from}(?=\\()`, 'g'), to);
  if (style === 'spirv') out = withoutSaturate(out, 'FClamp');
  if (style === 'glsl' || style === 'spirv') out = out.replace(/\bfloat([234])\b/g, 'vec$1');
  if (style === 'wgsl') out = out.replace(/\bfloat([234])(?=\()/g, 'vec$1f').replace(/\bfloat([234])\b/g, 'vec$1<float>');
  return out;
}

export function usings(style) {
  const ns = `YotsubaShader.${NS[style]}Syntax`;
  // In Metal, "sampler" is both an attribute and a type: the two resource types get a name of their own.
  const types = style === 'msl' ? [`using Texture = ${ns}.Resources.Types.texture2d<float>;`, `using Sampler = ${ns}.Resources.Types.sampler;`] : [`using ${ns}.Resources.Types;`];
  return ['using YotsubaShader.Language;', `using ${ns};`, `using ${ns}.Types;`, `using ${ns}.Resources;`, ...types,
    `using static ${ns}.Methods.Math;`, `using static ${ns}.Methods.Intrinsic;`, `using static ${ns}.Methods.Constructors;`];
}
export const params = (layer) => [...PARAMS, ...layer.controls.map((c) => `float ${c.id}`)].map((f) => `public ${f};`);
export const vertexInput = (style) => ['float3 Position', 'float3 Normal', 'float2 Uv'].map((f, n) => `[${ATTR[style].in?.[n] ?? ATTR[style].loc(n)}] public ${toStyle(f, style)};`);
export const fragmentInput = (style) => ['float2 Uv', 'float3 Local', 'float3 Normal'].map((f, n) => `[${ATTR[style].loc(n)}] public ${toStyle(f, style)};`);
export const vertexOutput = (style) => [`[${ATTR[style].pos}] public ${toStyle('float4 Position', style)};`,
  ...fragmentInput(style)];

/** The texture and its sampler are declared only when the layer reads the texture. */
export const resources = (layer, style) => RESOURCES[style].filter((r, n) => r && (n === 2 || toolsOf(layerText(layer)).includes('BaseColor')));

const pad = (text) => text.split('\n').map((l) => (l ? '    ' + l : l)).join('\n');
export const layerText = (layer) => layer.functions.map((f) => f.text).join('\n\n');

/** The complete file of one layer in one style. */
export function fullShader(layer, style) {
  const own = layerText(layer);
  const struct = (name, lines) => `public struct ${name}\n{\n${lines.map((l) => '    ' + l).join('\n')}\n}`;
  const body = [resources(layer, style).join('\n'), ...toolsOf(own).map((n) => toStyle(TOOLS[n], style)), toStyle(own, style), toStyle(vertexOf(layer), style), toStyle(FRAGMENT, style)];
  return `${usings(style).join('\n')}\n\n${struct('EffectParams', params(layer).map((l) => toStyle(l, style)))}\n\n${struct('VertexInput', vertexInput(style))}\n\n${struct('VertexOutput', vertexOutput(style))}\n\n${struct('FragmentInput', fragmentInput(style))}\n\npublic class ${layer.name}\n{\n${pad(body.join('\n\n'))}\n}\n`;
}
