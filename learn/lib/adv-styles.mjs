// The "advanced" chapters are written once, in the GLSL style. This module writes the same C# in the other four styles
// (HLSL, MSL, WGSL and SPIR-V) with the vocabulary of each one: types, functions, attributes, resources and texture reads.
// build.mjs uses it for the code blocks, for the `code` words inside the text and for the animations.
import { STYLE_ORDER } from './to-styles.mjs';
export { STYLE_ORDER };

const NS = { glsl: 'Glsl', hlsl: 'Hlsl', msl: 'Msl', wgsl: 'Wgsl', spirv: 'Spirv' };

const NAMES = { hlsl: 'HLSL', msl: 'MSL', wgsl: 'WGSL', spirv: 'SPIR-V' };

/** functions whose name changes. `texture` and the matrix product are handled apart. */
const FN = {
  glsl: {},
  hlsl: { fract: 'frac', mix: 'lerp', dFdx: 'ddx', dFdy: 'ddy', inversesqrt: 'rsqrt' },
  msl: { dFdx: 'dfdx', dFdy: 'dfdy', discard: 'discard_fragment', inversesqrt: 'rsqrt' },
  wgsl: { dFdx: 'dpdx', dFdy: 'dpdy', inversesqrt: 'inverseSqrt' },
  spirv: {
    sign: 'FSign', fract: 'Fract', mix: 'FMix', dFdx: 'OpDPdx', dFdy: 'OpDPdy', discard: 'OpKill', dot: 'OpDot', abs: 'FAbs', min: 'FMin', max: 'FMax', clamp: 'FClamp',
    sin: 'Sin', cos: 'Cos', acos: 'Acos', atan: 'Atan', floor: 'Floor', cross: 'Cross', normalize: 'Normalize', length: 'Length', sqrt: 'Sqrt', smoothstep: 'SmoothStep',
    step: 'Step', exp: 'Exp', pow: 'Pow', reflect: 'Reflect', refract: 'Refract', fwidth: 'OpFwidth', log2: 'Log2', log: 'Log', round: 'Round', distance: 'Distance', inversesqrt: 'InverseSqrt', exp2: 'Exp2',
  },
};
const ATAN2 = { hlsl: 'atan2', msl: 'atan2', wgsl: 'atan2', spirv: 'Atan2' };
const TYPES = {
  hlsl: { vec2: 'float2', vec3: 'float3', vec4: 'float4', mat4: 'float4x4', ivec2: 'int2', uvec3: 'uint3', uvec4: 'uint4', sampler2D: 'Texture2D', samplerCube: 'TextureCube' },
  msl: { vec2: 'float2', vec3: 'float3', vec4: 'float4', mat4: 'float4x4', ivec2: 'int2', uvec3: 'uint3', uvec4: 'uint4', sampler2D: 'Texture', samplerCube: 'TextureCube' },
  wgsl: { vec2: 'vec2<float>', vec3: 'vec3<float>', vec4: 'vec4<float>', mat4: 'mat4x4<float>', ivec2: 'vec2<int>', uvec3: 'vec3<uint>', uvec4: 'vec4<uint>', sampler2D: 'texture_2d<float>', samplerCube: 'texture_cube<float>' },
  spirv: {},
};
const ATTR = {
  hlsl: { pos: 'SV_Position', instance: 'SV_InstanceID', loc: (n) => `TEXCOORD(${n})`, out: () => 'SV_Target', uniform: (b) => `cbuffer, register("b${b}")` },
  msl: { pos: 'position', instance: 'instance_id', loc: (n) => `attribute(${n})`, out: (n) => `color(${n})`, uniform: (b) => `constant, buffer(${b})` },
  wgsl: { pos: '@builtin_position', instance: '@builtin_instance_index', loc: (n) => `@location(${n})`, out: (n) => `@location(${n})`, uniform: (b, s) => `uniform, @group(${s}), @binding(${b})` },
  spirv: { pos: 'BuiltIn_Position', instance: 'BuiltIn_InstanceIndex', loc: (n) => `Location(${n})`, out: (n) => `Location(${n})`, uniform: (b, s) => `Uniform, DescriptorSet(${s}), Binding(${b})` },
};
/** the values that the graphics card gives to each stage */
const BUILTIN = {
  gl_VertexIndex: { hlsl: 'SV_VertexID', msl: 'vertex_id', wgsl: '@builtin_vertex_index', spirv: 'BuiltIn_VertexIndex' },
  gl_FragCoord: { hlsl: 'SV_Position', msl: 'position', wgsl: '@builtin_position', spirv: 'BuiltIn_FragCoord' },
  gl_FragDepth: { hlsl: 'SV_Depth', msl: 'depth', wgsl: '@builtin_frag_depth', spirv: 'BuiltIn_FragDepth' },
  gl_FrontFacing: { hlsl: 'SV_IsFrontFace', msl: 'front_facing', wgsl: '@builtin_front_facing', spirv: 'BuiltIn_FrontFacing' },
  gl_GlobalInvocationID: { hlsl: 'SV_DispatchThreadID', msl: 'thread_position_in_grid', wgsl: '@builtin_global_invocation_id', spirv: 'BuiltIn_GlobalInvocationId' },
  gl_LocalInvocationID: { hlsl: 'SV_GroupThreadID', msl: 'thread_position_in_threadgroup', wgsl: '@builtin_local_invocation_id', spirv: 'BuiltIn_LocalInvocationId' },
  gl_LocalInvocationIndex: { hlsl: 'SV_GroupIndex', msl: 'thread_index_in_threadgroup', wgsl: '@builtin_local_invocation_index', spirv: 'BuiltIn_LocalInvocationIndex' },
  gl_WorkGroupID: { hlsl: 'SV_GroupID', msl: 'threadgroup_position_in_grid', wgsl: '@builtin_workgroup_id', spirv: 'BuiltIn_WorkgroupId' },
};
/** the size of a compute group. MSL and SPIR-V have no attribute for it: the project of the chapters declares one */
export const GROUP = { es: 'tamano_grupo', en: 'group_size' };
export const ATOMIC = { es: 'Atomico', en: 'Atomic' };
const groupSize = (n, style, lang) => {
  const all = [...n.split(',').map((x) => x.trim()), '1', '1'].slice(0, 3).join(', ');
  return { hlsl: `numthreads(${all})`, wgsl: `@workgroup_size(${n})`, msl: `${GROUP[lang]}(${n})`, spirv: `${GROUP[lang]}(${n})` }[style];
};
const bufferField = (style, set, n, type, name, only) => ({
  hlsl: only ? `[register("t${n}")] protected StructuredBuffer<${type}> ${name};` : `[register("u${n}")] protected RWStructuredBuffer<${type}> ${name};`,
  msl: `[device${only ? '(readOnly: true)' : ''}, buffer(${n})] protected ${type}[] ${name};`,
  wgsl: `[storage(storage_use.${only ? 'read' : 'read_write'}), @group(${set}), @binding(${n})] protected ${type}[] ${name};`,
  spirv: `[StorageBuffer, DescriptorSet(${set}), Binding(${n})] protected ${only ? `ImmutableArray<${type}>` : `${type}[]`} ${name};`,
}[style]);

