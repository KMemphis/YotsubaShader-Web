// Stage of "Depth and early-Z": one distance per pixel, comparing before or after Fragment, the layers measured, what to do in a game.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const SC = 'float mt(vec2 u){return step(u.y,.25+.35*fb(vec3(u.x*3.,1.,1.),4)+.12*sin(u.x*4.));}float wl(vec2 u){return step(abs(u.x-.62),.24)*step(u.y,.62);}';
const PIC = 'float a=mt(U),b=wl(U);vec3 sky=mix(vec3(.12,.13,.24),vec3(.4,.3,.45),1.-U.y),m=vec3(.3,.34,.45)*(.7+.5*fb(vec3(U*9.,1.),4)),w=vec3(.55,.33,.28)*(.75+.25*step(.1,fract(U.x*12.+.5*floor(U.y*14.)))*step(.14,fract(U.y*14.)));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Depth and early-Z', 'Profundidad y early-Z') },
    plane('#2', PIC + 'vec3 c=mix(sky,m,a*A);c=mix(c,w,b*B);c=mix(c,vec3(1.,.3,.3),a*b*C*.7);return raw(c);', { lib: SC, h: 42, params: { A: [0, ['#2.1', 1, 0.7]], B: [0, ['#2.1~0.4', 1, 0.7]], C: [0, ['#2.1~0.7', 1, 0.7]] } }),
    lines(['#2', 'Some objects cover others', 'Unos objetos tapan a otros'], ['#2.1~0.7', 'In red: mountain calculated for nothing', 'En rojo: montaña calculada para nada']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('One more number per pixel', 'Un número más por pixel'),
    { k: 'row', items: [
      plane('#4', PIC + 'return raw(mix(mix(sky,m,a),w,b));', { lib: SC, w: 41, aspect: 1.2, cap: L('the image', 'la imagen') }),
      plane('#4~0.4', PIC + 'float d=mix(mix(1.,.62,a),.2,b);return raw(vec3(d));', { lib: SC, w: 41, aspect: 1.2, cap: L('the distance', 'la distancia') }) ] },
    table('1fr 1.3fr', [['#5', ['closer', 'más cerca'], ['written, and its distance too', 'se escribe, y también su distancia']], ['#6', ['farther', 'más lejos'], ['discarded', 'se descarta']]], { lit: true }),
  ] },
  { id: 'before', from: '#7', items: [
    kick('Compare before or after?', '¿Comparar antes o después?'),
    flow([['r', 12, 25, '#7.1', ['Triangle', 'Triángulo']], ['f', 46, 25, '#7.1', 'Fragment', { cls: 'accent' }], ['z', 84, 25, '#7.1', ['Compare', 'Comparar']], ['r2', 12, 75, '#7.2', ['Triangle', 'Triángulo']], ['z2', 46, 75, '#7.2', ['Compare', 'Comparar']], ['f2', 84, 75, '#7.2', 'Fragment', { cls: 'accent' }]], [['r', 'f', '#7.1'], ['f', 'z', '#7.1'], ['r2', 'z2', '#7.2', { color: 'mint' }], ['z2', 'f2', '#7.2', { color: 'mint' }]], { aspect: 2, h: 40 }),
    lines(['#7.2', 'Before: hidden pixels are not calculated', 'Antes: los pixeles tapados no se calculan'], ['#7.3', 'This is <b>early-Z</b>', 'Eso es <b>early-Z</b>']),
  ] },
  { id: 'cannot', from: '#8', items: [
    kick('When it cannot', 'Cuándo no puede'),
    table('1.2fr 1.5fr', [['#9.1', '⟦discard()⟧', ['the pixel may disappear', 'el pixel puede desaparecer']], ['#9.1~0.6', ['Writing the depth', 'Escribir la profundidad'], ['the distance may change', 'la distancia puede cambiar']]], { lit: true }),
    { k: 'code', at: '#10', code: { title: '', code: 'if (Alfa < -1f) { discard(); }', lang: 'csharp' }, cls: 's-short' },
    lines(['#10', 'It is enough that it is written', 'Basta con que esté escrito'], ['#10.1', 'It never happens, but the GPU cannot know', 'Nunca se cumple, pero la GPU no puede saberlo']),
  ] },
  { id: 'layers', from: '#11', items: [
    kick('24 layers, one visible', '24 capas, una visible'),
    plane('#12', 'vec2 p=U;vec3 c=vec3(.04);for(int i=23;i>=0;i--){float f=float(i);vec2 o=vec2(.12+f*.018,.1+f*.018);vec2 q=(p-o)/vec2(.42,.42);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&f<=A*24.){vec3 k=mix(vec3(.75,.25,.2),vec3(.25,.12,.2),f/23.);k*=.8+.4*sn(vec3(q*6.,f));c=mix(k,vec3(.9,.6,.5),step(min(min(q.x,1.-q.x),min(q.y,1.-q.y)),.012));}}return raw(c);', { h: 36, params: { A: [0, ['#12', 1, 2]] } }),
    table('1.5fr 1fr 1fr', [['#14', ['1 layer', '1 capa'], '1.3 ms', '1.4 ms'], ['#15', ['24 layers', '24 capas'], '1.4 ms', '9.8 ms']], { at: '#14', head: ['', ['without discard', 'sin descarte'], ['with discard', 'con descarte']], lit: true, w: 78 }),
  ] },
  { id: 'see', from: '#16', items: [
    kick('See it', 'Míralo'),
    see('depth', [['#17', 'choose'], ['#17.1', 'type'], ['#18', 'time'], ['#19', 'choose@1'], ['#19.1', 'time@1'], ['#20', 'slide']]),
    lines(['#18', 'The time is beside the name of the pass', 'El tiempo está junto al nombre del pase'], ['#19.1', 'The same image. More time', 'La misma imagen. Más tiempo'], ['#22', 'On other cards, the order matters too', 'En otras tarjetas, el orden también importa']),
  ] },
  { id: 'game', from: '#23', items: [
    kick('What to do in a game', 'Qué hacer en un juego'),
    table('2em 1fr', [['#24', '1', ['Opaque objects, from near to far', 'Los opacos, de cerca a lejos']], ['#25', '2', ['Objects with discard, at the end', 'Los que tienen discard, al final']], ['#26', '3', ['Two versions of the shader', 'Dos versiones del shader']], ['#27', '4', ['Very expensive: first only the depth', 'Muy caro: primero solo la profundidad']]], { lit: true }),
    plane('#25', PIC + 'float lf=step(.55,sn(vec3(U*16.,1.)));vec3 c=mix(mix(sky,m,a),w,b);c=mix(c,vec3(.2,.6,.3),lf*step(length(U-vec2(.25,.45)),.22));return raw(c);', { lib: SC, h: 28 }),
  ] },
  { id: 'numbers', from: '#28', items: [
    kick('The numbers are not spread evenly', 'Los números no están repartidos por igual'),
    { k: 'graph', at: '#29', h: 38, aspect: 1.8, x: [0.5, 20], tx: [0.5, 10, 20], ty: [0, 0.5, 1], curves: [{ f: '(1-0.5/x)*20/19.5', at: '#29', out: '#30.0~0.5' }, { f: '1-(1-0.5/x)*20/19.5', at: '#30.0~0.5', color: 'mint' }], probe: { at: '#29', x: [0.5, ['#29', 4, 1.6], ['#29.0~0.6', 18, 2]] } },
    lines(['#29', 'It changes a lot nearby, little far away', 'Cambia mucho cerca y poco lejos'], ['#29.1', 'Far away, two surfaces may flicker', 'A lo lejos, dos superficies pueden parpadear'], ['#30', 'The near plane, not too close', 'El plano cercano, no demasiado cerca'], ['#30.1', 'Reversed: 1 near, 0 far', 'Invertida: 1 cerca, 0 lejos']),
  ] },
  { id: 'try', from: '#31', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#32', '1', ['Raise the work: which one gets worse?', 'Sube el trabajo: ¿cuál empeora más?']], ['#33', '2', ['Look for a discard in your shaders', 'Busca un discard en tus shaders']], ['#34', '3', ['When is a previous pass not worth it?', '¿Cuándo no compensa una pasada previa?']]], { lit: true }),
    say('<b>Explain it:</b> a line that never runs, seven times slower', '<b>Explícalo:</b> una línea que nunca se ejecuta, siete veces más lento', '#36'),
  ] },
];
