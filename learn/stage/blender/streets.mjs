// Stage of "A street with life, and the rain": copies by count and by distance, the water that rises over the stones and the ray that bounces on it.
import { L, kick, slot, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// Two lines that get longer. Above, always 7 copies. Below, one every so often. A: the length.
const copies = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(3.6,0.);vec3 c=vec3(.05,.04,.09);float L=A;for(int j=0;j<2;j++){float y=j==0?1.1:-1.1;float w=sin(p.x*.8)*.28;float q=p.y-y-w;float on=step(0.,p.x)*step(p.x,L);c=mix(c,vec3(.45,.5,.75),step(abs(q),.025)*on);float s=j==0?L/7.:.62;float k=(floor(p.x/s)+.5)*s;float last=j==0?L:floor(L/.62)*.62;float b=step(abs(p.x-k),.27)*step(abs(q),.17)*step(0.,p.x)*step(p.x,last);c=mix(c,mix(vec3(.62,.58,.52),vec3(1.,.72,.38),float(j)),b);}return raw(c);';
// A cut of the street: channel and stones. A: the level of the water. B: the ray from the eye and its bounce to the window. C: how much of the ray is drawn.
const level = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.3);vec3 c=mix(vec3(.05,.05,.1),vec3(.07,.07,.13),U.y);float ch=-.5*smoothstep(1.5,.4,abs(p.x+.5));float s=fract(p.x/.42)-.5;float h=ch+.16*sqrt(max(0.,1.-4.8*s*s))-.05;float side=step(2.3,p.x);h=mix(h,.42,side);float wall=step(3.1,p.x);float lv=mix(-.75,.13,A);float wat=step(p.y,lv)*step(h,p.y)*(1.-side);c=mix(c,vec3(.2,.42,.62),wat);float gr=step(p.y,h);c=mix(c,vec3(.34,.31,.29)*(.7+.5*smoothstep(-.7,.3,p.y)),gr);c=mix(c,vec3(.45,.33,.25),wall*step(.42,p.y));float win=wall*step(1.4,p.y)*step(p.y,2.6);c=mix(c,vec3(1.,.72,.36),win*step(p.x,3.35));vec2 E=vec2(-3.4,2.4),W=vec2(-.3,.13),Q=vec2(3.1,2.05);vec2 d1=W-E,d2=Q-W;float t1=clamp(dot(p-E,d1)/dot(d1,d1),0.,1.),t2=clamp(dot(p-W,d2)/dot(d2,d2),0.,1.);float a=smoothstep(.035,.02,length(p-E-d1*t1))*step(t1,C*2.),b=smoothstep(.035,.02,length(p-W-d2*t2))*step(t2,C*2.-1.)*step(.5,C);c=mix(c,vec3(.95,.9,.8),max(a,b)*B);c=mix(c,vec3(.95),smoothstep(.16,.13,length(p-E))*B);return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('A street with life', 'Una calle con vida') },
    pic('streets-rain', '#1'),
    lines(['#2.1', 'A gray rectangle', 'Un rectángulo gris'], ['#3', 'The ground', 'El suelo'], ['#3.1', 'The fixed things and what was left', 'Lo fijo y lo que alguien dejó']),
  ] },
  { id: 'think', from: '#5', items: [
    kick('Before modeling', 'Antes de modelar'),
    pic('streets-day', '#5', { w: 78 }),
    table('1.3fr 1.5fr', [['#6', ['And the water?', '¿Y el agua?'], ['to a channel', 'a un canal']], ['#7', ['And the cart?', '¿Y el carro?'], ['2.5 m free', '2.5 m libres']], ['#8', ['Who left this?', '¿Quién lo dejó?'], ['someone unloading', 'alguien que descarga']]], { lit: true }),
  ] },
  { id: 'road', from: '#9', items: [
    kick('The ground', 'El suelo'),
    act('c20-road', [['#10', 'plane'], ['#12', 'cut'], ['#14', 'wide'], ['#15', 'down']]),
    table('1.1fr 1.7fr', [['#11', 'Road', '13.2, 4.1'], ['#13', 'G, Y', '-0.7'], ['#14', 'Ctrl + B', '0.2'], ['#15', 'G, Z', '-0.1']], { lit: true }),
    lines(['#17.1', 'The light changes on each face', 'La luz cambia en cada cara'], ['#18.3', 'The shader draws the stones', 'Los adoquines, en el shader'], ['#18.4', 'Model what changes the silhouette', 'Modela lo que cambia la silueta']),
  ] },
  { id: 'curb', from: '#19', items: [
    kick('Copies along a curve', 'Copias por una curva'),
    act('c20-curb', [['#22', 'stone'], ['#23', 'bevel'], ['#24', 'array'], ['#25', 'line'], ['#26', 'distance']]),
    table('1.1fr 1.7fr', [['#22', 'Curb', '0.645, 0.3, 0.2'], ['#24', 'Shape', 'Curve'], ['#25', 'Curve Object', 'CurbLine'], ['#26', 'Distance', '0.66']], { lit: true }),
  ] },
  { id: 'copies', from: '#28', items: [
    kick('Count or Distance', 'Count o Distance'),
    plane('#28', copies, { h: 42, params: { A: [3.8, ['#28.2', 7.2, 3], ['#28.4', 3.8, .8], ['#28.4~0.4', 7.2, 3.5]] } }),
    lines(['#28.1', 'Count: always the same number', 'Count: siempre las mismas'], ['#28.3', 'Distance: one every so often', 'Distance: una cada tanto'], ['#29.1', 'Along a curve, Y points up', 'En una curva, Y va hacia arriba'], ['#30.1', 'A gap of a centimeter and a half', 'Una rendija de centímetro y medio']),
  ] },
  { id: 'wheel', from: '#32', items: [
    kick('Copies in a circle', 'Copias en círculo'),
    act('c20-wheel', [['#33', 'rim'], ['#34', 'open'], ['#35', 'spoke'], ['#37', 'circle'], ['#38', 'hub']]),
    table('1.1fr 1.7fr', [['#33.1', 'Rim', '0.96, 0.96, 0.08'], ['#35.2', 'Spokes', '0.38, 0.035, 0.045'], ['#37', 'Shape', 'Circle'], ['#37', 'Count', '8']], { lit: true }),
    lines(['#40.1', 'They turn around the origin', 'Giran alrededor del origen'], ['#41', 'Two wheels and boards: the cart', 'Dos ruedas y tablas: el carro']),
  ] },
  { id: 'barrel', from: '#42', items: [
    kick('A barrel', 'Un barril'),
    act('c20-barrel', [['#43', 'body'], ['#44', 'cuts'], ['#45', 'belly'], ['#47', 'hoop']]),
    table('1.3fr 1.5fr', [['#44', 'Ctrl + R', ['3 cuts', '3 cortes']], ['#45', 'S, Shift + Z', '1.22'], ['#46.1', 'S, Shift + Z', '1.07'], ['#47.3', 'Hoop', '0.565, 0.565, 0.06']], { lit: true }),
    lines(['#49.1', 'X and Y, without Z', 'X e Y, sin Z'], ['#50.2', 'You see it at the edge', 'Se nota en el borde']),
  ] },
  { id: 'rest', from: '#51', items: [
    kick('The rest', 'Lo demás'),
    pic('streets-day', '#51', { w: 84 }),
    lines(['#51', 'Lamp, crates, bench and sign', 'Farola, cajas, banco y cartel'], ['#52', 'The origin, at the base', 'El origen, en la base']),
  ] },
  { id: 'place', from: '#53', items: [
    kick('Snapping', 'El imán'),
    act('c20-place', [['#55', 'menu'], ['#55.1', 'pop'], ['#56', 'on'], ['#57', 'copy'], ['#58', 'again'], ['#59', 'turn'], ['#60', 'off']]),
    table('1.3fr 1.5fr', [['#55.1', 'Snap Base', 'Center'], ['#55.1', 'Snap Target', 'Face'], ['#56', 'Shift + Tab', ['on and off', 'encender y apagar']], ['#59', 'R, Z', '40']], { lit: true }),
    lines(['#62.2', 'Center: the origin point', 'Center: el punto de origen'], ['#63.1', 'Two identical ones stand out', 'Dos idénticos se notan']),
  ] },
  { id: 'group', from: '#64', items: [
    kick('How to group', 'Cómo agrupar'),
    pic('streets-rain', '#64', { w: 84 }),
    lines(['#65', 'Big, medium and small', 'Grande, mediano y pequeño'], ['#66', 'Against something', 'Pegado a algo'], ['#67', 'Leave empty places', 'Deja vacíos']),
  ] },
  { id: 'rain', from: '#69', items: [
    kick('Four things in the rain', 'Cuatro cosas bajo la lluvia'),
    plane('#69', level, { h: 40, params: { A: [0, ['#73', .55, 3], ['#75.2', 1, 3]], B: [0, ['#76', 1, .5]], C: [0, ['#76.1', 1, 3]] } }),
    lines(['#71', 'Everything gets darker', 'Todo se oscurece'], ['#72', 'It reflects from the side', 'Refleja de lado'], ['#73', 'The water gathers below', 'El agua se junta abajo'], ['#74', 'Drops and ripples', 'Gotas y ondas'], ['#75.3', 'Below the level: a puddle', 'Por debajo del nivel: un charco'], ['#76.1', 'The ray bounces', 'El rayo rebota'], ['#76.3', 'Is there a window here?', '¿Aquí hay ventana?'], ['#77.1', 'The rain: three planes', 'La lluvia: tres planos']),
  ] },
  { id: 'paint', from: '#78', items: [
    kick('Prepare the model', 'Prepara el modelo'),
    pic('streets-day', '#78', { w: 78 }),
    table('1.3fr 1.5fr', [['#79', 'HouseA, HouseB', 'X -3.3, 3.3'], ['#80', ['rain', 'lluvia'], ['3 planes', '3 planos']], ['#81.1', ['ground', 'suelo'], '00FFFF'], ['#81.1', ['rain', 'lluvia'], 'FFFFFF']], { lit: true }),
  ] },
  { id: 'truth', from: '#83', items: [
    kick('Water covers the stone', 'El agua tapa la piedra'),
    plane('#83', level, { h: 42, params: { A: [1], B: [1], C: [1, ['#86', 0, .2], ['#86.3', 1, 3]] } }),
    lines(['#85.3', 'Relief outside, smooth inside', 'Fuera, relieve; dentro, liso'], ['#86.2', 'The cart is not reflected', 'El carro no se refleja'], ['#86.3', 'The eye believes it', 'El ojo se lo cree']),
  ] },
  { id: 'see', from: '#87', items: [
    kick('Look at it', 'Míralo'),
    hub('streets', [['#88', 'drop'], ['#89', 'puddles'], ['#90', 'wet'], ['#91', 'rain'], ['#92', 'day'], ['#93', 'color']]),
    lines(['#89.1', 'Joints, channel, street', 'Juntas, canal, calle'], ['#91.1', 'More drops, more ripples', 'Más gotas, más ondas'], ['#92.1', 'They reflect the sky', 'Reflejan el cielo']),
  ] },
  { id: 'try', from: '#96', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('streets-rain', '#96'),
    lines(['#97', 'The shop has closed', 'La tienda ha cerrado'], ['#98', 'A corner', 'Una esquina'], ['#99', 'The rain stops', 'Deja de llover'], ['#100', 'Snow, and where it gathers', 'Nieve, y dónde se junta'], ['#105.1', 'Why leave empty places?', '¿Por qué dejar huecos?']),
  ] },
];
