// Stage of "Several outputs and outlines": one drawing, several images; subtracting neighbors; what stored data allow.
import { L, kick, say, slot, plane, model, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const NOR = 'return raw(normalize(N)*.5+.5);', COL = 'return grey(.25+.6*max(dot(G,normalize(vec3(.5,.8,.4))),0.));';
const EDGE = 'float e=pow(1.-sat(dot(G,V)),2.);return grey(1.-smoothstep(.35,.5,e));';
const D = (at, frag, x) => model('dragon', { at, w: 27, h: 30, spin: 0.15, views: [{ frag }], ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Several outputs<br>and outlines', 'Varias salidas<br>y contornos') },
    { k: 'img', src: '/assets/expert/contornos.jpg', w: 84, at: '#1.1' },
    lines(['#2', 'Black lines, as in a comic', 'Líneas negras, como en un cómic'], ['#2.1', 'A pixel knows its normal, not the one next to it', 'Un pixel sabe su normal, no la de al lado']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The idea', 'La idea'),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['compare with the neighbors', 'comparar con los vecinos']], ['#5', ['And for that?', '¿Y para eso?'], ['the data in a texture', 'los datos en una textura']], ['#6', ['And for that?', '¿Y para eso?'], ['a first pass', 'un primer pase']], ['#6.3', ['Draw it twice?', '¿Dibujarla dos veces?'], ['no', 'no']]),
  ] },
  { id: 'mrt', from: '#7', items: [
    kick('One drawing, two images', 'Un dibujo, dos imágenes'),
    flow([['g', 16, 50, '#7.1', 'Fragment', { cls: 'accent' }], ['a', 72, 25, '#7.1', null, { w: 34, item: D('#7.1', COL, { w: 24, h: 22 }) }], ['b', 72, 78, '#7.1~0.5', null, { w: 34, item: D('#7.1~0.5', NOR, { w: 24, h: 22 }) }]], [['g', 'a', '#7.1', { label: ['output 0', 'salida 0'], ly: -14 }], ['g', 'b', '#7.1~0.5', { dot: 'pink', label: ['output 1', 'salida 1'], ly: 14 }]], { aspect: 1.35, h: 54 }),
    say('<b>MRT</b>: multiple render targets', '<b>MRT</b>: multiple render targets', '#8.1'),
  ] },
  { id: 'maths', from: '#9', items: [
    kick('Subtract neighbors', 'Restar vecinos'),
    plane('#10', 'vec2 n=vec2(15.,9.),k=floor(U*n),f=fract(U*n);float g=step(.05,f.x)*step(.05,f.y);float ob=step(length((k-vec2(7.,4.))*vec2(1.,1.2)),3.6);vec2 c0=vec2(mix(2.,4.,A),4.);vec2 d=abs(k-c0);float me=step(abs(d.x-1.)+abs(d.y-1.),.1);vec3 c=mix(vec3(.13,.14,.22),vec3(.36,.5,.75),ob);c=mix(c,mix(vec3(.38,.94,.82),vec3(1.,.48,.7),B),me*.8);return raw(c*mix(.4,1.,g));', { h: 36, params: { A: [0, ['#10.1+2', 1, 1]], B: [0, ['#10.1+2.6', 1, 0.5]] } }),
    table('1fr 1fr 1fr', [['#10.1', ['flat', 'liso'], '0.9 - 0.9', '0'], ['#10.1+2.6', ['edge', 'borde'], '0.9 - 0.1', '0.8']], { w: 70, cls: 'mono' }),
    lines(['#11', 'The normal sees the folds', 'La normal ve los pliegues'], ['#11.2', 'The distance sees what is in front', 'La distancia ve lo que está delante'], ['#12', 'Divided by the distance: few lines far away', 'Dividida entre la distancia: pocas líneas a lo lejos']),
  ] },
  { id: 'four', from: '#13', items: [
    kick('Four numbers, all used', 'Cuatro números, todos usados'),
    { k: 'row', at: '#15', items: [['X', 'normal'], ['Y', 'normal'], ['Z', 'normal'], ['W', ['distance', 'distancia']]].map(([t, s], i) => ({ k: 'box', text: t, sub: Array.isArray(s) ? L(...s) : s, cls: i === 3 ? 'accent' : '', at: `#15.1~${i * 0.2}` })) },
    say('A whole image is saved', 'Se ahorra una imagen entera', '#15.2'),
  ] },
  { id: 'see', from: '#17', items: [
    kick('See it', 'Míralo'),
    see('outputs', [['#18', 'choose'], ['#19', 'plus'], ['#19.1', 'Textures'], ['#20', 'slide'], ['#21', 'slide:Grosor']].map((k) => (k[1] === 'slide:Grosor' ? ['#21', 'slide@3'] : k))),
    lines(['#19.1', 'Output 1: the color', 'Salida 1: el color'], ['#19.4', 'Output 2: normal and distance', 'Salida 2: normal y distancia'], ['#20', 'Normals, lines, result', 'Normales, líneas, resultado']),
  ] },
  { id: 'allows', from: '#23', items: [
    kick('What this idea allows', 'Lo que esta idea permite'),
    slot(
      plane('#24', 'vec2 p=(U-.5)*vec2(1.6,1.);float h=fb(vec3(p*5.,1.),4);vec3 c=vec3(.02);for(int i=0;i<14;i++){float f=float(i);vec2 q=vec2(az(vec3(f,1.,1.))-.5,az(vec3(f,2.,1.))-.5)*vec2(1.7,1.)+.06*vec2(sin(T+f),cos(T*.8+f));c+=(.55+.45*cos(f*1.3+vec3(0.,2.1,4.2)))*exp(-length(p-q)*9.)*(h*1.6)*step(f,A*14.);}return raw(c);', { out: '#26', h: 38, params: { A: [0.1, ['#25', 1, 2.4]] }, cap: L('many lights', 'muchas luces') }),
      plane('#26', 'vec2 p=(U-.5)*vec2(1.6,1.);float x=abs(p.x),k=min(abs(p.x+.1),abs(p.y+.2));return grey(.75*smoothstep(-.02,.28,k)+.12);', { out: '#27', h: 38, cap: 'SSAO' }),
      plane('#27', 'float y=U.y-.42;vec2 q=vec2(U.x,y<0.?-y:y);q.x+=step(y,0.)*.012*sin(q.y*60.+T*2.);float a=step(abs(q.x-.35),.08)*step(q.y,.42)+step(length((q-vec2(.65,.2))*vec2(1.6,1.)),.13);vec3 c=mix(vec3(.08,.08,.14),vec3(1.,.55,.4),min(a,1.));return raw(c*(y<0.?.45:1.));', { out: '#28', h: 38, cap: 'SSR' }),
      plane('#28', 'vec3 c=vec3(.6,.65,.75);for(int i=5;i>=0;i--){float f=float(i);float h=.18+.1*f+.12*sn(vec3(U.x*(3.+f)+T*.05*(6.-f),f,1.));c=mix(c,mix(vec3(.08,.1,.14),vec3(.6,.65,.75),f/5.5),step(U.y,h));}return raw(c);', { h: 38, cap: L('fog', 'niebla') })),
    table('1fr', [['#25', ['Many lights: each pixel, once (deferred)', 'Muchas luces: cada pixel, una vez (deferred)']], ['#26', ['Dark corners in the whole scene', 'Rincones oscuros en toda la escena']], ['#27', ['Reflections on the floor', 'Reflejos en el suelo']], ['#28', ['Fog and focus', 'Niebla y enfoque']]], { lit: true, w: 80 }),
  ] },
  { id: 'cost', from: '#29', items: [
    kick('Each image is written and stored', 'Cada imagen se escribe y se guarda'),
    { k: 'row', at: '#30', items: [0, 1, 2, 3].map((i) => ({ k: 'plane', w: 18, aspect: 1, at: `#30~${i * 0.2}`, frag: `return raw((.5+.4*cos(${i}.*1.4+vec3(0.,2.1,4.2)))*(.6+.4*U.y));` })) },
    say('On a phone, four outputs may cost more than the shader', 'En un teléfono, cuatro salidas pueden costar más que el shader', '#30.1'),
  ] },
  { id: 'try', from: '#31', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#32', '1', ['Lines with the color of the object', 'Líneas del color del objeto']], ['#33', '2', ['Lines only between different objects', 'Líneas solo entre objetos distintos']], ['#34', '3', ['Thinner lines far away', 'Líneas más finas a lo lejos']]], { lit: true }),
    say('<b>Explain it:</b> why are two passes needed?', '<b>Explícalo:</b> ¿por qué hacen falta dos pases?', '#36'),
  ] },
];
