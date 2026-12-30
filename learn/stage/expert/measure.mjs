// Stage of "Measure before changing": milliseconds, the time of each pass, three tests, painting the cost.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Measure before<br>changing', 'Medir antes<br>de cambiar') },
    flow([['m', 18, 50, '#3', ['Measure', 'Mide'], { cls: 'accent' }], ['c', 50, 50, '#3~0.5', ['Change one thing', 'Cambia una cosa']], ['r', 82, 50, '#3~0.7', ['Measure again', 'Vuelve a medir'], { cls: 'accent' }]], [['m', 'c', '#3~0.5'], ['c', 'r', '#3~0.7', { dot: 'pink' }]], { aspect: 2.8, h: 28 }),
    lines(['#2', 'The game is slow', 'El juego va lento'], ['#2.1', 'You want to change what looks most complicated', 'Apetece cambiar lo que parece más complicado'], ['#2.2', 'Many times, it is not the cause', 'Muchas veces no es el culpable']),
  ] },
  { id: 'time', from: '#4', items: [
    kick('How much time you have', 'Cuánto tiempo tienes'),
    plane('#5', 'float x=U.x*16.7;float y=U.y;vec3 c=vec3(.1);float w=step(.2,y)*step(y,.8);c=mix(vec3(.05),vec3(.14,.14,.2),w);float on=step(x,A*12.);vec3 k=x<4.?vec3(.45,.55,.95):x<8.?vec3(.38,.94,.82):vec3(.77,.64,1.);c=mix(c,k*.75,w*on);float e=step(12.,x)*step(x,16.)*step(.0,x-12.)*w*step(x-12.,B*4.);c=mix(c,vec3(1.,.48,.7),e);float s=min(min(abs(x-4.),abs(x-8.)),min(abs(x-12.),abs(x-16.)));return raw(mix(c,vec3(.05),step(s,.05)*w));', { h: 14, aspect: 6, params: { A: [0, ['#5', 1, 2]], B: [0, ['#5.1', 1, 0.8]] }, cap: L('16.7 ms: everything has to fit. In pink, an effect of 4 ms', '16.7 ms: tiene que caber todo. En rosa, un efecto de 4 ms') }),
    table('1fr 1fr', [['#4', ['30 images', '30 imágenes'], '33.3 ms'], ['#4~0.35', ['60 images', '60 imágenes'], '16.7 ms'], ['#4~0.7', ['120 images', '120 imágenes'], '8.3 ms']], { w: 66 }),
    table('1fr 1fr', [['#6.1', ['from 200 to 190', 'de 200 a 190'], '0.26 ms'], ['#6.1~0.5', ['from 60 to 50', 'de 60 a 50'], '3.3 ms']], { w: 66 }),
  ] },
  { id: 'see', from: '#7', items: [
    kick('The time of each pass', 'El tiempo de cada pase'),
    see('measure', [['#8', 0.5], ['#9', 'time'], ['#11', 'select:Half']]),
    lines(['#8', 'The milliseconds are beside each pass', 'Los milisegundos están junto a cada pase'], ['#11.1', 'Which ones go up, and which do not?', '¿Cuáles suben y cuáles no?'], ['#13.1', 'Look at the value that is repeated the most', 'Fíjate en el valor que más se repite']),
  ] },
  { id: 'tests', from: '#14', items: [
    kick('Three tests', 'Tres pruebas'),
    table('1.2fr 1.2fr', [['#15.1', ['half the resolution', 'mitad de resolución'], ['work per pixel', 'trabajo por pixel']], ['#15.1~0.4', ['textures of 1 × 1', 'texturas de 1 × 1'], ['texture readings', 'lecturas de textura']], ['#15.1~0.8', ['few triangles', 'pocos triángulos'], ['vertices', 'vértices']], ['#16', ['nothing changes', 'nada cambia'], ['the GPU waits for the processor', 'la GPU espera al procesador']]], { lit: true, at: '#15', head: [['if it goes down with…', 'si baja con…'], ['the problem is…', 'el problema es…']] }),
    plane('#16.1', 'float x=U.x*22.;float a=step(.55,U.y)*step(U.y,.88),b=step(.12,U.y)*step(U.y,.45);vec3 c=vec3(.05);c=mix(c,vec3(.45,.55,.95)*.85,a*step(x,20.));c=mix(c,vec3(1.,.48,.7),b*step(x,2.));return raw(c);', { h: 16, aspect: 5, cap: L('processor: 20 ms. your shader: 2 ms', 'procesador: 20 ms. tu shader: 2 ms') }),
  ] },
  { id: 'paint', from: '#17', items: [
    kick('Paint the cost', 'Dibuja el coste'),
    slot(
      plane('#18.2', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 ro=vec3(0.,0.,-3.),rd=normalize(vec3(p,1.8));float t=0.,n=0.;for(int i=0;i<64;i++){vec3 q=ro+rd*t;q.xz=rot(q.xz,T*.4);float d=length(vec2(length(q.xy)-.85,q.z))-.28;if(d<.004||t>7.)break;t+=d*.8;n+=1.;}n/=34.;return raw(clamp(vec3(n*1.8-.6,1.-abs(n*2.-1.)*1.2,1.2-n*2.2),0.,1.));', { out: '#19', h: 34, res: 0.7, cap: L('blue: few steps. red: many', 'azul: pocos pasos. rojo: muchos') }),
      plane('#19', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float n=0.;for(int i=0;i<60;i++){float f=float(i);vec2 q=(vec2(az(vec3(f,1.,1.)),az(vec3(f,2.,1.)))-.5)*vec2(2.2,1.3);q+=.1*vec2(sin(T+f),cos(T*.8+f));n+=step(length(p-q),.2+.25*az(vec3(f,3.,1.)));}return raw(vec3(1.,.6,.35)*n*.055);', { h: 34, cap: L('a very dark color, with Add', 'un color muy oscuro, con Add') })),
    lines(['#18', 'A number says how much. An image says where', 'Un número dice cuánto. Una imagen dice dónde'], ['#19.1', 'Where it shines, many layers', 'Donde brilla, muchas capas']),
  ] },
  { id: 'tools', from: '#20', items: [
    kick('Tools for your game', 'Herramientas para tu juego'),
    table('1fr 1.2fr', [['#20', 'RenderDoc', 'Windows, Linux, Android'], ['#20~0.4', 'Xcode', 'Mac, iPhone'], ['#20~0.7', 'PIX', 'Windows, Direct3D 12'], ['#21', 'Nsight, Radeon GPU Profiler', 'NVIDIA, AMD']]),
    say('Always measure on the <b>weakest</b> device', 'Mide siempre en el aparato <b>más débil</b>', '#21'),
  ] },
  { id: 'reason', from: '#22', items: [
    kick('Reason before going on', 'Razona antes de seguir'),
    table('1.4fr 1fr', [['#23', ['6 ms, and 1.5 ms at half', '6 ms, y 1.5 ms a la mitad'], { t: L('in the pixels', 'en los pixeles'), at: '#26' }], ['#24', ['0.2 ms less of 20', '0.2 ms menos de 20'], { t: L('only 1 %', 'solo el 1 %'), at: '#26~0.4' }], ['#25', ['without lights, the same', 'sin luces, igual'], { t: L('the processor, or another pass', 'el procesador, u otro pase'), at: '#26~0.7' }]]),
    say('<b>Explain it:</b> why does “10 images less” say nothing?', '<b>Explícalo:</b> ¿por qué «bajó 10 imágenes» no dice nada?', '#28'),
  ] },
];
