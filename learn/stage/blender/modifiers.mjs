// Stage of "Modifiers": the mesh and its result, a bevel for every piece, copies in a line and in a circle, the other side, a hole, the order of the list, and three materials in one color.
import { L, kick, say, slot, table, lines, need, mesh, act, hub, pic, plane, code, chain } from '../../lib/stage-kit.mjs';
import { tube, cone, join } from '../../lib/stage-shapes.mjs';
const G = Math.PI * 2 / 3, pal = ['#a9754a', '#e0b455', '#8d8d9c', '#ff8fb6'];
const main = [tube([-.35, 0, 1.35], [.35, 0, 1.35], .055, 16), 0], ring = (x, c = 3) => [tube([x - .012, 0, 1.35], [x + .012, 0, 1.35], .066, 16), c];
const leg = (g) => [tube([.05 * Math.cos(g), .05 * Math.sin(g), 1.08], [.5 * Math.cos(g), .5 * Math.sin(g), .05], .024, 4), 0], tip = (g, c = 3) => [cone([.5 * Math.cos(g), .5 * Math.sin(g), .07], [.5 * Math.cos(g), .5 * Math.sin(g), 0], .026, 10), c];
const knob = (s, c = 3) => [tube([.2, s * .05, 1.35], [.2, s * .1, 1.35], .027, 12), c];
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Modifiers', 'Modificadores') },
    pic('telescope-steps', '#1'),
    lines(['#2.1', 'Perfect edges, and no rings', 'Bordes perfectos, y sin anillos'], ['#2.3', 'And if you want thinner edges?', '¿Y si quieres los bordes más finos?'], ['#2.4', 'By hand: nine pieces again', 'A mano: nueve piezas otra vez'], ['#3', 'Let Blender do that work', 'Deja ese trabajo a Blender']),
  ] },
  { id: 'what', from: '#5', items: [
    kick('Your mesh stays the same', 'Tu malla queda igual'),
    mesh([], [['#5', 'a'], ['#6.2', 'b', 0.8]], { states: { a: join(ring(-.13, 1), ring(-.13), ring(-.13)), b: join(ring(-.13, 1), ring(0), ring(.13)) }, pal, spin: 0, h: 34, w: 80, cam: { yaw: 35, pitch: 16, dist: 0.46, z: 1.35 } }),
    chain('#6', ['#6.1', 'your mesh', 'tu malla'], ['#6.2', 'modifier', 'modificador'], ['#6.2~0.6', 'what you see', 'lo que ves']),
    table('1.6fr 1fr', [['#7.1', ['it can be said with numbers', 'se puede decir con números'], ['modifier', 'modificador']], ['#7.2', ['it depends on what you see', 'depende de lo que ves'], ['by hand', 'a mano']]], { lit: true }),
  ] },
  { id: 'bevel', from: '#8', items: [
    kick('Edges that catch the light', 'Bordes que atrapan la luz'),
    slot(
      plane('#8', 'vec2 p=(U-vec2(.5,.36))*vec2(1.6,1.);vec2 q=abs(p)-vec2(.42,.26);float r=A*.12;float d=length(max(q+r,0.))+min(max(q.x+r,q.y+r),0.)-r;vec3 c=vec3(.05,.04,.09);float t=smoothstep(.004,-.004,d);vec2 g=normalize(max(q+r,vec2(1e-4)));float k=pow(max(0.,1.-abs(atan(g.y,g.x)-.8)*1.2),3.)*step(0.,q.x+r)*step(0.,q.y+r)*step(0.,p.y)*smoothstep(-.05,-.01,d)*A;vec3 b=vec3(.42,.3,.14)*(.6+U.y*.6)+vec3(1.,.9,.7)*k*1.3;return raw(mix(c,b,t));', { h: 34, out: '#11', params: { A: [0, ['#9.1', 1, 1.2]] }, cap: L('a corner, seen from the side', 'una esquina, vista de lado') }),
      act('c06-bevel', [['#11', 'hide'], ['#12', 'scale'], ['#13', 'pick'], ['#13.1', 'tab'], ['#14', 'add'], ['#15', 'amount'], ['#20', 'copy'], ['#22', 20.4], ['#23', 'look']], { at: '#11' })),
    table('1.2fr 1.4fr', [['#12', 'Ctrl + A', 'Scale'], ['#14', 'Add Modifier', 'bevel'], ['#15', 'Amount · Segments', '0.004 · 2'], ['#22', 'F3', 'copy modifiers']], { lit: true }),
    lines(['#9', 'Almost no edge is a perfect line', 'Casi ningún borde es perfecto'], ['#9.1', 'A narrow strip reflects the light', 'Una franja estrecha refleja la luz'], ['#17.1', 'It works before the scale', 'Trabaja antes de la escala'], ['#17.3', 'Without applying it, the bevel shrinks', 'Sin aplicarla, el bisel se encoge'], ['#18.2', 'About 3 out of every 100', 'Unos 3 de cada 100'], ['#21.1', 'The active piece: the lightest outline', 'La activa: la del borde más claro'], ['#23', 'The active one gives; the others receive', 'La activa da; las demás reciben']),
  ] },
  { id: 'array', from: '#24', items: [
    kick('Array: copies in a line', 'Array: copias en línea'),
    slot(
      mesh([], [['#24', 'a'], ['#25.1', 'b', 0.9]], { states: { a: join(main, ring(-.13), ring(-.13), ring(-.13)), b: join(main, ring(-.13), ring(0), ring(.13)) }, pal, spin: 0, h: 38, w: 80, out: '#26', cam: { yaw: 25, pitch: 14, dist: 0.85, z: 1.35 } }),
      act('c06-array', [['#26', 'ring'], ['#26.1', 9.5], ['#26.2', 15.8], ['#27', 'apply'], ['#28', 'add'], ['#29', 'method'], ['#30', 'offset'], ['#30.1', 'count']], { at: '#26' })),
    table('1.3fr 1.2fr', [['#26', ['ring', 'anillo'], '0.124 · 0.124 · 0.02'], ['#29', 'Offset Method', 'Offset'], ['#30', 'Translation X', '0.13'], ['#30.1', 'Count', '3']], { lit: true }),
    lines(['#25', 'Three rings, 13 centimeters apart', 'Tres anillos, cada 13 centímetros'], ['#32.1', 'The ring turned, and its axes too', 'El anillo giró, y sus ejes también'], ['#32.2', 'Applied: X is X again', 'Aplicado: X vuelve a ser X']),
  ] },
  { id: 'circle', from: '#33', items: [
    kick('And in a circle', 'Y en círculo'),
    slot(
      mesh([], [['#33', 'a'], ['#34.1', 'b', 1]], { states: { a: join(leg(0), leg(G), leg(2 * G), tip(0), tip(0), tip(0)), b: join(leg(0), leg(G), leg(2 * G), tip(0), tip(G), tip(2 * G)) }, pal, spin: 0, h: 38, w: 80, out: '#35', show: { grid: 1 }, gridSize: 1, cam: { yaw: 25, pitch: 30, dist: 2.6, z: 0.4 } }),
      act('c06-tips', [['#35', 'cone'], ['#35.1', 8.5], ['#35.2', 14], ['#36', 'apply'], ['#37', 'add'], ['#37~0.5', 'shape']], { at: '#35' })),
    table('1.3fr 1.2fr', [['#35', ['cone', 'cono'], '0.04 · 0.04 · 0.07'], ['#36', 'Ctrl + A', 'All Transforms'], ['#37', 'Array · Shape', 'Circle']], { lit: true }),
    lines(['#36.1', 'The origin, at the center', 'El origen, en el centro'], ['#39', 'The copies turn around the origin', 'Las copias giran alrededor del origen']),
  ] },
  { id: 'mirror', from: '#40', items: [
    kick('Mirror: the other side', 'Mirror: el otro lado'),
    slot(
      mesh([], [['#40', 'a'], ['#41.1', 'b', 0.9]], { states: { a: join(main, knob(-1), knob(-1)), b: join(main, knob(-1), knob(1)) }, pal, spin: 0, h: 38, w: 80, out: '#42', cam: { yaw: 25, pitch: 48, dist: 0.95, z: 1.35, x: .1 } }),
      act('c06-mirror', [['#42', 'knob'], ['#42.1', 9], ['#42.2', 15.5], ['#43', 'apply'], ['#44', 'add'], ['#45', 'object'], ['#46', 'axis'], ['#48', 'look']], { at: '#42' })),
    table('1.3fr 1.2fr', [['#42', ['knob', 'mando'], '0.05 · 0.05 · 0.03'], ['#45', 'Mirror Object', ['the tube', 'el tubo']], ['#46', 'Axis', 'Y']], { lit: true }),
    lines(['#45.1', 'The mirror, at the center of the tube', 'El espejo, en el centro del tubo'], ['#48.1', 'Half a face, and the other half is made', 'Media cara, y la otra se hace sola']),
  ] },
  { id: 'boolean', from: '#49', items: [
    kick('Boolean: one cuts the other', 'Boolean: uno corta al otro'),
    act('c06-boolean', [['#49', 0], ['#51', 'cutter'], ['#51.1', 9], ['#51.2', 14.5], ['#52', 'pick'], ['#52~0.6', 'add'], ['#53', 'object'], ['#54', 'hide']]),
    table('1.3fr 1.2fr', [['#51', ['it cuts', 'corta'], '0.115 · 0.115 · 0.1'], ['#52.1', 'Difference', ['remove', 'quitar']], ['#53', 'Object', ['the one that cuts', 'la que corta']], ['#54', 'H', ['hide', 'ocultar']]], { lit: true }),
    lines(['#50.1', 'A solid piece needs a hole', 'Una pieza maciza necesita un hueco'], ['#54.1', 'The hole appears', 'El hueco aparece'], ['#56', 'Hide it, never delete it', 'Ocúltala, nunca la borres']),
  ] },
  { id: 'order', from: '#57', items: [
    kick('From top to bottom', 'De arriba abajo'),
    slot(
      plane('#57', 'vec2 p=(U-vec2(.5))*vec2(1.6,1.);vec3 c=vec3(.05,.04,.09);float y=abs(p.y);float r=.07;vec2 q=vec2(p.x-.45,y-.40);vec2 a=vec2(q.x+r,q.y+r);float o=max(a.x,a.y)<0.?-1.:length(max(a,0.))-r;float i=.24-y;vec2 b=vec2(q.x+r,i+r);float e=max(b.x,b.y)<0.?-1.:mix(max(b.x,b.y),length(max(b,0.)),A)-r;float hole=step(-.15,p.x);float d=max(o,mix(-1.,max(e,i),hole));float t=smoothstep(.004,-.004,d);vec3 m=vec3(.72,.5,.2)*(.75+.3*U.y);float s=smoothstep(.09,.02,length(vec2(q.x+.0,i+.0)))*B;m=mix(m,vec3(1.,.42,.65),s);return raw(mix(c,m,t));', { h: 34, out: '#60', params: { A: [0], B: [0, ['#58.1', 1, 0.4]] }, cap: L('the tube, cut in half', 'el tubo, cortado por la mitad') }),
      act('c06-order', [['#60', 'menu'], ['#60~0.6', 'first']], { at: '#60' })),
    slot({ ...chain('#59', ['#59', 'mesh', 'malla'], ['#59~0.3', 'Bevel'], ['#59~0.6', 'Boolean']), out: '#60~0.7' }, chain('#60~0.7', ['#60~0.7', 'mesh', 'malla'], ['#60~0.7', 'Boolean'], ['#60~0.7', 'Bevel'])),
    lines(['#58.1', 'It is sharp. Why?', 'Está afilado. ¿Por qué?'], ['#59', 'Each one receives the previous result', 'Cada uno recibe el resultado anterior'], ['#60', 'Move to First', 'Move to First'], ['#62', 'Read the list from top to bottom', 'Lee la lista de arriba abajo']),
  ] },
  { id: 'lens', from: '#63', items: [
    kick('The lens and the flat faces', 'El lente y las caras planas'),
    slot(
      act('c06-lens', [['#64', 'lens'], ['#64.1', 9], ['#64.2', 14]], { at: '#63', out: '#67' }),
      act('c06-smooth', [['#67', 0], ['#68', 'all'], ['#69', 'find'], ['#71', 'look']], { at: '#67' })),
    table('1.2fr 1.4fr', [['#64', ['lens', 'lente'], '0.03 · 0.115 · 0.115'], ['#69', 'F3', 'shade auto smooth']], { lit: true }),
    lines(['#64.2', 'A flattened sphere', 'Una esfera aplastada'], ['#67.1', 'Each face, lit as if it were flat', 'Cada cara, iluminada como plana'], ['#67.4', 'Light the neighbors as one surface', 'Ilumina las vecinas como una sola'], ['#71.1', 'Only under 30 degrees', 'Solo si hay menos de 30 grados'], ['#72', 'telescope-modifiers.blend', 'telescope-modifiers.blend']),
  ] },
  { id: 'parts', from: '#73', items: [
    kick('One object per material', 'Un objeto por material'),
    act('c06-parts', [['#74', 0], ['#75', 'convert'], ['#76', 'wood'], ['#77', 'glass'], ['#78', 'brass'], ['#79', 'show'], ['#79.1', 'clean']]),
    table('1fr 1.8fr', [['#75.1', 'F3', 'visual geometry'], ['#76', 'Wood', ['the tube and the legs', 'el tubo y las patas']], ['#77', 'Glass', ['the lens', 'el lente']], ['#78', 'Brass', ['all the rest', 'todo lo demás']]], { lit: true }),
    lines(['#74', 'Three materials', 'Tres materiales'], ['#74.2', 'telescope-final.blend', 'telescope-final.blend'], ['#75.2', 'Now it is a real mesh', 'Ahora es malla de verdad'], ['#81.1', 'Joining keeps only the active one\'s', 'Al unir, solo quedan los de la activa']),
  ] },
  { id: 'paint', from: '#82', items: [
    kick('One number per material', 'Un número por material'),
    act('c06-paint', [['#83', 0], ['#84', 'brass'], ['#85', 'wood'], ['#85.1', 'swatch'], ['#85.1~0.5', 'hex'], ['#85.2', 'green'], ['#86', 'glass'], ['#88', 'end']]),
    table('1fr 1fr 0.7fr 0.7fr', [['#84', ['brass', 'latón'], '000000', '0', '0'], ['#85', ['wood', 'madera'], '00FF00', '0', '1'], ['#86', ['glass', 'vidrio'], 'FF0000', '1', '0']], { lit: true, head: ['', 'Hex', ['red', 'rojo'], ['green', 'verde']] }),
    lines(['#83.2', 'Now there are three parts', 'Ahora son tres partes'], ['#83.3', 'Red, green and blue: one each', 'Rojo, verde y azul: uno para cada una'], ['#88', 'telescope.glb', 'telescope.glb']),
  ] },
  { id: 'idea', from: '#89', items: [
    kick('What do I want to see?', '¿Qué quiero ver?'),
    slot(
      plane('#89', 'vec2 p=(U-.5)*vec2(2.4,1.5);float x=p.y/.55;if(abs(x)>1.)return raw(vec3(.02,.015,.04));vec3 n=vec3(0.,x,sqrt(1.-x*x));vec3 r=reflect(vec3(0.,0.,-1.),n);float l=max(dot(n,normalize(vec3(.4,.7,.6))),0.);float e=smoothstep(-.15,.25,r.y)*(.45+r.y*.55);vec3 o=vec3(.2,.15,.08)*(.25+l)+vec3(.25,.2,.12)*pow(l,6.);vec3 q=vec3(.85,.56,.2)*(.1+l*.3+e*.75)+vec3(1.,.88,.6)*pow(l,90.);return raw(mix(o,q,step(.5,U.x)));', { h: 34, out: '#92', cap: L('old · polished', 'viejo · pulido') }),
      plane('#92', 'vec2 p=(U-.5)*vec2(2.4,1.5)/.68;float d=length(p);vec3 c=vec3(.02,.015,.04);if(d<1.){vec3 n=vec3(p,sqrt(1.-d*d));float s=n.y*.8+n.x*.6;float k=(s-(fract(T*.25)*3.-1.5))*5.;c=vec3(.03,.06,.11)+vec3(.35,.2,.6)*pow(1.-n.z,3.)+vec3(.75,.9,1.)*exp(-k*k);}return raw(c);', { h: 34, cap: L('a strip of normals that moves', 'una franja de normales que se mueve') })),
    table('1fr 1.8fr', [['#91.1', ['old', 'viejo'], ['dark, a wide highlight', 'oscuro, brillo ancho']], ['#91.2', ['polished', 'pulido'], ['it reflects what is around', 'refleja lo que hay alrededor']], ['#92.1', ['lens', 'lente'], ['each normal looks elsewhere', 'cada normal mira a otro sitio']], ['#93.1', ['the model', 'el modelo'], ['three parts, smooth normals', 'tres partes, normales suaves']]], { lit: true }),
    lines(['#91.3', 'Nothing around? I make it up', '¿No hay nada? Lo invento'], ['#91.4', 'Light above, darkness below', 'Luz arriba, oscuridad abajo'], ['#92.2', 'Choose a strip, and move it', 'Elijo una franja, y la muevo']),
  ] },
  { id: 'mix', from: '#94', items: [
    kick('Two choices in a row', 'Dos elecciones en fila'),
    code('#95', ['Telescope.cs', 'color = mix(brass, wood, pixel.Color.Y);\ncolor = mix(color, glass, pixel.Color.X);'], ['Telescopio.cs', 'color = mix(laton, madera, pixel.Color.Y);\ncolor = mix(color, vidrio, pixel.Color.X);']),
    table('1fr 1.6fr', [['#95.1', ['green', 'verde'], ['brass or wood', 'latón o madera']], ['#95.1~0.5', ['red', 'rojo'], ['the glass, on top', 'el vidrio, encima']], ['#95.2', ['blue', 'azul'], ['free for a fourth part', 'libre para una cuarta']]], { lit: true }),
    pic('telescope-shader', '#94'),
  ] },
  { id: 'see', from: '#96', items: [
    kick('Look at it', 'Míralo'),
    hub('telescope', [['#96', 0], ['#97', 'drop'], ['#98', 'turn'], ['#99', 'slide'], ['#100', 'turn@1'], ['#100~0.6', 'slide@2'], ['#101', 'tint'], ['#101.1', 'turn@2']]),
    lines(['#97', 'Drag telescope.glb', 'Arrastra telescope.glb'], ['#98.1', 'Every four seconds, a light', 'Cada cuatro segundos, una luz'], ['#99', 'From old brass to polished', 'De latón viejo a pulido'], ['#100', 'More or less gleam', 'Más o menos destello'], ['#101.1', 'Only the wood changes', 'Solo cambia la madera']),
  ] },
  { id: 'try', from: '#105', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('telescope-shader', '#105'),
    lines(['#106', 'Six rings instead of three', 'Seis anillos en vez de tres'], ['#107', 'A ladder: one number for its height', 'Una escalera: un número para su altura'], ['#108', 'Silver rings, marked with blue', 'Anillos de plata, marcados con azul'], ['#109', 'A cart wheel', 'Una rueda de carro'], ['#115', 'Array and Bevel: which one first?', 'Array y Bevel: ¿cuál va primero?']),
  ] },
];
