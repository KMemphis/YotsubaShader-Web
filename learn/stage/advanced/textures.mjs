// Stage of "A model with several textures": the texture as a table, the three maps, the two colour conversions and masks taken from a map.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const V = { color: 'return raw(texture(tCol,U).rgb);', normal: 'return raw(texture(tNor,U).rgb);', rough: 'return raw(vec3(rough()));', metal: 'return raw(vec3(metal()));' };
const dr = (frag, x = {}) => model('dragon', { w: 38, h: 28, spin: 0.15, views: [{ frag }], ...x });
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('A model with several textures', 'Un modelo con varias texturas'),
    model('dragon', { w: 74, h: 56, views: [{ frag: 'float d=max(dot(G,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' }, { at: '#2', fx: 'real', d: 1.2 }] }),
    say('One value for each pixel: a <b>texture</b>', 'Un dato para cada pixel: una <b>textura</b>', '#3.2'),
  ] },
  { id: 'table', from: '#4', items: [
    kick('A table of numbers', 'Una tabla de números'),
    { k: 'plane', w: 46, h: 34, aspect: 1, tex: 'dragon', params: { A: [0, ['#5.1', 1, 1.4]], B: [0, ['#5.1~0.4', 1, 0.6]] }, frag: 'vec2 g=mix(vec2(420.),vec2(12.),A),q=(floor(U*g)+.5)/g,f=fract(U*g);vec3 c=texture(tCol,mix(U,q,step(.02,A))*.5+.25).rgb;float l=mix(1.,step(.04,f.x)*step(.04,f.y),A);vec2 k=floor(U*12.);float on=step(abs(k.x-7.)+abs(k.y-6.),.1);return raw(c*l*mix(1.,mix(.3,1.,on),B));' },
    { k: 'flow', aspect: 3.2, h: 18, at: '#5.1', nodes: [{ id: 'u', x: 15, y: 50, at: '#5.1', t: 'uv', sub: '0.61, 0.54' }, { id: 't', x: 45, y: 50, at: '#5.1~0.3', cls: 'accent', t: L('texture', 'textura') }, { id: 'n', x: 82, y: 50, at: '#5.1~0.6', cls: 's-mono', t: 'X Y Z W' }], edges: [{ a: 'u', b: 't', at: '#5.1~0.3' }, { a: 't', b: 'n', at: '#5.1~0.6', dot: 'pink' }] },
    say('A color, or any other value', 'Un color, o cualquier otro dato', '#5.2'),
  ] },
  { id: 'maps', from: '#6', items: [
    kick('Three textures, four values', 'Tres texturas, cuatro datos'),
    { k: 'row', items: [dr(V.color, { at: '#6', cap: L('color', 'color') }), dr(V.normal, { at: '#6~0.4', cap: L('normals', 'normales') })] },
    { k: 'row', items: [dr(V.rough, { at: '#7', cap: L('roughness', 'rugosidad') }), model('sword', { w: 38, h: 28, spin: 0.15, views: [{ frag: V.metal }], at: '#7.1', cap: L('metal: 0 or 1', 'metal: 0 o 1') })] },
  ] },
  { id: 'color', from: '#8', items: [
    kick('Two color conversions', 'Dos conversiones de color'),
    { k: 'flow', aspect: 2.3, h: 26, nodes: [{ id: 'i', x: 14, y: 50, at: '#9.1', t: L('Image', 'Imagen') }, { id: 'l', x: 50, y: 50, at: '#9.1~0.5', cls: 'accent', t: L('Light', 'Luz'), sub: L('calculate here', 'aquí se calcula') }, { id: 's', x: 87, y: 50, at: '#10.1', t: L('Screen', 'Pantalla') }], edges: [{ a: 'i', b: 'l', at: '#9.1~0.5', label: L('ToLight', 'ALuz'), ly: -24 }, { a: 'l', b: 's', at: '#10.1', label: L('ToScreen', 'APantalla'), ly: -24, dot: 'pink' }] },
    { k: 'graph', w: 84, h: 36, aspect: 1.9, at: '#10.1', x: [0, 6], tx: [0, 1, 2, 4, 6], curves: [{ f: 'min(x,1)', at: '#10.1', color: 'dim', dash: true }, { f: '(x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14)', at: '#10.2' }], probe: { at: '#10.2', curve: 1, x: [0.3, ['#10.2~0.4', 5, 3]] }, strip: '#10.2' },
    slot(say('More light than 1, and still not a white spot', 'Más luz que 1, y no es una mancha blanca', '#10.2~0.6', { out: '#11' }), say('Normals, roughness, metal: <b>no conversion</b>', 'Normales, rugosidad, metal: <b>sin conversión</b>', '#11')),
  ] },
  { id: 'base', from: '#12', items: [
    { k: 'code', type: '#13', cls: 's-small', cps: 80, code: L(cs('Model.cs', 'public abstract class Model : Scene\n{\n    [layout(0, 2)] protected sampler2D ColorMap;\n    [layout(0, 3)] protected sampler2D NormalMap;\n    [layout(0, 4)] protected sampler2D RoughnessMetalMap;\n\n    protected float ReadRoughness(vec2 uv) =>\n        max(texture(RoughnessMetalMap, uv).Y, 0.05f);\n}'), cs('Modelo.cs', 'public abstract class Modelo : Escena\n{\n    [layout(0, 2)] protected sampler2D MapaColor;\n    [layout(0, 3)] protected sampler2D MapaNormal;\n    [layout(0, 4)] protected sampler2D MapaRugosidadMetal;\n\n    protected float LeerRugosidad(vec2 uv) =>\n        max(texture(MapaRugosidadMetal, uv).Y, 0.05f);\n}')), hl: [{ at: '#13.1', until: '#14', lines: [0] }, { at: '#14', until: '#15', lines: [2, 3, 4] }, { at: '#15', lines: [6, 7] }] },
    { k: 'rows', cols: '1fr 2fr', w: 78, rows: [{ at: '#14', c: [{ style: { hlsl: 'b0', default: '0' } }, L('Data', 'Datos')] }, { at: '#14~0.5', c: [{ style: { hlsl: 'b1', default: '1' } }, L('free, for the settings', 'libre, para los ajustes')] }, { at: '#14~0.2', c: [{ style: { hlsl: 't0, t1, t2', default: '2, 3, 4' } }, L('textures', 'texturas')] }] },
    say('Never 0: later we divide by it', 'Nunca 0: después se divide entre ese número', '#15.1'),
  ] },
  { id: 'see', from: '#16', items: [
    clip('textures', [['#17', 0], ['#18', 'choose'], ['#18~0.4', 'Model'], ['#18~0.7', 'slide'], ['#21', 'Textures']]),
    { k: 'rows', cols: '1.4fr 1fr', w: 80, rows: [{ at: '#21.1', c: [L('NormalMap', 'MapaNormal'), L('contains “Norm”', 'contiene «Norm»')] }, { at: '#21.1~0.6', c: [L('RoughnessMetalMap', 'MapaRugosidadMetal'), L('contains “Rough”', 'contiene «Metal»')] }] },
  ] },
  { id: 'reason', from: '#22', items: [
    kick('A texture is a value for anything', 'Una textura sirve para cualquier cosa'),
    slot(    model('dragon', { w: 74, h: 56, spin: 0.15, at: 0, out: '#24', views: [{ frag: V.rough }] }), model('sword', { w: 74, h: 56, spin: 0.15, at: '#24', out: '#25', views: [{ frag: V.metal }, { at: '#24.1', frag: 'return lit(nrm(1.))*.5+vec3(1.,.6,.15)*metal()*(1.6+sin(T*3.)*.8);' }] }), model('dragon', { w: 74, h: 56, spin: 0.15, at: '#25', views: [{ frag: 'vec3 c=texture(tCol,U).rgb;return grey(sat((c.b-c.r)*2.));' }, { at: '#26', frag: 'vec3 c=texture(tCol,U).rgb;float m=sat((c.b-c.r)*2.);return lit(nrm(1.))+vec3(.15,.6,1.)*m*(1.+sin(L.y*8.-T*4.))*2.;' }] })),
    slot({ k: 'row', at: '#24', out: '#25', items: [mono('#24', L('effect * ReadMetal(uv)', 'efecto * LeerMetal(uv)'))] }, mono('#25', L('blue - red', 'azul - rojo'), { out: '#26' }), say('The effect follows the details of the model', 'El efecto respeta los detalles del modelo', '#26')),
  ] },
  { id: 'try', from: '#27', items: [
    kick('Challenges', 'Retos'),
    model('dragon', { w: 74, h: 56, spin: 0.12, views: [{ fx: 'real' }, { at: '#28', frag: 'vec3 c=texture(tCol,U).rgb;return raw(c*smoothstep(.08,.2,c.b-c.r));' }, { at: '#29', frag: 'return raw(mix(vec3(.15,.35,1.),vec3(1.,.2,.2),smoothstep(.2,.8,rough())));' }, { at: '#30', frag: 'vec3 c=texture(tCol,U).rgb;float g=smoothstep(.06,.22,min(c.r,c.g)-c.b);return pbr(nrm(1.),mix(col(),vec3(.05,.9,.55)*(c.r+.2),g),rough(),metal());' }], cap: [{ at: 0, text: '&nbsp;' }, { at: '#28', text: L('Only the blue parts', 'Solo las partes azules') }, { at: '#29', text: L('Rough red, smooth blue', 'Áspero en rojo, liso en azul') }, { at: '#30', text: L('Golden parts with another color', 'Partes doradas con otro color') }] }),
  ] },
];
