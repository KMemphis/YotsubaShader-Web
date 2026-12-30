// Stage of "The charge": the spiral of the lights, the three parts of the energy, the Add mode, the light on the screen, the air and the circle on the floor.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const NIGHT = 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.07,.06,.13);vec3 gold=vec3(1.,.72,.36),violet=vec3(.56,.4,1.);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('The charge', 'La carga') },
    { k: 'img', src: PIC + 'ataque.jpg', w: 94, at: '#1' },
    lines(['#2.1', 'Three seconds without a hit', 'Tres segundos sin ningún golpe'], ['#2.2', 'The energy has to grow', 'La energía tiene que crecer'], ['#3', 'Lights, veins, darkness', 'Luces, venas, oscuridad'], ['#3.2', '<b>Plan.Charge</b>', '<b>Plan.Carga</b>']),
  ] },
  { id: 'spiral', from: '#4', items: [
    kick('The lights come in', 'Las luces entran'),
    // A: how far they have arrived. B: 1 all at once, 0 one after another.
    plane('#5', NIGHT + 'vec2 o=vec2(.8,.5);c+=violet*.5*exp(-dot(p-o,p-o)*mix(90.,16.,clamp(A*.7,0.,1.)))*clamp(A,0.,1.);for(int i=0;i<18;i++){float k=float(i);float w=fract(k*.618);float a=clamp(A*1.4-w*.4*B,0.,1.);a=a*a*a;float g=k*2.4+T*.35+a*5.;float r=(.3+.13*fract(k*.37))*(1.-a);vec2 q=o+vec2(cos(g)*1.35,sin(g)*.8)*r;c=mix(c,mix(gold,violet,a),smoothstep(.022,.015,length(p-q)));}return raw(c);', { h: 32, params: { A: [0, ['#6.2', 1, 3], ['#8', 0, 0.3], ['#8.2', 1, 3.4]], B: [0, ['#8', 1, 0.1]] } }),
    table('1fr 1fr 1fr', [['#6.3', '0', '1.5', '0°'], ['#7', '0.5', '0.75', '143°'], ['#7~0.5', '0.9', '0.15', '258°'], ['#7.1', '1', '0', '286°']], { lit: true, head: [['number', 'número'], ['radius', 'radio'], ['turn', 'giro']] }),
    lines(['#5.4', '0 in its place, 1 in the chest', '0 en su sitio, 1 en el pecho'], ['#6.1', 'Mixing the two places: a straight line', 'Mezclar los dos lugares: una línea recta'], ['#6.3', 'The radius shrinks, the angle grows', 'El radio baja, el ángulo crece'], ['#8.2', 'Each one waits a different time', 'Cada una espera un tiempo distinto'], ['#9', '<b>ChargeLights.cs</b>', '<b>LucesDeCarga.cs</b>']),
  ] },
  { id: 'body', from: '#10', items: [
    kick('The dragon fills up', 'El dragón se llena'),
    { k: 'img', src: PIC + 'venas.jpg', w: 94, at: '#12' },
    need(['#12', ['Add light to a model?', '¿Añadir luz a un modelo?'], ['draw it again and add', 'dibujarlo otra vez y sumar']]),
    lines(['#12.2', 'The second drawing: only the energy', 'El segundo dibujo: solo la energía'], ['#12.3', 'The material does not change', 'El material no cambia'], ['#13', 'Three parts', 'Tres partes']),
  ] },
  { id: 'level', from: '#14', items: [
    kick('From the bottom up', 'De abajo arriba'),
    plane('#15', NIGHT + 'float body=smoothstep(.19,.18,abs(p.x-.8)+.05*sin(U.y*14.))*step(.08,U.y)*step(U.y,.92);float y=(U.y-.08)/.84;float f=1.-smoothstep(A-.12,A,y);float b=exp(-abs(y-A)*30.)*step(.01,A);c=mix(c,vec3(.17,.14,.28)+violet*f*.7+vec3(.9,.8,1.)*b,body);return raw(c);', { h: 32, params: { A: [0, ['#15.1', 1.15, 3.6]] } }),
    lines(['#15', '0 at the feet, 1 at the horns', '0 en los pies, 1 en los cuernos'], ['#15.1', 'The level goes up', 'El nivel sube'], ['#15.2', 'Below it, the body is full', 'Por debajo, el cuerpo está lleno'], ['#15.4', 'The band: it is filling now', 'La banda: se está llenando ahora']),
  ] },
  { id: 'veins', from: '#16', items: [
    kick('The veins', 'Las venas'),
    plane('#17', NIGHT + 'float n=fb(vec3(p*4.-vec2(0.,T*.25),1.),3);float v=clamp(1.-abs(n*2.-1.)*mix(2.,9.,B),0.,1.);c=mix(vec3(n),c+mix(violet,vec3(1.),v*v*.5)*v*v,A);return raw(c);', { h: 32, params: { A: [0, ['#17.2', 1, 1]], B: [0, ['#18', 1, 1.2]] } }),
    table('1fr 1fr 1fr', [['#17.2', '0.5', '1', ['lit', 'encendida']], ['#17.3', '0.52', '0.64', ['halfway', 'a medias']], ['#17.3~0.5', '0.56', '-0.08', ['off', 'apagada']]], { lit: true, head: [['noise', 'ruido'], '1 - d × 9', ['vein', 'vena']] }),
    lines(['#17', 'A line from a noise', 'Una línea sacada de un ruido'], ['#17.2', 'Where is it 0.5?', '¿Dónde vale 0.5?'], ['#18', '9: a thin line', '9: una línea fina'], ['#18.1', 'The noise goes down slowly', 'El ruido baja despacio']),
  ] },
  { id: 'chest', from: '#19', items: [
    kick('The chest', 'El pecho'),
    lines(['#20', 'A little more light at the center', 'Un poco más de luz en el centro'], ['#20.1', 'The hit will come from here', 'De aquí saldrá el golpe'], ['#22', 'The alpha stores the distance', 'El alfa guarda la distancia'], ['#23.1', '<b>Add:</b> light × alpha, and + alpha', '<b>Add:</b> luz × alfa, y + alfa']),
    table('1.2fr 1fr 1fr', [['#23.2', '× 1, 1', ['yes', 'sí'], '+ 1 m'], ['#23.3', '× 1, 0', 'no', '0'], ['#23.4', '× 1000, 0.001', ['yes', 'sí'], '+ 0.001']], { lit: true, head: [['light, alpha', 'luz, alfa'], ['it arrives', 'llega'], ['distance', 'distancia']] }),
    say('<b>DragonEnergy.cs</b>', '<b>EnergiaDelDragon.cs</b>', '#24'),
  ] },
  { id: 'light', from: '#25', items: [
    kick('A light that changes the courtyard', 'Una luz que cambia el patio'),
    { k: 'img', src: PIC + 'luz-ataque.jpg', w: 94, at: '#26' },
    table('2em 1fr', [['#30', '1', ['Darken the scene', 'Oscurecer la escena']], ['#31', '2', ['Light each point', 'Iluminar cada punto']], ['#32', '3', ['Light the air', 'Iluminar el aire']], ['#33', '4', ['The circle on the floor', 'El círculo del suelo']]], { lit: true }),
    lines(['#26.1', 'Without light nearby, it looks stuck on', 'Sin luz cerca, parece pegado'], ['#27.2', 'Color and distance: that is enough', 'El color y la distancia: es suficiente'], ['#27.3', 'One pass for the whole scene', 'Un pase para toda la escena']),
  ] },
  { id: 'normal', from: '#34', items: [
    kick('Where does it look?', '¿Hacia dónde mira?'),
    // A sloping surface with a grid, a point, its two neighbours and the normal.
    plane('#35', NIGHT + 'vec2 o=vec2(.7,.36),x=vec2(.42,.1),y=vec2(-.2,.17);vec2 q=p-o;float d=x.x*y.y-x.y*y.x;vec2 s=vec2(q.x*y.y-q.y*y.x,x.x*q.y-x.y*q.x)/d;vec2 f=abs(fract(s*2.+.5)-.5);float on=step(max(abs(s.x),abs(s.y)),1.25);c=mix(c,vec3(.2,.17,.34),on);c=mix(c,vec3(.36,.31,.56),on*step(min(f.x,f.y),.03));for(int i=0;i<3;i++){vec2 e=i==0?x:i==1?y:vec2(-.05,.44);float w=clamp(A-float(i),0.,1.);vec3 k=i==0?gold:i==1?vec3(.5,.85,1.):vec3(1.);e*=w;float t=clamp(dot(q,e)/max(dot(e,e),1e-4),0.,1.);c=mix(c,k,smoothstep(.013,.008,length(q-e*t))*step(.01,w));c=mix(c,k,smoothstep(.03,.024,length(q-e))*step(.01,w));}c=mix(c,vec3(1.),smoothstep(.03,.024,length(q)));return raw(c);', { h: 32, params: { A: [0, ['#35.1', 1, 0.7], ['#35.1~0.8', 2, 0.7], ['#35.2', 3, 0.9]] } }),
    lines(['#35.1', 'One on the right, one above', 'Uno a la derecha, otro encima'], ['#35.2', '<b>cross(right, up)</b>', '<b>cross(derecha, arriba)</b>'], ['#36', 'At an edge: another object', 'En un borde: otro objeto'], ['#36.1', 'Look at both sides, keep the short one', 'Mira a los dos lados, quédate el corto']),
  ] },
  { id: 'air', from: '#37', items: [
    kick('The light of the air', 'La luz del aire'),
    plane('#38', NIGHT + 'vec2 e=vec2(.1,.5),o=vec2(1.05,.5);float d=length(p-o);c+=violet*min(.012/(d*d+.004),1.4)*.7;float s=mix(.42,.02,A);vec2 v=normalize(vec2(o.x,o.y+s)-e);vec2 q=p-e;float t=dot(q,v);float l=length(q-v*t);c=mix(c,gold,smoothstep(.009,.004,l)*step(0.,t));float m=dot(o-e,v);vec2 n=e+v*m;vec2 h=n-o;float w=clamp(dot(p-o,h)/max(dot(h,h),1e-4),0.,1.);c=mix(c,vec3(1.),smoothstep(.008,.004,length(p-o-h*w)));c=mix(c,vec3(1.),smoothstep(.03,.024,length(p-e)));return raw(c);', { h: 30, params: { A: [0, ['#38.6', 1, 3.4]] } }),
    table('1fr 1fr', [['#38.6', '2 m', '1.1'], ['#38.6~0.6', '0.5 m', '5.8'], ['#38.6~1.2', '0.1 m', '30.9']], { lit: true, head: [['the view passes at', 'la mirada pasa a'], ['light', 'luz']] }),
    lines(['#38', 'Dust and water in the air', 'Polvo y agua en el aire'], ['#38.5', 'One point: an exact calculation', 'Un solo punto: una cuenta exacta'], ['#39', 'One operation per pixel', 'Una operación por pixel']),
  ] },
  { id: 'circle', from: '#40', items: [
    kick('The circle on the floor', 'El círculo del suelo'),
    plane('#42', NIGHT + 'vec2 q=p-vec2(.8,.5);float r=length(q)/.42;float a=atan(q.y,q.x)/6.2832+T*.02;float w=.012;float v=smoothstep(w,0.,abs(r-1.)-.008)+smoothstep(w,0.,abs(r-.62)-.006);float m=step(fract(a*36.),.55)*step(abs(r-.7),.035);float k=step(fract(a*12.),.12)*step(abs(r-.9),.09);c+=violet*1.2*(v*step(.5,A)+m*step(1.5,A)+k*step(2.5,A));return raw(c);', { h: 32, params: { A: [0, ['#42.2', 1, 0.05], ['#42.4', 2, 0.05], ['#42.4~0.8', 3, 0.05]] } }),
    { k: 'img', src: PIC + 'circulo.jpg', w: 94, at: '#43' },
    lines(['#42.1', 'The distance and the angle', 'La distancia y el ángulo'], ['#42.4', '<b>fract(turn * 36)</b>', '<b>fract(vuelta * 36)</b>'], ['#43.1', 'It follows the steps', 'Sigue los escalones'], ['#44', '<b>AttackLight.cs</b>', '<b>LuzDelAtaque.cs</b>']),
  ] },
  { id: 'see', from: '#45', items: [
    kick('See it', 'Míralo'),
    watch('charge', [['#46', 'start'], ['#47', 'lights'], ['#48', 'remove'], ['#49', 'energy'], ['#50', 'light'], ['#51', 'focus'], ['#52', 'whole'], ['#52.1', 'veins'], ['#53', 'off'], ['#55', 'end']]),
    lines(['#46', 'The scene of chapter 18', 'La escena del capítulo 18'], ['#47.1', '<b>6 vertices, 60 instances</b>', '<b>6 vértices, 60 copias</b>'], ['#48', '<b>Run earlier</b>', '<b>Run earlier</b>'], ['#49.2', '<b>Add</b>', '<b>Add</b>'], ['#50', 'After the reflection', 'Después del reflejo'], ['#51', '0.018: the floor is seen too', '0.018: se ve también el suelo'], ['#52', 'The whole charge', 'La carga completa'], ['#53', 'Without circle, without light', 'Sin círculo, sin luz'], ['#55', 'The impact does not exist yet', 'El impacto todavía no existe']),
  ] },
  { id: 'cost', from: '#56', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#57', ['Energy', 'Energía'], '0.1 ms'], ['#57~0.5', ['Attack light', 'Luz del ataque'], '0.09 ms']], { lit: true }),
    lines(['#59.1', 'No shadows: a short effect', 'Sin sombras: un efecto corto'], ['#60', 'The model again, its triangles again', 'Otra vez el modelo, otra vez sus triángulos'], ['#61', 'Leave room for the impact', 'Deja sitio para el impacto']),
  ] },
  { id: 'try', from: '#62', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#63', '1', ['Veins that start in the chest', 'Venas que empiezan en el pecho']], ['#64', '2', ['Another circle', 'Otro círculo']], ['#65', '3', ['Orange light from the lights', 'Luz naranja de las luces']]], { lit: true }),
    say('<b>Explain it:</b> why × 1000 with alpha 0.001?', '<b>Explícalo:</b> ¿por qué × 1000 con alfa 0.001?', '#67'),
  ] },
];
