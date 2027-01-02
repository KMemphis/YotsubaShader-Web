// Stage of "Geometry Nodes II: generators": a fence that follows a line, a vine that climbs by its order, and the turn of each piece.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h1(float x){return fract(sin(x*127.1)*43758.5);}vec3 sky(){return mix(vec3(.11,.13,.21),vec3(.05,.05,.1),U.y);}float turnOf(float o,float a,float t){return clamp((a*(1.+t)-o)/t,0.,1.);}float cv(float x,float k){return -.55+.75*k*sin(x*.9+.6)+.12*x;}';
// A fence on a line. A: posts. B: rails. C: distance between posts. D: bend of the line. E: it is built (0..1).
const fence = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.13,.2,.07),vec3(.09,.15,.06),U.y);float y=cv(p.x,D);float l=abs(p.y-y);c=mix(c,vec3(1.,.55,.15),smoothstep(.05,.02,l)*.9);float o=(p.x+3.5)/7.;if(B>.01&&abs(p.x)<3.5){for(int k=0;k<2;k++){float h=k==0?.95:.5;float s=turnOf(o,E,.2);float d=abs(p.y-y-h*s);if(d<.07&&s>.05)c=mix(c,mix(vec3(.5,.35,.22),vec3(.66,.48,.3),step(p.y,y+h*s+.02)),B);}}float n=floor(7./C+.5);float st=7./n;float i=floor((p.x+3.5)/st+.5);for(int k=-1;k<=1;k++){float j=clamp(i+float(k),0.,n);float x=-3.5+j*st;float s=turnOf(j/n,E,.2)*A;s+=.2*sin(s*3.1416)*s;float b=cv(x,D);float q=p.y-b;if(abs(p.x-x)<.1&&q>-.08&&q<1.2*s)c=mix(vec3(.42,.28,.17),vec3(.7,.5,.32),smoothstep(-.1,.1,p.x-x));if(q>=1.2*s&&q<1.2*s+.14-abs(p.x-x)*1.2&&s>.05)c=vec3(.75,.55,.36);}return raw(c);' };
// A vine around a column. A: how far it has grown. B: it gets thinner. C: leaves. D: they turn around the stem. E: colors by order.
const vine = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=sky();c=mix(c,vec3(.13,.2,.07),step(p.y,-2.2));float col=abs(p.x);if(col<.62&&p.y>-2.3)c=mix(vec3(.5,.48,.45),vec3(.28,.28,.32),smoothstep(-.5,.6,p.x));for(int pass=0;pass<1;pass++){float o=(p.y+2.3)/4.5;float ph=o*15.;float x=.78*sin(ph);float front=cos(ph);float w=mix(.1,.1*mix(1.,.2,o),B);float sl=sqrt(1.+pow(.78*15./4.5*cos(ph),2.));float on=step(o,A)*step(0.,o);w*=mix(1.,smoothstep(0.,.12,A-o),step(A,.999));vec3 sc=mix(mix(vec3(.3,.2,.12),vec3(.35,.45,.15),o),mix(vec3(.1,.3,1.),vec3(1.,.45,.7),o),E);if(front>-.25||col>.62){if(abs(p.x-x)/sl<w&&on>.5)c=sc*(.8+.3*front);}}for(int k=0;k<34;k++){float o=(float(k)+.5)/34.;float ph=o*15.;if(cos(ph)<-.35)continue;vec2 q=p-vec2(.78*sin(ph),o*4.5-2.3);float g=clamp((A-o)*9.+step(.999,A),0.,1.)*C;if(g<.02)continue;float a=mix(.35,h1(float(k)+2.)*6.2832,D);q=vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a));float L0=.42*g;float u=q.x/L0;if(u>0.&&u<1.&&abs(q.y)<.19*g*sqrt(sin(3.1416*pow(u,.7)))){vec3 lf=mix(vec3(.5,.72,.16),vec3(.16,.42,.12),clamp((A-o)*2.5,0.,1.));lf=mix(lf,mix(vec3(.1,.3,1.),vec3(1.,.45,.7),o),E);c=lf*(.75+.4*u);}}return raw(c);' };
// The turn of each piece. A: progress. B: with the extra time.
const turns = { lib: H, frag: 'vec2 p=U*vec2(8.,5.);vec3 c=sky();float i=floor(p.x/8.*13.);float f=fract(p.x/8.*13.);float o=clamp((i-1.)/10.,0.,1.);if(i>=1.&&i<=11.){float t=B>.5?turnOf(o,A,.25):clamp((A-o)/.25,0.,1.);float y=(p.y-.7)/3.6;if(f>.14&&f<.86&&y>0.&&y<1.){c=vec3(.13,.15,.23);if(y<t)c=mix(vec3(.16,.4,.95),vec3(1.,.5,.7),o)*(.75+.25*y);}if(f>.14&&f<.86&&y>0.&&abs(y-1.)<.008)c=vec3(.5,.55,.7);}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Geometry Nodes II: generators', 'Geometry Nodes II: generadores') },
    pic('generate-garden', '#1'),
  ] },
  { id: 'line', from: '#2', items: [
    kick('A line and a recipe', 'Una línea y una receta'),
    P('#2', fence, { h: 42, params: { A: [1], B: [1], C: [.9], D: [.3, ['#3.2', 1, 2]], E: [1] } }),
    lines(['#2.3', 'Move them, turn them, make the rails again', 'Moverlos, girarlos, rehacer los travesaños'], ['#3.1', 'The line: where. The nodes: how.', 'La línea: por dónde. Los nodos: cómo.'], ['#3.2', 'Change the line: it is made again', 'Cambia la línea: se vuelve a hacer']),
  ] },
  { id: 'recipes', from: '#6', items: [
    kick('Two recipes', 'Dos recetas'),
    P('#6', fence, { h: 42, params: { A: [0, ['#8.1', 1, 1]], B: [0, ['#8.1~0.7', 1, 1]], C: [.9], D: [1], E: [1] } }),
    lines(['#8.1', 'Something repeated + something continuous', 'Algo repetido + algo continuo']),
  ] },
  { id: 'posts', from: '#9', items: [
    kick('Posts', 'Los postes'),
    act('c30-posts', [['#12', 'new'], ['#13', 'points'], ['#14', 'c'], ['#14.1', 'posts'], ['#15', 'align']]),
    table('1.3fr 1.5fr', [['#13', 'Curve to Points', '1.4 m'], ['#14.1', 'Object Info', 'Post'], ['#15', 'Align · X', 'Tangent']], { lit: true }),
    lines(['#17.1', 'The direction of the curve', 'La dirección de la curva']),
  ] },
  { id: 'rails', from: '#18', items: [
    kick('Rails', 'Los travesaños'),
    act('c30-rails', [['#19', 'join'], ['#20', 'mesh'], ['#21', 'b'], ['#22', 'c'], ['#23', 'd']]),
    table('1.3fr 1.5fr', [['#20', 'Set Position', 'Z 0.8'], ['#21', 'Quadrilateral', '0.05 × 0.1'], ['#22', 'Curve to Mesh', ['cut + curve', 'corte + curva']]], { lit: true }),
    lines(['#25.1', 'Square: plank. Circle: tube.', 'Cuadrado: tablón. Círculo: tubo.']),
  ] },
  { id: 'outside', from: '#26', items: [
    kick('The numbers, outside', 'Los números, fuera'),
    act('c30-params', [['#28', 'wire'], ['#29', 'field'], ['#30', 'curve']]),
    lines(['#27.1', 'You don\'t open the nodes', 'No abres los nodos'], ['#30.1', 'The fence follows', 'La valla va detrás']),
  ] },
  { id: 'which', from: '#32', items: [
    kick('Only what changes', 'Solo lo que cambia'),
    P('#32', fence, { h: 42, params: { A: [1], B: [1], C: [1.4, ['#32.2', .6, 1.5], ['#34', 1.1, 1.5]], D: [1, ['#33', .4, 2]], E: [1] } }),
    lines(['#32.2', 'Distance and height', 'Distancia y altura'], ['#33.1', 'Change it once, for all of them', 'Lo cambias una vez, para todas'], ['#34.3', 'A post at each end', 'Un poste en cada punta']),
  ] },
  { id: 'stem', from: '#35', items: [
    kick('The stem', 'El tallo'),
    act('c30-vine', [['#37', 'order'], ['#39', 'tube'], ['#39.1', 'round'], ['#40', 'thin']]),
    table('1.3fr 1.5fr', [['#37.1', 'Order', 'Factor'], ['#39.1', 'Curve Circle', '6 · 0.035'], ['#40.1', 'Scale', '1 → 0.2']], { lit: true }),
  ] },
  { id: 'inherit', from: '#42', items: [
    kick('The order is inherited', 'El orden se hereda'),
    P('#42', vine, { h: 42, params: { A: [1], B: [1], C: [0, ['#42.2', 1, 1.2]], D: [1], E: [0, ['#42.1', 1, 1]] } }),
    lines(['#42.1', 'Blue: root. Pink: tip.', 'Azul: raíz. Rosa: punta.'], ['#42.2', 'Stem, leaves and flowers', 'Tallo, hojas y flores']),
  ] },
  { id: 'leaves', from: '#43', items: [
    kick('The leaves', 'Las hojas'),
    act('c30-leaves', [['#44', 'points'], ['#45', 'wires'], ['#45.1', 'raw'], ['#46', 'turn'], ['#48', 'look']]),
    table('1.3fr 1.5fr', [['#44', 'Length', '0.05'], ['#46', 'Rotate Rotation', 'Local'], ['#47.1', 'Min', '-0.5 · -0.9 · -pi'], ['#47.2', 'Max', '0.5 · -0.25 · pi']], { lit: true }),
  ] },
  { id: 'around', from: '#50', items: [
    kick('Around the stem', 'Alrededor del tallo'),
    P('#50', vine, { h: 42, params: { A: [1], B: [1], C: [1], D: [0, ['#50.1', 1, 2]], E: [0] } }),
    lines(['#50.1', '−π to π: all the way around', '−π a π: una vuelta'], ['#51.2', 'Local: relative to its piece of stem', 'Local: respecto a su trozo de tallo']),
  ] },
  { id: 'itself', from: '#54', items: [
    kick('It makes itself', 'Se hace solo'),
    P('#54', vine, { h: 42, params: { A: [0, ['#55', 1, 6]], B: [1], C: [1], D: [1], E: [0] } }),
    table('1.4fr 1.4fr', [['#55.1', ['slabs, posts', 'losas, postes'], ['order, height', 'orden, altura']], ['#55.1~0.4', ['stem', 'tallo'], ['order', 'orden']], ['#55.1~0.7', ['leaves', 'hojas'], ['order, V', 'orden, V']]], { lit: true }),
  ] },
  { id: 'turn', from: '#58', items: [
    kick('The turn of each piece', 'El turno de cada pieza'),
    P('#58', turns, { h: 42, params: { A: [0, ['#58.2', .5, 2.5], ['#60.1', 1, 1.5]], B: [1, ['#60.1', 0, .05], ['#60.2', 1, .4]] } }),
    lines(['#59.1', 'The first has finished, the middle hasn\'t started', 'La primera acabó, la del medio no ha empezado'], ['#60.1', 'Without it: the last one never finishes', 'Sin eso: la última nunca acaba'], ['#60.2', 'With it: there is time', 'Con eso: da tiempo']),
  ] },
  { id: 'stretch', from: '#61', items: [
    kick('Stretching', 'Estirar'),
    P('#61', fence, { h: 42, params: { A: [1], B: [1], C: [.9], D: [1], E: [0, ['#61', 1, 5]] } }),
    lines(['#61.2', 'height × jump', 'altura × salto']),
  ] },
  { id: 'see', from: '#63', items: [
    kick('Look at it', 'Míralo'),
    hub('generate', [['#64', 'drop'], ['#65', 'zero'], ['#66', 'path'], ['#67', 'grow'], ['#68', 'bloom'], ['#69', 'glow']]),
    lines(['#66.1', 'One piece after another', 'Una pieza tras otra'], ['#71.1', 'Bridges, roots, paths', 'Puentes, raíces, caminos']),
  ] },
  { id: 'try', from: '#73', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('generate-grow', '#73'),
    lines(['#74', 'A chain', 'Una cadena'], ['#75', 'A railway', 'Un raíl de tren'], ['#76', 'The opposite order', 'El orden contrario'], ['#82', 'A hanging bridge', 'Un puente colgante']),
  ] },
];
