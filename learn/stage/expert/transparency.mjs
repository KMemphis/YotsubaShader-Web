// Stage of "Transparency": the order changes the result, sorting, discarding, a weighted sum, logarithms.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const GL = 'float sq(vec2 p,vec2 c,float s){vec2 d=abs(p-c)-s;return step(max(d.x,d.y),0.);}';
const P = 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec2 z=floor(p*6.);vec3 b=vec3(.1+.05*mod(z.x+z.y,2.));';
const THREE = 'float a=sq(p,vec2(-.3,.12),.38),q=sq(p,vec2(.02,-.14),.38),e=sq(p,vec2(.34,.14),.38);vec3 R=vec3(1.,.2,.25),G2=vec3(.2,.9,.45),B2=vec3(.25,.4,1.);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Transparency', 'Transparencia') },
    plane('#2', P + THREE + 'vec3 c1=mix(mix(mix(b,R,a*.5),G2,q*.5),B2,e*.5),c2=mix(mix(mix(b,B2,e*.5),G2,q*.5),R,a*.5);float k=step(.5,fract(T*.35));return raw(mix(c1,c2,k*A));', { lib: GL, h: 42, params: { A: [0, ['#2.1', 1, 0.3]] } }),
    lines(['#2', 'One glass in front of another', 'Un cristal delante de otro'], ['#2.1', 'The order changes, the image changes', 'Cambia el orden, cambia la imagen']),
  ] },
  { id: 'order', from: '#3', items: [
    kick('Why the order matters', 'Por qué importa el orden'),
    mono('#4', ['color = glass * alpha + color * (1f - alpha)', 'color = cristal * alfa + color * (1f - alfa)']),
    table('1.3fr 1fr 1fr', [['#5', ['red, then blue', 'rojo y después azul'], '0 → 0.5', '0.25'], ['#5.1~0.5', ['blue, then red', 'azul y después rojo'], '0 → 0', '0.5']], { at: '#5', head: [['order', 'orden'], ['first glass', 'primer cristal'], ['final red', 'rojo final']] }),
    { k: 'row', items: [plane('#5', 'return raw(vec3(.25,0.,.5));', { w: 22, aspect: 1.4 }), plane('#5.1~0.5', 'return raw(vec3(.5,0.,.25));', { w: 22, aspect: 1.4 })] },
    lines(['#6', 'Twice as much red', 'El doble de rojo'], ['#6.1', 'The correct one starts with the farthest', 'El correcto empieza por el más lejano'], ['#7.2', 'Transparent objects read the depth, but do not write it', 'Los transparentes leen la profundidad, pero no la escriben']),
  ] },
  { id: 'three', from: '#8', items: [
    kick('Three solutions', 'Tres soluciones'),
    slot(
      plane('#9', P + 'float an=T*.6*A;vec2 u=rot(p,.5+an),v=rot(p,-.5+an*.3);float a=step(abs(u.y),.16)*step(abs(u.x),.85),q=step(abs(v.y),.16)*step(abs(v.x),.85);vec3 c=mix(mix(b,vec3(1.,.2,.25),a*.55),vec3(.25,.4,1.),q*.55);return raw(c);', { lib: GL, out: '#10', h: 36, params: { A: [0, ['#9.4', 1, 1]] } }),
      plane('#10', P + 'vec2 k=floor(gl_FragCoord.xy/4.);float m=mod(k.x+k.y,2.);float d=length(p)-.6;vec3 c=mix(b,vec3(1.,.55,.3)*(.7+.4*p.y),step(d,0.)*mix(1.,m,A));return raw(c);', { out: '#11', h: 36, params: { A: [0, ['#10.2', 1, 0.6]] } }),
      flow([['a', 20, 30, '#11.1', '2 + 5'], ['b', 20, 74, '#11.1~0.4', '5 + 2'], ['c', 74, 52, '#11.1~0.7', '7', { cls: 'accent' }]], [['a', 'c', '#11.1~0.7'], ['b', 'c', '#11.1~0.7']], { at: '#11', aspect: 2, h: 36 })),
    table('2em 1fr 1.4fr', [['#9', '1', ['Sort', 'Ordenar'], ['it fails if two cross', 'falla si dos se cruzan']], ['#10', '2', ['Do not mix', 'No mezclar'], ['leaves, hair; grain is seen', 'hojas, pelo; se ve grano']], ['#11', '3', ['Add', 'Sumar'], ['the order does not matter', 'el orden da igual']]], { lit: true }),
  ] },
  { id: 'weighted', from: '#12', items: [
    kick('The weighted sum', 'La suma ponderada'),
    need(['#13', ['What do I need?', '¿Qué necesito?'], ['average color, and how much they cover', 'color medio, y cuánto tapan']]),
    table('1.2fr 1.6fr', [['#14.1', ['sum of colors', 'suma de colores'], ['color × weight', 'color × peso']], ['#14.1~0.6', ['sum of weights', 'suma de pesos'], ['weight', 'peso']], ['#14.2', ['at the end', 'al final'], ['colors / weights', 'colores / pesos']]], { lit: true }),
    lines(['#14.3', 'The near and the opaque weigh more', 'Lo cercano y lo opaco pesan más'], ['#15.2', '0.5 × 0.5 = <b>0.25</b> of the light gets through', '0.5 × 0.5 = <b>0.25</b> de la luz pasa'], ['#15.3', 'But the GPU is <b>adding</b>', 'Pero la GPU está <b>sumando</b>']),
  ] },
  { id: 'log', from: '#16', items: [
    kick('A logarithm turns × into +', 'Un logaritmo convierte × en +'),
    table('1fr 1fr 1fr', [['#16', '0.5 × 0.5', '=', '0.25'], ['#16.0~0.6', '-0.693 + -0.693', '=', '-1.386'], ['#17', '⟦exp(-1.386)⟧', '=', '0.25']], { cls: 'mono', lit: true }),
    { k: 'graph', at: '#16', h: 32, aspect: 2, x: [0.05, 1], y: [-3, 0], ty: [-3, -1.386, -0.693, 0], tx: [0.25, 0.5, 1], curves: [{ f: 'Math.log(x)', at: '#16' }], probe: { at: '#16', x: [1, ['#16.0~0.4', 0.5, 1], ['#16.0~0.8', 0.25, 1]] } },
    lines(['#17.1', 'You need to multiply and can only add? Add logarithms', '¿Necesitas multiplicar y solo puedes sumar? Suma logaritmos'], ['#18.1', 'It is called <b>OIT</b>', 'Se llama <b>OIT</b>']),
  ] },
  { id: 'shader', from: '#19', items: [
    kick('Two images, both adding', 'Dos imágenes, las dos sumando'),
    flow([['s', 14, 50, '#21', ['Glasses', 'Cristales'], { cls: 'accent' }], ['a', 50, 22, '#21~0.4', ['How much they cover', 'Cuánto tapan']], ['b', 50, 78, '#21~0.6', ['Sum, with weights', 'Suma, con pesos']], ['j', 86, 50, '#21.3', ['Join', 'Juntar'], { cls: 'accent' }]], [['s', 'a', '#21~0.4'], ['s', 'b', '#21~0.6'], ['a', 'j', '#21.3', { dot: 'pink' }], ['b', 'j', '#21.3', { dot: 'pink' }]], { aspect: 2, h: 42 }),
    say('The weight goes in the alpha of the sum', 'El peso va en el alfa de la suma', '#21.2'),
  ] },
  { id: 'see', from: '#23', items: [
    kick('See it', 'Míralo'),
    see('transparency', [['#24', 'choose'], ['#25', 'slide'], ['#26', 'choose@1'], ['#26.1', 'plus'], ['#27', 'slide@1']]),
    lines(['#25.1', 'The glasses did not move. The image did change', 'Los cristales no se movieron. La imagen sí cambió'], ['#26', 'Now, with sums', 'Ahora, con sumas'], ['#27.1', 'Same image in any order', 'La misma imagen en cualquier orden']),
  ] },
  { id: 'which', from: '#29', items: [
    kick('When to use each one', 'Cuándo usar cada una'),
    table('1.3fr 1fr', [['#30', ['a window, a glass', 'una ventana, un vaso'], ['sort', 'ordenar']], ['#30+0.5', ['leaves, hair, a character that fades', 'hojas, pelo, un personaje que desaparece'], ['do not mix', 'no mezclar']], ['#30+1', ['many glasses that cross', 'muchos cristales que se cruzan'], ['weighted sum', 'suma ponderada']], ['#31', ['fire, sparks, light', 'fuego, chispas, luz'], 'Add']]),
    plane('#31.1', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 c=vec3(.01);for(int i=0;i<26;i++){float f=float(i),k=fract(T*.35+az(vec3(f,1.,1.)));vec2 q=vec2((az(vec3(f,2.,1.))-.5)*.9*(1.-k*.5)+.08*sin(T*2.+f),k*1.7-.9);c+=mix(vec3(1.,.5,.12),vec3(.8,.08,.05),k)*exp(-length(p-q)*(9.+k*10.))*(1.-k);}return c*1.6;', { h: 28 }),
  ] },
  { id: 'try', from: '#32', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#33', '1', ['Discard pixels at random, by their alpha', 'Descarta pixeles al azar, según el alfa']], ['#34', '2', ['Another weight: which glasses stand out?', 'Otro peso: ¿qué cristales se notan más?']], ['#35', '3', ['An opaque model among the glasses', 'Un modelo opaco entre los cristales']]], { lit: true }),
    say('<b>Explain it</b> to somebody who does not program', '<b>Explícaselo</b> a alguien que no programa', '#37'),
  ] },
];
