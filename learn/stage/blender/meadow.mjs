// Stage of "Grass, flowers and bushes": a blade made of three triangles, petals in a circle, waves of wind, a meadow that grows by turns and grass that moves aside.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h1(float x){return fract(sin(x*127.1)*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}vec3 sky(){return mix(vec3(.11,.13,.21),vec3(.05,.05,.1),U.y);}';
// A row of blades. A: 0 all the same, 1 each one different. B: wind. C: grown (0..1, from the center). D: the foot walks.
const row = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.5);vec3 c=sky();float foot=mix(-3.4,3.4,fract(D*.999))*1.;float on=step(.001,D)*step(D,.998);c=mix(c,vec3(.1,.17,.05),step(p.y,0.));for(int k=0;k<64;k++){float f=float(k);float r=h1(f+3.);float x=(f-31.5)*.125+A*(r-.5)*.2;float clump=mix(1.,.45+.9*n1(x*.9+4.),A);float h=1.25*mix(1.,.6+.8*h1(f*1.7),A)*clump;float g=smoothstep(abs(x)*.17+r*.15,abs(x)*.17+r*.15+.15,C);float wv=n1(x*.7-T*1.3);float b=(A*(h1(f*2.3)-.5)*.9+B*(wv*wv*1.1+.06*sin(T*5.+r*30.)));float d=x-foot;float near=smoothstep(.95,.1,abs(d))*on;b=mix(b,sign(d)*1.3,near);h*=1.-.55*near;float y=p.y+(1.-g)*(h+.1);if(p.y<0.)continue;float t=y/h;if(t<0.||t>1.)continue;float cx=x+b*h*t*t*.55;float w=.075*(1.-pow(t,1.6));if(abs(p.x-cx)<w){c=mix(vec3(.08,.16,.04),vec3(.42,.62,.16),t)*(.8+.4*r);}}c=mix(c,vec3(1.,.45,.65),step(length((p-vec2(foot,.16))*vec2(.7,1.)),.16)*on);return raw(c);' };
// One blade. A: 0 rectangle, 1 with a tip and bent. B: shows its triangles.
const blade = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.1);vec3 c=sky();c=mix(c,vec3(.1,.17,.05),step(p.y,0.));float t=p.y/4.;if(t>0.&&t<1.){float cx=A*1.5*t*t;float w=mix(.42,.42*(1.-pow(t,1.6)),A);float u=(p.x-cx)/w;if(abs(u)<1.){c=mix(vec3(.1,.2,.05),vec3(.45,.65,.18),t);float s=t*2.;float l=min(abs(fract(s+.5)-.5)*4./2.,abs(u-(1.-2.*fract(s)))*.3);l=t>.5?min(abs(t-.5)*8.,1.):l;c=mix(c,vec3(1.,.9,.95),smoothstep(.05,.02,l)*B);}}c=mix(c,vec3(1.,.45,.65),step(length(p),.13));return raw(c);' };
// A flower from above. A: petals. B: width. C: open.
const flower = { lib: H, frag: 'vec2 p=(U-.5)*vec2(5.,3.125);vec3 c=sky();float n=floor(A+.5);float a=atan(p.y,p.x)+.3;float s=6.2832/n;vec3 col=mix(vec3(.9,.9,.93),vec3(.8,.08,.05),step(n,6.));float R=mix(.5,1.35,C);for(int k=-1;k<=1;k++){float m=(floor(a/s)+.5+float(k))*s;float d=a-m;vec2 q=length(p)*vec2(cos(d),sin(d));float u=(q.x-.16)/(R-.16);if(u>0.&&u<1.){float w=B*mix(.35,1.,smoothstep(0.,.6,u))*sqrt(max(0.,1.-pow(u,5.)));if(abs(q.y)<w)c=col*(.6+.4*u)*(1.-.25*abs(q.y)/w);}}c=mix(c,mix(vec3(.9,.55,.06),vec3(.06),step(n,6.)),step(length(p),.24));return raw(c);' };
// Copies that turn and shrink. A: turn in each copy (degrees). B: size of each copy. C: 0 Line, 1 Transform.
const fern = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(3.2,1.5);vec3 c=sky();vec2 o=vec2(0.);float a=1.1;float s=1.;for(int i=0;i<16;i++){vec2 d=vec2(cos(a),sin(a));vec2 q=p-o;q=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))/s;float l=abs(q.y)/.85;if(l<1.&&abs(q.x-.12*l)<.12*(1.-l)+.012)c=mix(vec3(.15,.38,.14),vec3(.45,.7,.25),float(i)/15.);if(abs(q.y)<.03&&q.x>0.&&q.x<.42)c=vec3(.35,.45,.2);vec2 st=mix(vec2(cos(1.1),sin(1.1))*.4,d*.4*s,C);o+=st;a-=radians(A);s*=B;}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Grass, flowers and bushes', 'Hierba, flores y arbustos') },
    pic('meadow-flowers', '#1'),
  ] },
  { id: 'same', from: '#2', items: [
    kick('Not the same anywhere', 'No es igual en ninguna parte'),
    P('#2', row, { h: 42, params: { A: [0, ['#3', 1, 2]], B: [0, ['#3', .5, 2]], C: [1.4], D: [0] } }),
    lines(['#2.1', 'All the same: a brush', 'Toda igual: un cepillo'], ['#3.1', 'Tall, short and empty', 'Alta, baja y vacía']),
  ] },
  { id: 'count', from: '#5', items: [
    kick('Multiply', 'Multiplica'),
    table('1.3fr 1.5fr', [['#6', ['10,000 blades', '10 000 briznas'], ['3 triangles', '3 triángulos']], ['#6.1', ['56 daisies', '56 margaritas'], ['about 80', 'unos 80']], ['#7.2', ['1 bush', '1 arbusto'], ['about 600', 'unos 600']]], { lit: true }),
    lines(['#7.1', 'One more, ten thousand times', 'Uno más, diez mil veces']),
  ] },
  { id: 'blade', from: '#8', items: [
    kick('A blade', 'Una brizna'),
    act('c28-blade', [['#9', 'grid'], ['#10', 'stand'], ['#11', 'tip'], ['#12', 'bend'], ['#13', 'look']]),
    table('1.3fr 1.5fr', [['#9', 'Grid', '1 × 3, 0.3'], ['#11', 'M', 'At Center'], ['#12', 'G, Y', '0.11']], { lit: true }),
  ] },
  { id: 'root', from: '#15', items: [
    kick('The origin is at the root', 'El origen está en la raíz'),
    P('#15', blade, { h: 42, params: { A: [0, ['#16', 1, 2]], B: [0, ['#15.1', 1, 1]] } }),
    lines(['#15.1', 'It turns and grows from there', 'Gira y crece desde ahí'], ['#16.1', 'The tip has weight', 'La punta pesa']),
  ] },
  { id: 'array', from: '#17', items: [
    kick('Array repeats', 'Array repite'),
    act('c28-tuft', [['#19', 'array'], ['#19.1', 'tuft'], ['#21', 'row'], ['#22', 'rand'], ['#23', 'rows'], ['#25', 'look']]),
    table('1.3fr 1.5fr', [['#20', 'Rotation Z', '137'], ['#20.1', 'Scale', '0.94'], ['#21', ['row', 'fila'], '8 × 0.13'], ['#22', 'Randomize', '0.06 · 180 · 0.35']], { lit: true }),
    lines(['#25.2', 'No leaf on top of another', 'Ninguna hoja encima de otra'], ['#27.1', 'The valley: Geometry Nodes', 'El valle: Geometry Nodes']),
  ] },
  { id: 'flower', from: '#28', items: [
    kick('A flower', 'Una flor'),
    act('c28-flower', [['#29', 'grid'], ['#29.2', 'move'], ['#30', 'shape'], ['#31', 'cup'], ['#32', 'array'], ['#33', 'center'], ['#33.1', 'stem']]),
    table('1.3fr 1.5fr', [['#30.1', 'S, Y', '0.3 · 0.5'], ['#31', 'G, Z', '0.012'], ['#32.1', 'Shape', 'Circle, 11']], { lit: true }),
  ] },
  { id: 'numbers', from: '#35', items: [
    kick('Four numbers', 'Cuatro números'),
    P('#35', flower, { h: 42, params: { A: [11, ['#36', 5, .05]], B: [.26, ['#36', .85, .05]], C: [0, ['#35', 1, 2]] } }),
    lines(['#35.1', 'Daisy: 11, narrow', 'Margarita: 11, estrechos'], ['#36.1', 'Poppy: 5, and they overlap', 'Amapola: 5, y se tapan']),
  ] },
  { id: 'fern', from: '#37', items: [
    kick('A fern', 'Un helecho'),
    act('c28-fern', [['#38', 'grid'], ['#38.1', 'points'], ['#39', 'array'], ['#39.1', 'count'], ['#40', 'curve'], ['#41', 'small'], ['#42', 'up']]),
    table('1.3fr 1.5fr', [['#39', 'Shape', 'Transform'], ['#40', 'Rotation Y', '7'], ['#41', 'Scale', '0.94'], ['#42', 'R, Y', '-65']], { lit: true }),
  ] },
  { id: 'line', from: '#44', items: [
    kick('Line and Transform', 'Line y Transform'),
    P('#44', fern, { h: 42, params: { A: [7], B: [.94], C: [0, ['#44.2', 1, 2.5]] } }),
    lines(['#44.1', 'Line: along a straight line', 'Line: por una recta'], ['#44.2', 'Transform: from the one before', 'Transform: desde la anterior'], ['#45', 'Far away: a card', 'De lejos: una tarjeta']),
  ] },
  { id: 'spread', from: '#47', items: [
    kick('Spreading them', 'Repartir'),
    pic('meadow-flowers', '#47'),
    lines(['#48', 'Fewer than you think', 'Menos de las que crees'], ['#48.2', 'If they are everywhere, none stands out', 'Si están en todas partes, ninguna destaca']),
  ] },
  { id: 'needs', from: '#49', items: [
    kick('What each effect needs', 'Qué necesita cada efecto'),
    table('1.2fr 1.6fr', [['#50', ['wind', 'viento'], ['red: root 0, tip 1', 'rojo: raíz 0, punta 1']], ['#50~0.4', ['grow', 'crecer'], ['height and blue', 'altura y azul']], ['#50~0.6', ['open', 'abrirse'], ['the normal', 'la normal']], ['#50~0.8', ['aside', 'apartarse'], ['the foot', 'el pie']]], { lit: true }),
    lines(['#51', 'The U says what it is', 'La U dice qué es'], ['#52.1', 'The normals of the grass look up', 'Las normales de la hierba miran arriba']),
  ] },
  { id: 'grow', from: '#54', items: [
    kick('Growing is lowering', 'Crecer es bajar'),
    P('#54', row, { h: 42, params: { A: [1], B: [.4], C: [1.4, ['#54.2', 0, 1.2], ['#54.3', 1.4, 5]], D: [0] } }),
    lines(['#54.2', 'Subtract the height: it is hidden', 'Resta la altura: se esconde'], ['#54.3', 'Take it away: it goes up', 'Quita la resta: sube']),
  ] },
  { id: 'wave', from: '#55', items: [
    kick('Waves', 'Olas'),
    P('#55', row, { h: 42, params: { A: [1], B: [.4, ['#55.1', 1.2, 1.5]], C: [1.4], D: [0, ['#56.3', 1, 5]] } }),
    lines(['#55', 'wave · wave', 'ola · ola'], ['#55.3', 'Strips of wind and calm', 'Franjas de viento y calma'], ['#56', 'The ground is green too', 'El suelo también es verde']),
  ] },
  { id: 'see', from: '#58', items: [
    kick('Look at it', 'Míralo'),
    hub('meadow', [['#59', 'drop'], ['#60', 'grow'], ['#61', 'open'], ['#62', 'step'], ['#63', 'wind'], ['#64', 'tint']]),
    lines(['#60.1', 'From the center outwards', 'Del centro hacia fuera'], ['#62.1', 'Someone invisible', 'Alguien invisible']),
  ] },
  { id: 'try', from: '#68', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('meadow-grow', '#68'),
    lines(['#69', 'A sunflower', 'Un girasol'], ['#70', 'A dry meadow', 'Un prado seco'], ['#71', 'It grows from the path', 'Crece desde el camino'], ['#77', 'A wheat field', 'Un campo de trigo']),
  ] },
];