/** the sampler that HLSL, MSL and WGSL declare next to the textures */
export const SAMPLER = { es: 'Filtro', en: 'Filter' };
/** styles whose graphics API stores an image from the top row down */
export const TOP_DOWN = ['hlsl', 'msl', 'wgsl'];
const TOP_LINE = { es: 'La primera fila de la imagen es la de arriba: por eso la vertical lleva un menos.', en: 'The first row of the image is the top one: that is why the vertical has a minus.' };
const UP_LINE = { es: 'Las UV crecen hacia abajo y el lienzo hacia arriba: por eso la vertical lleva un menos.', en: 'UVs grow downwards and the canvas grows upwards: that is why the vertical has a minus.' };
const METAL_READ = { es: 'Leer una textura da un vec4<float>: aquí se queda con sus tres primeros números.', en: 'Reading a texture gives a vec4<float>: this keeps its first three numbers.' };
const samplerField = { hlsl: (n, name) => `[register("s0")] protected SamplerState ${name};`, msl: (n, name) => `[sampler(${n})] protected Sampler ${name};`, wgsl: (n, name) => `[@group(0), @binding(${n})] protected sampler ${name};` };
const textureSlot = {
  hlsl: (n, first) => `register("t${n - first}")`,
  msl: (n) => `texture(${n})`,
  wgsl: (n) => `@group(0), @binding(${n})`,
  spirv: (n) => `DescriptorSet(0), Binding(${n})`,
};

