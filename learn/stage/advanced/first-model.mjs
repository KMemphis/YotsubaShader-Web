// Stage of "A model on screen": points, triangles, normals, UV, the two matrices and the normal seen as a colour.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const HAIR = { points: true, inst: 10, size: '2.4', vert: 'if(gl_VertexID%41!=0)p=vec3(1e3);p+=n*(.13*i/9.*A);X.x=i/9.;', frag: 'return mix(vec3(.9,.25,.5),vec3(1.4,.9,1.1),X.x);' };
const PTS = 'return mix(vec3(.75,.35,.55),vec3(.3,.75,.7),L.y*.5+.5);';
const CLAY = 'float d=max(dot(G,Lt),0.);return vec3(.2,.19,.23)*(d*1.1+.2);';
const half = (at, v) => ({ k: 'model', geo: 'dragon', w: 26, h: 26, spin: 0, ...v, at });
export default [
  { id: 'goal', from: '#0', items: [
    kick('A model on screen', 'Un modelo en pantalla'),
    model('dragon', { w: 64, views: [{ frag: CLAY }, { at: '#2.1~0.3', fx: 'normals', d: 1 }] }),
    { k: 'rows', cols: '2em 1fr', w: 74, rows: [{ at: '#3.2', c: ['1', L('What data the model brings', 'Qué datos trae el modelo')] }, { at: '#3.2~0.45', c: ['2', L('How each point reaches the screen', 'Cómo llega cada punto a la pantalla')] }] },
  ] },
  { id: 'data', from: '#4', items: [
    kick('The data of a model', 'Los datos de un modelo'),
    model('dragon', { w: 74, h: 56, spin: 0.12, cam: { yaw: 0.4, dist: [4.9, ['#5.0~0.55', 0.95, 2], ['#6', 1.5, 1.5], ['#7.1', 2.6, 1.6], ['#8', 4.9, 1.6]], y: [0, ['#5.0~0.55', 0.3, 2], ['#8', 0, 1.6]] }, params: { A: [0, ['#7', 1, 1]] }, layers: [
      { points: true, size: '2.6', frag: PTS, out: '#7.1' },
      { frag: 'return vec3(.012,.012,.02);', at: '#5.0~0.6', out: '#7' }, { wire: true, vert: 'p+=n*.002;', frag: 'return vec3(.6,.4,.85);', at: '#5.0~0.6', out: '#7' },
      { frag: CLAY, at: '#7', out: '#8.1' }, { ...HAIR, at: '#7', out: '#8' },
      { views: [{ frag: 'return raw(vec3(U,0.)*.8);' }, { at: '#8.1~0.5', frag: 'return raw(texture(tCol,U).rgb);' }], at: '#8' } ] }),
    slot(
      say('Points joined in <b>triangles</b>. Each point is a <b>vertex</b>', 'Puntos unidos en <b>triángulos</b>. Cada punto es un <b>vértice</b>', '#5.0~0.5', { out: '#6' }),
      { k: 'rows', cols: '1fr 2fr', w: 80, at: '#6', cls: '', rows: [
        { at: '#6', c: ['Position', L('its place: X, Y, Z', 'su lugar: X, Y, Z')], hl: [['#6', '#7']] },
        { at: '#7', c: ['Normal', L('where the surface looks', 'hacia dónde mira la superficie')], hl: [['#7', '#8']] },
        { at: '#8', c: ['Uv', L('its place on the texture', 'su lugar en la textura')], hl: [['#8']] } ] } ),
  ] },
  { id: 'structs', from: '#9', items: [
    slot(
      { k: 'flow', aspect: 1.05, h: 66, out: '#11', nodes: [
        { id: 'm', x: 50, y: 7, at: '#9', t: L('The model', 'El modelo') },
        { id: 'v', x: 50, y: 38, at: '#10.0', cls: 's-mono', t: 'Vertex' }, { id: 's', x: 86, y: 54, at: '#10.2~0.5', cls: 's-mono', t: 'gl_Position', sub: L('for the GPU', 'para la GPU') },
        { id: 'f', x: 50, y: 70, at: '#10.2', cls: 's-mono', t: 'Fragment' }, { id: 'c', x: 50, y: 95, at: '#10.2~0.9', t: L('The color', 'El color') },
      ], edges: [{ a: 'm', b: 'v', at: '#10.0', label: L('Vertex in: <b>Vertice</b>', 'Entra: <b>Vertice</b>'), lx: 0, dot: 'pink' }, { a: 'v', b: 'f', at: '#10.1', label: L('Out: <b>Pixel</b>', 'Sale: <b>Pixel</b>'), lx: -20 }, { a: 'v', b: 's', at: '#10.2~0.5', dot: 'violet' }, { a: 'f', b: 'c', at: '#10.2~0.9' }] },
      { k: 'rows', cols: '1.1fr 1.5fr', w: 84, at: '#11', head: [L('SceneData', 'DatosEscena'), L('The Shader Viewer fills it in', 'Lo rellena el Shader Viewer')], rows: [
        { at: '#11.2', c: ['World', L('where the model is and how it is turned', 'dónde está el modelo y cómo está girado')] }, { at: '#11.2~0.2', c: ['InverseWorld', L('the opposite step', 'el paso contrario')] }, { at: '#11.2~0.4', c: ['ViewProjection', L('from the world to the screen', 'del mundo a la pantalla')] }, { at: '#11.2~0.6', c: ['CameraPosition', L('where the camera is', 'dónde está la cámara')] }, { at: '#11.2~0.8', c: ['Time', L('seconds', 'segundos')] } ] } ),
  ] },
  { id: 'matrix', from: '#12', items: [
    kick('From the model to the screen', 'Del modelo a la pantalla'),
    { k: 'flow', aspect: 0.98, h: 70, nodes: [
      { id: 'a', x: 26, y: 20, w: 36, at: '#13.0', item: half('#13.0', { views: [{ frag: CLAY }], cam: { yaw: 0, pitch: 0.12, dist: 5.4 } }) }, { id: 'at', x: 74, y: 20, at: '#13.0~0.5', t: '( 0.4, 0.8, 0.1 )', sub: L('from its own center', 'desde su propio centro'), cls: 's-mono' },
      { id: 'b', x: 26, y: 53, w: 36, at: '#15', item: half('#15', { layers: [{ frag: CLAY, place: 'float q=A;P=mat3(cos(q),0.,-sin(q),0.,1.,0.,sin(q),0.,cos(q))*P+vec3(A*.9,0.,0.);' }], params: { A: [0, ['#15~0.4', 0.8, 1.6]] }, cam: { yaw: 0, pitch: 0.12, dist: 5.4 } }) }, { id: 'bt', x: 74, y: 53, at: '#15.1', t: '( 1.1, 0.8, -0.2 )', sub: L('in the world', 'en el mundo'), cls: 's-mono' },
      { id: 'c', x: 26, y: 86, w: 36, at: '#16', item: half('#16', { layers: [{ frag: CLAY, place: 'float q=.8;P=mat3(cos(q),0.,-sin(q),0.,1.,0.,sin(q),0.,cos(q))*P+vec3(.72,0.,0.);' }], cam: { yaw: [0, ['#16~0.3', -0.5, 2]], pitch: [0.12, ['#16~0.3', 0.4, 2]], dist: 5.4 } }) }, { id: 'ct', x: 74, y: 86, at: '#16~0.5', t: '( 0.35, 0.52 )', sub: L('on the screen', 'en la pantalla'), cls: 's-mono' },
    ], edges: [{ a: 'at', b: 'bt', at: '#15', label: '<b>World</b>', lx: 0 }, { a: 'bt', b: 'ct', at: '#16', label: '<b>ViewProjection</b>', dot: 'violet' }] },
    say('A matrix changes one point into another', 'Una matriz cambia un punto por otro', '#14.0'),
  ] },
  { id: 'fourth', from: '#17', items: [
    kick('The fourth number', 'El cuarto número'),
    { k: 'vec', w: 76, h: 28, aspect: 2, surf: false, o: [0.25, 0.7], at: '#18', arrows: [{ name: '1f', ang: 90, len: 0.02, pt: true, color: 'pink', from: [[0, ['#18~0.4', 0.46, 1.6]], [0, ['#18~0.4', -0.28, 1.6]]], at: '#18' }, { ang: 31, len: 1.62, color: 'dim', dash: true, at: '#18~0.4' }] },
    say('<b>1f</b>: a place. It moves and turns', '<b>1f</b>: un lugar. Se mueve y gira', '#18'),
    { k: 'vec', w: 76, h: 28, aspect: 2, surf: false, o: [0.5, 0.85], at: '#19', arrows: [{ name: '0f', ang: [100, ['#19~0.5', 45, 1.6]], len: 1.1, color: 'mint', at: '#19', pt: true }] },
    say('<b>0f</b>: a direction. It only turns', '<b>0f</b>: una dirección. Solo gira', '#19'),
  ] },
  { id: 'shader', from: '#21', items: [
    { k: 'code', cls: 's-small', type: '#21', cps: 90, code: L(cs('Normals.cs', `[ShaderStage(Stage.Vertex)]
public Pixel Vertex(Vertice vertice)
{
    vec4 world = Data.World * new vec4(vertice.Position, 1f);
    pixel.Screen = Data.ViewProjection * world;
    …
}

[ShaderStage(Stage.Fragment)]
public vec4 Fragment(PixelIn pixel)
{
    vec3 n = normalize(pixel.Normal);
    return new vec4(n * 0.5f + 0.5f, 1f);
}`.replace(/vertice/g, 'vertex').replace('Vertice', 'VertexIn')), cs('Normales.cs', `[ShaderStage(Stage.Vertex)]
public Pixel Vertex(Vertice vertice)
{
    vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);
    pixel.Pantalla = Datos.ViewProjection * mundo;
    …
}

[ShaderStage(Stage.Fragment)]
public vec4 Fragment(PixelIn pixel)
{
    vec3 n = normalize(pixel.Normal);
    return new vec4(n * 0.5f + 0.5f, 1f);
}`)), hl: [{ at: '#24', lines: [12] }] },
  ] },
  { id: 'color', from: '#25', items: [
    kick('A number seen as a color', 'Un número visto como color'),
    { k: 'rows', cls: 'mono', cols: '1fr 1fr 1fr', w: 70, head: [L('normal', 'normal'), '× 0.5', '+ 0.5'], rows: [['-1', '-0.5', '0'], ['0', '0', '0.5'], ['1', '0.5', '1']].map((r, i) => ({ at: '#25.0', c: [r[0], { t: r[1], at: `#25.2~${0.4 + i * 0.1}` }, { t: r[2], at: `#25.2~${0.7 + i * 0.1}` }] })) },
    model('dragon', { w: 52, h: 42, at: '#25.1', views: [{ fx: 'normals' }, { at: '#26.0', frag: 'return raw(vec3(G.x*.5+.5,0.,0.));' }, { at: '#26.0~0.4', frag: 'return raw(vec3(0.,G.y*.5+.5,0.));' }, { at: '#26.0~0.75', frag: 'return raw(vec3(0.,0.,G.z*.5+.5));' }, { at: '#26.1', frag: 'return raw(mix(vec3(.13),vec3(.2,1.,.35),smoothstep(.45,.85,G.y)));' }],
      cap: [{ at: '#25.1', text: L('X, Y and Z', 'X, Y y Z') }, { at: '#26.0', text: L('X is the red', 'X es el rojo') }, { at: '#26.0~0.4', text: L('Y is the green', 'Y es el verde') }, { at: '#26.0~0.75', text: L('Z is the blue', 'Z es el azul') }, { at: '#26.1', text: L('Very green: it looks up', 'Muy verde: mira hacia arriba') }] }),
  ] },
  { id: 'see', from: '#27', items: [
    slot(
      clip('model', [['#28', 'choose'], ['#29', 'drop'], ['#30', 'turn'], ['#30~0.6', 'wheel']], { out: '#33' }),
      clip('views', [['#33~0.1', 'click'], ['#33~0.35', 'click@1'], ['#33.1', 'click@2']], { at: '#33' }) ),
  ] },
  { id: 'try', from: '#35', items: [
    kick('Challenges', 'Retos'),
    model('dragon', { w: 66, h: 56, params: { A: [1, ['#38', 1.5, 1.8]] }, layers: [{ vert: 'p*=A;', views: [{ frag: 'return raw(L*.5+.5);' }, { at: '#37', frag: 'return raw(vec3(U,0.)*.8);' }, { at: '#38', fx: 'normals' }] }] }),
    slot(say('The <b>position</b> as a color', 'La <b>posición</b> como color', '#36', { out: '#37' }), say('The <b>UV</b> as a color', 'Las <b>UV</b> como color', '#37', { out: '#38' }), say('Position × 1.5', 'Posición × 1.5', '#38')),
  ] },
];
