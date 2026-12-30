// Stage of "Visual errors". The page has one version per engine: every moment is counted from a cue of the text (#nan+3.1).
// The pictures come from the real project, with each mistake made on purpose.
import { L, kick, say, plane, table, lines, need, slot, chain } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const img = (es, en, at, x) => ({ k: 'img', src: L(PIC + `en/${en}.jpg`, PIC + `es/${es}.jpg`), w: 94, at, ...x });
const BG = 'vec3 c=vec3(.05,.05,.08);';
// Nine passes in a row, and what is known about each one. A: the pass where the error is; B: how many have been drawn.
const ROW = `${BG}float n=U.x*9.;float i=floor(n);float f=fract(n);float y=step(.22,U.y)*step(U.y,.78)*step(.08,f)*step(f,.92);vec3 good=vec3(.3,.75,.62),bad=vec3(1.,.25,.62);vec3 k=i<A-.5?good:bad;c=mix(c,vec3(.12,.12,.18),y);c=mix(c,k,y*step(i+.5,B));c=mix(c,vec3(1.),step(abs(i-A),.1)*step(.5,C)*(step(U.y,.16)*step(.1,U.y))*step(.08,f)*step(f,.92));return raw(c);`;
// Forty passes: each look removes half. A: how many are left.
const HALF = `${BG}float n=U.x*40.;float i=floor(n);float f=fract(n);float y=step(.25,U.y)*step(U.y,.75)*step(.12,f);float lo=17.-min(17.,A*.42);float on=step(lo,i)*step(i,lo+A-.5);c=mix(c,mix(vec3(.14,.13,.2),vec3(.72,.5,1.),on),y);return raw(c);`;
// The square root: the curve only exists to the right of 0. A: the input.
const ROOT = `${BG}vec2 p=vec2(U.x*2.4-1.2,U.y*1.5-.25);c=mix(c,vec3(.28,.28,.4),max(step(abs(p.x),.006),step(abs(p.y),.008)));c=mix(c,vec3(.45,.06,.3),step(p.x,-.006)*.7);if(p.x>0.)c=mix(c,vec3(.72,.55,1.),smoothstep(.035,.012,abs(p.y-sqrt(p.x))));c=mix(c,vec3(1.,.75,.4),step(abs(p.x-A),.008));float y=A>0.?sqrt(A):0.;c=mix(c,A>0.?vec3(1.,.9,.5):vec3(1.,.2,.7),smoothstep(.05,.035,length(vec2((p.x-A)*1.3,p.y-y))));return raw(c);`;
// The division: it goes up without a limit near 0. A: the input.
const DIV = `${BG}vec2 p=vec2(U.x*1.25-.15,U.y*1.6-.15);c=mix(c,vec3(.28,.28,.4),max(step(abs(p.x),.004),step(abs(p.y),.008)));if(p.x>.001)c=mix(c,vec3(.72,.55,1.),smoothstep(.04,.012,abs(p.y-.1/p.x)*min(1.,p.x*4.)));c=mix(c,vec3(1.,.75,.4),step(abs(p.x-A),.005));if(A<.02)c=mix(c,vec3(1.,.2,.7),step(abs(p.x),.02)*step(0.,p.y));return raw(c);`;
// Three channels of a color: subtract, or multiply. A: how much; B: 0 subtract, 1 multiply.
const SUB = `${BG}float n=U.x*3.;float i=floor(n);float f=fract(n);float v=i<.5?.3:i<1.5?.12:.08;float r=B<.5?v-A*.2:v*(1.-A*.7);float y=U.y*.6-.2;vec3 k=i<.5?vec3(1.,.4,.4):i<1.5?vec3(.4,.85,.5):vec3(.45,.55,1.);float x=step(.2,f)*step(f,.8);c=mix(c,k*.28,x*step(0.,y)*step(y,v));c=mix(c,r<0.?vec3(.2,.45,1.):k,x*step(min(0.,r),y)*step(y,max(0.,r)));c=mix(c,vec3(.8),step(abs(y),.004));return raw(c);`;
// A gray ramp with zero, one or two conversions. A: how many.
const RAMP = `${BG}float x=U.x;float v=pow(x,1./pow(2.2,A));c=vec3(v);vec2 p=vec2(U.x,(U.y-.05)/.9);c=mix(c,vec3(.95,.45,1.),smoothstep(.03,.012,abs(p.y-v)));return raw(c);`;
// Rows of a picture that are filled in the opposite order. A: how many flips; B: rows drawn.
const FLIP = `${BG}float n=U.x*3.;float i=floor(n);vec2 q=vec2(fract(n),U.y);float s=mod(i+1.,2.)*step(i,2.);float y=A>.5?mix(q.y,1.-q.y,s):q.y;vec3 k=mix(vec3(.45,.24,.2),vec3(.2,.14,.3),smoothstep(.45,1.,y));k=mix(k,vec3(.16,.13,.15),step(y,.42));float d=abs(q.x-.5)*2.6+abs(y-.62)*2.1;k=mix(k,vec3(.68,.5,1.),step(d,.62));k=mix(k,vec3(.8,.66,1.),step(abs(length(vec2((q.x-.5)*1.1,(y-.2)*3.6))-.38),.025)*step(y,.42));float e=step(.03,q.x)*step(q.x,.97)*step(.06,q.y)*step(q.y,.94);c=mix(c,k,e*step(i+.5,B));return raw(c);`;
// The same soft ramp with few levels, and with noise of one level before storing. A: noise.
const BANDS = `${BG}float n=10.;float v=U.x*n;vec2 g=floor(U*vec2(150.,42.));float r=az(vec3(g,3.))-.5;float s=floor(v+.5+r*A);float w=U.y>.52?v:s;c=mix(vec3(.24,.12,.3),vec3(1.,.62,.4),w/n);c*=step(.02,abs(U.y-.52));return raw(c);`;
// Four pixels: 10, 20, 80, 40. A: the place that is read, from 0 to 1.
const FOUR = `${BG}float n=U.x*4.;float i=floor(n);float f=fract(n);float v=i<.5?10.:i<1.5?20.:i<2.5?80.:40.;float y=step(.2,U.y)*step(U.y,.8);c=mix(c,vec3(.86,.74,1.)*(v/85.+.06),y*step(.02,f)*step(f,.98));c=mix(c,vec3(.6),y*smoothstep(.06,.045,length(vec2((f-.5),(U.y-.5)*1.6))));c=mix(c,vec3(1.,.72,.3),step(abs(U.x-A),.005)*step(.08,U.y)*step(U.y,.92));return raw(c);`;
const P = (at, frag, x) => plane(at, frag, { w: 86, ...x });
const nan = (id, fna) => ({ id, items: [
  kick('Error 1: it is not a number', 'Error 1: no es un número'),
  slot(
    P(`#${id}+1`, fna ? DIV : ROOT, { w: 78, h: 34, aspect: 2.2, params: { A: fna ? [0.9, [`#${id}+1.3`, 0.1, 1.6], [`#${id}+2`, 0, 0.6]] : [1, [`#${id}+1.2`, 0.25, 1.4], [`#${id}+2`, -0.6, 0.8]] }, cap: fna ? L('0.1 / x', '0.1 / x') : L('the square root of x', 'la raíz de x'), out: `#${id}+2+0.9` }),
    img(fna ? 'error-division' : 'error-raiz', fna ? 'error-division' : 'error-root', `#${id}+2+0.9`, { out: `#${id}+6` }),
    fna ? table('1.3fr 1fr 1.1fr', [[`#${id}+6.1`, 'x / y', ['1 and 0', '1 y 0'], ['infinity', 'infinito']], [`#${id}+6.1+0.7`, 'x / y', ['0 and 0', '0 y 0'], 'NaN'], [`#${id}+7`, 'sqrt(x)', '-1', '1']], { head: [['calculation', 'cuenta'], ['input', 'entrada'], ['output', 'sale']], at: `#${id}+6` })
      : table('1.3fr 1fr 1.1fr', [[`#${id}+6.1`, 'sqrt(x)', '-1', 'NaN'], [`#${id}+6.1+0.6`, 'x / y', ['1 and 0', '1 y 0'], ['infinity', 'infinito']], [`#${id}+6.1+1.2`, 'pow(x, 0.5)', '-2', 'NaN'], [`#${id}+6.1+1.8`, 'normalize(v)', '(0, 0, 0)', 'NaN']], { head: [['calculation', 'cuenta'], ['input', 'entrada'], ['output', 'sale']], at: `#${id}+6` })),
  lines([`#${id}+1`, fna ? 'You want more light on the edges' : 'You want a softer light', fna ? 'Quieres más luz en los bordes' : 'Quieres una luz más suave'], [`#${id}+4.2`, 'Pass 1, good. Pass 2, <b>pink</b>', 'Pase 1, bien. Pase 2, <b>rosa</b>'], [`#${id}+5.1`, 'Negative: the surface looks the other way', 'Negativo: la superficie mira al otro lado'], [`#${id}+5.2`, fna ? 'And then, a division by <b>0</b>' : 'That root does <b>not exist</b>', fna ? 'Y después, una división entre <b>0</b>' : 'Esa raíz <b>no existe</b>'], [`#${id}+6`, 'NaN: "not a number"', 'NaN: «no es un número»']),
] });
const negative = (id, fna) => ({ id, items: [
  kick('Error 2: negative light', 'Error 2: luz negativa'),
  slot(
    img(fna ? 'error-resta-fna' : 'error-resta', fna ? 'error-subtract-fna' : 'error-subtract', `#${id}+1`, { out: `#${id}+4` }),
    P(`#${id}+4`, SUB, { w: 78, h: 36, aspect: 2.1, params: { A: [0, [`#${id}+4+0.5`, 1, 1.4], [`#${id}+6`, 0, 0.05], [`#${id}+6.1`, 1, 1.4]], B: [0, [`#${id}+6`, 1, 0.05]] }, cap: L('red, green and blue of one color of the scene', 'rojo, verde y azul de un color de la escena') })),
  lines([`#${id}+1.2`, 'To darken, you subtract', 'Para oscurecer, restas'], [`#${id}+3.1`, 'Pass 2 is full of <b>blue</b>', 'El pase 2 está lleno de <b>azul</b>'], [`#${id}+5`, 'Green and blue are lost. Red remains', 'El verde y el azul se pierden. Queda el rojo'], [`#${id}+6.1`, '<b>Multiply</b> by a number from 0 to 1', '<b>Multiplica</b> por un número de 0 a 1'], [`#${id}+6.2`, 'The three keep their proportion', 'Los tres conservan su proporción']),
] });
const value = (id, place) => ({ id, items: [
  kick('Error 8: a value that does not arrive', 'Error 8: un valor que no llega'),
  slot(
    place ? table('1fr 1.2fr 1.2fr', [[`#${id}+1.2`, '1', ['Shine', 'Brillo'], '0.35'], [`#${id}+1.2+0.8`, '2', ['Haze', 'Niebla'], '4'], [`#${id}+1.2+1.6`, '3', ['Circle', 'Circulo'], '4']], { head: [['place', 'lugar'], ['the shader expects', 'el shader espera'], ['it receives', 'recibe']], out: `#${id}+1.2+3` })
      : table('1.3fr 1.3fr', [[`#${id}+1.1`, ['you send', 'envías'], ['circle = 4', 'circulo = 4']], [`#${id}+1.2`, ['it expects', 'espera'], ['Circle', 'Circulo']], [`#${id}+1.2+1`, ['it receives', 'recibe'], '0']], { out: `#${id}+1.2+3` }),
    img(place ? 'error-valor-lugar' : 'error-valor-nombre', place ? 'error-value-place' : 'error-value-name', `#${id}+1.2+3`)),
  lines([`#${id}+1.1`, place ? 'The shader picks each number by its place' : 'Each value travels with its name', place ? 'El shader recoge cada número por su lugar' : 'Cada valor viaja con su nombre'], place ? [`#${id}+3.2`, 'Eleven times more haze', 'Once veces más niebla'] : [`#${id}+3.1`, 'A value that does not arrive is <b>0</b>', 'Un valor que no llega vale <b>0</b>'], [`#${id}+4.2`, place ? 'Compare the order with the struct' : 'Compare the names, letter by letter', place ? 'Compara el orden con la struct' : 'Compara los nombres, letra por letra'], [`#${id}+5.1`, 'The test: write <b>100</b>', 'La prueba: pon <b>100</b>']),
] });
export default [
  { id: 'intro', from: '#0', items: [
    { k: 'title', text: L('Visual errors', 'Errores visuales') },
    img('error-raiz', 'error-root', '#1'),
    lines(['#intro+0.2', 'It compiles. The console is empty', 'Compila. La consola está vacía'], ['#intro+0.3', 'And there is a <b>stain</b>', 'Y hay una <b>mancha</b>'], ['#intro+1.1', 'The next pass reads it as if it were good', 'El pase siguiente lo lee como si fuera bueno'], ['#intro+3', '1. In which pass is it born?', '1. ¿En qué pase nace?'], ['#intro+4', '2. Which numbers does it have?', '2. ¿Qué números tiene?'], ['#intro+5', '3. Which line is it?', '3. ¿Qué línea es?']),
  ] },
  { id: 'search', items: [
    kick('In which pass?', '¿En qué pase?'),
    table('1.2fr 1.4fr', [['#search+1.1', ['which line is wrong?', '¿qué línea está mal?'], ['in which pass?', '¿en qué pase?']], ['#search+1.3', ['in which pass?', '¿en qué pase?'], ['the image of each one', 'la imagen de cada uno']]], { out: '#search+2' }),
    P('#search+2', ROW, { h: 20, aspect: 4.6, params: { A: [2, ['#search+2', 2, 0.1]], B: [0, ['#search+2.1', 9, 3]], C: [0, ['#search+3.1', 1, 0.1]] }, cap: L('green: good · pink: bad', 'verde: bien · rosa: mal') }),
    P('#search+4', HALF, { h: 14, aspect: 6.5, params: { A: [40, ['#search+4.2', 20, 0.4], ['#search+4.5', 10, 0.4], ['#search+4.5+1.2', 5, 0.4], ['#search+4.5+2.4', 3, 0.4], ['#search+4.5+3.4', 2, 0.4], ['#search+4.5+4.2', 1, 0.4]] } }),
    lines(['#search+1.5', 'Not only the <b>last</b> image', 'No solo la <b>última</b> imagen'], ['#search+3', 'You see it in pass 11…', 'Lo ves en el pase 11…'], ['#search+3.1', '…but the guilty one is <b>the first</b> that is bad', '…pero el culpable es <b>el primero</b> que sale mal'], ['#search+4.1', 'With 40 passes, start in the middle', 'Con 40 pases, empieza por el del medio'], ['#search+4.5', 'Each look removes half', 'Cada mirada quita la mitad'], ['#search+4.6', 'Six looks are enough', 'Bastan seis miradas']),
  ] },
  { id: 'inspect', items: [
    kick('A pass that shows the others', 'Un pase que enseña a los demás'),
    chain('#inspect+1', ['#inspect+1', 'image', 'imagen'], ['#inspect+1.1', 'Inspect', 'Revisar'], ['#inspect+1.2', 'window', 'ventana']),
    slot(
      table('1fr 1.5fr', [['#inspect+2.2', ['Light', 'Luz'], ['the color', 'el color']], ['#inspect+2.2~0.5', ['Distance', 'Distancia'], ['the alpha', 'el alfa']], ['#inspect+2.2~0.9', ['Warnings', 'Avisos'], ['the kind of number', 'la clase de número']]], { lit: true, out: '#inspect+3' }),
      table('1fr 1.6fr 1.2fr', [['#inspect+3', ['gray', 'gris'], ['from 0 to 1', 'de 0 a 1'], ['good', 'bien']], ['#inspect+3+0.8', ['orange', 'naranja'], ['more than 1', 'más de 1'], ['good', 'bien']], ['#inspect+3+1.6', ['blue', 'azul'], ['less than 0', 'menos de 0'], ['error', 'error']], ['#inspect+3+2.4', ['pink', 'rosa'], ['not a number', 'no es un número'], ['error', 'error']]], { at: '#inspect+3' })),
    lines(['#inspect+1.1', 'It reads an image and draws it', 'Lee una imagen y la dibuja'], ['#inspect+2.1', 'The screen only shows from 0 to 1', 'La pantalla solo enseña de 0 a 1'], ['#inspect+5.2', 'Is a broken number greater? <b>No</b>', '¿Un número roto es mayor? <b>No</b>'], ['#inspect+5.3', 'Is it smaller? <b>No</b>', '¿Es menor? <b>No</b>'], ['#inspect+5.4', 'A good one says yes to both', 'Uno bueno dice que sí a las dos']),
  ] },
  { id: 'project', items: [
    kick('Download and look', 'Descarga y mira'),
    chain('#project+1', ['#project+1', 'download', 'descargar'], ['#project+2', 'compile', 'compilar'], ['#project+2+1', 'run', 'ejecutar']),
    slot(
      table('1fr 2.4fr', [['#keys+0', 'V', ['the image of the next pass', 'la imagen del pase siguiente']], ['#keys+0+0.9', 'B', ['light, distance, warnings', 'luz, distancia, avisos']]], { out: '#keys+1.2' }),
      img('revisar', 'inspect', '#keys+1.2', { w: 82 })),
    lines(['#project+2.1', 'Compile after <b>each change</b> in a shader', 'Compila después de <b>cada cambio</b> en un shader'], ['#keys+1.1', 'Space, wait, and <b>P</b> to stop the time', 'Espacio, espera, y <b>P</b> para parar el tiempo'], ['#keys+3', 'This is how they are when all is well', 'Así son cuando todo va bien'], ['#keys+4.1', 'Chosen: the pass of the <b>V</b> key', 'Elegido: el pase de la tecla <b>V</b>']),
  ] },
  nan('nan', false), nan('nan_fna', true),
  { id: 'spread', items: [
    kick('It goes from pass to pass', 'Pasa de un pase a otro'),
    P('#spread+0', ROW, { h: 20, aspect: 4.6, params: { A: [2, ['#spread+0', 2, 0.1]], B: [2, ['#spread+0.1', 9, 4]], C: [0, ['#spread+0', 1, 0.1]] } }),
    table('1.6fr 1fr', [['#spread+0.1', 'NaN + 1', 'NaN'], ['#spread+0.1+1', 'NaN * 0', 'NaN'], ['#spread+1.4', ['the glow: min(light, 60)', 'el resplandor: min(luz, 60)'], '60'], ['#spread+2', ['the fix: max(x, 0)', 'el arreglo: max(x, 0)'], '0']], { lit: true }),
    lines(['#spread+1.2', 'In pass 4, it is no longer pink', 'En el pase 4, ya no es rosa'], ['#spread+1.5', 'Light 60: a <b>white edge</b>', 'Luz 60: un <b>borde blanco</b>'], ['#spread+2', 'Remove the values it does not accept', 'Quita los valores que no admite'], ['#spread+3', 'Before a root and before a division', 'Antes de una raíz y antes de dividir']),
  ] },
  negative('negative', false), negative('negative_fna', true),
  { id: 'gamma', items: [
    kick('Error 3: how many conversions?', 'Error 3: ¿cuántas conversiones?'),
    slot(
      P('#gamma+1', RAMP, { h: 26, aspect: 3.4, params: { A: [1, ['#gamma+1.4', 2, 0.8], ['#gamma+2', 0, 0.8]] }, cap: L('from black to white, and the curve', 'de negro a blanco, y la curva'), out: '#gamma+2+1.6' }),
      img('error-curva', 'error-curve', '#gamma+2+1.6', { out: '#gamma+4' }),
      table('1fr 1fr 1fr 1fr', [['#gamma+4', '0.02', '0.02', '0.17', '0.45'], ['#gamma+4+0.7', '0.18', '0.18', '0.46', '0.70'], ['#gamma+4+1.4', '0.50', '0.50', '0.73', '0.87'], ['#gamma+5', '1', '1', '1', '1']], { head: [['light', 'luz'], ['none', 'ninguna'], ['once', 'una'], ['twice', 'dos']], at: '#gamma+4', lit: true })),
    lines(['#gamma+1.2', 'Once, and at the end', 'Una vez, y al final'], ['#gamma+5', 'White never changes', 'El blanco no cambia nunca'], ['#gamma+5.3', 'White right, darks gray or sunken: <b>count them</b>', 'Blanco bien, oscuros grises o hundidos: <b>cuéntalas</b>'], ['#gamma+6.1', 'Sometimes the second one is hidden', 'A veces la segunda está escondida']),
  ] },
  { id: 'flip', items: [
    kick('Error 4: upside down', 'Error 4: boca abajo'),
    slot(
      img('error-altura', 'error-height', '#flip+1', { out: '#flip+4' }),
      P('#flip+4', FLIP, { h: 30, aspect: 3, params: { A: [1, ['#flip+4', 1, 0.05], ['#flip+5', 0, 0.05]], B: [0, ['#flip+4', 3, 2.6]] }, cap: L('passes 0, 1 and 2', 'pases 0, 1 y 2') })),
    lines(['#flip+1.1', 'One sign changed', 'Un signo cambiado'], ['#flip+3', 'Two errors at once: separate them', 'Dos errores a la vez: sepáralos'], ['#flip+4', 'Each pass turns over what it reads', 'Cada pase da la vuelta a lo que lee'], ['#flip+4.2', 'Two flips: upright again', 'Dos vueltas: otra vez derecha'], ['#flip+4.4', 'Look at <b>pass 0</b>', 'Mira el <b>pase 0</b>']),
  ] },
  { id: 'eight', items: [
    kick('Error 5: what does the image store?', 'Error 5: ¿qué guarda la imagen?'),
    slot(
      img('error-ocho', 'error-eight', '#eight+1', { out: '#eight+4' }),
      table('1.7fr 1fr 1fr', [['#eight+4.1', ['light 0.001', 'luz 0.001'], '0.001', '0'], ['#eight+4.1+0.8', ['light 24', 'luz 24'], '24', '1'], ['#eight+4.1+1.6', ['distance 3.4', 'distancia 3.4'], '3.4', '1'], ['#eight+5', ['distance 1000', 'distancia 1000'], '1000', '1']], { head: [['the pass writes', 'el pase escribe'], '16 bits', '8 bits'], at: '#eight+4' })),
    lines(['#eight+1.1', 'Eight bits: half the memory', 'Ocho bits: la mitad de memoria'], ['#eight+3.2', 'Pass 0 looks normal. Press <b>B</b>', 'El pase 0 parece normal. Pulsa <b>B</b>'], ['#eight+4.1', '256 numbers, from 0 to 1', '256 números, de 0 a 1'], ['#eight+5', 'Everything is 1 meter away', 'Todo está a 1 metro'], ['#eight+6', 'What does each channel store?', '¿Qué guarda cada canal?']),
  ] },
  { id: 'half', items: [
    kick('Error 6: half a pixel', 'Error 6: medio pixel'),
    slot(
      img('error-medio', 'error-half', '#half+1', { out: '#half+4' }),
      P('#half+4', FOUR, { h: 26, aspect: 3.4, params: { A: [0.625, ['#half+4+4', 0.625, 0.1], ['#half+4.3', 0.5, 0.7], ['#half+6.2', 0.625, 0.6]] }, cap: L('four pixels: 10, 20, 80 and 40', 'cuatro pixeles: 10, 20, 80 y 40') })),
    lines(['#half+3', 'Nothing breaks, but it is less sharp', 'Nada se rompe, pero es menos nítida'], ['#half+4.1', 'The color is <b>at the center</b>', 'El color está <b>en el centro</b>'], ['#half+4.3', '2 / 4: between two pixels, <b>50</b>', '2 / 4: entre dos pixeles, <b>50</b>'], ['#half+5.2', 'Distance: 6 and 1000 give <b>503</b>', 'Distancia: 6 y 1000 dan <b>503</b>'], ['#half+6.2', '(2 + 0.5) / 4: the center, <b>80</b>', '(2 + 0.5) / 4: el centro, <b>80</b>']),
  ] },
  { id: 'order', items: [
    kick('Error 7: the wrong image', 'Error 7: la imagen equivocada'),
    chain('#order+1', ['#order+1', '0 scene', '0 escena'], ['#order+1~0.3', '1 mark', '1 huella'], ['#order+1~0.6', '2 light', '2 luz']),
    slot(
      img('error-orden', 'error-order', '#order+1.1+0.6', { out: '#order+4' }),
      table('1fr 2.2fr', [['#order+4', '1', ['good: the previous one', 'bien: el anterior']], ['#order+4.1', '0', ['skips pass 1', 'se salta el pase 1']], ['#order+4.2', '2', ['reads itself', 'se lee a sí mismo']], ['#order+4.2+1', '3', ['the image of the previous frame', 'la imagen del fotograma anterior']]], { head: [['pass 2 reads', 'el pase 2 lee'], ['what happens', 'qué pasa']], at: '#order+4' })),
    lines(['#order+3.1', 'There are no cracks', 'No hay grietas'], ['#order+3.2', 'Pass 1 has them. Pass 2 does not', 'El pase 1 las tiene. El pase 2 no'], ['#order+5', 'The effect is missing, but its pass is good', 'Falta el efecto, pero su pase está bien'], ['#order+5.1', 'Look at <b>who reads it</b>', 'Mira <b>quién lo lee</b>']),
  ] },
  value('value_place', true), value('value_name', false),
  { id: 'bands', items: [
    kick('Error 9: bands', 'Error 9: bandas'),
    slot(
      img('error-bandas', 'error-bands', '#bands+1', { out: '#bands+4' }),
      P('#bands+4', BANDS, { h: 28, aspect: 3.2, params: { A: [0, ['#bands+5.2', 1, 1.2]] }, cap: L('above, the sky · below, what the screen stores', 'arriba, el cielo · abajo, lo que guarda la pantalla') })),
    lines(['#bands+3.1', 'Areas of a single color', 'Zonas de un solo color'], ['#bands+4.1', '10 levels in 600 pixels: bands of <b>60</b>', '10 niveles en 600 pixeles: bandas de <b>60</b>'], ['#bands+5.2', 'Mix two neighboring levels', 'Mezcla dos niveles vecinos'], ['#bands+5.3', '80.5: half 80, half 81', '80.5: mitad 80, mitad 81'], ['#bands+6.3', 'Always in the <b>last pass</b>', 'Siempre en el <b>último pase</b>']),
  ] },
  { id: 'tool', items: [
    kick('And the values?', '¿Y los valores?'),
    need(['#tool+1', ['Inspect', 'Revisar'], ['the images', 'las imágenes']], ['#tool+1.2', ['A capture', 'Una captura'], ['images and values', 'imágenes y valores']]),
    chain('#tool+3', ['#tool+3', 'find the pass', 'buscar el pase'], ['#tool+3.1', 'open its draw', 'abrir su dibujo'], ['#tool+3.1~0.5', 'read the number', 'leer el número']),
    lines(['#tool+1.2', 'A whole frame, recorded', 'Un fotograma entero, grabado'], ['#tool+3', 'First the pass. Then the tool', 'Primero el pase. Después la herramienta']),
  ] },
  { id: 'table', items: [
    kick('From what you see to the cause', 'De lo que ves a la causa'),
    table('1.5fr 1.2fr', [['#table+1', ['stains', 'manchas'], 'NaN'], ['#table+1+0.5', ['hard blacks', 'negros duros'], ['negative light', 'luz negativa']], ['#table+1+1', ['pale or sunken', 'pálida o hundida'], ['conversions', 'conversiones']], ['#table+1+1.5', ['upside down', 'boca abajo'], ['the sign', 'el signo']], ['#table+1+2', ['no glow', 'sin resplandor'], '8 bits'], ['#table+1+2.5', ['an effect is missing', 'falta un efecto'], ['order or value', 'orden o valor']]]),
    lines(['#table+2', 'Change <b>only one thing</b>', 'Cambia <b>una sola cosa</b>'], ['#table+2.1', 'With three, you do not know which it was', 'Con tres, no sabes cuál era']),
  ] },
  { id: 'try', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#try+1', '1', ['Find the error of another person', 'Encuentra el error de otra persona']], ['#try+2', '2', ['A fourth mode: green', 'Un cuarto modo: verde']], ['#try+3', '3', ['The infinity that is hard to see', 'El infinito que casi no se ve']]], { lit: true }),
    say('<b>Explain it:</b> why is the edge white?', '<b>Explícalo:</b> ¿por qué es blanco el borde?', '#try+5'),
  ] },
];
