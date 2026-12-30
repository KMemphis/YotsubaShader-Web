// Stage of "Materials that do not lose light": the invisible sphere, the lost bounces, the flicker and the varnish.
import { L, kick, say, slot, plane, model, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// a sphere of brightness A in a room of 0.6
const BALL = (at, params, x) => plane(at, 'vec2 p=(U-.5)*vec2(1.6,1.);float r=length(p);float s=smoothstep(.372,.366,r);float v=mix(.6,.6*A,s);return raw(vec3(pow(v,.4545)));', { h: 34, params, ...x });
// small faces: the light goes in, hits one face and, with A, bounces on the next one and leaves
const VALLEY = 'vec2 p=(U-.5)*vec2(1.6,1.);float g=.22*abs(fract(p.x*1.25+.5)*2.-1.)*2.-.35;vec3 c=mix(vec3(.05),vec3(.62,.5,.3),step(p.y,g));float sg;';
const SEG = 'vec2 a0=vec2(-.45,.5),a1=vec2(-.22,-.108),a2=vec2(.24,-.13),a3=vec2(.55,.5);vec2 q,d;float h;q=p-a0;d=a1-a0;h=sat(dot(q,d)/dot(d,d));float l0=length(q-d*h)+step(sat(A),h)*step(A,.999)*9.;q=p-a1;d=a2-a1;h=sat(dot(q,d)/dot(d,d));float l1=length(q-d*h)+(h>A-1.?9.:0.);q=p-a2;d=a3-a2;h=sat(dot(q,d)/dot(d,d));float l2=length(q-d*h)+(h>A-2.?9.:0.);c=mix(c,vec3(1.,.95,.7),smoothstep(.013,.006,min(l0,min(l1,l2))));return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Materials that<br>do not lose light', 'Materiales que<br>no pierden luz') },
    { k: 'img', src: '/assets/production/acabados.jpg', w: 80, at: '#1' },
    lines(['#2.2', 'Rough metal, too dark', 'Metal rugoso, demasiado oscuro'], ['#2.3', 'Reliefs that flicker', 'Relieves que parpadean'], ['#2.4', 'Materials with two layers', 'Materiales con dos capas'], ['#3.1', 'First, prove that it is wrong', 'Antes, demostrar que está mal']),
  ] },
  { id: 'test', from: '#4', items: [
    kick('A test that does not lie', 'Una prueba que no engaña'),
    BALL('#5', { A: [0.45, ['#7.2', 1, 2.5], ['#8.1', 0.45, 1.2]] }),
    lines(['#5.1', 'Is it wrong, or just dark?', '¿Está mal, o solo es oscuro?'], ['#6.1', 'A scene with a known answer', 'Una escena con respuesta conocida'], ['#7.1', 'White metal, the same light everywhere', 'Metal blanco, la misma luz en todas partes'], ['#7.2', '0.6 arrives, 0.6 leaves', 'Llega 0.6, sale 0.6'], ['#7.4', 'The correct sphere is <b>invisible</b>', 'La esfera correcta es <b>invisible</b>'], ['#8.1', 'Darker than the background: light is missing', 'Más oscura que el fondo: falta luz'], ['#8.2', '<i>White furnace test</i>', '<i>White furnace test</i>']),
  ] },
  { id: 'loss', from: '#10', items: [
    kick('How much is lost', 'Cuánta se pierde'),
    { k: 'img', src: '/assets/production/horno.jpg', w: 92, at: '#10' },
    table('1fr 1fr', [['#10.2', ['roughness 0.1', 'rugosidad 0.1'], '100 %'], ['#10.2+0.7', '0.5', '92 %'], ['#10.2+1.4', '0.8', '56 %'], ['#11', '1', '31 %']], { w: 60, lit: true }),
  ] },
  { id: 'bounce', from: '#12', items: [
    kick('Where the missing light is', 'Dónde está la luz que falta'),
    plane('#13', VALLEY + SEG, { h: 36, params: { A: [0, ['#13.1', 1, 1], ['#13.1~0.6', 2, 1], ['#14.1~0.6', 1.98, 0.1], ['#14.2', 3, 1.4]] } }),
    lines(['#13', 'A rough surface: small faces', 'Una superficie rugosa: caras pequeñas'], ['#13.1', 'The light hits another face', 'La luz choca con otra cara'], ['#14.1', 'The formula gives it up as lost', 'La fórmula la da por perdida'], ['#14.2', 'In reality it bounces again and leaves', 'En la realidad vuelve a rebotar y sale']),
  ] },
  { id: 'give', from: '#15', items: [
    kick('Give it back', 'Devolverla'),
    need(['#15', ['What do I need?', '¿Qué necesito?'], ['the light that is missing', 'la luz que falta']], ['#15.2', ['And for that?', '¿Y para eso?'], ['E: how much leaves with one bounce', 'E: cuánta sale con un rebote']]),
    table('1fr 1fr 1fr 1fr', [['#15.4', '0.5', '0.92', '× 1.09', '1'], ['#15.4+0.6', '0.8', '0.56', '× 1.79', '1'], ['#15.4+1.2', '1', '0.31', '× 3.23', '1']], { cls: 'mono', head: [['roughness', 'rugosidad'], 'E', '1 / E', ['total', 'total']] }),
    mono('#16.2', '1 + f0 * (1 / E - 1)'),
    say('Rough gold is also more yellow', 'El oro rugoso también es más amarillo', '#16.1'),
  ] },
  { id: 'fit', from: '#17', items: [
    kick('How to get E', 'Cómo se consigue E'),
    flow([['a', 17, 30, '#18', ['many directions', 'muchas direcciones'], { sub: ['expensive', 'caro'] }], ['b', 78, 30, '#19~0.4', ['once, outside the game', 'una vez, fuera del juego']], ['c', 50, 80, '#19.1', ['OneBounce', 'UnRebote'], { cls: 'accent' }]], [['a', 'b', '#19~0.4'], ['b', 'c', '#19.1', { dot: 'pink' }]], { aspect: 1.9, h: 40 }),
    lines(['#19.2', '88 exact values · average error 0.02', '88 valores exactos · error medio 0.02'], ['#19.3', 'Other engines: a small texture', 'Otros motores: una textura pequeña']),
  ] },
  { id: 'code', from: '#20', items: [
    kick('The code of the surface', 'El código de la superficie'),
    table('1fr 1.5fr', [['#21', ['Surface', 'Superficie'], ['what you know about a point', 'lo que sabes de un punto']], ['#24', ['Visibility', 'Visibilidad'], ['light and camera, together', 'luz y cámara, a la vez']], ['#25', ['OneBounce, Recover', 'UnRebote, Recuperar'], ['the light that was missing', 'la luz que faltaba']], ['#25.1', ['Edge', 'Borde'], ['next chapter', 'próximo capítulo']], ['#26', ['Furnace', 'Horno'], ['the test', 'la prueba']]], { lit: true }),
  ] },
  { id: 'flicker', from: '#27', items: [
    kick('The flicker of the reliefs', 'El parpadeo de los relieves'),
    plane('#28', 'float n=mix(3.,26.,A);float x=U.x+T*.03;float w=sin(x*n*6.283);float y=.3+.1*w;vec3 c=mix(vec3(.05),vec3(.45,.36,.25),step(U.y,y));float px=floor(U.x*8.);float s=sin(((px+.5)/8.+T*.03)*n*6.283+1.57);float hit=pow(max(s,0.),12.);float m=mix(hit,.28,B);c=mix(c,vec3(1.,.95,.8)*(.1+.9*m),step(.68,U.y)*step(U.y,.9)*step(.06,fract(U.x*8.))*step(fract(U.x*8.),.94));return raw(c);', { h: 34, params: { A: [0, ['#28.1', 1, 1.5]], B: [0, ['#30.1', 1, 1]] }, cap: L('above: what 8 pixels see', 'arriba: lo que ven 8 pixeles') }),
    lines(['#28.1', 'Far away: many reliefs, one read', 'De lejos: muchos relieves, una lectura'], ['#28.2', 'The shine appears and disappears', 'El brillo aparece y desaparece'], ['#29.1', 'The pixel has to represent them all', 'El pixel tiene que representarlos a todos'], ['#30', 'Many normals in a small space: a rough surface', 'Muchas normales en poco espacio: una superficie rugosa'], ['#30.1', 'Raise the roughness there', 'Subir ahí la rugosidad'], ['#31', '⟦dFdx⟧ and ⟦dFdy⟧ say how much it changes', '⟦dFdx⟧ y ⟦dFdy⟧ dicen cuánto cambia'], ['#32', '<b>SteadyRoughness</b>, up to 0.18', '<b>Calmar</b>, hasta 0.18'], ['#33.1', 'Roughness and metal: data', 'Rugosidad y metal: datos']),
  ] },
  { id: 'layers', from: '#34', items: [
    kick('Two layers', 'Dos capas'),
    plane('#35', 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.05);c=mix(c,vec3(.35,.6,.75)*.6,step(p.y,-.05));c=mix(c,vec3(.6,.33,.2),step(p.y,-.22));vec2 a=vec2(-.5,.5),b=vec2(-.1,-.05),q=p-a,d=b-a;float h=sat(dot(q,d)/dot(d,d));float l=length(q-d*h)+step(sat(A),h)*step(A,.999)*9.;c=mix(c,vec3(1.,.95,.7),smoothstep(.014,.006,l));d=vec2(.4,.55);q=p-b;h=sat(dot(q,d)/dot(d,d));l=length(q-d*h)+(h>A-1.?9.:0.);c=mix(c,vec3(.55,.9,1.),smoothstep(.009,.003,l));d=vec2(.1,-.17);h=sat(dot(q,d)/dot(d,d));l=length(q-d*h)+(h>A-2.?9.:0.);c=mix(c,vec3(1.,.85,.6),smoothstep(.012,.005,l));q=p-b-d;d=vec2(.45,.7);h=sat(dot(q,d)/dot(d,d));l=length(q-d*h)+(h>A-3.?9.:0.);c=mix(c,vec3(1.,.6,.35),smoothstep(.012,.005,l));return raw(c);', { h: 34, params: { A: [0, ['#36', 1, 1], ['#36.1', 2, 1], ['#37', 3, 0.8], ['#37~0.6', 4, 1]] }, cap: L('above, the varnish; below, the material', 'arriba, el barniz; abajo, el material') }),
    mono('#38~0.6', ['below * (1 - part) + varnish', 'abajo * (1 - parte) + barniz']),
    lines(['#36.1', 'One part is reflected: 4 % from the front', 'Una parte se refleja: 4 % de frente'], ['#37', 'The rest goes through', 'El resto pasa'], ['#38', 'What is reflected is <b>subtracted</b>', 'Lo que se refleja <b>se resta</b>'], ['#39', 'With the flat normal: it fills the holes', 'Con la normal lisa: tapa los huecos']),
  ] },
  { id: 'see', from: '#40', items: [
    kick('See it', 'Míralo'),
    watch('materials', [['#41', 'choose'], ['#41.1', 'choose+2'], ['#41.2', 'choose+2'], ['#42', 'choose@1'], ['#42.1', 'slide'], ['#43', 'select'], ['#43.1', 'slide@2'], ['#43.2', 'slide@4'], ['#44', 'slide@5'], ['#45', 'slide@6']]),
    lines(['#41.1', 'Above, corrected', 'Arriba, corregida'], ['#42.2', 'Clay becomes glazed ceramic', 'El barro se vuelve cerámica esmaltada'], ['#43.2', 'It loses light, it recovers it', 'Pierde luz, la recupera'], ['#45', 'Light areas: more roughness', 'Lo claro: más rugosidad']),
  ] },
  { id: 'when', from: '#49', items: [
    kick('When to use it', 'Cuándo usarlo'),
    table('1fr 1.6fr', [['#49', ['Recover', 'Recuperar'], ['rough metals', 'metales rugosos']], ['#49+0.4', ['Steady', 'Calmar'], ['whenever there is a normal map', 'siempre que haya mapa de normales']], ['#49+0.8', ['Varnish', 'Barniz'], ['ceramic, wood, cars', 'cerámica, madera, coches']]]),
    table('2em 1fr', [['#51', '1', ['A varnish with color', 'Un barniz con color']], ['#52', '2', ['A third row in the test', 'Una tercera fila en la prueba']], ['#53', '3', ['A worn varnish', 'Un barniz gastado']]], { lit: true }),
    say('<b>Explain it:</b> why is the correct sphere invisible?', '<b>Explícalo:</b> ¿por qué la esfera correcta es invisible?', '#55'),
  ] },
];
