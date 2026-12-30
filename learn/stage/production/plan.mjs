// Stage of "From the idea to the plan": the sentence, the parts in seconds, the three shapes of a curve, one clock, the sketch and the list of passes.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
// The area below a curve y(x), drawn from left to right as far as A. A white dot goes along it.
const CURVE = (y, tone) => `vec2 p=vec2(U.x,(U.y-.12)/.76);float x=p.x;float y=${y};float g=clamp(A,0.,1.);vec3 c=vec3(.075,.07,.12);c+=.035*step(.985,max(fract(U.x*4.+.007),fract(p.y*4.+.007)));vec3 k=${tone};c=mix(c,k*mix(.25,.8,clamp(p.y/max(y,.001),0.,1.)),step(p.y,y)*step(0.,p.y)*step(x,g));x=g;float e=${y};c=mix(c,vec3(1.),smoothstep(.024,.017,length((vec2(U.x-g,p.y-e))*vec2(2.,.76))));return raw(c);`;
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('From the idea to the plan', 'De la idea al plan') },
    { k: 'img', src: PIC + 'ataque.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'Lights, stones, a wave, cracks, sparks', 'Luces, piedras, una onda, grietas, chispas'], ['#2.3', 'Ten effects that do not look like one attack', 'Diez efectos que no parecen un ataque'], ['#4.1', 'First, no effects', 'Primero, ningún efecto'], ['#4.2', 'Decide, and check', 'Decidir, y comprobar']),
  ] },
  { id: 'sentence', from: '#5', items: [
    kick('Start with a sentence', 'Empieza con una frase'),
    say('The dragon <b>gathers</b> the energy of the courtyard <b>in its chest</b> and <b>releases it</b> all at once.', 'El dragón <b>reúne</b> la energía del patio <b>en su pecho</b> y <b>la suelta</b> de golpe.', '#7'),
    table('1.6fr 1fr', [['#8.2', ['Lights that go to the dragon', 'Luces que van hacia el dragón'], ['yes', 'sí']], ['#8.4', ['A bolt from the sky', 'Un rayo del cielo'], 'no']], { lit: true }),
    lines(['#9', 'From where? The chest', '¿De dónde? Del pecho'], ['#9~0.6', 'What color? Violet, then orange', '¿De qué color? Violeta y después naranja'], ['#10', 'The same point, the same colors', 'El mismo punto, los mismos colores']),
  ] },
  { id: 'parts', from: '#11', items: [
    kick('What the player understands', 'Qué entiende el jugador'),
    // The eight seconds, one bar for each part.
    plane('#12', 'vec3 c=vec3(.075,.07,.12);float t=U.x*8.;float r=floor((1.-U.y)*6.);float f=fract((1.-U.y)*6.);vec2 s=r<.5?vec2(0.,3.):r<1.5?vec2(3.,3.2):r<2.5?vec2(3.2,3.3):r<3.5?vec2(3.3,4.8):r<4.5?vec2(3.3,7.):vec2(5.6,8.);vec3 k=r<.5?vec3(.48,.36,1.):r<1.5?vec3(.25,.18,.5):r<2.5?vec3(1.,.96,1.):r<3.5?vec3(.75,.65,1.):r<4.5?vec3(1.,.52,.16):vec3(.25,.7,.55);c=mix(c,k,step(s.x,t)*step(t,s.y)*step(.16,f)*step(f,.84)*step(r+.5,A));c+=.05*step(.985,fract(U.x*8.+.0075));float h=mod(T,8.);c=mix(c,vec3(1.),step(abs(t-h),.025)*B);return raw(c);', { h: 36, params: { A: [0, ['#12.2', 6, 2.6]], B: [0, ['#13', 1, 0.4]] } }),
    lines(['#12.1', 'What happens, and when?', '¿Qué ocurre, y cuándo?'], ['#12.2~0.8', 'Charge, silence, impact, wave, heat, calm', 'Carga, silencio, impacto, onda, calor, calma'], ['#13', 'The longest and the shortest', 'La más larga y la más corta'], ['#13.2', 'You notice the difference', 'Se nota la diferencia'], ['#14.1', 'Almost black for 0.2 seconds', 'Casi negro durante 0.2 segundos'], ['#14.2', 'The white seems brighter', 'El blanco parece más claro']),
  ] },
  { id: 'progress', from: '#15', items: [
    kick('From a part to a curve', 'De una parte a una curva'),
    say('<b>(time - start) / (end - start)</b>', '<b>(tiempo - inicio) / (fin - inicio)</b>', '#16.2'),
    plane('#17', CURVE('min(x*8./3./1.6,1.)', 'vec3(.55,.55,.66)'), { h: 26, params: { A: [0, ['#17', 1, 3]] } }),
    lines(['#16.1', '<b>How</b> does it change?', '<b>¿Cómo</b> cambia?'], ['#17', '0 at the start, 1 at the end', '0 al empezar, 1 al terminar'], ['#18', 'Always at the same speed', 'Siempre igual de rápido'], ['#18.2', 'Three shapes are enough', 'Bastan tres formas']),
  ] },
  { id: 'slow', from: '#19', items: [
    kick('Slow, then fast', 'Despacio y después rápido'),
    plane('#20', CURVE('x*x', 'vec3(.55,.42,1.)'), { h: 30, params: { A: [0, ['#20.1', 0.5, 1.6], ['#21.1', 1, 1.4]] } }),
    table('1fr 1fr', [['#20.1', '0.5', '0.25'], ['#21', '0.75', '0.56'], ['#21.1', '1', '1']], { lit: true, head: [['progress', 'avance'], ['× itself', '× sí mismo']] }),
    lines(['#20', '<b>a * a</b>', '<b>a * a</b>'], ['#20.1', 'The charge', 'La carga'], ['#21', 'Half the time, a quarter of the energy', 'La mitad del tiempo, un cuarto de la energía']),
  ] },
  { id: 'fast', from: '#22', items: [
    kick('Fast, then slow', 'Rápido y después despacio'),
    plane('#23', CURVE('1.-(1.-x)*(1.-x)*(1.-x)', 'vec3(1.,.76,.3)'), { h: 30, params: { A: [0, ['#23.2', 0.1, 0.5], ['#24', 1, 2.4]] } }),
    table('1fr 1fr 1fr', [['#23.2', '0.1', '0.9', '0.27'], ['#24', '0.5', '0.5', '0.88']], { lit: true, head: [['progress', 'avance'], ['missing', 'falta'], ['result', 'resultado']] }),
    lines(['#23.1', '<b>1 - m * m * m</b>', '<b>1 - f * f * f</b>'], ['#23.2', 'The wave', 'La onda'], ['#23.3', 'The air slows it down', 'El aire la frena'], ['#24', '0.1 of the time, a quarter of the way', '0.1 del tiempo, un cuarto del camino']),
  ] },
  { id: 'sudden', from: '#25', items: [
    kick('All at once, then it fades', 'De golpe, y se apaga'),
    plane('#26', 'vec2 p=vec2(U.x,(U.y-.12)/.76);vec3 c=vec3(.075,.07,.12);c+=.035*step(.985,max(fract(U.x*4.+.007),fract(p.y*4.+.007)));float x=(p.x-.12)*2.4;float y=x<0.?0.:exp(-3.5*x),z=x<0.?0.:exp(-.75*x);c=mix(c,vec3(1.,.5,.15)*mix(.2,.6,p.y/max(z,.001)),step(p.y,z)*step(0.,p.y)*step(p.x,B));c=mix(c,vec3(1.,.4,.5)*mix(.4,1.,p.y/max(y,.001)),step(p.y,y)*step(0.,p.y)*step(p.x,A));return raw(c);', { h: 30, params: { A: [0, ['#26', 1, 1.6]], B: [0, ['#26.2~0.6', 1, 1.8]] } }),
    table('1fr 1fr 1fr', [['#26.1', '0.2 s', '0.5', '0.86'], ['#27', '1 s', '0.03', '0.47']], { lit: true, head: [['after', 'después'], ['hit', 'golpe'], ['heat', 'calor']] }),
    lines(['#26', '<b>exp(-3.5 * x)</b>', '<b>exp(-3.5 * x)</b>'], ['#26.1', 'Every 0.2 seconds, half', 'Cada 0.2 segundos, la mitad'], ['#27', 'The hit is over, the heat is not', 'El golpe terminó, el calor no']),
  ] },
  { id: 'clock', from: '#28', items: [
    kick('A single clock', 'Un solo reloj'),
    need(['#29', ['Each shader with its own times?', '¿Cada shader con sus tiempos?'], ['ten files to correct', 'diez archivos que corregir']], ['#30', ['Once, in a static class', 'Una vez, en una clase estática'], ['how much charge is there now?', '¿cuánta carga hay ahora?']]),
    { k: 'img', src: PIC + 'plan.jpg', w: 80, at: '#34' },
    lines(['#31', '<b>Plan.cs</b>', '<b>Plan.cs</b>'], ['#32', 'Back to 0 every 8 seconds', 'Vuelve a 0 cada 8 segundos'], ['#34.1', 'Charge and darkness', 'Carga y sombra'], ['#34.2', 'Hit, wave and heat', 'Golpe, onda y calor'], ['#34.3', 'Second 8 is second 0', 'El segundo 8 es el segundo 0']),
  ] },
  { id: 'sketch', from: '#35', items: [
    kick('Simple shapes', 'Formas simples'),
    { k: 'img', src: PIC + 'boceto.jpg', w: 94, at: '#36' },
    table('1fr 1fr', [['#36.3', ['a circle', 'un círculo'], ['the dragon', 'el dragón']], ['#36.3~0.8', ['dots', 'puntos'], ['the lights', 'las luces']], ['#36.3~1.6', ['a ring', 'un anillo'], ['the wave', 'la onda']]], { lit: true }),
    lines(['#36', 'Is the timing good?', '¿Los tiempos son buenos?'], ['#38.1', 'You fix it with a number', 'Se arregla con un número'], ['#39', '<b>Sketch.cs</b>', '<b>Boceto.cs</b>']),
  ] },
  { id: 'see', from: '#40', items: [
    kick('See it', 'Míralo'),
    watch('plan', [['#41', 'choose'], ['#42', 'curves'], ['#43', 'long'], ['#44', 'short'], ['#45', 'good']]),
    lines(['#41.1', 'Without a model', 'Sin modelo'], ['#41.2', '<b>Start again</b>', '<b>Start again</b>'], ['#42.1', 'The six curves', 'Las seis curvas'], ['#43.1', '3.5f → 1f', '3.5f → 1f'], ['#43.2', 'Too long: it loses its force', 'Demasiado largo: pierde fuerza'], ['#44', '1f → 10f', '1f → 10f'], ['#44.1', 'Too short', 'Demasiado corto'], ['#45', 'It feels right', 'Se siente bien']),
  ] },
  { id: 'work', from: '#47', items: [
    kick('Divide the work', 'Reparte el trabajo'),
    table('1.3fr 1fr 2em', [['#48', ['Lights, energy, light', 'Luces, energía, luz'], ['charge', 'carga'], '20'], ['#48.2', ['Stones, wave, image', 'Piedras, onda, imagen'], ['impact', 'impacto'], '21'], ['#48.2~0.8', ['Cracks, sparks', 'Grietas, chispas'], ['what is left', 'lo que queda'], '22']], { lit: true }),
    lines(['#49.1', 'You already know the techniques', 'Ya conoces las técnicas'], ['#49.2', 'What is new is <b>when</b>', 'Lo nuevo es <b>cuándo</b>'], ['#51.1', 'A limit before you start', 'Un límite antes de empezar'], ['#51.2', '<b>0.5 ms</b>', '<b>0.5 ms</b>']),
  ] },
  { id: 'try', from: '#52', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#53', '1', ['An ice attack', 'Un ataque de hielo']], ['#54', '2', ['Two hits in a row', 'Dos golpes seguidos']], ['#55', '3', ['Measure an attack you like', 'Mide un ataque que te guste']]], { lit: true }),
    say('<b>Explain it:</b> why does the scene get dark just before the impact?', '<b>Explícalo:</b> ¿por qué la escena se oscurece justo antes del impacto?', '#57'),
  ] },
];
