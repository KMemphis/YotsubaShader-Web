// Stage of "Other animals": weight decides the legs, an arm that is a wing, a cage that changes a dog, eyes that see behind, stripes that cross every part, spots from the closest point and a belly that hides the shade.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}float sh(vec2 p,vec2 a,vec2 b){vec2 u=b-a;return clamp(dot(p-a,u)/dot(u,u),0.,1.);}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}';
// A leg with a weight on top. A: 0 straight, 1 bent. B: how heavy.
const weight = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.1);vec3 c=mix(bg(U),vec3(.15,.15,.21),step(p.y,0.));for(int i=0;i<2;i++){float k=float(i);float b=mix(0.,1.,k)*A;vec2 q=p-vec2(mix(-2.,2.,k),0.);float h=3.-.55*b;vec2 f=vec2(0.,.2),n=vec2(-.95*b,h*.5),t=vec2(0.,h);float w=mix(.36,.17,k);float d=min(sg(q,f,n,w),sg(q,n,t,w));vec3 s=mix(vec3(.5,.47,.46),vec3(.78,.55,.3),k);c=mix(c,s,step(d,0.));float R=mix(.95,.42,k);c=mix(c,s*.75,step(length((q-t-vec2(0.,R*.55))*vec2(.72,1.)),R*.8));float str=b*B;c=mix(c,vec3(1.,.42,.5),step(length(q-n),.22)*str);}return raw(c);' };
// The same points: person on all fours and bird, from the side.
const MAN = { nose: [-.66, .66], poll: [-.47, .8], mid: [-.35, .8], neck: [-.24, .8], back: [.14, .9], croup: [.5, .92], hip: [.52, .84], knee: [.36, .46], heel: [.58, .09], toe: [.4, .03], shoulder: [-.22, .74], elbow: [-.18, .45], wrist: [-.22, .11], hand: [-.37, .03] };
const BIRD = { nose: [-.34, 1.03], poll: [-.15, 1.07], mid: [-.1, .92], neck: [-.155, .7], back: [.02, .62], croup: [.14, .585], hip: [.05, .575], knee: [-.03, .5], heel: [.05, .304], toe: [.03, .02], shoulder: [-.075, .655], elbow: [.06, .615], wrist: [-.03, .66], hand: [.31, .515] };
const OPEN = { ...BIRD, shoulder: [-.06, .68], elbow: [.12, .9], wrist: [.0, 1.12], hand: [.42, 1.5] };
const v2 = (q) => `vec2(${q[0].toFixed(3)},${q[1].toFixed(3)})`;
const pts = Object.keys(MAN).map((n) => `vec2 ${n}=mix(mix(${v2(MAN[n])},${v2(BIRD[n])},clamp(A,0.,1.)),${v2(OPEN[n])},clamp(A-1.,0.,1.));`).join('');
const bone = (a, b) => `d=min(d,sg(p,${a},${b},.012));`;
const bird = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(2.8,1.75);p+=vec2(.02,.68);vec3 c=mix(bg(U),vec3(.14,.14,.2),step(p.y,0.));' + pts
  + 'float g=clamp(A,0.,1.);float v=min(sg(p,neck,back,mix(.15,.10,g)),sg(p,back,croup,mix(.14,.085,g)));v=min(v,min(sg(p,poll,mid,mix(.08,.03,g)),sg(p,mid,neck,mix(.08,.04,g))));v=min(v,min(sg(p,hip,knee,mix(.09,.045,g)),min(sg(p,knee,heel,mix(.05,.014,g)),sg(p,heel,toe,mix(.035,.011,g)))));c=mix(c,vec3(.30,.33,.40),step(v,0.));'
  + 'float a=min(sg(p,shoulder,elbow,mix(.06,.05,g)),min(sg(p,elbow,wrist,mix(.04,.05,g)),sg(p,wrist,hand,mix(.03,.045,g))));float o=clamp(A-1.,0.,1.);vec2 w=hand-wrist;for(int i=0;i<9;i++){float k=float(i)/8.;vec2 s=mix(elbow,hand,k);a=min(a,sg(p,s,s+normalize(mix(vec2(1.,-.35),w,k*.6))*.34*o,.022*o));}c=mix(c,vec3(.62,.44,.30),step(a,0.)*B);float d=9.;'
  + bone('nose', 'poll') + bone('poll', 'mid') + bone('mid', 'neck') + bone('neck', 'back') + bone('back', 'croup') + bone('croup', 'hip') + bone('hip', 'knee') + bone('knee', 'heel') + bone('heel', 'toe') + bone('neck', 'shoulder') + bone('shoulder', 'elbow') + bone('elbow', 'wrist') + bone('wrist', 'hand')
  + 'c=mix(c,vec3(.9,.86,.76),step(d,0.));c=mix(c,vec3(1.,.42,.62),step(length(p-heel),.045)*C);c=mix(c,vec3(1.,.8,.3),step(length(p-hand),.045)*B);return raw(c);' };
