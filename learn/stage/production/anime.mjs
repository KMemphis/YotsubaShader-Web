// Stage of "Anime style": the cut, the shadow with color, the line of light and the outline.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// a ball lit from a side that turns. A = the cut, B = the tint of the shadow, C = the line of light
const BALL = (at, params, x) => plane(at, 'vec2 p=(U-.5)*vec2(1.6,1.);float r=length(p)/.38;vec3 c=vec3(.07);float s=smoothstep(1.,.985,r);vec3 n=vec3(p/.38,sqrt(max(1.-r*r,0.)));vec3 l=normalize(vec3(cos(T*.5)*.9,.45,.5+.3*sin(T*.5)));float m=dot(n,l)*.5+.5;float k=mix(m,smoothstep(.47,.53,m),A);vec3 b=vec3(.93,.84,.88);vec3 sh=mix(vec3(.3),vec3(.62,.5,.88),B);vec3 q=mix(b*mix(vec3(0.),sh,step(.01,A+B)),b,k);float e=smoothstep(.62,.72,1.-n.z)*C;q+=e*(.2+.8*k);c=mix(c,min(q,1.),s);return raw(c);', { h: 36, params, ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Anime style', 'Estilo anime') },
    { k: 'img', src: '/assets/production/anime.jpg', w: 92, at: '#1' },
    lines(['#2.3', 'A shadow with a clear edge', 'Una sombra con borde claro'], ['#2.3~0.4', 'Color, also in the shadow', 'Color, también en la sombra'], ['#3.1', 'Another way of turning light into color', 'Otra forma de convertir la luz en color']),
  ] },
  { id: 'data', from: '#4', items: [
    kick('Four numbers in each vertex', 'Cuatro números en cada vértice'),
    table('1fr 1.8fr', [['#6.3', 'Color.X', ['which part it is', 'qué parte es']], ['#7', 'Color.Y', ['width of the outline', 'grosor del contorno']], ['#7.1', 'Color.Z', ['thin area', 'zona fina']], ['#7.2', 'Color.W', ['how much the wind moves it', 'cuánto lo mueve el viento']]], { lit: true }),
    lines(['#5.1', 'VRoid Project · CC0', 'VRoid Project · CC0'], ['#6.1', 'One shader for the whole character', 'Un solo shader para todo el personaje'], ['#7', 'Nobody sees that color', 'Nadie ve ese color'], ['#9.1', 'Does this pixel belong to that part?', '¿Este pixel pertenece a esa parte?'], ['#9.2', 'Yes: 1. No: 0', 'Sí: 1. No: 0']),
  ] },
  { id: 'cut', from: '#10', items: [
    kick('Two tones', 'Dos tonos'),
    BALL('#11', { A: [0, ['#14', 1, 1.4]], B: [0, ['#14', 0.01, 0.1]] }),
    mono('#13.1', 'dot(n, l) * 0.5 + 0.5'),
    lines(['#11.1', 'In the light or in the shadow', 'En la luz o en la sombra'], ['#12.1', 'A number, and a cut', 'Un número, y un corte'], ['#14', 'smoothstep, with two very close values', 'smoothstep, con dos valores muy cercanos'], ['#15.1', 'Only the angles near 90° change', 'Solo cambian los ángulos cerca de 90°'], ['#16.2', 'A very short step: a clean edge', 'Un paso muy corto: un borde limpio']),
  ] },
  { id: 'tint', from: '#17', items: [
    kick('A shadow with color', 'Una sombra con color'),
    BALL('#18', { A: 1, B: [0, ['#19.1', 1, 1.6]] }),
    table('1fr 1.3fr 1.3fr', [['#19.5', ['hair', 'pelo'], '0.8  0.7  0.75', '0.44  0.32  0.56'], ['#19.5~0.5', ['coat', 'abrigo'], '0.05  0.05  0.15', '0.03  0.02  0.11']], { cls: 'mono', head: ['', ['light', 'luz'], ['shadow', 'sombra']] }),
    lines(['#18', 'With gray, the color loses strength', 'Con gris, el color pierde fuerza'], ['#19.1', 'A colder color', 'Un color más frío'], ['#20', 'Darker, and with another color', 'Más oscura, y con otro color']),
  ] },
  { id: 'rim', from: '#21', items: [
    kick('The line of light', 'La línea de luz'),
    BALL('#22', { A: 1, B: 1, C: [0, ['#23.3', 1, 1.2]] }),
    need(['#22.1', ['What do I need?', '¿Qué necesito?'], ['separate it from the background', 'separarlo del fondo']], ['#22.3', ['And for that?', '¿Y para eso?'], ['light on the silhouette', 'luz en la silueta']]),
    mono('#23.2', '1 - dot(n, v)'),
    lines(['#24', 'Stronger on the side of the light', 'Más fuerte en el lado de la luz'], ['#24.2', 'Not on the face, not in the eyes', 'Ni en la cara ni en los ojos']),
  ] },
  { id: 'outline', from: '#25', items: [
    kick('The outline', 'El contorno'),
    plane('#26', 'vec2 p=(U-.5)*vec2(1.6,1.);float a=max(abs(p.x),abs(p.y))-.24;float w=.07*A;vec3 c=vec3(.55,.6,.72);vec2 q=abs(p);float side=step(q.x,.24)*step(q.y,.24+w)+step(q.y,.24)*step(q.x,.24+w);float all=step(max(q.x,q.y),.24+w);float o=mix(min(side,1.),all,B);c=mix(c,vec3(.2,.1,.22),o);c=mix(c,vec3(.8,.7,.85),step(a,0.)*mix(1.,.12,D));return raw(c);', { h: 34, params: { A: [0, ['#26.4', 1, 1.2]], B: [0, ['#30', 1, 1.2]], D: [0, ['#27', 1, 0.8], ['#27.2', 0, 0.8]] }, cap: L('the model and its bigger copy', 'el modelo y su copia más grande') }),
    lines(['#26.3', 'Draw the model twice', 'Dibujar el modelo dos veces'], ['#27', 'The big one covers the normal one', 'El grande tapa al normal'], ['#27.2', 'Only the faces that look away', 'Solo las caras que miran hacia atrás'], ['#29.2', 'Several normals at one point: it opens', 'Varias normales en un punto: se abre'], ['#30', 'One smooth normal: it closes', 'Una normal suave: se cierra']),
  ] },
  { id: 'pixels', from: '#31', items: [
    kick('The same width near and far', 'El mismo grosor cerca y lejos'),
    table('1fr 1fr 1fr', [['#34.2', '1', '0.0044', '0.0044'], ['#34.2~0.4', '5', '0.022', '0.0044'], ['#34.2~0.8', '20', '0.088', '0.0044']], { cls: 'mono', lit: true, head: ['W', ['you add', 'sumas'], ['after dividing', 'al dividir']] }),
    mono('#33.1', '2 / 1000 = 0.002'),
    lines(['#32.1', 'Measure in pixels', 'Medir en pixeles'], ['#33.2', '2.2 pixels = 0.0044', '2.2 pixeles = 0.0044'], ['#34.1', 'The card divides by W', 'La tarjeta divide entre W'], ['#35', 'It measures the same near and far', 'Mide lo mismo cerca y lejos'], ['#36.1', 'Not black: the texture, much darker', 'No es negro: es la textura, más oscura']),
  ] },
  { id: 'see', from: '#38', items: [
    kick('See it', 'Míralo'),
    watch('anime', [['#39', 'choose'], ['#40', 'plus'], ['#40.1', 'select:elf.glb'], ['#40.3', 'select:The same scene, with its depth'], ['#41', 'plus@1'], ['#42', 'slide@1'], ['#42.2', 'slide@2'], ['#43', 'slide@4'], ['#44', 'slide@8'], ['#44.1', 'wheel@1']]),
    lines(['#39.1', 'Each part, its own texture', 'Cada parte, su textura'], ['#40.2', 'Each pass has its own model', 'Cada pase tiene su modelo'], ['#40.3', '<b>Hide the front</b>', '<b>Hide the front</b>'], ['#42.1', 'The shadow moves forward and back', 'La sombra avanza y retrocede'], ['#43.1', 'Before the cut, after, silhouette', 'Antes del corte, después, silueta'], ['#44', 'Width, in pixels', 'Grosor, en pixeles']),
  ] },
  { id: 'try', from: '#47', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#50', '1', ['A third tone', 'Un tercer tono']], ['#51', '2', ['A thinner outline far away', 'Un contorno más fino de lejos']], ['#52', '3', ['Another tint for the hair', 'Otro tinte para el pelo']]], { lit: true }),
    say('<b>Explain it:</b> why multiply by W?', '<b>Explícalo:</b> ¿por qué multiplicar por W?', '#54'),
  ] },
];
