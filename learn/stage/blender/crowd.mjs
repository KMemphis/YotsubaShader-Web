// Stage of "Many different characters from a single base": what tells people apart, a face that keeps other faces, hair that follows the head, and a number that answers many questions.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}vec3 pal(float n){float i=floor(clamp(n,0.,1.)*5.99);return i<.5?vec3(.16,.48,.54):i<1.5?vec3(.75,.22,.28):i<2.5?vec3(.85,.6,.25):i<3.5?vec3(.28,.52,.26):i<4.5?vec3(.25,.33,.72):vec3(.55,.28,.52);}vec3 sk(float m){return pow(vec3(.86*pow(.86,m*2.4),.64*pow(.64,m*1.25),.52*pow(.52,m*1.1)),vec3(.6));}';
// A row of people. A: their height and width change. B: their hair. C: their colors.
const people = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);p.y+=1.9;vec3 c=mix(bg(U),vec3(.16,.16,.22),step(p.y,0.));float i=floor((p.x+4.)/1.6);if(i>-.5&&i<4.5){float x=p.x+4.-(i+.5)*1.6;float a=hs(vec2(i,1.)),b=hs(vec2(i,2.3)),q=hs(vec2(i,7.1));float h=mix(2.9,2.1+1.4*a,A),w=mix(.42,.32+.26*b,A);float m=mix(.6,.1+2.4*hs(vec2(i,3.7)),C);vec3 t=mix(vec3(.16,.48,.54),pal(hs(vec2(i,4.2))),C),u=mix(vec3(.3,.28,.3),pal(hs(vec2(i,9.4)))*.6,C);float hy=h-.34;float leg=sg(vec2(abs(x),p.y),vec2(w*.45,.1),vec2(w*.4,h*.45),.13);float body=sg(vec2(x,p.y),vec2(0.,h*.48),vec2(0.,h*.72),w);float sk_=step(.55,q)*B;if(sk_>.5)body=min(body,max(abs(x)-w*1.1-(h*.5-p.y)*.35,max(p.y-h*.5,h*.2-p.y)));float arm=sg(vec2(abs(x),p.y),vec2(w*.95,h*.72),vec2(w*1.35,h*.42),.09);c=mix(c,u,step(leg,0.));c=mix(c,t*.85,step(arm,0.));c=mix(c,t,step(body,0.));vec2 f=vec2(x,p.y-hy);vec3 hc=mix(vec3(.16,.1,.07),hs(vec2(i,5.5))<.35?vec3(.75,.55,.3):hs(vec2(i,5.5))>.8?vec3(.7,.7,.7):vec3(.16,.1,.07),C);float ln=B*step(.5,hs(vec2(i,6.6)));c=mix(c,hc,step(length(f-vec2(0.,.05)),.34)+ln*step(abs(f.x),.34)*step(-.45,f.y)*step(f.y,.05)>0.?1.:0.);c=mix(c,sk(m),step(length(f*vec2(1.1,.95)+vec2(0.,.06)),.28));}return raw(c);' };
// A face. A: childish. B: strong jaw. C: big nose. D: its vertices are seen.
const face = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float y=p.y;float w=mix(1.45,1.55,A);float jaw=mix(mix(.86,.98,A),1.28,B);float t=smoothstep(.3,-2.1,y);float R=w*mix(1.,jaw*.62,t*t);float top=2.0,bot=mix(-2.0,-1.75,A)-.12*B;float ym=(y-(top+bot)*.5)/((top-bot)*.5);float d=abs(p.x)-R*sqrt(max(1.-pow(abs(ym),2.6),0.));float in_=step(d,0.)*step(abs(ym),1.);vec3 s=vec3(.82,.56,.42);c=mix(c,s*(.8+.2*(1.-abs(p.x)/1.6)),in_);float ey=mix(.25,-.05,A),er=mix(.22,.33,A);vec2 e=vec2(abs(p.x)-.62,y-ey);c=mix(c,vec3(.95),step(length(e*vec2(.75,1.1)),er)*in_);c=mix(c,vec3(.2,.1,.06),step(length(e),er*.55)*in_);c=mix(c,vec3(.25,.14,.09),step(abs(y-ey-.48-.06*B+e.x*.1),.05+.05*B)*step(abs(e.x),.34)*in_);float n=mix(mix(.30,.20,A),.58,C);float nl=mix(.75,.5,A)+.25*C;float nd=max(abs(p.x)-n*smoothstep(0.,nl,ey-y)*.8-.05,max(y-ey+.05,ey-nl-y));c=mix(c,s*.72,step(nd,0.)*in_);float my=mix(-1.15,-1.05,A)-.1*C;c=mix(c,vec3(.62,.28,.26),step(abs(y-my+.04*p.x*p.x),.06)*step(abs(p.x),mix(.48,.36,A)+.1*B)*in_);if(D>.01){vec2 g=vec2(p.x/max(R,.1)*4.,(y-bot)/(top-bot)*7.);float v=length((fract(g+.5)-.5)*vec2(R/4.,(top-bot)/7.));c=mix(c,vec3(.25,.9,1.),step(v,.055)*in_*D);}return raw(c);' };
// Combinations. A: how many cells are on (0..1 of 972). Each one is a person.
const grid = { lib: B2, frag: 'float n=A<1.5?9.:A<2.5?18.:A<3.5?36.:72.;vec2 q=U*vec2(n*1.0,n*1.0);vec2 i=floor(q);vec2 f=fract(q)-.5;float a=hs(i+.3),b=hs(i+7.7);vec3 c=vec3(.06,.055,.11);f.x*=1.6;float h=length(f-vec2(0.,.12));vec3 col=A>3.5?pal(a):A>2.5?mix(vec3(.16,.48,.54),vec3(.5,.5,.6),floor(a*3.)/2.):vec3(.16,.48,.54);c=mix(c,col,step(length((f+vec2(0.,.45))*vec2(1.,1.1)),.36)*step(-.48,f.y));vec3 hc=A>1.5?(b<.25?vec3(.15,.1,.08):b<.5?vec3(.8,.6,.3):b<.75?vec3(.5,.2,.1):vec3(.7)):vec3(.15,.1,.08);c=mix(c,hc,step(length(f-vec2(0.,.17)),.25+.03*a));c=mix(c,sk(.3+.2*b),step(length((f-vec2(0.,.08))*vec2(1.+.3*a,1.)),.2));return raw(c);' };
// Hair on a head. A: the head changes. B: the hair follows.
const hair = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);p.y+=.3;vec3 c=bg(U);float a=atan(p.x,p.y),r=length(p);float h0=1.45,h1=1.45+A*(.35*cos(a)+.28*cos(a*2.)+.1);float hh=h0+(h1-h0)*B;float lock=abs(fract(a*5.)-.5);float top=hh+.34+.10*lock;c=mix(c,vec3(.8,.55,.42),step(r,h1));c=mix(c,vec3(.42,.22,.12)*(.7+.7*lock),step(abs(a),1.45)*step(r,top)*step(hh+.02,r));float k=abs(fract(a*2.5)-.5);if(abs(a)<1.4&&k<.035&&r<hh+.25&&r>min(h1,hh))c=vec3(.25,.9,1.);return raw(c);' };
// A table of answers: one column per person, one row per question. A: the seed. B: 0 the same number for all.
const dice = { lib: B2, frag: 'vec2 q=vec2(U.x*8.,U.y*5.);vec2 i=floor(q),f=abs(fract(q)-.5);float per=i.x*B;float v=hs(vec2(per*3.17+1.,i.y*1.73+2.+floor(A+.5)*.61));vec3 c=vec3(.06,.055,.11);vec3 k=i.y>3.5?sk(v*2.6):i.y>2.5?(v<.5?vec3(.12,.08,.06):v<.75?vec3(.45,.24,.12):vec3(.8,.6,.32)):pal(v);c=mix(c,k,step(max(f.x,f.y*1.1),.42));return raw(c);' };
// Free colors or six that go together. A: 0 free, 1 six.
const pal6 = { lib: B2, frag: 'vec2 q=vec2(U.x*10.,U.y*6.);vec2 i=floor(q),f=abs(fract(q)-.5);float a=hs(i+2.1);vec3 w=clamp(abs(fract(a+vec3(0.,.33,.67))*6.-3.)-1.,0.,1.);vec3 k=mix(w,pal(a),A);return raw(mix(vec3(.06,.055,.11),k,step(max(f.x,f.y),.44)));' };
// One number: person x 20 + piece. A: the person. B: the piece.
const number = { lib: B2, frag: 'vec2 q=vec2(U.x*20.,U.y*8.);vec2 i=floor(q);i.y=7.-i.y;vec2 f=abs(fract(q)-.5);vec3 c=pal((i.y+.5)/8.)*(.25+.02*i.x);float on=step(abs(i.y-floor(A+.5)),.1);c*=.35+.65*on;c=mix(vec3(.05,.045,.09),c,step(max(f.x*.9,f.y),.43));c=mix(c,vec3(1.,.9,.5),on*step(abs(i.x-floor(B+.5)),.1)*step(max(f.x*.9,f.y),.43));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Many characters from a single base', 'Muchos personajes desde una sola base') },
    pic('crowd-all', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('Parts that combine', 'Partes que se combinan'),
    P('#2', people, { h: 46, params: { A: [0, ['#3.1', 1, 1.4]], B: [0, ['#3.1', 1, .2]], C: [0, ['#3.1~0.6', 1, .8]] } }),
    lines(['#2.3', 'Fifty, one by one: too long', 'Cincuenta, una a una: demasiado'], ['#2.4', 'The same one fifty times: it shows', 'La misma cincuenta veces: se nota'], ['#3.1', 'Parts that combine', 'Partes que se combinan']),
  ] },
  { id: 'differ', from: '#5', items: [
    kick('What tells them apart?', '¿Qué los distingue?'),
    P('#5', people, { h: 42, params: { A: [0, ['#6.1', 1, 1.2]], B: [0, ['#6.2', 1, .2]], C: [0, ['#7', 1, .8]] } }),
    table('1fr 1.6fr', [['#6.1', ['Far away', 'Lejos'], ['height, outline, color', 'altura, silueta, color']], ['#6.2', ['A few meters', 'Unos metros'], ['hair, beard, age', 'pelo, barba, edad']], ['#7', ['Very close', 'Muy cerca'], ['nose, jaw, eyes', 'nariz, mandíbula, ojos']]], { lit: true }),
  ] },
  { id: 'count', from: '#8', items: [
    kick('How many do you get?', '¿Cuántas salen?'),
    P('#8', grid, { h: 46, params: { A: [1, ['#8.2', 2, .05], ['#8.3', 3, .05], ['#8.4', 4, .05]] } }),
    lines(['#8.1', '81 faces', '81 caras'], ['#8.2', 'x 4 hairstyles = 324', 'x 4 peinados = 324'], ['#8.3', 'x 3 sets of clothes = 972', 'x 3 conjuntos = 972'], ['#8.4', 'x 6 colors = 5832', 'x 6 colores = 5832']),
  ] },
  { id: 'same', from: '#9', items: [
    kick('The same vertices', 'Los mismos vértices'),
    P('#9', face, { h: 46, params: { A: [0, ['#11.3', 1, 1.2]], B: [0], C: [0, ['#10.2', 1, 1], ['#11.3', 0, 1]], D: [0, ['#11', 1, .5]] } }),
    lines(['#10.1', 'A key keeps other positions', 'Una clave guarda otras posiciones'], ['#11.1', 'Same vertices, same order', 'Mismos vértices, mismo orden'], ['#11.3', 'All of them from one mesh', 'Todas de una sola malla']),
  ] },
  { id: 'join', from: '#12', items: [
    kick('Four faces go into one', 'Cuatro caras entran en una'),
    act('c43-join', [['#13', 'pick'], ['#14', 'join'], ['#16', 'hide']]),
    table('1.2fr 1.5fr', [['#13', 'Shift + click', ['Base goes last', 'Base va la última']], ['#15', 'Shape Keys', 'New from Objects'], ['#18.1', 'Sculpt Mode', 'Grab']], { lit: true }),
  ] },
  { id: 'mix', from: '#19', items: [
    kick('Mix', 'Mezclar'),
    act('c43-mix', [['#21', 'child'], ['#22', 'strong'], ['#23', 'nose'], ['#23~0.9', 'turn']]),
    table('1fr 1fr', [['#21.1', 'Child', '0.35'], ['#22', 'Strong', '0.60'], ['#23', 'Nose', '0.45']], { lit: true }),
  ] },
  { id: 'sum', from: '#25', items: [
    kick('Differences that add up', 'Diferencias que se suman'),
    P('#25', face, { h: 46, params: { A: [0, ['#25.1', .35, .8]], B: [0, ['#25.2', .6, .8], ['#26.1', 1.5, 1], ['#26.3', .6, .8]], C: [0, ['#25.3', .45, .8], ['#26.1', 2, 1], ['#26.3', .45, .8]], D: [1, ['#26', 0, .6]] } }),
    lines(['#25.1', 'How far the key is from the base', 'Cuánto se aparta la clave'], ['#25.2', 'Times the value', 'Por el valor'], ['#26.1', 'Too much: the face breaks', 'Demasiado: la cara se rompe'], ['#26.3', 'No more than 1.5 in total', 'No más de 1.5 entre todos'], ['#27.1', 'Each key, a single thing', 'Cada clave, una sola cosa']),
  ] },
  { id: 'follow', from: '#28', items: [
    kick('The hair follows the head', 'El pelo sigue a la cabeza'),
    P('#28', hair, { h: 46, params: { A: [0, ['#29', 1, 1.2]], B: [0, ['#29.2', 1, 1.2]] } }),
    lines(['#29', 'It no longer fits', 'Ya no encaja'], ['#29.2', 'Surface Deform ties it', 'Surface Deform lo ata'], ['#29.3', 'Each point to its closest part', 'Cada punto a su trozo más cercano']),
  ] },
  { id: 'bind', from: '#30', items: [
    kick('Surface Deform', 'Surface Deform'),
    act('c43-fit', [['#32', 'target'], ['#34', 'move']]),
    table('1fr 1.5fr', [['#32', 'Target', 'Base'], ['#33', 'Bind', ['ties it', 'lo ata']], ['#36.1', ['When', 'Cuándo'], ['all the values at 0', 'todos los valores a 0']]], { lit: true }),
  ] },
  { id: 'copy', from: '#38', items: [
    kick('One copy, one person', 'Una copia, una persona'),
    act('c43-copy', [['#39', 'copy1'], ['#40', 'face1'], ['#41', 'copy2'], ['#41~0.9', 'face2']]),
    table('1fr 1.6fr', [['#43', 'Shift + D', ['its own mesh', 'su propia malla']], ['#43.1', 'Alt + D', ['a shared mesh', 'una malla compartida']]], { lit: true }),
  ] },
  { id: 'number', from: '#45', items: [
    kick('One number for each vertex', 'Un número en cada vértice'),
    P('#45', number, { h: 42, params: { A: [0, ['#47', 2, .6], ['#47.2', 1, .6]], B: [6, ['#47', 2, .6], ['#47.2', 10, .6]] } }),
    lines(['#46.2', 'Second UV: one number', 'Segundo UV: un número'], ['#47', 'person x 20 + piece', 'persona x 20 + pieza'], ['#47.2', '30.5: person 1, cape', '30.5: persona 1, capa']),
  ] },
  { id: 'dice', from: '#49', items: [
    kick('A die that remembers', 'Un dado que recuerda'),
    P('#49', dice, { h: 46, params: { A: [0], B: [0, ['#52', 1, .05]] } }),
    lines(['#50.1', 'Each row, a question', 'Cada fila, una pregunta'], ['#52.1', 'Dice(person, question)', 'Dado(persona, pregunta)'], ['#52.3', 'It is always the same result', 'Siempre sale lo mismo']),
  ] },
  { id: 'limits', from: '#53', items: [
    kick('Limits', 'Límites'),
    P('#53', pal6, { h: 46, params: { A: [0, ['#53.3', 1, 1]] } }),
    lines(['#53.2', 'Any color: a bag of candy', 'Cualquier color: una bolsa de caramelos'], ['#53.3', 'Six that go together', 'Seis que combinan'], ['#55.1', 'They ask the same question', 'Hacen la misma pregunta'], ['#56.1', 'One shader, one texture', 'Un shader, una textura']),
  ] },
  { id: 'see', from: '#58', items: [
    kick('Look at it', 'Míralo'),
    hub('crowd', [['#59', 'drop:crowd.glb'], ['#60', 'same'], ['#61', 'seed'], ['#62', 'vivid'], ['#63', 'gray'], ['#64', 'pattern']]),
    lines(['#60.2', 'What still tells them apart?', '¿Qué los distingue todavía?'], ['#61.1', 'Each value, another group', 'Cada valor, otro grupo'], ['#64.1', 'With no pattern, more alike', 'Sin dibujo, más parecidos']),
  ] },
  { id: 'try', from: '#68', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#68', people, { h: 42, params: { A: [1], B: [1], C: [0, ['#70', 1, .8]] } }),
    lines(['#69', 'A key for the ears', 'Una clave para las orejas'], ['#70.1', 'A city of fishermen', 'Una ciudad de pescadores'], ['#72', 'Two sisters', 'Dos hermanas'], ['#73', 'Someone in one sentence', 'Alguien en una frase'], ['#80', 'A hundred different trees', 'Cien árboles distintos']),
  ] },
];
