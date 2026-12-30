// Stage of "Budget and quality levels". The page has one version per engine: every moment is counted from a cue of the text (#levels+3.1).
// The milliseconds were measured on a Mac with the M5 chip, window 2560 x 1440, second 3.36.
import { L, kick, say, plane, table, lines, need, slot, chain } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const ATTACK = (at, x) => ({ k: 'clip', src: L(PIC + 'en-tu-juego.mp4', PIC + 'en-tu-juego.mp4'), len: L(8.8, 8.8), cues: L([[at, 0]], [[at, 0]]), ...x });
const BG = 'vec3 c=vec3(.05,.05,.08);';
// One bar of 16.7 ms: A, B, C are how far each part has grown.
const SHARE = `${BG}float x=U.x*18.;float y=step(.25,U.y)*step(U.y,.75);vec3 k=x<10.?vec3(.38,.44,.95):x<14.?vec3(.72,.5,1.):vec3(.3,.75,.62);float on=x<10.?step(x,10.*A):x<14.?step(x-10.,4.*B):step(x-14.,2.7*C);float in1=step(x,16.7);c=mix(c,vec3(.12,.12,.18),y*in1);c=mix(c,k,y*on*in1);c=mix(c,vec3(1.,.4,.4),step(abs(x-16.7),.06)*step(.12,U.y)*step(U.y,.88));return raw(c);`;
// The processor (above) writes twelve short commands; the card (below) works later and for longer. A: the time.
const LATER = `${BG}float x=U.x*20.;float t=A;float top=step(.58,U.y)*step(U.y,.86);float low=step(.14,U.y)*step(U.y,.42);float cpu=step(x,1.2)*step(x,t);float gpu=step(1.6,x)*step(x,17.)*step(x,t);float cut=step(.06,fract((x-1.6)/2.2));c=mix(c,vec3(.12,.12,.18),top+low);c=mix(c,vec3(.95,.72,.35),top*cpu);c=mix(c,vec3(.62,.45,1.),low*gpu*cut);c=mix(c,vec3(1.),step(abs(x-t),.05));return raw(c);`;
// Three passes: when they start, when they end (dim: waiting; bright: working). A: only the work.
const OVERLAP = `${BG}float r=floor((1.-U.y)*3.);float f=fract((1.-U.y)*3.);float x=U.x*9.;float s=r<.5?0.:r<1.5?.5:.6;float w=r<.5?0.:r<1.5?7.:7.5;float e=r<.5?7.:r<1.5?7.5:8.;float y=step(.2,f)*step(f,.8);c=mix(c,vec3(.3,.26,.42),y*step(s,x)*step(x,e)*(1.-A*.75));c=mix(c,vec3(.72,.5,1.),y*step(w,x)*step(x,e)*max(A,step(r,.5)));return raw(c);`;
// The seven measured numbers as bars. A: how many are shown; B: dim the scene.
const BARS = `${BG}float v[7];v[0]=11.41;v[1]=.94;v[2]=.68;v[3]=.75;v[4]=.54;v[5]=1.57;v[6]=.55;float n=(1.-U.y)*7.;int i=int(n);float f=fract(n);float val=0.;for(int j=0;j<7;j++)if(j==i)val=v[j];float x=U.x*mix(12.,1.75,B);vec3 k=i==0?vec3(.38,.44,.95)*mix(1.,.3,B):i==5?mix(vec3(.72,.5,1.),vec3(1.,.72,.35),C):vec3(.72,.5,1.);c=mix(c,k,step(.18,f)*step(f,.82)*step(x,val)*step(float(i)+.5,A));return raw(c);`;
// Two squares of pixels with four times as many in the second. A: rows of the grid.
const GRID = `${BG}float n=A;vec2 g=vec2(U.x*1.6,U.y)*n;vec2 id=floor(g);vec2 f=fract(g);vec2 p=(id+.5)/n;float r=length(p-vec2(.8,.5));vec3 k=mix(vec3(.25,.2,.4),vec3(.8,.62,1.),smoothstep(.05,.0,abs(r-.32)));c=k*mix(1.,step(.08,f.x)*step(.08,f.y),step(n,60.));return raw(c);`;
// The three passes over eight seconds. A: the time.
const TIMES = `${BG}float r=floor((1.-U.y)*3.);float f=fract((1.-U.y)*3.);float x=U.x*8.;float s=r<.5?3.3:r<1.5?0.:3.3;float e=r<1.5?7.8:5.;float y=step(.22,f)*step(f,.78);float on=step(s,x)*step(x,e);c=mix(c,vec3(.12,.12,.18),y);c=mix(c,mix(vec3(.34,.26,.52),vec3(.75,.55,1.),step(x,A)),y*on);c=mix(c,vec3(1.),step(abs(x-A),.025));return raw(c);`;
// The column of light: the whole picture works, or only the strip. A: 1 = only where there is light.
const COLUMN = `${BG}vec2 p=vec2((U.x-.5)*1.6,U.y);float l=exp(-p.x*p.x/.018);float s=.55+.9*sn(vec3(p.x*26.,p.y*3.-T*2.2,0.));float work=mix(1.,step(.02,l),A);vec3 k=vec3(.72,.5,1.)*l*s*1.5;c=mix(c,vec3(.3,.12,.16),work*(1.-step(.02,l))*(.55+.3*sn(vec3(p.x*26.,p.y*3.-T*2.2,0.))));c+=k;return raw(c);`;
// The moving average: ten seconds of frames. A: how many frames are shown, B: 0 one slow frame, 1 many.
const AVERAGE = `${BG}float n=40.;float i=floor(U.x*n);float y=U.y*52.;float m=16.7;float h=16.7;for(int j=0;j<40;j++){if(float(j)>i)break;float v=B<.5?(j==12?50.:16.7):(j>=12?25.:16.7);h=v;m+=(v-m)*.05;}float on=step(i+.5,A);c=mix(c,vec3(.24,.22,.36),on*step(y,h)*step(.12,fract(U.x*n)));c=mix(c,m>20.?vec3(1.,.45,.4):vec3(.5,.95,.75),on*step(abs(y-m),.7));c=mix(c,vec3(1.,.72,.35),step(abs(y-20.),.22));return raw(c);`;
const P = (at, frag, x) => plane(at, frag, { w: 84, ...x });
export default [
  { id: 'intro', from: '#0', items: [
    { k: 'title', text: L('Budget and<br>quality levels', 'Presupuesto y<br>niveles de calidad') },
    ATTACK('#1', { at: '#1', w: 90 }),
    lines(['#intro+0.1', 'It runs well on your computer', 'Va bien en tu ordenador'], ['#intro+0.3', 'On a slower card: <b>60 ms</b>', 'En una tarjeta más lenta: <b>60 ms</b>'], ['#intro+1.1', 'First you measure. Then you decide', 'Primero mides. Después decides'], ['#intro+3', '1. Measure each pass', '1. Medir cada pase'], ['#intro+4', '2. Remove what is not visible', '2. Quitar lo que no se ve'], ['#intro+5', '3. Four quality levels', '3. Cuatro niveles de calidad']),
  ] },
  { id: 'budget', items: [
    kick('How much time?', '¿Cuánto tiempo?'),
    table('1fr 1fr 1fr', [['#budget+2', ['30 images', '30 imágenes'], '1000 / 30', '33.3 ms'], ['#budget+2+1', ['60 images', '60 imágenes'], '1000 / 60', '16.7 ms'], ['#budget+2+2', ['120 images', '120 imágenes'], '1000 / 120', '8.3 ms']]),
    P('#budget+3', SHARE, { h: 16, aspect: 5.5, params: { A: [0, ['#budget+3.2', 1, 1.2]], B: [0, ['#budget+3.3', 1, 0.8]], C: [0, ['#budget+4', 1, 0.8]] }, cap: L('world 10 · attack 4 · free 2.7', 'mundo 10 · ataque 4 · libre 2.7') }),
    lines(['#budget+1.3', 'Each image, ready on time', 'Cada imagen, lista a tiempo'], ['#budget+3', '16.7 ms for <b>everything</b>', '16.7 ms para <b>todo</b>'], ['#budget+3.2', 'Share it out before you spend it', 'Repártelo antes de gastarlo'], ['#budget+4', 'Leave some time free', 'Deja tiempo libre']),
  ] },
  { id: 'why', items: [
    kick('Is a stopwatch enough?', '¿Basta con un cronómetro?'),
    P('#why+1', LATER, { h: 26, aspect: 3.4, params: { A: [0, ['#why+2.1', 1.2, 0.8], ['#why+2.3', 17, 3.2]] }, cap: L('processor above · graphics card below', 'procesador arriba · tarjeta gráfica abajo') }),
    slot(
      say('A very small number. It is <b>false</b>', 'Un número muy pequeño. Es <b>falso</b>', '#why+1.1', { out: '#why+2.1' }),
      say('The processor only <b>writes commands</b>', 'El procesador solo <b>escribe órdenes</b>', '#why+2.1', { out: '#why+2.3' }),
      say('The card works <b>later</b>', 'La tarjeta trabaja <b>después</b>', '#why+2.3', { out: '#why+4' }),
      need(['#why+4', ['Ask the card', 'Preguntar a la tarjeta'], ['it writes down the time', 'apunta la hora']], ['#why+5', ['Repeat and wait', 'Repetir y esperar'], ['draw, wait, divide', 'dibujar, esperar, dividir']])),
  ] },
  { id: 'project', items: [
    kick('Download and run', 'Descarga y ejecuta'),
    chain('#project+1', ['#project+1', 'download', 'descargar'], ['#project+2', 'compile', 'compilar'], ['#project+2+1', 'run', 'ejecutar']),
    ATTACK('#project+1', { at: '#project+1', w: 58 }),
    table('1fr 2.2fr', [['#keys+0', 'M', ['measure the passes', 'medir los pases']], ['#keys+0+0.9', '1 2 3 4', ['high, medium, low, minimum', 'alta, media, baja, mínima']], ['#keys+1', 'I', ['the impact, and then <b>M</b>', 'el impacto, y después <b>M</b>']]]),
  ] },
  { id: 'm_silk', items: [
    kick('When does each pass work?', '¿Cuándo trabaja cada pase?'),
    P('#m_silk+1', OVERLAP, { h: 28, aspect: 3, params: { A: [0, ['#m_silk+3.3', 1, 0.8]] }, cap: L('passes 0, 1 and 2, from their start to their end', 'pases 0, 1 y 2, de su principio a su final') }),
    slot(
      say('Two times: the start and the end', 'Dos horas: la del principio y la del final', '#m_silk+1.1', { out: '#m_silk+2' }),
      say('A pass can start and then <b>wait</b>', 'Un pase puede empezar y luego <b>esperar</b>', '#m_silk+2', { out: '#m_silk+3.3' }),
      say('Its work counts from the end of the previous one', 'Su trabajo cuenta desde que el anterior acaba', '#m_silk+3.3', { out: '#m_silk+5' }),
      say('Wait, copy the times, subtract', 'Esperar, copiar las horas, restar', '#m_silk+5', { out: '#m_silk+6' }),
      say('60 images: keep <b>the one in the middle</b>', '60 imágenes: vale <b>la del medio</b>', '#m_silk+6', { out: '#m_silk+7' }),
      say('Only when you press <b>M</b>', 'Solo cuando pulsas <b>M</b>', '#m_silk+7')),
  ] },
  { id: 'm_repeat', items: [
    kick('Repeat and wait', 'Repetir y esperar'),
    table('1.2fr 1.6fr 1fr', [['#m_repeat+2.2', ['1 time', '1 vez'], ['the wait + 1 pass', 'la espera + 1 pase'], '3 ms'], ['#m_repeat+2.2+1.2', ['101 times', '101 veces'], ['the wait + 101 passes', 'la espera + 101 pases'], '103 ms'], ['#m_repeat+3.1~0.6', ['subtract', 'restar'], ['100 passes', '100 pases'], '100 ms'], ['#m_repeat+3.2', ['divide by 100', 'entre 100'], ['1 pass', '1 pase'], '1 ms']], { lit: true }),
    lines(['#m_repeat+1.3', 'The processor has to wait for the card', 'El procesador tiene que esperar a la tarjeta'], ['#m_repeat+2.1', 'How do I remove the wait?', '¿Cómo quito la espera?'], ['#m_repeat+3.3', 'The wait has disappeared', 'La espera ha desaparecido'], ['#m_repeat+4.1', 'Between repeats, an image of <b>one pixel</b>', 'Entre repeticiones, una imagen de <b>un pixel</b>'], ['#m_repeat+5', 'No pass goes below 0.05 ms', 'Ningún pase baja de 0.05 ms']),
  ] },
  { id: 'm_godot', items: [
    kick('Godot measures each SubViewport', 'Godot mide cada SubViewport'),
    chain('#m_godot+1', ['#m_godot+1.1', 'ask', 'pedir'], ['#m_godot+1.1~0.4', 'wait 60', 'esperar 60'], ['#m_godot+1.1~0.8', 'read', 'leer']),
    need(['#m_godot+2', ['Passes 0 to 10', 'Pases 0 a 10'], ['their SubViewport', 'su SubViewport']], ['#m_godot+2.1', ['Pass 11', 'Pase 11'], ['the window', 'la ventana']]),
    lines(['#m_godot+3.1', 'The first measurements do not count', 'Las primeras medidas no valen']),
  ] },
  { id: 'result', items: [
    kick('Milliseconds of each pass', 'Milisegundos de cada pase'),
    P('#result+1', BARS, { h: 34, aspect: 2.4, params: { A: [0, ['#result+1', 7, 3.5]], B: [0, ['#result+3.2', 1, 0.9]], C: [0, ['#result+4.1', 1, 0.4]] }, cap: L('from top to bottom: scene, mark, light, wave, reduce, add, image', 'de arriba abajo: escena, huella, luz, onda, bajar, sumar, imagen') }),
    lines(['#result+1', 'Window of 2560 × 1440, second 3.36', 'Ventana de 2560 × 1440, segundo 3.36'], ['#result+3', 'The scene: <b>11.4 ms</b>', 'La escena: <b>11.4 ms</b>'], ['#result+3.3', 'The rest: <b>5 ms</b>. You had 4', 'Lo demás: <b>5 ms</b>. Tenías 4'], ['#result+4.1', '<b>AddLight</b> is the slowest', '<b>SumarLuz</b> es el más lento'], ['#result+4.5', '9 positions × 4 images = <b>36 reads</b>', '9 posiciones × 4 imágenes = <b>36 lecturas</b>']),
  ] },
  { id: 'pixels', items: [
    kick('What makes a pass slow?', '¿Qué hace lento un pase?'),
    P('#pixels+1', GRID, { w: 74, h: 34, params: { A: [12, ['#pixels+2', 24, 0.1], ['#pixels+3.1', 12, 0.1]] } }),
    slot(
      table('1.2fr 1fr', [['#pixels+1.2', '1920 × 1080', ['2.1 million', '2.1 millones']], ['#pixels+1.2+0.8', '2560 × 1440', ['3.7 million', '3.7 millones']], ['#pixels+1.2+1.6', '3840 × 2160', ['8.3 million', '8.3 millones']]], { out: '#pixels+3' }),
      say('A limit: at most, so many rows', 'Un límite: como mucho, tantas filas', '#pixels+3.1')),
    lines(['#pixels+1.1', 'Half the pixels, half the time', 'Mitad de pixeles, mitad de tiempo'], ['#pixels+2', '4K: four times more pixels', '4K: cuatro veces más pixeles'], ['#pixels+2.2', 'The better screen, the slowest game', 'La mejor pantalla, el juego más lento'], ['#pixels+3.2', 'The last pass stretches the result', 'El último pase estira el resultado']),
  ] },
  { id: 'levels', items: [
    kick('Four levels', 'Cuatro niveles'),
    slot(
      table('1.1fr 1fr 1.1fr', [['#levels+1.1', ['High', 'Alta'], '1440', '5.0 ms'], ['#levels+1.1+0.7', ['Medium', 'Media'], '1080', '3.1 ms'], ['#levels+1.1+1.4', ['Low', 'Baja'], '720', '1.7 ms'], ['#levels+1.1+2.1', ['Minimum', 'Mínima'], '540', '1.2 ms']], { head: [['level', 'nivel'], ['rows', 'filas'], ['your passes', 'tus pases']], out: '#levels+6' }),
      { k: 'img', src: L(PIC + 'en/levels.jpg', PIC + 'es/niveles.jpg'), w: 92, at: '#levels+6' }),
    lines(['#levels+2', 'Medium: it fits in 4 ms', 'Media: ya cabe en 4 ms'], ['#levels+3.2', 'The last pass always fills the window', 'El último pase siempre llena la ventana'], ['#levels+4.3', 'The same level on every screen', 'El mismo nivel en todas las pantallas'], ['#levels+6', 'Steps on the edge of the crystal', 'Escalones en el borde del cristal'], ['#levels+6.1', 'The soft light hardly changes', 'La luz suave casi no cambia'], ['#levels+8', 'Menus and texts, <b>after</b> the last pass', 'Menús y textos, <b>después</b> del último pase']),
  ] },
  { id: 'off', items: [
    kick('Is this pass doing anything?', '¿Este pase hace algo?'),
    P('#off+1', TIMES, { h: 26, aspect: 3.2, params: { A: [0, ['#off+2.1', 8, 5]] }, cap: L('mark, light and wave, from second 0 to 8', 'huella, luz y onda, del segundo 0 al 8') }),
    lines(['#off+1', 'Second 0: there is no attack', 'Segundo 0: no hay ataque'], ['#off+1.1', 'Three passes that change nothing', 'Tres pases que no cambian nada'], ['#off+2', 'From and Until, in the list', 'Desde y Hasta, en la lista'], ['#off+4', 'Outside, it is not drawn', 'Fuera, no se dibuja'], ['#off+4.3', 'But the old image is still there', 'Pero ahí queda la imagen de antes']),
  ] },
  { id: 'source', items: [
    kick('Which image do I read?', '¿Qué imagen leo?'),
    chain('#source+0', ['#source+0', '0 scene', '0 escena'], ['#source+0+0.4', '1 mark', '1 huella'], ['#source+0+0.8', '2 light', '2 luz'], ['#source+0+1.2', '3 wave', '3 onda']),
    table('1fr 1.6fr 1.2fr', [['#source+0.3', '0', ['none', 'ninguno'], ['reads 0', 'lee 0']], ['#source+0.3+1', '2', ['the light', 'la luz'], ['reads 2', 'lee 2']], ['#source+0.3+2', '4', ['all three', 'los tres'], ['reads 3', 'lee 3']], ['#source+0.3+3', '6', ['mark and light', 'huella y luz'], ['reads 2', 'lee 2']]], { head: [['second', 'segundo'], ['on', 'encendidos'], ['ReduceLight', 'BajarLuz']], lit: true }),
    lines(['#source+0.1', 'The one that pass would have read', 'La que ese pase habría leído'], ['#source+0.3', 'Go back to a pass that is on', 'Hacia atrás, hasta uno encendido'], ['#source+1', 'Each pass <b>adds</b> to an image', 'Cada pase <b>añade</b> a una imagen']),
  ] },
  { id: 'once', items: [
    kick('Does it change?', '¿Esto cambia?'),
    need(['#once+1', ['The color tables', 'Las tablas de color'], ['always the same', 'siempre iguales']], ['#once+1.2', ['The first image', 'La primera imagen'], ['draw and keep', 'dibujar y guardar']], ['#once+1.2~0.6', ['The next ones', 'Las siguientes'], ['use them again', 'usarlas de nuevo']]),
    lines(['#once+2.2', 'Does this change from one image to the next?', '¿Esto cambia de una imagen a la siguiente?'], ['#once+2.3', 'No? Calculate it <b>once</b>', '¿No? Calcúlalo <b>una vez</b>'], ['#once+3', 'Two questions before drawing', 'Dos preguntas antes de dibujar']),
  ] },
  { id: 'inside', items: [
    kick('Where is there light?', '¿Dónde hay luz?'),
    P('#inside+1', COLUMN, { w: 78, h: 36, params: { A: [0, ['#inside+3.1', 1, 0.6]] } }),
    slot(
      say('Red: noise that nobody sees', 'Rojo: ruido que nadie ve', '#inside+2.1', { out: '#inside+3' }),
      say('First look at whether there is light', 'Mira primero si hay luz', '#inside+3', { out: '#inside+4' }),
      table('1fr 1fr 1fr', [['#inside+4', '3.36 s', '1.17 ms', '0.73 ms'], ['#inside+4+0.8', '4.6 s', '1.16 ms', '0.44 ms']], { head: [['second', 'segundo'], ['before', 'antes'], ['after', 'después']], at: '#inside+4' })),
    lines(['#inside+2.1', 'Any noise times 0 is <b>0</b>', 'Cualquier ruido por 0 es <b>0</b>'], ['#inside+6', 'The same image, less work', 'La misma imagen, menos trabajo'], ['#inside+6.3', 'Always do these first', 'Haz siempre primero estos']),
  ] },
  { id: 'auto', items: [
    kick('Is it slow almost always?', '¿Va lento casi siempre?'),
    P('#auto+2', AVERAGE, { h: 32, aspect: 2.6, params: { A: [0, ['#auto+4', 40, 4], ['#auto+4.1', 40, 0.1], ['#auto+5', 0, 0.05], ['#auto+5+0.2', 40, 4]], B: [0, ['#auto+5', 1, 0.05]] }, cap: L('bars: each image · line: the average · orange: 20 ms', 'barras: cada imagen · línea: la media · naranja: 20 ms') }),
    lines(['#auto+1.1', 'The game goes down by itself', 'El juego baja él solo'], ['#auto+2.1', 'One slow image is not enough', 'Una imagen lenta no basta'], ['#auto+2.5', 'An average', 'Una media'], ['#auto+4', 'Each image moves it 5 %', 'Cada imagen la mueve un 5 %'], ['#auto+5', 'Above 20 ms, it goes down', 'Por encima de 20 ms, baja'], ['#auto+6', 'And then it waits two seconds', 'Y después espera dos segundos']),
  ] },
  { id: 'never', items: [
    kick('Why does it never go up?', '¿Por qué nunca sube?'),
    table('1fr 1fr', [['#never+0.2', '4 ms', '16.7 ms'], ['#never+0.2+0.8', '15 ms', '16.7 ms'], ['#never+0.2+1.6', '25 ms', '25 ms']], { head: [['the work', 'el trabajo'], ['what you measure', 'lo que mides']] }),
    lines(['#never+1', '4 or 15: the same number', '4 o 15: el mismo número'], ['#never+1.1', 'On time, but how much is left?', 'A tiempo, pero ¿cuánto sobra?'], ['#never+1.2', 'Up, down, up, down…', 'Sube, baja, sube, baja…'], ['#never+2.1', 'The decision of the person comes first', 'La decisión de la persona manda']),
  ] },
  { id: 'order', items: [
    kick('What do I remove first?', '¿Qué quito primero?'),
    table('2em 1.7fr 1.3fr', [['#order+1.1', '1', ['work that is not visible', 'trabajo que no se ve'], ['nobody', 'nadie']], ['#order+1.1+0.7', '2', ['fewer rows', 'menos filas'], ['thin edges', 'bordes finos']], ['#order+1.2', '3', ['fewer reads', 'menos lecturas'], ['side by side', 'al comparar']], ['#order+1.2+0.7', '4', ['the grain', 'el grano'], ['few people', 'pocas personas']], ['#order+2', '5', ['a part of the attack', 'una parte del ataque'], ['everybody', 'todo el mundo']]]),
    lines(['#order+1.1', 'How much does it save? Who notices?', '¿Cuánto ahorra? ¿Quién lo nota?'], ['#order+2.1', 'The flash, the wave and the circle <b>tell</b>', 'El destello, la onda y el círculo <b>cuentan</b>']),
  ] },
  { id: 'try', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#try+1', '1', ['An Ultra level', 'Un nivel Ultra']], ['#try+2', '2', ['30 images per second', '30 imágenes por segundo']], ['#try+3', '3', ['No wave at the minimum level', 'Sin onda en el nivel mínimo']]], { lit: true }),
    say('<b>Explain it:</b> why does the stopwatch lie?', '<b>Explícalo:</b> ¿por qué engaña el cronómetro?', '#try+5'),
  ] },
];
