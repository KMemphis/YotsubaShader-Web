// Stage of "Terrain": a profile made on purpose against one of noise, a point that takes its neighbors with it, and rules that paint by slope and height.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const N1 = 'float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.99)*437.5),fract(sin((i+1.)*12.99)*437.5),f);}float fb(float x){return n1(x)*.5+n1(x*2.1+3.)*.27+n1(x*4.3+7.)*.14+n1(x*8.7+1.)*.07;}';
// The cut of a valley. A: 0 only noise, 1 the shape you decide. B: the noise on top of it. C: the player walks (0..1). D: the view line.
const cut = { lib: N1, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float x=p.x;float a=-1.6+2.1*fb(x*1.1+5.);float g=smoothstep(2.1,3.7,x)*2.9+smoothstep(-2.6,-3.9,x)*2.1+.75*exp(-pow((x+.3)*1.2,2.))-.55*exp(-pow((x-1.4)*2.2,2.))+.28*smoothstep(1.6,2.4,x);g+=-1.55+B*(fb(x*2.3)-.5)*(.25+1.1*smoothstep(2.,3.5,abs(x)));float h=mix(a,g,A);vec3 c=mix(vec3(.09,.1,.2),vec3(.04,.04,.08),U.y);c=mix(c,vec3(.13,.24,.1),step(p.y,h));c=mix(c,vec3(.45,.75,.25),smoothstep(.06,.02,abs(p.y-h)));c=mix(c,vec3(.2,.5,.85),step(p.y,-1.72)*step(h,p.y)*A);float X=mix(-3.,-.3,C);float ax=-1.6+2.1*fb(X*1.1+5.);float gx=smoothstep(2.1,3.7,X)*2.9+smoothstep(-2.6,-3.9,X)*2.1+.75*exp(-pow((X+.3)*1.2,2.))-.55*exp(-pow((X-1.4)*2.2,2.))-1.55+B*(fb(X*2.3)-.5)*.25;float hx=mix(ax,gx,A);vec2 m=vec2(X,hx+.28);c=mix(c,vec3(1.,.4,.35),step(length((p-m)*vec2(1.8,1.)),.24));vec2 e=vec2(X,hx+.45),f=vec2(3.15,.1);vec2 v=p-e,w=f-e;float t=clamp(dot(v,w)/dot(w,w),0.,1.);c=mix(c,vec3(1.,.85,.5),smoothstep(.04,.015,length(v-w*t))*step(.5,fract(t*16.))*D);return raw(c);' };
// One point goes up. A: how high. B: how far the neighbors follow.
const soft = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.5);vec3 c=vec3(.05,.045,.09);float R=max(B,.05);float x=p.x;float t=clamp(1.-abs(x)/R,0.,1.);float h=A*t*t*(3.-2.*t);c=mix(c,vec3(.12,.17,.14),step(p.y,h));c=mix(c,vec3(.5,.85,.5),smoothstep(.05,.02,abs(p.y-h)));float i=floor(x/.4+.5)*.4;float ti=clamp(1.-abs(i)/R,0.,1.);float hi=A*ti*ti*(3.-2.*ti);float s=step(abs(i),.01);c=mix(c,mix(vec3(.8,.85,1.),vec3(1.,.6,.2),s),step(length(p-vec2(i,hi)),.075+.05*s));float ci=abs(length(p*vec2(1.,1.)-vec2(0.,A*.5))-R);c=mix(c,vec3(.7,.7,.85),smoothstep(.03,.012,ci)*.6);return raw(c);';
// Rules. A: 0 nothing, 1 slope, 2 slope and height. B: noise before comparing. C: the snow line.
const rules = { lib: N1, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float x=p.x;float e=.02;vec2 H=vec2(0.);for(int k=0;k<2;k++){float X=x+e*float(k);H[k]=-1.7+2.9*exp(-pow((X-.9)*.75,2.))+1.5*exp(-pow((X+2.5)*1.3,2.))+.5*fb(X*1.4);}float h=H.x,s=abs(H.y-H.x)/e;float d=h-p.y;float n=fract(sin(dot(floor(p*16.),vec2(12.99,78.2)))*4375.5);float w=(fb(x*6.+p.y*5.)-.5)*B;vec3 c=mix(vec3(.3,.42,.62),vec3(.12,.2,.4),U.y);vec3 b=vec3(.2,.17,.15)*(.8+.3*n);vec3 m=vec3(.45,.43,.4);if(A>.5){m=mix(vec3(.3,.55,.15),vec3(.5,.45,.4),smoothstep(.95,1.05,s+w*2.2));}if(A>1.5){m=mix(m,vec3(.93,.96,1.),smoothstep(-.08,.08,h-C+w*1.5)*(1.-smoothstep(.95,1.3,s+w)));}c=mix(c,mix(m,b,smoothstep(.28,.4,d)),step(0.,d));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Terrain', 'Terreno') },
    pic('terrain-valley', '#1'),
    lines(['#2.2', 'Up, down, up', 'Subir, bajar, subir'], ['#3', 'Noise does not know where to go', 'El ruido no sabe a dónde ir'], ['#3.2', 'First the shape, then the noise', 'Primero la forma, luego el ruido']),
  ] },
  { id: 'decide', from: '#5', items: [
    kick('Decide first', 'Decide antes'),
    P('#5', cut, { h: 42, params: { A: [0, ['#6', 1, 2.5]], B: [0], C: [0, ['#7', 1, 5]], D: [0, ['#6', 1, 1]] } }),
    lines(['#6', 'What do they see first?', '¿Qué ve primero?'], ['#7.3', 'You see it, you lose it, you see it', 'La ves, la pierdes, la ves'], ['#8.2', 'The river says where the low part is', 'El río dice dónde está lo bajo']),
  ] },
  { id: 'views', from: '#10', items: [
    kick('Two views', 'Dos vistas'),
    pic('terrain-plan', '#10'),
    lines(['#10.1', 'From above: decide', 'Desde arriba: decide'], ['#10.2', 'From the eyes: check', 'Desde los ojos: comprueba']),
  ] },
  { id: 'grid', from: '#11', items: [
    kick('The grid', 'La cuadrícula'),
    act('c25-grid', [['#12', 'grid'], ['#12.1', 'panel'], ['#13', 'pick'], ['#14', 'soft'], ['#15.1', 'wheel'], ['#16', 'more'], ['#17', 'look']]),
    table('1.3fr 1.5fr', [['#12.1', 'Grid', '60, 60, 120'], ['#14', 'O', 'Proportional Editing'], ['#15', 'G, Z', '22'], ['#15.1', ['wheel', 'rueda'], ['how wide', 'lo ancho']]], { lit: true }),
  ] },
  { id: 'soft', from: '#19', items: [
    kick('The neighbors follow', 'Los vecinos lo siguen'),
    plane('#19', soft, { h: 42, params: { A: [0, ['#19.1', 2.6, 2]], B: [.3, ['#19.1', 1.6, 2], ['#19.3', 3.6, 1.5], ['#20', 2.2, 1]] } }),
    lines(['#19.1', 'Close: a lot. Far: a little', 'Cerca: mucho. Lejos: poco'], ['#19.3', 'The wheel changes the circle', 'La rueda cambia el círculo'], ['#20.1', 'Squares of 2 meters', 'Cuadros de 2 metros']),
  ] },
  { id: 'bed', from: '#21', items: [
    kick('The river bed', 'El cauce del río'),
    act('c25-bed', [['#22', 'path'], ['#24', 'down'], ['#25', 'even'], ['#26.1', 'look']]),
    table('1.3fr 1.5fr', [['#23', ['Ctrl + click', 'Ctrl + clic'], ['shortest path', 'camino más corto']], ['#24', 'G, Z', '-3'], ['#26', 'F3', 'smooth vertices']], { lit: true }),
    lines(['#28.1', 'It hits one side and bounces', 'Choca con un lado y rebota'], ['#29.2', 'The average of its neighbors', 'La media de sus vecinos'], ['#30.1', 'Waterfall: 9 meters at once', 'Cascada: 9 metros de golpe']),
  ] },
  { id: 'noise', from: '#31', items: [
    kick('Noise, at the end', 'El ruido, al final'),
    act('c25-noise', [['#32', 'displace'], ['#33', 'menu'], ['#33.1~0.5', 'clouds'], ['#35', 'strength']]),
    table('1.3fr 1.5fr', [['#33.1', 'Type', 'Clouds'], ['#34', 'Size, Depth', '14, 4'], ['#35', 'Strength', '7']], { lit: true }),
  ] },
  { id: 'adds', from: '#37', items: [
    kick('It only adds', 'Solo añade'),
    P('#37', cut, { h: 42, params: { A: [1], B: [0, ['#37.1', 1, 2]], C: [0, ['#40', 1, 3]], D: [0] } }),
    lines(['#37.2', 'Light goes up, dark goes down', 'Lo claro sube, lo oscuro baja'], ['#38.1', 'On top of your shape', 'Encima de tu forma'], ['#39.1', 'Mountains: a lot. Meadow: little', 'Montañas: mucho. Prado: poco']),
  ] },
  { id: 'rules', from: '#41', items: [
    kick('Rules', 'Reglas'),
    P('#41', rules, { h: 42, params: { A: [0, ['#43.1', 1, .05], ['#43.3', 2, .05]], B: [.5], C: [.8] } }),
    lines(['#42.1', 'Better: write rules', 'Mejor: escribe reglas'], ['#43.2', 'On steep ground you see the rock', 'En lo empinado se ve la roca'], ['#44.1', 'How steep? How high?', '¿Cuánto se inclina? ¿A qué altura?']),
  ] },
  { id: 'paint', from: '#46', items: [
    kick('What you paint', 'Lo que pintas'),
    table('1.3fr 1.5fr', [['#47.1', ['red', 'rojo'], ['path', 'camino']], ['#47.1', ['blue', 'azul'], ['shore', 'orilla']], ['#48', ['green', 'verde'], 'AO, 9 m']], { lit: true }),
    pic('terrain-plan', '#46'),
    lines(['#46.1', 'Where the path goes', 'Dónde pasa el camino']),
  ] },
  { id: 'before', from: '#50', items: [
    kick('Noise before comparing', 'Ruido antes de comparar'),
    P('#50', rules, { h: 42, params: { A: [2], B: [0, ['#52.2', 2.4, 2]], C: [.8, ['#53', .8, .1]] } }),
    lines(['#52.1', 'Without noise: a smooth line', 'Sin ruido: una línea lisa'], ['#52.2', 'It breaks, and is still sharp', 'Se rompe, y sigue nítida']),
  ] },
  { id: 'lines', from: '#53', items: [
    kick('Contour lines', 'Curvas de nivel'),
    pic('terrain-rules', '#53'),
    lines(['#53.2', 'Close together: a wall', 'Juntas: una pared'], ['#53.3', 'Far apart: a meadow', 'Separadas: un prado'], ['#54.2', 'Everything from the position', 'Todo sale de la posición']),
  ] },
  { id: 'see', from: '#55', items: [
    kick('Look at it', 'Míralo'),
    hub('terrain', [['#56', 'drop'], ['#57', 'slope'], ['#58', 'snow'], ['#59', 'lines'], ['#60', 'air'], ['#61', 'autumn']]),
    lines(['#58.1', 'Winter comes down', 'Baja el invierno'], ['#61.1', 'Now it is autumn', 'Ya es otoño']),
  ] },
  { id: 'try', from: '#64', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('terrain-valley', '#64'),
    lines(['#65', 'An island, a canyon, a crater', 'Una isla, un cañón, un cráter'], ['#66', 'Sand below 1 meter', 'Arena por debajo de 1 metro'], ['#67', 'Snow in the shade', 'Nieve en la sombra'], ['#68', 'The year goes by', 'Pasa el año'], ['#73.1', 'What five questions?', '¿Qué cinco preguntas?']),
  ] },
];
