// Stage of "Export and bring it to life": what each pixel has to know, painting it, exporting it, and the shader that chooses between metal and glass.
import { L, kick, say, slot, table, lines, need, mesh, act, hub, pic, plane, mono, code, chain } from '../../lib/stage-kit.mjs';
const cam = { dist: 0.95, pitch: 18, z: 0.17 };
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Export and<br>bring it to life', 'Exporta<br>y dale vida') },
    pic('lantern-shader', '#1'),
    lines(['#2.1', 'It lives inside Blender', 'Vive dentro de Blender'], ['#2.2', 'For the shader, only triangles', 'Para el shader, solo triángulos'], ['#2.3', 'Which one is glass?', '¿Cuál es de vidrio?'], ['#3', 'The whole way, for the first time', 'El camino completo, por primera vez']),
  ] },
  { id: 'back', from: '#5', items: [
    kick('From the effect, backwards', 'Desde el efecto, hacia atrás'),
    need(['#7', ['What do I want to see?', '¿Qué quiero ver?'], ['only the glass lights up', 'solo se enciende el vidrio']], ['#8', ['What does each pixel know?', '¿Qué sabe cada pixel?'], ['1 or 0', '1 o 0']], ['#9', ['Where is it stored?', '¿Dónde se guarda?'], ['in each vertex', 'en cada vértice']], ['#10', ['How is it written?', '¿Cómo se escribe?'], ['by painting', 'pintando']]),
    mesh('lantern', [['#5', 'plain'], ['#7', 'done', 0.6]], { h: 38, w: 78, cam, show: { v: [0, ['#9', 1, 0.5]] } }),
    lines(['#11', 'Color Attribute: four numbers', 'Color Attribute: cuatro números'], ['#11.2', 'It does not have to be a color', 'No tiene que ser un color'], ['#11.3', 'White, glass. Black, metal', 'Blanco, vidrio. Negro, metal']),
  ] },
  { id: 'paint', from: '#12', items: [
    kick('Mark the parts', 'Marca las partes'),
    act('c05-color', [['#13', 0], ['#14', 'name'], ['#15', 'paint'], ['#16.2', 'black'], ['#17', 'object'], ['#17~0.5', 'glass'], ['#18', 'swap'], ['#18~0.6', 'white'], ['#19', 'end']]),
    table('1fr 1.8fr', [['#14', 'F2', 'Glass · Metal'], ['#15', ['mode', 'modo'], 'Vertex Paint'], ['#16.2', 'Ctrl + X', ['fills everything', 'llena todo']], ['#18', 'X', ['swaps the two colors', 'cambia los dos colores']]], { lit: true }),
    lines(['#13.1', 'Two objects', 'Dos objetos'], ['#16.3', 'The metal, black', 'El metal, negro'], ['#18~0.6', 'The glass, white', 'El vidrio, blanco']),
  ] },
  { id: 'export', from: '#21', items: [
    kick('Export the model', 'Exporta el modelo'),
    act('c05-export', [['#23', 'menu'], ['#24', 'options'], ['#24.1', 'remember'], ['#25', 'data'], ['#26', 'vertex'], ['#26.1', 'active'], ['#27', 'filename'], ['#27~0.7', 'export']]),
    table('1.5fr 1fr', [['#24.1', 'Remember Export Settings', ['on', 'sí']], ['#25.1', 'Apply Modifiers', ['on', 'sí']], ['#26.1', 'Use Vertex Color', 'Active']], { lit: true, w: 90 }),
    lines(['#22', 'Everything in one .glb file', 'Todo en un archivo .glb'], ['#27', 'lantern.glb', 'lantern.glb'], ['#29.1', 'By default, only if a material uses it', 'Por defecto, solo si un material lo usa'], ['#29.3', 'Active always exports it', 'Active lo exporta siempre']),
  ] },
  { id: 'project', from: '#30', items: [
    kick('One project for the tutorial', 'Un proyecto para el tutorial'),
    table('1fr 1.6fr', [['#33', ['Data.cs', 'Datos.cs'], ['the model and the scene', 'el modelo y la escena']], ['#35', ['Scene.cs', 'Escena.cs'], ['draws a model', 'dibuja un modelo']]], { lit: true }),
    chain('#34', ['#34', 'Vertex Paint'], ['#34~0.6', 'Color'], ['#34.1', 'shader', 'shader']),
    lines(['#32.1', 'Like the previous ones, plus Color', 'Como los anteriores, más Color'], ['#34', 'Each piece of data, by its name', 'Cada dato, por su nombre']),
  ] },
  { id: 'two', from: '#36', items: [
    kick('Two parts, one choice', 'Dos partes, una elección'),
    slot(
      plane('#37', 'float g=step(abs(U.x-.5),.28)*step(abs(U.y-.5),.34);float y=U.y*2.-1.;float n=exp(-(y+.4)*(y+.4)*3.5);vec3 m=vec3(.2,.14,.08)*(1.+U.y*.8);vec3 f=vec3(.05,.07,.09)+vec3(1.,.52,.16)*n*1.7;vec3 a=U.x<.5?m:f;return raw(mix(a,mix(m,f,g),A));', { h: 32, out: '#38', params: { A: [0, ['#37~0.6', 1, 1]] }, cap: L('metal · glass · the choice', 'metal · vidrio · la elección') }),
      plane('#38', 'float x=U.x*8.-T*1.2;float a=sin(x*3.);float b=sin(x*7.7);float y=U.y*2.-1.;vec3 c=vec3(.05,.04,.08);float s=mix(a,a*.6+b*.4,A)*.6;c=mix(c,vec3(1.,.6,.25),smoothstep(.05,.02,abs(y-s)));return raw(c);', { h: 32, out: '#39', params: { A: [0, ['#38.2', 1, 1]] }, cap: L('the flame over time', 'la llama en el tiempo') }),
      plane('#39', 'float y=U.y*2.-1.;float n=exp(-(y+.4)*(y+.4)*3.5);vec3 c=vec3(.05,.07,.09)+vec3(1.,.52,.16)*n*1.7*step(abs(U.x-.5),.2);c=mix(c,vec3(1.),smoothstep(.012,.006,abs(y+.4))*A);return raw(c);', { h: 32, params: { A: [0, ['#39.3', 1, 0.4]] }, cap: L('height: -1 below, 1 above', 'altura: -1 abajo, 1 arriba') })),
    table('1fr 1.7fr', [['#37', ['metal', 'metal'], ['normal, light, camera', 'normal, luz, cámara']], ['#37~0.5', ['glass', 'vidrio'], ['height and time', 'altura y tiempo']]]),
    lines(['#38.1', 'One wave repeats', 'Una onda se repite'], ['#38.2', 'Two, with different speeds', 'Dos, con distinta rapidez'], ['#39.1', 'The viewer scales it to size 2', 'El visor lo escala a tamaño 2'], ['#39.3', 'The flame, at -0.4', 'La llama, en -0.4']),
  ] },
  { id: 'mix', from: '#40', items: [
    kick('The last line', 'La última línea'),
    code('#40', ['Lantern.cs', 'mix(metal, glass, pixel.Color.X)'], ['Farol.cs', 'mix(metal, vidrio, pixel.Color.X)']),
    table('1fr 1fr 1fr', [['#41.2', ['black', 'negro'], '0', ['metal', 'metal']], ['#41.2~0.5', ['white', 'blanco'], '1', ['glass', 'vidrio']]], { lit: true, head: [['painted', 'pintado'], ['number', 'número'], ['result', 'resultado']] }),
    pic('lantern-shader', '#41.1'),
  ] },
  { id: 'see', from: '#42', items: [
    kick('See it', 'Míralo'),
    hub('lantern', [['#43', 0], ['#44', 'drop'], ['#44~0.8', 'turn'], ['#45', 'slide'], ['#46', 'slide@1'], ['#47', 'slide@2'], ['#48', 'tint'], ['#48~0.9', 'turn@1']]),
    lines(['#44', 'Drag the model onto the image', 'Arrastra el modelo a la imagen'], ['#45', 'Only the glass changes', 'Solo cambia el vidrio'], ['#46', 'The flame trembles more', 'La llama tiembla más'], ['#47.1', 'Without a rim, the roof is lost', 'Sin borde, el techo se pierde'], ['#48', 'Another color of fire', 'Otro color de fuego'], ['#50', 'Does everything shine? Check Active', '¿Brilla todo? Revisa Active']),
  ] },
  { id: 'gain', from: '#51', items: [
    kick('What you have achieved', 'Qué has conseguido'),
    pic('lantern-shader', '#51'),
    table('1.4fr 1fr', [['#52.1', ['night falls', 'se hace de noche'], ['on', 'encendido']], ['#52.1~0.4', ['the wind blows', 'sopla el viento'], ['off', 'apagado']], ['#52.1~0.7', ['magic nearby', 'magia cerca'], ['another color', 'otro color']]], { lit: true }),
    lines(['#53.1', 'The shape is made once', 'La forma se hace una vez'], ['#53.2', 'If the model brings the data', 'Si el modelo trae los datos']),
  ] },
  { id: 'try', from: '#54', items: [
    kick('Your turn', 'Te toca a ti'),
    mesh('lantern', [['#54', 'done']], { h: 40, w: 80, cam }),
    lines(['#55', 'Paint the top piece: white, or gray?', 'Pinta la pieza de arriba: ¿blanco o gris?'], ['#56', 'Green for the base, and snow', 'Verde para la base, y nieve'], ['#57', 'Light it every three seconds', 'Enciéndelo cada tres segundos'], ['#61', 'A door with runes that shine', 'Una puerta con runas que brillan']),
  ] },
];
