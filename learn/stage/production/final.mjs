// Stage of "Final project". The page has one version per engine: every moment is counted from a cue of the text (#fly+1.2).
// The clip and the pictures come from the real project of the chapter.
import { L, kick, say, plane, table, lines, need, slot, chain } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const img = (es, en, at, x) => ({ k: 'img', src: L(PIC + `en/${en}.jpg`, PIC + `es/${es}.jpg`), w: 94, at, ...x });
const film = (keys, x) => ({ k: 'clip', src: L(PIC + 'ataque-hielo.mp4', PIC + 'ataque-hielo.mp4'), len: L(8, 8), cues: L(keys, keys), ...x });
const BG = 'vec3 c=vec3(.05,.05,.08);';
// One prism, seen from the front. A: radius at the bottom; B: radius at the top; C: height; D: number of sides that are seen.
const PRISM = `${BG}vec2 p=vec2((U.x-.5)*2.1,U.y*1.25-.12);float h=p.y/C;float r=mix(A,B,clamp(h,0.,1.));float x=p.x/max(r,.001);float in_=step(0.,h)*step(h,1.)*step(abs(x),1.);float a=asin(clamp(x,-1.,1.))/3.1416+.5;float s=(floor(a*D)+.5)/D;c=mix(c,mix(vec3(.16,.27,.42),vec3(.72,.88,1.),sat(.95-abs(s-.32)*1.5)),in_);c=mix(c,vec3(.3,.32,.42),step(abs(p.y),.006)*step(abs(p.x),1.));return raw(c);`;
// A camera on the left and three surfaces in front of it. A: how many have been drawn; B: the distance that is stored.
const DEPTH = `${BG}vec2 p=vec2(U.x*20.,U.y);float ray=step(abs(p.y-.5),.012)*step(.6,p.x)*step(p.x,B);c=mix(c,vec3(.95,.8,.45),ray);float m=step(abs(p.x-18.),.45)*step(abs(p.y-.5),.4)*step(.5,A);float s=step(abs(p.x-3.4),.22)*step(abs(p.y-.5),.36)*step(1.5,A);float k=step(abs(p.x-7.),.45)*step(abs(p.y-.5),.38)*step(2.5,A);c=mix(c,vec3(.3,.36,.55),m);c=mix(c,vec3(.75,.9,1.),s);c=mix(c,vec3(.5,.42,.62)*(.55+.45*step(6.9,B)),k);c=mix(c,vec3(1.,.8,.4),step(length(vec2((p.x-.6)*.09,p.y-.5)),.045));c=mix(c,vec3(1.,.8,.4),step(abs(p.x-B),.07)*step(abs(p.y-.5),.46));return raw(c);`;
// A profile of ground: snow only where the surface looks up. A: how much snow.
const SNOWY = `${BG}float x=U.x*7.;float y=.42+.2*sin(x*1.3)+.09*sin(x*2.9+1.);float d=.26*cos(x*1.3)+.26*cos(x*2.9+1.);float n=1./sqrt(1.+d*d*9.);float in_=step(U.y,y);c=mix(c,vec3(.2,.24,.34),in_);float w=smoothstep(.55,.8,n);c=mix(c,vec3(.88,.95,1.),in_*step(y-.075*w*A,U.y)*step(.05,w*A));return raw(c);`;
// The progress in jumps against the time. A: the time, from 0 to 4 jumps; B: the straight line fades.
const JUMP = `${BG}vec2 p=vec2(U.x*4.4-.2,U.y*1.25-.12);float f=fract(p.x);float j=clamp((floor(p.x)+smoothstep(0.,.3,f))/4.,0.,1.);if(p.x<0.)j=0.;c=mix(c,vec3(.28,.28,.4),max(step(abs(p.x),.012),step(abs(p.y),.007)));c=mix(c,vec3(.34,.34,.46),smoothstep(.014,.006,abs(p.y-p.x/4.))*step(0.,p.x)*step(p.x,4.)*B);float q=sat(1.-abs(p.y-j)/.016);float v=step(0.,p.y)*step(p.y,1.)*0.;c=mix(c,vec3(.5,.82,1.),max(q,v)*step(0.,p.x)*step(p.x,A));float g=fract(A);float k=clamp((floor(A)+smoothstep(0.,.3,g))/4.,0.,1.);c=mix(c,vec3(1.,.85,.5),smoothstep(.045,.032,length(vec2((p.x-A)*.42,p.y-k))));return raw(c);`;
// One needle of seven pieces. A: how much it has grown; B: seconds since it broke; C: one piece is marked.
const NEEDLE = `${BG}vec2 p=vec2((U.x-.5)*2.4,U.y*1.5-.16);c=mix(c,vec3(.2,.26,.36),step(p.y,0.));for(int i=0;i<7;i++){float k=float(i);float h=1.15*A;vec2 o=vec2(0.,(k+.5)/7.*h);vec3 z=vec3(az(vec3(k,1.,2.)),az(vec3(k,5.,2.)),az(vec3(k,9.,4.)))-.5;float e=1.-exp(-1.7*B);vec2 w=o+vec2(z.x*2.6,z.y*.7+.35)*e+vec2(0.,-1.1*B*B);w.y=max(w.y,B>0.?min(.07,o.y):o.y);float t=e*z.z*9.;vec2 q=p-w;q=vec2(q.x*cos(t)-q.y*sin(t),q.x*sin(t)+q.y*cos(t));float y=q.y/(h/7.)+.5;float r=.17*sqrt(max(A,.001))*(1.-(k+clamp(y,0.,1.))/7.);float in_=step(.04,y)*step(y,1.)*step(abs(q.x),r)*step(.01,A);vec3 b=mix(vec3(.24,.5,.72),vec3(.72,.92,1.),step(0.,q.x));b=mix(b,vec3(1.,.82,.45),step(abs(k-C),.1));c=mix(c,b,in_);}return raw(c);`;
// The distance of a piece from its place. A: the time that has passed, up to 2.4 seconds.
const FLY = `${BG}vec2 p=vec2(U.x*2.7-.15,U.y*2.3-.2);c=mix(c,vec3(.28,.28,.4),max(step(abs(p.x),.008),step(abs(p.y),.012)));c=mix(c,vec3(.7,.55,.3),step(abs(p.y-1.765),.009)*step(.5,fract(p.x*12.))*step(0.,p.x));float y=3.*(1.-exp(-1.7*p.x))/1.7;c=mix(c,vec3(.5,.82,1.),sat(1.-abs(p.y-y)/(.03+.05*exp(-1.7*max(p.x,0.))))*step(0.,p.x)*step(p.x,A));float k=3.*(1.-exp(-1.7*A))/1.7;c=mix(c,vec3(1.,.85,.5),smoothstep(.075,.055,length(vec2((p.x-A)*1.7,p.y-k))));return raw(c);`;
// A soft noise, and the line where it is 0.5. A: from the noise to the line; B: sizes that are added.
const VEIN = `${BG}vec2 q=vec2(U.x*7.,U.y*4.);float s=0.,w=1.,n0=sn(vec3(q,3.));for(int i=0;i<3;i++){float n=sn(vec3(q,3.+float(i)));s+=(1.-smoothstep(0.,.13,abs(n-.5)))*w*step(float(i),B-.5);q=vec2(q.x*1.6-q.y*1.2,q.x*1.2+q.y*1.6);w*=.7;}c=mix(vec3(n0),vec3(.04,.09,.16)+vec3(.45,.8,1.)*sat(s),A);return raw(c);`;
// Flakes that fall. A: the push of the hit, from 0 to 1.
const FLAKES = `${BG}vec2 p=vec2(U.x*2.2,U.y);c=mix(vec3(.03,.05,.1),vec3(.06,.1,.18),U.y);vec2 o=vec2(1.1,.5);for(int i=0;i<60;i++){float k=float(i);vec2 f=vec2(az(vec3(k,1.,3.))*2.2+sin(T*.7+k)*.02,1.05-1.1*fract(az(vec3(k,2.,3.))+T*(.05+.05*az(vec3(k,3.,3.)))));vec2 d=f-o;f+=d*A*.16/(.05+dot(d,d));c=mix(c,vec3(.85,.95,1.),smoothstep(.014,.008,length(p-f)));}c+=vec3(.35,.75,1.)*A*.05/(.03+dot(p-o,p-o));return raw(c);`;
const P = (at, frag, x) => plane(at, frag, { w: 86, ...x });
export default [
  { id: 'intro', from: '#0', items: [
    { k: 'title', text: L('Your own attack', 'Tu propio ataque') },
    film([['#1', 0], ['#intro+2', 0.2]], { at: '#1' }),
    lines(['#intro+0.1', 'It works, but the idea was not yours', 'Funciona, pero la idea no era tuya'], ['#intro+0.3', 'How much do you write again?', '¿Cuánto escribes otra vez?'], ['#intro+2.1', 'Another scene, another color, other pieces', 'Otra escena, otro color, otras piezas'], ['#intro+2.2', 'The <b>same list</b> of passes', 'La <b>misma lista</b> de pases']),
  ] },
  { id: 'idea', items: [
    kick('Again, one sentence', 'Otra vez, una frase'),
    say('The ice grows <b>in jumps</b> and it all breaks <b>at once</b>', 'El hielo crece <b>a saltos</b> y se rompe todo <b>a la vez</b>', '#idea+2'),
    table('1.1fr 1.2fr 1.3fr', [['#idea+3', ['where?', '¿dónde?'], ['chest of the dragon', 'pecho del dragón'], ['blade of the sword', 'hoja de la espada']], ['#idea+3+1', ['color?', '¿color?'], ['violet', 'violeta'], ['light blue', 'azul claro']], ['#idea+3+2', ['what changes?', '¿qué cambia?'], ['ground, stones', 'suelo, piedras'], ['ground, ice', 'suelo, hielo']]], { head: [['question', 'pregunta'], ['before', 'antes'], ['now', 'ahora']], at: '#idea+3' }),
    lines(['#idea+4.2', 'Before, the charge went up without stopping', 'Antes, la carga subía sin parar'], ['#idea+4.3', 'It grows, waits, grows and waits', 'Crece, espera, crece y espera'], ['#idea+4.4', 'That word will be a <b>curve</b>', 'Esa palabra será una <b>curva</b>']),
  ] },
  { id: 'rows', items: [
    kick('What stays and what changes', 'Qué se queda y qué cambia'),
    table('.8fr 1.6fr 1.3fr', [['#rows+1.4', '0', ['Temple, Ice, Snow', 'Templo, Hielo, Nieve'], ['new', 'nuevos']], ['#rows+1.4+0.6', '1', ['Frost', 'Escarcha'], ['new', 'nuevo']], ['#rows+1.4+1.2', '2, 3', ['light and wave', 'luz y onda'], ['numbers', 'números']], ['#rows+1.4+1.8', '4 – 8', ['glow', 'resplandor'], ['nothing', 'nada']], ['#rows+1.4+2.4', '9, 10', ['color tables', 'tablas de color'], ['numbers', 'números']], ['#rows+1.4+3', '11, 12', ['image and Inspect', 'imagen y Revisar'], ['nothing', 'nada']]], { head: [['pass', 'pase'], ['shader', 'shader'], ['changes', 'cambia']], at: '#rows+1.4' }),
    lines(['#rows+1.1', 'A new attack with little work', 'Un ataque nuevo con poco trabajo'], ['#rows+1.5', 'If I change the idea, does this change?', 'Si cambio la idea, ¿esto cambia?'], ['#rows+2.1', 'They never talked about a dragon', 'Nunca hablaron de un dragón'], ['#rows+2.2', 'They ask <b>Plan</b>', 'Preguntan a <b>Plan</b>'], ['#rows+2.3', 'You change the answer, and they all obey', 'Cambias la respuesta, y todas obedecen']),
  ] },
  { id: 'project', items: [
    kick('Download the project', 'Descarga el proyecto'),
    chain('#project+0', ['#project+0', 'download', 'descargar'], ['#project+1', 'compile', 'compilar'], ['#project+1+1', 'run', 'ejecutar']),
    img('hielo-momentos', 'ice-moments', '#keys+0', { w: 80 }),
    lines(['#keys+0', '<b>Space</b> launches the attack', '<b>Espacio</b> lanza el ataque'], ['#keys+0.1+1.5', '<b>P</b> stops. <b>V</b> and <b>B</b> show each pass', '<b>P</b> para. <b>V</b> y <b>B</b> enseñan cada pase']),
  ] },
  { id: 'mesh', items: [
    kick('A scene made of triangles', 'Una escena hecha de triángulos'),
    slot(
      table('1.2fr 1.5fr', [['#mesh+2', ['the light and the distance', 'la luz y la distancia'], ['draw the models', 'dibujar los modelos']], ['#mesh+2.5', ['draw the models', 'dibujar los modelos'], ['a list of triangles', 'una lista de triángulos']], ['#mesh+2.7', ['a list of triangles', 'una lista de triángulos'], ['the numbers of a vertex', 'los números de un vértice']]], { lit: true, out: '#mesh+3' }),
      table('1.1fr 1.4fr', [['#mesh+3.1', '2.28, -0.9, 0', ['position', 'posición']], ['#mesh+3.1+0.7', '0, 1, 0', ['normal: up', 'normal: arriba']], ['#mesh+3.1+1.4', '0', ['copy', 'copia']], ['#mesh+3.1+2.1', '0', ['material: stone', 'material: piedra']]], { at: '#mesh+3', out: '#mesh+5' }),
      P('#mesh+5', PRISM, { h: 36, aspect: 2, params: { A: [0.95, ['#mesh+5.1', 0.95, 0.1], ['#mesh+5.1~0.2', 0.2, 0.7], ['#mesh+5.1~0.45', 0.75, 0.7], ['#mesh+5.1~0.7', 0.32, 0.7]], B: [0.92, ['#mesh+5.1~0.2', 0.16, 0.7], ['#mesh+5.1~0.45', 0.01, 0.7], ['#mesh+5.1~0.7', 0.32, 0.7]], C: [0.14, ['#mesh+5.1~0.2', 0.95, 0.7], ['#mesh+5.1~0.45', 0.8, 0.7], ['#mesh+5.1~0.7', 0.6, 0.7]], D: [24, ['#mesh+5.1~0.2', 7, 0.3], ['#mesh+5.1~0.45', 3, 0.3]] }, out: '#mesh+6' }),
      img('hielo-momentos', 'ice-moments', '#mesh+6', { w: 80 })),
    lines(['#mesh+1.1', 'A game has <b>models</b>', 'Un juego tiene <b>modelos</b>'], ['#mesh+3', 'Eight numbers for each vertex', 'Ocho números en cada vértice'], ['#mesh+4', 'The last two: the place of the texture coordinates', 'Los dos últimos: el lugar de las coordenadas de textura'], ['#mesh+5.2', 'They are all a <b>prism</b>', 'Todos son un <b>prisma</b>'], ['#mesh+5.3', 'Two radii, a height and some sides', 'Dos radios, una altura y unos lados'], ['#mesh+6.1', 'The sword: a real model, 3000 triangles', 'La espada: un modelo de verdad, 3000 triángulos']),
  ] },
  { id: 'depth', items: [
    kick('Who covers whom', 'Quién tapa a quién'),
    P('#depth+1', DEPTH, { h: 26, aspect: 3.4, params: { A: [0, ['#depth+1.1', 1, 0.1], ['#depth+1.1+0.8', 2, 0.1], ['#depth+1.1+1.6', 3, 0.1], ['#depth+2', 0, 0.1], ['#depth+2.2', 1, 0.1], ['#depth+2.2+1.3', 2, 0.1], ['#depth+2.2+2.6', 3, 0.1]], B: [0.6, ['#depth+1.3', 3.4, 0.5], ['#depth+2', 0.6, 0.3], ['#depth+2.2', 18, 0.6], ['#depth+2.2+1.3', 3.4, 0.6]] }, cap: L('the camera, on the left · the stored distance, in yellow', 'la cámara, a la izquierda · la distancia guardada, en amarillo') }),
    table('1.2fr 1fr 1fr', [['#depth+2.2', ['mountain 18', 'montaña 18'], ['nothing', 'nada'], ['written', 'se escribe']], ['#depth+2.2+1.3', ['sword 3.4', 'espada 3.4'], '18', ['written', 'se escribe']], ['#depth+2.2+2.6', ['column 7', 'columna 7'], '3.4', ['discarded', 'se descarta']]], { head: [['surface', 'superficie'], ['stored', 'guardado'], ['result', 'resultado']], at: '#depth+2.2' }),
    lines(['#depth+1.1', 'Many surfaces, one pixel', 'Muchas superficies, un pixel'], ['#depth+1.3', 'The <b>nearest</b> one stays', 'Se queda la <b>más cercana</b>'], ['#depth+2.1', 'The depth image', 'La imagen de profundidad'], ['#depth+3', 'The order does not matter', 'El orden no importa']),
  ] },
  { id: 'alpha', items: [
    kick('Two distances', 'Dos distancias'),
    table('1.1fr 1.5fr', [['#alpha+0.1', ['depth image', 'imagen de profundidad'], ['decides which surface stays', 'decide qué superficie se queda']], ['#alpha+0.2', ['alpha', 'alfa'], ['meters, for passes 1, 2 and 3', 'metros, para los pases 1, 2 y 3']]], { lit: true }),
  ] },
  { id: 'cameras', items: [
    kick('Two cameras in Godot', 'Dos cámaras en Godot'),
    chain('#cameras+0.2', ['#cameras+0.2', 'models', 'modelos'], ['#cameras+0.3', 'two cameras', 'dos cámaras'], ['#cameras+2', 'Join', 'Unir']),
    table('1fr 1.6fr', [['#cameras+0.3', ['camera 1', 'cámara 1'], ['the color', 'el color']], ['#cameras+0.4', ['camera 2', 'cámara 2'], ['the distance, in meters', 'la distancia, en metros']], ['#cameras+2', ['Join', 'Unir'], ['color and alpha, in one image', 'color y alfa, en una imagen']]]),
    lines(['#cameras+0.1', 'Each Camera3D has its depth image', 'Cada Camera3D tiene su imagen de profundidad'], ['#cameras+1.2', 'The depth becomes meters', 'La profundidad se convierte en metros'], ['#cameras+2.2', 'The other passes are the usual ones', 'Los demás pases son los de siempre']),
  ] },
  { id: 'base', items: [
    kick('The base of your models', 'La base de tus modelos'),
    chain('#base+1.1', ['#base+1.1', 'point', 'punto'], ['#base+1.1+0.8', 'Place', 'Colocar'], ['#base+1.1+1.6', 'screen', 'pantalla']),
    table('1fr 1.6fr', [['#base+1.2', ['Temple', 'Templo'], ['stone, metal and sky', 'piedra, metal y cielo']], ['#base+1.2+0.6', ['Ice', 'Hielo'], ['the needles', 'las agujas']], ['#base+1.2+1.2', ['Snow', 'Nieve'], ['the flakes', 'los copos']]]),
    lines(['#base+1', 'The three do the same at the end', 'Los tres hacen lo mismo al final'], ['#base+1.2', 'The three <b>inherit</b> from Model', 'Los tres <b>heredan</b> de Modelo'], ['#base+2.1', 'The matrix times the point', 'La matriz por el punto'], ['#base+2.2', 'Rows: the direction of the height', 'Filas: el sentido de la altura']),
  ] },
  { id: 'clocks', items: [
    kick('Two clocks', 'Dos relojes'),
    P('#clocks+0', FLAKES, { h: 34, aspect: 2.2, params: { A: [0] } }),
    table('1fr 1.8fr', [['#clocks+0.1', 'Time', ['the attack: waits at 0', 'el ataque: espera en 0']], ['#clocks+0.3', ['WorldTime', 'Hora'], ['the world: never stops', 'el mundo: no se para']]], { lit: true }),
  ] },
  { id: 'material', items: [
    kick('One shader, three materials', 'Un shader, tres materiales'),
    slot(
      table('1fr 1.6fr', [['#material+1.1', '0', ['stone', 'piedra']], ['#material+1.1+0.5', '1', ['metal', 'metal']], ['#material+1.1+1', '2', ['sky', 'cielo']]], { head: [['number 8', 'número 8'], ['material', 'material']], at: '#material+1', out: '#material+2.2' }),
      P('#material+2.2', SNOWY, { h: 32, aspect: 2.4, params: { A: [0, ['#material+2.4', 1, 1.6]] }, out: '#material+4' }),
      img('hielo-momentos', 'ice-moments', '#material+4', { w: 80 })),
    lines(['#material+2.4', 'The snow stays on what <b>looks up</b>', 'La nieve se queda en lo que <b>mira hacia arriba</b>'], ['#material+2.6', 'The height of the normal: <b>n.Y</b>', 'La altura de la normal: <b>n.Y</b>'], ['#material+3.1', 'A noise leaves some stone in view', 'Un ruido deja piedra a la vista'], ['#material+4.1', 'Metal has almost no color of its own', 'El metal casi no tiene color propio'], ['#material+4.3', 'It shows the <b>night</b> around it', 'Enseña la <b>noche</b> que lo rodea'], ['#material+5.1', 'The sky: distance <b>1000</b>', 'El cielo: distancia <b>1000</b>']),
  ] },
  { id: 'jumps', items: [
    kick('Growing in jumps', 'Crecer a saltos'),
    P('#jumps+1', JUMP, { h: 38, aspect: 2, params: { A: [0, ['#jumps+1.3', 1, 2.2], ['#jumps+2.1', 4, 5], ['#jumps+3', 0, 0.3], ['#jumps+3+0.4', 0.99, 3], ['#jumps+3.2', 2, 1.4], ['#jumps+3.3', 4, 4]], B: [1] }, cap: L('the time, to the right · the progress, up', 'el tiempo, a la derecha · el avance, arriba') }),
    slot(
      table('1fr 1fr', [['#jumps+2.2', ['whole part', 'parte entera'], ['which jump', 'qué salto']], ['#jumps+2.2~0.5', ['decimal part', 'parte decimal'], ['how far inside it', 'cuánto llevas']]], { out: '#jumps+3.3' }),
      table('1.2fr 1fr 1fr 1fr 1fr', [['#jumps+3.3', ['jump', 'salto'], '1', '2', '3', '4'], ['#jumps+3.4', ['energy', 'energía'], '0.06', '0.25', '0.56', '1']], { at: '#jumps+3.3' })),
    lines(['#jumps+1.2', 'It does not rise like the time', 'No sube como el tiempo'], ['#jumps+1.3', 'It moves for an instant and waits', 'Se mueve un instante y espera'], ['#jumps+3.1', 'The ice waits', 'El hielo espera'], ['#jumps+3.3', 'Each jump is stronger', 'Cada salto es más fuerte'], ['#jumps+4', 'How many shaders do you touch?', '¿Cuántos shaders tocas?'], ['#jumps+4.1', '<b>None.</b> They ask Plan', '<b>Ninguno.</b> Preguntan a Plan']),
  ] },
  { id: 'needles', items: [
    kick('The ice needles', 'Las agujas de hielo'),
    P('#needles+1', NEEDLE, { h: 38, aspect: 2, params: { A: [0.25, ['#needles+1+0.4', 0.5, 0.3], ['#needles+1.1', 0.75, 0.3], ['#needles+1.1+1.2', 1, 0.3], ['#needles+4.1', 0.25, 0.3], ['#needles+4.1+1', 0.5, 0.3], ['#needles+4.1+2', 0.75, 0.3], ['#needles+4.1+3', 1, 0.3]], B: [0], C: [-9, ['#needles+2.1', 0, 0.01], ['#needles+2.1+0.8', 6, 0.01], ['#needles+3', -9, 0.01]] } }),
    slot(
      table('1fr 1.1fr 1fr 1.2fr', [['#needles+2.1', '0', '0', '0', ['0: bottom', '0: abajo']], ['#needles+2.1+0.8', '6', '0.86', '0', ['6: tip', '6: punta']], ['#needles+2.1+1.6', '7', '1', '1', '0']], { head: [['copy', 'copia'], '/ 7', ['needle', 'aguja'], ['piece', 'trozo']], at: '#needles+2', out: '#needles+4' }),
      say('Far from the center: a little later', 'Lejos del centro: un poco más tarde', '#needles+4.1')),
    lines(['#needles+1', '34 needles of <b>7 pieces</b>', '34 agujas de <b>7 trozos</b>'], ['#needles+1.2', 'Only the <b>copy number</b> is different', 'Solo cambia el <b>número de copia</b>'], ['#needles+3.2', 'Everything else comes from that number', 'Todo lo demás sale de ese número'], ['#needles+4.2', 'The cold comes out of the sword', 'El frío sale de la espada']),
  ] },
  { id: 'fly', items: [
    kick('And they break at once', 'Y se rompen a la vez'),
    slot(
      P('#fly+0', NEEDLE, { h: 38, aspect: 2, params: { A: [1], B: [0, ['#fly+1', 1.5, 3], ['#fly+1.2', 0, 0.1], ['#fly+1.2+0.6', 1.5, 3.4]], C: [-9] }, out: '#fly+2' }),
      P('#fly+2', FLY, { h: 38, aspect: 2, params: { A: [0, ['#fly+2+0.4', 0.5, 1.4], ['#fly+2+2', 1, 1], ['#fly+3', 2.45, 2]] }, cap: L('the time, to the right · how far it has gone, up', 'el tiempo, a la derecha · cuánto se ha alejado, arriba') })),
    lines(['#fly+1', 'Second 3.3: each piece on its own', 'Segundo 3.3: cada trozo por su cuenta'], ['#fly+1.2', 'Very fast, and then less and less', 'Muy rápido, y después cada vez menos'], ['#fly+1.3', 'And its weight brings it down', 'Y el peso lo baja'], ['#fly+3', 'Never further than 3 / 1.7 = <b>1.76</b>', 'Nunca más lejos de 3 / 1.7 = <b>1.76</b>'], ['#fly+3.1', 'max: it does not go through the ground', 'max: no atraviesa el suelo']),
  ] },
  { id: 'ice', items: [
    kick('Ice you can see through', 'Hielo que deja ver'),
    slot(
      img('hielo-detalle', 'ice-detail', '#ice+0', { out: '#ice+3' }),
      P('#ice+3', VEIN, { h: 36, aspect: 2, params: { A: [0, ['#ice+3.1', 1, 1.4]], B: [1] }, cap: L('a noise, and the line where it is 0.5', 'un ruido, y la línea donde vale 0.5') })),
    lines(['#ice+1.1', 'Real transparency is expensive', 'La transparencia de verdad es cara'], ['#ice+1.3', 'See light, in <b>another direction</b>', 'Ver luz, en <b>otra dirección</b>'], ['#ice+2', 'The needles are opaque', 'Las agujas son opacas'], ['#ice+2.1', 'They ask <b>Night</b>', 'Preguntan a <b>Noche</b>'], ['#ice+3.1', 'On the line, 1. At the sides, 0', 'En la línea, 1. A los lados, 0'], ['#ice+3.2', 'The energy lights the veins', 'La energía enciende las venas']),
  ] },
  { id: 'snow', items: [
    kick('Snow that feels the hit', 'Nieve que siente el golpe'),
    P('#snow+0', FLAKES, { h: 38, aspect: 2.2, params: { A: [0, ['#snow+2', 1, 0.25], ['#snow+2+0.6', 0, 2.6], ['#snow+2.1+1.5', 1, 0.25], ['#snow+2.1+2.1', 0, 2.6]] } }),
    slot(
      table('1fr 1fr 1.4fr', [['#snow+1.2', '0.4', '0.4', '0.92'], ['#snow+1.2+0.8', '0.9', '0.9', '-0.68'], ['#snow+1.2+1.6', '1', '0', ['2.2: at the top', '2.2: arriba']]], { head: [['progress', 'avance'], 'fract', ['height', 'altura']], at: '#snow+1.2', out: '#snow+2' }),
      say('Near: a big push. Far: a small one', 'Cerca: mucho empuje. Lejos: poco', '#snow+2.1')),
    lines(['#snow+1.1', 'It goes down and starts again', 'Baja y empieza otra vez'], ['#snow+3', 'It joins the attack with the world', 'Une el ataque con el mundo']),
  ] },
  { id: 'frost', items: [
    kick('Frost on the ground', 'Escarcha en el suelo'),
    slot(
      chain('#frost+1', ['#frost+1', 'image 0', 'imagen 0'], ['#frost+1+0.7', 'Frost', 'Escarcha'], ['#frost+1.1', 'image 1', 'imagen 1']),
    ),
    slot(
      P('#frost+3', VEIN, { h: 36, aspect: 2, params: { A: [0, ['#frost+3.2', 1, 1]], B: [1, ['#frost+3.3', 2, 0.1], ['#frost+3.3+1.2', 3, 0.1]] }, out: '#frost+3.4+4' }),
      img('hielo-detalle', 'ice-detail', '#frost+3.4+4')),
    lines(['#frost+1.1', 'It receives and gives the same', 'Recibe y entrega lo mismo'], ['#frost+2.1', 'Which points are frozen?', '¿Qué puntos están helados?'], ['#frost+2.2', 'The distance to the center decides', 'Decide la distancia al centro'], ['#frost+3.2', 'The line where the noise is <b>0.5</b>', 'La línea donde el ruido vale <b>0.5</b>'], ['#frost+3.3', 'Three sizes, added', 'Tres tamaños, sumados'], ['#frost+3.4', 'Between them: turn, and times 2', 'Entre ellos: girar, y por 2']),
  ] },
  { id: 'values', items: [
    kick('Only numbers', 'Solo números'),
    table('1.2fr 1.4fr 1.4fr', [['#values+1.1', ['Tint', 'Tinte'], '0.5, 0.28, 1', '0.22, 0.62, 1'], ['#values+1.1+0.9', ['Shine', 'Brillo'], '4', '3.4'], ['#values+2.1', ['the end', 'el final'], ['orange', 'naranja'], ['blue, almost gray', 'azul, casi gris']]], { head: [['value', 'valor'], ['dragon', 'dragón'], ['ice', 'hielo']], at: '#values+1' }),
    lines(['#values+1.1', 'Without opening any shader', 'Sin abrir ningún shader'], ['#values+2.2', 'The orange was <b>inside</b> the shader', 'El naranja estaba <b>dentro</b> del shader'], ['#values+2.3', 'Now it asks: Plan.Ending()', 'Ahora pregunta: Plan.Final()'], ['#values+2.5', 'What talks about the idea goes in <b>Plan</b>', 'Lo que habla de la idea va en <b>Plan</b>']),
  ] },
  { id: 'yours', items: [
    kick('Put your model', 'Pon tu modelo'),
    chain('#yours+1.1', ['#yours+1.1', 'Blender', 'Blender'], ['#yours+1.1+1', '.obj', '.obj'], ['#yours+2', 'your scene', 'tu escena']),
    table('1.4fr 1.3fr', [['#yours+3', ['it is huge', 'es enorme'], ['the size', 'el tamaño']], ['#yours+3+0.9', ['it floats', 'flota'], ['the foot', 'el pie']], ['#yours+3+1.8', ['it looks to a side', 'mira hacia otro lado'], ['the turn', 'el giro']]], { head: [['what you see', 'lo que ves'], ['what you change', 'qué cambias']], at: '#yours+3' }),
    lines(['#yours+1.2', '<b>Normals</b> and <b>Triangulated Mesh</b>', '<b>Normals</b> y <b>Triangulated Mesh</b>'], ['#yours+3', 'Three numbers', 'Tres números'], ['#yours+4.1', '50,000 triangles are fine too', '50 000 triángulos también valen'], ['#yours+4.2', 'Measure pass 0 again', 'Mide otra vez el pase 0']),
  ] },
  { id: 'check', items: [
    kick('Before you call it finished', 'Antes de darlo por terminado'),
    table('2.4fr .7fr', [['#check+1', ['Is it understood?', '¿Se entiende?'], '19'], ['#check+1+0.6', ['One point and one color?', '¿Un punto y un color?'], '19'], ['#check+1+1.2', ['Is the hit noticeable?', '¿Se nota el golpe?'], '21'], ['#check+1+1.8', ['Does it fit in the budget?', '¿Cabe en el presupuesto?'], '24'], ['#check+1+2.4', ['Are the images clean?', '¿Están limpias las imágenes?'], '25'], ['#check+1+3', ['Does everything go back?', '¿Vuelve todo a su sitio?'], '22']], { head: [['question', 'pregunta'], ['chapter', 'capítulo']], at: '#check+1' }),
  ] },
  { id: 'try', items: [
    kick('Your turn', 'Te toca'),
    film([['#try+1', 0]], { at: '#try+1', w: 80 }),
    lines(['#try+1', 'One sentence, three answers', 'Una frase, tres respuestas'], ['#try+1.2', 'First Plan. Then the numbers. Then the shaders', 'Primero Plan. Después los números. Después los shaders'], ['#try+2', 'The far ones break later', 'Las lejanas se rompen más tarde'], ['#try+3', 'Six jumps', 'Seis saltos'], ['#try+4', 'An attack of fire', 'Un ataque de fuego'], ['#try+6', 'Why does ShockWave work in both?', '¿Por qué OndaDeChoque funciona en los dos?']),
  ] },
  { id: 'end', items: [
    kick('What you know how to do', 'Lo que sabes hacer'),
    table('.4fr 2.6fr', [['#end+2', '1', ['an idea, in one sentence', 'una idea, en una frase']], ['#end+3', '2', ['a word, in one curve', 'una palabra, en una curva']], ['#end+4', '3', ['what do I need? and for that?', '¿qué necesito?, ¿y para eso?']], ['#end+5', '4', ['the work, in passes', 'el trabajo, en pases']], ['#end+6', '5', ['the engine, measured and clean', 'el motor, medido y limpio']]], { lit: true }),
    lines(['#end+1', 'You started with one color', 'Empezaste con un color'], ['#end+7', 'The effect of tomorrow is not here', 'El efecto de mañana no está aquí'], ['#end+7.1', 'The way to reach it <b>is</b>', 'El camino para llegar a él, <b>sí</b>']),
  ] },
];
