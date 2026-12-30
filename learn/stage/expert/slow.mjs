// Stage of "What is slow and what to use instead": seven causes, from the one that saves the most to the one that saves the least.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const GRID = 'vec2 n=vec2(25.),k=floor(U*25.)-12.,f=fract(U*25.);float g=step(.14,f.x)*step(.14,f.y);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('What is slow,<br>and what to use', 'Qué es lento<br>y qué usar') },
    table('2em 1.4fr 1fr', [['#1', '1', ['Fewer pixels', 'Menos pixeles'], ['saves a lot', 'ahorra mucho']], ['#1+0.4', '2', ['Less memory', 'Menos memoria'], ''], ['#1+0.8', '3', ['Leave earlier', 'Salir antes'], ''], ['#1+1.2', '4', ['Another place', 'Otro sitio'], ''], ['#1+1.6', '5', ['Decisions', 'Decisiones'], ''], ['#1+2', '6', ['Small sums', 'Cuentas pequeñas'], ['saves little', 'ahorra poco']]]),
    say('Always start <b>at the top</b>', 'Empieza siempre <b>por arriba</b>', '#2.3'),
  ] },
  { id: 'pixels', from: '#3', items: [
    kick('1. Fewer pixels', '1. Menos pixeles'),
    plane('#4', 'float n=mix(32.,16.,A);vec2 k=floor(U*vec2(n,n*.625)),q=(k+.5)/vec2(n,n*.625);vec2 f=fract(U*vec2(n,n*.625));float g=step(.05,f.x)*step(.05,f.y);vec2 p=(q-.5)*vec2(1.6,1.);float v=exp(-dot(p,p)*9.);return raw((vec3(.06)+mix(vec3(.5,.2,.8),vec3(1.,.6,.7),v)*v)*mix(.55,1.,g));', { h: 32, params: { A: [0, ['#5', 1, 0.2]] }, cap: [{ at: 0, text: L('full size', 'tamaño completo') }, { at: '#5', text: L('half: a quarter of the pixels', 'la mitad: la cuarta parte de los pixeles') }] }),
    table('1fr 1fr', [['#5.1', ['glow, smoke, fog, soft shadows', 'resplandor, humo, niebla, sombras suaves'], ['yes', 'sí']], ['#5.2', ['sharp edges, text', 'bordes nítidos, texto'], ['no', 'no']]], { lit: true }),
  ] },
  { id: 'memory', from: '#6', items: [
    kick('2. Reading less memory', '2. Leer menos memoria'),
    plane('#8', GRID + 'float sq=step(length(max(abs(k)-vec2(A*12.),0.)),.4);float h=step(abs(k.y),.1)*step(abs(k.x),C*12.),v=step(abs(k.x),.1)*step(abs(k.y),D*12.);vec3 c=mix(vec3(.12),vec3(1.,.45,.45),sq*(1.-B));c=mix(c,vec3(.38,.94,.82),h);c=mix(c,vec3(.77,.64,1.),v);c=mix(c,vec3(1.),step(length(k),.1));return raw(c*mix(.35,1.,g));', { aspect: 1, w: 40, h: 34, params: { A: [0, ['#8', 1, 1.6]], B: [0, ['#9', 1, 0.5]], C: [0, ['#9', 1, 1]], D: [0, ['#9~0.25', 1, 1]] } }),
    table('1.2fr 1fr 1fr', [['#8.1', ['square', 'cuadrado'], '625', { t: '12.4 ms', at: '#11' }], ['#9', ['two lines', 'dos líneas'], { t: '26', at: '#10' }, { t: '2.8 ms', at: '#11~0.3' }], ['#11~0.6', ['and at half size', 'y a la mitad'], '26', '2.2 ms']], { at: '#8.1', head: ['', ['readings', 'lecturas'], ''] }),
    lines(['#9.1', '⟦weight(x) × weight(y)⟧: first one, then the other', '⟦peso(x) × peso(y)⟧: primero una, después la otra'], ['#10', 'Between two pixels: two for the price of one', 'Entre dos pixeles: dos por el precio de uno']),
  ] },
  { id: 'see', from: '#11.1', items: [
    kick('See it', 'Míralo'),
    see('slow', [['#11.1', 'choose'], ['#13', 'plus']]),
    lines(['#13', 'Three channels in one texture. Mipmaps. Compressed', 'Tres canales en una textura. Mipmaps. Comprimida']),
  ] },
  { id: 'early', from: '#14', items: [
    kick('3. Leave earlier', '3. Salir antes'),
    plane('#15', 'vec2 p=(U-.5)*vec2(2.2,1.)*2.;float cd=length((p-vec2(.2,0.))*vec2(.8,1.3));float cl=smoothstep(.8,.55,cd+.1*sn(vec3(p*4.,1.)));vec3 c=mix(vec3(.05),vec3(.3,.28,.45),cl);float k=floor((p.x+2.2)/.17+.5)*.17-2.2,ck=abs(k-.2)*.8;float s0=step(length(p-vec2(k,0.)),.045);float use=1.;use*=mix(1.,step(k,.45),A);use*=mix(1.,step(ck,.85),B);c=mix(c,mix(vec3(.22),vec3(.38,.94,.82),use),s0);c=mix(c,vec3(1.,.48,.7),smoothstep(.03,.01,abs(cd-.86))*B);return raw(c);', { h: 28, aspect: 2.2, params: { A: [0, ['#16', 1, 0.6]], B: [0, ['#18', 1, 0.8]] } }),
    table('1fr 1.5fr', [['#16', ['Finish', 'Termina'], ['when nothing changes any more', 'cuando ya no cambia nada']], ['#17', ['Ask first', 'Pregunta primero'], ['what is cheap', 'lo barato']], ['#18', ['Start', 'Empieza'], ['where the object starts', 'donde empieza el objeto']]], { lit: true }),
    say('It helps when the neighbors <b>also</b> leave', 'Ayuda cuando los vecinos <b>también</b> salen', '#19'),
  ] },
  { id: 'move', from: '#20', items: [
    kick('4. Move the work', '4. Mover el trabajo'),
    table('1.2fr 1fr', [['#21', ['before the game', 'antes del juego'], { t: '0', at: '#23' }], ['#21~0.3', 'C#', '1'], ['#21~0.5', 'Vertex', ['thousands', 'miles']], ['#21~0.7', 'Fragment', ['millions', 'millones']]], { at: '#21', head: [['place', 'lugar'], ['times per image', 'veces por imagen']] }),
    lines(['#22', 'Each sum, as high as possible', 'Cada cuenta, lo más arriba posible'], ['#22.1', '⟦sin(Time)⟧ is the same for all: C#', '⟦sin(Time)⟧ es igual para todos: C#'], ['#22.2', 'It changes little by little: Vertex', 'Cambia poco a poco: Vertex'], ['#23.1', 'Noise that does not change: a texture', 'Un ruido que no cambia: una textura']),
  ] },
  { id: 'decisions', from: '#24', items: [
    kick('5. Decisions', '5. Decisiones'),
    plane('#25.1', 'vec2 n=vec2(16.,10.),k=floor(U*n),f=fract(U*n);float g=step(.06,f.x)*step(.06,f.y);float a=1.,b=step(k.x+k.y*.6,10.),c=step(.5,az(vec3(k,1.)));float v=mix(mix(a,b,A),c,B);return raw(mix(vec3(.2,.2,.3),vec3(.38,.94,.82)*.85,v)*mix(.35,1.,g));', { h: 28, params: { A: [0, ['#25.1~0.4', 1, 0.4]], B: [0, ['#25.1~0.75', 1, 0.4]] }, cap: [{ at: 0, text: L('all decide the same: almost nothing', 'todos deciden igual: casi nada') }, { at: '#25.1~0.4', text: L('a large area: little, and it may save a lot', 'una zona grande: poco, y puede ahorrar mucho') }, { at: '#25.1~0.75', text: L('each pixel on its own: both parts run', 'cada pixel por su cuenta: se ejecutan las dos partes') }] }),
    say('⟦mix⟧ always calculates both sides', '⟦mix⟧ calcula siempre los dos lados', '#26'),
  ] },
  { id: 'small', from: '#27', items: [
    kick('6. Small sums, and compute', '6. Cuentas pequeñas, y compute'),
    slot(
      table('1.2fr 1.2fr', [['#28', '⟦pow(x, 2f)⟧', '⟦x * x⟧'], ['#28~0.4', '⟦x / 5f⟧', '⟦x * 0.2f⟧'], ['#28~0.7', '⟦length(a) < length(b)⟧', '⟦dot(a, a) < dot(b, b)⟧']], { out: '#31' }),
      table('1.2fr 1.2fr', [['#31', ['groups of 1', 'grupos de 1'], ['groups of 64', 'grupos de 64']], ['#31+0.4', ['a shared counter', 'un contador compartido'], ['each one its cell', 'cada uno su casilla']], ['#31+0.8', ['data to the processor', 'datos al procesador'], ['leave them in the GPU', 'dejarlos en la GPU']]])),
    lines(['#29', 'The compiler already does some', 'El compilador ya hace algunas'], ['#29.1', 'Write clearly first', 'Escribe claro primero'], ['#30.1', '16 bits: colors yes, positions no', '16 bits: colores sí, posiciones no']),
  ] },
  { id: 'never', from: '#32', items: [
    kick('What you must never do', 'Lo que nunca debes hacer'),
    table('2em 1fr', [['#33', '1', ['Optimize without measuring', 'Optimizar sin medir']], ['#34', '2', ['Change three things at once', 'Cambiar tres cosas a la vez']], ['#35', '3', ['Lose quality that is noticed', 'Perder calidad que sí se nota']]], { lit: true }),
  ] },
  { id: 'reason', from: '#36', items: [
    kick('Reason before going on', 'Razona antes de seguir'),
    table('1.3fr 1.2fr', [['#37', '⟦normalize(LightDirection)⟧', { t: L('in C#', 'en C#'), at: '#40' }], ['#38', ['a glow of 5 ms', 'un resplandor de 5 ms'], { t: L('two lines, and half size', 'dos líneas, y media resolución'), at: '#40~0.35' }], ['#39', ['an if that avoids shadows', 'un if que evita sombras'], { t: L('yes: large areas', 'sí: son zonas grandes'), at: '#40~0.65' }]]),
    say('<b>Explain it:</b> half the size saves four times, not two', '<b>Explícalo:</b> la mitad del tamaño ahorra cuatro veces, no dos', '#42'),
  ] },
];
