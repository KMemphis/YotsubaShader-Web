// Stage of "Four-legged animals": where the heel is, the same thirteen points in three bodies, a direction that fits in a color, strands made with an average, and the shine of a thread.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}';
// The same points in three bodies, seen from the side: person on all fours, horse, big cat. [forward, up]
const MAN = { nose: [-.66, .66], poll: [-.47, .8], neck: [-.24, .8], back: [.14, .9], croup: [.5, .92], hip: [.52, .84], knee: [.36, .46], heel: [.58, .09], toe: [.4, .03], shoulder: [-.22, .74], elbow: [-.18, .45], wrist: [-.22, .11], hand: [-.37, .03] };
const HORSE = { nose: [-.78, 1.05], poll: [-.54, 1.31], neck: [-.05, .84], back: [.37, .81], croup: [.62, .88], hip: [.7, .81], knee: [.54, .65], heel: [.78, .37], toe: [.69, .04], shoulder: [-.14, .73], elbow: [.02, .6], wrist: [-.01, .33], hand: [-.05, .04] };
const CAT = { nose: [-.64, .87], poll: [-.4, .93], neck: [-.02, .7], back: [.46, .59], croup: [.86, .65], hip: [.88, .7], knee: [.66, .5], heel: [.95, .25], toe: [.82, .04], shoulder: [-.15, .63], elbow: [.06, .49], wrist: [.02, .17], hand: [-.08, .04] };
const v2 = (q) => `vec2(${q[0].toFixed(3)},${q[1].toFixed(3)})`;
const pts = Object.keys(MAN).map((n) => `vec2 ${n}=mix(mix(${v2(MAN[n])},${v2(HORSE[n])},clamp(A,0.,1.)),${v2(CAT[n])},clamp(A-1.,0.,1.));`).join('');
const bone = (a, b, r) => `d=min(d,sg(p,${a},${b},${r}));`;
// A: 0 person, 1 horse, 2 cat. B: the heel is lit. C: the knee. D: the wrist. E: the volume.
const body = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(3.2,2.);p+=vec2(.07,.62);vec3 c=mix(bg(U),vec3(.14,.14,.2),step(p.y,0.));' + pts
  + 'float k=E;float v=min(min(sg(p,neck,back,.16),sg(p,back,croup,.15)),min(sg(p,neck,poll,.085),sg(p,poll,nose,.065)));v=min(v,min(sg(p,hip,knee,.10),sg(p,shoulder,elbow,.085)));v=min(v,min(sg(p,knee,heel,.045),sg(p,elbow,wrist,.04)));v=min(v,min(sg(p,heel,toe,.03),sg(p,wrist,hand,.03)));c=mix(c,vec3(.34,.24,.2),step(v,0.)*k);'
  + 'float d=9.;' + bone('nose', 'poll', '.014') + bone('poll', 'neck', '.014') + bone('neck', 'back', '.014') + bone('back', 'croup', '.014') + bone('croup', 'hip', '.014') + bone('hip', 'knee', '.014') + bone('knee', 'heel', '.014') + bone('heel', 'toe', '.014') + bone('neck', 'shoulder', '.014') + bone('shoulder', 'elbow', '.014') + bone('elbow', 'wrist', '.014') + bone('wrist', 'hand', '.014')
  + 'c=mix(c,vec3(.9,.86,.76),step(d,0.));c=mix(c,vec3(1.,.42,.62),step(length(p-heel),.062)*B);c=mix(c,vec3(.25,.85,1.),step(length(p-knee),.062)*C);c=mix(c,vec3(1.,.8,.3),step(length(p-wrist),.062)*D);return raw(c);' };
