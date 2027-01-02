// Stage of "Plan a place before you build it": the path counted in seconds, where the origin of a house goes, what can be seen from the gate and the walk.
import { L, kick, slot, table, lines, act, hub, pic, plane, mesh } from '../../lib/stage-kit.mjs';
import { box, join } from '../../lib/stage-shapes.mjs';
// The map from above: the gate on the left and the north on the right. `solid` says if there is a house or a wall at a place, in meters.
const solid = (m, o) => `{vec2 k=${m};float y=mod(k.y+27.25,6.5)-3.25;float s=step(abs(k.x+12.),2.5)*step(abs(y),3.)*step(-27.3,k.y)*step(k.y,5.3);s=max(s,step(abs(k.x+2.),2.5)*step(abs(y),3.)*step(-27.3,k.y)*step(k.y,-7.7));s=max(s,step(abs(k.y+12.),2.5)*max(step(abs(k.x-5.5),3.),step(abs(k.x-12.),3.)));s=max(s,step(abs(k.x-17.),2.5)*max(step(abs(k.y+5.),3.),step(abs(k.y-4.),3.)*B));s=max(s,max(step(max(abs(k.x-16.)-2.5,abs(k.y-11.)-3.),0.),step(max(abs(k.x-8.5)-2.5,abs(k.y-15.)-3.),0.))*B);s=max(s,step(abs(k.y+29.),1.2)*step(2.3,abs(k.x+7.)));${o}=s;}`;
const map = 'vec2 m=vec2(2.5-(U.y-.5)*45.,(U.x-.5)*72.-1.);vec3 c=vec3(.09,.1,.12);c=mix(c,vec3(.2,.19,.18),step(abs(m.x+7.),2.5)*step(m.y,-9.)*step(-28.,m.y));c=mix(c,vec3(.2,.19,.18),step(abs(m.x-2.5),12.)*step(abs(m.y-1.),10.));float w=0.;' + solid('m', 'w');
const tower = 'vec2 o=mix(vec2(14.5,12.5),vec2(-3.5,18.),A);vec2 t=m-o;float e=step(max(abs(t.x),abs(t.y+1.)-0.),6.);c=mix(c,vec3(.34,.27,.18),step(abs(t.x),6.5)*step(abs(t.y+1.),6.));';
// A: the tower goes from the corner to the end of the street. B: the three houses that close the gap. C: the light of the view.
const view = map + tower + 'vec2 E=vec2(-7.,-33.);float open=1.;for(int i=1;i<70;i++){vec2 q=mix(E,m,float(i)/70.);float h=0.;' + solid('q', 'h') + 'open*=1.-h;}vec2 d=m-E;float cone=step(abs(d.x),d.y*1.1)*open*C;c=mix(c,vec3(.62,.5,.25),cone*.55*(1.-w));float tw=smoothstep(3.7,3.5,length(t));c=mix(c,mix(vec3(.5,.36,.2),vec3(1.,.78,.36),cone),tw);c=mix(c,vec3(.42,.2,.15),w*step(-27.5,m.y));c=mix(c,vec3(.34,.33,.34),w*step(m.y,-27.7));c=mix(c,vec3(.95,.3,.45),smoothstep(1.,.8,length(d)));return raw(c);';
// A: the seconds walked. One line for every 10 seconds, 15 meters.
const walk = map.replaceAll('*B', '*1.') + 'vec2 t=m-vec2(-3.5,18.);c=mix(c,vec3(.34,.27,.18),step(abs(t.x),6.5)*step(abs(t.y+1.),6.));c=mix(c,vec3(.95,.72,.34),smoothstep(3.7,3.5,length(t)));c=mix(c,vec3(.42,.2,.15),w*step(-27.5,m.y));c=mix(c,vec3(.34,.33,.34),w*step(m.y,-27.7));vec2 d=m-vec2(-7.,-28.);float l=length(d),r=abs(l-15.*floor(l/15.+.5));float on=step(l,A*1.5+.3)*step(7.,l)*step(-28.,m.y);c=mix(c,vec3(.3,.85,1.),smoothstep(.45,.2,r)*on*(1.-w));float y=-28.+A*1.5;c=mix(c,vec3(.95,.5,.6),step(abs(m.x+7.),.22)*step(-28.,m.y)*step(m.y,y));c=mix(c,vec3(1.,.35,.5),smoothstep(1.,.8,length(m-vec2(-7.,y))));return raw(c);';
// Two houses: the origin of the left one is at its center; the right one has it on the floor. Both grow the same.
const house = (x, z, h) => { const b = box(x, 0, z + h * .385, 5, 6, h * .77), a = z + h * .77, t = z + h; return [[b, 0], [{ v: [x - 2.75, -3.25, a, x + 2.75, -3.25, a, x + 2.75, 3.25, a, x - 2.75, 3.25, a, x, -3.25, t, x, 3.25, t], f: [[0, 1, 4], [2, 3, 5], [1, 2, 5, 4], [3, 0, 4, 5], [0, 3, 2, 1]] }, 1]]; };
const ground = [box(0, 0, -.1, 24, 12, .2), 2];
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Plan a place', 'Planea un lugar') },
    pic('place-plan', '#1'),
    lines(['#2.4', 'Ten houses, and a street that fails', 'Diez casas y una calle que falla'], ['#3', 'The whole city, with boxes', 'La ciudad entera, con cajas'], ['#3.2', 'Here a mistake costs seconds', 'Aquí un fallo cuesta segundos']),
  ] },
  { id: 'paper', from: '#5', items: [
    kick('First, on paper', 'Primero, en papel'),
    pic('place-plan', '#5', { w: 70 }),
    table('1.2fr 1.6fr', [['#7', ['Where to?', '¿Adónde?'], ['the observatory', 'el observatorio']], ['#8', ['Which way?', '¿Por dónde?'], ['gate, street, square', 'puerta, calle, plaza']], ['#9', ['What is felt?', '¿Qué se siente?'], ['narrow, then wide', 'estrecho y luego ancho']], ['#10', ['And off the path?', '¿Y si se desvía?'], ['ruins', 'ruinas']]], { lit: true }),
  ] },
  { id: 'time', from: '#12', items: [
    kick('The path, in seconds', 'El camino, en segundos'),
    plane('#12', walk, { h: 40, params: { A: [0, ['#13.1', 27, 7]] } }),
    table('1.5fr 1.2fr', [['#12', ['person', 'persona'], '1.75 m'], ['#13.1', ['speed', 'velocidad'], ['1.5 m per second', '1.5 m por segundo']], ['#13.2', ['to the observatory', 'al observatorio'], '40 m'], ['#13.3', '40 / 1.5', '27 s']], { lit: true }),
  ] },
  { id: 'zones', from: '#14', items: [
    kick('The zones on the floor', 'Las zonas en el suelo'),
    act('c17-zones', [['#15', 'ground'], ['#16', 'street'], ['#17', 'square'], ['#18', 'person'], ['#19', 'color']]),
    table('1fr 1.7fr', [['#15.2', 'Ground', '56, 64, 0.4'], ['#16.1', 'Street', '5, 19, 0.04'], ['#17.1', 'Square', '24, 20, 0.04'], ['#18.1', 'Person', '0.45, 0.3, 1.75']], { lit: true }),
    lines(['#19.1', 'Color: Random', 'Color: Random'], ['#21.3', 'Only the view changes', 'Solo cambia la vista'], ['#22.1', 'A house or a shoe box?', '¿Una casa o una caja de zapatos?'], ['#22.2', 'The person tells you', 'Lo dice la persona']),
  ] },
  { id: 'house', from: '#23', items: [
    kick('Only one house', 'Solo una casa'),
    act('c17-house', [['#24', 'body'], ['#25', 'roof'], ['#26', 'ridge'], ['#28', 'join'], ['#29', 'origin'], ['#30', 'place']]),
    table('1.3fr 1.5fr', [['#26.1', 'S, X, 0', ['the face closes', 'la cara se cierra']], ['#27', 'M', 'By Distance'], ['#28.1', 'Ctrl + J', ['join', 'unir']], ['#29', 'Ctrl + A', 'All Transforms']], { lit: true }),
  ] },
  { id: 'origin', from: '#32', items: [
    kick('Where the origin goes', 'Dónde va el origen'),
    mesh([], [['#32', 'a'], ['#32.2', 'b', 1.2]], { states: { a: join(...house(-5.5, 0, 7.8), ...house(5.5, 0, 7.8), ground), b: join(...house(-5.5, -1.95, 11.7), ...house(5.5, 0, 11.7), ground) }, pal: ['#a99b88', '#a4503a', '#3d4a3c'], h: 42, w: 84, spin: 0, cam: { yaw: 14, pitch: 4, dist: 27, z: 4 },
      notes: [{ at: '#32.1', p: [-5.5, -3, 0], text: L('center', 'centro'), dx: -0.02, dy: 0.12 }, { at: '#32.1', p: [5.5, -3, 0], text: L('floor', 'suelo'), dx: 0.02, dy: 0.12 }] }),
    lines(['#32.1', 'The origin point', 'El punto de origen'], ['#32.2', 'At the center: it sinks', 'En el centro: se hunde'], ['#32.3', 'On the floor: it only grows up', 'En el suelo: solo crece hacia arriba']),
  ] },
  { id: 'rows', from: '#33', items: [
    kick('The street fills up', 'La calle se llena'),
    act('c17-rows', [['#34', 'copy'], ['#35', 'repeat'], ['#36', 'across'], ['#37', 'heights']]),
    table('1.3fr 1.5fr', [['#34', 'Alt + D, Y', '6.5'], ['#35', 'Shift + R', ['three times', 'tres veces']], ['#36.1', 'Alt + D, X', '10'], ['#37.1', 'Dimensions Z', ['each one different', 'cada una distinta']]], { lit: true }),
    lines(['#39.1', 'The copies share the mesh', 'Las copias comparten la malla'], ['#39.3', 'You change one, they all change', 'Cambias una, cambian todas'], ['#40.1', 'All equal: a wall', 'Todas iguales: una pared'], ['#40.2', 'Different: an edge you recognize', 'Distintas: un borde que se reconoce']),
  ] },
  { id: 'square', from: '#41', items: [
    kick('The houses of the square', 'Las casas de la plaza'),
    act('c17-square', [['#43', 'copy'], ['#44', 'spot'], ['#45', 'next']]),
    table('1.3fr 1.5fr', [['#44', 'Location', '5.5, -12, 0'], ['#44.1', 'Rotation Z', '90'], ['#48', ['city wall', 'muralla'], ['five boxes', 'cinco cajas']], ['#49.1', 'Column', ['five cylinders', 'cinco cilindros']]], { lit: true }),
  ] },
  { id: 'tower', from: '#50', items: [
    kick('The goal', 'La meta'),
    act('c17-tower', [['#52', 'terrace'], ['#53', 'ramp'], ['#54', 'slope'], ['#56', 'tower'], ['#57', 'dome']]),
    table('1fr 1.7fr', [['#52.1', 'Terrace', '13, 12, 3'], ['#53', 'Ramp', '4, 6, 3'], ['#56', 'Tower', '7.2, 7.2, 12'], ['#57', 'Dome', '8, 8, 8']], { lit: true }),
    lines(['#54.1', 'G, Z, -3', 'G, Z, -3'], ['#59.1', 'How much it climbs: 3 in 6', 'Cuánto sube: 3 en 6'], ['#59.4', 'The ramp under the steps', 'La rampa, bajo los escalones'], ['#60', 'From above, all is fine', 'Desde arriba, todo bien']),
  ] },
  { id: 'hidden', from: '#61', items: [
    kick('The eyes of the player', 'Los ojos del jugador'),
    act('c17-look', [['#62', 'camera'], ['#63', 15], ['#64', 'hidden']]),
    table('1.3fr 1.5fr', [['#62.1', 'Location', '-7, -33, 1.65'], ['#62.1', 'Rotation', '97, 0, -4'], ['#63', 'Focal Length', '24'], ['#64', ['Numpad 0', '0 numérico'], ['through the camera', 'por la cámara']]], { lit: true }),
    lines(['#65.1', 'A street that goes nowhere', 'Una calle que no va a ningún sitio'], ['#65.2', '19 meters, and it is not seen', '19 metros, y no se ve']),
  ] },
  { id: 'view', from: '#66', items: [
    kick('What the gate sees', 'Lo que ve la puerta'),
    plane('#66', view, { h: 42, params: { A: [0, ['#69', 1, 2.5]], B: [0], C: [0, ['#66', 1, 1]] } }),
    lines(['#66', 'The houses hide the corner', 'Las casas tapan la esquina'], ['#67', 'Move the tower', 'Mueve la torre'], ['#69', 'G, X, -18 and G, Y, 5.5', 'G, X, -18 y G, Y, 5.5'], ['#70', 'Now it is in the view', 'Ahora está a la vista']),
  ] },
  { id: 'seen', from: '#72', items: [
    kick('The street points at it', 'La calle la señala'),
    slot(act('c17-look', [['#72', 'move'], ['#72.1', 'seen']], { out: '#74' }), plane('#74', view, { at: '#74', h: 42, params: { A: [1], B: [0, ['#74.1', 1, 1.5]], C: [1] } })),
    lines(['#72.1', 'Nobody has to explain it', 'Nadie tiene que explicarlo'], ['#73', 'From above it is not noticed', 'Desde arriba no se nota'], ['#73.2', 'With boxes: two moves', 'Con cajas: dos movimientos'], ['#74.1', 'Three houses close the gap', 'Tres casas cierran el hueco'], ['#74.3', 'The way to the ruins', 'El paso a las ruinas']),
  ] },
  { id: 'walk', from: '#75', items: [
    kick('Walk through the city', 'Anda por la ciudad'),
    act('c17-walk', [['#76', 'enter'], ['#78', 'walk'], ['#79', 'back']]),
    table('1.3fr 1.5fr', [['#77', 'F3', 'walk navigation'], ['#78', 'W', ['forward', 'adelante']], ['#78.2', 'S, A, D', ['back and sideways', 'atrás y a los lados']], ['#79', 'Esc', ['go back', 'volver']]], { lit: true }),
    lines(['#81', 'You go where you look', 'Vas hacia donde miras'], ['#81.3', 'Do I know where to go?', '¿Sé adónde ir?']),
  ] },
  { id: 'cams', from: '#82', items: [
    kick('One camera at each stop', 'Una cámara en cada parada'),
    act('c17-cams', [['#84', 'camera'], ['#85', 'active']]),
    table('1.5fr 1.3fr', [['#84', 'Bend', '-7, -13, 1.65'], ['#85', ['Ctrl + Numpad 0', 'Ctrl + 0 numérico'], ['use this one', 'usar esta']], ['#86', 'Plaza', '4, -7, 1.65']], { lit: true }),
  ] },
  { id: 'views', from: '#89', items: [
    kick('Three stops', 'Tres paradas'),
    pic('place-views', '#89', { w: 96 }),
    lines(['#89.1', 'Small, far away', 'Pequeña, a lo lejos'], ['#89.2', 'Half the picture', 'Media imagen'], ['#89.3', 'The ramp: how to go up', 'La rampa: cómo se sube'], ['#89.4', 'Each stop gives a little more', 'Cada parada da un poco más']),
  ] },
  { id: 'sort', from: '#90', items: [
    kick('Tidy up', 'Ordena'),
    act('c17-sort', [['#92', 'search'], ['#94', 'ruins-2'], ['#95', 'ruins+1']]),
    table('1.3fr 1.5fr', [['#92.1', ['search, A', 'buscar, A'], 'House'], ['#93', 'M', 'New Collection'], ['#94', 'Alt + A', ['deselect', 'soltar todo']], ['#95', ['search, A', 'buscar, A'], 'Column']], { lit: true }),
    lines(['#91.1', 'Collections: the folders', 'Colecciones: las carpetas'], ['#97.2', 'Or the houses go along too', 'O las casas se van también'], ['#98.2', 'place.blend', 'place.blend']),
  ] },
  { id: 'ask', from: '#99', items: [
    kick('Measure the plan', 'Mide el plano'),
    plane('#99', walk, { h: 40, params: { A: [0, ['#101', 30, 5]] } }),
    lines(['#100.2', 'How long? Does it stand out?', '¿Cuánto tarda? ¿Destaca?'], ['#101.1', 'One line for every 10 seconds', 'Una línea cada 10 segundos'], ['#101.2', 'Distance: speed × time', 'Distancia: velocidad × tiempo'], ['#102.1', 'Only the distance, no color', 'Solo la distancia, sin color'], ['#103.1', 'Roof, path and goal', 'Tejado, camino y meta']),
  ] },
  { id: 'paint', from: '#104', items: [
    kick('Paint the zones', 'Pinta las zonas'),
    act('c17-paint', [['#106', 'join'], ['#106.1', 'green'], ['#107', 'house'], ['#108', 'roof'], ['#109', 'red'], ['#110', 'see']]),
    table('1.3fr 1.5fr', [['#106.1', ['goal', 'meta'], '00FF00'], ['#107.1', ['house', 'casa'], '000000'], ['#108', 'Ctrl + L', ['all that is joined', 'todo lo unido']], ['#109.2', ['roof', 'tejado'], 'FF0000']], { lit: true }),
    lines(['#109', '1: only the selected faces', '1: solo las caras elegidas'], ['#112', 'One painted, fourteen painted', 'Una pintada, catorce pintadas'], ['#113', 'place.glb', 'place.glb']),
  ] },
  { id: 'see', from: '#114', items: [
    kick('Look at it', 'Míralo'),
    hub('place', [['#114', 'drop'], ['#121', 'lines'], ['#122', 'speed'], ['#123', 'start'], ['#124', 'silhouette'], ['#125', 'hour']]),
    lines(['#117.1', 'You think in meters', 'Piensas en metros'], ['#118.1', 'In a straight line', 'En línea recta'], ['#121.2', 'More than 20 seconds', 'Más de 20 segundos'], ['#122.1', 'Someone running', 'Alguien que corre'], ['#124.1', 'The tower separates', 'La torre se separa'], ['#125.1', 'Light on the tower, not on the street', 'Luz en la torre, no en la calle']),
  ] },
  { id: 'try', from: '#128', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('place-views', '#128', { w: 96 }),
    lines(['#129', 'A fountain in the square', 'Una fuente en la plaza'], ['#130', 'A street that turns', 'Una calle que tuerce'], ['#131.1', 'Less than 20 seconds, in green', 'Menos de 20 segundos, en verde'], ['#132', 'A fishing village', 'Un pueblo de pescadores'], ['#139.2', 'What would you ask them first?', '¿Qué le pedirías primero?']),
  ] },
];
