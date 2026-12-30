// Stage of "How the graphics card works": groups that run the same line, pixels alone, blocks of 2 × 2, the path of a triangle, the cache.
import { L, kick, say, slot, plane, table, flow, lines } from '../../lib/stage-kit.mjs';
const CELLS = (n, m, body) => `vec2 n=vec2(${n}.,${m}.),k=floor(U*n),f=fract(U*n);float g=step(.07,f.x)*step(.07,f.y);${body}`;
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('How the graphics<br>card works', 'Cómo trabaja<br>la tarjeta gráfica') },
    table('2em 1fr', [['#1', '1', ['Many threads do the same at once', 'Muchos hilos hacen lo mismo a la vez']], ['#1~0.2', '2', ['Each thread is alone', 'Cada hilo está solo']], ['#1~0.4', '3', ['Pixels in groups of four', 'Pixeles de cuatro en cuatro']], ['#1~0.6', '4', ['The path of a triangle', 'El camino de un triángulo']], ['#1~0.8', '5', ['Reading memory is slow', 'Leer memoria es lento']]]),
  ] },
  { id: 'threads', from: '#3', items: [
    kick('1. Many threads, the same line', '1. Muchos hilos, la misma línea'),
    plane('#4', CELLS(24, 14, 'float gx=floor(k.x/8.),gy=floor(k.y/7.),id=gx+gy*3.,t=T*1.6-id*.55,row=6.-mod(k.y,7.);float on=B*step(row,fract(t*.25)*7.);vec3 c=mix(vec3(.10,.10,.14),mix(vec3(.38,.94,.82),vec3(1.,.48,.7),fract(id*.37)),max(on*.85,A*step(az(vec3(k,2.)),A)*.35*(1.-B)));return raw(c*mix(.3,1.,g));'), { h: 40, params: { A: [0, ['#4.1', 1, 2.5]], B: [0, ['#5.1', 1, 0.8]] } }),
    lines(['#4', 'One thread: one execution of your shader', 'Un hilo: una ejecución de tu shader'], ['#4.1', '1920 × 1080 = two million threads', '1920 × 1080 = dos millones de hilos'], ['#5.1', 'In a group, all run <b>the same line</b>', 'En un grupo, todos ejecutan <b>la misma línea</b>'], ['#5.2', 'Only the numbers are different', 'Solo cambian los números']),
  ] },
  { id: 'if', from: '#6', items: [
    kick('An if inside a group', 'Un if dentro de un grupo'),
    { k: 'row', items: [
      plane('#6', CELLS(16, 16, 'float w=step(7.5,k.x),same=1.;vec2 q=floor(k/8.);vec3 c=mix(vec3(.16,.17,.24),vec3(1.,.48,.7),w);return raw(c*mix(.3,1.,g));'), { w: 38, aspect: 1, cap: L('nearby pixels decide the same', 'los cercanos deciden lo mismo') }),
      plane('#7', CELLS(16, 16, 'float w=step(.72,az(vec3(k,4.)));vec3 c=mix(vec3(.45,.2,.3),vec3(1.,.48,.7),w);c=mix(c,vec3(.45,.2,.3),1.-w);return raw(c*mix(.3,1.,g));'), { w: 38, aspect: 1, cap: L('each pixel decides alone', 'cada pixel decide por su cuenta') }) ] },
    lines(['#7', 'One thread enters: the whole group waits', 'Entra un hilo: espera todo el grupo'], ['#7.1', 'The left image saves work', 'La imagen de la izquierda ahorra trabajo'], ['#7.2', 'The right one saves little', 'La de la derecha ahorra poco']),
  ] },
  { id: 'alone', from: '#8', items: [
    kick('2. Each thread is alone', '2. Cada hilo está solo'),
    slot(
      flow([['a', 25, 50, '#9', ['Pixel A', 'Pixel A'], { sub: ['working', 'trabajando'] }], ['b', 75, 50, '#9', ['Pixel B', 'Pixel B'], { sub: ['working', 'trabajando'] }]], [['a', 'b', '#9', { label: ['its color does not exist yet', 'su color todavía no existe'], run: false, ly: -34 }]], { out: '#10', aspect: 2.2, h: 34 }),
      flow([['e', 14, 50, '#10.2', ['Scene', 'Escena']], ['t', 50, 50, '#10.2~0.5', ['A finished texture', 'Una textura terminada'], { cls: 'accent' }], ['d', 86, 50, '#10.3', ['Blur', 'Desenfoque']]], [['e', 't', '#10.2~0.5'], ['t', 'd', '#10.3', { dot: 'pink' }]], { at: '#10', aspect: 2.6, h: 34 })),
    say('To read the work of another thread, that work must be <b>finished</b>', 'Para leer lo que hizo otro hilo, ese trabajo tiene que haber <b>terminado</b>', '#11'),
  ] },
  { id: 'quad', from: '#12', items: [
    kick('3. Four by four', '3. De cuatro en cuatro'),
    plane('#13.1', CELLS(16, 10, 'vec2 q=floor(k*.5),b=fract(U*n*.5);float e=step(b.x,.04)+step(b.y,.04);vec2 p=(k+.5)/n;float in1=step(0.,p.y-.12)*step(p.y,.12+.8*(1.-abs(p.x-.5)*2.2));float th=step(abs(p.y-(.1+p.x*.35)),.045);float tri=mix(in1,th,B);vec2 r=(q*2.+.5)/n;float any=0.;for(int i=0;i<4;i++){vec2 s=(q*2.+vec2(i%2,i/2)+.5)/n;any=max(any,mix(step(0.,s.y-.12)*step(s.y,.12+.8*(1.-abs(s.x-.5)*2.2)),step(abs(s.y-(.1+s.x*.35)),.045),B));}vec3 c=mix(vec3(.10,.10,.14),vec3(.5,.18,.24),any);c=mix(c,vec3(.38,.94,.82),tri);c*=mix(.3,1.,g);return raw(mix(c,vec3(1.),min(e,1.)*.5));'), { h: 42, params: { B: [0, ['#15.1', 1, 0.8]] } }),
    lines(['#13.1', 'Blocks of 2 × 2 pixels', 'Bloques de 2 × 2 pixeles'], ['#13.2', 'Subtracting two neighbors: the <b>derivative</b>', 'Restar dos vecinos: la <b>derivada</b>'], ['#14', 'Smooth edges, mipmaps and normals', 'Bordes suaves, mipmaps y normales'], ['#15.1', 'In red: pixels calculated and thrown away', 'En rojo: pixeles calculados y tirados'], ['#15.2', 'Very small triangles are expensive', 'Los triángulos muy pequeños salen caros']),
  ] },
  { id: 'path', from: '#16', items: [
    kick('4. The path of a triangle', '4. El camino de un triángulo'),
    flow([['v', 14, 30, '#16.1', 'Vertex', { cls: 'accent' }], ['r', 38, 30, '#16.1', ['Raster', 'Raster'], { sub: ['which pixels', 'qué pixeles'] }], ['z', 62, 30, '#16.1', ['Early depth', 'Profundidad'], { sub: ['is it hidden?', '¿está tapado?'], hl: [['#17.2', '#18']] }], ['f', 86, 30, '#16.1', 'Fragment', { cls: 'accent' }], ['c', 30, 80, '#18', 'Compute', { cls: 'accent' }], ['b', 72, 80, '#18.1~0.5', ['A buffer or an image', 'Un buffer o una imagen']]], [['v', 'r', '#16.1'], ['r', 'z', '#16.1'], ['z', 'f', '#16.1'], ['c', 'b', '#18.1~0.5', { dot: 'pink' }]], { aspect: 1.7, h: 46 }),
    lines(['#17', 'In pink, what you write. The rest is configured', 'En rosa, lo que escribes. Lo demás se configura'], ['#17.3', 'One line of code can turn it off', 'Una línea de código puede desactivarla'], ['#18', 'A compute shader does not follow this path', 'Un compute shader no sigue este camino']),
  ] },
  { id: 'memory', from: '#19', items: [
    kick('5. Reading memory is slow', '5. Leer memoria es lento'),
    table('1.5fr 1fr', [['#20', ['Adding, multiplying', 'Sumar, multiplicar'], ['very little time', 'muy poco tiempo']], ['#20.1', ['Reading a texture', 'Leer una textura'], ['much more time', 'mucho más tiempo']]], { lit: true }),
    flow([['p', 14, 50, '#21', ['Processor', 'Procesador']], ['k', 47, 50, '#21.1', ['Cache', 'Caché'], { cls: 'accent', sub: ['small, close', 'pequeña, cerca'] }], ['m', 84, 50, '#21.3', ['Memory', 'Memoria'], { sub: ['big, far', 'grande, lejos'] }]], [['k', 'p', '#21.2', { color: 'mint' }], ['m', 'k', '#21.3', { dot: 'pink' }]], { aspect: 2.6, h: 30 }),
    lines(['#21', 'The latest data stay close', 'Los datos recientes se quedan cerca'], ['#21.2', 'If the next one is beside it, it is already there', 'Si el siguiente está al lado, ya está ahí'], ['#21.3', 'If it is somewhere else, you have to go and get it', 'Si está en otro lugar, hay que ir a buscarlo']),
  ] },
  { id: 'reason', from: '#23', items: [
    kick('Reason before going on', 'Razona antes de seguir'),
    table('1.35fr 1fr', [['#24', ['Read the final color of the neighbor?', '¿Leer el color final del vecino?'], { t: L('it does not exist yet', 'todavía no existe'), at: '#27' }], ['#25', ['A million triangles in 100 pixels?', '¿Un millón de triángulos en 100 pixeles?'], { t: L('almost all the work is lost', 'se tira casi todo'), at: '#27~0.35' }], ['#26', ['Which if saves more?', '¿Qué if ahorra más?'], { t: L('the one that divides in halves', 'el que separa en mitades'), at: '#27~0.75' }]]),
    say('<b>Explain it yourself</b>', '<b>Explícalo tú</b>', '#28'),
  ] },
];
