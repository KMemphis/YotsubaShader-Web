// Stage of "What is left": cracks between random points, the steps, a color that cools down, the order, the sparks, the calm and the review of the whole attack.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const NIGHT = 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.07,.06,.13);vec3 gold=vec3(1.,.72,.36),violet=vec3(.56,.4,1.);';
// v2: distances to the closest and to the second closest random point. hot: the color of a heat.
const CELLS = '\nvec2 r2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}\nvec3 v2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,k=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float d=length(g+r2(i+g)-f);if(d<a){b=a;a=d;k=r2(i+g+7.).x;}else if(d<b)b=d;}return vec3(a,b,k);}\nvec3 hot(float h){return vec3(smoothstep(0.,.45,h),.1*h+smoothstep(.2,.95,h)*.55,.02+smoothstep(.6,1.3,h)*.5);}\n';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('What is left', 'Lo que queda') },
    { k: 'img', src: PIC + 'huella.jpg', w: 94, at: '#1' },
    lines(['#2.1', 'Without a mark, it does not look real', 'Sin señal, no parece real'], ['#4.1', 'What has happened here?', '¿Qué ha pasado aquí?'], ['#4.2', 'Can I step on it now?', '¿Puedo pisar ya?'], ['#4.4', 'Its color says how much heat is left', 'Su color dice cuánto calor queda']),
  ] },
  { id: 'cracks', from: '#5', items: [
    kick('The cracks', 'Las grietas'),
    plane('#6', NIGHT + 'vec2 q=p*4.;vec3 v=v2(q);vec3 k=mix(vec3(.18,.15,.3),vec3(.42,.35,.62),v.z);c=mix(c,k,B);c=mix(c,vec3(1.),smoothstep(.07,.05,v.x)*A*(1.-C));float l=v.y-v.x;float w=.05+.09*C*(1.-clamp(length(p-vec2(.8,.5))*1.2,0.,1.));c=mix(c,mix(vec3(1.),hot(1.1),C),smoothstep(w,w*.5,l)*D);return raw(c);', { h: 34, lib: CELLS, params: { A: [0, ['#7', 1, 0.6]], B: [0, ['#7.1', 1, 0.8]], C: [0, ['#8.2', 1, 1]], D: [0, ['#7.2', 1, 0.8]] } }),
    table('1fr 1fr 1fr', [['#8', '0.2', '0.6', '0.4'], ['#8~0.5', '0.4', '0.5', '0.1'], ['#8.1', '0.48', '0.49', ['0.01: a crack', '0.01: grieta']]], { lit: true, head: [['closest', 'el más cercano'], ['second', 'el segundo'], ['difference', 'diferencia']] }),
    need(['#6', ['What do I need?', '¿Qué necesito?'], ['lines that divide the floor', 'líneas que dividen el suelo']], ['#6.2', ['And for that?', '¿Y para eso?'], ['spread out the pieces', 'repartir los trozos']]),
    lines(['#7', 'A random point in each square', 'Un punto al azar en cada cuadro'], ['#7.2', 'Equally close to two points', 'Igual de cerca de dos puntos'], ['#8.3', 'Wider near the center', 'Más ancha cerca del centro'], ['#9.1', 'A little noise bends them', 'Un poco de ruido las tuerce']),
  ] },
  { id: 'steps', from: '#10', items: [
    kick('The floor is not always flat', 'El suelo no siempre es plano'),
    // Two steps seen from the front. A: 0 only X and Z, 1 with the height on the sides.
    plane('#11', NIGHT + 'float y=U.y;float side=step(.24,fract(y*2.+.02))*step(fract(y*2.+.02),.62);float row=floor(y*2.+.02);float z=row*3.+fract(y*2.+.02)*2.4;vec2 top=vec2(p.x*3.6,z);vec2 bad=vec2(p.x*3.6,row*3.+.6);vec2 good=vec2(p.x*3.6,y*5.+20.);vec2 q=side>.5?mix(bad,good,step(.5,A)):top;vec3 v=v2(q);c=mix(vec3(.25,.22,.36),vec3(.14,.12,.21),side);c=mix(c,hot(1.),smoothstep(.09,.05,v.y-v.x));return raw(c);', { h: 32, lib: CELLS, params: { A: [0, ['#12.2', 1, 0.05]] } }),
    table('1fr 1fr', [['#12.1', ['looks up', 'mira hacia arriba'], 'X, Z'], ['#12.2', ['a side', 'un lado'], ['X, height', 'X, altura']]], { lit: true }),
    lines(['#11.1', 'Only X and Z: stripes', 'Solo X y Z: rayas'], ['#12', 'Where does the surface look?', '¿Hacia dónde mira la superficie?'], ['#12.2', 'The height is one of the two', 'La altura es una de las dos']),
  ] },
  { id: 'heat', from: '#13', items: [
    kick('A color that cools down', 'Un color que se enfría'),
    plane('#14', 'float h=(1.-U.x)*1.4;vec3 c=hot(h);c=pow(c,vec3(.8));c*=step(.02,fract(U.x*7.));c=mix(c,vec3(1.),step(abs(U.x-A),.006)*step(.001,A));return raw(c);', { aspect: 3.4, h: 18, lib: CELLS, params: { A: [0, ['#15', 0.99, 4]] } }),
    table('1fr 1.6fr', [['#15', '1.3', ['almost white', 'casi blanco']], ['#15~0.6', '0.95', ['yellow', 'amarillo']], ['#15.1', '0.45', ['reddish orange', 'naranja rojizo']], ['#15.1~0.6', '0.1', ['very dark red', 'rojo muy oscuro']], ['#16', '0', ['black', 'negro']]], { lit: true, head: [['heat', 'calor'], ''] }),
    lines(['#14.2', 'Always the same order', 'Siempre el mismo orden'], ['#15.1', 'Red, then green, then blue', 'Rojo, después verde, después azul'], ['#16', '<b>heat - distance</b>', '<b>calor - distancia</b>'], ['#16.1', 'The light goes back to the dragon', 'La luz se retira hacia el dragón']),
  ] },
  { id: 'order', from: '#17', items: [
    kick('The order matters', 'El orden importa'),
    plane('#18', NIGHT + 'float d=length(p-vec2(.8,.5));vec3 v=v2(p*4.);c=vec3(.13,.11,.2);float g=smoothstep(.1,.05,v.y-v.x)*step(d,A);c=mix(c,hot(clamp(1.3-d*.9-max(A-1.1,0.)*1.1,0.,1.3)),g);float x=(d-A)*14.;c+=mix(violet,vec3(1.),.4)*exp(-x*x)*step(.01,A);return raw(c);', { h: 32, lib: CELLS, params: { A: [0, ['#18.1', 1.1, 3], ['#19', 2, 3]] } }),
    lines(['#18', 'They appear when the wave arrives', 'Aparecen cuando llega la onda'], ['#18.1', '<b>step(length(p), wave * 9)</b>', '<b>step(length(p), onda * 9)</b>'], ['#18.3', 'One thing causes the other', 'Una cosa causa la otra'], ['#19', '<b>AttackMark.cs</b>', '<b>HuellaDelAtaque.cs</b>'], ['#20', 'Before the attack light', 'Antes de la luz del ataque']),
  ] },
  { id: 'sparks', from: '#21', items: [
    kick('The sparks', 'Las chispas'),
    plane('#23', NIGHT + 'c=mix(c,vec3(.15,.1,.13),step(p.y,.1));float s=mod(T,5.)*A;for(int i=0;i<40;i++){vec2 r=r2(vec2(float(i),3.));vec2 u=r2(vec2(float(i),9.));float t=(s-r.x*r.x*2.)/(1.4+u.x*1.2);if(t<0.||t>1.)continue;vec2 q=vec2(.8+(r.y-.5)*1.1,.1+t*(.45+u.y*.4));q.x+=sin(t*5.+u.x*6.)*.05+sin(t*13.+u.y*6.)*.018+t*.08;float z=.014*(1.-t*t);c+=hot(1.1-t)*smoothstep(z,z*.4,length(p-q))+hot(.8-t*.6)*.1*exp(-dot(p-q,p-q)*900.)*(1.-t);}return raw(c);', { h: 34, lib: CELLS, params: { A: [1] } }),
    table('1fr 1fr 1fr', [['#23.2', '0', ['yellow', 'amarillo'], '100 %'], ['#23.2~0.6', '0.5', ['orange', 'naranja'], '75 %'], ['#23.2~1.2', '0.9', ['dark red', 'rojo oscuro'], '19 %']], { lit: true, head: [['age', 'edad'], 'color', ['size', 'tamaño']] }),
    lines(['#23', 'Hot air goes up', 'El aire caliente sube'], ['#24.2', '<b>random * random</b>', '<b>azar * azar</b>'], ['#24.3', 'Many at the start, few at the end', 'Muchas al principio, pocas al final'], ['#25.1', 'Two sines and the wind', 'Dos senos y el viento'], ['#26', '<b>RisingEmbers.cs</b>', '<b>Cenizas.cs</b>']),
  ] },
  { id: 'calm', from: '#27', items: [
    kick('Back to calm', 'Volver a la calma'),
    { k: 'img', src: PIC + 'chispas.jpg', w: 94, at: '#28' },
    table('1.3fr 1fr', [['#29', ['the cracks', 'las grietas'], ['they close', 'se cierran']], ['#30', ['the stones', 'las piedras'], ['they shrink', 'se encogen']], ['#31', ['the lights', 'las luces'], ['they come out', 'salen']], ['#32', ['the color', 'el color'], ['the first table', 'la primera tabla']]], { lit: true }),
    lines(['#28', 'Second 8 is second 0', 'El segundo 8 es el segundo 0'], ['#33.1', 'In a game: its own clock', 'En un juego: su propio reloj']),
  ] },
  { id: 'see', from: '#34', items: [
    kick('See it', 'Míralo'),
    watch('aftermath', [['#35', 'mark'], ['#36', 'cracks'], ['#37', 'sparks'], ['#38', 'whole'], ['#39', 'turn']]),
    lines(['#35.1', 'Before the attack light', 'Antes de la luz del ataque'], ['#36.1', 'The sides of the steps', 'Los lados de los escalones'], ['#37.1', '<b>6 vertices, 160 instances</b>', '<b>6 vértices, 160 copias</b>'], ['#38', 'Three times in a row', 'Tres veces seguidas'], ['#39', 'Full screen', 'Pantalla completa']),
  ] },
  { id: 'review', from: '#41', items: [
    kick('Review the whole attack', 'Revisa el ataque entero'),
    { k: 'img', src: PIC + 'ataque.jpg', w: 94, at: '#42' },
    table('2em 1fr', [['#43', '1', ['Pause it: is it understood?', 'Páralo: ¿se entiende?']], ['#44', '2', ['In gray', 'En gris']], ['#45', '3', ['Small, in a corner', 'Pequeño, en una esquina']], ['#46', '4', ['Without one pass', 'Sin un pase']], ['#47', '5', ['Ten times', 'Diez veces']]], { lit: true }),
    lines(['#43.2', 'A single main character in each part', 'Un solo protagonista en cada parte'], ['#46.1', 'No difference? Delete it', '¿No hay diferencia? Bórralo']),
  ] },
  { id: 'budget', from: '#48', items: [
    kick('The budget', 'El presupuesto'),
    table('1.6fr 1fr', [['#49.1', ['Energy and light', 'Energía y luz'], '0.19'], ['#49.1~0.5', ['Mark', 'Huella'], '0.10'], ['#49.1~1', ['Wave, stones, sparks', 'Onda, piedras, chispas'], '0.05'], ['#50', 'Total', '0.34 ms']], { lit: true }),
    lines(['#49', 'The limit: 0.5 ms', 'El límite: 0.5 ms'], ['#50.1', 'You do not have to use the rest', 'No tienes que usar el resto'], ['#52.1', 'Sentence, Plan, shaders', 'Frase, Plan, shaders'], ['#53.1', 'Shards of ice: another color, less weight', 'Trozos de hielo: otro color, menos peso']),
  ] },
  { id: 'try', from: '#54', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#55', '1', ['The ice attack', 'El ataque de hielo']], ['#56', '2', ['A mark with its own clock', 'Una huella con su reloj']], ['#57', '3', ['A two-second version', 'Una versión de dos segundos']]], { lit: true }),
    say('<b>Explain it:</b> how does the player know that the floor no longer burns?', '<b>Explícalo:</b> ¿cómo sabe el jugador que el suelo ya no quema?', '#59'),
  ] },
];
