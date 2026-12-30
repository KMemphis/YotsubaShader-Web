// Stage of "Counting and filling lists": lost counts, the atomic sum, the histogram, a free cell for each thread.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const HIS = 'float n=64.,k=floor(U.x*n);float h=exp(-pow((k-24.)/7.,2.))*.85+.12*exp(-pow((k-34.)/5.,2.));float w=step(.15,fract(U.x*n));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Counting and<br>filling lists', 'Contar y<br>llenar listas') },
    { k: 'img', src: '/assets/expert/histograma.jpg', w: 84, at: '#2' },
    lines(['#2', 'Is the image dark or bright?', '¿La imagen es oscura o clara?'], ['#2.1', 'Count the pixels of each tone', 'Contar los pixeles de cada tono'], ['#3.1', 'Now, all of them write in the <b>same</b> place', 'Ahora, todos escriben en el <b>mismo</b> lugar']),
  ] },
  { id: 'lost', from: '#4', items: [
    kick('Why a normal sum fails', 'Por qué falla una suma normal'),
    table('1fr 1fr 1fr', [['#5.1', ['A reads', 'A lee'], '5', '5'], ['#5.1+0.9', ['B reads', 'B lee'], '5', '5'], ['#5.1+1.8', ['A writes', 'A escribe'], '5 + 1', '6'], ['#5.1+2.7', ['B writes', 'B escribe'], '5 + 1', '6']], { at: '#5', head: [['step', 'paso'], '', ['the cell', 'la casilla']], lit: true, w: 70 }),
    lines(['#5', 'Read, add and write: three actions', 'Leer, sumar y escribir: tres acciones'], ['#6', 'Two added one. The result went up one', 'Dos sumaron uno. El resultado subió uno'], ['#6.1', 'One count was <b>lost</b>', 'Se <b>perdió</b> una cuenta']),
  ] },
  { id: 'atomic', from: '#7', items: [
    kick('The atomic sum', 'La suma atómica'),
    { k: 'code', at: '#8', cls: 's-short', code: L(cs('', 'atomicAdd(ref Boxes[box], 1u);'), cs('', 'atomicAdd(ref Cajas[caja], 1u);')) },
    table('1fr 1fr 1fr', [['#8', ['A adds', 'A suma'], '5 + 1', '6'], ['#9', ['B waits, and adds', 'B espera, y suma'], '6 + 1', '7']], { lit: true, w: 70 }),
    lines(['#9.1', 'The result is always correct', 'El resultado siempre es correcto'], ['#10', 'Only whole numbers', 'Solo números enteros'], ['#10.1', 'Decimals: × 1000, and divide at the end', 'Decimales: × 1000, y dividir al final']),
  ] },
  { id: 'histogram', from: '#11', items: [
    kick('A histogram', 'Un histograma'),
    plane('#12', HIS + 'float on=smoothstep(0.,1.,A*1.4-az(vec3(k,1.,1.))*.4);vec3 c=mix(vec3(.12),vec3(.9),k/64.);return raw(vec3(.05)+c*step(U.y,h*on+.015)*w);', { h: 30, aspect: 2.2, params: { A: [0, ['#14.1', 1, 4, 'lin']] } }),
    need(['#12', ['What do I need?', '¿Qué necesito?'], ['pixels of each tone', 'pixeles de cada tono']], ['#13', ['And for that?', '¿Y para eso?'], ['64 cells', '64 casillas']], ['#14', ['Each thread?', '¿Cada hilo?'], ['reads a pixel, adds one', 'lee un pixel, suma uno']]),
  ] },
  { id: 'three', from: '#15', items: [
    kick('Empty, count, show', 'Vaciar, contar, mostrar'),
    flow([['a', 14, 50, '#16', ['Empty', 'Vaciar']], ['b', 50, 50, '#16.2~0.4', ['Count', 'Contar'], { cls: 'accent' }], ['c', 86, 50, '#17', ['Show', 'Mostrar']]], [['a', 'b', '#16.2~0.4'], ['b', 'c', '#17', { dot: 'pink' }]], { aspect: 3, h: 20 }),
    plane('#17', HIS + 'float lo=12./64.,hi=42./64.;float x=U.x,q=mix(x,lo+x*(hi-lo),B);k=floor(q*64.);h=exp(-pow((k-24.)/7.,2.))*.85+.12*exp(-pow((k-34.)/5.,2.));vec3 c=vec3(.05)+vec3(.38,.94,.82)*step(U.y,h)*.8;float l=min(abs(x-mix(lo,0.004,B)),abs(x-mix(hi,.996,B)));c=mix(c,vec3(1.,.48,.7),step(l,.005)*A);return raw(c);', { h: 28, aspect: 2.2, params: { A: [0, ['#17', 1, 0.6]], B: [0, ['#17.1', 1, 1.6]] } }),
    lines(['#16.1', 'If each one emptied its cell, it would erase the others', 'Si cada uno vaciara su casilla, borraría a los demás'], ['#17', 'The tones at 2 % and at 98 %', 'Los tonos del 2 % y del 98 %'], ['#17.1', 'The first one, black. The second one, white', 'El primero, negro. El segundo, blanco'], ['#18.2', 'The 2 % ignores the strange cases', 'El 2 % ignora los casos raros']),
  ] },
  { id: 'see', from: '#21', items: [
    kick('See it', 'Míralo'),
    see('lists', [['#22', 'choose'], ['#23', 'plus'], ['#24', 'plus@1'], ['#25', 'slide']]),
    lines(['#23', '32 × 32 groups of 64: 65536 samples', '32 × 32 grupos de 64: 65536 muestras'], ['#24.1', 'The same cells for the three passes', 'Las mismas casillas en los tres pases'], ['#25', 'The image is adjusted', 'La imagen se ajusta']),
  ] },
  { id: 'fill', from: '#28', items: [
    kick('From counting to filling a list', 'De contar a llenar una lista'),
    { k: 'code', at: '#29', cls: 's-short', code: L(cs('', 'uint cell = atomicAdd(ref Count[0], 1u);\nList[(int)cell] = mine;'), cs('', 'uint casilla = atomicAdd(ref Cuantos[0], 1u);\nLista[(int)casilla] = lo_mio;')) },
    plane('#31', 'float n=16.,k=floor(U.x*n);vec2 f=vec2(fract(U.x*n),U.y);float g=step(.08,f.x);float y=step(.62,U.y)*step(U.y,.92),z=step(.08,U.y)*step(U.y,.38);float s=step(.55,az(vec3(k,5.,1.)));float cnt=0.,src=-1.;for(int i=0;i<16;i++){float q=step(.55,az(vec3(float(i),5.,1.)));if(q>.5){if(abs(cnt-k)<.1)src=float(i);cnt+=1.;}}vec3 c=vec3(.05);c=mix(c,mix(vec3(.16),.55+.4*cos(k*.9+vec3(0.,2.1,4.2)),s),g*y);float on=step(0.,src)*step(k,A*cnt-.5);c=mix(c,mix(vec3(.11),.55+.4*cos(src*.9+vec3(0.,2.1,4.2)),on),g*z);return raw(c);', { h: 24, aspect: 3, params: { A: [0, ['#32', 1, 2.6, 'lin']] } }),
    lines(['#29', 'It returns the number there was <b>before</b>', 'Devuelve el número que había <b>antes</b>'], ['#31.1', 'Which cell is mine?', '¿Qué casilla me toca?'], ['#32', 'A different one for each thread', 'Una distinta para cada hilo'], ['#32.1', 'No holes, and the counter says how many', 'Sin huecos, y el contador dice cuántos hay'], ['#33', 'The order is not known', 'El orden no se conoce']),
  ] },
  { id: 'cost', from: '#35', items: [
    kick('What it costs', 'Lo que cuesta'),
    table('2em 1fr', [['#37', '1', ['Your own cell? A normal write', '¿Casilla propia? Escritura normal']], ['#38', '2', ['Spread: 64 cells, fewer waits', 'Reparte: 64 casillas, menos esperas']], ['#39', '3', ['Count less: some samples are enough', 'Cuenta menos: bastan unas muestras']]], { lit: true }),
  ] },
  { id: 'review', from: '#40', items: [
    kick('Compute, reviewed', 'Repaso de compute'),
    table('2em 1fr', [['#41.1', '1', ['How many threads, and how many groups?', '¿Cuántos hilos y cuántos grupos?']], ['#41.1+0.6', '2', ['Which cell does each one write?', '¿Qué casilla escribe cada uno?']], ['#41.1+1.2', '3', ['Does it read what others write?', '¿Lee lo que otros escriben?']], ['#41.1+1.8', '4', ['Do several write in the same one?', '¿Varios escriben en la misma?']]]),
  ] },
  { id: 'try', from: '#42', items: [
    kick('Challenges', 'Retos'),
    plane('#43', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.02,.02,.05)+.05*fb(vec3(p*4.,1.),4);for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(az(vec3(f,1.,1.))*1.5+.05,az(vec3(f,2.,1.))*.9+.05),d=abs(p-q);float b=.4+.6*az(vec3(f,3.,1.));c+=vec3(.7,.8,1.)*exp(-length(d)*70.)*b;c+=vec3(.5,.7,1.)*(exp(-d.x*160.-d.y*12.)+exp(-d.y*160.-d.x*12.))*b*A;}return c*1.4;', { h: 34, params: { A: [0, ['#44', 1, 1]] }, cap: [{ at: 0, text: L('The brightest pixel', 'El pixel más brillante') }, { at: '#44', text: L('A flare in each one', 'Un destello en cada uno') }, { at: '#45', text: L('The light changes little by little', 'La luz cambia poco a poco') }] }),
    say('<b>Explain it</b> with the table of the two threads', '<b>Explícalo</b> con la tabla de los dos hilos', '#47.1'),
  ] },
];