// A dog inside a cage. A: the bottom row goes up. B: everything gets longer. C: instead of the cage, one part is scaled.
const DOG = 'float dog(vec2 q){float d=min(sg(q,vec2(-.75,.35),vec2(.75,.42),.34),sg(q,vec2(-.8,.5),vec2(-1.2,1.05),.2));d=min(d,sg(q,vec2(-1.2,1.1),vec2(-1.65,.95),.15));d=min(d,sg(q,vec2(-1.1,1.2),vec2(-1.05,1.48),.07));d=min(d,sg(q,vec2(-.72,.2),vec2(-.74,-.9),.11));d=min(d,min(sg(q,vec2(.75,.25),vec2(.62,-.25),.17),min(sg(q,vec2(.62,-.25),vec2(.88,-.6),.09),sg(q,vec2(.88,-.6),vec2(.8,-.9),.08))));return min(d,sg(q,vec2(1.02,.5),vec2(1.45,-.05),.07));}';
const cage = { lib: B2 + DOG, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float sx=1.35*mix(1.,1.3,B);vec3 c=bg(U);float g=mix(-1.6,-.55,A);float y=(p.y+.1)/1.35;float q=y;float t=clamp((.1-y)/(.1-g*.62),0.,1.5);float yy=y<.1?.1-(1.06)*mix((.1-y)/1.06,(.1-y)/1.06*mix(1.,2.1,A),1.):y;if(C>.5)yy=y<-.0?y*mix(1.,2.2,A):y;vec2 r=vec2(p.x/sx,yy);if(C>.5&&A>.3)r.x*=y<0.?1.25:1.;c=mix(c,vec3(.72,.52,.34),step(dog(r),0.));if(C<.5){vec2 e=vec2(p.x/sx,p.y);float w=.02;float top=2.2,bot=mix(-1.75,-.75,A);float l=0.;for(int i=0;i<4;i++){float k=float(i)/3.;float yr=mix(mix(-1.75,2.2,k),mix(bot,2.2,k),1.-k);l=max(l,step(abs(p.y-yr),w)*step(abs(e.x),1.9));for(int j=0;j<3;j++){vec2 o=vec2((float(j)-1.)*1.9*sx,yr);if(length(p-o)<.10)l=2.;}}for(int j=0;j<3;j++)l=max(l,step(abs(e.x-(float(j)-1.)*1.9),w)*step(bot,p.y)*step(p.y,top));c=mix(c,l>1.5?vec3(1.,.7,.3):vec3(.55,.6,.75),min(l,1.));}return raw(c);' };
// A head from above. A: 0 eyes in front, 1 eyes on the sides.
const sight = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,.2);vec3 c=bg(U);float e=mix(.35,1.35,A);float fov=mix(.55,1.25,A);vec2 m=vec2(abs(p.x),p.y);for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 o=vec2(s*mix(.32,.62,A),mix(.62,.15,A));vec2 d=vec2(s*sin(e),cos(e));vec2 q=p-o;float a=acos(clamp(dot(normalize(q),d),-1.,1.));c+=vec3(.9,.7,.25)*.28*step(a,fov);}float h=length((p-vec2(0.,mix(.0,.0,A)))*vec2(1.25,.95))-.9;h=min(h,sg(p,vec2(0.,.4),vec2(0.,mix(1.35,1.05,A)),.34));c=mix(c,mix(vec3(.66,.46,.28),vec3(.75,.36,.16),A),step(h,0.));vec2 o=vec2(mix(.32,.62,A),mix(.62,.15,A));c=mix(c,vec3(.04),step(length(m-o),mix(.13,.24,A)));return raw(c);' };
// Stripes on an animal. A: 0 only along the body, 1 the legs use the height. B: a noise bends them. C: the map of the body.
const stripes = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(3.4,2.125)+vec2(.02,.62);vec3 c=mix(bg(U),vec3(.14,.14,.2),step(p.y,0.));float t=min(sg(p,vec2(-.14,.80),vec2(.62,.82),.19),sg(p,vec2(-.2,.9),vec2(-.56,1.28),.11));t=min(t,sg(p,vec2(-.56,1.3),vec2(-.82,1.08),.085));float l=min(min(sg(p,vec2(-.13,.7),vec2(-.05,.34),.085),sg(p,vec2(-.05,.34),vec2(-.08,.05),.045)),min(sg(p,vec2(.64,.74),vec2(.56,.58),.13),min(sg(p,vec2(.56,.58),vec2(.76,.35),.06),sg(p,vec2(.76,.35),vec2(.70,.05),.043))));float d=min(t,l);float tip=smoothstep(.66,.40,p.y);float x=(p.x+.9)/1.75,y=p.y/1.4;float w=(ns(p*5.)-.5)*.9*B;float s=mix(x*13.,y*13.,tip*A)+w;float k=smoothstep(.56,.46,abs(fract(s)-.5)*2.);vec3 f=mix(vec3(.9,.86,.78),vec3(.06,.05,.05),k);f=mix(f,vec3(x,y,tip),C);c=mix(c,f,step(d,0.));return raw(c);' };
// Cells with one point each. A: 0 the points, 1 spots, 2 rings. B: one pixel looks for its closest point.
const spots = { lib: B2, frag: 'vec2 p=U*vec2(8.,5.);vec2 i=floor(p);float m=9.;vec2 w=vec2(0.);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=i+vec2(float(a),float(b));vec2 q=o+.2+.6*vec2(hs(o),hs(o+17.3));float r=.24+.2*hs(o+5.1);float d=length(p-q)/r;if(d<m){m=d;w=q;}}vec3 base=vec3(.82,.6,.34),ink=vec3(.08,.055,.04);float s=smoothstep(1.06,.94,m),g=smoothstep(.34,.2,abs(m-.95))*step(.3,ns(p*4.));float k=mix(s*clamp(A,0.,1.),max(g,s*.3),clamp(A-1.,0.,1.));vec3 c=mix(mix(vec3(.10,.09,.16),base,clamp(A,0.,1.)),ink,k);vec2 f=abs(fract(p)-.5);float no=1.-clamp(A,0.,1.);c=mix(c,vec3(.35,.36,.5),step(.485,max(f.x,f.y))*no);c=mix(c,vec3(1.,.75,.35),step(length(p-w),.09)*no);if(B>.01){vec2 z=vec2(3.55,2.45);vec2 zi=floor(z);float n=9.;vec2 best=z;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=zi+vec2(float(a),float(b));vec2 q=o+.2+.6*vec2(hs(o),hs(o+17.3));if(length(z-q)<n){n=length(z-q);best=q;}c=mix(c,vec3(.25,.85,1.),step(sg(p,z,q,.012),0.)*.45*B);}c=mix(c,vec3(.25,.95,1.),step(sg(p,z,best,.035),0.)*B);c=mix(c,vec3(1.),step(length(p-z),.1)*B);}return raw(c);' };
// Light from above on a body. A: the belly is light. B: the light.
const belly = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 g=vec3(.40,.34,.24)*(.9+.2*ns(p*5.));vec3 c=g;for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 q=(p-vec2(s*2.,0.))/vec2(1.65,1.25);float r=dot(q,q);if(r<1.){vec3 n=vec3(q,sqrt(1.-r));float l=.38+.62*clamp(n.y*.75+.45,0.,1.);l=mix(.68,l,B);vec3 f=vec3(.60,.51,.36)*(.9+.2*ns(p*5.));float on=step(.5,float(i))*A;f*=mix(1.,mix(1.55,.72,smoothstep(-.75,.8,n.y)),on);c=f*l*1.05;}}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Other animals', 'Otros animales') },
    pic('animals-four', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('Questions, not recipes', 'Preguntas, no recetas'),
    P('#2', stripes, { h: 46, params: { A: [1], B: [1, ['#3.1', 1, .5]], C: [0] } }),
    lines(['#2.2', 'Twenty more animals', 'Veinte animales más'], ['#3', 'Questions for any of them', 'Preguntas para cualquiera'], ['#3.1', 'Color without painting each hair', 'Color sin pintar cada pelo']),
  ] },
  { id: 'weight', from: '#5', items: [
    kick('How heavy is it?', '¿Cuánto pesa?'),
    P('#5', weight, { h: 46, params: { A: [0, ['#7.4', 1, 1.2]], B: [0, ['#7.3', 1, .5]] } }),
    lines(['#7.2', 'Heavy: straight, under the body', 'Pesado: rectas, debajo del cuerpo'], ['#7.4', 'Light: it can bend them', 'Ligero: puede doblarlas'], ['#8.2', 'The huge part, first', 'La parte enorme, primero']),
  ] },
  { id: 'trunk', from: '#9', items: [
    kick('A trunk with a curve', 'Una trompa con una curva'),
    act('c45-trunk', [['#12', 'add'], ['#13', 'points'], ['#15', 'depth'], ['#16', 'radius'], ['#18', 'look']]),
    table('1.3fr 1.5fr', [['#13', ['Ctrl + right click', 'Ctrl + clic derecho'], ['8 points', '8 puntos']], ['#14', 'V', 'Automatic'], ['#15', 'Depth', '0.1'], ['#16', 'Alt + S', '0.87 → 0.25']], { lit: true }),
  ] },
  { id: 'hands', from: '#20', items: [
    kick('The hands are wings', 'Las manos son alas'),
    P('#20', bird, { h: 46, params: { A: [0, ['#21.2', 1, 2]], B: [0, ['#21.2', 1, 1]], C: [0] } }),
    lines(['#21', 'The strangest one of all?', '¿El más raro de todos?'], ['#21.2', 'The same stick person', 'La misma persona de palitos']),
  ] },
  { id: 'bird', from: '#22', items: [
    kick('From person to bird', 'De persona a ave'),
    act('c45-bird', [['#23', 'head'], ['#24', 'legs'], ['#25', 'trunk'], ['#26', 'wing'], ['#27', 'bend']]),
    table('1fr 1.7fr', [['#23', ['neck', 'cuello'], ['very long', 'muy largo']], ['#24', ['heel', 'talón'], ['halfway up the leg', 'a media pata']], ['#26.1', ['hand', 'mano'], ['to the tail', 'hasta la cola']], ['#27', ['neck', 'cuello'], ['an S', 'una S']]], { lit: true }),
  ] },
  { id: 'open', from: '#29', items: [
    kick('What bends is the heel', 'Lo que se dobla es el talón'),
    P('#29', bird, { h: 46, params: { A: [1, ['#30.1', 2, 1.8]], B: [1], C: [0, ['#29.2', 1, .4]] } }),
    lines(['#29.2', 'The heel, as in the horse', 'El talón, como en el caballo'], ['#30.1', 'Open wing: the arm, stretched', 'Ala abierta: el brazo, estirado']),
  ] },
  { id: 'breeds', from: '#31', items: [
    kick('One shape, many breeds', 'Una forma, muchas razas'),
    act('c45-breed', [['#33', 'cage'], ['#35', 'data'], ['#36', 'tie'], ['#37', 'pick'], ['#38', 'legs'], ['#39', 'long']]),
    table('1.1fr 1.5fr', [['#35', 'Resolution', '2 · 3 · 4'], ['#36', 'Object', 'Cage'], ['#38', 'G, Z', '0.24'], ['#39', 'S, Y', '1.3']], { lit: true }),
  ] },
  { id: 'cage', from: '#41', items: [
    kick('The change is shared', 'El cambio se reparte'),
    P('#41', cage, { h: 46, params: { A: [0, ['#41.1', 1, 1], ['#41.2', 0, .05], ['#41.2~0.2', 1, 1.6]], B: [0, ['#42', 1, 1.2]], C: [1, ['#41.2', 0, .05]] } }),
    lines(['#41.1', 'Scaled: an edge appears', 'Escalado: aparece un borde'], ['#41.2', 'Cage: nearby points share it', 'Jaula: lo reparten los puntos'], ['#42.1', 'Few points: smooth', 'Pocos puntos: suave']),
  ] },
  { id: 'eyes', from: '#43', items: [
    kick('Where it looks', 'Hacia dónde mira'),
    P('#43', sight, { h: 46, params: { A: [1, ['#45.3', 0, 1.4], ['#45.4', 1, 2.4]] } }),
    lines(['#45.2', 'It sees who comes from behind', 'Ve quién viene por detrás'], ['#45.3', 'Hunters look forward', 'Los que cazan miran adelante'], ['#45.4', 'From scary to sweet', 'De dar miedo a dar pena']),
  ] },
  { id: 'cross', from: '#46', items: [
    kick('Stripes cross each part', 'Las rayas cruzan cada parte'),
    P('#46', stripes, { h: 46, params: { A: [0, ['#47.1', 1, 1.4]], B: [1], C: [0, ['#48', 1, .8]] } }),
    lines(['#47.1', 'On the legs, like rings', 'En las patas, como anillos'], ['#48.1', 'Along, height, tip', 'A lo largo, altura, punta']),
  ] },
  { id: 'map', from: '#49', items: [
    kick('The map of the body', 'El mapa del cuerpo'),
    act('c45-map', [['#51', 'space'], ['#52', 'project']]),
    table('1fr 1.7fr', [['#50', '3', ['from the side', 'de lado']], ['#51', 'U', ['the menu', 'el menú']], ['#52', 'B', 'Project from View (Bounds)'], ['#54.2', '0 → 1', ['muzzle → tail', 'hocico → cola']]], { lit: true }),
  ] },
  { id: 'tip', from: '#55', items: [
    kick('The third number', 'El tercer número'),
    pic('animals-map', '#55'),
    lines(['#55.2', '1 on the feet', '1 en los pies'], ['#55.3', 'In the second UV', 'En el segundo UV']),
  ] },
  { id: 'spots', from: '#57', items: [
    kick('The closest point', 'El punto más cercano'),
    P('#57', spots, { h: 46, params: { A: [1, ['#58', 2, .8], ['#59', 0, .6], ['#59.3', 1, 1.2]], B: [0, ['#59.2', 1, .5], ['#59.3', 0, .5]] } }),
    lines(['#59.1', 'One random point per cube', 'Un punto al azar por cubo'], ['#59.2', 'Each pixel keeps the closest', 'Cada píxel se queda el más cercano']),
  ] },
  { id: 'legs', from: '#60', items: [
    kick('How they cross a leg', 'Cómo cruzan una pata'),
    P('#60', stripes, { h: 46, params: { A: [0, ['#60.2', 1, 1.4]], B: [0, ['#60.4', 1, 1.2]], C: [0] } }),
    lines(['#60.1', 'Trunk: along the body', 'Tronco: a lo largo'], ['#60.2', 'Tips: the height', 'Puntas: la altura'], ['#60.4', 'A noise bends them', 'Un ruido las tuerce'], ['#61.2', 'Divided by its size', 'Dividido por su tamaño']),
  ] },
  { id: 'belly', from: '#62', items: [
    kick('The light belly', 'La barriga clara'),
    P('#62', belly, { h: 46, params: { A: [0, ['#63.3', 1, 1.6]], B: [.45, ['#63.1', 1, 1]] } }),
    lines(['#63.2', 'Light back, dark belly', 'Lomo con luz, barriga en sombra'], ['#63.3', 'It makes up for the shade', 'Compensa la sombra'], ['#64.2', 'The same shader for the next one', 'El mismo shader para el siguiente']),
  ] },
  { id: 'see', from: '#66', items: [
    kick('Look at it', 'Míralo'),
    hub('animals', [['#67', 'drop:animals.glb'], ['#68', 'map'], ['#69', 'pattern'], ['#70', 'size'], ['#71', 'colors'], ['#72', 'belly'], ['#73', 'detail']]),
    lines(['#68.1', 'Where is it blue?', '¿Dónde es azul?'], ['#70.1', 'How many for a tiger?', '¿Cuántas para un tigre?'], ['#73.1', 'Without detail, plastic', 'Sin detalle, plástico']),
  ] },
  { id: 'try', from: '#76', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('animals-patterns', '#76'),
    lines(['#78', 'Long legs, short body', 'Patas largas, cuerpo corto'], ['#79', 'A mouse', 'Un ratón'], ['#80', 'A zebra', 'Una cebra'], ['#81.1', 'A stripe on the back', 'Una raya en el lomo'], ['#82', 'An animal from a cave', 'Un animal de una cueva'], ['#88.1', 'Which number, in each place?', '¿Qué número, en cada sitio?']),
  ] },
];
