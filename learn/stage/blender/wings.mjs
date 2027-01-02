// Stage of "Wings, horns and hooves": an arm that opens, a fan of feathers, rows that cover each other, a ring repeated into a spiral, a wing that arrives late, light through a feather and antlers that grow.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-mix(ra,rb,h);}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}vec4 fe(vec2 q,float l,float w){float u=q.y/l;float v=q.x/w;float e=.22+.78*sin(clamp(u*.86+.12,0.,1.)*3.1416);if(u<0.||u>1.||abs(v)>e)return vec4(0.);float b=.5+.5*sin(u*60.-abs(v)*11.);vec3 c=vec3(.80,.74,.64)*(.55+.45*u)*(.85+.18*b);c=mix(c,vec3(.95,.9,.8),step(abs(v),.07));c*=1.-.45*smoothstep(e-.16,e,abs(v));return vec4(c,1.);}';
// An arm seen from the front. A: 0 closed, 1 open in an S. B: a straight arm in red.
const arm = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 q=vec2(abs(p.x),p.y);c=mix(c,vec3(.45,.42,.4),step(length((q-vec2(0.,-.9))*vec2(1.,.75))-.75,0.));vec2 s=vec2(.55,-.3),e=mix(vec2(.75,-1.35),vec2(1.55,.75),A),w=mix(vec2(.95,-.6),vec2(2.75,.55),A),h=mix(vec2(1.05,-1.9),vec2(3.55,1.9),A);if(B>.01){e=mix(e,vec2(1.55,.5),B);w=mix(w,vec2(2.55,1.3),B);h=mix(h,vec2(3.55,2.1),B);}vec3 b=mix(vec3(.3,.75,.6),vec3(.95,.35,.4),B);float d=sg(q,s,e,.16,.13);c=mix(c,b,step(d,0.));d=sg(q,e,w,.13,.1);c=mix(c,b*.85,step(d,0.));d=sg(q,w,h,.1,.05);c=mix(c,b*.7,step(d,0.));float j=min(min(length(q-s),length(q-e)),length(q-w))-.17;c=mix(c,vec3(1.,.95,.85),step(j,0.));return raw(c);' };
// Feathers along a bone. A: how open the fan is. B: how wide each feather is. C: second row, D: third row.
const fan = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(3.1,1.9);vec3 c=bg(U);for(int r=0;r<3;r++){float R=float(r);float on=r==0?1.:(r==1?C:D);if(on<.01)continue;float n=r==2?18.:11.;float l=(r==0?3.4:(r==1?2.25:1.5))*on;vec3 tn=r==0?vec3(1.):(r==1?vec3(.82,.72,.6):vec3(.62,.5,.4));for(int i=0;i<18;i++){float k=float(i);if(k>=n)break;float t=k/(n-1.);vec2 o=vec2(t*3.9,t*.25);vec4 f=fe(rt(-t*1.22*A)*(p-o),l*(1.-.26*t),(r==2?.2:.27)*B);c=mix(c,f.rgb*tn,f.a);}}float d=sg(p,vec2(-.1,-.02),vec2(4.,.24),.13,.07);c=mix(c,vec3(.3,.75,.6),step(d,0.)*(1.-.0*D));return raw(c);' };
// One ring repeated. A: degrees of turn. B: scale of each step. C: how many.
const coil = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)-vec2(2.1*smoothstep(0.,3.,A)-.9*smoothstep(5.,14.,A),mix(-2.1,-.3,smoothstep(4.,14.,A)));p*=mix(1.45,.82,smoothstep(4.,14.,A));vec3 c=bg(U);vec2 o=vec2(0.);float a=0.,s=1.;for(int i=0;i<34;i++){if(float(i)>=C)break;vec2 q=rt(-a)*(p-o);vec2 b=abs(q)-vec2(.55,.155)*s;float d=max(b.x,b.y);if(d<0.)c=mix(vec3(.72,.56,.38),vec3(.36,.25,.15),step(-.035*s,d))*(.72+.45*(q.x/(.55*s)*-.5+.5));o+=rt(a)*vec2(0.,.33*s);a-=A*.01745;s*=B;}return raw(c);' };
// A wing that beats, seen from the front. A: the delay of the tip. B: how much it moves.
const beat = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 q=vec2(abs(p.x),p.y);c=mix(c,vec3(.5,.47,.43),step(length((q-vec2(0.,-.7))*vec2(1.,.8))-.6,0.));vec2 o=vec2(.45,-.35);for(int i=0;i<22;i++){float t=float(i)/21.;float an=.28+B*.62*sin(T*3.-t*1.7*A)*(.55+.45*t);vec2 n=o+.15*vec2(cos(an),sin(an));float an2=.28+B*.62*sin(T*3.-(t+.05)*1.7*A)*(.55+.45*t);vec2 a=vec2(.45,-.35)+3.*t*vec2(cos(an),sin(an));vec2 b=a+.16*vec2(cos(an2),sin(an2));float d=sg(q,a,b,.15*(1.-.7*t),.15*(1.-.7*t));c=mix(c,mix(vec3(.3,.75,.6),vec3(1.,.5,.62),t),step(d,0.));}c=mix(c,vec3(1.,.95,.85),step(length(q-o)-.14,0.));return raw(c);' };
// A big feather. A: the sun goes behind it. B: light that crosses.
const glow = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 s=vec2(mix(-3.,.5,A),1.1);float h=length(p-s);c+=vec3(1.,.75,.4)*(.16/(h*h+.12));vec2 q=rt(-.95)*(p-vec2(-3.,-1.6));vec4 f=fe(q,6.6,1.35);if(f.a>.5){float sh=mix(1.,.28,A);vec3 col=f.rgb*sh;float shaft=step(abs(q.x),.10);col=mix(col,f.rgb*.12,shaft*A);col+=vec3(.95,.62,.3)*B*A*(1.-shaft)*exp(-h*h*.16)*.95*f.rgb;c=col;}return raw(c);' };
// Antlers by distance. A: how far the growth has gone. B: shows the distance as a color.
const grow = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 q=vec2(abs(p.x),p.y);float best=9.,bu=0.;vec2 a[8];vec2 b[8];vec2 u[8];a[0]=vec2(.25,-1.9);b[0]=vec2(.75,-.9);u[0]=vec2(0.,.25);a[1]=b[0];b[1]=vec2(1.35,.2);u[1]=vec2(.25,.52);a[2]=b[1];b[2]=vec2(1.25,1.2);u[2]=vec2(.52,.76);a[3]=b[2];b[3]=vec2(.9,2.1);u[3]=vec2(.76,1.);a[4]=vec2(.42,-1.55);b[4]=vec2(.2,-.5);u[4]=vec2(.09,.36);a[5]=vec2(1.,-.45);b[5]=vec2(1.95,.25);u[5]=vec2(.36,.64);a[6]=b[1];b[6]=vec2(2.3,1.1);u[6]=vec2(.52,.84);a[7]=b[2];b[7]=vec2(1.85,2.);u[7]=vec2(.76,1.);for(int i=0;i<8;i++){vec2 d=b[i]-a[i];float h=clamp(dot(q-a[i],d)/dot(d,d),0.,1.);float un=mix(u[i].x,u[i].y,h);float w=.2*(1.-.62*un);float tip=i>2?1.-.85*h:1.;float g=smoothstep(un,un+.16,A*1.17);float e=length(q-a[i]-d*h)-w*tip*g;if(g>.03&&e<best){best=e;bu=un;}}if(best<0.){vec3 k=mix(vec3(.45,.32,.19),vec3(.8,.7,.52),smoothstep(.55,1.,bu));k=mix(k,mix(vec3(.2,.35,.9),vec3(1.,.35,.45),bu),B);c=k*(.7+.3*clamp(-best*9.,0.,1.));}c=mix(c,vec3(.5,.27,.13),step(length((p-vec2(0.,-2.35))*vec2(.75,1.))-.62,0.));return raw(c);' };
// A hoof from the side. A: the top tilts and goes back. B: one toe or two (from the front).
const hoof = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);c=mix(c,vec3(.16,.2,.1),step(p.y,-1.6));float y=(p.y+1.6)/1.9;vec2 q=p+vec2(1.9*B,0.);float lean=A*.75*y;float l=-1.15+.28*y*A+lean,r=1.15-.28*y*A+lean*.55;float top=1.-A*.3*smoothstep(-1.,1.3,q.x);if(y>0.&&y<top&&q.x>l&&q.x<r)c=vec3(.34,.27,.21)*(.75+.35*(1.-(q.x-l)/(r-l)))*(1.-.25*step(.93,sin(y*26.)));float d=sg(q,vec2(.35+lean*.0+.3*A,.25),vec2(.3+1.5*A,2.9),.62,.5);if(y>top)c=mix(c,vec3(.72,.68,.62),step(d,0.));if(B>.5){vec2 w=vec2(abs(p.x-2.1),p.y);float e=sg(w,vec2(.42,-1.25),vec2(.3,-.1),.34,.24);c=mix(c,vec3(.34,.27,.21),step(e,0.)*step(.05,w.x)*step(-1.6,p.y));float m=sg(w,vec2(.26,.1),vec2(.2,2.9),.3,.3);c=mix(c,vec3(.58,.32,.16),step(m,0.)*step(.0,p.y));}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Wings, horns and hooves', 'Alas, cuernos y cascos') },
    pic('wings-all', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('They do not come out of that body', 'No salen de ese cuerpo'),
    P('#2', fan, { h: 46, params: { A: [0, ['#3.1', 1, 1.6]], B: [1], C: [0, ['#3.2', 1, 1]], D: [0, ['#3.2', 1, 1.6]] } }),
    lines(['#3.1', 'A root, a way to grow, a job', 'Una raíz, una forma de crecer, un trabajo'], ['#3.2', 'Then the shape comes', 'Entonces sale la forma']),
  ] },
  { id: 'ask', from: '#5', items: [
    kick('Horn or antler?', '¿Cuerno o cuerna?'),
    table('1fr 1.4fr 1.4fr', [['#6', '', ['horn', 'cuerno'], ['antler', 'cuerna']], ['#6.1', ['falls off', 'se cae'], ['never', 'nunca'], ['every year', 'cada año']], ['#6.3', ['it has', 'tiene'], ['rings', 'anillos'], ['branches', 'ramas']]], { lit: true }),
    lines(['#7.1', 'The wing, behind the shoulder', 'El ala, detrás del hombro']),
  ] },
  { id: 'arm', from: '#8', items: [
    kick('The wing is an arm', 'El ala es un brazo'),
    act('c48-arm', [['#11', 'edit']]),
    table('1fr 1.5fr', [['#12', ['tip', 'punta'], ['out and up', 'fuera y arriba']], ['#13', ['wrist', 'muñeca'], ['the same', 'lo mismo']], ['#14', ['elbow', 'codo'], ['a bit less', 'un poco menos']]], { lit: true }),
  ] },
  { id: 'bend', from: '#16', items: [
    kick('Never straight', 'Nunca recto'),
    P('#16', arm, { h: 46, params: { A: [1], B: [0, ['#16.1', 1, .8], ['#16.2', 0, 1.2]] } }),
    lines(['#16.2', 'Elbow back, wrist forward', 'Codo atrás, muñeca delante'], ['#17.3', 'As long as the body, or more', 'Tan larga como el cuerpo, o más']),
  ] },
  { id: 'fan', from: '#18', items: [
    kick('A fan of feathers', 'Un abanico de plumas'),
    act('c48-fan', [['#21', 'array'], ['#23', 'turn'], ['#24', 'size'], ['#24.1', 'look']]),
    table('1.4fr 1fr', [['#21.1', 'Count', '11'], ['#22', 'Translation X', '0.07'], ['#23', 'Rotation Z', '-7'], ['#24', 'Scale', '0.97']], { lit: true }),
  ] },
  { id: 'cover', from: '#26', items: [
    kick('Each one covers the next', 'Cada una tapa a la siguiente'),
    P('#26', fan, { h: 46, params: { A: [.15, ['#27.1', 1.25, 1.6]], B: [.45, ['#26.2', 1, 1.2]], C: [0], D: [0] } }),
    lines(['#26.2', '7 cm apart, 12 cm wide', '7 cm de separación, 12 de ancho'], ['#27.1', 'The hand pushes', 'La mano empuja'], ['#27.2', 'The forearm holds', 'El antebrazo sostiene']),
  ] },
  { id: 'rows', from: '#28', items: [
    kick('Three rows', 'Tres filas'),
    act('c48-rows', [['#30', 'second'], ['#32', 'third'], ['#33', 'count'], ['#34~.8', 'look']]),
    table('1.2fr 1.5fr', [['#30', 'Shift + D', ['a copy', 'una copia']], ['#31', 'S  Y  0.66', ['shorter', 'más corta']], ['#31.1', 'G  Z  0.012', ['higher', 'más arriba']], ['#33', 'Count 18', ['closer', 'más juntas']]], { lit: true }),
  ] },
  { id: 'sum', from: '#36', items: [
    kick('The same total turn', 'El mismo giro en total'),
    P('#36', fan, { h: 46, params: { A: [1], B: [1], C: [0, ['#36', 1, .8]], D: [0, ['#36.4', 1, .8]] } }),
    lines(['#36.2', '10 × 7 = 70', '10 × 7 = 70'], ['#36.4', '17 × 4.3 = 73', '17 × 4.3 = 73'], ['#37.1', 'One fan for each bone', 'Un abanico para cada hueso'], ['#38.1', 'Small feathers on the bone', 'Plumas pequeñas en el hueso']),
  ] },
  { id: 'antler', from: '#39', items: [
    kick('Branches of a branch', 'Ramas de una rama'),
    act('c48-antler', [['#41', 'skin'], ['#42', 'thin'], ['#43', 'tines'], ['#46', 'crown'], ['#46.1~.7', 'look']]),
    table('1fr 1.5fr', [['#42', 'Ctrl + A', ['thickness', 'grosor']], ['#43.1', 'E  E', ['a tine', 'una punta']], ['#46.1', 'E  E', ['the crown', 'la corona']]], { lit: true }),
  ] },
  { id: 'deer', from: '#48', items: [
    kick('Forward, then up', 'Hacia delante y hacia arriba'),
    pic('wings-grow', '#48'),
    lines(['#48.3', 'The big branch goes back and returns', 'La rama grande va atrás y vuelve'], ['#49.1', 'One, and Mirror', 'Una, y Mirror'], ['#49.2', 'Move one tine', 'Mueve una punta']),
  ] },
  { id: 'spiral', from: '#50', items: [
    kick('One rule, repeated', 'Una regla, repetida'),
    act('c48-spiral', [['#52', 'ring'], ['#53', 'array'], ['#54', 'up'], ['#55', 'turn'], ['#56', 'size'], ['#57', 'side']]),
    table('1.3fr 1.3fr', [['#54', 'Translation Z', ['a column', 'una columna']], ['#55', 'Rotation X', ['a circle', 'un círculo']], ['#56', 'Scale', ['a spiral', 'una espiral']]], { lit: true }),
  ] },
  { id: 'coil', from: '#59', items: [
    kick('Each copy, from the one before', 'Cada copia, desde la anterior'),
    P('#59', coil, { h: 46, params: { A: [0, ['#59.2', 14, 2], ['#60.2', 3, 1.4], ['#60.3', 0, 1], ['#61', 14, 1.4]], B: [1, ['#59.3', .965, 1.6]], C: [1, ['#59.1', 34, 1.6]] } }),
    lines(['#59.3', 'The changes add up', 'Los cambios se acumulan'], ['#60.2', '3 degrees: a goat', '3 grados: una cabra'], ['#60.3', '0 degrees: a straight one', '0 grados: uno recto'], ['#61.1', 'You want to see the rings', 'Quieres ver los anillos']),
  ] },
  { id: 'hoof', from: '#62', items: [
    kick('Two kinds of hoof', 'Dos clases de casco'),
    act('c48-hoof', [['#63', 'cylinder'], ['#64', 'top'], ['#67', 'sole'], ['#68.1', 'look']]),
    table('1.2fr 1.5fr', [['#65', 'S  0.76', ['narrow top', 'arriba, estrecho']], ['#66', 'R  X  -18', ['tilted', 'inclinado']], ['#67.1', 'I  0.01', ['the edge', 'el borde']]], { lit: true }),
  ] },
  { id: 'toes', from: '#70', items: [
    kick('One toe or two', 'Un dedo o dos'),
    P('#70', hoof, { h: 46, params: { A: [1, ['#71.2', 0, .8], ['#71.2~.8', 1, .6]], B: [1, ['#71', 0, 1]] } }),
    lines(['#70.2', 'The deer: two narrow ones', 'El ciervo: dos estrechos'], ['#71.1', 'The same line as the bone', 'La misma línea que el hueso']),
  ] },
  { id: 'beat', from: '#72', items: [
    kick('A turn around the shoulder', 'Una vuelta alrededor del hombro'),
    P('#72', beat, { h: 46, params: { A: [0, ['#74.3', 1, 1.2]], B: [0, ['#73.2', 1, 1]] } }),
    lines(['#73.3', 'Each side, the other way', 'Cada lado, al revés'], ['#74.3', 'time - distance', 'tiempo - distancia']),
  ] },
  { id: 'glow', from: '#75', items: [
    kick('Light through the feather', 'Luz a través de la pluma'),
    P('#75', glow, { h: 46, params: { A: [0, ['#75.2', 1, 1.4]], B: [0, ['#75.2~.5', 1, 1.2]] } }),
    lines(['#75.2', 'The sun, behind', 'El sol, detrás'], ['#75.3', 'The shaft stays dark', 'El raquis queda oscuro']),
  ] },
  { id: 'grow', from: '#76', items: [
    kick('It knows how far it is', 'Sabe a qué distancia está'),
    P('#76', grow, { h: 46, params: { A: [1, ['#76.2', .12, .7], ['#76.2~.4', 1, 3.4]], B: [0, ['#76.1', 1, .7], ['#76.3', 0, .8]] } }),
    lines(['#76.1', 'Blue near, pink far', 'Azul cerca, rosa lejos'], ['#76.3', 'The tips, last', 'Las puntas, al final'], ['#77.3', 'To decide, bones', 'Para decidir, huesos']),
  ] },
  { id: 'normal', from: '#78', items: [
    kick('Turn the point and the normal', 'Gira el punto y la normal'),
    pic('wings-beat', '#78'),
    lines(['#79.2', 'Along the axis: no change', 'A lo largo del eje: no cambia'], ['#79.3', 'The rest: cos and sin', 'El resto: cos y sin'], ['#80.2', 'Without it, the old light', 'Sin eso, la luz de antes']),
  ] },
  { id: 'see', from: '#82', items: [
    kick('Look at it', 'Míralo'),
    hub('wings', [['#83', 'drop:wings.glb'], ['#84', 'flap'], ['#85', 'raise'], ['#86', 'glow'], ['#87', 'gleam'], ['#88', 'grow'], ['#89', 'rings']]),
    lines(['#84.1', 'Shoulder or tip?', '¿El hombro o la punta?'], ['#87.1', 'Which bird?', '¿Qué ave?'], ['#88.1', 'The tips, last', 'Las puntas, al final']),
  ] },
  { id: 'try', from: '#93', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#93', coil, { h: 42, params: { A: [14, ['#96', 5, 1.6], ['#100', 14, 1.6]], B: [.965], C: [34] } }),
    lines(['#95', 'A bat wing', 'Un ala de murciélago'], ['#96', 'An antelope horn', 'Un cuerno de antílope'], ['#97', 'A horse with antlers', 'Un caballo con cuerna'], ['#98', 'One wing, late', 'Un ala, retrasada'], ['#99', 'Frost', 'Escarcha']),
  ] },
];
