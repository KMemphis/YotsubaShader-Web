// Stage of "Your first compute shader": a list of cells, a number per thread, a for that disappears, the data that do not travel.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const BARS = 'float n=64.,k=floor(U.x*n),h=.5+.3*sin(k*.1+T)*cos(k*.23+T*.6);float w=step(.12,fract(U.x*n));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Your first<br>compute shader', 'Tu primer<br>compute shader') },
    table('1fr', [['#2.1', ['Where is each particle?', '¿Dónde está cada partícula?']], ['#2.1~0.45', ['Which objects can be seen?', '¿Qué objetos se ven?']], ['#2.1~0.75', ['How much light is in the image?', '¿Cuánta luz tiene la imagen?']]], { w: 70 }),
    lines(['#1', 'A shader that draws nothing', 'Un shader que no dibuja nada'], ['#1.1', 'It calculates, and writes where you say', 'Calcula y escribe donde tú digas'], ['#2.2', 'Those are not pixels', 'Eso no son pixeles'], ['#3', 'Five chapters, one lesson', 'Cinco capítulos, una sola lección']),
  ] },
  { id: 'change', from: '#4', items: [
    kick('What changes', 'Qué cambia'),
    table('1.2fr 1fr 1fr', [['#5', ['how many threads', 'cuántos hilos'], ['one per pixel', 'uno por pixel'], ['you decide', 'tú decides']], ['#5+0.7', ['what it receives', 'qué recibe'], ['data of the triangle', 'datos del triángulo'], ['a number', 'un número']], ['#5+1.4', ['where it writes', 'dónde escribe'], ['its pixel', 'su pixel'], ['anywhere', 'donde quiera']]], { at: '#5', head: ['', 'Fragment', 'Compute'] }),
    say('You decide how many. Each thread decides where', 'Tú decides cuántos. Cada hilo decide dónde', '#6.1'),
  ] },
  { id: 'pieces', from: '#7', items: [
    kick('Three pieces', 'Tres piezas'),
    plane('#8', 'float n=12.,k=floor(U.x*n);vec2 f=vec2(fract(U.x*n),U.y);float top=step(.62,U.y),bot=step(U.y,.38);float g=step(.07,f.x)*step(f.x,.93);vec3 c=vec3(.045);float ce=g*bot;float fill=step(k,C*12.-.5)*(1.-step(.99,B*0.));c=mix(c,mix(vec3(.16,.17,.26),vec3(.62,.38,.7)*(.6+.5*sin(k*.6)),fill),ce);float d=length((vec2(f.x-.5,(U.y-.8)*3.6)));c=mix(c,vec3(.38,.94,.82),step(d,.34)*step(k,A*12.-.5));float ar=step(abs(f.x-.5),.05)*step(.4,U.y)*step(U.y,.4+.28)*step(k,B*12.-.5);c=mix(c,vec3(1.,.48,.7),ar);return raw(c);', { h: 34, aspect: 2.2, params: { A: [0, ['#10', 1, 1.6]], B: [0, ['#11.1', 1, 1.6]], C: [0, ['#11.1~0.5', 1, 1.6]] } }),
    table('2em 1fr', [['#8', '1', ['A place to write: numbered cells', 'Un lugar donde escribir: casillas numeradas']], ['#10', '2', ['A number for each thread', 'Un número para cada hilo']], ['#11', '3', ['A rule: thread i, cell i', 'Una regla: hilo i, casilla i']]], { lit: true }),
  ] },
  { id: 'for', from: '#13', items: [
    kick('With a for, and without it', 'Con un for, y sin él'),
    slot({ k: 'code', at: '#14', out: '#15', cls: 's-short', code: L(cs('C#', 'for (int i = 0; i < 64; i++)\n{\n    heights[i] = 0.5f + 0.3f * MathF.Sin(i * 0.1f);\n}'), cs('C#', 'for (int i = 0; i < 64; i++)\n{\n    alturas[i] = 0.5f + 0.3f * MathF.Sin(i * 0.1f);\n}')) },
      { k: 'code', at: '#15', cls: 's-short', code: L(cs('Compute', 'int i = (int)id.X;\nHeights[i] = 0.5f + 0.3f * sin(i * 0.1f);'), cs('Compute', 'int i = (int)id.X;\nAlturas[i] = 0.5f + 0.3f * sin(i * 0.1f);')) }),
    plane('#14', 'float n=64.,k=floor(U.x*n);float h=.5+.3*sin(k*.1),w=step(.15,fract(U.x*n));float on=mix(step(k,A*64.),smoothstep(0.,1.,B),step(.001,B));return raw(vec3(.05)+vec3(.38,.8,.94)*step(U.y,h*on)*w);', { h: 30, aspect: 2.2, params: { A: [0, ['#14', 1, 6, 'lin']], B: [0, ['#15.2', 1, 0.7]] }, cap: [{ at: 0, text: L('one after another', 'una detrás de otra') }, { at: '#15.2', text: L('all at the same time', 'todas a la vez') }] }),
    say('A for whose turns do not need each other <b>can be a compute</b>', 'Un for donde cada vuelta no necesita a las demás <b>puede ser un compute</b>', '#16.1'),
  ] },
  { id: 'shader', from: '#17', items: [
    kick('One writes, the other reads', 'Uno escribe, el otro lee'),
    flow([['c', 14, 50, '#18', 'Compute', { cls: 'accent' }], ['b', 50, 50, '#18~0.4', ['Heights', 'Alturas'], { sub: ['memory of the GPU', 'memoria de la GPU'] }], ['d', 86, 50, '#18.1', ['Bars', 'Barras'], { cls: 'accent', sub: ['only reads', 'solo lee'] }]], [['c', 'b', '#18~0.4'], ['b', 'd', '#18.1', { dot: 'pink' }]], { aspect: 2.8, h: 28 }),
    plane('#18.1', BARS + 'return raw(vec3(.05)+mix(vec3(.15,.3,.9),vec3(.3,.9,.75),U.y)*step(U.y,h)*w);', { h: 30, aspect: 2.2 }),
    lines(['#19.1', 'Read only: it helps the GPU', 'Solo lectura: ayuda a la GPU'], ['#20.1', 'They do not go through the processor', 'No pasan por el procesador'], ['#20.3', 'The data <b>do not travel</b>', 'Los datos <b>no viajan</b>']),
  ] },
  { id: 'see', from: '#22', items: [
    kick('See it', 'Míralo'),
    see('compute-first', [['#23', 'choose'], ['#24', 'type'], ['#24.3', 'type:64'], ['#25', 'plus'], ['#27', 'type:128']]),
    lines(['#23.1', 'Empty image: correct', 'Imagen vacía: correcto'], ['#25.1', 'Same name, same buffer', 'Mismo nombre, mismo buffer'], ['#27.1', 'These read cells that do not exist', 'Estas leen casillas que no existen'], ['#27.3', 'Never read outside the buffer', 'No leas nunca fuera del buffer']),
  ] },
  { id: 'when', from: '#29', items: [
    kick('When to use a compute', 'Cuándo usar un compute'),
    table('1fr 1fr', [['#29', ['calculating data', 'calcular datos'], 'Compute'], ['#29+0.5', ['writing in many places', 'escribir en muchos lugares'], 'Compute'], ['#29+1', ['giving color to the screen', 'dar color a la pantalla'], 'Fragment']]),
  ] },
  { id: 'try', from: '#30', items: [
    kick('Challenges', 'Retos'),
    plane('#31', 'float n=64.,k=floor(U.x*n),w=step(.12,fract(U.x*n)),x=abs(k-32.)/32.;float h=mix(1.-x,x,A)*.85+.04;vec3 c=mix(vec3(.77,.64,1.),.55+.45*cos(k*.15+vec3(0.,2.1,4.2)),B);return raw(vec3(.05)+c*step(U.y,h)*w*.9);', { h: 34, aspect: 2, params: { A: [0, ['#32', 1, 1]], B: [0, ['#33', 1, 1]] }, cap: [{ at: 0, text: L('A triangle', 'Un triángulo') }, { at: '#32', text: L('The distance to cell 32', 'La distancia a la casilla 32') }, { at: '#33', text: L('A color per bar', 'Un color por barra') }] }),
    say('<b>Explain it</b> to somebody who only knows for loops', '<b>Explícaselo</b> a quien solo conoce los bucles for', '#35'),
  ] },
];
