// Stage of "Ornaments with a single texture": three numbers in one image, a strip that turns and bends, and the light that follows a path.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// A star on the sheet. A: 0 the three together, 1 height, 2 open, 3 gold.
const channels = 'vec2 p=(U-.5)*vec2(4.,2.5);float a=atan(p.y,p.x)-1.5708;float s=6.2832/5.;a=abs(mod(a+s*.5,s)-s*.5);float d=length(p);vec2 q=vec2(cos(a),sin(a))*d;vec2 e=vec2(.95,0.),f=vec2(cos(s*.5),sin(s*.5))*.4;vec2 g=f-e;float side=(q.x-e.x)*g.y-(q.y-e.y)*g.x;float sd=side/length(g);float ins=step(sd,0.);ins=step(0.,-sd);float h=clamp(1.-d/max(d+max(-sd,0.),.001),0.,1.);h=clamp(-sd/.36,0.,1.)*ins;float op=mix(smoothstep(-.02,.4,sd),.95,ins);float au=ins;vec3 c3=vec3(h,op,au);vec3 c=c3;c=mix(c,vec3(h),step(.5,A));c=mix(c,vec3(op),step(1.5,A));c=mix(c,vec3(au),step(2.5,A));return raw(c*.95);';
// The same strip on three pieces. A: 0 a box, 1 turned, 2 bent.
const strips = 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=vec3(.05,.045,.09);vec2 q=p;float on=0.;float u=0.;float v=0.;if(A<.5){on=step(abs(p.x),3.3)*step(abs(p.y),.5);u=p.x;v=p.y;}else if(A<1.5){on=step(abs(p.y),2.1)*step(abs(p.x),.5);u=p.y;v=p.x;}else{vec2 o=p+vec2(0.,1.6);float r=length(o);on=step(abs(r-2.6),.5)*step(0.,o.y);u=atan(o.y,o.x)*2.6;v=r-2.6;}float k=fract(u/.8)-.5;float e=length(vec2(k*.8,v)/vec2(.27,.34));vec3 st=vec3(.5,.46,.4);st=mix(st,vec3(.3,.27,.24),smoothstep(.04,0.,abs(abs(v)-.43)));st=mix(st,vec3(.98,.68,.25)*(1.15-.5*e),smoothstep(1.,.94,e));return raw(mix(c,st,on));';
// A simple portal. A: how far the light has gone. B: shows the number of the path as gray.
const path = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.3);vec3 c=mix(vec3(.05,.05,.1),vec3(.08,.07,.13),U.y);float x=abs(p.x);float col=step(abs(x-1.5),.28)*step(0.,p.y)*step(p.y,3.4);float fr=step(x,2.1)*step(3.4,p.y)*step(p.y,4.1);float door=step(length(vec2(x,max(p.y-1.6,0.))),.8)*step(0.,p.y);c=mix(c,vec3(.16,.14,.15),step(x,2.4)*step(0.,p.y)*step(p.y,4.4));c=mix(c,vec3(.07,.13,.15),door);float w=mix(p.y/3.4*.6,.6+.4*(1.-x/2.1),fr);float on=max(col,fr);vec3 st=mix(vec3(.42,.38,.33),vec3(w),B);float lit=step(w,A);st=mix(st,vec3(.45,.8,1.)*(.75+.6*smoothstep(.12,0.,A-w)),lit);c=mix(c,st,on);return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('One texture, a whole portal', 'Una textura, un portal entero') },
    pic('ornament-portal', '#1'),
    lines(['#2.1', 'Stars, moons and moldings', 'Estrellas, lunas y molduras'], ['#3', 'Sculpt each one once', 'Esculpe cada uno una vez'], ['#5', '2,500 triangles', '2 500 triángulos']),
  ] },
  { id: 'think', from: '#6', items: [
    kick('The sheet', 'La lámina'),
    pic('ornament-sheet', '#6'),
    lines(['#7.1', 'Ornaments are strips', 'Los adornos son tiras'], ['#8.2', 'A trim sheet', 'Una trim sheet'], ['#8.3', 'From edge to edge', 'De borde a borde'], ['#9.2', '2 meters by 2 meters', '2 metros por 2 metros'], ['#10.1', 'Leave a plain strip', 'Deja una tira lisa']),
  ] },
  { id: 'star', from: '#11', items: [
    kick('Sculpt the strips', 'Esculpe las tiras'),
    act('c21-star', [['#15', 'cone'], ['#15.1', 'redo'], ['#16', 'filled'], ['#17', 'half'], ['#18', 'pull'], ['#19', 'array']]),
    table('1.3fr 1.5fr', [['#15.1', 'Vertices', '10'], ['#17.1', 'F3', 'checker deselect'], ['#18', 'S', '0.42'], ['#19.1', 'Offset', '1']], { lit: true }),
    lines(['#21.2', 'What is cut continues', 'Lo que se corta, continúa'], ['#22.1', '2 to 5 centimeters', 'De 2 a 5 centímetros'], ['#24.1', 'White: gold', 'Blanco: oro']),
  ] },
  { id: 'channels', from: '#25', items: [
    kick('Three numbers per pixel', 'Tres números por píxel'),
    plane('#25', channels, { h: 42, params: { A: [1, ['#26.2', 2, .1], ['#26.3', 3, .1], ['#26.5', 0, .1]] } }),
    lines(['#26.1', 'Red: the height', 'Rojo: la altura'], ['#26.2', 'Green: how open it is', 'Verde: lo abierto que está'], ['#26.3', 'Blue: the gold', 'Azul: el oro'], ['#26.6', 'The three in one image', 'Los tres en una imagen']),
  ] },
  { id: 'nodes', from: '#27', items: [
    kick('The Data material', 'El material Data'),
    pic('ornament-nodes', '#27'),
    lines(['#29', 'Position: the height', 'Posición: la altura'], ['#30', '0 to 0.06 m becomes 0 to 1', 'De 0 a 0.06 m pasa a 0 a 1'], ['#31', 'Occlusion: the corners', 'Oclusión: los rincones'], ['#32', 'What you painted', 'Lo que pintaste'], ['#33', 'Joined and shown', 'Juntos y a la vista']),
  ] },
  { id: 'bake', from: '#34', items: [
    kick('Bake it', 'Hornéalo'),
    act('c21-bake', [['#36', 'tab'], ['#36.1', 'open'], ['#37', 's2a'], ['#38', 'all'], ['#39', 'bake'], ['#40', 'done']]),
    table('1.3fr 1.5fr', [['#35.1', 'Color Space', 'Non-Color'], ['#36.1', 'Bake Type', 'Emission'], ['#37', 'Selected to Active', ['yes', 'sí']], ['#37', 'Extrusion', '0.08']], { lit: true }),
    lines(['#44.2', 'Three measurements', 'Tres medidas'], ['#45.2', 'It keeps any data', 'Guarda cualquier dato']),
  ] },
  { id: 'frieze', from: '#46', items: [
    kick('Dress a piece', 'Viste una pieza'),
    act('c21-frieze', [['#50', 'space'], ['#51', 'cube'], ['#51.1', 'panel'], ['#52', 'strip'], ['#52.1~0.8', 'look']]),
    table('1.3fr 1.5fr', [['#49', 'Frieze', '3.9, 0.2, 0.5'], ['#51.1', 'Cube Size', '2'], ['#52.1', 'G, Y', '0.375']], { lit: true }),
    lines(['#54.1', 'The size of your image', 'La medida de tu imagen'], ['#55.1', 'From 0.5 to 0.875', 'De 0.5 a 0.875'], ['#56.1', 'Longer: it repeats', 'Más larga: se repite']),
  ] },
  { id: 'pillar', from: '#57', items: [
    kick('Turn the strip', 'Gira la tira'),
    act('c21-pillar', [['#60', 'cube'], ['#61', 'turn'], ['#62', 'strip'], ['#62~0.8', 'look']]),
    table('1.3fr 1.5fr', [['#59', 'Shaft', '0.5, 0.2, 2.4'], ['#61', 'R', '90'], ['#62', 'G, Y', '-0.125']], { lit: true }),
  ] },
  { id: 'arch', from: '#64', items: [
    kick('Straighten the curve', 'Endereza la curva'),
    act('c21-arch', [['#67', 'one'], ['#68', 'reset'], ['#70', 'follow'], ['#70.1~0.5', 'look']]),
    table('1.3fr 1.5fr', [['#67.2', ['active', 'activa'], ['the top face', 'la de arriba']], ['#69', 'S, X', '0.086'], ['#69.1', 'S, Y', '0.125'], ['#70', 'F3', 'follow active quads']], { lit: true }),
  ] },
  { id: 'three', from: '#72', items: [
    kick('Three ways', 'Tres formas'),
    plane('#72', strips, { h: 42, params: { A: [2, ['#74', 0, .1], ['#75', 1, .1], ['#76', 2, .1]] } }),
    lines(['#72.2', 'In space, an arch', 'En el espacio, un arco'], ['#72.3', 'In the image, a line', 'En la imagen, una recta'], ['#73.1', 'The face divided by 2', 'La cara dividida entre 2'], ['#74', 'Straight', 'Recta'], ['#75', 'Turned', 'Girada'], ['#76', 'Bent', 'Doblada']),
  ] },
  { id: 'portal', from: '#77', items: [
    kick('The portal', 'El portal'),
    pic('ornament-portal', '#77'),
    lines(['#77.2', 'Wider at the top: its UV too', 'Más ancha arriba: su UV también'], ['#78.1', 'Model what you see from the side', 'Modela lo que se ve de perfil'], ['#78.3', 'And the star everyone looks at', 'Y la estrella que todos miran']),
  ] },
  { id: 'gold', from: '#79', items: [
    kick('Gold, dirt and light', 'Oro, suciedad y luz'),
    plane('#79', path, { h: 42, params: { A: [0, ['#82.1', .6, 3], ['#82.3', 0, .5], ['#82.6', 1.01, 4]], B: [0, ['#82.2', 1, .6], ['#82.6', 0, .6]] } }),
    lines(['#80.2', 'It wears where it is touched', 'Se gasta donde se toca'], ['#81.1', 'The dirt, in the hollows', 'La suciedad, en los huecos'], ['#82.1', 'It climbs, then crosses', 'Sube y luego cruza'], ['#82.2', 'A number: the path', 'Un número: el camino'], ['#82.6', 'Shorter: it is lit', 'Menor: está encendido']),
  ] },
  { id: 'paint', from: '#83', items: [
    kick('Prepare the model', 'Prepara el modelo'),
    pic('ornament-portal', '#83', { w: 78 }),
    table('1.3fr 1.5fr', [['#84.1', ['wall', 'pared'], '000000'], ['#84.1', ['stone', 'piedra'], '00FF00'], ['#84.1', ['door, star', 'puerta, estrella'], '0000FF'], ['#85', 'Base Color', 'trim-data']], { lit: true }),
  ] },
  { id: 'strip', from: '#87', items: [
    kick('Which strip is it?', '¿Qué tira es?'),
    pic('ornament-sheet', '#87'),
    lines(['#89.1', 'Blender: V from the bottom', 'Blender: la V desde abajo'], ['#89.2', '.glb: V from the top', '.glb: la V desde arriba'], ['#90.2', 'The V says the ornament', 'La V dice el adorno']),
  ] },
  { id: 'see', from: '#91', items: [
    kick('Look at it', 'Míralo'),
    hub('ornament', [['#92', 'drop'], ['#93', 'wake'], ['#94', 'day'], ['#95', 'wear'], ['#96', 'relief'], ['#97', 'dirt']]),
    lines(['#93.1', 'Follow the light', 'Sigue la luz'], ['#95.1', 'First, what sticks out', 'Primero, lo que sobresale'], ['#96.2', 'The relief was the image', 'El relieve era la imagen']),
  ] },
  { id: 'try', from: '#100', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('ornament-portal', '#100'),
    lines(['#101', 'Two rows of ovals', 'Dos filas de óvalos'], ['#102', 'A strip of leaves', 'Una tira de hojas'], ['#103', 'The light goes down', 'La luz baja'], ['#104', 'More wear near the ground', 'Más desgaste junto al suelo'], ['#110.1', 'A palace with one texture', 'Un palacio con una textura']),
  ] },
];
