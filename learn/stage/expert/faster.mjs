// Stage of "A slow shader, step by step": 124.7, 33.6, 10.8, 8.0 and 4.5 milliseconds, and the question behind each change.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// a bar of time: A = milliseconds now
const BAR = (at, a, b) => plane(at, 'float x=U.x*125.;float w=step(.25,U.y)*step(U.y,.75);vec3 c=mix(vec3(.05),vec3(.13,.13,.18),w);c=mix(c,mix(vec3(.38,.94,.82),vec3(1.,.42,.45),smoothstep(5.,60.,A)),w*step(x,A));c=mix(c,vec3(1.),step(abs(x-16.7),.3));return raw(c);', { h: 10, aspect: 8, params: { A: [a, [b[0], b[1], 1.4]] }, cap: L('white line: 16.7 ms, one image at 60', 'línea blanca: 16.7 ms, una imagen a 60') });
// the ray and its steps: A leaves earlier, B only inside, C fewer
const RAY = (at, params) => plane(at, 'vec2 p=(U-.5)*vec2(2.2,1.)*2.;vec2 z=(p-vec2(.2,0.))*vec2(.8,1.3);float cd=length(z);float cl=smoothstep(.8,.5,cd+.1*sn(vec3(p*4.,1.)));vec3 c=mix(vec3(.05),vec3(.3,.28,.45),cl);c=mix(c,vec3(1.,.48,.7),smoothstep(.03,.01,abs(cd-.9))*B);for(int j=0;j<3;j++){float y=(float(j)-1.)*.5,hw=sqrt(max(.81-y*y*1.69,0.))/.8;float s=mix(.09,.2,C),k=(floor((p.x+2.2)/s)+.5)*s-2.2;float in1=step(abs(k-.2),hw);float use=mix(1.,step(k,mix(9.,.3+abs(y)*1.2,1.)),A)*mix(1.,in1,B);c=mix(c,mix(vec3(.16),vec3(.38,.94,.82),use),step(length(p-vec2(k,y)),.036)*mix(1.,in1,B));}return raw(c);', { h: 26, aspect: 2.2, params });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('A slow shader,<br>step by step', 'Un shader lento,<br>paso a paso') },
    { k: 'img', src: '/assets/expert/nebulosas.jpg', w: 90, at: '#1' },
    mono('#1', ['125 ms → 4.5 ms', '125 ms → 4.5 ms']),
    say('Almost the same image, 28 times faster', 'Casi la misma imagen, 28 veces más rápida', '#2'),
  ] },
  { id: 'start', from: '#3', items: [
    kick('Do the sum first', 'Haz la cuenta primero'),
    BAR('#5', 0, ['#5', 124.7]),
    table('1.6fr 1fr', [['#7', ['steps', 'pasos'], '96'], ['#7~0.4', ['measurements per step', 'medidas por paso'], '× 3'], ['#7~0.7', ['layers of noise', 'capas de ruido'], '× 4'], ['#8', ['per pixel', 'por pixel'], '1152']]),
    lines(['#5.2', 'More than seven images to calculate one', 'Más de siete imágenes para calcular una'], ['#8.1', 'A thousand million per image', 'Mil millones por imagen'], ['#8.2', 'The 1152 has to go down', 'Hay que bajar ese 1152']),
  ] },
  { id: 'one', from: '#9', items: [
    kick('1. Do not work where there is nothing', '1. No trabajes donde no hay nada'),
    RAY('#9', { A: [0, ['#10.1', 1, 1]], B: 0, C: 0 }),
    BAR('#12', 124.7, ['#12', 33.6]),
    lines(['#10', 'No density? No light to calculate', '¿Sin densidad? No hay luz que calcular'], ['#10.1', 'What is behind is not seen', 'Lo que falta no se ve'], ['#11', 'For the light, two layers instead of four', 'Para la luz, dos capas en lugar de cuatro'], ['#12', '<b>33.6 ms</b>', '<b>33.6 ms</b>']),
  ] },
  { id: 'two', from: '#13', items: [
    kick('2. Start where the cloud starts', '2. Empieza donde empieza la nube'),
    RAY('#14', { A: 1, B: [0, ['#14.1', 1, 1]], C: 0 }),
    BAR('#18', 33.6, ['#18', 10.8]),
    lines(['#14', 'Most of the way is empty', 'La mayor parte del camino es vacío'], ['#14.2', 'Where it goes in, and where it goes out', 'Dónde entra y dónde sale'], ['#17', 'Ask first what is cheap: the shape, then the noise', 'Primero lo barato: la forma, después el ruido'], ['#18', '<b>10.8 ms</b>: it fits in one image', '<b>10.8 ms</b>: ya cabe en una imagen']),
  ] },
  { id: 'three', from: '#19', items: [
    kick('3. Fewer steps', '3. Menos pasos'),
    RAY('#20', { A: 1, B: 1, C: [0, ['#20.2', 1, 0.5]] }),
    BAR('#21', 10.8, ['#21', 8]),
    lines(['#20.1', 'Now all of them fall inside', 'Ahora todos caen dentro'], ['#20.2', '32 look almost the same as 96', '32 casi no se distinguen de 96'], ['#21', '<b>8.0 ms</b>', '<b>8.0 ms</b>'], ['#22', 'Not a third: dense pixels already left earlier', 'No la tercera parte: los pixeles densos ya salían antes'], ['#22.2', 'Intuition would have said 3.6', 'La intuición habría dicho 3.6']),
  ] },
  { id: 'four', from: '#23', items: [
    kick('4. Half the resolution', '4. Media resolución'),
    plane('#24', 'float n=mix(300.,110.,A);vec2 q=(floor(U*vec2(n,n*.625))+.5)/vec2(n,n*.625);vec2 p=(q-.5)*vec2(1.6,1.);float d=smoothstep(.62,.05,length(p*vec2(.8,1.3)))*(fb(vec3(p*4.,T*.08),5)*.5+.5)*1.5;vec3 c=mix(vec3(.02,.02,.06),mix(vec3(.45,.15,.6),vec3(1.,.6,.65),d),d);vec2 k=floor(q*vec2(48.,30.));float s=step(.93,az(vec3(k,1.)))*exp(-length(fract(q*vec2(48.,30.))-.5)*mix(12.,5.,A));return raw(c+s*(1.-d));', { h: 32, params: { A: [0, ['#24.1', 1, 0.4]] } }),
    BAR('#25', 8, ['#25', 4.5]),
    lines(['#24', 'The cloud is blurry', 'La nube es borrosa'], ['#25', '<b>4.5 ms</b>', '<b>4.5 ms</b>'], ['#25.1', 'The stars are thicker: draw them separately', 'Las estrellas quedan más gruesas: dibújalas aparte']),
  ] },
  { id: 'summary', from: '#26', items: [
    kick('The summary', 'El resumen'),
    table('1.7fr 1fr 1fr', [['#26', ['slow', 'lenta'], '124.7 ms', '1'], ['#26+0.4', ['leave earlier', 'salir antes'], '33.6 ms', '× 3.7'], ['#26+0.8', ['inside the ellipse', 'dentro de la elipse'], '10.8 ms', '× 11.5'], ['#26+1.2', ['32 steps', '32 pasos'], '8.0 ms', '× 15.6'], ['#26+1.6', ['half the resolution', 'media resolución'], '4.5 ms', '× 27.7']]),
    say('Four times the same question: <b>what work is not needed?</b>', 'Cuatro veces la misma pregunta: <b>¿qué trabajo no hace falta?</b>', '#28.2'),
  ] },
  { id: 'see', from: '#29', items: [
    kick('See it', 'Míralo'),
    see('faster', [['#30', 'choose'], ['#31', 'choose@1'], ['#31~0.6', 'choose@2'], ['#32', 'type:32'], ['#33', 'select:Half']]),
    lines(['#30.1', 'Look at the time of the pass', 'Mira el tiempo del pase'], ['#33', 'Resolution at half', 'Resolution en Half'], ['#35', 'A modest GPU? Start with 24 steps', '¿Una GPU modesta? Empieza con 24 pasos'], ['#37', '12 steps, and average', '12 pasos, y promediar']),
  ] },
  { id: 'list', from: '#38', items: [
    kick('The list for your shaders', 'La lista para tus shaders'),
    table('2em 1fr', [['#39', '1', ['Measure', 'Mide']], ['#40', '2', ['Turns × readings × layers', 'Vueltas × lecturas × capas']], ['#41', '3', ['Pixels that do not need it', 'Pixeles que no lo necesitan']], ['#42', '4', ['Where it starts, where it ends', 'Dónde empieza y dónde termina']], ['#43', '5', ['Smaller, or in several images', 'Más pequeño, o en varias imágenes']], ['#44', '6', ['Only then, the small sums', 'Solo entonces, las cuentas pequeñas']], ['#45', '7', ['Measure again', 'Mide otra vez']]], { lit: true }),
  ] },
  { id: 'try', from: '#46', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#47', '1', ['The temple of chapter 7', 'El templo del capítulo 7']], ['#48', '2', ['Reflections that are hardly seen', 'Reflejos que casi no se ven']], ['#49', '3', ['The slowest shader of your game', 'El shader más lento de tu juego']]], { lit: true }),
    say('<b>Explain it:</b> from 125 to 4.5, without looking', '<b>Explícalo:</b> de 125 a 4.5, sin mirar', '#51'),
  ] },
];
