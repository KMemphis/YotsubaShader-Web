// Stage of "Write only the stages": what is repeated, the base class, the short shader and the tree of classes.
import { L, cs, kick, say, slot, row } from '../../lib/stage-kit.mjs';
const box = (id, x, y, t, at, x2 = {}) => ({ id, x, y, at, t, cls: 's-mono', ...x2 });
export default [
  { id: 'repeat', from: '#0', items: [
    kick('The same lines in every file', 'Las mismas líneas en cada archivo'),
    { k: 'flow', aspect: 1.9, h: 30, nodes: [
      { id: 'a', x: 17, y: 50, at: '#3', t: L('Normals', 'Normales'), sub: L('Data<br>Place', 'Datos<br>Colocar') }, { id: 'b', x: 50, y: 50, at: '#3.1', t: L('BasicLight', 'LuzBasica'), sub: L('Data<br>Place', 'Datos<br>Colocar') }, { id: 'c', x: 83, y: 50, at: '#3.2', t: L('Workshop', 'Taller'), sub: L('Data<br>Place', 'Datos<br>Colocar') } ], edges: [] },
    { k: 'html', at: '#3.3', html: `<div class="s-files">${'<i></i>'.repeat(20)}</div>` },
    say('One change: <b>20 files</b> to correct', 'Un cambio: <b>20 archivos</b> que corregir', '#3.3~0.6'),
  ] },
  { id: 'base', from: '#4', items: [
    kick('Inheritance', 'La herencia'),
    { k: 'flow', aspect: 1.5, h: 46, nodes: [
      box('b', 50, 16, L('Scene', 'Escena'), '#4.1', { sub: L('base class: Data, Place, directions', 'clase base: Datos, Colocar, direcciones'), hl: [['#4.2', '#6']] }),
      box('n', 50, 82, L('Normals', 'Normales'), '#6', { sub: L('adds only what is missing', 'solo añade lo que le falta'), hl: [['#6.1', '#7']] }),
    ], edges: [{ a: 'b', b: 'n', at: '#6.1', label: L('fields and methods', 'campos y métodos') }] },
    { k: 'code', at: '#7', type: '#7', code: L(cs('Normals.cs', 'public class Normals : Scene'), cs('Normales.cs', 'public class Normales : Escena')) },
    say('<b>protected</b>: Normals can use it', '<b>protected</b>: Normales puede usarlo', '#7.1', { text: L('<b>protected</b>: Normals can use it', '<b>protected</b>: Normales puede usarlo') }),
  ] },
  { id: 'scene', from: '#8', items: [
    kick('Inside the base class', 'Dentro de la clase base'),
    { k: 'rows', cols: '1fr 1.35fr', w: 84, rows: [
      { at: '#11', c: [L('Data', 'Datos'), L('the uniform buffer, declared once', 'el buffer uniforme, una sola vez')], hl: [['#11', '#12']] },
      { at: '#12', c: [L('Place', 'Colocar'), L('takes a vertex to the screen', 'lleva un vértice a la pantalla')], hl: [['#12', '#13']] },
      { at: '#13', c: [L('ToCamera, ToLightSource', 'HaciaLaCamara, HaciaLaLuz'), L('give directions', 'dan direcciones')], hl: [['#13', '#14']] },
      { at: '#14', c: [L('Three', 'Tres'), L('the first three numbers of a ⟦vec4⟧', 'los tres primeros números de un ⟦vec4⟧')], hl: [['#14', '#15']] },
      { at: '#15', c: [L('Saturate', 'Saturar'), L('keeps a number between 0 and 1', 'deja un número entre 0 y 1')], hl: [['#15', '#16']] } ] },
    slot(
      { k: 'vec', at: '#13.1', out: '#14', w: 70, h: 26, aspect: 2.3, surf: false, o: [0.45, 0.8], arrows: [{ name: L('point', 'punto'), ang: 0, len: 0.02, pt: true, color: 'pink', mono: false, from: [0, 0], at: '#13.1' }, { name: L('camera − point', 'cámara − punto'), ang: 25, len: [2.1, ['#13.2', 1, 1.4]], color: 'mint', at: '#13.1~0.5', end: 'eye', mono: false, side: -1 }] },
      { k: 'row', at: '#16', items: [{ k: 'word', cls: 's-mono s-accent', text: 'abstract' }, { k: 'text', text: L('it is not used alone, so it is not in the list', 'no se usa sola, así que no sale en la lista') }] }),
  ] },
  { id: 'short', from: '#17', items: [
    { k: 'morph', at: '#17', morph: '#19.1', cls: 's-small', dur: 1.8, from: L(cs('Normals.cs', `public class Normals
{
    [uniform, layout(0, 0)]
    protected SceneData Data;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertex vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);
        pixel.Screen = Data.ViewProjection * world;
        …
    }

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment(PixelIn pixel)
    {
        …
    }
}`), cs('Normales.cs', `public class Normales
{
    [uniform, layout(0, 0)]
    protected DatosEscena Datos;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);
        pixel.Pantalla = Datos.ViewProjection * mundo;
        …
    }

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment(PixelIn pixel)
    {
        …
    }
}`)), to: L(cs('Normals.cs', `public class Normals : Scene
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertex vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment(PixelIn pixel)
    {
        …
    }
}`), cs('Normales.cs', `public class Normales : Escena
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment(PixelIn pixel)
    {
        …
    }
}`)), hl: [{ at: '#19.2~0.3', lines: [2, 3, 8, 9] }] },
    say('Same image, shorter file', 'La misma imagen, un archivo más corto', '#19'),
  ] },
  { id: 'compile', from: '#20', items: [
    kick('What the compiler does', 'Qué hace el compilador'),
    { k: 'flow', aspect: 1.35, h: 56, nodes: [
      box('e', 24, 18, L('Scene', 'Escena'), '#21', { sub: L('first', 'primero'), hl: [['#21.1~0', '#21.1~0.5']] }), box('n', 76, 18, L('Normals', 'Normales'), '#21', { sub: L('then', 'después'), hl: [['#21.1~0.5', '#21.2']] }),
      { id: 'c', x: 50, y: 56, at: '#21.2', cls: 'accent', t: L('One complete shader', 'Un shader completo') }, { id: 'g', x: 50, y: 90, at: '#21.3', t: L('The game', 'El juego'), sub: L('no difference, no cost', 'sin diferencia y sin coste') },
    ], edges: [{ a: 'e', b: 'c', at: '#21.1~0.2' }, { a: 'n', b: 'c', at: '#21.1~0.6' }, { a: 'c', b: 'g', at: '#21.3', dot: 'pink' }] },
  ] },
  { id: 'rules', from: '#22', items: [
    kick('Three rules', 'Tres reglas'),
    { k: 'rows', cols: '1.1fr 1fr', w: 82, rows: [
      { at: '#23.1', c: ['layout(0, 0)', L('Data', 'Datos')] }, { at: '#23.2', c: ['layout(0, 1)', L('Settings of the shader', 'Ajustes del shader')] }, { at: '#23.2~0.6', c: [{ style: { hlsl: 'register("t0")…', msl: 'texture(2)…', wgsl: '@binding(2)…', spirv: 'Binding(2)…', default: 'layout(0, 2…)' } }, L('Textures', 'Texturas')] }, { at: '#23.3', c: [{ style: { hlsl: L('Repeated register', 'Register repetido'), default: L('Repeated number', 'Número repetido') } }, L('error YS0302', 'error YS0302')], hl: [['#23.3', '#24']] } ] },
    { k: 'row', at: '#24', items: [{ k: 'word', cls: 's-mono', text: 'Vertex, Fragment' }, { k: 'text', text: L('each shader writes its own', 'cada shader escribe los suyos') }] },
    { k: 'row', at: '#25', items: [{ k: 'word', cls: 's-mono', text: 'virtual', strike: '#25+0.8' }, { k: 'word', cls: 's-mono', text: 'abstract', strike: '#25+1.2' }, { k: 'word', cls: 's-mono', text: 'override', strike: '#25+1.6' }] },
    say('in the code of the shader', 'en el código del shader', '#25~0.6'),
  ] },
  { id: 'tree', from: '#27', items: [
    kick('The tree you will build', 'El árbol que vas a construir'),
    { k: 'flow', aspect: 1.02, h: 70, nodes: [
      box('e', 50, 7, L('Scene', 'Escena'), '#27', { sub: L('buffer, directions', 'buffer, direcciones'), hl: [['#28.1~0.6', '#28.3']] }), box('s', 15, 32, L('Seal, Aura…', 'Sello, Aura…'), '#27~0.2'), box('m', 50, 32, L('Model', 'Modelo'), '#27~0.4', { sub: L('three textures', 'tres texturas'), hl: [['#28.1~0.45', '#28.3']] }), box('p', 85, 32, L('Particle', 'Particula'), '#27~0.5'),
      box('ma', 50, 60, L('Material', 'Material'), '#27~0.6', { sub: L('the light', 'la luz'), hl: [['#28.1', '#28.3']] }), box('r', 86, 60, L('Rise', 'Ascenso'), '#27~0.7'),
      box('d', 14, 90, L('Dissolve', 'Disolver'), '#27~0.8'), box('v', 40, 90, L('Veins', 'Venas'), '#27~0.85'), box('g', 62, 90, L('Galaxy', 'Galaxia'), '#27~0.9'), box('h', 87, 90, L('Ice', 'Hielo'), '#27~0.95', { hl: [['#28']] }),
    ], edges: [['e', 's', 0.2], ['e', 'm', 0.4], ['e', 'p', 0.5], ['m', 'ma', 0.6], ['p', 'r', 0.7], ['ma', 'd', 0.8], ['ma', 'v', 0.85], ['ma', 'g', 0.9], ['ma', 'h', 0.95]].map(([a, b, k]) => ({ a, b, at: `#27~${k}`, run: false })) },
    slot(say('It receives buffer, textures and light', 'Recibe el buffer, las texturas y la luz', '#28.2', { out: '#28.3' }), say('It writes only <b>the ice</b>', 'Solo escribe <b>el hielo</b>', '#28.3')),
  ] },
  { id: 'decide', from: '#29', items: [
    { k: 'flow', aspect: 1.35, h: 58, nodes: [
      { id: 'q', x: 50, y: 14, at: '#30', cls: 'accent', t: L('Does more than one shader need it?', '¿Lo necesita más de un shader?') },
      { id: 's', x: 22, y: 56, at: '#30.2', t: L('Base class', 'Clase base') }, { id: 'n', x: 78, y: 56, at: '#30.3', t: L('That shader', 'Ese shader') },
      { id: 'f', x: 50, y: 90, at: '#30.4~0.4', t: L('Write it here, move it later', 'Escríbela aquí y muévela después') } ],
      edges: [{ a: 'q', b: 's', at: '#30.2', label: L('Yes', 'Sí') }, { a: 'q', b: 'n', at: '#30.3', label: 'No' }, { a: 'n', b: 's', at: '#30.5~0.5', dot: 'pink' }] },
  ] },
  { id: 'try', from: '#31', items: [
    kick('Challenges', 'Retos'),
    { k: 'code', at: '#32', type: '#32', cls: 's-small', cps: 60, code: L(cs('Scene.cs', 'protected static vec3 ViewDirection(vec3 v)\n{\n    return v * 0.5f + 0.5f;\n}'), cs('Escena.cs', 'protected static vec3 VerDireccion(vec3 v)\n{\n    return v * 0.5f + 0.5f;\n}')) },
    { k: 'rows', at: '#33', cls: 'mono', cols: '1fr 1fr', w: 76, rows: [{ at: '#33', c: ['layout(0, 0)', L('Data', 'Datos')] }, { at: '#33~0.5', c: ['layout(0, 0)', L('your field', 'tu campo')], hl: [['#33~0.7']] }] },
    { k: 'word', cls: 's-mono s-bad', text: 'YS0302', at: '#33~0.75' },
  ] },
];