const word = (w) => new RegExp(`(?<![\\w.@"])${w}(?!\\w)`, 'g');
const call = (w) => new RegExp(`(?<![\\w.])${w}(?=\\()`, 'g');

/** [text of every argument, index after the closing parenthesis] of the call whose "(" is at `open` */
function args(code, open) {
  const out = [];
  let depth = 0, from = open + 1;
  for (let i = open; i < code.length; i++) {
    const c = code[i];
    if (c === '(') depth++;
    if (c === ')' && --depth === 0) { out.push(code.slice(from, i).trim()); return [out, i + 1]; }
    if (c === ',' && depth === 1) { out.push(code.slice(from, i).trim()); from = i + 1; }
  }
  return [null, code.length];
}
function eachCall(code, name, fn) {
  let out = '', at = 0;
  for (const m of code.matchAll(call(name))) {
    if (m.index < at) continue;
    const [list, end] = args(code, m.index + m[0].length);
    if (!list) break;
    out += code.slice(at, m.index) + fn(list, code.slice(m.index, end), code.slice(0, m.index));
    at = end;
  }
  return out + code.slice(at);
}

/** 2, 3 or 4 when the expression is a vector; 0 when it is a number. Looks at how the block declares each name. */
const KNOWN = { colorSombra: 3, colorLuz: 3, shadowColor: 3, lightColor: 3 }; // names that only appear in the text
function vectorSize(text, code) {
  const made = /^(?:new vec([234])\(|(?:Tres|Three)\(|(?:Iluminar|Illuminate|Light)\()/.exec(text);
  if (made) return +(made[1] ?? 3);
  if (/^\w+\.Uv$/.test(text)) return 2;
  // the fields of a material of the ground (Suelo.cs, Ground.cs)
  const field = text.match(/^(\w+)\.(Color|Bulto|Bump)$/); if (field && new RegExp(`\\b(?:Capa|Layer) ${field[1]}\\b`).test(code)) return field[2] === 'Color' ? 3 : 2;
  const name = /^(\w+)$/.exec(text)?.[1];
  // the nearest declaration above the call
  const found = name ? [...code.matchAll(new RegExp(`\\b(vec[234]|float|int) ${name}\\b`, 'g'))].pop() : null;
  return found ? (found[1].startsWith('vec') ? +found[1][3] : 0) : KNOWN[name] ?? 0;
}

/** shaders that hang from a base without textures and declare their own: they also need the sampler */
const OWN = /\bnamespace (?:ShadersExpertos|ExpertShaders|ShadersProduccion|ProductionShaders|ShadersBlender|BlenderShaders);/;
/** in these projects every class with a model inherits the three textures and the sampler of the base, in 2, 3, 4 and 5 */
const INHERIT = /(?<=^public (?:abstract )?class \w+ : )(?=(?:Material|Suelo|Ground|Paisaje|Landscape|PaisajeGuardado|StoredLandscape|PiedraDelPatio|CourtyardStone|LienzoConMovimiento|CanvasWithMotion)\b)/m;

/** the fields that hold textures get the slot of the style, and the sampler goes in a line of its own after the last one */
function resources(code, style, lang) {
  // the expert files hold several shaders: each class numbers its own textures and has its own sampler
  if (OWN.test(code)) return code.split(/^(?=public (?:abstract )?(?:class|struct|static class) )/m).map((part) => ownResources(part, style, lang)).join('');
  return classResources(code, style, lang, /\babstract class\b/.test(code) || !/\bclass\b/.test(code));
}

function ownResources(code, style, lang) {
  return classResources(code, style, lang, /^public (?:abstract class (?!\w+ : (?:Suelo|Ground|Paisaje|Landscape)\b)|class \w+ : (?:Lienzo|Canvas|LienzoConFondo|CanvasWithDepth|LienzoConTabla|CanvasWithTable|Escena|Scene)\b|class \w+\s*\{)/.test(code));
}

/** `base`: the class declares the sampler; a derived shader reads with the one it inherits */
function classResources(code, style, lang, base) {
  const list = [...code.matchAll(/^([ \t]*)\[layout\((\d+), (\d+)\)\](\s*)protected (?:sampler2D|samplerCube) (\w+);$/gm)];
  if (!list.length) return code;
  const first = !base && INHERIT.test(code) ? 3 : +list[0][3], last = list[list.length - 1];
  // Settings use 1, and the last screen pass adds a second texture in 2.
  const free = first === 0 ? 3 : +last[3] + 1;
  return code.replace(/^([ \t]*)\[layout\((\d+), (\d+)\)\](\s*)protected (sampler2D|samplerCube) (\w+);$/gm, (all, pad, _s, n, gap, kind, name) => {
    const line = `${pad}[${textureSlot[style](+n, base ? first : first - 1)}]${gap}protected ${TYPES[style][kind] ?? kind} ${name};`;
    return base && n === last[3] && samplerField[style] ? `${line}\n${pad}${samplerField[style](free, SAMPLER[lang])}` : line;
  });
}

/** a complete block of C# */
export function toStyle(code, style, lang) {
  if (style === 'glsl') return code;
  const a = ATTR[style], sampler = SAMPLER[lang];
  // In the library of the game (chapter 23) the five styles count the rows from the top, SPIR-V too.
  const topDown = TOP_DOWN.includes(style) || (style === 'spirv' && /Datos\.Filas|Data\.Rows|dentro de tu juego|inside your game/.test(code));
  // texture reads (before the attributes: Metal has a [texture(n)])
  let out = eachCall(code, 'texture', ([map, uv], all) => (map === '...' ? { hlsl: 'Sample(...)', msl: 'sample(...)', wgsl: 'textureSample(...)', spirv: 'OpImageSampleImplicitLod(...)' }[style]
    : { hlsl: `${map}.Sample(${sampler}, ${uv})`, msl: `${map}.sample(${sampler}, ${uv})`, wgsl: `textureSample(${map}, ${sampler}, ${uv})`, spirv: `OpImageSampleImplicitLod(${map}, ${uv})` }[style]));
  out = eachCall(out, 'textureLod', ([map, uv, l]) => ({ hlsl: `${map}.SampleLevel(${sampler}, ${uv}, ${l})`, msl: `${map}.sample(${sampler}, ${uv}, new level(${l}))`, wgsl: `textureSampleLevel(${map}, ${sampler}, ${uv}, ${l})`, spirv: `OpImageSampleExplicitLod(${map}, ${uv}, ${l})` }[style]));
  out = eachCall(out, 'textureGrad', ([map, uv, x, y]) => ({ hlsl: `${map}.SampleGrad(${sampler}, ${uv}, ${x}, ${y})`, msl: `${map}.sample(${sampler}, ${uv}, new gradient2d(${x}, ${y}))`, wgsl: `textureSampleGrad(${map}, ${sampler}, ${uv}, ${x}, ${y})`, spirv: `OpImageSampleExplicitLod(${map}, ${uv}, ${x}, ${y})` }[style]));
  out = eachCall(out, 'texelFetch', ([map, at, l]) => { const xy = /^new ivec2\((.*)\)$/.exec(at)?.[1]; return { hlsl: `${map}.Load(new int3(${xy ?? at}, ${l}))`, msl: `${map}.read(new uint2(${xy?.replace(/\(int\)/g, '(uint)') ?? at}), ${l})`, wgsl: `textureLoad(${map}, ${at}, ${l})`, spirv: `OpImageFetch(${map}, ${at}, ${l})` }[style]; });
  // A counter that many threads change at once. HLSL gives the old value in an `out`; Metal and WebGPU have a type for it.
  if (style === 'hlsl') out = out.replace(/^([ \t]*)uint (\w+) = atomicAdd\((ref [^;]+), (\w+)\);/gm, '$1uint $2;\n$1InterlockedAdd($3, $4, out $2);').replace(/^([ \t]*)atomicAdd\((ref [^;]+), (\w+)\);/gm, '$1InterlockedAdd($2, $3);');
  if (style === 'spirv') out = out.replace(call('atomicAdd'), 'OpAtomicIAdd');
  // The counters of WGSL and Metal have a type of their own that the compiler (1.1.4) does not turn into a valid buffer: these two styles call the GLSL function.
  if (style === 'msl' || style === 'wgsl') {
    out = out.replace(call('atomicAdd'), `${ATOMIC[lang]}.atomicAdd`);
    if (out.includes(`${ATOMIC[lang]}.atomicAdd`)) out = out.replace(/^(using YotsubaShader\.GlslSyntax;\n)/m, `using ${ATOMIC[lang]} = YotsubaShader.Glsl\u200bSyntax.Methods.Intrinsic;\n$1`);
  }
  out = out.replace(/\[buffer, layout\((\d+), (\d+)\)\]\s*protected (?:ImmutableArray<([\w<>]+?)>|([\w<>]+)\[\]) (\w+);/g, (_, s, n, only, both, name) => bufferField(style, s, n, only ?? both, name, !!only))
    .replace(/\[layout_local_size\(([^)]*)\)\]/g, (_, n) => `[${groupSize(n, style, lang)}]`)
    .replace(/\[(gl_\w+)\]/g, (all, name) => (BUILTIN[name] ? `[${BUILTIN[name][style]}]` : all));
  if (style !== 'spirv') out = out.replace(/^using System\.Collections\.Immutable;\n/m, '');
  out = resources(out, style, lang)
    .replace(/\[return:\s*location\((\d+)\)\]/g, (_, n) => `[return: ${a.out(n)}]`)
    .replace(/\[uniform,\s*layout\((\d+),\s*(\d+)\)\]/g, (_, s, b) => `[${a.uniform(b, s)}]`)
    .replace(/\[gl_Position\]/g, `[${a.pos}]`).replace(/\[gl_InstanceIndex\]/g, `[${a.instance}]`)
    // a struct with several outputs: each one is an image, not a value for the next stage
    .replace(/(struct (?:Salida|Output)\w*\s*\{)([^}]*)(\})/g, (_, open, body, close) => open + body.replace(/\[location\((\d+)\)\]/g, (_, n) => `[${style === 'hlsl' ? `SV_Target(${n})` : a.out(n)}]`) + close)
    .replace(/\[location\((\d+)\)\]/g, (_, n) => `[${a.loc(n)}]`);
  // Metal's sample() returns vec4<float>: that is the type of the variable, and the model gets a function that reads it.
  if (style === 'msl') {
    out = out.replace(/\bvec4 (\w+) = (\w+\.sample\()/g, 'vec4<float> $1 = $2');
    const three = /\b(Tres|Three)\(\w+\.sample\(/.exec(out)?.[1], shared = /\bnamespace (?:ShadersProduccion|ProductionShaders);/.test(out);
    // here the two bases of every shader have the function, so the other type goes next to it
    if (shared) out = out.replace(/\bvec4 (\w+) = (\w+\.read\()/g, 'vec4<float> $1 = $2').replace(/(    protected static vec3 (Tres|Three)\(vec4 v\)\n    \{\n.*\n    \}\n)/, (all, f, name) => `${f}\n    // ${METAL_READ[lang]}\n    protected static vec3 ${name}(vec4<float> v)\n    {\n        return new vec3(v.X, v.Y, v.Z);\n    }\n`);
    if (three && !shared && /\babstract class\b|\bnamespace (?:ShadersBlender|BlenderShaders);/.test(out)) out = out.replace(/(\[sampler\(\d+\)\] protected Sampler \w+;\n)/, `$1\n    // ${METAL_READ[lang]}\n    protected static vec3 ${three}(vec4<float> v)\n    {\n        return new vec3(v.X, v.Y, v.Z);\n    }\n`);
  }
  // The vertex input of HLSL names what each value is: POSITION, NORMAL and TEXCOORD.
  if (style === 'hlsl') out = out.replace(/(public struct \w+\s*\{)([^}]*)(\})/g, (all, open, body, close) => (/ Position;/.test(body) && !body.includes('SV_Position')
    ? open + body.replace(/\[TEXCOORD\(\d+\)\]( public vec3 Position;)/, '[POSITION]$1').replace(/\[TEXCOORD\(\d+\)\]( public vec3 Normal;)/, '[NORMAL]$1').replace(/\[TEXCOORD\(\d+\)\]( public vec2 Uv;)/, '[TEXCOORD(0)]$1') + close : all));
  // Direct3D, Metal and WebGPU store an image from the top row down: the UV of a screen pass turns the vertical around.
  if (topDown) out = out.replace(/^([ \t]*)(pixel\.Uv = new vec2\((\w+)\.Position\.X, )(\3\.Position\.Y\) \* 0\.5f \+ 0\.5f;)/m, `$1// ${TOP_LINE[lang]}\n$1$2-$4`);
  if (topDown) out = out.replace(/^([ \t]*)(pixel\.Uv = new vec2\(x, )(y\) \* 0\.5f \+ 0\.5f;)(?=[\s\S]*(?:Centrar|Center)\()/m, `$1// ${TOP_LINE[lang]}\n$1$2-$3`)
    .replace(/(vec2 uv = new vec2\(l\.X, )(l\.Y\) \* 0\.5f \+ 0\.5f;)/, '$1-$2');
  // A decal goes from the place on the screen to the image that is already drawn.
  if (topDown) out = out.replace(/^([ \t]*)(return new vec2\(p\.X, )(p\.Y\) \* 0\.5f \+ 0\.5f;)/m, `$1// ${TOP_LINE[lang]}\n$1$2-$3`);
  // And the way back: from the image to the place on the screen.
  if (topDown) out = out.replace(/^([ \t]*)(vec2 clip = new vec2\(uv\.X, )uv\.Y\) \* 2f - 1f;/m, `$1// ${TOP_LINE[lang]}\n$1$21f - uv.Y) * 2f - 1f;`);
  // The canvas of the expert chapters has its vertical upwards in every style. Only OpenGL stores the image that way.
  out = out.replace(/^([ \t]*)(return new vec2\(p\.X \* (?:Datos|Data)\.Resolution\.X \/ (?:Datos|Data)\.Resolution\.Y, )(p\.Y\);)/m, `$1// ${UP_LINE[lang]}\n$1$2-$3`)
    .replace(/(return new vec2\(v\.X \* (?:Datos|Data)\.Resolution\.Y \/ (?:Datos|Data)\.Resolution\.X, )(v\.Y\))/, '$1-$2');
  // Vulkan: the vertical of the screen grows downwards.
  if (style === 'spirv' && /class (?:PilaDeCapas|LayerStack)\b/.test(out)) out = out.replace('o.Uv = new vec2(x, y);', 'o.Uv = new vec2(x, -y);');
  // atan with two arguments has a name of its own outside GLSL
  out = eachCall(out, 'atan', (list, all) => (list.length === 2 ? all.replace('atan', ATAN2[style]) : all));
  // HLSL multiplies a matrix with mul()
  // SPIR-V has one clamp for whole numbers and another one for numbers with decimals
  if (style === 'spirv') out = out.replace(/\bint (\w+) = clamp\(/g, 'int $1 = SClamp(');
  // a matrix that is a parameter or a variable of the method, by a new vector
  if (style === 'hlsl') for (const [, name] of [...out.matchAll(/\bmat4 (\w+)\s*[,)=]/g)]) out = out.replace(new RegExp(`\\b${name} \\* (new vec4\\([^()]*\\))`, 'g'), `mul(${name}, $1)`);
  if (style === 'hlsl') out = out.replace(/\b(\w+\.(?:World|InverseWorld|ViewProjection|InverseViewProjection|PreviousViewProjection)) \* (new vec4\([^()]*\)|\w+(?:\.\w+)*)/g, 'mul($1, $2)');
  // lerp (HLSL) and mix (MSL) take the same type in every argument: a single number becomes a vector
  if (style === 'hlsl' || style === 'msl') out = eachCall(out, 'mix', ([x, y, t], all, above) => { const size = vectorSize(x, above) || vectorSize(y, above); return size && !vectorSize(t, above) ? `mix(${x}, ${y}, new vec${size}(${t}))` : all; });
  for (const [from, to] of Object.entries(FN[style])) out = out.replace(call(from), to);
  for (const [from, to] of Object.entries(TYPES[style])) if (!from.startsWith('sampler')) out = out.replace(new RegExp(word(from).source + '(?!<)', 'g'), to);
  // In Metal "sampler" is an attribute and also a type: the two resource types get a name of their own.
  if (style === 'msl') out = out.replace(/using YotsubaShader\.GlslSyntax\.Resources\.Types;\n/, `using Sampler = YotsubaShader.MslSyntax.Resources.Types.sampler;\nusing Texture = YotsubaShader.MslSyntax.Resources.Types.texture2d<float>;\n${/\bTextureCube\b/.test(out) ? 'using TextureCube = YotsubaShader.MslSyntax.Resources.Types.texturecube<float>;\n' : ''}`);
  return out.replace(/YotsubaShader\.GlslSyntax/g, `YotsubaShader.${NS[style]}Syntax`).replace(/\u200b/g, '');
}

/** Functions whose call changes shape in each style: this is only their name, for a sentence. */
const ALONE = {
  texelFetch: { hlsl: 'Load', msl: 'read', wgsl: 'textureLoad', spirv: 'OpImageFetch' },
  atomicAdd: { hlsl: 'InterlockedAdd', spirv: 'OpAtomicIAdd' },
  textureGrad: { hlsl: 'SampleGrad', msl: 'gradient2d', wgsl: 'textureSampleGrad', spirv: 'OpImageSampleExplicitLod' },
  'pow(1 - dot, 5)': { spirv: 'Pow(1 - OpDot, 5)' },
};

/** `code` inside the text: also the bare name of a function (`mix`) or of a type */
export function inlineToStyle(code, style, lang) {
  if (style === 'glsl') return code;
  if (code === 'GLSL') return NAMES[style];
  if (ALONE[code]?.[style]) return ALONE[code][style];
  if (FN[style][code]) return FN[style][code];
  if (BUILTIN[code]) return BUILTIN[code][style];
  if (/^layout_local_size(\(.*\))?$/.test(code)) return groupSize(/\((.*)\)/.exec(code)?.[1] ?? '', style, lang).replace(/\(.*\)$/, (x) => (code.includes('(') ? x : ''));
  const bare = /^(uniform, )?layout\((\d+), (\d+)\)$/.exec(code);
  if (bare) return ATTR[style].uniform(bare[3], bare[2]).replace(/^(cbuffer|constant|uniform|Uniform), /, bare[1] ? '$&' : '');
  return toStyle(code, style, lang);
}

/** The text of an animation: ⟦fract⟧ is a function name inside a sentence; calls, types and attributes change by themselves. */
export function shownToStyle(text, style, lang) {
  const out = text.replace(/⟦([^⟧]+)⟧/g, (_, w) => inlineToStyle(w, style, lang));
  return inlineToStyle(out, style, lang).replace(/<float>/g, '&lt;float&gt;');
}

/** One <span data-s="hlsl msl"> per different version; plain when all are the same. learn.css shows the ones of the chosen style. */
export function variants(make) {
  const groups = new Map();
  for (const style of STYLE_ORDER) { const html = make(style); groups.set(html, [...(groups.get(html) ?? []), style]); }
  return groups.size === 1 ? [...groups.keys()][0] : [...groups].map(([html, styles]) => `<span data-s="${styles.join(' ')}">${html}</span>`).join('');
}

/** The article as a reader of one style sees it: without the spans of the other styles. */
export function onlyStyle(html, style) {
  let out = '', depth = 0; // depth > 0: inside a hidden span
  for (const [part] of html.matchAll(/<[^>]+>|[^<]+/g)) {
    if (depth) { if (/^<span\b/.test(part)) depth++; else if (part === '</span>') depth--; continue; }
    const of = /^<span data-s="([^"]+)">$/.exec(part);
    if (of && !of[1].split(' ').includes(style)) { depth = 1; continue; }
    out += part;
  }
  return out;
}
