// Stage of "Bones and wind": a bone is a matrix, an elbow follows two, and the wind that crosses the hair.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// an arm made of points. A = how much it bends, B = 0 one bone for each point, 1 two bones near the elbow
const ARM = (at, params, x) => plane(at, 'vec2 p=(U-.5)*vec2(1.6,1.)+vec2(.02,.14);float an=A*1.57*(.8+.2*sin(T*1.5));float cs=cos(an),sn=sin(an);vec3 c=vec3(.07);float d=9.,k=9.;vec2 lp[2];for(int i=0;i<15;i++){float x=-.56+.08*float(i);float w=mix(step(.0001,x),smoothstep(-.17,.17,x),B);for(int s=0;s<2;s++){vec2 q=vec2(x,s==0?.1:-.1);vec2 g=mix(q,vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y),w);if(i>0&&!(B<.5&&i==8)){vec2 a=lp[s],b=g-a,o=p-a;float h=sat(dot(o,b)/dot(b,b));d=min(d,length(o-b*h));}lp[s]=g;float e=length(p-g);if(e<k){k=e;}if(e<.019)c=mix(vec3(.38,.75,.95),vec3(1.,.6,.4),w);}}if(k>.019)c=mix(c,vec3(.75),smoothstep(.009,.004,d));vec2 bo=vec2(cs,sn)*.56;float h1=sat((p.x+.56)/.56);float b1=length(p-vec2(-.56+.56*h1,0.));float h2=sat(dot(p,bo)/dot(bo,bo));float b2=length(p-bo*h2);c=mix(c,vec3(.38,.75,.95),smoothstep(.012,.006,b1)*.8);c=mix(c,vec3(1.,.6,.4),smoothstep(.012,.006,b2)*.8);return raw(c);', { h: 36, params, ...x });
// strands of hair. A = the wind, B = the square, C = the wave travels, D = a second wave and gusts
const HAIR = (at, params, x) => plane(at, 'vec2 p=vec2((U.x-.5)*1.6,U.y);vec3 c=vec3(.07);float f=sat((.92-p.y)/.8);float m=mix(f,f*f,B);for(int i=0;i<9;i++){float x=-.62+.12*float(i);float ph=mix(0.,x*7.+f*2.,C)-T*3.;float w=sin(ph)*.6+D*sin(ph*2.3+f*4.)*.35;float g=mix(1.,.6+.4*sin(T*.7)*sin(T*.43+1.),D);float o=(.5+w)*m*.2*A*g;float d=abs(p.x-x-o);float in1=step(.12,p.y)*step(p.y,.92);c=mix(c,mix(vec3(.75,.65,.85),vec3(1.,.55,.75),m),smoothstep(.016,.009,d)*in1);}c=mix(c,vec3(.6),step(abs(p.y-.93),.008)*step(abs(p.x),.72));return raw(c);', { h: 36, params, ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Bones and wind', 'Huesos y viento') },
    { k: 'img', src: '/assets/production/viento.jpg', w: 76, at: '#1' },
    lines(['#2.1', 'Until now, the viewer moved it', 'Hasta ahora lo movía el visor'], ['#2.2', 'In a game, <b>your shader</b> does', 'En un juego lo hace <b>tu shader</b>'], ['#2.3', 'And also the wind', 'Y también el viento']),
  ] },
  { id: 'bone', from: '#3', items: [
    kick('What a bone is', 'Qué es un hueso'),
    ARM('#4', { A: [0, ['#5.2', 0.8, 1.6], ['#6.2', 0, 1.2], ['#7', 0.7, 1.4]], B: 1 }),
    lines(['#4', '23,838 vertices', '23 838 vértices'], ['#4.2', 'A few bones, and each vertex follows', 'Pocos huesos, y cada vértice los sigue'], ['#5.1', 'A bone is a <b>matrix</b>', 'Un hueso es una <b>matriz</b>'], ['#5.3', 'This character has 147', 'Este personaje tiene 147'], ['#6.1', 'From the original pose', 'Desde la pose de origen'], ['#7', 'The animation only changes the matrices', 'La animación solo cambia las matrices']),
  ] },
  { id: 'elbow', from: '#8', items: [
    kick('A vertex with several bones', 'Un vértice con varios huesos'),
    ARM('#9', { A: 0.95, B: [0, ['#11.1', 1, 1.4]] }),
    table('1.3fr 1fr 1fr 1fr', [['#12', ['above', 'arriba'], '1', '0', '0°'], ['#12.1', ['elbow', 'codo'], '0.5', '0.5', '45°'], ['#13', ['below', 'abajo'], '0', '1', '90°']], { lit: true, head: ['', ['arm', 'brazo'], ['forearm', 'antebrazo'], ['turn', 'giro']] }),
    lines(['#10.1', 'With one bone, a gap opens', 'Con un solo hueso, se abre un hueco'], ['#11.1', 'The elbow follows both', 'El codo sigue a los dos'], ['#12', 'The weights add up to 1', 'Los pesos suman 1'], ['#14.1', 'Move <b>the normal</b> too', 'Mueve también <b>la normal</b>']),
  ] },
  { id: 'list', from: '#15', items: [
    kick('The list of bones', 'La lista de huesos'),
    flow([['a', 17, 30, '#16', ['animation', 'animación']], ['b', 50, 30, '#16~0.5', ['147 matrices', '147 matrices'], { sub: 'Bones' }], ['c', 83, 30, '#16.1', 'Vertex', { cls: 'accent', sub: ['reads, does not write', 'lee, no escribe'] }]], [['a', 'b', '#16~0.5'], ['b', 'c', '#16.1', { dot: 'pink' }]], { aspect: 2.6, h: 26 }),
    say('The viewer looks for the name <b>Bones</b>', 'El visor busca el nombre <b>Bones</b>', '#17'),
  ] },
  { id: 'wind', from: '#18', items: [
    kick('The wind', 'El viento'),
    HAIR('#19', { A: [0, ['#19.1', 1, 1.2]], B: [0, ['#20.4', 1, 1.2]], C: [0, ['#21.3', 1, 1.6]], D: [0, ['#22.3', 1, 1.4]] }),
    lines(['#20.1', 'How much does each point move?', '¿Cuánto se mueve cada punto?'], ['#20.4', 'Squared: the root stays still', 'Al cuadrado: la raíz queda quieta'], ['#21.1', 'When does it move?', '¿Cuándo se mueve?'], ['#21.2', 'All at once, it looks rigid', 'Todos a la vez, parece rígido'], ['#21.4', 'Subtract the time: the wave moves forward', 'Restar el tiempo: la onda avanza'], ['#22.1', 'Why does it look natural?', '¿Por qué parece natural?'], ['#22.3', 'Two waves, and gusts', 'Dos ondas, y ráfagas']),
    mono('#23', ['toward * (0.5 + wave)', 'hacia * (0.5 + onda)']),
  ] },
  { id: 'both', from: '#24', items: [
    kick('Every pass, the same movement', 'Todos los pases, el mismo movimiento'),
    plane('#26', 'vec2 p=(U-.5)*vec2(1.6,1.);float a=.16*sin(T*1.6);vec2 q=p-vec2(a*(.5-p.y),0.);vec2 k=p-vec2(a*(.5-p.y)*A,0.);float w=.16+.2*(.5-q.y),w2=.18+.2*(.5-k.y);vec3 c=vec3(.55,.6,.72);c=mix(c,vec3(.2,.1,.22),step(abs(k.x),w2)*step(abs(k.y),.4));c=mix(c,vec3(.75,.65,.85),step(abs(q.x),w)*step(abs(q.y),.38));return raw(c);', { h: 32, params: { A: [0, ['#26.2', 1, 1.2]] }, cap: L('the coat and its outline', 'el abrigo y su contorno') }),
    lines(['#24.1', 'First the bones, then the wind', 'Primero los huesos, después el viento'], ['#26.1', 'If the copy stays still, it separates', 'Si la copia se queda quieta, se separa'], ['#26.2', 'Shadow, depth, outline', 'Sombra, profundidad, contorno'], ['#27', 'One function for all of them', 'Una sola función para todos']),
  ] },
  { id: 'see', from: '#28', items: [
    kick('See it', 'Míralo'),
    watch('motion', [['#29', 'choose'], ['#30', 'walk'], ['#31', 'plus'], ['#32', 'slide@1'], ['#32.2', 'slide@2'], ['#33', 'slide@3'], ['#34', 'slide@5'], ['#34~0.6', 'slide@6']]),
    lines(['#30.1', 'Now your shader moves it', 'Ahora la mueve tu shader'], ['#32.1', 'The line separates', 'La línea se separa'], ['#32.2', 'The same value in both', 'El mismo valor en los dos'], ['#33.1', 'White: what moves the most', 'Blanco: lo que más se mueve'], ['#34', 'Slow, and with many waves', 'Lento, y con muchas ondas']),
  ] },
  { id: 'cost', from: '#37', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1fr 1.4fr', [['#38', ['1 pass', '1 pase'], '23 838'], ['#38.1', ['2 passes', '2 pases'], '47 676'], ['#38.2', ['3 passes', '3 pases'], '71 514']], { lit: true }),
    lines(['#38', 'Once per vertex, in each pass', 'Una vez por vértice, en cada pase'], ['#39', 'Many characters: move them <b>once</b>', 'Muchos personajes: moverlos <b>una vez</b>'], ['#39.2', 'A compute shader, one thread per vertex', 'Un compute shader, un hilo por vértice'], ['#41', 'The wind does not know where the body is', 'El viento no sabe dónde está el cuerpo']),
  ] },
  { id: 'try', from: '#42', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#43', '1', ['The normal, with the wind', 'La normal, con el viento']], ['#44', '2', ['Wind made by walking', 'El viento de caminar']], ['#45', '3', ['Eyes that follow the head', 'Ojos que siguen a la cabeza']]], { lit: true }),
    say('<b>Explain it:</b> an elbow with a single bone', '<b>Explícalo:</b> un codo con un solo hueso', '#47'),
  ] },
];
