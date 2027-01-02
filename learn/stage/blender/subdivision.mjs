// Stage of "Subdivision surfaces": a cube that gets smooth, a cut that makes an edge firm, the armchair from boxes to cloth, and velvet: hairs seen from the front and from the side.
import { L, kick, slot, table, lines, mesh, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
import { box, cutBox, divide } from '../../lib/stage-shapes.mjs';
const cube = box(0, 0, 0, 1, 1, 1), flat = divide(cube, 2, false), soft = divide(cube, 2), cut = (z) => divide(cutBox(z), 2), cam = { yaw: 32, pitch: 24, dist: 2.5, z: 0 };
// Short hairs that come out of the cloth, seen from the side; A leans them and B lights the tips.
const hairs = 'vec2 p=(U-vec2(.5,.3))*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);k=mix(k,vec3(.02,.09,.1),smoothstep(.003,-.003,p.y));float h=clamp(p.y/.34,0.,1.);float x=p.x-A*h*h*.16;float c=fract(x*26.)-.5;float w=mix(.32,.1,h);float s=smoothstep(w+.08,w-.02,abs(c))*step(0.,p.y)*step(p.y,.34+.02*sin(floor(x*26.)*7.));vec3 t=mix(vec3(.02,.1,.11),mix(vec3(.05,.24,.25),vec3(.45,.95,.95),B),h*h);k=mix(k,t,s);return raw(k);';
// A ball of velvet; A leans the hairs, B is the amount of fuzz.
const ball = 'vec2 p=(U-.5)*vec2(1.6,1.)/.4;float r=length(p);vec3 k=vec3(.05,.04,.09);if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r));float l=max(dot(n,normalize(vec3(.4,.7,.6))),0.);vec3 h=normalize(n+vec3(0.,A,0.));float t=pow(1.-abs(h.z),2.)*B;vec3 c=vec3(.05,.24,.25);c=c*(.22+l*.75)+(c*1.7+.1)*t*(.35+l*.9);k=mix(k,pow(c,vec3(.6)),smoothstep(1.,.985,r));}return raw(k);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Subdivision surfaces', 'Superficies de subdivisión') },
    pic('armchair-steps', '#1'),
    lines(['#2.3', 'With cubes, as hard as a box', 'Con cubos, duro como una caja'], ['#2.4', 'Hundreds of points for one arm', 'Cientos de puntos para un brazo'], ['#3', 'Few points, and a smooth shape', 'Pocos puntos, y una forma suave']),
  ] },
  { id: 'what', from: '#5', items: [
    kick('Divide and smooth', 'Dividir y suavizar'),
    slot(
      mesh([], [['#5', 'a'], ['#6.1', 'b', 1.4]], { states: { a: flat, b: soft }, spin: 12, h: 38, w: 80, out: '#7', cam }),
      act('c08-cube', [['#7', 0], ['#8', 'one'], ['#9', 'two'], ['#9~0.5', 'three'], ['#10', 'cage']], { at: '#7' })),
    table('1fr 1.4fr', [['#6.1', ['each face', 'cada cara'], ['becomes four', 'se hace cuatro']], ['#6.1~0.6', ['the points', 'los puntos'], ['come closer', 'se acercan']], ['#10.1', ['what you move', 'lo que mueves'], ['still eight points', 'aún ocho puntos']]], { lit: true }),
    lines(['#6.3', 'The cage surrounds the shape', 'La jaula rodea a la forma'], ['#8', 'Ctrl + 1', 'Ctrl + 1'], ['#9', 'Ctrl + 2 · Ctrl + 3', 'Ctrl + 2 · Ctrl + 3']),
  ] },
  { id: 'level', from: '#12', items: [
    kick('Four times more, each level', 'Cuatro veces más, cada nivel'),
    table('1fr 1fr', [['#12', '0', '712'], ['#12~0.4', '1', '2688'], ['#12~0.6', '2', ['10,608', '10 608']], ['#12~0.8', '3', ['42,288', '42 288']]], { lit: true, head: [['level', 'nivel'], ['triangles', 'triángulos']] }),
    lines(['#13.1', 'The lowest one that looks good', 'El más bajo que se vea bien'], ['#13.2', 'Furniture: almost always 2', 'Un mueble: casi siempre 2']),
  ] },
  { id: 'hard', from: '#14', items: [
    kick('Where is it hard?', '¿Dónde es duro?'),
    mesh([], [['#14', 'a'], ['#16.1', 'b', 2]], { states: { a: cut(0), b: cut(-.9) }, spin: 0, h: 36, w: 80, cam: { ...cam, pitch: 12 } }),
    table('1.3fr 1.2fr', [['#15.2', ['a cut near the edge', 'un corte cerca'], 'Ctrl + R'], ['#15.2~0.4', 'Crease', 'Shift + E · 1'], ['#15.2~0.7', ['on all the edges', 'en todos los bordes'], 'Bevel']], { lit: true }),
    lines(['#15', 'It rounds everything', 'Lo redondea todo'], ['#16.2', 'Two rows together: little space to bend', 'Dos filas juntas: poco espacio para doblar'], ['#16.3', 'The closer, the firmer', 'Cuanto más juntas, más firme']),
  ] },
  { id: 'body', from: '#17', items: [
    kick('First, with boxes', 'Primero, con cajas'),
    act('c08-frame', [['#18', 0], ['#19', 'add'], ['#20', 'arms'], ['#21', 20.0], ['#22', 'back'], ['#23', 'u'], ['#24', 'three'], ['#24.1', 'tall'], ['#25', 'lean']]),
    table('1.5fr 1.2fr', [['#19.1', ['a cube', 'un cubo'], '0.82 · 0.76 · 0.22'], ['#20', ['the arms', 'los brazos'], ['Ctrl + R, twice', 'Ctrl + R, dos']], ['#23.1', ['a U of five faces', 'una U de cinco caras'], 'E 0.2'], ['#24.1', ['the back', 'el respaldo'], 'E 0.36']], { lit: true }),
    lines(['#18.1', 'Nothing soft yet', 'Todavía nada blando'], ['#25', 'G · Y · 0.06', 'G · Y · 0.06'], ['#27.1', 'The sizes come from a person', 'Las medidas salen de una persona'], ['#27.3', 'Measure one at home', 'Mide uno de tu casa']),
  ] },
  { id: 'wings', from: '#28', items: [
    kick('Two pieces for the head', 'Dos piezas para la cabeza'),
    act('c08-ears', [['#29', 0], ['#30', 'arch'], ['#31', 'faces'], ['#31.1', 'ears'], ['#32', 'low'], ['#33', 'open'], ['#35', 'look']]),
    table('1.5fr 1.2fr', [['#30.1', ['the arch', 'el arco'], 'G · Z · 0.07'], ['#31.1', ['the wings', 'las orejas'], 'E · Y · -0.17'], ['#32.1', ['their edge', 'su borde'], 'G · Z · -0.06'], ['#33.1', ['the arms', 'los brazos'], 'S · X · 1.1']], { lit: true }),
    lines(['#29.1', 'They stopped the cold air', 'Paraban el aire frío'], ['#35', 'Only 52 points', 'Solo 52 puntos'], ['#35.1', 'Recognize it in boxes first', 'Primero, que se reconozca en cajas']),
  ] },
  { id: 'soft', from: '#36', items: [
    kick('Bevel first, then smooth', 'Primero Bevel, después suave'),
    act('c08-soft', [['#36', 0], ['#37', 'ball'], ['#37.3', 'undo'], ['#38', 'bevel'], ['#39', 'soft'], ['#40', 'smooth'], ['#42', 'look']]),
    table('1.2fr 1.4fr', [['#38', 'Bevel', '0.03 · 2'], ['#39', 'Ctrl + 2', ['the shape is kept', 'la forma se conserva']], ['#40', 'F3', 'shade smooth']], { lit: true }),
    lines(['#37.1', 'Too soft: it looks like dough', 'Demasiado blando: parece una masa'], ['#42.1', 'The list, from top to bottom', 'La lista, de arriba abajo'], ['#42.2', 'Bevel adds rows; the other uses them', 'Bevel añade filas; la otra las usa'], ['#43.1', 'One number: soft or firm', 'Un número: blando o firme']),
  ] },
  { id: 'cushion', from: '#44', items: [
    kick('A full cushion', 'Un cojín lleno'),
    act('c08-cushion', [['#45', 'add'], ['#46', 'puff'], ['#47.1', 'bevel'], ['#47.1~0.6', 'soft'], ['#50', 'look']]),
    table('1.3fr 1.3fr', [['#45', ['a cube', 'un cubo'], '0.49 · 0.6 · 0.12'], ['#46.1', 'I', '0.1'], ['#46.2', 'G · Z', '0.05'], ['#47.1', 'Bevel · Ctrl + 2', '0.02 · 2']], { lit: true }),
    lines(['#50.1', 'The filling pushes in the center', 'El relleno empuja en el centro'], ['#50.2', 'The seam holds the edges', 'La costura sujeta los bordes']),
  ] },
  { id: 'legs', from: '#51', items: [
    kick('One leg, four legs', 'Una pata, cuatro patas'),
    act('c08-legs', [['#52', 'add'], ['#53', 'local'], ['#54', 'wide'], ['#55', 'mirror'], ['#58', 'look']]),
    table('1.3fr 1.3fr', [['#53', ['numpad /', '/ numérico'], ['only the leg', 'solo la pata']], ['#54.1', ['the top', 'arriba'], 'S 2'], ['#55.1', 'Mirror Object', ['the armchair', 'el sillón']], ['#55.2', 'Axis', 'X · Y']], { lit: true }),
    lines(['#55.3', 'One becomes four', 'Una se convierte en cuatro'], ['#58.1', 'Cut wood: hard edges', 'Madera cortada: bordes duros'], ['#58.2', 'Hard and soft, side by side', 'Lo duro y lo blando, juntos']),
  ] },
  { id: 'velvet', from: '#59', items: [
    kick('What do I see in velvet?', '¿Qué veo en el terciopelo?'),
    slot(
      plane('#59', hairs, { h: 32, out: '#64', params: { A: [0, ['#63.1', 1, 1.4]], B: [0, ['#61.3', 1, 1]] }, cap: L('hairs, seen from the side', 'los pelos, vistos de lado') }),
      plane('#64', ball, { h: 32, params: { A: [0, ['#64.1', .6, 2]], B: [1] }, cap: L('dark from the front, light at the side', 'oscuro de frente, claro de lado') })),
    table('1.1fr 1.7fr', [['#61.2', ['from the front', 'de frente'], ['the dark bottom', 'el fondo oscuro']], ['#61.3', ['from the side', 'de lado'], ['the tips, with light', 'las puntas, con luz']], ['#62.1', 'dot(n, v)', ['1 front, 0 side', '1 de frente, 0 de lado']], ['#63.2', ['a hand', 'una mano'], ['leans the normal', 'inclina la normal']]], { lit: true }),
    lines(['#64.1', 'It needs smooth normals', 'Necesita normales suaves']),
  ] },
  { id: 'paint', from: '#65', items: [
    kick('Three pieces, three colors', 'Tres piezas, tres colores'),
    act('c08-paint', [['#66', 'fabric'], ['#66~0.4', 'cushion'], ['#66~0.7', 'legs'], ['#69', 'end']]),
    table('1fr 1fr .7fr .7fr', [['#66', 'Fabric', '000000', '0', '0'], ['#66~0.4', 'Cushion', '00FF00', '0', '1'], ['#66~0.7', 'Legs', 'FF0000', '1', '0']], { lit: true, head: ['', 'Hex', ['red', 'rojo'], ['green', 'verde']] }),
    lines(['#66.1', 'The modifiers stay', 'Los modificadores se quedan'], ['#68', 'Softer while you paint: it is normal', 'Más blando al pintar: es normal'], ['#69.1', 'The file uses Levels Viewport', 'El archivo usa Levels Viewport']),
  ] },
  { id: 'code', from: '#70', items: [
    kick('Lean, then compare', 'Inclinar, y comparar'),
    code('#71', ['Velvet.cs', 'vec3 hair = normalize(n + new vec3(0f, Settings.Combed, 0f));\nfloat tips = pow(1f - abs(dot(hair, v)), 2f);'], ['Terciopelo.cs', 'vec3 pelo = normalize(n + new vec3(0f, Ajustes.Peinado, 0f));\nfloat puntas = pow(1f - abs(dot(pelo, v)), 2f);']),
    plane('#72', ball, { h: 30, params: { A: [0, ['#72', .9, 1.6], ['#72.1', 0, 1.2]], B: [1] } }),
    table('1fr 1fr', [['#73', ['front', 'de frente'], '0'], ['#73~0.4', ['side', 'de lado'], '1'], ['#73.1', 'abs', ['dot can be negative', 'dot puede ser negativo']]], { lit: true }),
  ] },
  { id: 'see', from: '#74', items: [
    kick('Look at it', 'Míralo'),
    hub('armchair', [['#74', 0], ['#75', 'drop'], ['#76', 'slide'], ['#76.2', 'slide@1'], ['#77', 'slide@2'], ['#78', 'slide@3'], ['#79', 'tint']]),
    lines(['#75', 'Drag armchair.glb', 'Arrastra armchair.glb'], ['#76.1', 'A normal cloth, with no life', 'Una tela normal, sin vida'], ['#77.1', 'As when you pass your hand', 'Como cuando pasas la mano'], ['#78.1', 'Areas combed in another way', 'Zonas peinadas de otra manera'], ['#79.1', 'The cushion does not change', 'El cojín no cambia']),
  ] },
  { id: 'try', from: '#82', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('armchair-shader', '#82'),
    lines(['#84', 'A cup, with a curve for its handle', 'Una taza, con una curva para el mango'], ['#85', 'A sofa for three', 'Un sofá de tres plazas'], ['#86', 'A small cushion with thin corners', 'Un cojín con las puntas finas'], ['#87', 'Fibers that move with time', 'Pelos que se mueven con el tiempo'], ['#92', 'A pillow or a book?', '¿Una almohada o un libro?']),
  ] },
];
