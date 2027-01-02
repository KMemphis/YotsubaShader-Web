// Stage of "Project: a whole world": the route of the player on a map, a hill that gets flat under a house, the light of four lamps, life that spreads from the water and a tree that comes out of the ground.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}float box(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}';
// The map, north to the right. A: steps of the route (0..4). B: life 0..1. C: lines of sight to the tower. D: pieces placed (0..3). E: paths
const map = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float n=n2(p*1.7)*.6+n2(p*4.)*.4;float riv=.25+.45*sin(p.x*.9+.6);float w=min(abs(p.y-riv)-.17,length((p-vec2(.1,.55))*vec2(1.,1.25))-.62);float born=smoothstep(0.,.14,B*1.25-.05-length(p-vec2(.1,.5))/4.9-(n-.5)*.16);vec3 dry=mix(vec3(.3,.25,.2),vec3(.42,.36,.28),n);vec3 green=mix(vec3(.13,.27,.08),vec3(.28,.42,.12),n);vec3 c=mix(dry,green,born);c+=vec3(1.,.55,.2)*born*(1.-born)*1.6;float wall=smoothstep(1.55,2.3,abs(p.y)+n*.5-.2);c=mix(c,vec3(.4,.38,.36)*(.7+.5*n),wall);if(p.x>2.02&&p.x<2.14)c=vec3(.2,.18,.17);if(w<0.)c=mix(c*.7,mix(vec3(.05,.3,.38),vec3(.2,.55,.62),smoothstep(-.3,0.,w)),smoothstep(0.,.15,B));vec2 a=vec2(-3.4,-.1),b=vec2(-1.75,-.1),d=vec2(-.75,-.35),e=vec2(-.45,-1.25),f=vec2(1.3,-1.35),g=vec2(2.75,-.75);float r=min(seg(p,b,d),min(seg(p,d,e),min(seg(p,e,f),seg(p,f,g))));c=mix(c,vec3(.62,.52,.38),smoothstep(.1,.06,r)*E);if(D>.5){if(box(p,vec2(-2.6,-.1),vec2(.85,.13))<0.)c=vec3(.55,.52,.48);for(int i=0;i<3;i++){float x=-3.15+float(i)*.55;if(box(p,vec2(x,.28),vec2(.22,.2))<0.||box(p,vec2(x,-.48),vec2(.22,.2))<0.)c=vec3(.7,.3,.2);}}if(D>1.5){vec2 q=p-vec2(-.45,-1.3);if(box(q,vec2(0.),vec2(.3))<0.)c=vec3(.5,.49,.46);vec2 k=fract(q/.2+.5)-.5;if(box(q,vec2(0.),vec2(.3))<0.&&length(k)<.28)c=vec3(.8,.77,.7);}if(D>2.5){if(box(p,vec2(2.85,-.75),vec2(.3,.33))<0.)c=vec3(.62,.58,.52);if(length(p-vec2(2.9,-.75))<.2)c=vec3(.25,.6,.5);}vec2 S[5];S[0]=a;S[1]=b;S[2]=d;S[3]=e;S[4]=g;for(int i=0;i<4;i++){float k=clamp(A-float(i),0.,1.);if(k>0.){vec2 z=mix(S[i],S[i+1],k);if(seg(p,S[i],z)<.035)c=vec3(1.,.55,.7);}}for(int i=0;i<5;i++){if(A>=float(i)-.02&&A>-.5){if(length(p-S[i])<.11)c=vec3(1.,.55,.7);if(length(p-S[i])<.05)c=vec3(1.);if(i<4)c=mix(c,vec3(1.,.9,.5),smoothstep(.02,.008,seg(p,S[i],vec2(2.9,-.75)))*C*.8);}}return raw(c);' };
// A house on a hill. A: the ground is flat below. B: proportional (0 a step, 1 smooth).
const flatG = { lib: H, frag: 'vec2 p=U*vec2(8.,5.);vec3 c=mix(vec3(.13,.16,.27),vec3(.3,.42,.6),U.y);float g=1.2+.9*sin(p.x*.75-.9)+.1*sin(p.x*3.);float k0=step(abs(p.x-4.),1.35);float k1=1.-smoothstep(1.35,3.,abs(p.x-4.));float z=1.95;g=mix(g,z,A*mix(k0,k1,B));if(abs(p.x-4.)<1.1&&p.y>z&&p.y<z+1.35)c=vec3(.75,.67,.54);if(abs(p.x-4.)<.2&&p.y>z&&p.y<z+.75)c=vec3(.3,.2,.13);if(abs(abs(p.x-4.)-.68)<.16&&abs(p.y-z-.8)<.2)c=vec3(.12,.16,.22);if(p.y>z+1.35&&p.y<z+1.35+.75*(1.-abs(p.x-4.)/1.3))c=vec3(.66,.28,.17);if(p.y<g)c=mix(vec3(.28,.42,.13),vec3(.24,.17,.11),smoothstep(.05,.2,g-p.y));if(abs(p.x-4.)<1.1&&p.y<z&&p.y>g)c=mix(c,vec3(1.,.35,.3),.4);return raw(c);' };
// Light of the lamps on the street from above. A: distance circles. B: as data (red) C: as light at night.
const lamps = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec2 q=p*vec2(2.2,2.2);float m=9.;for(int i=0;i<4;i++){float f=float(i);vec2 l=vec2(-6.2+f*4.1,mod(f,2.)<.5?2.2:-2.2);m=min(m,length(q-l));}float d=clamp(1.-m/5.5,0.,1.);bool road=abs(q.y)<2.7;vec2 s=vec2(q.x*1.2+.5*floor(q.y*1.8),q.y*1.8);vec2 k=abs(fract(s)-.5);float j=smoothstep(.5,.44,max(k.x,k.y));vec3 base0=road?vec3(.42,.39,.34)*(.55+.45*j):(abs(q.y)<4.9?vec3(.5,.24,.17)*(.8+.2*step(.5,fract(q.x*2.))):vec3(.2,.3,.1));vec3 night=base0*(vec3(.13,.17,.3)+vec3(2.1,1.15,.45)*d*d*C);vec3 c=mix(base0*.6,vec3(d,0.,0.),B);c=mix(c,night,step(.001,C));c=mix(c,vec3(1.,.55,.7),smoothstep(.06,.02,abs(fract(m/1.1)-.5)*1.1-.0)*A*step(m,5.5)*.8);if(m<.2)c=vec3(1.,.9,.55);return raw(c);' };
// A tree from its heights. A: growth. B: rulers.
const tree = { lib: H, frag: 'vec2 p=U*vec2(8.,5.)-vec2(0.,.7);vec3 c=mix(vec3(.12,.15,.26),vec3(.2,.3,.45),U.y);if(p.y<0.)c=mix(vec3(.28,.42,.13),vec3(.25,.18,.11),smoothstep(0.,.15,-p.y));float g=max(A,.001);vec2 q=vec2(p.x-2.6,p.y/g);if(p.y>0.){if(abs(q.x)<.13-.015*q.y&&q.y<2.4)c=vec3(.36,.25,.17);float r=.0;for(int i=0;i<6;i++){float f=float(i);vec2 o=vec2(sin(f*2.4)*.62,2.35+.28*f*.8+.1*cos(f*3.));r=max(r,step(length(q-o)-.1*n2(q*9.),.55));}if(r>.5)c=mix(vec3(.15,.33,.08),vec3(.35,.55,.15),n2(q*5.+3.)*.6+.4*clamp(q.y-2.,0.,1.));}for(int i=1;i<=4;i++){float h=float(i)*.9;float y=h*g;if(p.x>4.6&&p.x<7.2){if(abs(p.y-h)<.02&&p.x<5.1)c=mix(c,vec3(.7),B);if(length(p-vec2(5.7,h))<.07)c=mix(c,vec3(.6),B);if(length(p-vec2(5.7,y))<.1)c=mix(c,vec3(1.,.85,.4),B);if(abs(p.x-5.7)<.02&&p.y<h&&p.y>y)c=mix(c,vec3(1.,.55,.7),B);}}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Project: a whole world', 'Proyecto: un mundo entero') },
    pic('world-view', '#1'),
  ] },
  { id: 'place', from: '#2', items: [
    kick('A place', 'Un lugar'),
    P('#2', map, { h: 42, params: { A: [-1], B: [1], C: [0], D: [0, ['#2.1', 3, 1.8]], E: [0, ['#3.1', 1, 1]] } }),
    lines(['#2.3', 'A pile of loose things', 'Un montón de cosas sueltas'], ['#3.1', 'One ground, one light, a way to go', 'Un terreno, una luz, un camino']),
  ] },
  { id: 'route', from: '#5', items: [
    kick('What the player sees', 'Qué ve el jugador'),
    P('#5', map, { h: 42, params: { A: [0, ['#6', 4, 6]], B: [1], C: [0, ['#7', 1, 1], ['#8', .2, .8]], D: [3], E: [1] } }),
    lines(['#6.1', 'Five stops', 'Cinco paradas'], ['#7.1', 'You see the tower almost always', 'La torre se ve casi siempre'], ['#8.1', 'First narrow, then huge', 'Primero estrecho, después enorme']),
  ] },
  { id: 'pieces', from: '#9', items: [
    kick('Bring the pieces', 'Trae las piezas'),
    act('c33-pieces', [['#10', 'town'], ['#13', 'ruins'], ['#14', 'observatory'], ['#16', 'look']]),
    table('1.3fr 1.5fr', [['#11', 'File', 'Append'], ['#13', 'Shift + A', 'collection instance'], ['#14', 'G', 'X · Y · Z']], { lit: true }),
  ] },
  { id: 'adapt', from: '#17', items: [
    kick('The ground adapts', 'El terreno se adapta'),
    act('c33-flat', [['#18', 'bad'], ['#19', 'pick'], ['#21', 'level'], ['#23', 'lower'], ['#23~0.8', 'look']]),
    table('1.3fr 1.5fr', [['#21', 'O', ['nearby too', 'también lo cercano']], ['#22', 'S, Z', '0'], ['#22~0.5', ['wheel', 'rueda'], '6 m']], { lit: true }),
  ] },
  { id: 'smooth', from: '#25', items: [
    kick('Without a step', 'Sin escalón'),
    P('#25', flatG, { h: 42, params: { A: [0, ['#25.1', 1, .8]], B: [0, ['#25.2', 1, 1.2]] } }),
    lines(['#25.1', 'Alone: a straight step', 'Sola: un escalón recto'], ['#25.2', 'Proportional: smooth', 'Proporcional: suave'], ['#26.1', 'Then, a path', 'Después, un camino']),
  ] },
  { id: 'camera', from: '#27', items: [
    kick('From the ground', 'Desde el suelo'),
    act('c33-view', [['#29', 'camera'], ['#30', 'walk'], ['#31', 'frame'], ['#32', 'out']]),
    lines(['#31', 'Ctrl + Alt + Numpad 0', 'Ctrl + Alt + Numpad 0'], ['#32', 'Numpad 0: in and out', 'Numpad 0: entrar y salir']),
  ] },
  { id: 'ask', from: '#34', items: [
    kick('Three questions', 'Tres preguntas'),
    pic('world-street', '#34'),
    lines(['#35', 'What is the brightest thing?', '¿Qué es lo más claro?'], ['#36', 'Near, medium, far', 'Cerca, a media distancia, lejos'], ['#37', 'Does a tree cover it?', '¿Lo tapa un árbol?']),
  ] },
  { id: 'cost', from: '#39', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.8fr 1fr', [['#39', ['Ground and plants', 'Suelo y plantas'], '212 000'], ['#39~0.4', ['Houses', 'Casas'], '28 000'], ['#39~0.5', ['Observatory', 'Observatorio'], '24 000'], ['#39~0.6', ['Ruins', 'Ruinas'], '20 000'], ['#40', ['All', 'Todo'], '334 000']], { lit: true }),
    lines(['#40.1', 'If it is slow, start with the plants', 'Si va lento, empieza por las plantas'], ['#41', 'Grass only near the paths', 'Hierba solo cerca del camino']),
  ] },
  { id: 'lamps', from: '#42', items: [
    kick('The light of the lamps', 'La luz de los faroles'),
    act('c33-lamp', [['#44', 'nodes'], ['#46', 'dist'], ['#47', 'range'], ['#48', 'red']]),
    table('1.5fr 1.3fr', [['#46', 'Geometry Proximity', 'Points'], ['#47', 'Map Range', '0 – 5.5 → 1 – 0'], ['#48', ['Red', 'Rojo'], 'Color']], { lit: true }),
  ] },
  { id: 'night', from: '#50', items: [
    kick('Calculated once', 'Calculado una vez'),
    P('#50', lamps, { h: 42, params: { A: [.0], B: [1], C: [0, ['#50~0.5', 1, .8]] } }),
    lines(['#50', 'The distance, as red', 'La distancia, como rojo'], ['#50~0.6', 'The red, as light', 'El rojo, como luz']),
  ] },
  { id: 'one', from: '#51', items: [
    kick('A single material', 'Un solo material'),
    table('1.1fr 1.7fr', [['#51', ['Number of U', 'Número de la U'], ['what it is', 'qué es']], ['#53', ['Red', 'Rojo'], ['bends · lamp', 'se dobla · farol']], ['#53~0.4', ['Green', 'Verde'], ['open sky', 'cielo que ve']], ['#53~0.7', ['Blue', 'Azul'], ['its number', 'su número']], ['#54', ['Alpha', 'Alfa'], ['height, 1 = 16 m', 'altura, 1 = 16 m']]], { lit: true }),
  ] },
  { id: 'life', from: '#55', items: [
    kick('Born from the water', 'Nacer desde el agua'),
    P('#55', map, { h: 42, params: { A: [-1], B: [0, ['#58', .5, 3], ['#60', 1, 5]], C: [0], D: [3], E: [1] } }),
    lines(['#58.1', 'The distance to the pond', 'La distancia al estanque'], ['#59', 'Noise: not a perfect circle', 'Ruido: no es un círculo perfecto'], ['#60', 'One function for everything', 'Una función para todo']),
  ] },
  { id: 'tree', from: '#61', items: [
    kick('A tree comes out', 'Un árbol que sale'),
    P('#61', tree, { h: 42, params: { A: [1, ['#62', 0, .5], ['#62.2', .4, 1.2], ['#63', 1, 2.5]], B: [0, ['#62.1', 1, .6]] } }),
    lines(['#62.2', '5 m × 0.4 = 2 m', '5 m × 0.4 = 2 m'], ['#63', 'The base never moves', 'La base no se mueve nunca']),
  ] },
  { id: 'see', from: '#64', items: [
    kick('Look at it', 'Míralo'),
    hub('world', [['#65', 'drop'], ['#65.1', 'enter'], ['#66', 'dry'], ['#67', 'life'], ['#68', 'hours'], ['#69', 'wind'], ['#70', 'dawn']]),
    lines(['#67.1', 'The edge of light moves forward', 'El borde de luz avanza'], ['#68.1', 'The lamps light up', 'Se encienden los faroles']),
  ] },
  { id: 'try', from: '#75', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('world-ruins', '#75'),
    lines(['#76', 'Life from the ruins', 'La vida, desde las ruinas'], ['#77', 'One more stop', 'Una parada más'], ['#79', 'Your own place', 'Tu propio lugar'], ['#85', 'Show it without saying anything', 'Enséñala sin decir nada']),
  ] },
  { id: 'end', from: '#86', items: [
    kick('What you can do now', 'Lo que ya sabes hacer'),
    pic('world-life', '#86'),
    lines(['#87.1', 'Plan, build, fill, light', 'Planear, construir, llenar, iluminar'], ['#88', 'Next: the inhabitants', 'Lo siguiente: los habitantes']),
  ] },
];
