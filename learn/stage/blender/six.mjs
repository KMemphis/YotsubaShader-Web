// Stage of "Six characters and creatures": the line-up, a table with who and which piece, a wave that starts at a hand and a body that must move whole.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-mix(ra,rb,h);}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}float man(vec2 p,float hd,float w,float ft){p.x=abs(p.x);float d=length((p-vec2(0.,1.-hd))*vec2(1.25,1.))-hd;d=min(d,sg(p,vec2(0.,1.-hd),vec2(0.,1.-hd*2.-.08),hd*.5,hd*.6));d=min(d,sg(p,vec2(0.,1.-hd*2.-.03-.085*w),vec2(0.,.52),.088*w,.075*w));d=min(d,sg(p,vec2(.085*w,1.-hd*2.-.01-.085*w),vec2(.19*w,.48),.034*w,.022*w));d=min(d,length(p-vec2(.2*w,.45))-.03*ft);d=min(d,sg(p,vec2(.045*w,.52),vec2(.06*w,.05),.045*w,.03*w));d=min(d,sg(p,vec2(.058*w,.024*ft),vec2(.058*w+.03*ft,.024*ft),.024*ft,.02*ft));return d;}';
// 7 rows of 32 boxes. A: the row of who. B: the box of the piece.
const grid = { lib: B2, frag: 'vec3 c=bg(U);vec2 p=(U-vec2(.04,.14))/vec2(.92,.72);if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec2 k=vec2(p.x*32.,(1.-p.y)*7.);vec2 i=floor(k),f=fract(k);float in_=step(.1,f.x)*step(f.x,.9)*step(.12,f.y)*step(f.y,.88);vec3 b=mix(vec3(.16,.17,.24),vec3(.24,.27,.38),step(i.x,14.5));b=mix(b,vec3(.5,.62,.78),A*step(abs(i.y-3.),.1));b=mix(b,vec3(1.,.72,.28),B*step(abs(i.y-3.),.1)*step(abs(i.x-4.),.1));c=mix(c,b,in_);}return raw(c);' };
// The clearing from above, in meters. A: how far the wave has gone. B: the noise of the edge. C: the path to one being is drawn.
const wave = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(-.05,.2);vec3 c=bg(U);vec2 h=vec2(-.33,-1.05);float e=length((p-vec2(-.05,.25))/vec2(3.25,2.45));float w=A-length(p-h)+B*((ns(p*4.)-.5)*.5+(ns(p*13.)-.5)*.2);float v=smoothstep(0.,.25,w);if(e<1.)c=mix(vec3(.25,.23,.19),vec3(.16,.27,.09),v);vec3 q[5];q[0]=vec3(.8,-1.05,.2);q[1]=vec3(.98,.1,.24);q[2]=vec3(1.85,.3,.36);q[3]=vec3(-1.95,.85,.62);q[4]=vec3(.1,1.35,.42);for(int i=0;i<5;i++){vec3 k=i==0?vec3(.45,.75,.4):i==1?vec3(.6,.42,.26):i==2?vec3(.25,.55,.5):i==3?vec3(.85,.65,.38):vec3(.42,.34,.2);float d=length(p-q[i].xy)-q[i].z;c=mix(c,mix(vec3(.55,.54,.5),k,v),step(d,0.));c=mix(c,vec3(.05),step(abs(d),.02));}for(int i=0;i<3;i++){float d=sg(p,h,q[i].xy,.018,.018);c=mix(c,vec3(.95,.95,1.),step(d,0.)*C);}if(e<1.)c+=vec3(1.,.72,.28)*(1.-smoothstep(0.,.1,abs(w)))*step(.05,A);c=mix(c,vec3(1.,.42,.55),step(length(p-h)-.13,0.));return raw(c);' };
// A body that sways. A: 0 = each point at its own time, 1 = the whole body.
const whole = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.2);vec3 c=bg(U);c=mix(c,vec3(.13,.17,.09),step(p.y,0.));float h=4.2;float live=mix(smoothstep(1.9,2.25,p.y),1.,A);float s=sin(T*2.)*mix(.75,.07*p.y,A)*live;float d=man((p-vec2(s,0.))/h,.065,1.15,1.1)*h;float col=smoothstep(1.9,2.,p.y+(ns(p*5.)-.5)*.5);vec3 k=mix(vec3(.55,.54,.5),vec3(.72,.56,.4),col);c=mix(c,k,step(d,0.));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Six characters and creatures', 'Seis personajes y criaturas') },
    pic('six-all', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('Six files, one scene', 'Seis archivos, una escena'),
    pic('six-wave', '#2'),
    lines(['#3', 'Different at a glance', 'Distintos de un vistazo'], ['#3.1~.4', 'The same budget', 'El mismo presupuesto'], ['#3.1~.7', 'The same light', 'La misma luz']),
  ] },
  { id: 'cast', from: '#5', items: [
    kick('One line for each one', 'Una línea para cada uno'),
    pic('six-line', '#5', { w: 74 }),
    table('1.2fr .8fr 1.5fr', [['#6', ['girl', 'niña'], '1.43 m', ['wakes them', 'los despierta']], ['#6.1', ['tiny', 'diminuto'], '0.37 m', ['is the first', 'es el primero']], ['#7', ['horse', 'caballo'], '2.2 m', ['takes her away', 'la llevará']], ['#7.1', ['guardian', 'guardián'], '2.42 m', ['looks after it', 'cuida el claro']]]),
  ] },
  { id: 'names', from: '#9', items: [
    kick('Whose is this wing?', '¿De quién es esta ala?'),
    act('c50-names', [['#10', 'list'], ['#12', 'open'], ['#13', 'find'], ['#14', 'ok']]),
    table('1.2fr 1.5fr', [['#12', 'Ctrl + F2', 'Batch Rename'], ['#13', 'Wing', 'Horse wing'], ['#14.1', 'OK', ['8 of 16', '8 de 16']]], { lit: true }),
  ] },
  { id: 'place', from: '#17', items: [
    kick('Bring the six', 'Trae a los seis'),
    act('c50-place', [['#19', 'horse'], ['#21', 'guardian'], ['#21~.35', 'faun'], ['#21~.7', 'owl'], ['#23', 'look']]),
    lines(['#23.2', 'Big behind, small in front', 'Grandes detrás, pequeños delante'], ['#24.2', 'A stump, to be seen', 'Un tocón, para que se vea'], ['#25.1', 'Plinths: they were statues', 'Peanas: eran estatuas']),
  ] },
  { id: 'shape', from: '#26', items: [
    kick('Only the shape', 'Solo la forma'),
    act('c50-silhouette', [['#29', 'open'], ['#30', 'flat'], ['#31', 'color'], ['#32', 'side']]),
    lines(['#34', 'From the front, six', 'De frente, seis'], ['#34.1', 'From the side, two in one', 'De lado, dos en uno'], ['#36.1', 'Change the big shape', 'Cambia la forma grande']),
  ] },
  { id: 'budget', from: '#37', items: [
    kick('Together, they add up', 'Juntos, se suman'),
    act('c50-budget', [['#39', 'stats'], ['#41', 'add'], ['#42', 'ratio'], ['#42.1', 'low']]),
    table('1fr 1.4fr', [['#40.1', '1', ['30,000 triangles', '30 000 triángulos']], ['#42', '0.5', ['15,000', '15 000']], ['#42.1', '0.05', ['1,500', '1 500']]], { lit: true }),
  ] },
  { id: 'cost', from: '#45', items: [
    kick('Where the triangles go', 'Adónde van los triángulos'),
    pic('six-near', '#45'),
    table('1.2fr 1fr 1fr', [['#45', ['the six', 'los seis'], ['633,300', '633 300'], ['405,700', '405 700']], ['#46', ['faun', 'fauno'], ['338,400', '338 400'], ['182,500', '182 500']], ['#47', ['tiny', 'diminuto'], ['47,100', '47 100'], ['33,100', '33 100']]]),
  ] },
  { id: 'number', from: '#48', items: [
    kick('Who and which piece', 'Quién y qué pieza'),
    P('#48', grid, { h: 42, params: { A: [0, ['#51.2', 1, .8]], B: [0, ['#51.3', 1, .8]] } }),
    lines(['#49.2', 'who × 32 + piece', 'quién × 32 + pieza'], ['#51.2', '100 = 3 × 32 + 4', '100 = 3 × 32 + 4'], ['#51.3', 'Horse, coat', 'Caballo, pelaje'], ['#52.1', 'Room for new pieces', 'Sitio para piezas nuevas']),
  ] },
  { id: 'wave', from: '#53', items: [
    kick('The wave', 'La onda'),
    P('#53', wave, { h: 46, params: { A: [0, ['#55.2', 1.2, 2], ['#57', 2.2, 1.5], ['#59', 3, 2]], B: [0, ['#59.1', 1, 1]], C: [0, ['#55.2', 1, .8], ['#59', 0, .6]] } }),
    lines(['#55.2~.6', 'advance − path', 'avance − camino'], ['#56', 'Negative: stone', 'Negativo: piedra'], ['#56.1', 'Positive: awake', 'Positivo: despierto'], ['#58.1', 'Distance gives the order', 'La distancia da el orden']),
  ] },
  { id: 'whole', from: '#60', items: [
    kick('The whole body', 'El cuerpo entero'),
    P('#60', whole, { h: 46, params: { A: [0, ['#62.2', 1, 1]] } }),
    lines(['#61', 'Color: point by point', 'Color: punto por punto'], ['#61.2', 'Movement: it stretches', 'Movimiento: se estira'], ['#62.2', 'One value for each being', 'Un valor para cada ser']),
  ] },
  { id: 'code', from: '#63', items: [
    kick('From stone to life', 'De la piedra a la vida'),
    pic('six-wave', '#63'),
    lines(['#64.1', 'The girl: always 9', 'La niña: siempre 9'], ['#65.3', 'The leaves hide and grow', 'Las hojas se esconden y nacen']),
  ] },
  { id: 'see', from: '#67', items: [
    kick('Look at it', 'Míralo'),
    hub('six', [['#68', 'drop:six.glb'], ['#69', 'silhouette'], ['#70', 'wave'], ['#71', 'near'], ['#72', 'width'], ['#73', 'move'], ['#74', 'color']]),
    lines(['#69.1', 'Do you know them all?', '¿Los reconoces?'], ['#70.1', 'In what order?', '¿En qué orden?'], ['#73.1', 'The big one, slower', 'El grande, más lento']),
  ] },
  { id: 'try', from: '#78', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#78', wave, { h: 42, params: { A: [0, ['#80', 2.6, 2.5], ['#81', 0, 3], ['#83', 6, 3]], B: [1], C: [0] } }),
    lines(['#79', 'The deer', 'El ciervo'], ['#80', 'From the guardian', 'Desde el guardián'], ['#81', 'Back to stone', 'De vuelta a la piedra'], ['#82', 'One stays asleep', 'Uno sigue dormido'], ['#83', '250,000 triangles', '250 000 triángulos']),
  ] },
  { id: 'end', from: '#90', items: [
    kick('What you can already do', 'Lo que ya sabes hacer'),
    pic('six-all', '#90'),
    lines(['#91.1', 'People', 'Personas'], ['#91.2', 'Animals and mixtures', 'Animales y mezclas'], ['#92.1', 'Next: movement', 'Lo siguiente: el movimiento']),
  ] },
];
