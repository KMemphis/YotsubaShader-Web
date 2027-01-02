// Stage of "Move, rotate and measure": the table as five boxes, the three actions, the center of the top, why to apply the scale and where the origin goes.
import { L, kick, say, slot, table, lines, need, mesh, act, pic } from '../../lib/stage-kit.mjs';
const B = [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
const box = (x, y, z, w, d, h, r = 0) => { const c = Math.cos(r), s = Math.sin(r), o = []; for (const k of [-.5, .5]) for (const [i, j] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]) o.push(+(x + i*w*c - j*d*s).toFixed(4), +(y + i*w*s + j*d*c).toFixed(4), +(z + k*h).toFixed(4)); return o; };
const one = (v, c) => ({ v, f: B, ...(c != null && { c: B.map(() => c) }) });
/** several boxes in one state: [[x,y,z,w,d,h,turn], color] */
const many = (...l) => ({ v: l.flatMap(([b]) => box(...b)), f: l.flatMap((_, i) => B.map((f) => f.map((k) => k + i * 8))), c: l.flatMap(([, c]) => B.map(() => c)) });
/** cut of a board whose upper right corner is rounded: rx across and rz up */
const edge = (x, rx, rz) => [[0, -.3], [.9, -.3], ...[0, 1, 2, 3, 4].map((i) => { const a = (i / 4) * Math.PI / 2; return [.9 - rx + rx * Math.cos(a), .3 - rz + rz * Math.sin(a)]; }), [0, .3]].flatMap(([a, b]) => [+(x + a).toFixed(3), 0, +b.toFixed(3)]);
const range = (a, n) => Array.from({ length: n }, (_, i) => a + i);
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Move, rotate<br>and measure', 'Mover, girar<br>y medir') },
    slot(
      mesh([], [['#0', 'a'], ['#2.1', 'b', 1.4], ['#2.2', 'c', 0.6]], { states: { a: many([[0, 0, .4, 1, .6, .8], 1]), b: many([[0, 0, .9, 2.6, 1.6, 1.8], 1]), c: many([[-.5, 0, .9, 2.6, 1.6, 1.8], 1], [[1.35, -.4, .22, .24, .24, .44], 0]) }, pal: ['#ff8fb6', '#a9754a'], h: 44, w: 84, out: '#3', spin: 5, show: { grid: 1 }, cam: { dist: 6.5, z: 0.8 } }),
      pic('desk', '#3')),
    lines(['#2.1', 'By eye, any size seems right', 'A ojo, cualquier tamaño parece bien'], ['#2.2', 'Beside a chair, it does not', 'Junto a una silla, ya no'], ['#3', 'A desk with real measurements', 'Un escritorio con medidas reales']),
  ] },
  { id: 'boxes', from: '#5', items: [
    kick('Think of it as boxes', 'Piensa en cajas'),
    mesh('desk', [['#5', 'cube'], ['#6', 'top', 0.8], ['#6.1~0.4', 'up', 0.6], ['#8.1', 'leg1', 0.5], ['#8.1~0.3', 'leg2', 0.5], ['#8.1~0.5', 'leg3', 0.5], ['#8.1~0.7', 'leg4', 0.5]], { h: 38, w: 80, show: { grid: 1 }, cam: { dist: 4.4, z: 0.4 } }),
    need(['#6', ['How many?', '¿Cuántas?'], ['1 top + 4 legs', '1 tabla + 4 patas']], ['#7', ['How big?', '¿Cuánto miden?'], ['measure a real one', 'mide una de verdad']], ['#8', ['Where?', '¿Dónde van?'], ['at the corners', 'en las esquinas']]),
    lines(['#9', '0.7 + 0.05 = 0.75 m high', '0.7 + 0.05 = 0.75 m de alto']),
  ] },
  { id: 'three', from: '#10', items: [
    kick('Three actions', 'Tres acciones'),
    mesh([], [['#10', 'a'], ['#11', 'g', 0.9], ['#11~0.45', 'r', 0.9], ['#11~0.75', 's', 0.9], ['#12.3~0.6', 'a', 0.6]], { states: { a: one(box(0, 0, .5, 1, 1, 1)), g: one(box(0, 0, 1.5, 1, 1, 1)), r: one(box(0, 0, 1.5, 1, 1, 1, Math.PI / 4)), s: one(box(0, 0, 1.5, 1.6, 1.6, 1.6, Math.PI / 4)) }, h: 40, w: 80, spin: 0, show: { grid: 1 }, gridSize: 2, cam: { dist: 7, z: 1 } }),
    table('1fr 1.2fr 2fr', [['#11', 'G', ['move', 'mover'], 'G  Z  1  Enter'], ['#11~0.45', 'R', ['rotate', 'girar'], 'R  Z  45  Enter'], ['#11~0.75', 'S', ['scale', 'cambiar tamaño'], 'S  1.6  Enter']], { lit: true, w: 92 }),
    lines(['#12', 'An axis and a number', 'Un eje y un número'], ['#12.1', 'Without an axis: toward the mouse', 'Sin eje: hacia el ratón'], ['#12.2', 'Without a number: the mouse decides', 'Sin número: decide el ratón'], ['#12.3', 'Enter confirms, Esc cancels', 'Enter confirma, Esc cancela']),
  ] },
  { id: 'top', from: '#13', items: [
    kick('The top', 'La tabla'),
    act('c02-desk', [['#13', 0], ['#15', 'sidebar'], ['#16', 'dims'], ['#17', 'up'], ['#18', 'apply']]),
    table('1.2fr 1.6fr', [['#16', 'Dimensions', '1.4 · 0.7 · 0.05'], ['#17', 'G  Z', '0.725'], ['#18', 'Ctrl + A', 'Scale']], { lit: true }),
    lines(['#14', 'Start with the cube', 'Empieza con el cubo'], ['#15', 'N opens the numbers', 'N abre los números'], ['#16.1', 'Tab goes to the next one', 'Tab pasa al siguiente']),
  ] },
  { id: 'center', from: '#20', items: [
    kick('Why 0.725', 'Por qué 0.725'),
    mesh([], [['#20', 'a']], { states: { a: many([[0, 0, .35, .1, .1, .7], 0], [[0, 0, .725, 1, .5, .05], 1]) }, pal: ['#9a9aad', '#a9754a'], flat: true, spin: 0, h: 44, w: 84, cam: { yaw: 0, pitch: 0, dist: [1.5, ['#20.1', 0.55, 1.6]], z: [0.4, ['#20.1', 0.69, 1.6]] },
      notes: [{ at: '#20.1', p: [0, 0, .725], text: L('center of the top', 'centro de la tabla'), dx: 0.12, dy: -0.22 }, { at: '#20.2', p: [0, 0, .7], text: '0.7', dx: -0.14, dy: 0.2 }] }),
    table('1.6fr 1fr', [['#20.3', ['the leg', 'la pata'], '0.7'], ['#20.3~0.4', ['half the top', 'media tabla'], '0.025'], ['#20.3~0.7', ['Location Z', 'Location Z'], '0.725']], { lit: true }),
  ] },
  { id: 'apply', from: '#21', items: [
    kick('Apply the scale', 'Aplica la escala'),
    table('1.2fr 1fr 1fr 1fr', [['#22', ['before', 'antes'], '0.7', '0.35', '0.025'], ['#22~0.5', ['after', 'después'], '1', '1', '1']], { head: ['Scale', 'X', 'Y', 'Z'] }),
    slot(
      mesh([], [['#22', 'a']], { states: { a: one(box(0, 0, 0, 1.4, .7, .05), 0) }, pal: ['#a9754a'], spin: 6, h: 32, w: 84, out: '#24', cam: { yaw: 35, pitch: 24, dist: 2.4 } }),
      // the corner of a board, cut: a round edge that is as wide as it is high, and the same one flattened
      mesh([], [['#24', 'a']], { states: { a: { v: [...edge(-1.25, .3, .3), ...edge(.35, .5, .05)], f: [range(0, 8), range(8, 8)], c: [0, 1] } }, pal: ['#7ee6d2', '#ff8fb6'], unlit: true, flat: true, spin: 0, h: 32, w: 84, at: '#24', cam: { yaw: 0, pitch: 0, dist: 2.2, z: 0 },
        notes: [{ at: '#24', p: [-.42, 0, .22], text: L('applied', 'aplicada'), dx: 0.03, dy: -0.2 }, { at: '#24.1', p: [1.05, 0, .27], text: L('not applied', 'sin aplicar'), dx: -0.02, dy: -0.18 }] })),
    lines(['#23', 'It measures the same', 'Mide lo mismo'], ['#23.1', 'What changes is how it is stored', 'Cambia cómo se guarda'], ['#24', 'If not, the edges come out flattened', 'Si no, los bordes salen aplastados'], ['#24.2', 'Whenever you change a size', 'Siempre que cambies un tamaño']),
  ] },
  { id: 'legs', from: '#25', items: [
    kick('One leg, four times', 'Una pata, cuatro veces'),
    act('c02-legs', [['#26', 'add'], ['#27', 4.2], ['#28', 'place'], ['#29', 'copy'], ['#30', 'both'], ['#31', 18.6]]),
    table('1.2fr 1.6fr', [['#27', 'Dimensions', '0.06 · 0.06 · 0.7'], ['#28', 'Location', '0.64 · 0.29 · 0.35'], ['#29', 'Shift + D  X', '-1.28'], ['#31', 'Shift + D  Y', '-0.58']], { lit: true }),
    lines(['#29.2', 'Two legs', 'Dos patas'], ['#31.1', 'Four legs', 'Cuatro patas']),
  ] },
  { id: 'numbers', from: '#33', items: [
    kick('Where the numbers come from', 'De dónde salen los números'),
    mesh([], [['#33', 'a']], { states: { a: many([[0, 0, 0, 1.4, .7, .02], 1], [[.64, .29, .04, .06, .06, .06], 0], [[-.64, .29, .04, .06, .06, .06], 0], [[.64, -.29, .04, .06, .06, .06], 0], [[-.64, -.29, .04, .06, .06, .06], 0]) }, pal: ['#ff8fb6', '#a9754a'], spin: 0, flat: true, h: 40, w: 86, cam: { yaw: 0, pitch: 90, dist: 1.35 },
      notes: [{ at: '#33.1', p: [.7, 0, .02], text: '0.7', dx: -0.1, dy: 0.1 }, { at: '#33.3', p: [.64, .29, .05], text: '0.64', dx: -0.1, dy: 0.14 }, { at: '#33.4', p: [-.64, .29, .05], text: '-0.64', dx: 0.1, dy: 0.14 }] }),
    table('1.8fr 1fr', [['#33.1', ['edge of the top', 'borde de la tabla'], '0.7'], ['#33.2', ['half a leg', 'media pata'], '- 0.03'], ['#33.2~0.6', ['a little further in', 'un poco hacia dentro'], '- 0.03'], ['#33.3', ['center of the leg', 'centro de la pata'], '0.64']], { lit: true }),
    lines(['#33.4', 'From one leg to the other: 1.28', 'De una pata a la otra: 1.28'], ['#34', 'In the search, mesh cube', 'En el buscador, mesh cube']),
  ] },
  { id: 'origin', from: '#35', items: [
    kick('The origin', 'El origen'),
    mesh([], [['#35', 'a'], ['#36.1', 'b', 1.4], ['#37.2', 'd', 0.6], ['#37.3', 'e', 0.5], ['#37.3~0.4', 'f', 1.3]], { states: {
      a: one(box(0, 0, .5, 1.2, .5, 1), 0), b: one(box(0, 0, .5, 1.2, .5, 1, Math.PI / 2), 0),
      d: many([[0, 0, .725, 1.4, .7, .05], 0], [[.64, .29, .35, .06, .06, .7], 0], [[-.64, .29, .35, .06, .06, .7], 0], [[.64, -.29, .35, .06, .06, .7], 0], [[-.64, -.29, .35, .06, .06, .7], 0]),
      e: one(box(.45, 0, 1, .9, .06, 2), 0), f: one(box(.45 * Math.cos(1.1), .45 * Math.sin(1.1), 1, .9, .06, 2, 1.1), 0) }, pal: ['#a9754a'], h: 42, w: 80, spin: 0, show: { grid: 1 }, gridSize: 2, cam: { dist: [5, ['#37.3', 6.4, 0.8]], z: [0.4, ['#37.3', 0.9, 0.8]] }, notes: [{ at: '#36', p: [0, 0, 0], text: 'Origin', dx: -0.12, dy: 0.1 }] }),
    need(['#37.2', ['furniture', 'un mueble'], ['at the bottom, in the center', 'abajo, en el centro']], ['#37.3', ['a door', 'una puerta'], ['at the hinge', 'en la bisagra']]),
    lines(['#36.1', 'The object turns around it', 'El objeto gira alrededor de él'], ['#37.1', 'How will you use the object?', '¿Cómo vas a usar el objeto?']),
  ] },
  { id: 'join', from: '#38', items: [
    kick('One single object', 'Un solo objeto'),
    act('c02-origin', [['#38', 0], ['#39', 0.45], ['#40', 2.2], ['#41', 'origin'], ['#42', 'applyall'], ['#43', 'name'], ['#45', 'turn']]),
    table('1fr 1.8fr', [['#39', 'Shift', ['the active one, at the end', 'el activo, al final']], ['#40', 'Ctrl + J', ['join', 'unir']], ['#41', 'F3', 'origin to 3d'], ['#42', 'Ctrl + A', 'All Transforms'], ['#43', 'F2', 'Desk']], { lit: true }),
    lines(['#45', 'Turn it to check', 'Gíralo para comprobarlo'], ['#45.2', 'It does not leave the floor', 'No se levanta del suelo'], ['#46', 'desk.blend', 'desk.blend']),
  ] },
  { id: 'try', from: '#48', items: [
    kick('Your turn', 'Te toca a ti'),
    mesh([], [['#48', 'a'], ['#50', 'b', 0.6], ['#51', 'c', 0.6]], { states: {
      a: many([[0, 0, .43, .42, .42, .04], 0], [[0, .19, .68, .42, .04, .46], 0], [[.18, .18, .2, .04, .04, .41], 0], [[-.18, .18, .2, .04, .04, .41], 0], [[.18, -.18, .2, .04, .04, .41], 0], [[-.18, -.18, .2, .04, .04, .41], 0]),
      b: many([[-.42, 0, .9, .03, .3, 1.8], 0], [[.42, 0, .9, .03, .3, 1.8], 0], ...[0, 1, 2, 3, 4].map((i) => [[0, 0, .015 + i * .4425, .81, .3, .03], 0])),
      c: many([[0, 0, .725, 1.4, .7, .05], 0], [[.64, .29, .35, .06, .06, .7], 0], [[-.64, .29, .35, .06, .06, .7], 0], [[.64, -.29, .35, .06, .06, .7], 0], [[-.64, -.29, .35, .06, .06, .7], 0], [[0, -.55, .43, .42, .42, .04], 1], [[0, -.74, .68, .42, .04, .46], 1], [[.18, -.37, .2, .04, .04, .41], 1], [[-.18, -.37, .2, .04, .04, .41], 1], [[.18, -.73, .2, .04, .04, .41], 1], [[-.18, -.73, .2, .04, .04, .41], 1]) },
      pal: ['#a9754a', '#ff8fb6'], h: 46, w: 84, show: { grid: 1 }, gridSize: 2, cam: { dist: [2.6, ['#50', 4.6, 0.8], ['#51', 4.4, 0.6]], z: [0.45, ['#50', 0.9, 0.8], ['#51', 0.45, 0.6]] } }),
    lines(['#49', 'A chair: the seat, at 0.45 m', 'Una silla: el asiento, a 0.45 m'], ['#50', 'A shelf: five boards, equal gaps', 'Una estantería: cinco tablas iguales'], ['#51', 'Do the legs fit?', '¿Caben las piernas?'], ['#54', 'Where is the origin of a sword?', '¿Dónde está el origen de una espada?']),
  ] },
];
