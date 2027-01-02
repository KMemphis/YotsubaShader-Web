// Stage of "Fur, manes and feathers": layers seen from the side and from above, the way back to the root, strips, one feather, and feathers in rows.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}';
// The skin from the side. A: number of layers. B: the hairs are whole (1) or cut by the layers (0). C: the hair leans. D: light each layer.
const side = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.5);vec3 c=bg(U);float y=p.y/2.7;float n=max(A,1.);float best=step(0.,y)*step(y,1.);float lean=C*.9;float h=0.;for(int i=-1;i<2;i++){float q=p.x-lean*y*y;float id=floor(q/.62)+float(i);float x0=(id+.5)*.62;float len=.62+.38*hs(vec2(id,3.));float w=.17*(1.-y/len);h=max(h,step(abs(q-x0),w)*step(y,len));}vec3 hair=mix(vec3(.34,.17,.07),vec3(.95,.66,.34),clamp(y,0.,1.));c=mix(c,hair,h*best*B);float k=floor(y*(n-1.)+.5)/max(n-1.,1.);float on=step(abs(y-k)*2.7,.045)*step(-.02,y)*step(y,1.02);vec3 lay=mix(vec3(.2,.4,1.),vec3(1.,.8,.2),clamp(k,0.,1.));c=mix(c,mix(c,lay,.3),on*(1.-B)*step(1.5,A));c=mix(c,hair*1.1,on*h*(1.-B));if(p.y<0.)c=vec3(.42,.25,.16)*(1.-.12*step(p.y,-.25));return raw(c);' };
// The same skin from above. A: the layer, from 0 (skin) to 1 (tips).
const top = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)*1.5;vec2 i=floor(p),f=fract(p);float r=hs(i);vec2 o=vec2(.3+.4*r,.3+.4*fract(r*7.7));float m=.45+.55*fract(r*31.7);float w=.42*(1.-.75*A/m);float h=step(length(f-o),w)*step(A,m);vec3 c=mix(vec3(.07,.06,.1),vec3(.32,.17,.09),1.-A);c=mix(c,mix(vec3(.5,.27,.12),vec3(1.,.74,.4),A),h);return raw(c);' };
// Going back to the root. A: the layers are placed where they are (0) or return to their root (1).
const back = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.5);vec3 c=bg(U);for(int k=0;k<8;k++){float t=float(k)/7.;float y=t*2.6;if(abs(p.y-y)<.07){float s=mix(0.,t*t*1.1,A);float q=p.x-s;float id=floor(q/.8);float ph=mix(hs(vec2(id,float(k)))*.5-.25,0.,A);float w=.2*(1.-.7*t);c=mix(c,mix(vec3(.4,.2,.09),vec3(1.,.72,.38),t),step(abs(fract(q/.8)*.8-.4-ph),w));}}if(A>.5){for(int j=-3;j<4;j++){float x0=float(j)*.8+.4;float y=clamp(p.y/2.6,0.,1.);float d=abs(p.x-x0-y*y*1.1);c=mix(c,vec3(.3,.9,1.),step(d,.018)*step(0.,p.y)*step(p.y,2.6)*(A-.5)*2.);}}if(p.y<-.07)c=vec3(.42,.25,.16);return raw(c);' };
// One feather. A: the barbs. B: the bars. C: how wide it is, from a strip to its real shape.
const feather = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float v=(p.x+3.1)/6.2;float w=mix(1.1,1.35*pow(clamp(v*3.3+.08,0.,1.),.6)*sqrt(max(0.,1.-pow(max(0.,(v-.4)/.62),3.))),C);vec3 c=bg(U);if(v>0.&&v<1.&&abs(p.y)<w){float s=abs(p.y)/1.35;float li=sin((v*44.-s*9.)*1.6)*.5+.5;float ba=smoothstep(.62,.48,abs(fract(v*2.6-s*.35)-.5)*2.);c=vec3(.56,.4,.25)*(1.-.18*step(p.y,0.));c=mix(c,c*(.72+.5*li),A);c=mix(c,c*.3,ba*B);}c=mix(c,vec3(.93,.86,.74),step(sg(p,vec2(-3.7,0.),vec2(2.4,0.),.045),0.));c=mix(c,vec3(.3,.9,1.),step(length(p-vec2(-3.1,0.)),.13)*(1.-A));return raw(c);' };
// Feathers in rows. A: how close the roots are. B: how much they lift (they look shorter and leave a shadow).
const rows = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=vec3(.12,.08,.06);float g=mix(1.5,.62,A);for(int r=9;r>=0;r--){float y0=3.4-float(9-r)*g;for(int k=-1;k<2;k++){float od=mod(float(r),2.)*.5;float id=floor(p.x/1.15+od)+float(k);float x0=(id+.5-od)*1.15+(hs(vec2(id,float(r)))-.5)*.16;vec2 q=vec2(p.x-x0,(y0-p.y)/1.7);float w=.56*pow(clamp(q.y*3.+.1,0.,1.),.6)*sqrt(max(0.,1.-pow(max(0.,(q.y-.4)/.62),3.)));if(q.y>0.&&q.y<1.){float sh=abs(q.x)-w;c*=1.-.35*smoothstep(.12+.2*B,0.,sh)*step(0.,sh);if(sh<0.){float t=hs(vec2(id,float(r)+7.));c=mix(vec3(.5,.35,.21),vec3(.72,.58,.42),t)*(.5+.5*q.y)*(1.+.5*B*q.y);c=mix(c,vec3(.93,.85,.72),step(abs(q.x),.022));}}}}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Fur, manes and feathers', 'Pelaje, melena y plumas') },
    pic('fur-two', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('The edge is not a line', 'El borde no es una línea'),
    P('#2', side, { h: 46, params: { A: [1], B: [0, ['#2.3', 1, 1]], C: [.5] } }),
    lines(['#2.1', 'The edge is too clean', 'El borde es demasiado limpio'], ['#2.3', 'The tips stick out', 'Las puntas se salen'], ['#3.1', 'Millions of hairs', 'Millones de pelos']),
  ] },
  { id: 'measure', from: '#5', items: [
    kick('First, measure', 'Primero, mide'),
    table('1fr 1.1fr 1.5fr', [['#6', ['fur', 'pelaje'], '1-5 cm', ['layers of skin', 'capas de piel']], ['#6.1', ['mane', 'melena'], '> 10 cm', ['strips on a curve', 'tiras en una curva']], ['#6.2', ['feathers', 'plumas'], '2-15 cm', ['one, repeated', 'una, repetida']]], { lit: true }),
    lines(['#7.2', 'Layers: far fewer triangles', 'Capas: muchos menos triángulos'], ['#8.2', 'Only if they are very close', 'Solo si están muy juntas']),
  ] },
  { id: 'layers', from: '#9', items: [
    kick('The skin, many times', 'La piel, muchas veces'),
    P('#9', side, { h: 46, params: { A: [14], B: [1, ['#11', 0, 1.2]], C: [0] } }),
    lines(['#10.1', 'One dot for each hair', 'Un punto por cada pelo'], ['#11.1', 'Each layer, a little further out', 'Cada capa, un poco más afuera'], ['#11.2', 'The rest is erased', 'El resto se borra']),
  ] },
  { id: 'nodes', from: '#12', items: [
    kick('Eight copies', 'Ocho copias'),
    act('c46-layers', [['#13', 'new'], ['#15', 'move'], ['#17', 'wires'], ['#19', 'look']]),
    table('1.5fr 1.2fr', [['#14', 'Duplicate Elements', '8'], ['#17', 'Normal × Index', ['which way', 'hacia dónde']], ['#18', 'Scale', '0.02']], { lit: true }),
  ] },
  { id: 'count', from: '#21', items: [
    kick('How many layers?', '¿Cuántas capas?'),
    P('#21', side, { h: 46, params: { A: [8, ['#22.1', 4, .8], ['#22.2', 24, 1.4], ['#22.3', 14, 1], ['#22.4', 6, .8]], B: [0], C: [.3] } }),
    lines(['#22.1', 'Few: you see gaps', 'Pocas: se ven huecos'], ['#22.2', 'Many: the game slows down', 'Muchas: el juego va lento'], ['#22.3', 'The lion: 14', 'El león: 14']),
  ] },
  { id: 'number', from: '#23', items: [
    kick('Each layer, its number', 'Cada capa, su número'),
    act('c46-data', [['#25', 'store'], ['#26', 'kind'], ['#28', 'wires']]),
    table('.6fr 1.6fr', [['#29', 'Y', ['the layer', 'la capa']], ['#33', '1 → 0', ['the file flips V', 'el archivo gira la V']], ['#34', 'X', ['the length, painted', 'el largo, pintado']]], { lit: true }),
  ] },
  { id: 'back0', from: '#35', items: [
    kick('Back to the skin', 'De vuelta a la piel'),
    pic('fur-length', '#35'),
    lines(['#35.1', 'The shader separates them', 'Las separa el shader'], ['#35.2', 'Longer hair, same file', 'Pelo más largo, mismo archivo']),
  ] },
  { id: 'mane', from: '#36', items: [
    kick('Plant and comb', 'Plantar y peinar'),
    act('c46-comb', [['#38', 'mode'], ['#39', 'density'], ['#43', 'comb'], ['#45', 'strips']]),
    table('1fr 1.3fr', [['#40', 'Density', '0.018'], ['#41', 'Length', '0.16'], ['#43', 'Comb', 'Projected'], ['#45', 'Strips', ['from chapter 40', 'del capítulo 40']]], { lit: true }),
  ] },
  { id: 'feather', from: '#50', items: [
    kick('One feather', 'Una pluma'),
    P('#50', feather, { h: 46, params: { A: [0, ['#51', 1, 1.2], ['#51.2', 0, 1]], B: [0], C: [1] } }),
    lines(['#51', 'In the center, the shaft', 'En el centro, el raquis'], ['#51.1', 'The shader draws the threads', 'El shader dibuja los hilos'], ['#51.2', 'You make the outline', 'Tú haces la silueta']),
  ] },
  { id: 'make', from: '#52', items: [
    kick('From grid to feather', 'De cuadrícula a pluma'),
    act('c46-feather', [['#52', 'grid'], ['#53', 'root'], ['#55', 'shape'], ['#56', 'curve']]),
    table('1fr 1.5fr', [['#53.2', ['root', 'raíz'], ['at the origin', 'en el origen']], ['#55.1', ['tip', 'punta'], '0.12'], ['#56', ['center', 'centro'], ['a little higher', 'un poco más alto']]], { lit: true }),
  ] },
  { id: 'rows', from: '#61', items: [
    kick('Three questions per feather', 'Tres preguntas por pluma'),
    P('#61', rows, { h: 46, params: { A: [0, ['#62.2', 1, 1.8]], B: [0] } }),
    lines(['#62.2', 'Where, which way, how much', 'Dónde, hacia dónde y cuánto']),
  ] },
  { id: 'cover', from: '#63', items: [
    kick('Cover the owl', 'Cubrir el búho'),
    act('c46-cover', [['#63', 'mod'], ['#64', 'pick'], ['#65', 'near'], ['#67', 'lift'], ['#69', 'look']]),
    table('1fr 1.4fr', [['#65', '0.03', ['gaps', 'huecos']], ['#66', '0.016', ['they cover each other', 'se tapan entre sí']], ['#67', 'Lift 0.6', ['it puffs up', 'se eriza']]], { lit: true }),
  ] },
  { id: 'same', from: '#70', items: [
    kick('At random, but not too close', 'Al azar, pero no muy cerca'),
    P('#70', rows, { h: 46, params: { A: [1], B: [0, ['#71.2', .8, 1.4]] } }),
    lines(['#70.1', 'No piles and no bald spots', 'Ni montones ni calvas'], ['#71.2', 'Face: short. Wing: long', 'Cara: cortas. Ala: largas']),
  ] },
  { id: 'erase', from: '#72', items: [
    kick('Erase almost everything', 'Borrar casi todo'),
    P('#72', back, { h: 46, params: { A: [0, ['#74.3', 1, 2]] } }),
    lines(['#74.1', 'Each layer on its own', 'Cada capa por su cuenta'], ['#74.3', 'All of them ask about the same hair', 'Todas preguntan por el mismo pelo']),
  ] },
  { id: 'tip', from: '#75', items: [
    kick('It ends in a tip', 'Acaba en punta'),
    P('#75', top, { h: 46, params: { A: [0, ['#75.1', .85, 3.4], ['#76', 0, 1.6]] } }),
    lines(['#75.1', 'Smaller on each layer', 'Más pequeño en cada capa'], ['#75.2', 'Each one has its length', 'Cada uno tiene su largo'], ['#76.1', 'Below, less light', 'Abajo, menos luz']),
  ] },
  { id: 'discard', from: '#77', items: [
    kick('Erased, not transparent', 'Borrado, no transparente'),
    pic('fur-layers', '#77'),
    lines(['#78.2', '14 layers cannot be sorted', '14 capas no se pueden ordenar'], ['#79.1', 'The root is held, the tip is free', 'Raíz sujeta, punta libre']),
  ] },
  { id: 'see', from: '#81', items: [
    kick('Look at it', 'Míralo'),
    hub('fur', [['#82', 'drop:fur.glb'], ['#83', 'layers'], ['#84', 'length'], ['#85', 'density'], ['#86', 'bristle'], ['#87', 'wind'], ['#88', 'owl']]),
    lines(['#84.2', 'Look at the edge', 'Mira el borde'], ['#86.2', 'The owl too?', '¿El búho también?'], ['#88.1', 'A white owl', 'Un búho blanco']),
  ] },
  { id: 'try', from: '#91', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#91', side, { h: 42, params: { A: [8], B: [0, ['#93', 1, .8], ['#102', 0, .8]], C: [.2, ['#93.1', 1, 1], ['#96.1', 1.6, 1.2], ['#102', .2, .8]] } }),
    lines(['#93', 'An old lion', 'Un león viejo'], ['#95', 'A scar without hair', 'Una cicatriz sin pelo'], ['#96', 'Wet hair', 'Pelo mojado'], ['#97', 'A peacock', 'Un pavo'], ['#103.1', 'What is erased on each copy?', '¿Qué se borra en cada copia?']),
  ] },
];
