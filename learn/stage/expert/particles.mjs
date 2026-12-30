// Stage of "Twenty thousand particles": a buffer that remembers, velocity and dt, the wanted velocity, being born again, a rectangle per copy.
import { L, cs, kick, say, slot, plane, model, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const SWIRL = 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 c=vec3(.004);for(int i=0;i<90;i++){float f=float(i),k=fract(T*.16*(1.+az(vec3(f,3.,1.)))+az(vec3(f,1.,1.))),a=f*2.4+T*(2.2-k)+k*4.,r=mix(.75,.16,k)+.25*smoothstep(.6,1.,k);vec2 q=vec2(cos(a)*r,sin(a)*r*.22+k*1.7-.85);vec2 v=normalize(vec2(-sin(a),.35+cos(a)*.22));vec2 d=p-q;float al=dot(d,v),ac=dot(d,vec2(-v.y,v.x));c+=mix(vec3(1.,.25,.5),vec3(.35,.65,1.),k)*exp(-abs(ac)*70.-abs(al)*16.)*sin(k*3.14)*1.3;}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Twenty thousand<br>particles', 'Veinte mil<br>partículas') },
    plane('#1', SWIRL + 'return c*1.4;', { h: 44, res: 0.7 }),
    lines(['#2.1', 'From the processor, in every image: too much', 'Desde el procesador, en cada imagen: demasiado'], ['#3.1', 'The buffer <b>keeps</b> its numbers', 'El buffer <b>conserva</b> sus números']),
  ] },
  { id: 'idea', from: '#4', items: [
    kick('The idea', 'La idea'),
    need(['#5', ['What do I need?', '¿Qué necesito?'], ['move each particle a little', 'mover cada partícula un poco']], ['#6', ['And for that?', '¿Y para eso?'], ['where it was, and its velocity', 'dónde estaba y su velocidad']], ['#7', ['Where is it stored?', '¿Dónde se guarda?'], ['in a buffer nobody erases', 'en un buffer que nadie borra']]),
    flow([['a', 16, 50, '#8', ['Read', 'Leer']], ['b', 50, 50, '#9', ['Change', 'Cambiar'], { cls: 'accent' }], ['c', 84, 50, '#10', ['Write', 'Escribir']]], [['a', 'b', '#9'], ['b', 'c', '#10', { dot: 'pink' }]], { aspect: 3, h: 24 }),
    say('Each thread touches only its own cell', 'Cada hilo toca solo su casilla', '#11'),
  ] },
  { id: 'data', from: '#12', items: [
    kick('What a particle stores', 'Qué guarda una partícula'),
    { k: 'row', items: ['X', 'Y', 'Z', ['life', 'vida']].map((t, i) => ({ k: 'box', text: Array.isArray(t) ? L(...t) : t, cls: i === 3 ? 'accent' : '', at: `#13+${i * 0.2}` })) },
    { k: 'row', items: [['X', 'v'], ['Y', 'v'], ['Z', 'v'], ['-', '']].map(([t], i) => ({ k: 'box', text: t, at: `#13+${0.9 + i * 0.2}` })) },
    lines(['#13', 'Place and life. Velocity', 'Lugar y vida. Velocidad'], ['#13.2', 'Three numbers may leave a hole', 'Tres números pueden dejar un hueco'], ['#13.3', 'With <b>four</b> there are never holes', 'Con <b>cuatro</b> nunca hay huecos'], ['#13.4', 'The fourth one is used for the life', 'El cuarto se aprovecha para la vida']),
  ] },
  { id: 'move', from: '#14', items: [
    kick('Moving it', 'Moverla'),
    { k: 'code', at: '#15', cls: 's-short', code: L(cs('', 'velocity = velocity + force * dt;\nplace = place + velocity * dt;'), cs('', 'velocidad = velocidad + fuerza * dt;\nlugar = lugar + velocidad * dt;')) },
    plane('#16', 'vec2 p=vec2(U.x*2.,U.y);float t=mod(T,3.)/3.;float x1=mix(.12,1.85,t),x2=mix(.12,1.85,min(t*mix(2.,1.,A),1.));float a=floor(t*3.*30.)/90.;x1=mix(.12,1.85,a);vec3 c=vec3(.05)+.05*step(abs(p.y-.7),.006)+.05*step(abs(p.y-.3),.006);c=mix(c,vec3(.38,.94,.82),step(length((p-vec2(x1,.7))*vec2(1.,1.)),.055));c=mix(c,vec3(1.,.48,.7),step(length(p-vec2(x2,.3)),.055));return raw(c);', { h: 24, aspect: 2, params: { A: [0, ['#16.1~0.8', 1, 0.6]] }, cap: [{ at: 0, text: L('60 and 120 images per second, without dt', '60 y 120 imágenes por segundo, sin dt') }, { at: '#16.1~0.8', text: L('with dt', 'con dt') }] }),
    lines(['#16', 'dt: the time since the last image', 'dt: el tiempo desde la imagen anterior'], ['#16.1', 'Without it, twice as fast at 120', 'Sin él, el doble de rápido a 120']),
  ] },
  { id: 'wanted', from: '#17', items: [
    kick('Which velocity should it have here?', '¿Qué velocidad debería tener aquí?'),
    plane('#18.1', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.2;vec2 g=floor(p*5.)/5.+.1,q=p-g;float r=length(g)+.01;vec2 e=g/r,v=vec2(-e.y,e.x)*A+(-e*(r-.55))*1.6*B+vec2(.35,.5)*C*.8;float l=clamp(length(v),.05,1.2);v=normalize(v+1e-4);float al=dot(q,v),ac=dot(q,vec2(-v.y,v.x));float w=step(abs(ac),.008+.012*step(.03,al))*step(abs(al),.075*l);return raw(vec3(.05)+mix(vec3(.77,.64,1.),vec3(1.,.48,.7),l-.3)*w);', { h: 36, params: { A: [0, ['#19', 1, 0.8]], B: [0, ['#19+1.2', 1, 0.8]], C: [0, ['#19+2.4', 1, 0.8]] } }),
    table('2em 1fr', [['#19', '1', ['turn around the center', 'girar alrededor del centro']], ['#19+1.2', '2', ['stay at a certain distance', 'quedarse a cierta distancia']], ['#19+2.4', '3', ['go up', 'subir']]]),
    lines(['#20', 'The brake: ⟦exp(-Freno * dt)⟧', 'El freno: ⟦exp(-Freno * dt)⟧'], ['#21.1', 'With normal noise, they pile up', 'Con ruido normal, se amontonan'], ['#21.3', 'What goes in also goes out: <b>curl noise</b>', 'Lo que entra también sale: <b>curl noise</b>']),
  ] },
  { id: 'life', from: '#22', items: [
    kick('Being born and dying', 'Nacer y morir'),
    { k: 'graph', at: '#23', h: 30, aspect: 2.2, x: [0, 3], tx: [0, 1, 2, 3], curves: [{ f: '1-fract(x)', jump: true, at: '#23' }], probe: { at: '#23', x: [0, ['#23', 0.98, 2.4, 'lin'], ['#23.1', 1.9, 3, 'lin']] } },
    { k: 'row', items: [
      plane('#24', 'float n=20.,k=floor(U.x*n);float h=fract(T*.35);return raw(vec3(.05)+vec3(1.,.48,.7)*step(U.y,1.-h)*step(.15,fract(U.x*n)));', { w: 38, aspect: 1.9, cap: L('all at once', 'todas a la vez') }),
      plane('#24.1', 'float n=20.,k=floor(U.x*n);float h=fract(T*.35+az(vec3(k,1.,1.)));return raw(vec3(.05)+vec3(.38,.94,.82)*step(U.y,1.-h)*step(.15,fract(U.x*n)));', { w: 38, aspect: 1.9, cap: L('a random life', 'una vida al azar') }) ] },
    lines(['#23.1', 'Life 0: it is placed at the beginning', 'Vida 0: se coloca al principio'], ['#23.2', 'The buffer is always the same size', 'El buffer siempre mide lo mismo']),
  ] },
  { id: 'draw', from: '#25', items: [
    kick('Drawing them without a model', 'Dibujarlas sin modelo'),
    plane('#26', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float s=mix(.18,.75,A);vec2 v=normalize(vec2(1.,.45));vec2 q=vec2(dot(p,v),dot(p,vec2(-v.y,v.x)));vec2 z=q/vec2(s,.18);float in1=step(max(abs(z.x),abs(z.y)),1.);vec3 c=vec3(.05);c=mix(c,mix(vec3(.3,.25,.5),vec3(.22,.4,.45),step(z.x,z.y)),in1*(1.-B));c+=vec3(1.,.45,.6)*exp(-dot(z,z)*3.)*mix(.6,1.4,B);float m=9.;for(int i=0;i<4;i++){vec2 w=vec2(mod(float(i),2.)*2.-1.,floor(float(i)/2.)*2.-1.);m=min(m,length(q-w*vec2(s,.18)));}c=mix(c,vec3(1.),step(m,.03)*(1.-B));return raw(c);', { h: 34, params: { A: [0, ['#27', 1, 1.4]], B: [0, ['#27.1', 1, 0.8]] } }),
    table('1fr 1.3fr', [['#26.2', ['vertex number', 'número de vértice'], ['which corner', 'qué esquina']], ['#26.2~0.6', ['copy number', 'número de copia'], ['which particle', 'qué partícula']]], { lit: true }),
    lines(['#27', 'It grows in the direction it moves', 'Se alarga hacia donde se mueve'], ['#27.1', 'Fast: a line. Slow: a dot', 'Rápida: una línea. Lenta: un punto']),
  ] },
  { id: 'see', from: '#29', items: [
    kick('See it', 'Míralo'),
    see('particles', [['#30', 'choose'], ['#30.2', 'type'], ['#31', 'plus'], ['#32', 'slide'], ['#33', 'type:100']]),
    lines(['#31', '6 vertices, 20000 copies', '6 vértices, 20000 copias'], ['#33.1', 'With 100 groups, only the first 6400 move', 'Con 100 grupos, solo se mueven las primeras 6400']),
  ] },
  { id: 'game', from: '#35', items: [
    kick('In a game', 'En un juego'),
    slot(
      plane('#36', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 c=vec3(.004);float k=fract(T*.5);for(int i=0;i<70;i++){float f=float(i),a=f*2.4,r=(1.-exp(-k*4.))*(.5+.6*az(vec3(f,1.,1.)));vec2 e=vec2(cos(a),sin(a)),d=p-e*r;c+=mix(vec3(1.,.7,.3),vec3(1.,.2,.1),k)*exp(-abs(dot(d,vec2(-e.y,e.x)))*60.-abs(dot(d,e))*14.)*(1.-k)*1.6;}return c;', { out: '#37', h: 32, res: 0.7 }),
      plane('#37', 'vec3 c=vec3(.012,.016,.03);for(int i=0;i<3;i++){float f=float(i),n=16.+f*10.,k=floor(U.x*n);float y=fract(U.y*(1.2+f*.4)+T*(1.6+f*.3)+az(vec3(k,f,1.)));c+=vec3(.5,.65,1.)*step(abs(fract(U.x*n)-.5),.04)*smoothstep(.8,1.,y)*.35;}return c;', { out: '#38', h: 32 }),
      plane('#38', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.004),vec3(.05,.05,.06),step(p.y,.2));for(int i=0;i<26;i++){float f=float(i),k=fract(T*.6+az(vec3(f,1.,1.)));vec2 q=vec2(.8+(az(vec3(f,2.,1.))-.5)*1.3*k,.2+abs(sin(k*9.42))*(1.-k)*.65);c+=vec3(1.,.6,.25)*exp(-length(p-q)*60.)*1.6*(1.-k);}return c;', { h: 32 })),
    table('1fr 1.4fr', [['#36', ['Attacks', 'Ataques'], ['another wanted velocity', 'otra velocidad buscada']], ['#37', ['Rain, snow', 'Lluvia, nieve'], ['they come in from the other side', 'vuelven a entrar por el otro lado']], ['#38', ['Hits', 'Golpes'], ['compare with the depth', 'comparar con la profundidad']]], { lit: true }),
    say('If it hurts the player, calculate it in the processor', 'Si hace daño al jugador, calcúlalo en el procesador', '#39.2'),
  ] },
  { id: 'try', from: '#40', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#41', '1', ['They run away from a point', 'Que huyan de un punto']], ['#42', '2', ['A sphere instead of a swirl', 'Una esfera en vez de un remolino']], ['#43', '3', ['Born on the surface of a model', 'Que nazcan sobre un modelo']]], { lit: true }),
    say('<b>Explain it:</b> why do two threads never disturb each other here?', '<b>Explícalo:</b> ¿por qué aquí dos hilos nunca se molestan?', '#45'),
  ] },
];
