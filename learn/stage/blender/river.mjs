// Stage of "Ponds, rivers and waterfalls": a cut of the riverbed with its water and its rays, a fall in equal moments, arrows that copy a curve, and a drawing carried by the current.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h1(float x){return fract(sin(x*127.1)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1)*.3+n2(p*4.3)*.15;}vec3 sky(){return mix(vec3(.11,.13,.21),vec3(.05,.05,.1),U.y);}float bed(float x){float a=.9-2.3*smoothstep(3.1,.9,abs(x+.2+.25*sin(x*2.)))+.1*sin(x*3.);float r=sqrt(max(0.,.36-(x-1.1)*(x-1.1)));return max(a,r>0.?-.95+r*1.9:a);}float cu(float x){return .9*sin(x*.8+.4);}';
// A cut of the riverbed. A: height of the water. B: rays. C: color by depth. D: foam. E: from above.
const cut = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=sky();float g=bed(p.x);float w=A+.05*sin(p.x*3.+T*1.6);float d=w-g;if(p.y<w&&p.y>g){float q=clamp((w-g)/2.3,0.,1.);vec3 flatc=vec3(.1,.35,.75);vec3 deep=mix(vec3(.5,.62,.5),vec3(.02,.2,.28),1.-exp(-(w-p.y+.15+q)*1.5));c=mix(flatc,deep,C);}if(p.y<g)c=mix(vec3(.45,.35,.22),vec3(.22,.15,.1),smoothstep(0.,.5,g-p.y));float f=smoothstep(.45,.05,d)*step(-.02,d)*step(abs(p.y-w),.09)*D;c=mix(c,vec3(1.),f);float x=floor(p.x/.45+.5)*.45;float gx=max(bed(x),-9.);float top=mix(A,2.1,E);if(abs(p.x-x)<.018&&p.y<top&&p.y>gx)c=mix(c,vec3(1.,.55,.7),B*.9);if(length(p-vec2(x,gx))<.07)c=mix(c,vec3(1.,.85,.3),B);return raw(c);' };
// Something that falls. A: how many moments (0..5). B: marks of each moment.
const fall = { lib: H, frag: 'vec2 p=U*vec2(8.,5.)+vec2(-2.6,-.35);vec3 c=sky();if(p.x<0.&&p.y<4.)c=mix(vec3(.36,.33,.3),vec3(.24,.22,.21),fract(p.y*1.3));if(p.x<0.&&p.y>4.&&p.y<4.16)c=vec3(.3,.6,.75);float tt=p.x/.62;float y=4.08-.16*tt*tt;if(p.x>0.&&tt<A&&abs(p.y-y)<.07+.05*tt*.5)c=mix(vec3(.3,.6,.75),vec3(.9,.95,1.),.5+.5*sin(p.y*9.+T*9.));for(int k=0;k<=5;k++){float f=float(k);if(f>A+.01)break;vec2 q=vec2(f*.62,4.08-.16*f*f);if(length(p-q)<.1)c=vec3(1.,.55,.7);if(k>0){float y0=4.08-.16*(f-1.)*(f-1.);if(abs(p.x-q.x-.35)<.035&&p.y<y0&&p.y>q.y)c=mix(c,vec3(1.,.8,.3),B);if(abs(p.y-y0)<.02&&p.x>q.x-.62&&p.x<q.x+.35)c=mix(c,vec3(1.,.8,.3)*.5,B);}}if(p.y<.02)c=vec3(.08,.2,.28);return raw(c);' };
// Arrows on the water, seen from above. A: they copy the curve. B: shorter far away. C: as a color.
const arrows = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=vec3(.05,.16,.22);vec2 i=floor(p/.62)+.5;vec2 o=i*.62;float best=9.;vec2 dir=vec2(1.,0.);for(int k=0;k<40;k++){float x=-4.3+float(k)*.22;vec2 q=vec2(x,cu(x));float d=length(o-q);if(d<best){best=d;dir=normalize(vec2(1.,.72*cos(x*.8+.4)));}}dir=mix(vec2(1.,0.),dir,A);float s=mix(1.,smoothstep(2.3,.2,best),B);vec3 rg=vec3(dir*s*.5+.5,.35);c=mix(c,rg,C);vec2 f=(p-o);vec2 r=vec2(dot(f,dir),dot(f,vec2(-dir.y,dir.x)));float l=.27*s;if(abs(r.x)<l&&abs(r.y)<.022)c=vec3(.95);if(r.x>l-.12&&r.x<l+.02&&abs(r.y)<(l+.02-r.x)*.7)c=vec3(.95);float y=cu(p.x);c=mix(c,vec3(1.,.55,.15),smoothstep(.045,.02,abs(p.y-y)*.85));return raw(c);' };
// A drawing that the current carries. A: 0 only moved, 1 two drawings that take turns. B: seconds that have passed.
const drag = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float v=smoothstep(2.3,.2,abs(p.y))*1.6;float t=B;vec2 q=p*1.3;float a=fb(q-vec2(v*t,0.)*1.3);float s=t*.8;float f0=fract(s),f1=fract(s+.5);float na=fb(q-vec2(v*f0*1.6,0.)+floor(s)*3.7),nb=fb(q-vec2(v*f1*1.6,0.)+floor(s+.5)*3.7+50.);float m=mix(a,mix(na,nb,abs(f0*2.-1.)),step(.5,A));vec3 c=mix(vec3(.03,.2,.28),vec3(.2,.5,.6),m);c=mix(c,vec3(.92,.96,1.),smoothstep(.6,.72,m));return raw(c);' };
// How much of the color of the water you see, by depth. A: clarity.
const tint = { lib: H, frag: 'vec2 p=U;float hondo=p.x*3.;float k=mix(3.2,.5,A);float y=1.-exp(-hondo*k);vec2 g=vec2(p.x*9.,2.);float stone=smoothstep(.45,.6,n2(p*vec2(26.,16.)));vec3 bedc=mix(vec3(.62,.5,.34),vec3(.4,.4,.39),stone);vec3 c=mix(bedc,vec3(.02,.2,.26),y);float gy=.12+y*.76;c=mix(c,vec3(1.,.6,.75),smoothstep(.012,.005,abs(p.y-gy)));for(int i=0;i<4;i++){float x=float(i)*.3333;c=mix(c,vec3(1.),smoothstep(.003,.001,abs(p.x-x))*.35);}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Ponds, rivers and waterfalls', 'Estanques, ríos y cascadas') },
    pic('river-view', '#1'),
  ] },
  { id: 'plastic', from: '#2', items: [
    kick('What is missing', 'Qué le falta'),
    P('#2', cut, { h: 42, params: { A: [.35], B: [0, ['#3.1', .7, 1]], C: [0, ['#3.2', 1, 1.5]], D: [0, ['#3.2', 1, 1.5]], E: [0] } }),
    lines(['#2.3', 'It looks like plastic', 'Parece plástico'], ['#3.1', 'How much water there is, and where it goes', 'Cuánta agua hay y hacia dónde va'], ['#3.3', 'Current: movement', 'Corriente: movimiento']),
  ] },
  { id: 'look', from: '#5', items: [
    kick('Look at real water', 'Mira el agua de verdad'),
    pic('river-foam', '#5'),
    table('1.4fr 1.4fr', [['#6', ['bottom, foam', 'fondo, espuma'], ['depth', 'profundidad']], ['#6~0.5', ['streaks', 'rayas'], ['current', 'corriente']], ['#6.1', ['reflection', 'reflejo'], ['the shader', 'el shader']]], { lit: true }),
  ] },
  { id: 'level', from: '#7', items: [
    kick('A level', 'Un nivel'),
    act('c31-surface', [['#9', 'grid'], ['#10', 'level'], ['#12', 'look']]),
    table('1.3fr 1.5fr', [['#9', 'Grid', '90 × 130, 36'], ['#9.1', 'S, Y', '1.44'], ['#12', 'Z', '0']], { lit: true }),
  ] },
  { id: 'shore', from: '#14', items: [
    kick('The shore is already drawn', 'La orilla ya está dibujada'),
    P('#14', cut, { h: 42, params: { A: [.35, ['#14.1', .8, 1], ['#14.2', -.5, 2], ['#14.4', .35, 1.5]], B: [0, ['#15.1', 1, 1]], C: [1], D: [0], E: [0] } }),
    lines(['#14.2', 'Where the terrain cuts the plane', 'Donde el terreno corta el plano'], ['#15.2', 'A vertex every 40 cm', 'Un vértice cada 40 cm']),
  ] },
  { id: 'falls', from: '#18', items: [
    kick('How things fall', 'Cómo cae algo'),
    P('#18', fall, { h: 42, params: { A: [0, ['#19.1', 5, 4]], B: [0, ['#20', 1, 1]] } }),
    lines(['#20', 'Forward: always the same', 'Hacia delante: siempre igual'], ['#20.1', 'Down: 1, 3, 5, 7, 9', 'Hacia abajo: 1, 3, 5, 7, 9']),
  ] },
  { id: 'extrude', from: '#21', items: [
    kick('Five steps', 'Cinco pasos'),
    act('c31-fall', [['#21', 'plane'], ['#22', 'edge'], ['#23', 'fall'], ['#24', 'soft'], ['#26', 'look']]),
    table('1.3fr 1.5fr', [['#23.1', 'E, Y', '-0.45'], ['#23.1~0.4', 'G, Z', '-0.36 · -1.08 · -1.8…'], ['#24', 'Ctrl + 2', ['smooth', 'suaviza']]], { lit: true }),
  ] },
  { id: 'depth', from: '#27', items: [
    kick('The depth', 'La profundidad'),
    act('c31-depth', [['#29', 'ray'], ['#30', 'ground'], ['#32', 'above'], ['#33', 'blue']]),
    table('1.3fr 1.5fr', [['#30', 'Raycast', 'Ground'], ['#31', 'Map Range', '4 – 7'], ['#32', 'Source Position', '+ 4 m']], { lit: true }),
  ] },
  { id: 'above', from: '#35', items: [
    kick('From above', 'Desde arriba'),
    P('#35', cut, { h: 42, params: { A: [.35], B: [1], C: [1], D: [0, ['#36.1', 1, 1]], E: [0, ['#35.3', 1, 1.5]] } }),
    lines(['#35.2', 'From under the ground: it hits nothing', 'Desde bajo tierra: no choca'], ['#35.3', 'From above: it always hits', 'Desde arriba: siempre choca'], ['#36.1', 'Foam around the rocks', 'Espuma alrededor de las piedras']),
  ] },
  { id: 'current', from: '#37', items: [
    kick('The current', 'La corriente'),
    P('#37', arrows, { h: 42, params: { A: [0, ['#39', 1, 1.5]], B: [0], C: [0] } }),
    lines(['#38', 'An arrow at each point', 'Una flecha en cada punto'], ['#39', 'It copies the nearest one', 'Copia la más cercana']),
  ] },
  { id: 'flow', from: '#40', items: [
    kick('Copying the direction', 'Copiar la dirección'),
    act('c31-flow', [['#40', 'add'], ['#41', 'b'], ['#42', 'near'], ['#43', 'half'], ['#44', 'red']]),
    table('1.3fr 1.5fr', [['#41', 'Sample Nearest', ['which one', 'cuál']], ['#42', 'Sample Index', 'Tangent'], ['#43', 'Multiply Add', '× 0.5 + 0.5']], { lit: true }),
  ] },
  { id: 'half', from: '#46', items: [
    kick('An arrow as a color', 'Una flecha como color'),
    P('#46', arrows, { h: 42, params: { A: [1], B: [0, ['#47.1', 1, 1.5]], C: [0, ['#46.1', .8, 1]] } }),
    lines(['#46.1', '−1…1 → 0…1', '−1…1 → 0…1'], ['#47.2', 'Fast in the middle, still at the edge', 'Rápida en el centro, quieta en el borde']),
  ] },
  { id: 'drag', from: '#51', items: [
    kick('Carried by the current', 'Llevado por la corriente'),
    P('#51', drag, { h: 42, params: { A: [0, ['#53', 1, .05]], B: [0, ['#52', 9, 9], ['#53', 9.1, .1], ['#53.1', 16, 14]] } }),
    lines(['#52.2', 'It stretches until it breaks', 'Se estira hasta romperse'], ['#53', 'Two drawings that take turns', 'Dos dibujos que se turnan'], ['#54', 'The jump is never seen', 'El salto nunca se ve']),
  ] },
  { id: 'bottom', from: '#55', items: [
    kick('The bottom, without transparency', 'El fondo, sin transparencia'),
    P('#55', tint, { h: 42, params: { A: [1, ['#58', .1, 2], ['#60', .8, 1.5]] } }),
    lines(['#56.3', 'The water paints its own bottom', 'El agua pinta su propio fondo'], ['#58', '0: the bottom. 1: the water.', '0: el fondo. 1: el agua.'], ['#60.2', 'The ripple moves what you see', 'La onda mueve lo que ves']),
  ] },
  { id: 'see', from: '#61', items: [
    kick('Look at it', 'Míralo'),
    hub('river', [['#62', 'drop'], ['#63', 'current'], ['#64', 'foam'], ['#65', 'clear'], ['#66', 'waves'], ['#67', 'tint']]),
    lines(['#65.1', 'Light that moves over the bottom', 'Luz que se mueve sobre el fondo'], ['#67.1', 'A swamp', 'Un pantano']),
  ] },
  { id: 'try', from: '#71', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('river-clear', '#71'),
    lines(['#72', 'Rain', 'Lluvia'], ['#73', 'Ice from the shore', 'Hielo desde la orilla'], ['#74', 'Two drops', 'Dos saltos'], ['#80', 'A river of lava', 'Un río de lava']),
  ] },
];
