// Stage of "Clean topology and normals": a grid that becomes a circle and an arch, a ball with flat and smooth normals, faces that look inwards, and a clock whose hands know what they are by their color.
import { L, kick, slot, table, lines, mesh, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// The front of the clock: five rows of five points. round puts the eight points around the middle on a circle; arch raises the top row.
const grid = (round, arch) => { const v = [], f = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { let x = (i - 2) * .25, z = (j - 2) * .3; if (round && Math.max(Math.abs(i - 2), Math.abs(j - 2)) === 1) { const l = Math.hypot(x, z); x *= .383 / l; z *= .383 / l; } if (arch && j === 4) z += [0, .19, .25, .19, 0][i]; v.push(+x.toFixed(4), 0, +z.toFixed(4)); if (i < 4 && j < 4) { const o = j * 5 + i; f.push([o, o + 1, o + 6, o + 5]); } } return { v, f }; };
const front = { yaw: 14, pitch: 8, dist: 2.5, z: 0 };
// A ball. A goes from one normal for each face to blended normals, B turns the right half inside out.
const ball = 'vec2 p=(U-.5)*vec2(1.6,1.)/.4;float r=length(p);vec3 k=vec3(.05,.04,.09);if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r));float th=atan(n.x,n.z),ph=asin(clamp(n.y,-1.,1.));float s=.5236;th=(floor(th/s)+.5)*s;ph=(floor(ph/s)+.5)*s;vec3 q=vec3(sin(th)*cos(ph),sin(ph),cos(th)*cos(ph));vec3 m=normalize(mix(q,n,A));float i=step(.28,p.x)*B;vec3 w=m*mix(1.,-1.,i);float l=max(dot(w,normalize(vec3(.35,.6,.7))),0.);vec3 c=vec3(.62,.6,.68)*(.12+l*.85);c=mix(c,vec3(.9,.1,.08)*(.35+.4*abs(m.z)),i*C);k=mix(k,pow(c,vec3(.7)),smoothstep(1.,.985,r));}return raw(k);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Clean topology and normals', 'Topología limpia y normales') },
    pic('clock-shader', '#1'),
    lines(['#2.1', 'Right in Blender, wrong in the viewer', 'Bien en Blender, mal en el visor'], ['#2.4', 'The mesh is dirty', 'La malla está sucia'], ['#3', 'Find the faults and fix them', 'Encontrar los fallos y arreglarlos']),
  ] },
  { id: 'faces', from: '#5', items: [
    kick('How it is connected', 'Cómo está conectada'),
    act('c09-ngon', [['#7', 0], ['#7.1', 'mesh'], ['#9', 'two'], ['#9.2', 'look']]),
    table('1fr .7fr 1.8fr', [['#6', 'Quad', '4', ['almost always', 'casi siempre']], ['#6.1', ['Triangle', 'Triángulo'], '3', ['flat or hidden areas', 'zonas planas o escondidas']], ['#7.1', 'N-gon', '5 +', ['only flat, never smoothed', 'solo plano, sin suavizar']]], { lit: true, head: [['face', 'cara'], ['sides', 'lados'], ['for', 'para']] }),
    lines(['#7.1', 'Left: 17 points on one face', 'Izquierda: 17 puntos en una cara'], ['#7.2', 'Right: all quads', 'Derecha: todo quads'], ['#9.3', 'All the cuts go to one point', 'Todos los cortes van a un punto'], ['#10.3', 'What happens to the mesh next?', '¿Qué va a pasar después con la malla?']),
  ] },
  { id: 'idea', from: '#11', items: [
    kick('A circle inside a square', 'Un círculo dentro de un cuadrado'),
    mesh([], [['#12', 'a'], ['#12.2~0.5', 'b', 1.6]], { states: { a: grid(false, false), b: grid(true, false) }, spin: 0, h: 38, w: 80, cam: front }),
    lines(['#12.1', 'Clocks, buttons, round windows, eyes', 'Relojes, botones, ventanas redondas, ojos'], ['#12.2', 'Eight points become a circle', 'Ocho puntos se vuelven un círculo'], ['#13', 'clock.blend', 'clock.blend']),
  ] },
  { id: 'grid', from: '#14', items: [
    kick('From a grid to a circle', 'De cuadrícula a círculo'),
    act('c09-grid', [['#14', 'add'], ['#15', 'cuts'], ['#16', 'four'], ['#17', 'edge'], ['#18', 'sphere'], ['#19', 'size']]),
    table('1.5fr 1.3fr', [['#15.1', ['two times three cuts', 'dos veces tres cortes'], 'Ctrl + R'], ['#17', ['only the outline', 'solo el contorno'], 'boundary of selected'], ['#18', 'To Sphere', 'Shift + Alt + S · 1'], ['#19', ['the size', 'el tamaño'], 'S 1.15']], { lit: true }),
    lines(['#15.2', '16 squares', '16 cuadrados'], ['#17.2', 'Eight points', 'Ocho puntos'], ['#18.2', 'All at the same distance', 'Todos a la misma distancia'], ['#21.1', 'The center stays where it is', 'El centro se queda en su sitio'], ['#22.1', 'A ring will cover the edge', 'Un aro va a tapar el borde']),
  ] },
  { id: 'hole', from: '#23', items: [
    kick('The recess and the arch', 'El hueco y el arco'),
    slot(
      act('c09-hole', [['#24', 'pick'], ['#24.1', 'in'], ['#25', 'arch'], ['#26', 'sides'], ['#27.1', 'bevel'], ['#27.1~0.5', 'soft']], { out: '#29' }),
      mesh([], [['#29', 'a'], ['#29.1', 'b', 1.4]], { at: '#29', states: { a: grid(true, false), b: grid(true, true) }, spin: 0, h: 38, w: 80, cam: front })),
    table('1.5fr 1.3fr', [['#24.1', ['the recess', 'el hueco'], 'E -0.012'], ['#25.1', ['the two sides', 'los dos lados'], 'G · Z · 0.0375'], ['#26', ['the center', 'el centro'], 'G · Z · 0.05'], ['#27.1', 'Bevel · Ctrl + 2', '0.005 · 2']], { lit: true }),
    lines(['#24.2', 'Negative: the face goes in', 'Negativo: la cara entra'], ['#26.2', 'An arch', 'Un arco'], ['#29', 'The same cuts, used twice', 'Los mismos cortes, dos veces']),
  ] },
  { id: 'dial', from: '#30', items: [
    kick('The dial and the ring', 'La esfera y el aro'),
    act('c09-dial', [['#31', 'dial'], ['#32', 'ring'], ['#33', 'depth']]),
    table('1.2fr 1.6fr', [['#31', 'Dial', '0.14 · 0.14 · 0.004'], ['#32', 'Ring', ['a curve, S 0.072', 'una curva, S 0.072']], ['#33', 'Depth', '0.0055']], { lit: true }),
  ] },
  { id: 'marks', from: '#35', items: [
    kick('One mark, twelve hours', 'Una marca, doce horas'),
    act('c09-marks', [['#36', 'mark'], ['#37', 'cursor'], ['#38', 'origin'], ['#39', 'array'], ['#39.2', 'twelve']]),
    table('1.3fr 1.4fr', [['#36.1', 'Ctrl + A', 'Scale'], ['#38.2', ['its origin', 'su origen'], ['the center of the clock', 'el centro del reloj']], ['#39.1', 'Shape', 'Circle'], ['#39.2', 'Count · Axis', '12 · Y']], { lit: true }),
    lines(['#37.2', 'The cursor goes to the center', 'El cursor va al centro'], ['#41', 'No scale applied: a squashed circle', 'Sin aplicar la escala: círculo aplastado']),
  ] },
  { id: 'hands', from: '#42', items: [
    kick('Both hands at twelve', 'Las dos agujas a las doce'),
    act('c09-hands', [['#43', 'hour'], ['#44', 'minute'], ['#45', 'pin'], ['#47', 'look']]),
    table('1fr 1.6fr', [['#43', 'Hour', '0.006 · 0.002 · 0.036'], ['#44', 'Minute', '0.004 · 0.002 · 0.052'], ['#45', 'Pin', ['a ball of 0.01', 'una bola de 0.01']]], { lit: true }),
    lines(['#47.1', 'The shader will turn them', 'Las va a girar el shader'], ['#47.2', 'Start at zero: the angle is the time', 'Empieza en cero: el ángulo es la hora']),
  ] },
  { id: 'base', from: '#48', items: [
    kick('The base', 'La base'),
    act('c09-base', [['#49', 'base'], ['#50', 'copy'], ['#51', 'foot'], ['#52', 'mirror']]),
    table('1.3fr 1.5fr', [['#49', 'Base', '0.25 · 0.14 · 0.025'], ['#50.1', 'copy modifiers', ['the same edges', 'los mismos bordes']], ['#51', 'Feet', ['a flat ball', 'una bola aplastada']], ['#52', 'Mirror', 'X · Y']], { lit: true }),
  ] },
  { id: 'normals', from: '#54', items: [
    kick('Where does it face?', '¿Hacia dónde mira?'),
    plane('#54', ball, { h: 32, params: { A: [1, ['#57', 0, .8], ['#57.3', 1, 2]], B: [0, ['#56.1', 1, .8], ['#57', 0, .6]], C: [0] } }),
    slot(
      table('1.2fr 1.6fr', [['#56.2', ['outer side', 'lado de fuera'], ['the light is right', 'la luz es correcta']], ['#56.3', ['flipped', 'al revés'], ['the light is wrong', 'la luz es incorrecta']], ['#56.4', ['in many engines', 'en muchos motores'], ['the face disappears', 'la cara desaparece']]], { lit: true, out: '#57' }),
      table('1fr 1.8fr', [['#57.2', 'Flat', ['one normal for each face', 'una normal por cara']], ['#57.3', 'Smooth', ['each vertex, the average', 'cada vértice, la media']], ['#57.4', 'Auto Smooth', ['the average, if the angle is small', 'la media, si el ángulo es pequeño']]], { lit: true })),
    lines(['#55.1', 'The light is calculated with it', 'La luz se calcula con ella'], ['#56.1', 'Inwards: the light is wrong', 'Hacia dentro: la luz sale mal'], ['#57.1', 'The normal is right, the shading is not', 'La normal está bien, el sombreado no'], ['#57.4', 'The same faces, and it looks round', 'Las mismas caras, y parece redonda'], ['#58.1', 'At a corner, the average is diagonal', 'En una esquina, la media va en diagonal'], ['#58.2', 'Bevel: the change stays on the edge', 'Bevel: el cambio se queda en el borde']),
  ] },
  { id: 'fix', from: '#59', items: [
    kick('Four faults, four repairs', 'Cuatro fallos, cuatro arreglos'),
    act('c09-fix', [['#60', 0], ['#61', 'overlay'], ['#62', 'merge'], ['#63', 'loose'], ['#64', 'inner'], ['#65', 'normals'], ['#67', 'out']]),
    table('1.4fr 1.4fr', [['#62.1', ['double points', 'puntos dobles'], 'M · By Distance'], ['#63', ['loose points', 'puntos sueltos'], 'delete loose'], ['#64.1', ['faces inside', 'caras por dentro'], 'interior faces · X'], ['#65', ['flipped faces', 'caras al revés'], 'A · Shift + N']], { lit: true }),
    lines(['#60.2', 'First, look: what is strange?', 'Primero, mira: ¿qué hay raro?'], ['#61.2', 'Red: it points inwards', 'Rojo: mira hacia dentro'], ['#65.2', 'No more red', 'Ya no hay rojo'], ['#67.1', 'Normals last: they need a closed shape', 'Las normales, al final: piden una forma cerrada'], ['#68', 'With every model you download', 'Con cada modelo que bajes']),
  ] },
  { id: 'checker', from: '#69', items: [
    kick('A model checker', 'Un revisor de modelos'),
    plane('#69', ball, { h: 28, params: { A: [1], B: [0, ['#71', 1, .8]], C: [0, ['#72.2', 1, 1]] } }),
    table('1.3fr 1.5fr', [['#71.1', ['if I see it', 'si la veo'], ['it points towards me', 'mira hacia mí']], ['#72.1', ['the calculation', 'el cálculo'], 'dot(n, v)'], ['#72.2', ['negative', 'negativo'], ['flipped', 'está al revés']]], { lit: true }),
    code('#73', ['Checker.cs', 'float towardsMe = dot(n, ToCamera(pixel.Point));\nfloat flipped = step(towardsMe, -0.12f);'], ['Revisor.cs', 'float haciaMi = dot(n, HaciaLaCamara(pixel.Punto));\nfloat alReves = step(haciaMi, -0.12f);']),
    lines(['#74.1', 'A small margin for rounded edges', 'Un margen pequeño para los bordes redondos']),
  ] },
  { id: 'check', from: '#75', items: [
    kick('Look for the red', 'Busca el rojo'),
    hub('check', [['#75', 'drop'], ['#76', 'turn'], ['#77', 'slide'], ['#77.3', 'slide+2.5'], ['#78', 'drop@1']]),
    lines(['#76', 'Red: it points inwards', 'Rojo: mira hacia dentro'], ['#77.2', 'Red: right · Green: up · Blue: forward', 'Rojo: derecha · Verde: arriba · Azul: delante'], ['#77.3', 'A sudden change: a hard edge', 'Un cambio brusco: un borde duro'], ['#78.1', 'The clock is clean', 'El reloj está limpio'], ['#80.1', 'For every model you make', 'Para cada modelo que hagas']),
  ] },
  { id: 'clock', from: '#81', items: [
    kick('A clock that works', 'Un reloj que funciona'),
    table('1fr .6fr .6fr .6fr', [['#85', 'Wood', '0', '0', '0'], ['#85~0.3', 'Brass', '0', '1', '0'], ['#85~0.6', 'Dial', '1', '1', '0'], ['#86.1', 'Marks', '1', '1', '1'], ['#86.1~0.3', 'Hour', '0', '1', '1'], ['#86.1~0.6', 'Minute', '1', '0', '1']], { lit: true, head: ['', ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul']] }),
    lines(['#83.2', 'One turn in 12 hours, one turn in 1', 'Una vuelta en 12 horas, otra en 1'], ['#84.1', 'Each vertex knows it by its color', 'Cada vértice lo sabe por su color'], ['#85.2', 'Three numbers: eight combinations', 'Tres números: ocho combinaciones'], ['#86.1', 'Everything dark has blue', 'Todo lo oscuro lleva azul']),
  ] },
  { id: 'paint', from: '#87', items: [
    kick('Join and paint', 'Unir y pintar'),
    act('c09-paint', [['#87', 'convert'], ['#87.1', 'wood'], ['#87.1~0.4', 'dial'], ['#89', 'minute']]),
    table('1.4fr 1.5fr .9fr', [['#89.2', ['scale', 'escala'], '2 / 0.314', '6.37'], ['#89.2~0.4', ['from the middle', 'desde el centro'], '0.145 - 0.154', '-0.009'], ['#89.2~0.7', ['in the viewer', 'en el visor'], '-0.009 × 6.37', '-0.057']], { lit: true }),
  ] },
  { id: 'code', from: '#90', items: [
    kick('Multiply to say “and”', 'Multiplicar para decir «y»'),
    code('#90', ['Clock.cs', 'float hours = c.Y * c.Z * (1f - c.X);\nfloat minutes = c.X * c.Z * (1f - c.Y);\nfloat a = (hours * hour / 12f + minutes * hour) * 6.2832f;'], ['Reloj.cs', 'float horas = c.Y * c.Z * (1f - c.X);\nfloat minutos = c.X * c.Z * (1f - c.Y);\nfloat a = (horas * hora / 12f + minutos * hora) * 6.2832f;']),
    table('1fr .7fr .7fr .8fr .8fr', [['#92', 'Hour', '1', '1', '1 - 0', '1'], ['#92~0.4', 'Minute', '0', '1', '1 - 1', '0'], ['#92~0.7', 'Marks', '1', '1', '1 - 1', '0']], { lit: true, head: [['hours', 'horas'], ['green', 'verde'], ['blue', 'azul'], ['no red', 'sin rojo'], ['result', 'resultado']] }),
    lines(['#92.1', 'Any zero makes the result zero', 'Un solo cero deja el resultado en cero'], ['#93', '1 - x turns 0 and 1 around', '1 - x da la vuelta al 0 y al 1']),
  ] },
  { id: 'see', from: '#94', items: [
    kick('Look at it', 'Míralo'),
    hub('clock', [['#94', 0], ['#95', 'drop'], ['#96', 'slide'], ['#97', 'slide@1'], ['#98', 'slide@2'], ['#99', 'tint']]),
    lines(['#95', 'Drag clock.glb', 'Arrastra clock.glb'], ['#96.1', 'The two hands move together', 'Las dos agujas se mueven juntas'], ['#97.1', 'An hour every second', 'Una hora cada segundo'], ['#98', 'What time is it now?', '¿Qué hora es ahora?'], ['#99', 'Another wood', 'Otra madera']),
  ] },
  { id: 'try', from: '#101', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('clock-shader', '#101'),
    lines(['#103', 'A round button on a box', 'Un botón redondo en una caja'], ['#104', 'A free model, through the Checker', 'Un modelo gratis, por el Revisor'], ['#105', 'A second hand', 'Un segundero'], ['#106', 'From minute to minute: floor', 'De minuto en minuto: floor'], ['#113', 'Why does the round window wrinkle?', '¿Por qué se arruga la ventana redonda?']),
  ] },
];
