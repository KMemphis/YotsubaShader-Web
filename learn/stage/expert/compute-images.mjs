// Stage of "Compute with images": reading neighbors, two buffers, the average of the eight, two substances.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const SPOT = 'float cr(vec2 p,float g){p+=.07*vec2(sn(vec3(p*5.,1.)),sn(vec3(p*5.,7.)));float r=length(p),n=sn(vec3(p*7.,3.))*2.2+sn(vec3(p*13.,5.))*1.1;float w=sin(r*42.+n)*.5+.5;return smoothstep(.42,.68,w)*smoothstep(g,g-.12,r);}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Compute with images', 'Compute con imágenes') },
    { k: 'img', src: '/assets/expert/coral.jpg', w: 72, at: '#1.1' },
    lines(['#2', 'A stain that grows by itself', 'Una mancha que crece sola'], ['#2.1', 'Each point looks at its neighbors', 'Cada punto mira a sus vecinos'], ['#3', 'New: a thread reads the cells of others', 'Lo nuevo: un hilo lee casillas de otros']),
  ] },
  { id: 'danger', from: '#4', items: [
    kick('The danger', 'El peligro'),
    plane('#5', 'float n=9.,x=U.x*n,k=floor(x);vec2 f=vec2(fract(x),U.y);float o=mod(floor(T*1.2),9.);float don=step(az(vec3(k,floor(T/7.5),1.)),fract(T/7.5));float row=step(.3,U.y)*step(U.y,.7);float g=step(.05,f.x)*step(f.x,.95)*row;vec3 c=mix(vec3(.28,.3,.42),vec3(1.,.48,.7),don);c=mix(vec3(.05),c,g);float me=step(abs(k-4.),.1),nb=step(abs(abs(k-4.)-1.),.1);c+=vec3(.38,.94,.82)*nb*g*.25;c=mix(c,vec3(1.),me*row*(1.-g)*0.+me*step(abs(U.y-.76),.02));return raw(c);', { h: 22, aspect: 3.4, cap: L('grey: old number. pink: new number', 'gris: número viejo. rosa: número nuevo') }),
    lines(['#5', 'One buffer: everybody reads and writes in it', 'Un solo buffer: todos leen y escriben en él'], ['#6', 'Old or new?', '¿El viejo o el nuevo?'], ['#6.1', 'It depends on who arrived first', 'Depende de quién llegó antes'], ['#6.2', 'A different result in each image', 'Un resultado distinto en cada imagen']),
  ] },
  { id: 'two', from: '#7', items: [
    kick('Two buffers', 'Dos buffers'),
    flow([['a', 14, 30, '#7', ['Cells', 'Celdas'], { sub: ['only read', 'solo se lee'] }], ['c', 50, 30, '#7.1~0.5', 'Compute', { cls: 'accent' }], ['b', 86, 30, '#7.1', ['New ones', 'Nuevas'], { sub: ['only written', 'solo se escribe'] }], ['d', 50, 80, '#7.3', ['Copy, or swap', 'Copiar, o intercambiar']]], [['a', 'c', '#7.1~0.5'], ['c', 'b', '#7.1~0.7', { dot: 'pink' }], ['b', 'd', '#7.3'], ['d', 'a', '#7.3~0.6']], { aspect: 1.9, h: 40 }),
    lines(['#7.2', 'All the threads read the old numbers', 'Todos los hilos leen los números viejos'], ['#8', 'It is called <b>ping-pong</b>', 'Se llama <b>ping-pong</b>']),
  ] },
  { id: 'neighbors', from: '#9', items: [
    kick('The average of the eight neighbors', 'La media de las ocho vecinas'),
    plane('#10', 'vec2 k=floor(U*3.)-1.,f=fract(U*3.);float g=step(.05,f.x)*step(.05,f.y)*step(f.x,.95)*step(f.y,.95);float m=abs(k.x)+abs(k.y);vec3 c=m<.5?vec3(.9):m<1.5?vec3(1.,.48,.7):vec3(.45,.35,.65);float on=m<.5?1.:m<1.5?A:B;return raw(mix(vec3(.06),mix(vec3(.13),c,on),g));', { aspect: 1, w: 34, h: 30, params: { A: [0, ['#10.1', 1, 0.7]], B: [0, ['#10.1~0.6', 1, 0.7]] } }),
    table('1fr 1fr 1fr', [['#10.1', ['4 sides', '4 lados'], '4 × 0.2', '0.8'], ['#10.1~0.6', ['4 corners', '4 puntas'], '4 × 0.05', '0.2']], { w: 66 }),
    slot(table('1fr 1fr 1fr', [['#11', '0.8', '0.2', ['+0.6, it goes up', '+0.6, sube']], ['#11+0.8', '0.2', '0.8', ['-0.6, it goes down', '-0.6, baja']]], { at: '#11', head: [['average', 'media'], ['mine', 'el mío'], ['average - mine', 'media - mío']], w: 74 })),
    lines(['#12', '<b>Diffusion:</b> everything tends to spread', '<b>Difusión:</b> todo tiende a repartirse'], ['#12.1', 'Heat, smoke, water waves', 'Calor, humo, ondas del agua']),
  ] },
  { id: 'substances', from: '#13', items: [
    kick('Two substances, four rules', 'Dos sustancias, cuatro reglas'),
    plane('#14', 'vec2 p=(U-.5)*vec2(1.6,1.)*1.6;float v=cr(p,A)+cr(p-vec2(.8,.35),A*.6)+cr(p+vec2(.75,-.2),A*.7);return raw(mix(vec3(.12,.2,.33),vec3(1.,.72,.6),min(v,1.)));', { lib: SPOT, h: 32, params: { A: [0.1, ['#15', 0.35, 3, 'lin'], ['#16', 0.7, 3, 'lin'], ['#19', 1.4, 7, 'lin']] } }),
    table('2em 1fr', [['#15', '1', ['A and B spread; A, twice as fast', 'A y B se reparten; A, el doble de rápido']], ['#16', '2', ['A with a lot of B becomes B', 'A con mucho B se convierte en B']], ['#17', '3', ['A is added little by little', 'Se añade A poco a poco']], ['#18', '4', ['B disappears little by little', 'B desaparece poco a poco']]], { lit: true }),
    lines(['#19', 'No rule says “draw a ring”', 'Ninguna regla dice «dibuja un anillo»'], ['#19.2', '<b>Reaction and diffusion</b>: two numbers change the shape', '<b>Reacción y difusión</b>: dos números cambian la forma']),
  ] },
  { id: 'shader', from: '#20', items: [
    kick('Three parts', 'Tres partes'),
    flow([['a', 14, 50, '#21', ['Calculate', 'Calcular'], { cls: 'accent' }], ['b', 50, 50, '#21~0.4', ['Copy', 'Copiar']], ['c', 86, 50, '#21~0.7', ['Show', 'Mostrar'], { cls: 'accent' }]], [['a', 'b', '#21~0.4'], ['b', 'c', '#21~0.7', { dot: 'pink' }]], { aspect: 3, h: 22 }),
    lines(['#22', '⟦clamp⟧: do not read outside the edge', '⟦clamp⟧: no leer fuera del borde'], ['#23', 'The amount of B is a height', 'La cantidad de B es una altura'], ['#23.1', 'Neighbor heights: a slope, and with it the light', 'Alturas vecinas: una pendiente, y con ella la luz']),
    plane('#23', 'vec2 p=(U-.5)*vec2(1.6,1.)*1.6;vec2 e=vec2(.012,0.);float h=cr(p,1.3);vec2 g=vec2(cr(p+e.xy,1.3)-cr(p-e.xy,1.3),cr(p+e.yx,1.3)-cr(p-e.yx,1.3));vec3 n=normalize(vec3(-g*1.2,1.));float l=max(dot(n,normalize(vec3(-.5,.6,.7))),0.);vec3 b=mix(vec3(.12,.2,.33),vec3(1.,.72,.6),h);return raw(mix(vec3(h),b*(.35+.85*l),A));', { lib: SPOT, h: 32, params: { A: [0, ['#23.1', 1, 1]] } }),
  ] },
  { id: 'see', from: '#25', items: [
    kick('See it', 'Míralo'),
    see('compute-images', [['#26', 'choose'], ['#26.2', 'type:163840'], ['#27', 'plus'], ['#28', 'plus@1'], ['#30', 'type:0.063']]),
    lines(['#27.1', 'The same buffers, shared', 'Los mismos buffers, compartidos'], ['#29', 'Wait a few seconds', 'Espera unos segundos'], ['#30', 'Two numbers, another shape', 'Dos números, otra forma']),
  ] },
  { id: 'buffer', from: '#32', items: [
    kick('Buffer or texture?', '¿Buffer o textura?'),
    table('1fr 1.6fr', [['#33.1', ['Texture', 'Textura'], ['image effects in your game', 'efectos de imagen en tu juego']], ['#34.1', 'Buffer', ['the same on all cards, easy to see', 'igual en todas las tarjetas, fácil de ver']]], { lit: true }),
  ] },
  { id: 'try', from: '#36', items: [
    kick('Challenges', 'Retos'),
    plane('#37', 'vec2 p=(U-.5)*vec2(1.6,1.)*1.6;float v=cr(p,1.6)*step(length(p),.62);vec2 k=floor(U*vec2(40.,25.));float o=floor(T*3.);float life=step(.62,az(vec3(k,o))*.5+sn(vec3(k*.35,o*.4))*.75)*step(.1,fract(U.x*40.))*step(.1,fract(U.y*25.));return raw(mix(mix(vec3(.12,.2,.33),vec3(1.,.72,.6),v),vec3(.05)+vec3(.38,.94,.82)*life,A));', { lib: SPOT, h: 34, params: { A: [0, ['#38', 1, 0.6]] }, cap: [{ at: 0, text: L('Only inside a circle', 'Solo dentro de un círculo') }, { at: '#38', text: L('The game of life', 'El juego de la vida') }, { at: '#39', text: L('A corruption mask', 'Una máscara de corrupción') }] }),
    say('<b>Explain it:</b> same code, one buffer, different results', '<b>Explícalo:</b> mismo código, un buffer, resultados distintos', '#41'),
  ] },
];
