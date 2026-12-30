// Stage of "SSR": the wet floor with its third image, the ray that moves in steps until it hits, the refined hit, the thickness, and the change of one reflection for the other.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
// The floor, a box and an eye, seen from the side. The view bounces at (.55, .2).
const SIDE = 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.3,.24,.36),vec3(.13,.13,.24),U.y);float box=max(abs(p.x-1.18)-.13,p.y-.78);c=mix(c,vec3(.45,.33,.62)*(.75+.3*U.y),step(box,0.));c=mix(c,vec3(.17,.2,.27),step(p.y,.2));vec2 e=vec2(.1,.55),o=vec2(.55,.2),d=normalize(vec2(.45,.35));vec2 w=o-e;float t0=clamp(dot(p-e,w)/dot(w,w),0.,1.);c=mix(c,vec3(1.,.8,.4),smoothstep(.007,.003,length(p-e-w*t0)));c=mix(c,vec3(1.,.8,.4),smoothstep(.03,.024,length(p-e)));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('SSR', 'SSR') },
    { k: 'img', src: PIC + 'reflejo.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'The puddles only reflect the sky', 'Los charcos solo reflejan el cielo'], ['#5.2', 'The dragon is already in the image', 'El dragón ya está en la imagen'], ['#7', 'Where does the view bounce?', '¿Hacia dónde rebota la mirada?'], ['#8', 'What does it hit?', '¿Con qué choca?'], ['#9', 'And if it hits nothing?', '¿Y si no choca con nada?'], ['#10', 'How do you put it?', '¿Cómo se pone?']),
  ] },
  { id: 'wet', from: '#11', items: [
    kick('The wet courtyard', 'El patio mojado'),
    table('1fr 1.4fr 1.1fr', [['#13', ['Light', 'Luz'], ['the full light', 'la luz completa'], ['distance', 'distancia']], ['#13~0.4', ['Ambient', 'Ambiente'], ['only the ambient', 'solo la ambiente'], ['roughness', 'rugosidad']], ['#13~0.8', ['Normal', 'Normal'], ['where it faces', 'hacia dónde mira'], ['faces up', 'mira arriba']]], { lit: true }),
    lines(['#12.2', 'It inherits the stone', 'Hereda la piedra'], ['#12.4', 'Darker, smoother and flat', 'Más oscuro, más liso y plano'], ['#13', 'A third image', 'Una tercera imagen']),
  ] },
  { id: 'why', from: '#14', items: [
    kick('Why store the normal?', '¿Por qué guardar la normal?'),
    table('1fr 1fr 1.2fr', [['#16.2', '0.1°', '0.2°', '2 cm'], ['#16.2~0.3', '1°', '2°', '17 cm'], ['#16.2~0.6', '5°', '10°', '88 cm']], { lit: true, head: [['normal', 'normal'], ['ray', 'rayo'], ['at 5 meters', 'a 5 metros']] }),
    lines(['#15.2', 'For a mirror it is not enough', 'Para un espejo no basta'], ['#17', 'The ray turns twice as much', 'El rayo gira el doble'], ['#18.1', 'The statue leaves a 0', 'La estatua deja un 0'], ['#18.2', 'First the statue, then the floor', 'Primero la estatua, después el suelo'], ['#19', '<b>WetCourtyard.cs</b>', '<b>PatioMojado.cs</b>']),
  ] },
  { id: 'ray', from: '#20', items: [
    kick('Follow the ray', 'Seguir el rayo'),
    plane('#21', SIDE + 'for(int i=0;i<8;i++){float k=(float(i)+1.)/8.;vec2 q=o+d*k*k*1.1;float hit=step(max(abs(q.x-1.18)-.13,q.y-.78),0.);vec3 col=mix(vec3(.4,1.,.75),vec3(1.,.35,.42),hit);c=mix(c,col,smoothstep(.022,.016,length(p-q))*step(float(i)+.5,A)*step(float(i),6.5));}return raw(c);', { h: 32, params: { A: [0, ['#21.3', 8, 4]] } }),
    table('.7fr 1fr 1fr 1fr', [['#22', '8', '4.6', '6.1', '-1.5'], ['#22~0.35', '9', '4.8', '6.0', '-1.2'], ['#22~0.7', '10', '5.0', '4.9', '0.1']], { lit: true, head: [['step', 'paso'], ['point', 'punto'], ['stored', 'guardada'], '-'] }),
    lines(['#21.1', 'Where does it hit?', '¿Dónde choca?'], ['#21.4', 'Am I behind something?', '¿Ya estoy detrás de algo?'], ['#24', 'Near: short steps', 'Cerca: pasos cortos'], ['#24.2', 'Far: long steps', 'Lejos: pasos largos']),
  ] },
  { id: 'refine', from: '#25', items: [
    kick('Refine the hit', 'Afinar el choque'),
    plane('#26', SIDE + 'float lo=.619,hi=.842,h=.634;for(int i=0;i<6;i++){if(float(i)+.5>A){break;}float m=(lo+hi)*.5;if(m>h){hi=m;}else{lo=m;}}vec2 a=o+d*lo,b=o+d*hi;c=mix(c,vec3(1.),smoothstep(.006,.003,abs(dot(p-o,vec2(-d.y,d.x))))*step(lo,dot(p-o,d))*step(dot(p-o,d),hi));c=mix(c,vec3(.4,1.,.75),smoothstep(.02,.015,length(p-a)));c=mix(c,vec3(1.,.35,.42),smoothstep(.02,.015,length(p-b)));return raw(c);', { h: 32, params: { A: [0, ['#26.2', 6, 6]] } }),
    lines(['#26', 'Between step 9 and step 10', 'Entre el paso 9 y el paso 10'], ['#26.2', 'Look at the middle', 'Mira el punto del medio'], ['#26.3', 'Behind: the hit is before', 'Detrás: el choque está antes'], ['#26.4', 'In the air: it is after', 'En el aire: está después'], ['#27.1', '6 times: from 40 cm to 6 mm', '6 veces: de 40 cm a 6 mm']),
    { k: 'img', src: PIC + 'pasos.jpg', w: 94, at: '#27' },
  ] },
  { id: 'thick', from: '#29', items: [
    kick('The thickness', 'El grosor'),
    { k: 'img', src: PIC + 'grosor.jpg', w: 94, at: '#30' },
    table('1fr 1fr 1fr', [['#30.3', ['gaps', 'huecos'], ['good', 'bien'], ['streaks', 'rayas']]], { lit: true, head: [['small', 'pequeño'], ['medium', 'medio'], ['large', 'grande']] }),
    lines(['#30', 'The image only stores the front', 'La imagen solo guarda lo de delante'], ['#30.1', 'A wall or a leaf?', '¿Un muro o una hoja?'], ['#32', 'Like your thinnest objects', 'Como tus objetos más finos']),
  ] },
  { id: 'none', from: '#33', items: [
    kick('When there is no answer', 'Cuando no hay respuesta'),
    table('1.6fr 1fr', [['#34', ['it leaves the image', 'sale de la imagen'], ['sky', 'cielo']], ['#34~0.35', ['it hits nothing', 'no choca con nada'], ['sky', 'cielo']], ['#34~0.7', ['it reaches the sky', 'llega al cielo'], ['sky', 'cielo']]], { lit: true }),
    lines(['#34.1', 'The fourth number is 0', 'El cuarto número es 0'], ['#35.1', 'It goes down little by little', 'Baja poco a poco']),
  ] },
  { id: 'put', from: '#36', items: [
    kick('Put the reflection', 'Poner el reflejo'),
    need(['#37.2', ['What do I need?', '¿Qué necesito?'], ['to change one for the other', 'cambiar uno por otro']], ['#38', ['1. Read', '1. Lee'], ['the sky again', 'otra vez el cielo']], ['#39', ['2. Change', '2. Cambia'], ['- sky + scene', '- cielo + escena']], ['#40', ['3. Multiply', '3. Multiplica'], ['by the part it reflects', 'por la parte que refleja']]),
    { k: 'img', src: PIC + 'difuso.jpg', w: 94, at: '#43' },
    lines(['#41.1', 'From the side, almost 1', 'De lado, casi 1'], ['#43', 'Smooth: sharp', 'Liso: nítido'], ['#43.2', 'Rough: blurry', 'Áspero: borroso'], ['#45', '<b>Reflection.cs</b>', '<b>Reflejo.cs</b>']),
  ] },
  { id: 'see', from: '#46', items: [
    kick('See it', 'Míralo'),
    watch('ssr', [['#48', 'plus'], ['#48.1', 'type:36'], ['#49', 'image'], ['#50', 'plus@1'], ['#51', 'plus@4'], ['#52', 'plus@5'], ['#53', 'slide'], ['#54', 'slide@2'], ['#55', 'slide@3'], ['#56', 'slide@5'], ['#57', 'slide@7']]),
    lines(['#47', 'The sky and the statue', 'El cielo y la estatua'], ['#48.1', '<b>36 vertices, 90 instances</b>', '<b>36 vértices, 90 copias</b>'], ['#49', 'The rock', 'La roca'], ['#50', 'The occlusion', 'La oclusión'], ['#51.1', '<b>output 2, output 3</b>', '<b>output 2, output 3</b>'], ['#52', 'The change of reflections', 'El cambio de reflejos'], ['#53.1', 'The dragon appears', 'El dragón aparece'], ['#54', 'The reflection alone', 'El reflejo solo'], ['#55', 'Steps and thickness', 'Pasos y grosor'], ['#56', 'Blur', 'Difuso'], ['#57.1', 'The puddles grow', 'Los charcos crecen']),
  ] },
  { id: 'cost', from: '#59', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#60', ['40 steps', '40 pasos'], '0.13 ms'], ['#60~0.5', ['96 steps', '96 pasos'], '0.24 ms']], { lit: true }),
    lines(['#61', 'Only the floor works', 'Solo trabaja el suelo'], ['#63', 'It only reflects what you see', 'Solo refleja lo que se ve']),
  ] },
  { id: 'try', from: '#64', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#65', '1', ['Water that moves', 'Agua que se mueve']], ['#66', '2', ['Water with color', 'Agua con color']], ['#67', '3', ['Rings of the drops', 'Círculos de las gotas']]], { lit: true }),
    say('<b>Explain it:</b> why does it show what the camera sees?', '<b>Explícalo:</b> ¿por qué muestra lo que ve la cámara?', '#69'),
  ] },
];
