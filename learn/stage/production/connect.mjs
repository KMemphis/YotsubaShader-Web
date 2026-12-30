// Stage of "Take the passes to your engine". The page has one version per engine: every moment is counted from a cue of the text (#rows+3.1), and the scenes of other engines are left out.
import { L, kick, say, plane, table, lines, need, slot, chain } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const ATTACK = (at, x) => ({ k: 'clip', src: L(PIC + 'en-tu-juego.mp4', PIC + 'en-tu-juego.mp4'), len: L(8.8, 8.8), cues: L([[at, 0]], [[at, 0]]), ...x });
// A picture stored by rows: a sky, a floor and a crystal. A: how many rows are written; B: turned over.
const SCENE = 'vec2 p=vec2(v.x,v.y);vec3 s=mix(vec3(.95,.55,.3),vec3(.35,.25,.5),p.y);vec3 c=p.y>.4?s:mix(vec3(.22,.16,.2),vec3(.42,.3,.3),p.y*2.5);float d=abs(p.x-.5)*2.6+abs(p.y-.62)*1.5;c=mix(c,mix(vec3(.45,.3,.95),vec3(.85,.75,1.),p.y),step(d,.36));float r=length(vec2((p.x-.5)*1.,(p.y-.2)*2.6));c+=vec3(.6,.4,1.)*smoothstep(.05,.0,abs(r-.34));';
const ROWS = `vec2 v=U;v.y=mix(v.y,1.-v.y,step(.5,B));${SCENE}float n=12.;float row=floor((1.-U.y)*n);float line=step(.93,fract((1.-U.y)*n));vec3 dark=vec3(.06,.06,.1);c=mix(dark,c,step(row+.5,A));c=mix(c,vec3(.02),line*.7);c=mix(c,vec3(1.),step(abs(row+.5-A+.5),.5)*.25*step(A,11.9));return raw(c);`;
export default [
  { id: 'intro', from: '#0', items: [
    { k: 'title', text: L('Take the passes<br>to your engine', 'Lleva los pases<br>a tu motor') },
    ATTACK('#1', { at: '#1', w: 90 }),
    lines(['#intro+0', 'The attack works in the viewer', 'El ataque funciona en el visor'], ['#intro+0.3', 'In your game, your code does that work', 'En tu juego, ese trabajo lo hace tu código'], ['#intro+2', 'The code for your engine', 'El código para tu motor'], ['#intro+2.2', 'The list of passes is the same in all of them', 'La lista de pases es la misma en todos']),
  ] },
  { id: 'questions', items: [
    kick('What is a pass without buttons?', '¿Qué es un pase sin botones?'),
    table('2em 1.1fr 1.2fr', [
      ['#questions+2', '1', ['Which shader?', '¿Qué shader?'], ['a compiled file', 'un archivo compilado']],
      ['#questions+2+0.5', '2', ['Where does it draw?', '¿Dónde dibuja?'], ['an image or the window', 'una imagen o la ventana']],
      ['#questions+2+1', '3', ['What size?', '¿Qué tamaño?'], ['you choose it', 'lo eliges tú']],
      ['#questions+2+1.5', '4', ['What does a pixel store?', '¿Qué guarda un pixel?'], ['16 bits with decimals', '16 bits con decimales']],
      ['#questions+2+2', '5', ['Which images?', '¿Qué imágenes?'], ['from other passes', 'de otros pases']],
      ['#questions+2+2.5', '6', ['Which values?', '¿Qué valores?'], ['numbers, every frame', 'números, cada fotograma']],
      ['#questions+2+3', '7', ['Which shape?', '¿Qué forma?'], ['one triangle', 'un triángulo']]]),
    lines(['#questions+1.1', 'Each shader in its order, with its data', 'Cada shader en su orden, con sus datos'], ['#questions+3', 'Answer all seven: the pass looks the same', 'Responde a las siete: el pase sale igual'], ['#questions+3.1', 'Other words, the same questions', 'Otras palabras, las mismas preguntas']),
  ] },
  { id: 'passes', items: [
    kick('Twelve passes', 'Doce pases'),
    { k: 'img', src: L(PIC + 'en/passes.jpg', PIC + 'es/pases.jpg'), w: 98, at: '#passes+1' },
    lines(['#passes+1', 'The images at second 3.36', 'Las imágenes en el segundo 3.36'], ['#passes+3.1', '<b>TestScene</b>: a courtyard and a crystal', '<b>Escenario</b>: un patio y un cristal'], ['#passes+3.3', 'It takes the place of your game', 'Ocupa el lugar de tu juego'], ['#passes+5', 'RGB: the <b>light</b>', 'RGB: la <b>luz</b>'], ['#passes+6', 'Alpha: the <b>distance</b>', 'Alfa: la <b>distancia</b>'], ['#passes+7', 'In chapter 26, your own scene', 'En el capítulo 26, tu propia escena']),
  ] },
  { id: 'project', items: [
    kick('First, run it', 'Primero, ejecútalo'),
    chain('#project+2', ['#project+2', 'download', 'descargar'], ['#project+2.2', 'compile', 'compilar'], ['#project+2.2~0.7', 'run', 'ejecutar']),
    ATTACK('#keys', { at: '#project+2.2', w: 58 }),
    table('1fr 2.2fr', [['#keys', ['Space', 'Espacio'], ['launch the attack', 'lanzar el ataque']], ['#keys+0.1', 'P', ['stop and go on', 'parar y seguir']], ['#keys+0.1~0.5', 'I', ['the moment of impact', 'el momento del impacto']], ['#keys+0.1~0.9', '← →', ['0.05 seconds', '0.05 segundos']]]),
  ] },
  { id: 'rows', items: [
    kick('Which row is first?', '¿Qué fila es la primera?'),
    plane('#rows+1.1', ROWS, { w: 74, h: 38, params: { A: [0, ['#rows+1.1', 12, 3.4]], B: [0, ['#rows+3.2', 1, 0.2], ['#rows+4', 0, 0.2]] } }),
    slot(
      table('1.7fr 1fr', [['#rows+1.3', 'Direct3D, Metal, Vulkan, WebGPU', ['the top one', 'la de arriba']], ['#rows+1.3+0.8', 'OpenGL', ['the bottom one', 'la de abajo']]], { out: '#rows+3' }),
      table('1fr 1.8fr', [['#rows+3', ['An image', 'Una imagen'], ['write at 0, read at 0', 'escribe en 0, lee en 0']], ['#rows+4', ['The window', 'La ventana'], ['the top goes at the top', 'lo de arriba, arriba']]], { at: '#rows+3', lit: true })),
    lines(['#rows+1', 'A list of rows', 'Una lista de filas'], ['#rows+2', 'The viewer took care of this', 'El visor se ocupaba de esto'], ['#rows+3.2', 'Otherwise, each pass turns it over', 'Si no, cada pase le da la vuelta'], ['#rows+5.1', '<b>Rows</b> and <b>Window</b>: two signs', '<b>Filas</b> y <b>Ventana</b>: dos signos']),
  ] },
  { id: 'other', items: [
    kick('In an engine you do not know', 'En un motor que no conoces'),
    plane('#other+0.2', `vec2 v=U;v.y=mix(v.y,1.-v.y,A);${SCENE}return raw(c);`, { w: 74, h: 38, params: { A: [1, ['#other+0.2~0.8', 0, 0.35]] } }),
    need(['#other+0.2', ['Upside down?', '¿Del revés?'], ['change Window', 'cambia Ventana']], ['#other+0.3', ['It does not match?', '¿No coincide?'], ['change Rows', 'cambia Filas']]),
  ] },
  { id: 'u_changes', items: [
    kick('Three changes for Unity', 'Tres cambios para Unity'),
    slot(
      table('1fr 1.6fr', [['#u_changes+1.3', ['row X', 'fila X'], 'dot(x, v)'], ['#u_changes+2', ['row Y', 'fila Y'], 'dot(y, v)'], ['#u_changes+2+0.6', ['row Z', 'fila Z'], 'dot(z, v)'], ['#u_changes+2+1.2', ['row W', 'fila W'], 'dot(w, v)']], { out: '#u_changes+4' }),
      table('1fr 1.6fr', [['#u_changes+4.2', '<b>linear</b>', ['mix nearby pixels', 'mezcla los vecinos']], ['#u_changes+4.3', '<b>clamp</b>', ['do not repeat at the edge', 'no repite en el borde']]], { at: '#u_changes+4', out: '#u_changes+5' }),
      plane('#u_changes+5', 'float g=U.x;float two=pow(max(g,0.),.4545);float k=mix(g,two,B*step(U.y,.5));vec3 c=vec3(k);c=mix(c,vec3(.02),step(abs(U.y-.5),.012));return raw(c);', { w: 84, h: 26, params: { B: [0, ['#u_changes+5.3', 1, 0.8], ['#u_changes+6', 0, 0.8]] } })),
    lines(['#u_changes+1.1', 'A matrix, in four rows', 'Una matriz, en cuatro filas'], ['#u_changes+3', 'The same result as <b>matrix * vector</b>', 'El mismo resultado que <b>matriz * vector</b>'], ['#u_changes+4.1', 'Unity reads the <b>name</b>', 'Unity mira el <b>nombre</b>'], ['#u_changes+5.3', 'Converted twice: pale', 'Dos conversiones: pálida'], ['#u_changes+6', '<b>Color.FromScreen</b> undoes one', '<b>Color.DesdePantalla</b> deshace una']),
  ] },
  { id: 'list', items: [
    kick('A list of data', 'Una lista de datos'),
    { k: 'flow', at: '#list+1', aspect: 1.5, h: 42, nodes: [
      { id: 'e', x: 16, y: 16, t: L('scene 0', 'escena 0') }, { id: 'h', x: 50, y: 16, t: L('mark 1', 'huella 1') }, { id: 'l', x: 84, y: 16, t: L('light 2', 'luz 2') },
      { id: 'o', x: 84, y: 48, t: L('wave 3', 'onda 3') }, { id: 'b', x: 50, y: 48, t: L('smaller 4-7', 'bajar 4-7') }, { id: 's', x: 16, y: 48, t: L('add 8', 'sumar 8') },
      { id: 't', x: 50, y: 82, t: L('tables 9, 10', 'tablas 9, 10') }, { id: 'i', x: 16, y: 82, t: L('image 11', 'imagen 11'), cls: 'accent' }],
      edges: [['e', 'h'], ['h', 'l'], ['l', 'o'], ['o', 'b'], ['b', 's'], ['s', 'i'], ['t', 'i']].map(([a, b], i) => ({ a, b, at: `#list+1+${(0.4 + i * 0.35).toFixed(2)}` })) },
    lines(['#list+1', 'Fifteen connections, more than fifty values', 'Quince conexiones, más de cincuenta valores'], ['#list+2.1', 'The answers go in a list', 'Las respuestas van en una lista'], ['#list+2.2', 'The engine only goes through it', 'El motor solo la recorre'], ['#list+3', 'Each image, by its number', 'Cada imagen, por su número']),
  ] },
  { id: 'read', items: [
    kick('Read a pass', 'Lee un pase'),
    table('1fr 1.5fr', [['#read+0', 'shader', ['AttackLight', 'LuzDelAtaque']], ['#read+0.1~0.2', ['reads', 'lee'], ['the image of pass 1', 'la imagen del pase 1']], ['#read+0.1~0.45', ['tint', 'tinte'], '0.5, 0.28, 1'], ['#read+0.1~0.6', ['shine', 'brillo'], '4'], ['#read+0.1~0.75', ['haze', 'niebla'], '0.35'], ['#read+0.1~0.9', ['circle', 'círculo'], '4']]),
    lines(['#read+0.2', 'The same as in the viewer', 'Lo mismo que en el visor'], ['#read+1.2', 'Another engine, the same list', 'Otro motor, la misma lista']),
  ] },
  { id: 'clock', items: [
    kick('A clock that waits', 'Un reloj que espera'),
    ATTACK('#clock+1.1', { at: '#clock+0', w: 84 }),
    table('1.4fr 1fr', [['#clock+1.1', ['nobody has pressed', 'nadie ha pulsado'], '0'], ['#clock+1.1+0.9', ['Space', 'Espacio'], '0.0001 …'], ['#clock+1.2', ['the impact', 'el impacto'], '3.3'], ['#clock+2', ['the end', 'el final'], '8 → 0']], { lit: true }),
    lines(['#clock+1', 'In the viewer, it repeated by itself', 'En el visor, se repetía solo'], ['#clock+1.2', 'The attack has its own clock', 'El ataque tiene su propio reloj'], ['#clock+3', 'At second 0, no effect is visible', 'En el segundo 0 no se nota nada']),
  ] },
  { id: 'camera', items: [
    kick('The camera', 'La cámara'),
    table('1.5fr 1.3fr', [['#camera+1.2', 'ViewProjection', ['from the world to the image', 'del mundo a la imagen']], ['#camera+1.2+0.8', 'InverseViewProjection', ['from the image to the world', 'de la imagen al mundo']], ['#camera+1.2+1.6', 'CameraPosition', ['where each ray starts', 'de dónde sale cada rayo']]]),
    // A floor seen from above, a circle that stays or slides when the cameras are different.
    plane('#camera+3', 'vec2 q=U*2.-1.;float z=1./max(.05,(.55-U.y));float gx=q.x*z+.0;float m=.35*sin(T*1.3);vec3 c=U.y>.5?mix(vec3(.9,.5,.3),vec3(.4,.28,.5),(U.y-.5)*2.):vec3(.3,.23,.26)*(.75+.25*step(.5,fract(gx*.5+m)));if(U.y<.5){float r=length(vec2(gx+2.*m*(1.-A),(z-4.2)*.9));c+=vec3(.6,.4,1.)*smoothstep(.22,.0,abs(r-1.7));}return raw(c);', { w: 74, h: 28, params: { A: [1, ['#camera+3.1', 0, 0.6]] } }),
    lines(['#camera+2', 'Where it is, and how much it covers', 'Dónde está, y cuánto abarca'], ['#camera+3', 'Use <b>your</b> camera', 'Usa <b>tu</b> cámara'], ['#camera+3.1', 'Two cameras: the circle slides', 'Dos cámaras: el círculo se mueve']),
  ] },
  { id: 'painter', items: [
    kick('The painter', 'El pintor'),
    table('1.2fr 1.5fr', [['#painter+1.1', ['Once', 'Una vez'], ['load the shaders', 'cargar los shaders']], ['#painter+1.1~0.5', ['New window size', 'Otro tamaño de ventana'], ['create the images', 'crear las imágenes']], ['#painter+1.1~0.95', ['Every frame', 'Cada fotograma'], ['send values, draw', 'enviar valores, dibujar']]], { lit: true }),
    // 8 bits against 16: light above 1 is lost.
    plane('#painter+3', 'float x=U.x*8.;float top=step(.5,U.y);float v=exp(-pow((U.x-.5)*7.,2.))*8.;float s=mix(v,min(v,1.),1.-top);vec3 l=vec3(.7,.5,1.)*s;vec3 c=l/(1.+l)*1.15;c=mix(c,c*.25,(1.-top)*0.);c=mix(c,vec3(.02),step(abs(U.y-.5),.012));return raw(c);', { w: 80, h: 26, cap: L('16 bits above · 8 bits below', '16 bits arriba · 8 bits abajo') }),
    lines(['#painter+2', 'Creating an image is slow', 'Crear una imagen es lento'], ['#painter+2.2', 'Keep them and use them again', 'Guárdalas y úsalas de nuevo'], ['#painter+3.1', 'With 8 bits, the glow disappears', 'Con 8 bits, el resplandor desaparece'], ['#painter+3.2', 'And the distance has 256 values', 'Y la distancia tiene 256 valores']),
  ] },
  { id: 'p_silk', items: [
    kick('Silk.NET with WebGPU', 'Silk.NET con WebGPU'),
    slot(
      table('1.2fr 1.5fr', [['#p_silk+1.1', 'RenderPipeline', ['shader and format', 'shader y formato']], ['#p_silk+1.1~0.5', 'BindGroupLayout', ['what goes in each place', 'qué va en cada lugar']], ['#p_silk+1.1~0.95', 'BindGroup', ['the real resources', 'los recursos de verdad']], ['#p_silk+2', 'RenderPassEncoder', ['the commands', 'las órdenes']]], { out: '#p_silk+4' }),
      table('1.6fr 1fr', [['#p_silk+4.1', '@group(0) @binding(2)', ['Image', 'Imagen']], ['#p_silk+4.2', 'PrepareShader', ['reads that line', 'lee esa línea']]].map((r) => [r[0], r[1] === 'PrepareShader' ? ['PrepareShader', 'PrepararShader'] : r[1], r[2]]), { at: '#p_silk+4', out: '#p_silk+6' }),
      table('1.3fr 1.4fr', [['#p_silk+6', ['new window size', 'otro tamaño'], ['new images', 'imágenes nuevas']], ['#p_silk+6.2', 'RenderAttachment', ['a pass draws on it', 'un pase dibuja en ella']], ['#p_silk+6.2~0.6', 'TextureBinding', ['another one reads it', 'otro la lee']], ['#p_silk+7', ['every frame', 'cada fotograma'], ['3 vertices, 12 times', '3 vértices, 12 veces']]], { at: '#p_silk+6', out: '#p_silk+8' }),
      plane('#p_silk+8', 'float n=12.;float i=floor(U.x*n)+12.;float f=fract(U.x*n);vec3 k=i<16.?vec3(.95,.7,.35):i<17.?vec3(.4,.8,.7):i<20.?vec3(.16,.15,.22):vec3(.55,.42,1.);float on=step(i-11.5,A);vec3 c=mix(vec3(.05),k,on*step(.06,f)*step(f,.94)*step(.2,U.y)*step(U.y,.8));return raw(c);', { h: 14, aspect: 6, params: { A: [0, ['#p_silk+8.3', 5, 1.2], ['#p_silk+9', 12, 1.6]] }, cap: L('places 12 to 23: Highlights, Strength, a gap, Chosen', 'lugares 12 a 23: Luces, Fuerza, un hueco, Elegido') })),
    lines(['#p_silk+1', 'It wants to know everything <b>before</b>', 'Quiere saberlo todo <b>antes</b>'], ['#p_silk+4', 'Which number does each resource have?', '¿En qué número va cada recurso?'], ['#p_silk+5.1', 'The text is <b>inside</b> the game', 'El texto está <b>dentro</b> del juego'], ['#p_silk+6.1', 'Two permissions', 'Dos permisos'], ['#p_silk+7', 'Twelve passes, one after another', 'Doce pases, uno detrás de otro'], ['#p_silk+8.1', 'A vec4 starts at a multiple of 4', 'Un vec4 empieza en un múltiplo de 4'], ['#p_silk+9', 'It leaves the gap', 'Deja el hueco'], ['#p_silk+11', '<b>Program.cs</b> joins the parts', '<b>Program.cs</b> une las partes']),
  ] },
  { id: 'p_ray', items: [
    kick('raylib', 'raylib'),
    table('1.2fr 1.5fr', [['#p_ray+1', 'LoadRenderTexture', ['8 bits: not enough', '8 bits: no basta']], ['#p_ray+1.2', 'OpenGL', ['RGBA16F, blocks', 'RGBA16F, bloques']], ['#p_ray+2', ['at the start', 'al empezar'], ['shaders and numbers', 'shaders y números']], ['#p_ray+4', ['new window size', 'otro tamaño'], ['images', 'imágenes']], ['#p_ray+5', ['every frame', 'cada fotograma'], ['values and triangle', 'valores y triángulo']]], { lit: true }),
    plane('#p_ray+7', 'float n=12.;float i=floor(U.x*n)+12.;float f=fract(U.x*n);vec3 k=i<16.?vec3(.95,.7,.35):i<17.?vec3(.4,.8,.7):i<20.?vec3(.16,.15,.22):vec3(.55,.42,1.);float on=step(i-11.5,A);vec3 c=mix(vec3(.05),k,on*step(.06,f)*step(f,.94)*step(.2,U.y)*step(U.y,.8));return raw(c);', { h: 14, aspect: 6, params: { A: [0, ['#p_ray+7.3', 5, 1.2], ['#p_ray+7.4', 12, 1.2]] }, cap: L('places 12 to 23: Highlights, Strength, a gap, Chosen', 'lugares 12 a 23: Luces, Fuerza, un hueco, Elegido') }),
    lines(['#p_ray+1.3', '<b>Gl.cs</b>: short names', '<b>Gl.cs</b>: nombres cortos'], ['#p_ray+3.1', 'The text is <b>inside</b> the game', 'El texto está <b>dentro</b> del juego'], ['#p_ray+6', 'Leave everything as raylib expects', 'Deja todo como raylib lo espera'], ['#p_ray+7.1', 'A vec4 starts at a multiple of 4', 'Un vec4 empieza en un múltiplo de 4'], ['#p_ray+8', '<b>Program.cs</b> joins the parts', '<b>Program.cs</b> une las partes']),
  ] },
  { id: 'p_xna', items: [
    kick('What each pass uses', 'Qué usa cada pase'),
    table('1fr 1.5fr', [['#p_xna+0', ['the shader', 'el shader'], 'Effect'], ['#p_xna+0+0.6', ['the image', 'la imagen'], 'RenderTarget2D'], ['#p_xna+1', ['a value', 'un valor'], ['Settings_Shine', 'Ajustes_Brillo']], ['#p_xna+1.1', ['the triangle', 'el triángulo'], ['three Corner', 'tres Esquina']]]),
    lines(['#p_xna+1', 'Values that are not used disappear', 'Los valores sin uso desaparecen'], ['#p_xna+1.2', 'That is why <b>?.SetValue</b>', 'Por eso <b>?.SetValue</b>']),
  ] },
  { id: 'xna_load', items: [
    kick('Load, create, draw', 'Cargar, crear, dibujar'),
    table('1.2fr 1.5fr', [['#xna_load+0', ['at the start', 'al empezar'], ['one Effect per pass', 'un Effect por pase']], ['#xna_load+1', ['new window size', 'otro tamaño'], ['the images', 'las imágenes']], ['#xna_load+2', ['every frame', 'cada fotograma'], ['values and triangle', 'valores y triángulo']]], { lit: true }),
    ATTACK('#xna_load+2', { at: '#xna_load+2', w: 78 }),
    lines(['#xna_load+3', '<b>BlendState.Opaque</b>', '<b>BlendState.Opaque</b>'], ['#xna_load+3.2', 'The alpha is a distance', 'El alfa es una distancia'], ['#xna_load+4', '<b>Compiled.cs</b>: the bytes of each shader', '<b>Compilados.cs</b>: los bytes de cada shader'], ['#xna_load+5', '<b>Program.cs</b> joins the parts', '<b>Program.cs</b> une las partes']),
  ] },
  { id: 'p_godot', items: [
    kick('Godot: nodes in order', 'Godot: nodos en orden'),
    table('1fr 1.5fr', [['#p_godot+1.1', ['an image', 'una imagen'], 'SubViewport'], ['#p_godot+1.1~0.4', ['the shader', 'el shader'], 'ShaderMaterial'], ['#p_godot+1.1~0.7', ['what it reads', 'lo que lee'], 'get_texture()'], ['#p_godot+2', ['a value', 'un valor'], ['Settings_Shine', 'Ajustes_Brillo']]]),
    slot(
      need(['#p_godot+3', '<b>transparent_bg</b>', ['keeps the distance', 'conserva la distancia']], ['#p_godot+4', '<b>blend_disabled</b>', ['the alpha is not transparency', 'el alfa no es transparencia']]),
    ),
    lines(['#p_godot+1', 'Godot draws the nodes in order', 'Godot dibuja los nodos en orden'], ['#p_godot+5', 'At the start: nodes and connections', 'Al empezar: nodos y conexiones'], ['#p_godot+7', 'Every frame: sizes and values', 'Cada fotograma: tamaños y valores'], ['#p_godot+8', 'The order of the tree is the order of the list', 'El orden del árbol es el de la lista']),
  ] },
  { id: 'p_unity', items: [
    kick('What each pass uses', 'Qué usa cada pase'),
    table('1fr 1.5fr', [['#p_unity+0', ['the shader', 'el shader'], 'Material'], ['#p_unity+0+0.6', ['the image', 'la imagen'], 'RenderTexture'], ['#p_unity+0+1.2', ['a value', 'un valor'], ['Settings_Shine', 'Ajustes_Brillo']], ['#p_unity+1', ['the triangle', 'el triángulo'], ['in both directions', 'en los dos sentidos']]]),
    ATTACK('#p_unity+3', { at: '#p_unity+2', w: 78 }),
    lines(['#p_unity+1.2', 'There is always one that is visible', 'Siempre hay uno que se ve'], ['#p_unity+2', 'New window size: new images', 'Otro tamaño: imágenes nuevas'], ['#p_unity+3.1', '<b>CommandBuffer</b>: a list of commands', '<b>CommandBuffer</b>: una lista de órdenes'], ['#p_unity+4.2', 'A matrix, in four rows', 'Una matriz, en cuatro filas'], ['#p_unity+5', '<b>OnRenderImage</b>: the camera has finished', '<b>OnRenderImage</b>: la cámara ha terminado']),
  ] },
  { id: 'check', items: [
    kick('Is it the same image?', '¿Es la misma imagen?'),
    { k: 'img', src: PIC + 'visor-impacto.jpg', w: 92, at: '#check+2' },
    lines(['#check+1', '"Similar" is not enough', '«Se parece» no es suficiente'], ['#check+2', 'The Shader Viewer, second 3.36', 'El Shader Viewer, segundo 3.36'], ['#check+4', 'In your program, press <b>I</b>', 'En tu programa, pulsa <b>I</b>'], ['#check+5.1', 'The wave, the sky, the rings', 'La onda, el cielo, los anillos']),
  ] },
  { id: 'wrong', items: [
    kick('If something does not match', 'Si algo no coincide'),
    table('1.3fr 1.4fr', [['#wrong+1.1', ['all black', 'todo negro'], ['compile, connect', 'compilar, conectar']], ['#wrong+1.1+0.6', ['upside down', 'del revés'], ['Window', 'Ventana']], ['#wrong+1.1+1.2', ['the circle is not on the floor', 'el círculo no está en el suelo'], ['Rows, or the camera', 'Filas, o la cámara']], ['#wrong+1.1+1.8', ['no glow', 'sin resplandor'], ['16 bits', '16 bits']], ['#wrong+1.1+2.4', ['it covers the columns', 'tapa las columnas'], ['the alpha', 'el alfa']], ['#wrong+1.1+3', ['pale colors', 'colores pálidos'], ['converted twice', 'dos conversiones']]]),
    lines(['#wrong+0', 'The same at first sight', 'Iguales a simple vista'], ['#wrong+1', 'Turn off the passes from the end', 'Apaga los pases desde el final'], ['#wrong+2', 'Chapter 25 is about these mistakes', 'El capítulo 25 trata de estos errores']),
  ] },
  { id: 'try', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#try+1', '1', ['A green attack', 'Un ataque verde']], ['#try+2', '2', ['Double speed', 'El doble de velocidad']], ['#try+3', '3', ['Names instead of numbers', 'Nombres en lugar de números']]], { lit: true }),
    say('<b>Explain it:</b> the seven questions of <b>AddLight</b>', '<b>Explícalo:</b> las siete preguntas de <b>SumarLuz</b>', '#try+5'),
  ] },
];