// One leg. A: 0 the sole on the ground, 1 on tiptoe, 2 the foot is half a meter long.
const tip = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(.2,2.1);vec3 c=mix(bg(U),vec3(.15,.15,.21),step(p.y,0.));float t=clamp(A,0.,1.),l=clamp(A-1.,0.,1.);vec2 toe=vec2(-.5,.14);float a=mix(.12,1.25,t);float len=mix(.95,1.75,l);vec2 heel=toe+vec2(cos(a),sin(a))*len;vec2 knee=heel+vec2(mix(-.25,-.85,l),mix(1.75,1.15,l));vec2 hip=vec2(mix(.1,.35,l),knee.y+mix(1.6,.9,l));float d=min(sg(p,hip,knee,.34),min(sg(p,knee,heel,.21),sg(p,heel,toe,.14)));c=mix(c,vec3(.72,.5,.38),step(d,0.));c=mix(c,vec3(.25,.85,1.),step(length(p-knee),.17));c=mix(c,vec3(1.,.42,.62),step(length(p-heel),.17));c=mix(c,vec3(1.,.42,.62),step(abs(p.x-heel.x-.75),.025)*step(0.,p.y)*step(p.y,heel.y));return raw(c);' };
// A direction becomes a color. A: the angle, in radians. B: the field of short hairs.
const dir = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec2 d=vec2(cos(A),sin(A));vec3 col=pow(vec3(.5,d.y*.5+.5,-d.x*.5+.5),vec3(.6));vec3 c=bg(U);if(p.x<0.){vec2 q=p+vec2(2.,0.);c=mix(c,vec3(.13,.13,.2),step(length(q),1.75));float s=sg(q,-d*1.2,d*1.2,.07);vec2 n=vec2(-d.y,d.x);s=min(s,min(sg(q,d*1.2,d*.75+n*.35,.07),sg(q,d*1.2,d*.75-n*.35,.07)));c=mix(c,vec3(.95,.92,.85),step(s,0.));}else{c=mix(c,col,step(max(abs(p.x-2.),abs(p.y)),1.6));}return raw(c);' };
// Dots that become strands. A: how far each pixel looks along the hair. B: the direction turns.
const comb = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float a=-.35+B*(.7*sin(p.x*.6)+.3*p.y);vec2 d=vec2(cos(a),sin(a));float s=0.;for(int i=0;i<15;i++){float k=(float(i)-7.)*.085*A;s+=ns((p+d*k)*13.);}s/=15.;s=clamp((s-.5)*mix(1.,2.6,A)+.5,0.,1.);vec3 c=mix(vec3(.16,.07,.035),vec3(.82,.47,.22),s);if(B<.01&&A>.01){vec2 q=p-vec2(.2,.1);float l=sg(q,-d*.6*A,d*.6*A,.0);for(int i=0;i<9;i++){vec2 o=d*(float(i)-4.)*.15*A;c=mix(c,vec3(.3,.9,1.),step(length(q-o),.05));}}return raw(c);' };
// A ball and a thread under the same light. A: the light goes from left to right.
const shine = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec3 l=normalize(vec3(mix(-.9,.9,A),.55,.9)),e=vec3(0.,0.,1.),h=normalize(l+e);vec2 q=(p+vec2(2.,0.))/1.5;float r=dot(q,q);if(r<1.){vec3 n=vec3(q,sqrt(1.-r));c=vec3(.5,.25,.12)*(.2+.9*max(dot(n,l),0.))+vec3(1.,.9,.75)*pow(max(dot(n,h),0.),60.);}vec2 w=(p-vec2(2.,0.))/1.5;float R=dot(w,w);if(R<1.){vec3 n=vec3(w,sqrt(1.-R));vec3 t=normalize(vec3(0.,1.,0.)-n*n.y+vec3(.0001));float st=.7+.6*ns(vec2(atan(w.x,n.z)*26.,w.y*1.5));t=normalize(t+n*(st-1.)*.35);float k=dot(t,h);float s=pow(sqrt(max(1.-k*k,0.)),60.);c=vec3(.5,.25,.12)*st*(.2+.9*max(dot(n,l),0.))+vec3(1.,.85,.65)*s*max(dot(n,l),0.)*.8;}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Horse and big cat', 'Caballo y felino grande') },
    pic('quads-two', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('That knee is not a knee', 'Esa rodilla no es una rodilla'),
    P('#2', body, { h: 46, params: { A: [1], B: [0, ['#3', 1, .5]], C: [0], D: [0], E: [1, ['#3', .6, .8]] } }),
    lines(['#3.1', 'It is the heel', 'Es el talón'], ['#3.2', 'The pieces are the ones you know', 'Las piezas son las que ya conoces']),
  ] },
  { id: 'heel', from: '#5', items: [
    kick('Where is the heel?', '¿Dónde está el talón?'),
    P('#5', tip, { h: 46, params: { A: [0, ['#6.1', 1, 1.2], ['#6.2', 2, 1.6]] } }),
    lines(['#6.1', 'On tiptoe, the heel goes up', 'De puntillas, el talón sube'], ['#6.3', 'As high as a knee', 'A la altura de una rodilla'], ['#6.4', 'A horse stands like this all day', 'Así está un caballo todo el día']),
  ] },
  { id: 'pieces', from: '#7', items: [
    kick('The same pieces', 'Las mismas piezas'),
    P('#7', body, { h: 46, params: { A: [1, ['#9', 0, 1.2], ['#9.1', 1, 1]], B: [1], C: [0, ['#7.1', 1, .4]], D: [0, ['#8.2', 1, .4]], E: [.6] } }),
    lines(['#7.1', 'The knee, next to the belly', 'La rodilla, junto a la barriga'], ['#8.2', 'In front, the wrist', 'Delante, la muñeca'], ['#9.1', 'What changes is the length', 'Cambia lo que mide cada una']),
  ] },
  { id: 'move', from: '#10', items: [
    kick('From person to horse', 'De persona a caballo'),
    act('c44-legs', [['#14', 'back'], ['#15', 'heel'], ['#17', 'hand'], ['#18', 'neck']]),
    table('1.1fr 1.7fr', [['#14', ['hip', 'cadera'], ['to the rump', 'a la grupa']], ['#15', ['heel', 'talón'], ['to the hock', 'al corvejón']], ['#17', ['wrist', 'muñeca'], ['up, over the hoof', 'arriba, sobre el casco']]], { lit: true }),
  ] },
  { id: 'side', from: '#20', items: [
    kick('From the side', 'De lado'),
    P('#20', body, { h: 46, params: { A: [0, ['#21', 1, 1.8]], B: [1], C: [1], D: [1], E: [1, ['#21', .5, .8]] } }),
    lines(['#20.1', 'You recognize it by its profile', 'Se reconoce de perfil'], ['#21.1', 'The skeleton is the same', 'El esqueleto es el mismo']),
  ] },
  { id: 'skin', from: '#22', items: [
    kick('Where the strength is', 'Dónde está la fuerza'),
    act('c44-skin', [['#23', 'skin'], ['#25', 'trunk'], ['#26', 'limbs'], ['#28', 'look']]),
    table('1.3fr 1.5fr', [['#25', ['trunk, rump', 'tronco, grupa'], ['thick', 'gruesos']], ['#26', ['wrist, heel', 'muñeca, talón'], ['thin', 'finos']], ['#29.2', ['withers', 'cruz'], ['2.5 heads', '2,5 cabezas']]], { lit: true }),
  ] },
  { id: 'cat', from: '#30', items: [
    kick('Another animal', 'Otro animal'),
    act('c44-cat', [['#33', 'back'], ['#34', 'neck'], ['#35', 'heel'], ['#36', 'hand']]),
    table('1fr 1.8fr', [['#33', ['back', 'espalda'], ['lower and longer', 'más baja y más larga']], ['#34', ['neck', 'cuello'], ['short', 'corto']], ['#35', ['heel', 'talón'], ['lower, more bent', 'más bajo, más doblado']]], { lit: true }),
  ] },
  { id: 'how', from: '#38', items: [
    kick('First, how it moves', 'Primero, cómo se mueve'),
    P('#38', body, { h: 46, params: { A: [1, ['#38.3', 2, 1.4]], B: [1], C: [1], D: [0], E: [1] } }),
    lines(['#38.1', 'It runs for hours: straight legs', 'Corre horas: patas rectas'], ['#38.3', 'It jumps once: bent legs', 'Salta una vez: patas dobladas']),
  ] },
  { id: 'muscle', from: '#39', items: [
    kick('Muscles that catch the light', 'Músculos que atrapan la luz'),
    act('c44-muscle', [['#42', 'blade'], ['#43', 'groove'], ['#44', 'rump'], ['#45', 'hock'], ['#46', 'smooth']]),
    table('1.2fr 1.4fr', [['#42', ['shoulder', 'hombro'], 'Clay Strips'], ['#43', ['groove', 'surco'], 'Crease Polish'], ['#46', ['a shadow, not a cut', 'una sombra, no un corte'], 'Shift']], { lit: true }),
  ] },
  { id: 'dir', from: '#48', items: [
    kick('A direction in a color', 'Una dirección en un color'),
    P('#48', dir, { h: 46, params: { A: [-.35, ['#50', -1.57, 1.4], ['#51', 1.2, 2], ['#51.3', -.35, 1.6]] } }),
    lines(['#49.3', 'Back and down', 'Hacia atrás y hacia abajo'], ['#50.1', 'A hair is a thread', 'Un pelo es un hilo'], ['#51.3', 'Divide by two, add one half', 'Divide entre dos, suma un medio']),
  ] },
  { id: 'paint', from: '#52', items: [
    kick('Paint the direction', 'Pinta la dirección'),
    act('c44-comb', [['#52', 'mode'], ['#53', 'trunk'], ['#54', 'legs'], ['#55', 'head'], ['#56', 'blur'], ['#58', 'look']]),
    table('1fr 1.3fr', [['#53', ['trunk', 'tronco'], 'BC943C'], ['#54', ['legs', 'patas'], 'BC0AB1'], ['#55', ['head', 'cabeza'], 'BC22E0'], ['#56', ['edges', 'bordes'], 'Blur']], { lit: true }),
  ] },
  { id: 'strands', from: '#61', items: [
    kick('Hair that does not exist', 'Pelo que no existe'),
    P('#61', comb, { h: 46, params: { A: [0, ['#63.3', 1, 1.8]], B: [0, ['#63.6', 1, 1.6]] } }),
    lines(['#63.2', 'A noise of small dots', 'Un ruido de puntos pequeños'], ['#63.3', 'Nine looks, and the average', 'Nueve miradas, y la media'], ['#63.6', 'Lines that follow your color', 'Rayas que siguen tu color']),
  ] },
  { id: 'shine', from: '#64', items: [
    kick('A ball and a thread', 'Una bola y un hilo'),
    P('#64', shine, { h: 46, params: { A: [0, ['#64.2', 1, 3], ['#64.4', .3, 2.4]] } }),
    lines(['#64.2', 'Ball: a dot', 'Bola: un punto'], ['#64.3', 'Thread: a band', 'Hilo: una banda']),
  ] },
  { id: 'alive', from: '#66', items: [
    kick('It breathes, it gets dirty', 'Respira y se ensucia'),
    pic('quads-dust', '#66'),
    lines(['#66.2', 'The ribs, along the normal', 'Las costillas, por la normal'], ['#67.1', 'Dust comes with the steps', 'El polvo llega con las pisadas'], ['#68.2', 'Horse: a lying slot', 'Caballo: una ranura tumbada'], ['#68.3', 'Big cat: round', 'Felino grande: redonda']),
  ] },
  { id: 'see', from: '#69', items: [
    kick('Look at it', 'Míralo'),
    hub('quads', [['#70', 'drop:quads.glb'], ['#71', 'comb'], ['#72', 'gloss'], ['#73', 'strands'], ['#74', 'breathe'], ['#75', 'dust'], ['#76', 'color']]),
    lines(['#71.1', 'Where does it turn suddenly?', '¿Dónde gira de golpe?'], ['#72.1', 'At 0, like clay', 'Con 0, parece barro'], ['#75.1', 'Dust turns the shine off', 'El polvo apaga el brillo']),
  ] },
  { id: 'try', from: '#80', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#80', body, { h: 42, params: { A: [1, ['#85', 2, 1.4], ['#92', 1, 1.2]], B: [0, ['#92.2', 1, .5]], C: [0, ['#92.2', 1, .5]], D: [0], E: [1, ['#92', .5, .6]] } }),
    lines(['#82', 'A deer', 'Un ciervo'], ['#83', 'A foal: long legs', 'Un potro: patas largas'], ['#84', 'White socks', 'Calcetines blancos'], ['#86', 'Bigger dots', 'Puntos más grandes'], ['#92.2', 'Knee and heel, with your leg', 'Rodilla y talón, con tu pierna']),
  ] },
];
