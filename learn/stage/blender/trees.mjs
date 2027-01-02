// Stage of "Trees": three silhouettes, a card with a drawing, the light of a sphere, three movements of the wind and leaves that fall by turns.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h1(float x){return fract(sin(x*127.1)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 v=p-a,w=b-a;float t=clamp(dot(v,w)/dot(w,w),0.,1.);return length(v-w*t)-mix(ra,rb,t);}float leaf(vec2 p,float n){float m=-1.;for(int i=0;i<8;i++){float k=float(i);if(k>n)break;float s=mod(k,2.)<.5?1.:-1.;float g=i==7?0.:s*(1.05-k*.06);float dx=p.x+.86-k*.2;float l=.66-abs(k-3.)*.05;float a=(dx*cos(g)+p.y*sin(g))/l;float b=abs(p.y*cos(g)-dx*sin(g));if(a>0.&&a<1.)m=max(m,.2*sin(3.1416*pow(a,.75))-b);}return max(m,.018-abs(p.y)-max(p.x-.5,0.)-max(-.86-p.x,0.));}';
// A: 0 none, 1 the oak, 2 the birch, 3 the pine lights up.
const kinds = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.1,.11,.18),vec3(.05,.05,.1),U.y);c=mix(c,vec3(.1,.16,.08),step(p.y,-1.9));float w=.06*(n2(p*5.)-.5)*2.;vec2 q=p-vec2(-2.5,.0);float o=min(sg(q,vec2(0.,-2.),vec2(0.,-.3),.17,.13),(length((q-vec2(0.,.35))*vec2(.78,1.25))-1.1+w)/1.2);q=p-vec2(.25,0.);float b=min(sg(q,vec2(0.,-2.),vec2(0.,1.),.07,.05),(length((q-vec2(0.,.45))*vec2(1.7,.85))-1.05+w)/1.5);q=p-vec2(2.6,0.);float r=mod(q.y+2.,.42);float hh=clamp((1.9-q.y)/3.4,0.,1.);float pi=max(abs(q.x)-(1.25*hh)*(.62+.38*(1.-r/.42)),max(-1.5-q.y,q.y-1.95));pi=min(pi,sg(q,vec2(0.,-2.),vec2(0.,1.),.1,.03));vec3 g=vec3(.28,.34,.4);c=mix(c,mix(g,vec3(.35,.6,.18),step(.5,A)),step(o,0.));c=mix(c,mix(g,vec3(.5,.65,.25),step(1.5,A)),step(b,0.));c=mix(c,mix(g,vec3(.1,.4,.25),step(2.5,A)),step(pi,0.));return raw(c);' };
// One card. A: how many leaves (0..7). B: the square that is left over goes away.
const card = { lib: H, frag: 'vec2 p=(U-.5)*vec2(4.,2.5);vec3 c=vec3(.06,.055,.1);float sq=step(max(abs(p.x),abs(p.y)),1.);c=mix(c,vec3(.16,.18,.25),sq*(1.-B));c+=vec3(1.,.45,.65)*smoothstep(.02,.005,abs(max(abs(p.x),abs(p.y))-1.))*(1.-B*.7);float m=leaf(p,A);c=mix(c,vec3(.25,.52,.12)*(.8+.5*smoothstep(0.,.12,m)),step(0.,m)*sq);return raw(c);' };
// The crown lit: A 0 each card with its own light, 1 the light of a sphere.
const light = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.1,.11,.18),vec3(.05,.05,.1),U.y);vec3 l=normalize(vec3(-.55,.7,.5));float top=-1.;vec3 col=vec3(0.);for(int i=0;i<90;i++){float k=float(i);float z=1.-2.*(k+.5)/90.;float a=k*2.4;vec3 n=vec3(sqrt(1.-z*z)*cos(a),z,sqrt(1.-z*z)*sin(a));if(n.z<-.25)continue;vec2 q=p-n.xy*1.55;float r=h1(k)*6.28;q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;float f=.45+.55*abs(n.z);q.x/=mix(1.,f,.6);if(max(abs(q.x),abs(q.y))<.42&&n.z>top){top=n.z;vec3 own=normalize(vec3(h1(k+3.)-.5,h1(k+7.)-.5,h1(k+11.)*.6));vec3 s=normalize(vec3(p/1.9,sqrt(max(.05,1.-dot(p,p)/3.6))));float d=max(dot(normalize(mix(own,s,A)),l),0.);col=vec3(.3,.5,.14)*(.25+1.1*d)*(.9+.2*h1(k));}}c=mix(c,col,step(-.9,top));return raw(c);' };
// Wind. A: trunk, B: branches, C: leaves (0..1 each).
const wind = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.1);vec3 c=mix(vec3(.1,.13,.22),vec3(.05,.05,.1),U.y);c=mix(c,vec3(.1,.16,.08),step(p.y,0.));float y=max(p.y,0.);float h=y/4.3;p.x-=h*h*A*(.75+.3*sin(T*1.3));float d=sg(p,vec2(0.,0.),vec2(0.,3.2),.2,.07);vec3 k=vec3(.36,.26,.18);float lm=-1.,lt=0.;for(int i=0;i<7;i++){float f=float(i);float s=mod(f,2.)<.5?1.:-1.;vec2 a=vec2(0.,1.2+f*.33);float an=(i==6?1.57:1.57-s*(.95-f*.06));float w=B*.16*sin(T*2.3+f*.8);an+=w;float l=1.55-f*.13;vec2 e=a+vec2(cos(an),sin(an))*l;d=min(d,sg(p,a,e,.07,.02));for(int j=0;j<3;j++){float g=float(j);vec2 o=mix(a,e,.5+.25*g);float t=an+(g-1.)*.9*s+C*.35*sin(T*8.+f*5.+g*9.);vec2 q=p-o;q=vec2(q.x*cos(t)+q.y*sin(t),-q.x*sin(t)+q.y*cos(t));float u=q.x/.62;if(u>0.&&u<1.){float v=.15*sin(3.1416*pow(u,.75))-abs(q.y);if(v>lm){lm=v;lt=h1(f*7.+g);}}}}c=mix(c,k,step(d,0.));c=mix(c,vec3(.28,.52,.13)*(.75+.5*lt),step(0.,lm));return raw(c);' };
// The width of a leaf. A: how much of it is drawn. B: 0 the sine alone, 1 the widest part near the stem.
const width = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float a=(p.x+3.)/6.;vec3 c=vec3(.06,.055,.1);c+=.05*smoothstep(.03,.01,abs(p.y));if(a>0.&&a<A){float w=1.5*sin(3.1416*pow(a,mix(1.,.75,B)));c=mix(c,vec3(.25,.5,.12)*(.8+.25*smoothstep(0.,.3,abs(p.y))),step(abs(p.y),w));c=mix(c,vec3(.8,1.,.5),smoothstep(.06,.02,abs(abs(p.y)-w)));}c=mix(c,vec3(1.,.45,.65),step(length(p-vec2(-3.+6.*min(A,1.),0.)),.12));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Trees', 'Árboles') },
    pic('trees-three', '#1'),
  ] },
  { id: 'cards', from: '#2', items: [
    kick('Cards', 'Tarjetas'),
    P('#2', card, { h: 42, params: { A: [-1, ['#3', 7, 3]], B: [0, ['#3.2', 1, 1]] } }),
    lines(['#2', '200,000 leaves', '200 000 hojas'], ['#3', 'A flat square with a drawing', 'Un cuadrado plano con un dibujo'], ['#3.2', 'The eye sees thousands', 'El ojo ve miles']),
  ] },
  { id: 'kinds', from: '#5', items: [
    kick('Look at the silhouette', 'Mira la silueta'),
    P('#5', kinds, { h: 42, params: { A: [0, ['#7.2', 1, .05], ['#7.2~0.6', 3, .05]] } }),
    lines(['#6', 'Only the silhouette', 'Solo la silueta'], ['#7.1', 'Both look for light', 'Los dos buscan luz'], ['#7.3', 'Where does it grow?', '¿Hacia dónde crece?'], ['#8.2', 'Leaves come in groups', 'Las hojas salen en grupos']),
  ] },
  { id: 'bones', from: '#9', items: [
    kick('The skeleton', 'El esqueleto'),
    act('c27-trunk', [['#10', 'point'], ['#12', 'trunk'], ['#13', 'limbs'], ['#14', 'depth']]),
    table('1.3fr 1.5fr', [['#11', 'M', 'At Center'], ['#12', 'E', ['a new point', 'un punto nuevo']], ['#14.2', 'G, Y', ['front and back', 'delante y detrás']]], { lit: true }),
    lines(['#16.1', 'Almost all go up a little', 'Casi todas suben un poco'], ['#17', 'Each at its own height', 'Cada una a su altura']),
  ] },
  { id: 'skin', from: '#18', items: [
    kick('The thickness', 'El grosor'),
    act('c27-skin', [['#19', 'skin'], ['#20', 'sub'], ['#21', 'thick'], ['#22', 'tips'], ['#23', 'mid']]),
    table('1.3fr 1.5fr', [['#21.1', ['bottom', 'abajo'], '1.6'], ['#22.1', ['tips', 'puntas'], '0.15'], ['#23', ['middle', 'medio'], '0.5']], { lit: true }),
    lines(['#25.3', 'Two equal children: 0.7 each', 'Dos hijas iguales: 0.7 cada una'], ['#26.1', 'The roots go to the sides', 'Las raíces van hacia los lados']),
  ] },
  { id: 'ball', from: '#27', items: [
    kick('A group of leaves', 'Un grupo de hojas'),
    act('c27-leaves', [['#28', 'cube'], ['#30', 'ball'], ['#31', 'split'], ['#32', 'pivot'], ['#33', 'tilt'], ['#34', 'uv']]),
    table('1.5fr 1.5fr', [['#30', 'Shift + Alt + S', '1'], ['#31', 'F3', 'edge split'], ['#33', 'S · R', '1.5 · 35, 25'], ['#34', 'U', 'Reset']], { lit: true }),
  ] },
  { id: 'light', from: '#38', items: [
    kick('Normals of a sphere', 'Normales de una esfera'),
    P('#38', light, { h: 42, params: { A: [0, ['#40.1', 1, 2.5]] } }),
    lines(['#39.1', 'Each card with its own brightness', 'Cada tarjeta con su propio brillo'], ['#39.2', 'A real crown is lit as a whole', 'Una copa se ilumina entera'], ['#40.1', 'The normal of a sphere', 'La normal de una esfera']),
  ] },
  { id: 'transfer', from: '#41', items: [
    kick('Data Transfer', 'Data Transfer'),
    act('c27-normals', [['#41', 'ball'], ['#42', 'data'], ['#43', 'corner'], ['#43~0.6', 'custom'], ['#44', 'apply']]),
    table('1.3fr 1.5fr', [['#42', 'Source', 'Volume'], ['#43', 'Face Corner Data', 'Custom Normals'], ['#44', 'Ctrl + A', ['apply', 'aplicar']]], { lit: true }),
  ] },
  { id: 'crown', from: '#47', items: [
    kick('The crown', 'La copa'),
    act('c27-crown', [['#48', 'first'], ['#49', 'copies'], ['#50.1', 'look']]),
    table('1.3fr 1.5fr', [['#49', 'Alt + D, Esc', ['same mesh', 'misma malla']], ['#49.1', 'R · S', ['turn and size', 'giro y tamaño']]], { lit: true }),
    lines(['#52.1', '31 groups, 5,400 triangles', '31 grupos, 5 400 triángulos'], ['#53.2', 'The pine: 4 cards on each branch', 'El pino: 4 tarjetas por rama']),
  ] },
  { id: 'wind', from: '#54', items: [
    kick('Three movements', 'Tres movimientos'),
    P('#54', wind, { h: 42, params: { A: [0, ['#55.2', 1, 1.2]], B: [0, ['#55.2~0.5', 1, 1]], C: [0, ['#55.2~0.9', 1, .8]] } }),
    lines(['#55.2', 'The trunk, the branches, the leaves', 'El tronco, las ramas, las hojas'], ['#57.1', 'A blue for each card', 'Un azul para cada tarjeta']),
  ] },
  { id: 'why', from: '#59', items: [
    kick('Why it works', 'Por qué funciona'),
    P('#59', wind, { h: 42, params: { A: [0, ['#60', 1.4, 1.5], ['#61', .3, 1]], B: [0, ['#61', 1.5, 1]], C: [0, ['#61.1', 1, 1]] } }),
    lines(['#60.1', 'Almost nothing below, a lot above', 'Abajo casi nada, arriba mucho'], ['#61.2', 'Neighbors move almost the same', 'Las vecinas se mueven casi igual']),
  ] },
  { id: 'leaf', from: '#62', items: [
    kick('A leaf with maths', 'Una hoja con matemáticas'),
    P('#62', width, { h: 42, params: { A: [0, ['#62.1', 1, 2.5]], B: [0, ['#62.3', 1, 1.5]] } }),
    lines(['#62.2', 'sin(3.14 · a)', 'sin(3.14 · a)'], ['#62.3', 'Wider near the stem', 'Más ancha cerca del tallo'], ['#63.1', 'It is thin: light goes through', 'Es fina: deja pasar la luz']),
  ] },
  { id: 'see', from: '#65', items: [
    kick('Look at it', 'Míralo'),
    hub('trees', [['#66', 'drop'], ['#67', 'wind'], ['#68', 'breeze'], ['#69', 'autumn'], ['#70', 'back'], ['#71', 'tint']]),
    lines(['#68.1', 'A breeze', 'Una brisa'], ['#69.1', 'The pine does not change', 'El pino no cambia'], ['#71.1', 'A cherry tree', 'Un cerezo']),
  ] },
  { id: 'try', from: '#74', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('trees-autumn', '#74'),
    lines(['#75', 'A willow', 'Un sauce'], ['#76', 'A dead tree', 'Un árbol seco'], ['#77', 'Another leaf', 'Otra hoja'], ['#78', 'Snow on top', 'Nieve encima'], ['#83', 'Now, a palm tree', 'Ahora, una palmera']),
  ] },
];
