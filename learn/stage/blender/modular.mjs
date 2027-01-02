// Stage of "Pieces that repeat": the square that a piece cannot leave, the two cuts of the window and the address of each window.
import { L, kick, slot, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// Front view in meters: a window beside a door. A: the window goes from 1 meter (its shutters cover the door) to 2 meters (all inside).
const fit = 'vec2 p=(U-.5)*vec2(6.4,4.);p.y+=1.5;vec3 c=vec3(.05,.04,.09);float w=mix(1.,2.,A);float x0=-w,x=p.x-x0;float wall=step(0.,p.y)*step(p.y,3.);c=mix(c,vec3(.56,.47,.35),wall*step(0.,x)*step(x,w));c=mix(c,vec3(.5,.42,.32),wall*step(0.,p.x)*step(p.x,1.));float h=step(.9,p.y)*step(p.y,2.4);c=mix(c,vec3(.14,.3,.27),step(abs(p.x-.5),.42)*step(0.,p.y)*step(p.y,2.3));float m=x-w*.5;c=mix(c,vec3(.12,.2,.3),h*step(abs(m),.37));c=mix(c,vec3(.25,.14,.08),h*step(.37,abs(m))*step(abs(m),.45)*step(abs(m),.45));float sh=h*step(.47,abs(m))*step(abs(m),.9);float over=max(step(w*.5,abs(m)),0.);c=mix(c,mix(vec3(.16,.42,.38),vec3(.95,.3,.36),over),sh);float g=min(abs(x),min(abs(x-w),abs(p.x-1.)));c=mix(c,vec3(.95,.85,.7),wall*step(g,.018));return raw(c);';
// The wall of 2 meters. A: the vertical cuts move apart. B: the horizontal ones appear. C: the center opens.
const cuts = 'vec2 p=(U-.5)*vec2(6.4,4.)+vec2(1.,1.5);vec3 c=vec3(.05,.04,.09);if(p.x<0.||p.x>2.||p.y<0.||p.y>3.)return raw(c);c=vec3(.5,.43,.34);float a=mix(.333,.45,A),z0=mix(1.,.9,B),z1=mix(2.,2.4,B);float v=abs(abs(p.x-1.)-a),q=min(abs(p.y-z0),abs(p.y-z1));float hole=step(abs(p.x-1.),a)*step(z0,p.y)*step(p.y,z1);c=mix(c,vec3(.85,.5,.24),hole*B*(1.-C)*.8);c=mix(c,vec3(.05,.04,.09),hole*C);c=mix(c,vec3(1.,.78,.4),step(v,.016));c=mix(c,vec3(1.,.78,.4),step(q,.016)*step(.01,B));return raw(c);';
// Three floors of windows. A: which ones light up, by their number at random. B: the grid of addresses is seen.
const lights = 'vec2 p=(U-.5)*vec2(14.4,9.)+vec2(6.,4.4);vec3 c=vec3(.05,.04,.09);if(p.x<0.||p.x>12.||p.y<0.||p.y>9.)return raw(c);c=vec3(.2,.16,.17);vec2 g=vec2(floor(p.x/2.),floor(p.y/3.)),f=vec2(mod(p.x,2.)-1.,mod(p.y,3.));float r=fract(sin(dot(g+1.,vec2(12.9898,78.233)))*43758.5);float w=step(abs(f.x),.45)*step(.9,f.y)*step(f.y,2.4);float on=step(r,A);c=mix(c,mix(vec3(.08,.1,.16),vec3(1.,.68,.3)*(.75+.35*fract(r*31.)),on),w);c=mix(c,vec3(.34,.27,.26),w*step(.37,abs(f.x)));float e=min(min(abs(f.x-1.),abs(f.x+1.)),min(f.y,3.-f.y));c=mix(c,vec3(.95,.45,.6),step(e,.035)*B);float bar=step(abs(f.x),.45)*step(.35,f.y)*step(f.y,.52);c=mix(c,vec3(.1,.1,.14),bar*B);c=mix(c,vec3(.55,.75,1.),bar*B*step((f.x+.45)/.9,r));return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Pieces that repeat', 'Piezas que se repiten') },
    pic('modular-town', '#1'),
    lines(['#2.1', 'Fourteen houses of boxes', 'Catorce casas de cajas'], ['#3', 'Do not model houses', 'No modeles casas'], ['#3.1', 'Model pieces', 'Modela piezas']),
  ] },
  { id: 'rule', from: '#5', items: [
    kick('The rule first', 'Primero la regla'),
    plane('#5', fit, { h: 40, params: { A: [1, ['#7.1', 0, .8], ['#7.4', 1, 2]] } }),
    table('1.1fr 1.7fr', [['#6', ['width', 'ancho'], ['1 or 2 meters', '1 o 2 metros']], ['#6', ['height', 'alto'], ['3 meters', '3 metros']], ['#6.1', ['origin', 'origen'], ['bottom left, outside', 'abajo a la izquierda, fuera']]], { lit: true }),
    lines(['#7.1', 'The shutters stick out', 'Las contraventanas se salen'], ['#7.4', '2 meters: all inside', '2 metros: todo dentro']),
  ] },
  { id: 'wall', from: '#9', items: [
    kick('The wall', 'La pared'),
    act('c18-wall', [['#10', 'cube'], ['#11', 'apply']]),
    table('1.1fr 1.7fr', [['#10.1', 'Wall', '1, 0.2, 3'], ['#10.1', 'Location', '0.5, 0.1, 1.5'], ['#11', 'Ctrl + A', 'All Transforms']], { lit: true }),
    lines(['#13', 'The origin, at the corner', 'El origen, en la esquina']),
  ] },
  { id: 'hole', from: '#14', items: [
    kick('A wall with a hole', 'Una pared con un agujero'),
    act('c18-hole', [['#16', 'cube'], ['#17', 'vertical'], ['#19', 'horizontal'], ['#20', 'both'], ['#21', 'bridge']]),
    table('1.1fr 1.7fr', [['#17.1', 'Ctrl + R', ['2 cuts', '2 cortes']], ['#18', 'S, X', '1.35'], ['#19.1', 'S, Z', '1.5'], ['#21', 'F3', 'bridge edge loops']], { lit: true }),
    lines(['#15.3', 'Cut, and open the center', 'Corta y abre el centro'], ['#20.2', 'The front face and the back one', 'La cara de delante y la de detrás']),
  ] },
  { id: 'why', from: '#23', items: [
    kick('Why 1.35', 'Por qué 1.35'),
    plane('#23', cuts, { h: 42, params: { A: [1, ['#24', 0, .5], ['#24.4', 1, 1.5]], B: [1, ['#24', 0, .5], ['#24.4~0.5', 1, 1.2]], C: [0, ['#23.2', 1, 1], ['#24', 0, .4]] } }),
    lines(['#23.1', 'It joins two borders', 'Une dos bordes'], ['#23.3', 'A tunnel, with its thickness', 'Un túnel, con su grosor'], ['#24.3', 'They are at 0.33, you want 0.45', 'Están a 0.33 y los quieres a 0.45'], ['#24.4', '0.45 / 0.33 = 1.35', '0.45 / 0.33 = 1.35']),
  ] },
  { id: 'frame', from: '#25', items: [
    kick('Frame and glass', 'Marco y cristal'),
    act('c18-frame', [['#26', 'cube'], ['#27', 'both'], ['#28', 'inset'], ['#29', 'bridge'], ['#30', 'glass'], ['#31', 'bar']]),
    table('1.1fr 1.7fr', [['#26.1', 'Frame', '0.9, 0.12, 1.5'], ['#28', 'I', '0.08'], ['#30', 'Glass', '0.74, 0.04, 1.34'], ['#31', 'Bar', '0.05, 0.07, 1.34']], { lit: true }),
    lines(['#33', 'Across, sill and lintel', 'Travesaño, alféizar y dintel'], ['#34.2', 'Its shadow gives depth', 'Su sombra da profundidad']),
  ] },
  { id: 'shutter', from: '#35', items: [
    kick('The shutters', 'Las contraventanas'),
    act('c18-shutter', [['#36', 'leaf'], ['#37', 'slat'], ['#38', 'array'], ['#39', 'apply'], ['#40', 'join'], ['#41', 'other']]),
    table('1.1fr 1.7fr', [['#36.1', 'Leaf', '0.43, 0.05, 1.5'], ['#38', 'Array', '3, Z 0.65'], ['#40.1', 'Ctrl + J', 'Shutter'], ['#41', 'Alt + D, X', '1.37']], { lit: true }),
  ] },
  { id: 'join', from: '#43', items: [
    kick('Paint and join', 'Pinta y une'),
    act('c18-join', [['#44', 'box-0.5'], ['#46', 'box'], ['#47', 'active'], ['#48', 'join']]),
    table('1.1fr 1.7fr', [['#44', ['wall, stone', 'pared, piedra'], '000000, 00FF00'], ['#44', ['wood, painted', 'madera, pintado'], 'FFFF00, 0000FF'], ['#44', ['glass', 'cristal'], 'FF0000']], { lit: true }),
    lines(['#45.2', 'Without shutters: WindowPlain', 'Sin contraventanas: WindowPlain'], ['#47.1', 'The wall, last', 'La pared, la última'], ['#50.1', 'The origin of the active one stays', 'Se queda el origen del activo']),
  ] },
  { id: 'kit', from: '#51', items: [
    kick('Seven pieces', 'Siete piezas'),
    pic('modular-kit', '#51', { w: 96 }),
    lines(['#52.1', 'Door, corner, ledge and base', 'Puerta, esquina, línea y zócalo'], ['#53', 'Open modular.blend', 'Abre modular.blend'], ['#53.1', 'In a row, in the Kit collection', 'En fila, en la colección Kit']),
  ] },
  { id: 'front', from: '#54', items: [
    kick('Build the front', 'Monta la fachada'),
    act('c18-front', [['#55', 'first'], ['#56', 'door'], ['#56.1', 'wall'], ['#57', 'last'], ['#58', 'base']]),
    table('1.1fr 1.7fr', [['#55.1', 'Window', '0, 0, 0'], ['#56', 'Door', '2, 0, 0'], ['#56.1', 'Wall', '3, 0, 0'], ['#57', 'Alt + D, X', '4']], { lit: true }),
    lines(['#60.2', 'All whole numbers', 'Todos, números enteros']),
  ] },
  { id: 'floor', from: '#61', items: [
    kick('Change a piece', 'Cambia una pieza'),
    act('c18-floor', [['#62', 'ledge'], ['#63', 'up'], ['#64', 'across'], ['#65', 'swap'], ['#66', 'menu'], ['#68', 'pick']]),
    table('1.1fr 1.7fr', [['#63', 'Alt + D, Z', '3'], ['#64', 'Alt + D, X', '2'], ['#66', 'Ctrl + L', 'Link Object Data']], { lit: true }),
    lines(['#68.1', 'It does not move', 'No se mueve'], ['#68.3', 'The same width: it fits', 'El mismo ancho: encaja']),
  ] },
  { id: 'side', from: '#69', items: [
    kick('The other sides', 'Los otros lados'),
    act('c18-side', [['#71', 'wall'], ['#72', 'turn'], ['#73', 'next'], ['#74', 'window'], ['#75', 'corner']]),
    table('1.1fr 1.7fr', [['#71', 'Wall', '6, 0, 0'], ['#72', 'Rotation Z', '90'], ['#73', 'Alt + D, Y', '1'], ['#75', 'Corner', '6, 0, 0']], { lit: true }),
    lines(['#77.1', 'The walls cross here', 'Aquí se cruzan las paredes'], ['#77.2', 'The stone covers it', 'La piedra lo tapa']),
  ] },
  { id: 'roof', from: '#78', items: [
    kick('The roof', 'El tejado'),
    act('c18-roof', [['#79', 'cube'], ['#80', 'ridge'], ['#81', 'slopes'], ['#81.1', 'split'], ['#82', 'big'], ['#84', 'thick']]),
    table('1.1fr 1.7fr', [['#80.1', 'S, Y', '0'], ['#81.1', 'P', 'Selection'], ['#83', 'S', '1.12'], ['#84', 'Solidify', '0.2']], { lit: true }),
    lines(['#82.1', 'Click again: the one below', 'Otro clic: el de debajo'], ['#87.1', 'Its shadow separates it', 'Su sombra lo separa']),
  ] },
  { id: 'one', from: '#88', items: [
    kick('One single mesh', 'Una sola malla'),
    act('c18-one', [['#90', 'copy'], ['#92', 'apply'], ['#92.1', 'join'], ['#93', 'hide'], ['#94', 'center']]),
    table('1.1fr 1.7fr', [['#91', 'Shift + D', ['a copy', 'una copia']], ['#92', 'F3', 'visual geometry'], ['#92.1', 'Ctrl + J', 'HouseA'], ['#93', 'Shift + H', ['hide the rest', 'esconder el resto']]], { lit: true }),
    lines(['#96.2', 'Alt + D would break the kit', 'Alt + D rompería el kit'], ['#97.1', 'Two more: HouseB and HouseC', 'Dos más: HouseB y HouseC']),
  ] },
  { id: 'town', from: '#98', items: [
    kick('From boxes to houses', 'De cajas a casas'),
    act('c18-town', [['#100', 'append'], ['#101', 'pick'], ['#102', 'link'], ['#103', 'scale'], ['#104', 'turn'], ['#106', 'rest'], ['#107.2', 'eye']]),
    table('1.1fr 1.7fr', [['#100.1', 'append', 'Houses'], ['#102', 'Ctrl + L', 'Link Object Data'], ['#103', 'Alt + S', ['scale 1', 'escala 1']], ['#104.1', 'Rotation Z', '90, -90']], { lit: true }),
    lines(['#106.2', 'Stretching would ruin the windows', 'Estirar estropea las ventanas'], ['#107.1', '3 meshes, 14 houses', '3 mallas, 14 casas']),
  ] },
  { id: 'lights', from: '#108', items: [
    kick('A city that lights up', 'Una ciudad que se enciende'),
    plane('#108', lights, { h: 42, params: { A: [.55, ['#111', 0, 1], ['#113.1', .55, 5], ['#119', .25, 1], ['#119.3', .8, 4]], B: [0, ['#111.2', 1, 1], ['#120', 0, 1]] } }),
    lines(['#110.1', 'Nobody marked the windows', 'Nadie ha marcado las ventanas'], ['#111.1', 'You know where each one is', 'Sabes dónde está cada una'], ['#112', 'Height / 3: the floor', 'Altura / 3: el piso'], ['#113.1', 'A number from its address', 'Un número de su dirección'], ['#119.2', 'Below the setting: lit', 'Menor que el ajuste: encendida'], ['#120.2', 'Painted, all would be the same', 'Pintadas, serían todas iguales']),
  ] },
  { id: 'see', from: '#121', items: [
    kick('Look at it', 'Míralo'),
    hub('modular', [['#122', 'drop'], ['#123', 'lit'], ['#124', 'day'], ['#125', 'variety'], ['#126', 'tiles']]),
    lines(['#123.1', 'Each window has its moment', 'Cada ventana, su momento'], ['#124.1', 'The color of each house', 'El color de cada casa'], ['#125.1', 'Without the trick, all the same', 'Sin el truco, todas iguales']),
  ] },
  { id: 'try', from: '#129', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('modular-kit', '#129', { w: 96 }),
    lines(['#130', 'A new piece of 2 meters', 'Una pieza nueva de 2 metros'], ['#131', 'A house of 8 meters', 'Una casa de 8 metros'], ['#132', 'The lights go off at night', 'Las luces se apagan de noche'], ['#133', 'Count the pieces of a real street', 'Cuenta las piezas de una calle'], ['#139.2', 'What should be decided first?', '¿Qué se decide primero?']),
  ] },
];
