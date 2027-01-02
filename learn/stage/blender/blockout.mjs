// Stage of "From a drawing to the big shapes": big, medium and small; the size of the image; four cylinders; the angle of a leg; a copy turned around the center; the silhouette.
import { L, kick, say, slot, table, lines, need, mesh, act, pic, plane } from '../../lib/stage-kit.mjs';
const B = [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]], R = (x) => +x.toFixed(4);
/** a cylinder of n sides between two points */
const tube = (a, b, r, n = 12) => { const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d), w = d.map((x) => x / l), h = Math.abs(w[2]) < .9 ? [0, 0, 1] : [1, 0, 0], u0 = [w[1]*h[2]-w[2]*h[1], w[2]*h[0]-w[0]*h[2], w[0]*h[1]-w[1]*h[0]], m = Math.hypot(...u0), u = u0.map((x) => x / m), t = [w[1]*u[2]-w[2]*u[1], w[2]*u[0]-w[0]*u[2], w[0]*u[1]-w[1]*u[0]]; const v = []; for (const p of [a, b]) for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2; v.push(...p.map((x, k) => R(x + r * (Math.cos(g) * u[k] + Math.sin(g) * t[k])))); } return { v, f: [Array.from({ length: n }, (_, i) => n - 1 - i), Array.from({ length: n }, (_, i) => n + i), ...Array.from({ length: n }, (_, i) => [i, (i + 1) % n, (i + 1) % n + n, i + n])] }; };
const join = (...l) => { let o = 0; const r = { v: [], f: [], c: [] }; for (const [m, c] of l) { r.v.push(...m.v); r.f.push(...m.f.map((f) => f.map((k) => k + o))); r.c.push(...m.f.map(() => c)); o += m.v.length / 3; } return r; };
const TU = [[tube([-.35, 0, 1.35], [.35, 0, 1.35], .055), 0], [tube([.35, 0, 1.35], [.6, 0, 1.35], .07), 0], [tube([-.55, 0, 1.35], [-.35, 0, 1.35], .032), 0], [tube([-.63, 0, 1.35], [-.55, 0, 1.35], .02), 0]];
const CO = [[tube([0, 0, 1.12], [0, 0, 1.31], .035), 1], [tube([0, 0, 1.05], [0, 0, 1.12], .075), 1]];
const leg = (g, c = 2) => [tube([.05 * Math.cos(g), .05 * Math.sin(g), 1.08], [.5 * Math.cos(g), .5 * Math.sin(g), .05], .024, 4), c], G = Math.PI * 2 / 3, pal = ['#c9a25a', '#8d8d9c', '#a9754a', '#ff8fb6'];
const cam = { dist: 3.4, z: 0.75, pitch: 10, yaw: 20 };
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('From a drawing<br>to the big shapes', 'De un dibujo<br>a las formas grandes') },
    slot(pic('telescope-front', '#0', { w: 50, out: '#2.3' }), pic('telescope-blockout', '#2.3')),
    lines(['#2.1', 'The lantern came with its numbers', 'El farol venía con sus números'], ['#2.2', 'Your own objects will not', 'Tus propios objetos no'], ['#2.3', 'Get them from a photo or a drawing', 'Sácalos de una foto o de un dibujo']),
  ] },
  { id: 'sizes', from: '#5', items: [
    kick('Look before you model', 'Mira antes de modelar'),
    mesh([], [['#5', 'a'], ['#6.1~0.5', 'b', 0.6]], { states: { a: join(TU[0], TU[1], leg(0), leg(G), leg(2 * G)), b: join(...TU, ...CO, leg(0), leg(G), leg(2 * G)) }, pal, h: 38, w: 78, cam: { ...cam, z: 0.72 } }),
    table('1fr 1.8fr', [['#6', ['Big', 'Grande'], ['the tube and the legs', 'el tubo y las patas']], ['#6.1~0.5', ['Medium', 'Mediano'], ['column, center, eyepiece', 'columna, centro, ocular']], ['#8.2', ['Small', 'Pequeño'], ['rings and tips: later', 'anillos y puntas: después']]], { lit: true }),
    lines(['#7.1', 'A big mistake spoils the rest', 'Un error grande estropea el resto'], ['#7.3', 'A box: a second. A finished piece: an hour', 'Una caja: un segundo. Una pieza: una hora'], ['#8', 'Blockout: only simple shapes', 'Blockout: solo formas simples']),
  ] },
  { id: 'image', from: '#9', items: [
    kick('Bring in the image', 'Trae la imagen'),
    act('c04-ref', [['#10', 0], ['#10.1', 'front'], ['#11', 'add'], ['#12', 'browser']]),
    table('1fr 1.4fr', [['#10.1', ['Numpad 1', '1 numérico'], ['from the front', 'de frente']], ['#11', 'Shift + A', 'reference'], ['#12', ['file', 'archivo'], 'telescope-front.jpg']], { lit: true }),
  ] },
  { id: 'size', from: '#14', items: [
    kick('Its true size', 'Su tamaño verdadero'),
    slot(pic('telescope-front', '#14', { w: 56, out: '#16' }), act('c04-size', [['#16', 'data'], ['#17', 'size'], ['#18', 'back'], ['#19', 'opacity'], ['#20', 'floor']], { at: '#16' })),
    table('1fr 1.6fr', [['#17', 'Size', '2'], ['#18', 'Depth', 'Back'], ['#19', 'Opacity', '0.5'], ['#20', 'G  Z', '1']], { lit: true }),
    lines(['#15', 'Look for a measurement you know', 'Busca una medida conocida'], ['#15.2', 'The ruler: 2 meters', 'La regla: 2 metros'], ['#15.4', 'A door, a chair, a hand', 'Una puerta, una silla, una mano'], ['#18.1', 'It never covers the model', 'Nunca tapa el modelo'], ['#20.1', 'The floor, on the floor', 'El suelo, en el suelo']),
  ] },
  { id: 'tube', from: '#22', items: [
    kick('Four cylinders', 'Cuatro cilindros'),
    act('c04-tube', [['#22', 0], ['#24', 'add'], ['#25', 'turn'], ['#25.1', 'up'], ['#26', 'xray'], ['#27', 'front'], ['#28', 'rear'], ['#29', 'eye']]),
    table('1.4fr 1fr 1fr', [['#24', ['main tube', 'principal'], '0.11', '0.7'], ['#27', ['front', 'delante'], '0.14', '0.25'], ['#28', ['back', 'atrás'], '0.064', '0.2'], ['#29', ['eyepiece', 'ocular'], '0.04', '0.08']], { lit: true, head: ['', ['thickness', 'grosor'], ['length', 'largo']] }),
    lines(['#25', 'R, Y, 90 lays it down', 'R, Y, 90 lo tumba'], ['#26', 'Alt + Z: you see through it', 'Alt + Z: ves a través'], ['#31', 'The copy is already turned', 'La copia ya está girada'], ['#31.1', 'Change only what is different', 'Cambia solo lo distinto']),
  ] },
  { id: 'stand', from: '#32', items: [
    kick('The column and one leg', 'La columna y una pata'),
    act('c04-stand', [['#33', 'column'], ['#34', 'hub'], ['#35', 'leg'], ['#36', 27]]),
    table('1.1fr 1.6fr', [['#33', ['column', 'columna'], '0.07 · 0.07 · 0.19'], ['#34', ['center', 'centro'], '0.15 · 0.15 · 0.07'], ['#35', ['leg', 'pata'], '0.045 · 0.035 · 1.12'], ['#36.1', 'Rotation Y', '-23.6']], { lit: true }),
  ] },
  { id: 'angle', from: '#38', items: [
    kick('Where 23.6 comes from', 'De dónde sale el 23.6'),
    mesh([], [['#38', 'a'], ['#38.2', 'b', 0.6]], { states: { a: join(...CO, leg(0)), b: { ...join(...CO, leg(0)), v: [...join(...CO, leg(0)).v, .05, 0, 1.08, .05, 0, .05, .5, 0, .05], se: [[56, 57], [57, 58]] } }, pal, flat: true, spin: 0, h: 42, w: 80, cam: { yaw: 0, pitch: 0, dist: 1.9, x: 0.25, z: 0.6 },
      notes: [{ at: '#38.2', p: [.05, 0, .5], text: '1.03', dx: -0.1, dy: 0 }, { at: '#38.2', p: [.28, 0, .05], text: '0.45', dx: 0.06, dy: 0.08 }, { at: '#38.3', p: [.1, 0, .95], text: '23.6°', dx: 0.14, dy: -0.06 }] }),
    table('1.3fr 1fr', [['#38.2', ['it opens', 'se abre'], '0.45'], ['#38.2~0.5', ['it goes down', 'baja'], '1.03'], ['#38.3', ['the angle', 'el ángulo'], '23.6°']], { lit: true }),
    lines(['#38.1', 'From the center to the floor', 'Del centro al suelo'], ['#38.4', 'Or turn it until it matches', 'O gírala hasta que coincida']),
  ] },
  { id: 'turn', from: '#39', items: [
    kick('Turn a copy', 'Gira una copia'),
    slot(
      mesh([], [['#39', 'a'], ['#40.2', 'b', 0.9]], { states: { a: join(...CO, leg(0), leg(0, 3), leg(0, 3)), b: join(...CO, leg(0), leg(G, 3), leg(2 * G, 3)) }, pal, h: 38, w: 80, out: '#41', spin: 0, show: { grid: 1 }, gridSize: 1, cam: { dist: 3, z: 0.6, pitch: 38 } }),
      act('c04-legs', [['#41', 'pivot'], ['#42', 'second'], ['#43', 'third'], ['#44', 'look']], { at: '#41' })),
    table('1.2fr 1.5fr', [['#41', ['period  .', 'punto  .'], '3D Cursor'], ['#42', 'Shift + D  R  Z', '120'], ['#43', 'Shift + R', ['repeats', 'repite']], ['#46.1', ['period  .', 'punto  .'], 'Median Point']], { lit: true }),
    lines(['#40', 'Three equal legs, 120 degrees apart', 'Tres patas iguales, a 120 grados'], ['#41.2', 'The center of the rotations', 'El centro de los giros']),
  ] },
  { id: 'silhouette', from: '#47', items: [
    kick('Only the silhouette', 'Solo la silueta'),
    mesh([], [['#47', 'a']], { states: { a: { ...join(...TU, ...CO, leg(0), leg(G), leg(2 * G)), c: undefined } }, pal: ['#e9e4f4'], unlit: true, show: { e: 0 }, h: 40, w: 80, spin: 10, cam: { dist: [3.2, ['#49.2', 7, 1.6], ['#53', 3.2, 1]], z: 0.75, pitch: 8 } }),
    lines(['#48.1', 'Without lights or details', 'Sin luces ni detalles'], ['#49', 'Lighting: Flat', 'Lighting: Flat'], ['#50', 'Is it clear what it is?', '¿Se entiende qué es?'], ['#51', 'Something too thick or too thin?', '¿Algo muy grueso o muy fino?'], ['#52', 'Does it look stable?', '¿Se ve estable?'], ['#53', 'telescope.blend', 'telescope.blend']),
  ] },
  { id: 'try', from: '#55', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('telescope-blockout', '#55'),
    lines(['#56', 'A bicycle, in ten minutes', 'Una bicicleta, en diez minutos'], ['#57', 'An old chair, from its photo', 'Una silla antigua, desde su foto'], ['#58', 'A telescope for a child', 'Un telescopio de niño'], ['#62', 'Why do the big shapes matter more?', '¿Por qué importan más las grandes?']),
  ] },
];
