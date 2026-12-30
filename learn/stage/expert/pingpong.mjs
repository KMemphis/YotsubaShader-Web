// Stage of "Images that remember": two textures that take turns, the two rules of a wave, slope and curve, three things to watch.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const WAT = 'float wv(vec2 p){float h=0.;for(int i=0;i<5;i++){float f=float(i),t=T*.5+f*.63,k=floor(t),a=fract(t)*3.2;vec2 c=vec2(az(vec3(k,f,1.))-.5,az(vec3(k,f,2.))-.5)*vec2(1.7,1.1);float r=length(p-c);h+=sin((r-a*.45)*32.)*exp(-pow((r-a*.45)*7.,2.))*exp(-a*.9);}return h;}';
const POOL = 'vec2 p=(U-.5)*vec2(1.6,1.);vec2 e=vec2(.008,0.);float h=wv(p),x1=wv(p+e.xy),x0=wv(p-e.xy),y1=wv(p+e.yx),y0=wv(p-e.yx);vec2 g=vec2(x1-x0,y1-y0);float cu=(x1+x0+y1+y0-4.*h);vec2 q=p+g*.035*A;vec2 l=abs(fract(q*6.)-.5);vec3 c=mix(vec3(.12,.5,.55),vec3(.05,.24,.32),smoothstep(.45,.47,max(l.x,l.y)));c*=1.-cu*2.6*B;';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Images that remember', 'Imágenes que recuerdan') },
    plane('#2', POOL + 'return raw(c);', { lib: WAT, h: 44, res: 0.7, params: { A: 1, B: 1 } }),
    lines(['#2', 'The waves spread, crash and fade', 'Las ondas se extienden, chocan y se apagan'], ['#2.2', 'It depends on what happened <b>before</b>', 'Depende de lo que pasó <b>antes</b>']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The idea', 'La idea'),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['the height now', 'la altura ahora']], ['#5', ['And for that?', '¿Y para eso?'], ['the height an instant ago, here and beside', 'la de hace un instante, aquí y al lado']], ['#6', ['Where is it?', '¿Dónde está?'], ['in the previous image', 'en la imagen anterior']]),
    flow([['a', 16, 50, '#7', ['Texture 1', 'Textura 1']], ['s', 50, 50, '#7', 'Shader', { cls: 'accent' }], ['b', 84, 50, '#7', ['Texture 2', 'Textura 2']]], [['a', 's', '#7.1', { label: ['reads', 'lee'], ly: -14, out: '#7.1~0.6' }], ['s', 'b', '#7.1~0.1', { label: ['writes', 'escribe'], ly: -14, dot: 'pink', out: '#7.1~0.6' }], ['b', 's', '#7.1~0.65', { label: ['reads', 'lee'], ly: 14 }], ['s', 'a', '#7.1~0.7', { label: ['writes', 'escribe'], ly: 14, dot: 'pink' }]], { aspect: 2.6, h: 28 }),
    say('They take turns: <b>ping-pong</b>', 'Se turnan: <b>ping-pong</b>', '#8'),
  ] },
  { id: 'maths', from: '#9', items: [
    kick('The two rules of a wave', 'Las dos reglas de una onda'),
    plane('#10', 'float x=(U.x-.5)*9.,y=(U.y-.5)*2.4;float k=floor(x+.5);float A0=mix(1.,exp(-mod(T,8.)*.5),C);float hh=cos(k*.9)*cos(T*1.8)*.7*A0;float d=length(vec2((x-k)*.75,(y-hh)*1.6));float me=step(abs(k),.1);vec3 c=vec3(.05)+vec3(.12)*step(abs(y),.008);c=mix(c,vec3(.3,.55,.85)*.8,step(abs(x-k),.05)*step(min(0.,hh),y)*step(y,max(0.,hh)));c=mix(c,mix(vec3(.38,.75,.95),vec3(1.,.48,.7),me),step(d,.24));return raw(c);', { h: 30, aspect: 2.2, params: { C: [0, ['#13', 1, 0.5]] } }),
    table('2em 1fr 1.2fr', [['#11', '1', ['goes on as it was', 'sigue como venía'], ['now - before', 'ahora - antes']], ['#12', '2', ['the neighbors pull it', 'los vecinos tiran'], ['their average - now', 'su media - ahora']], ['#13', '3', ['the brake', 'el freno'], '× 0.99']], { lit: true }),
    lines(['#14.1', 'It passes the center, and that is why it goes back', 'Se pasa del centro, y por eso vuelve'], ['#14.2', 'If it only approached: a stain that fades', 'Si solo se acercara: una mancha que se borra'], ['#15', 'Now and before: <b>two</b> numbers per pixel', 'Ahora y antes: <b>dos</b> números por pixel']),
  ] },
  { id: 'look', from: '#16', items: [
    kick('Looking through the water', 'Mirar a través del agua'),
    plane('#18', POOL + 'return raw(mix(vec3(h*.5+.5),c,step(.02,A)));', { lib: WAT, h: 42, res: 0.7, params: { A: [0, ['#19', 1, 1]], B: [0, ['#20', 1, 1]] }, cap: [{ at: 0, text: L('the heights', 'las alturas') }, { at: '#19', text: L('slope: it bends the view', 'pendiente: desvía la vista') }, { at: '#20', text: L('curve: it gathers the light', 'curva: concentra la luz') }] }),
    lines(['#19.1', 'The tiles look bent', 'Las baldosas se ven dobladas'], ['#20.1', 'On a crest, the rays come together', 'En una cresta, los rayos se juntan'], ['#20.2', 'The lines of light of a swimming pool', 'Las líneas de luz de una piscina']),
  ] },
  { id: 'see', from: '#22', items: [
    kick('See it', 'Míralo'),
    see('pingpong', [['#23', 'choose'], ['#23.1', 'Textures'], ['#24', 'plus'], ['#26', 'type:1'], ['#26.1', 'type:0.95']]),
    lines(['#23.2', 'Its own previous image', 'Su propia imagen anterior'], ['#26', 'Brake 1: they never fade', 'Freno 1: no se apagan'], ['#26.1', '0.95: they last a moment', '0.95: duran un momento']),
  ] },
  { id: 'care', from: '#29', items: [
    kick('Three things to watch', 'Tres cuidados'),
    table('1fr 1.6fr', [['#30', ['The format', 'El formato'], ['RG16F: decimals, with sign', 'RG16F: decimales, con signo']], ['#31', ['The first image', 'La primera imagen'], ['erase it, or write a value', 'bórrala, o escribe un valor']], ['#32', ['The speed', 'La velocidad'], ['fixed steps per second', 'pasos fijos por segundo']]], { lit: true }),
    { k: 'graph', at: '#30.2', out: '#31', h: 28, aspect: 2.2, x: [0, 6.28], y: [-1, 1], ty: [-1, 0, 1], curves: [{ f: 'sin(x)*0.6', at: '#30.2', color: 'mint' }, { f: 'max(0,floor(sin(x)*0.6*5)/5)', at: '#30.2~0.5', color: 'pink', draw: 0.8 }] },
  ] },
  { id: 'game', from: '#33', items: [
    kick('In a game', 'En un juego'),
    slot(
      plane('#34', POOL + 'vec2 m=vec2(.45*sin(T*.7),.2*cos(T*1.1));c=mix(c,vec3(1.,.55,.35),step(length(p-m),.045));return raw(c);', { lib: WAT, out: '#35', h: 32, res: 0.7, params: { A: 1, B: 1 } }),
      plane('#35', 'vec2 p=vec2(U.x*1.6,U.y);float s=fb(vec3(p*7.,1.),4);vec3 c=vec3(.75,.8,.9)*(.75+.35*s);float w=mod(T*.35,1.9);for(int i=0;i<9;i++){float f=float(i),x=.1+f*.18;float y=.5+(mod(f,2.)-.5)*.14;float d=length((p-vec2(x,y))*vec2(1.,1.7));float on=step(x,w)*exp(-(w-x)*.6);c=mix(c,vec3(.33,.4,.55),smoothstep(.06,.045,d)*on);}return raw(c);', { out: '#36', h: 32 }),
      plane('#36', 'vec3 c=vec3(.05,.07,.06);float m=.5+.38*sin(T*.7),n=54.;for(int i=-2;i<=2;i++){float k=floor(U.x*n)+float(i),x0=(k+.5)/n;float push=(x0-m)*1.4*exp(-pow((x0-m)*9.,2.));float h=.55+.25*az(vec3(k,1.,1.)),y=U.y/h;float x=x0+push*y*y*2.;c=mix(c,mix(vec3(.05,.2,.1),vec3(.45,.8,.35),y),step(abs(U.x-x),.007*(1.-y))*step(y,1.));}return raw(c);', { out: '#37', h: 32 }),
      plane('#37', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 c=vec3(0.);for(int i=0;i<16;i++){float t=T*1.6-float(i)*.05;vec2 q=vec2(sin(t)*.9,sin(t*1.7)*.5);c+=mix(vec3(1.,.3,.55),vec3(.3,.5,1.),float(i)/16.)*exp(-length(p-q)*22.)*pow(.82,float(i))*1.6;}return c;', { h: 32 })),
    table('1fr', [['#34', ['Water that answers', 'Agua que responde']], ['#35', ['Footprints in the snow', 'Huellas en la nieve']], ['#36', ['Grass that moves aside', 'Hierba que se aparta']], ['#37', ['Trails on the screen', 'Estelas en la pantalla']]], { lit: true, w: 60 }),
  ] },
  { id: 'when', from: '#38', items: [
    kick('Memory or formula?', '¿Memoria o fórmula?'),
    table('1.2fr 1fr', [['#38', ['it depends on what happened', 'depende de lo que pasó'], 'ping-pong'], ['#39', ['a formula exists', 'hay una fórmula'], ['the formula', 'la fórmula']]], { lit: true }),
    lines(['#39.1', 'No memory, and you can jump to any moment', 'Sin memoria, y puedes saltar a cualquier momento'], ['#39.2', 'Waves of the sea from afar: sums of ⟦sin⟧', 'Olas del mar a lo lejos: sumas de ⟦sin⟧']),
  ] },
  { id: 'try', from: '#40', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#41', '1', ['A wall: height always 0', 'Un muro: altura siempre 0']], ['#42', '2', ['Footprints with one number', 'Huellas con un solo número']], ['#43', '3', ['The dragon reflected in this water', 'El dragón reflejado en esta agua']]], { lit: true }),
    say('<b>Explain it:</b> why two heights and not one?', '<b>Explícalo:</b> ¿por qué dos alturas y no una?', '#45'),
  ] },
];
