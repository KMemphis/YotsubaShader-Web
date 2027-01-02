// Stage of "Blender and Shaders": the lantern off and on, the two questions, the world of the tutorial, what to prepare and how to read the keys.
import { L, kick, say, slot, table, lines, pic, mesh, mono } from '../../lib/stage-kit.mjs';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Blender<br>and Shaders', 'Blender<br>y Shaders') },
    slot(mesh('lantern', [['#0', 'base'], ['#1', 'inset', 0.5], ['#1~0.2', 'body0', 0.3], ['#1~0.3', 'body', 0.7], ['#1~0.5', 'flange', 0.6], ['#1~0.7', 'rim', 0.5], ['#1~0.85', 'roof', 0.9], ['#2', 'done', 0.6]], { h: 46, w: 84, cam: { dist: 0.95, pitch: 18, z: 0.17 }, out: '#2.3' }), pic('lantern-shader', '#2.3')),
    lines(['#2', 'You wrote shaders for finished models', 'Escribiste shaders sobre modelos ya hechos'], ['#2.1', 'Now, your own models', 'Ahora, tus propios modelos'], ['#2.3', 'And each one, with a shader of yours', 'Y cada uno, con un shader tuyo']),
  ] },
  { id: 'why', from: '#4', items: [
    kick('Why both things', 'Por qué las dos cosas'),
    mesh('lantern', [['#5', 'plain'], ['#5.1', 'done', 0.8]], { h: 40, w: 74, cam: { dist: 0.95, pitch: 14, z: 0.17 } }),
    table('1.2fr 1.2fr', [['#6.1', ['which leaves move', 'qué hojas se mueven'], ['wind', 'viento']], ['#6.1~0.35', ['where it breaks', 'por dónde se rompe'], ['ruin', 'ruina']], ['#6.1~0.7', ['in what order it grows', 'en qué orden crece'], ['plant', 'planta']]], { lit: true }),
    lines(['#5', 'The shader only has what the model brings', 'El shader solo tiene lo que trae el modelo'], ['#5.1', 'Which part is glass?', '¿Qué parte es vidrio?'], ['#6', 'In your model, you decide', 'En tu modelo, decides tú']),
  ] },
  { id: 'ask', from: '#7', items: [
    kick('Two questions for every piece', 'Dos preguntas en cada pieza'),
    table('2em 1.5fr 1.3fr', [['#7', '1', ['What shape do I need?', '¿Qué forma necesito?'], ['steps in Blender', 'pasos en Blender']], ['#8', '2', ['What does the shader need to know?', '¿Qué necesita saber el shader?'], ['data in the model', 'datos en el modelo']]], { lit: true }),
  ] },
  { id: 'path', from: '#9', items: [
    kick('What you will build', 'Qué vas a construir'),
    table('2.4em 1fr', [['#10', '1', ['A lantern, a telescope, a study', 'Un farol, un telescopio, un estudio']], ['#10.1', '17', ['A street, ruins and a valley', 'Una calle, ruinas y un valle']], ['#10.1~0.4', '34', ['People, animals and creatures', 'Personas, animales y criaturas']], ['#10.1~0.75', '51', ['Movement, scenes and a whole game', 'Movimiento, escenas y un juego entero']]], { lit: true, w: 90 }),
    lines(['#10', 'An observatory in an old city', 'Un observatorio en una ciudad antigua'], ['#11', 'Each chapter uses the previous one', 'Cada capítulo usa el anterior'], ['#11.1', 'You can start from a downloaded file', 'Puedes empezar desde un archivo descargado']),
  ] },
  { id: 'need', from: '#12', items: [
    kick('What you need', 'Qué necesitas'),
    table('1.4fr 1fr', [['#13', 'Blender', ['5.2 LTS or higher', '5.2 LTS o superior']], ['#14', 'Yotsuba Shader Hub', ['1.4.2 or higher', '1.4.2 o superior']], ['#15', ['Mouse', 'Ratón'], ['three buttons', 'tres botones']]], { lit: true, w: 90 }),
    lines(['#13.1', 'Free, at blender.org', 'Gratis, en blender.org'], ['#15.1', 'A trackpad works too', 'También sirve un trackpad'], ['#16', 'You do not need to draw', 'No hace falta saber dibujar'], ['#16.1', 'For the shaders: Advanced shaders', 'Para los shaders: Shaders avanzados']),
  ] },
  { id: 'read', from: '#17', items: [
    kick('How to read the steps', 'Cómo leer los pasos'),
    slot(mono('#18', ['Extrude', 'Extrude (extruir)'], { out: '#19' }), mono('#19', 'Shift + A', { out: '#20' }), mono('#20', 'G   Z   0.5   Enter')),
    mesh([], [['#17', 'a'], ['#20.1~0.6', 'b', 0.9]], { states: { a: { v: [-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0,-.5,-.5,1,.5,-.5,1,.5,.5,1,-.5,.5,1], f: [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]] }, b: { v: [-.5,-.5,.5,.5,-.5,.5,.5,.5,.5,-.5,.5,.5,-.5,-.5,1.5,.5,-.5,1.5,.5,.5,1.5,-.5,.5,1.5], f: [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]] } }, h: 42, w: 78, spin: 0, show: { grid: 1, axes: [0, ['#20', 1, 0.6]] }, axis: 1.9, gridSize: 2, cam: { dist: 6, z: 0.7 } }),
    table('1fr 1fr 1fr 1fr', [['#20.1~0.6', 'G', 'Z', '0.5', 'Enter'], ['#20.1~0.8', ['move', 'mover'], ['up', 'arriba'], ['meters', 'metros'], ['confirm', 'confirmar']]]),
  ] },
];
