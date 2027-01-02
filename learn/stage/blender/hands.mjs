// Stage of "Hands and feet": the arc of the knuckles, a finger that bends at its joints, rays that measure the flesh and light that goes through it.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}float bx(vec2 p,vec2 c,vec2 s,float r){vec2 q=abs(p-c)-s+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}float el(vec2 p,vec2 c,vec2 r){vec2 q=p-c;float a=length(q/r),b=length(q/(r*r));return a*(a-1.)/max(b,.001);}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}vec2 dr(float a){return vec2(cos(a),sin(a));}';
// A hand from the front. A: the knuckles go from a straight line to an arc. B: the thumb. C: the line at half of the hand and the arc.
const hand = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(.3,0.);vec3 c=bg(U);vec3 s=vec3(.74,.52,.4)*(.8+.16*smoothstep(-1.5,1.5,p.y));float d=bx(p,vec2(0.,-1.15),vec2(1.14,1.05),.35);float cr=10.;for(int i=0;i<4;i++){float f=float(i),x=-.86+f*.575;float y0=i==0?-.42:i==1?-.14:i==2?0.:-.12;float Ln=i==0?1.5:i==1?1.95:i==2?2.1:1.9;float y=mix(-.2,y0,A),l=mix(1.8,Ln,A);float tx=x+(f-1.7)*.1*A;d=min(d,sg(p,vec2(x,y-.5),vec2(tx,y+l-.25),.245));cr=min(cr,abs(p.y-(y+l*.44))+step(.24,abs(p.x-mix(x,tx,.44))));cr=min(cr,abs(p.y-(y+l*.74))+step(.24,abs(p.x-mix(x,tx,.74))));}vec2 t=vec2(1.15,-.95);float th=min(sg(p,vec2(.6,-1.75),t,.34),sg(p,t,vec2(1.75,-.15),.27));d=min(d,mix(9.,th,step(.01,B)));c=mix(c,s,step(d,0.));c=mix(c,s*.6,step(cr,.022)*step(d,0.));c=mix(c,vec3(1.,.5,.65),step(abs(p.y+.1+.0),.016)*step(abs(p.x),2.6)*C*(1.-A*.0)*step(1.2,abs(p.x)));float ar=abs(p.y-mix(-.2,-.02-.33*pow(p.x-.3,2.),A));c=mix(c,vec3(1.,.85,.5),step(ar,.03)*step(abs(p.x),1.15)*A);return raw(c);' };
// A finger from the side: three pieces. A: how much it bends. B: the three joints. C: it turns around its own center, and leaves the hand.
const bend = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(.3,.35);vec3 c=bg(U);vec3 s=vec3(.74,.52,.4);float w=.5+.5*sin(T*.9);float k=A*(.35+.65*w);vec2 a=vec2(-1.1,-.3);float g=1.571-.12;vec2 q=p;vec2 m=vec2(-1.1,1.05);float r=C*.9;vec2 z=q-m;q=m+vec2(z.x*cos(r)-z.y*sin(r),z.x*sin(r)+z.y*cos(r));vec2 b=a+dr(g-k*.62)*1.25;vec2 e=b+dr(g-k*(.62+1.05))*.85;vec2 f=e+dr(g-k*(.62+1.05+.6))*.6;float pl=sg(p,vec2(-1.1,-2.6),vec2(-1.1,-.42),.5);c=mix(c,s*.8,step(pl,0.));float d1=sg(q,a,b,.34),d2=sg(q,b,e,.29),d3=sg(q,e,f,.24);c=mix(c,s*.9,step(d1,0.));c=mix(c,s,step(d2,0.));c=mix(c,s*1.1,step(d3,0.));float j=min(abs(length(q-a)-.17),min(abs(length(q-b)-.17),abs(length(q-e)-.17)));c=mix(c,vec3(1.,.4,.6),step(j,.035)*B);float ce=min(abs(length(p-m)-.17),length(p-m)-.05);c=mix(c,vec3(1.,.85,.5),step(ce,.03)*C);return raw(c);' };
// Rays that go into the flesh: a finger and a palm, cut. A: the rays grow. B: the color that is stored. C: with a distance of one meter all reach the other wall.
const rays = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec3 s=vec3(.5,.24,.2);float d1=length(p-vec2(-2.35,0.))-.72,d2=bx(p,vec2(1.25,0.),vec2(2.1,1.45),1.1);float d=min(d1,d2);vec3 f1=mix(s,vec3(.95),B),f2=mix(s,vec3(.14),B*(1.-C));f2=mix(f2,vec3(.95),B*C);c=mix(c,f1,step(d1,0.));c=mix(c,f2,step(d2,0.));c=mix(c,vec3(.85,.6,.48),step(abs(d),.05));vec2 o1=vec2(-2.35,.72),o2=vec2(1.25,1.45);float mx=mix(1.9,6.,C);for(int i=0;i<5;i++){float an=-1.571+(float(i)-2.)*.36;vec2 v=dr(an);for(int j=0;j<2;j++){vec2 o=j==0?o1:o2;vec2 q=p-o;float l=dot(q,v);float e=abs(dot(q,vec2(-v.y,v.x)));float R=j==0?1.44*cos(an+1.571):2.9/max(cos(an+1.571),.1);float hit=step(R,mx);float len=min(R,mx)*A;vec3 k=mix(vec3(.5,.65,1.),vec3(1.,.5,.35),hit);c=mix(c,k,step(e,.022)*step(0.,l)*step(l,len)*(j==0?1.:step(d2,.0)));c=mix(c,k,step(length(p-o-v*len),.075)*A*(j==0?1.:step(d2,.06)));}}return raw(c);' };
// Light that goes through: a ball, a finger and a palm seen from above. A: the ball is lit. B: the light comes out on the other side.
const through = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float fl=.9+.1*sin(T*7.3)*sin(T*4.1);vec2 o=vec2(-.3,0.);vec3 fi=vec3(1.,.66,.28);float r=length(p-o);c+=fi*A*fl*.22/(r*r+.5);float d1=length(p-vec2(-2.5,0.))-.55,d2=bx(p,vec2(2.4,0.),vec2(.95,1.9),.7);float lr=(p.x-o.x);vec3 sk=vec3(.5,.34,.27);if(d1<0.){float dp=clamp((-p.x-1.95)/1.1,0.,1.);vec3 k=sk*.35+fi*A*fl*exp(-dp*5.)*.9;k+=vec3(1.,.2,.07)*A*B*fl*.85*smoothstep(0.,.6,dp);c=k;}if(d2<0.){float dp=clamp((p.x-1.45)/1.9,0.,1.);vec3 k=sk*.35+fi*A*fl*exp(-dp*7.)*.8;k+=vec3(1.,.2,.07)*A*B*fl*.75*exp(-dp*4.5)*smoothstep(0.,.15,dp);c=k;}float gl=step(d1,.9)*step(0.,d1)*smoothstep(-2.3,-3.,p.x);c+=vec3(1.,.2,.07)*A*B*fl*.35*gl*(1.-d1/.9);c=mix(c,mix(vec3(.13),mix(vec3(1.,.95,.8),fi,smoothstep(.2,.62,r)),A),step(r,.62));return raw(c);' };
// The foot from the side. A: the wedge. B: the arch. C: the toes.
const foot = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,.15);vec3 c=bg(U);float g=step(abs(p.y+1.62),.02);c=mix(c,vec3(.4,.42,.55),g);float top=mix(-.1,mix(-1.02,-.05,smoothstep(-2.2,.9,p.x)),A);float d=max(max(abs(p.x-.1)-2.4,-1.6-p.y),p.y-top);d=min(d,bx(p,vec2(1.5,.55),vec2(.62,1.5),.1)+ (1.-A)*9.);d=min(d,sg(p,vec2(2.1,-1.1),vec2(2.3,-1.15),.46));d=min(d,mix(9.,sg(p,vec2(-2.3,-1.3),vec2(-2.9,-1.33),.27),C));d=max(d,-mix(9.,el(p,vec2(.1,-1.75),vec2(1.35,.55)),step(.01,B))*step(.01,B)-(1.-B)*.5);vec3 s=vec3(.74,.52,.4);c=mix(c,s*(.75+.2*smoothstep(-1.6,1.,p.y)),step(d,0.));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Hands and feet', 'Manos y pies') },
    pic('hands-light', '#1'),
  ] },
  { id: 'gloves', from: '#2', items: [
    kick('Few measures', 'Pocas medidas'),
    pic('hands-poses', '#2'),
    lines(['#2.2', 'Equal, straight, stuck to the side', 'Iguales, rectos, pegados al lado'], ['#3', 'All the pieces follow a few measures', 'Todas las piezas siguen unas medidas']),
  ] },
  { id: 'measures', from: '#5', items: [
    kick('The measures of a hand', 'Las medidas de una mano'),
    P('#5', hand, { h: 46, params: { A: [0, ['#7.2', 1, 1.4]], B: [0, ['#8.1', 1, .4]], C: [0, ['#6.1', 1, .6], ['#7', 0, .5]] } }),
    lines(['#6', 'As long as the face', 'Como la cara'], ['#7.3', 'The knuckles make an arc', 'Los nudillos forman un arco'], ['#8.2', 'The thumb starts near the wrist', 'El pulgar sale cerca de la muñeca']),
  ] },
  { id: 'box', from: '#9', items: [
    kick('A hand from a box', 'Una mano desde una caja'),
    act('c37-palm', [['#11', 'box'], ['#13', 'cuts'], ['#15', 'fingers'], ['#18', 'lower'], ['#19', 'thumb'], ['#20', 'soft'], ['#22', 'look']]),
    table('1.3fr 1.5fr', [['#11', ['box', 'caja'], '0.076 × 0.024 × 0.09'], ['#15.1', 'I', '0.0015'], ['#16', 'E, S', ['three times', 'tres veces']], ['#19', 'R, Y', '-38']], { lit: true }),
  ] },
  { id: 'bend', from: '#24', items: [
    kick('Three pieces, three turns', 'Tres trozos, tres giros'),
    P('#24', bend, { h: 44, params: { A: [0, ['#25', 1, 1.2]], B: [0, ['#25.1~0.4', 1, .5]], C: [0] } }),
    lines(['#25', 'Not a curve', 'No es una curva'], ['#25.1', 'It turns at three places', 'Gira en tres sitios']),
  ] },
  { id: 'curl', from: '#26', items: [
    kick('Bend a finger', 'Doblar un dedo'),
    act('c37-curl', [['#26', 'pivot'], ['#27', 'joint0'], ['#31', 'joint1'], ['#31~0.6', 'joint2'], ['#31~0.9', 'look']]),
    table('1.4fr 1.3fr', [['#30', ['knuckle', 'nudillo'], '34°'], ['#31', ['second', 'segunda'], '38°'], ['#31~0.6', ['last', 'última'], '24°']], { lit: true }),
  ] },
  { id: 'axis', from: '#33', items: [
    kick('Around which point?', '¿Alrededor de qué punto?'),
    P('#33', bend, { h: 44, params: { A: [1], B: [1, ['#33.1', 0, .4], ['#34', 1, .4]], C: [0, ['#33.1', 1, 1], ['#34', 0, .8]] } }),
    lines(['#33.2', 'The base comes out of the hand', 'La base se sale de la mano'], ['#34.1', 'The second one bends the most', 'La segunda es la que más se dobla'], ['#35.2', 'The little finger closes the most', 'El meñique es el que más se cierra']),
  ] },
  { id: 'lines', from: '#36', items: [
    kick('Creases and pads', 'Pliegues y almohadillas'),
    act('c37-lines', [['#38', 'pads'], ['#39', 'palm'], ['#41', 'joints'], ['#42', 'back'], ['#44', 'look']]),
    table('1.2fr 1.6fr', [['#38', 'V', ['pads', 'almohadillas']], ['#39', 'Shift + C', ['creases', 'pliegues']], ['#42.1', 'V', ['tendons', 'tendones']]], { lit: true }),
  ] },
  { id: 'nails', from: '#46', items: [
    kick('The nails', 'Las uñas'),
    act('c37-nail', [['#47', 'box'], ['#49', 'cuts'], ['#50', 'curve'], ['#52', 'rest'], ['#54', 'look']]),
    table('1.3fr 1.5fr', [['#47', ['box', 'caja'], '0.0125 × 0.003 × 0.016'], ['#49', 'subdivide', ['twice', 'dos veces']], ['#50.1', 'Bend, Z', '-75°']], { lit: true }),
  ] },
  { id: 'wedge', from: '#56', items: [
    kick('The foot is a wedge', 'El pie es una cuña'),
    P('#56', foot, { h: 42, params: { A: [0, ['#57.1', 1, 1.2]], B: [0, ['#57.2', 1, .9]], C: [0, ['#57.2~0.7', 1, .6]] } }),
    lines(['#57.1', 'High at the ankle, low at the toes', 'Alto en el tobillo, bajo en los dedos'], ['#57.2', 'The arch does not touch the ground', 'El arco no toca el suelo']),
  ] },
  { id: 'foot', from: '#58', items: [
    kick('The foot', 'El pie'),
    act('c37-foot', [['#58', 'box'], ['#59', 'cuts'], ['#60', 'big'], ['#61', 'slope'], ['#62', 'ankle'], ['#63', 'toes'], ['#64', 'soft'], ['#66', 'look']]),
    table('1.2fr 1.5fr', [['#58', ['box', 'caja'], '0.09 × 0.2 × 0.06'], ['#59', 'Ctrl + R', ['4 and 3 cuts', '4 y 3 cortes']], ['#61.1', 'S, Z', '0.45'], ['#66.1', ['with boots', 'con botas'], ['no foot', 'sin pie']]], { lit: true }),
  ] },
  { id: 'light', from: '#67', items: [
    kick('Light between the fingers', 'Luz entre los dedos'),
    P('#67', through, { h: 44, params: { A: [0, ['#68', 1, .8]], B: [0, ['#68.2', 1, 1.6]] } }),
    lines(['#68.1', 'The fingers, red. The palm, dark', 'Los dedos, rojos. La palma, no'], ['#68.3', 'It comes out where there is little', 'Sale donde hay poca carne'], ['#69.1', 'Blender measures it, once', 'Blender la mide, una vez']),
  ] },
  { id: 'store', from: '#70', items: [
    kick('Store the thickness', 'Guardar el grosor'),
    act('c37-thick', [['#71', 'shading'], ['#72', 'node'], ['#72.1', 'inside'], ['#73', 'invert'], ['#73.1', 'wire'], ['#74', 'layout'], ['#74~0.6', 'bake'], ['#74~0.9', 'done']]),
    table('1.5fr 1.2fr', [['#72', 'Ambient Occlusion', 'Inside'], ['#72.1', 'Distance', '0.03'], ['#73', 'Invert Color', ['thin is white', 'fino, blanco']], ['#74', 'Bake', 'Emission']], { lit: true }),
  ] },
  { id: 'rays', from: '#76', items: [
    kick('Rays into the flesh', 'Rayos dentro de la carne'),
    P('#76', rays, { h: 44, params: { A: [0, ['#76.1', 1, 1.6]], B: [0, ['#76.4', 1, .8]], C: [0, ['#77.4', 1, 1]] } }),
    lines(['#76.4', 'They hit soon: thin', 'Chocan pronto: fina'], ['#77.3', '3 centimeters tell them apart', '3 centímetros los distinguen'], ['#77.4', 'One meter: all the same', 'Un metro: todo igual']),
  ] },
  { id: 'behind', from: '#79', items: [
    kick('Which side is behind?', '¿Qué lado está detrás?'),
    P('#79', through, { h: 44, params: { A: [1], B: [0, ['#80.3', 1, 1]] } }),
    lines(['#80.2', 'dot(n, dir) is negative', 'dot(n, dir) es negativo'], ['#81.2', 'Twice as far, a quarter', 'Al doble, la cuarta parte'], ['#82.3', 'An approximation, very cheap', 'Una aproximación muy barata']),
  ] },
  { id: 'see', from: '#83', items: [
    kick('Look at it', 'Míralo'),
    hub('hands', [['#84', 'drop:hands.glb'], ['#85', 'turn'], ['#86', 'through'], ['#87', 'thick'], ['#88', 'back'], ['#89', 'color']]),
    lines(['#86.1', 'Without it, it looks like wood', 'Sin ella, parece madera'], ['#87.1', 'Blue: a lot. Orange: little', 'Azul: mucha. Naranja: poca'], ['#89.1', 'Why does blue not pass?', '¿Por qué no pasa el azul?']),
  ] },
  { id: 'try', from: '#92', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#92', hand, { h: 44, params: { A: [1], B: [1], C: [0] } }),
    lines(['#93', 'Hold a cup', 'Coger una taza'], ['#94', 'The hand of a child', 'La mano de un niño'], ['#95', 'Green light: what creature?', 'Luz verde: ¿qué criatura?'], ['#96', 'A ball that goes on and off', 'Una bola que se enciende y se apaga'], ['#104', 'And a tree leaf?', '¿Y una hoja de árbol?']),
  ] },
];
