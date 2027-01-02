// Stage of "Geometry Nodes I: scattering": a hill seen from the side with trees that follow rules, points with and without a minimum distance, copies with their own turn and size, and mist.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h1(float x){return fract(sin(x*127.1)*43758.5);}vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}vec3 sky(){return mix(vec3(.11,.13,.21),vec3(.05,.05,.1),U.y);}float gh(float x){return .35+.12*sin(x*1.3)+2.1*smoothstep(1.,2.4,x)+.25*smoothstep(-2.4,-3.4,x);}float path(float x){return smoothstep(.55,.35,abs(x+.9));}';
// A hill from the side. A: rule of the slope. B: rule of the path. C: groves. D: density. E: variety. F: mist.
const hill = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.7);vec3 c=sky();for(int k=0;k<34;k++){float f=float(k);float x=-3.9+f*.235+(h1(f+2.)-.5)*.12;float g=gh(x);float s=(gh(x+.05)-gh(x-.05))/.1;float nz=1./sqrt(1.+s*s);float flatness=mix(1.,smoothstep(.72,.92,nz),A);float r=flatness*mix(1.,1.-path(x),B)*mix(1.,smoothstep(.4,.55,n1(x*.9+7.)),C);float num=h1(f*3.1+.7);float on=step(h1(f*5.3)*.98+.01,r)*step(num,D);if(on<.5)continue;float H1=mix(.95,.7+.5*h1(f*1.9),E);vec2 q=(p-vec2(x,g))/H1;vec3 leaf=mix(vec3(.16,.36,.12),mix(vec3(.1,.28,.16),vec3(.42,.46,.1),num)*(.7+.7*fract(num*13.7)),E);if(abs(q.x)<.035&&q.y>-.1&&q.y<.3)c=vec3(.3,.2,.14);float w=mod(f,2.)<.5?(1.1-q.y)*.27:sqrt(max(0.,.1-(q.y-.62)*(q.y-.62)))*1.;if(q.y>.22&&q.y<1.1&&abs(q.x)<w)c=leaf*(.75+.5*smoothstep(.2,1.1,q.y));}float g=gh(p.x);if(p.y<g){float s=(gh(p.x+.05)-gh(p.x-.05))/.1;float nz=1./sqrt(1.+s*s);vec3 top=mix(vec3(.4,.38,.36),vec3(.16,.28,.08),smoothstep(.72,.92,nz));top=mix(top,vec3(.55,.42,.26),path(p.x));c=mix(top,vec3(.2,.13,.09),smoothstep(.1,.22,g-p.y));}float lv=1.25+.5*n1(p.x*.9-T*.35)+.25*n1(p.x*2.3+T*.2);c=mix(c,vec3(.6,.68,.78),smoothstep(lv+.1,lv-.9,p.y)*F);return raw(c);' };
// Points from above. A: 0 random, 1 with a minimum distance. B: shows the distance.
const dots = { lib: H, frag: 'vec2 p=U*vec2(8.,5.);vec3 c=vec3(.1,.15,.09);float m=9.;for(int k=0;k<40;k++){float f=float(k);vec2 cell=vec2(mod(f,8.),floor(f/8.));vec2 a=h2(vec2(f,3.))*vec2(8.,5.);vec2 b=cell+.5+(h2(vec2(f,8.))-.5)*.34;vec2 q=mix(a,b,A);float d=length(p-q);m=min(m,d);float ring=smoothstep(.02,.008,abs(d-.33));c=mix(c,vec3(.5,.75,1.),ring*B*.8);}c=mix(c,vec3(1.,.62,.15),smoothstep(.11,.08,m));return raw(c);' };
// Copies of one tree from above. A: turn. B: size. C: number as a color.
const copies = { lib: H, frag: 'vec2 p=U*vec2(6.,3.75);vec2 i=floor(p),f=fract(p)-.5;float r=h1(i.x+i.y*7.+1.),s=h1(i.x*3.+i.y*5.+9.);vec3 c=vec3(.1,.15,.09);float a=A*r*6.2832;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;f/=mix(.85,.62+.5*s,B);float g=atan(f.y,f.x);float R=.34+.05*sin(g*3.+1.)+.05*cos(g*2.);float d=length(f);float n=h1(i.x*2.+i.y*11.+4.);vec3 col=mix(vec3(.2,.42,.14),mix(vec3(.1,.3,1.),vec3(.95,.55,1.),n),C);if(d<R)c=col*(.6+.9*(f.x+f.y+.4));if(abs(f.y)<.03&&f.x>0.&&f.x<.3)c=vec3(1.,.9,.7);return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Geometry Nodes I: scattering', 'Geometry Nodes I: repartir') },
    pic('scatter-hillside', '#1'),
  ] },
  { id: 'rules', from: '#2', items: [
    kick('You write rules', 'Escribes reglas'),
    P('#2', hill, { h: 42, params: { A: [0, ['#3.2', 1, 1.5]], B: [0, ['#3.2', 1, 1.5]], C: [0], D: [1], E: [1], F: [0] } }),
    lines(['#2.2', 'By hand: days', 'A mano: días'], ['#3.2', 'On flat ground, far from the path', 'En lo llano, lejos del camino'], ['#3.3', 'Change the ground: they are applied again', 'Cambia el suelo: se aplican otra vez']),
  ] },
  { id: 'where', from: '#5', items: [
    kick('Where each thing grows', 'Dónde crece cada cosa'),
    pic('scatter-rules', '#7'),
    table('1.1fr 1.7fr', [['#6', ['trees', 'árboles'], ['flat, in groups', 'llano, en grupos']], ['#6~0.5', ['rocks', 'piedras'], ['steep', 'pendiente fuerte']], ['#6~0.9', ['grass', 'hierba'], ['almost everywhere', 'casi en todas partes']]], { lit: true }),
    lines(['#9.1', 'On the water, on the path, on the rock', 'En el agua, en el camino, en la roca']),
  ] },
  { id: 'points', from: '#10', items: [
    kick('Points', 'Puntos'),
    act('c29-points', [['#13', 'new'], ['#15', 'points'], ['#16', 'poisson'], ['#17', 'menu'], ['#18', 'join']]),
    table('1.3fr 1.5fr', [['#16', 'Density', '0.1'], ['#17', 'Poisson Disk', '3 m'], ['#18', 'Join Geometry', ['+ hillside', '+ ladera']]], { lit: true }),
    lines(['#11', 'One box, one thing', 'Una caja, una cosa'], ['#11.1', 'In on the left, out on the right', 'Entra por la izquierda, sale por la derecha']),
  ] },
  { id: 'poisson', from: '#20', items: [
    kick('A minimum distance', 'Una distancia mínima'),
    P('#20', dots, { h: 42, params: { A: [0, ['#20.3', 1, 2]], B: [0, ['#20.3', 1, 1]] } }),
    lines(['#20.2', 'Random: two in the same place', 'Random: dos en el mismo sitio'], ['#20.3', 'Poisson Disk: each with its room', 'Poisson Disk: cada uno con su espacio']),
  ] },
  { id: 'instance', from: '#22', items: [
    kick('A tree on each point', 'Un árbol en cada punto'),
    act('c29-instance', [['#23', 'instance'], ['#24', 'coll'], ['#25', 'children'], ['#26', 'wire'], ['#27', 'pick']]),
    table('1.5fr 1.3fr', [['#24', 'Collection Info', 'Trees'], ['#25', 'Separate · Reset', ['checked', 'marcados']], ['#27', 'Pick Instance', ['one', 'uno']]], { lit: true }),
    lines(['#30.2', '"The oak goes here"', '«Aquí va el roble»']),
  ] },
  { id: 'random', from: '#31', items: [
    kick('No two alike', 'Que no haya dos iguales'),
    act('c29-random', [['#32', 'vector'], ['#33.1', 'turned'], ['#34', 'size']]),
    table('1.3fr 1.5fr', [['#33', 'Rotation', '0.1 · 0.1 · tau'], ['#34', 'Scale', '0.7 – 1.2']], { lit: true }),
  ] },
  { id: 'tau', from: '#36', items: [
    kick('tau: one full turn', 'tau: una vuelta completa'),
    P('#36', copies, { h: 42, params: { A: [0, ['#36.1', 1, 2.5]], B: [0, ['#37.2', 1, 1.5]], C: [0] } }),
    lines(['#36.1', 'tau = 6.283', 'tau = 6.283'], ['#37.1', '0.1: about six degrees', '0.1: unos seis grados']),
  ] },
  { id: 'slope', from: '#38', items: [
    kick('Only on flat ground', 'Solo en lo llano'),
    act('c29-slope', [['#40', 'add'], ['#41', 'wires'], ['#42', 'range'], ['#43', 'factor']]),
    table('1.3fr 1.5fr', [['#39.2', ['flat', 'llano'], 'Z = 1'], ['#39.3', ['wall', 'pared'], 'Z = 0'], ['#42', 'Map Range', '0.85 – 0.95']], { lit: true }),
  ] },
  { id: 'soft', from: '#45', items: [
    kick('Fewer and fewer', 'Cada vez menos'),
    P('#45', hill, { h: 42, params: { A: [0, ['#45', 1, 2]], B: [0], C: [0], D: [1], E: [1], F: [0] } }),
    lines(['#45.1', 'One number: an exact line', 'Un número: una línea exacta'], ['#45.2', 'Two: little by little', 'Dos: poco a poco']),
  ] },
  { id: 'multiply', from: '#46', items: [
    kick('Multiply the rules', 'Multiplica las reglas'),
    P('#46', hill, { h: 42, params: { A: [1], B: [0, ['#47.1', 1, 1.5]], C: [0, ['#47.2~0.8', 1, 1.5]], D: [1], E: [1], F: [0] } }),
    table('1.5fr 1.3fr', [['#47', ['flat', 'llano'], '× 1'], ['#47.1', ['far from the path', 'lejos del camino'], '1 − Path'], ['#47.2~0.8', ['clearings', 'claros'], 'Noise Texture']], { lit: true }),
    lines(['#47.2', 'One zero removes it', 'Un cero lo quita']),
  ] },
  { id: 'number', from: '#51', items: [
    kick('A number for each plant', 'Un número para cada planta'),
    act('c29-number', [['#53', 'space'], ['#54', 'store'], ['#54.1', 'domain'], ['#55', 'value'], ['#56', 'realize']]),
    table('1.3fr 1.5fr', [['#54.1', 'Instance', 'Number'], ['#55', 'Seed', '7'], ['#56', 'Realize', ['a real mesh', 'malla de verdad']]], { lit: true }),
  ] },
  { id: 'seed', from: '#58', items: [
    kick('Another seed', 'Otra semilla'),
    P('#58', copies, { h: 42, params: { A: [1], B: [1], C: [0, ['#59.2', 1, 1.5]] } }),
    lines(['#58.1', 'Same seed, same numbers', 'Misma semilla, mismos números'], ['#59.2', 'Each copy gets one', 'Cada copia recibe uno']),
  ] },
  { id: 'blue', from: '#60', items: [
    kick('To the blue of the color', 'Al azul del color'),
    act('c29-color', [['#61', 'store'], ['#62', 'read'], ['#63', 'names'], ['#63.1', 'wires']]),
    table('1.1fr 1.7fr', [['#66', ['red', 'rojo'], ['how much it bends', 'cuánto se dobla']], ['#66~0.6', ['green', 'verde'], ['how much sky', 'cuánto cielo']], ['#66.1', ['blue', 'azul'], ['the plant', 'la planta']]], { lit: true }),
  ] },
  { id: 'use', from: '#67', items: [
    kick('With that number', 'Con ese número'),
    P('#67', hill, { h: 42, params: { A: [1], B: [1], C: [0], D: [1, ['#68', .25, 2], ['#68~0.9', 1, 2]], E: [0, ['#71', 1, 2]], F: [0] } }),
    lines(['#68', 'Fewer plants, without Blender', 'Menos plantas, sin Blender'], ['#71.1', 'fract keeps the decimals', 'fract se queda con los decimales'], ['#72.2', 'The ground follows the same rule', 'El suelo sigue la misma regla']),
  ] },
  { id: 'mist', from: '#73', items: [
    kick('Mist', 'Niebla'),
    P('#73', hill, { h: 42, params: { A: [1], B: [1], C: [0], D: [1], E: [1], F: [0, ['#73', 1, 2.5]] } }),
    lines(['#73.1', 'The same height: a straight line', 'La misma altura: una línea recta'], ['#73.2', 'Noise and time: it moves', 'Ruido y tiempo: se mueve']),
  ] },
  { id: 'see', from: '#75', items: [
    kick('Look at it', 'Míralo'),
    hub('scatter', [['#76', 'drop'], ['#77', 'density'], ['#78', 'variety'], ['#79', 'mist'], ['#80', 'tint']]),
    lines(['#77.2', 'The forest comes back', 'El bosque vuelve'], ['#79.1', 'It climbs the hillside', 'Sube por la ladera']),
  ] },
  { id: 'try', from: '#83', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('scatter-mist', '#83'),
    lines(['#84', 'No trees above 10 m', 'Sin árboles sobre 10 m'], ['#85', 'Smaller near the rock', 'Más pequeños junto a la roca'], ['#86', 'Mushrooms under the trees', 'Setas bajo los árboles'], ['#92', 'A beach with shells', 'Una playa con conchas']),
  ] },
];
