// Stage of "Vertices, edges and faces": what a model is made of, the four tools, and the lantern growing face by face.
import { L, kick, say, slot, table, lines, need, mesh, act, mono, pic } from '../../lib/stage-kit.mjs';
const cam = { dist: 0.95, pitch: 18, z: 0.17 };
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Vertices,<br>edges and faces', 'Vértices,<br>aristas y caras') },
    slot(mesh('lantern', [['#0', 'base'], ['#1', 'inset', 0.4], ['#1~0.2', 'body0', 0.2], ['#1~0.3', 'body', 0.7], ['#1~0.5', 'flange', 0.5], ['#1~0.65', 'rim', 0.4], ['#1~0.8', 'roof', 0.6], ['#2', 'done', 0.6]], { h: 44, w: 84, cam, out: '#2.2' }), pic('lantern', '#2.2')),
    lines(['#2.1', 'With boxes, a table; not a lantern', 'Con cajas, una mesa; un farol no'], ['#2.2', 'Sloping roof, frame, glass set in', 'Techo inclinado, marco, vidrios hundidos'], ['#2.3', 'Change parts of the box', 'Cambia partes de la caja']),
  ] },
  { id: 'inside', from: '#4', items: [
    kick('The shapes inside', 'Las formas que tiene dentro'),
    mesh('lantern', [['#4', 'done'], ['#5', 'base', 0.6], ['#6', 'inset', 0.4], ['#6~0.4', 'body0', 0.2], ['#6.1', 'body', 0.8], ['#7', 'flange', 0.4], ['#7~0.8', 'rim', 0.4], ['#7.1~0.3', 'slope0', 0.2], ['#7.1~0.4', 'slope', 0.8], ['#8', 'done', 0.6]], { h: 38, w: 78, cam }),
    need(['#5', ['The base?', '¿La base?'], ['a very low box', 'una caja muy baja']], ['#6', ['The body?', '¿El cuerpo?'], ['comes out of the base', 'sale de la base']], ['#7', ['The roof?', '¿El techo?'], ['narrower at the top', 'más estrecho arriba']], ['#8', ['The glass?', '¿Los vidrios?'], ['faces pushed in', 'caras hundidas']]),
    lines(['#9', 'Each piece comes out of a face', 'Cada pieza sale de una cara']),
  ] },
  { id: 'parts', from: '#10', items: [
    kick('What a model is made of', 'De qué está hecho un modelo'),
    slot(
      mesh('cube', [['#10', 'cube'], ['#11.1', 'vertex', 0.4], ['#11.1~0.4', 'edge', 0.4], ['#11.1~0.75', 'face', 0.4], ['#12', 'vertex', 0.4]], { h: 40, w: 80, out: '#13', show: { v: [0, ['#11.1', 1, 0.4]], s: [0, ['#11.1', 1, 0.3]] }, cam: { dist: 5 } }),
      act('c03-select', [['#13', 0], ['#13.1', 'vertex'], ['#13.1~0.4', 'edge'], ['#13.1~0.7', 'face'], ['#15', 'more'], ['#15.1', 'all']], { at: '#13' })),
    table('0.6fr 1.2fr 1fr', [['#11.1', '1', 'Vertex', ['8 points', '8 puntos']], ['#11.1~0.4', '2', 'Edge', ['12 lines', '12 líneas']], ['#11.1~0.75', '3', 'Face', ['6 surfaces', '6 superficies']]], { lit: true }),
    lines(['#11', 'It is not solid: it is a surface', 'No es macizo: es una superficie'], ['#12.1', 'The same vertices as your shader', 'Los mismos vértices de tu shader'], ['#13', 'Tab enters Edit Mode', 'Tab entra en Edit Mode'], ['#15', 'Shift + click adds another', 'Shift + clic añade otra']),
  ] },
  { id: 'tools', from: '#16', items: [
    kick('Four tools', 'Cuatro herramientas'),
    table('1.1fr 1fr 1.6fr', [['#17', 'E', 'Extrude', ['goes outward', 'sale hacia fuera']], ['#17~0.35', 'I', 'Inset', ['gets smaller', 'se hace más pequeña']], ['#17~0.6', 'Ctrl + B', 'Bevel', ['softens', 'se ablanda']], ['#17~0.85', 'Ctrl + R', 'Loop Cut', ['needs a division', 'falta una división']]], { w: 90, lit: true }),
    mesh('lantern', [['#16', 'pick'], ['#17', 'pick'], ['#18', 'body0', 0.1], ['#18.1', 'body', 0.9], ['#18.1~0.35', 'slope0', 0.2], ['#18.1~0.45', 'slope', 0.8], ['#18.1~0.7', 'done', 0.6]], { h: 38, w: 78, cam }),
    lines(['#18', 'Ask what the shape does', 'Pregunta qué hace la forma'], ['#18.2', 'The answer is the tool', 'La respuesta es la herramienta']),
  ] },
  { id: 'body', from: '#19', items: [
    kick('The base and the body', 'La base y el cuerpo'),
    act('c03-body', [['#20', 'add'], ['#21', 4], ['#22', 'edit'], ['#23', 'inset'], ['#24', 'extrude']]),
    table('1.2fr 1.4fr', [['#21', 'Dimensions', '0.2 · 0.2 · 0.03'], ['#22', 'Tab  3', ['the upper face', 'la cara de arriba']], ['#23', 'I', '0.03'], ['#24', 'E', '0.2']], { lit: true }),
    lines(['#23.1', 'A smaller square', 'Un cuadrado más pequeño'], ['#24.1', 'The body comes out', 'Sale el cuerpo']),
  ] },
  { id: 'inset', from: '#26', items: [
    kick('Why I before E', 'Por qué I antes de E'),
    mesh([], [['#26', 'a'], ['#26.1', 'b', 0.9], ['#26.2', 'c', 0.5], ['#26.2~0.4', 'd', 0.9]], { states: (() => {
      const F = [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,9,8],[5,6,10,9],[6,7,11,10],[7,4,8,11],[8,9,13,12],[9,10,14,13],[10,11,15,14],[11,8,12,15],[12,13,14,15]];
      const st = (r, z) => { const q = (a, h) => [-a,-a,h,a,-a,h,a,a,h,-a,a,h]; return { v: [...q(1, 0), ...q(1, .3), ...q(r, .3), ...q(r, z)], f: F, s: [12] }; };
      return { a: st(1, .3), b: st(1, 2), c: st(.7, .3), d: st(.7, 2) }; })(), h: 42, w: 80, cam: { dist: 6, z: 0.8 } }),
    table('1fr 1.6fr', [['#26.1', 'E', ['the base cannot be seen', 'la base no se ve']], ['#26.2', 'I, E', ['the border stays below', 'el borde queda abajo']]], { lit: true }),
  ] },
  { id: 'roof', from: '#27', items: [
    kick('The roof, with two keys', 'El techo, con dos teclas'),
    slot(
      act('c03-roof', [['#28', 'flange'], ['#28~0.4', 'rim'], ['#28~0.7', 'slope'], ['#28+4', 'neck']], { out: '#30' }),
      mesh('lantern', [['#30', 'slope0'], ['#30.1~0.45', 'slope', 1.2], ['#30.2', 'plain', 0.6]], { h: 40, w: 80, at: '#30', cam: { dist: 0.75, pitch: 16, z: 0.24 } })),
    table('1fr 1.2fr', [['#30.1', 'E', ['pull out a face', 'saca una cara']], ['#30.1~0.45', 'S', ['make it smaller', 'hazla más pequeña']]], { lit: true }),
    lines(['#28', 'The upper face is still selected', 'La cara de arriba sigue elegida'], ['#30', 'The most useful idea', 'La idea más útil'], ['#30.2', 'A tower, a bottle, a sword', 'Una torre, una botella, una espada']),
  ] },
  { id: 'glass', from: '#31', items: [
    kick('The glass', 'Los vidrios'),
    act('c03-glass', [['#31', 0], ['#33', 'loop'], ['#34', 'inset'], ['#35', 'in'], ['#36', 'separate'], ['#36.1~0.9', 12.2]]),
    table('1.1fr 1.5fr', [['#33', ['Alt + click', 'Alt + clic'], ['four faces', 'cuatro caras']], ['#34', 'I  I', '0.018'], ['#35', 'extrude faces along', '-0.012'], ['#36', 'P', 'Selection']], { lit: true }),
    lines(['#32', 'Further in than its frame', 'Más adentro que su marco'], ['#34.2', 'The second I: each face, its own', 'La segunda I: cada cara, el suyo'], ['#35.2', 'Each one, in its direction', 'Cada una, en su dirección'], ['#38.1', 'Metal and glass: different light', 'Metal y vidrio: luz distinta'], ['#38.2', 'The shader will need to know it', 'El shader necesitará saberlo']),
  ] },
  { id: 'bevel', from: '#39', items: [
    kick('No corner is perfect', 'Ninguna esquina es perfecta'),
    slot(
      mesh([], [['#39', 'a'], ['#40.1', 'b', 0.8]], { states: (() => { const st = (b) => { const p = [[-1, -.6], [1, -.6], [1, .6 - b], [1 - b, .6], [-1 + b, .6], [-1, .6 - b]], n = p.length; return { v: [...p.flatMap(([x, z]) => [x, -.7, z]), ...p.flatMap(([x, z]) => [x, .7, z])], f: [[0,1,2,3,4,5], [11,10,9,8,7,6], ...p.map((_, i) => [i, i + n, (i + 1) % n + n, (i + 1) % n].reverse())], c: [0, 0, 0, 0, 1, 0, 1, 0] }; }; return { a: st(.001), b: st(.14) }; })(), pal: ['#6f5f86', '#ffd9a8'], show: { e: 0 }, h: 38, w: 80, out: '#41', spin: 5, cam: { dist: 5, yaw: 25, pitch: 20 } }),
      act('c03-glass', [['#41', 'bevel'], ['#42', 16.5], ['#43', 18.2]], { at: '#41' })),
    table('1.2fr 1.4fr', [['#41', '2', ['edges', 'aristas']], ['#41~0.3', ['Alt + click', 'Alt + clic'], ['the whole loop', 'la vuelta entera']], ['#42', 'Ctrl + B', '0.006']], { lit: true }),
    lines(['#40.1', 'A thin strip catches the light', 'Una franja fina recoge la luz'], ['#40.2', 'Without it, the object looks fake', 'Sin ella, el objeto parece falso'], ['#44', 'lantern.blend', 'lantern.blend']),
  ] },
  { id: 'cut', from: '#45', items: [
    kick('The cut', 'El corte'),
    act('c03-loopcut', [['#45', 0], ['#49', 'cut'], ['#50', 'slide'], ['#51', 'two']]),
    table('1fr 1.5fr', [['#49', 'Ctrl + R', ['yellow line', 'línea amarilla']], ['#50', ['click', 'clic'], ['place it, click again', 'colócalo, otro clic']], ['#51', ['wheel', 'rueda'], ['several at once', 'varios a la vez']]], { lit: true }),
    lines(['#46', 'In almost every next piece', 'En casi todas las piezas siguientes'], ['#51.1', 'Esc: the cuts stay in the center', 'Esc: los cortes quedan en el centro']),
  ] },
  { id: 'try', from: '#53', items: [
    kick('Your turn', 'Te toca a ti'),
    mesh('lantern', [['#53', 'done']], { h: 40, w: 80, cam }),
    lines(['#54', 'A safe, with its door set in', 'Una caja fuerte, con la puerta hundida'], ['#55', 'A bottle, only with E and S', 'Una botella, solo con E y S'], ['#56', 'A lantern with two floors', 'Un farol de dos pisos'], ['#59', 'Say the steps of a real object', 'Di los pasos de un objeto real']),
  ] },
];
