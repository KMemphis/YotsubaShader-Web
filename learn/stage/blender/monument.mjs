// Stage of "Monumental architecture": things of a known size give the scale, a line that turns, and the points that the vertex method moves.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// The same tower twice. A: 0 without references, 1 with steps, columns and a person.
const scale = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.2);vec3 c=mix(vec3(.07,.07,.12),vec3(.1,.11,.19),U.y);c=mix(c,vec3(.13,.13,.15),step(p.y,0.));float x=abs(p.x);vec3 st=vec3(.55,.5,.43);float t=step(x,1.1)*step(.6,p.y)*step(p.y,3.);float b=step(x,2.1)*step(0.,p.y)*step(p.y,.6);float d=step(length(vec2(p.x,(p.y-3.)*.9)),1.1)*step(3.,p.y);vec3 k=c;k=mix(k,st,t+b);k=mix(k,vec3(.2,.48,.42),d);float s=0.;s=max(s,step(x,.45)*step(0.,p.y)*step(p.y,.6)*step(.5,fract(p.y/.1)));s=max(s,t*step(.62,fract(p.x/.31+.31))*step(p.y,2.5));s=max(s,t*step(2.5,p.y)*step(2.56,p.y)*step(abs(fract(p.x/.16)-.5),.22)*step(p.y,2.68));s=max(s,step(x,2.1)*step(.6,p.y)*step(p.y,.78)*step(.5,fract(p.x/.07))*(1.-step(x,1.1)));vec3 kd=mix(k,k*.55,s);float pe=step(abs(p.x-1.5),.045)*step(0.,p.y)*step(p.y,.2);pe=max(pe,step(length(p-vec2(1.5,.22)),.05));kd=mix(kd,vec3(1.,.35,.25),pe);return raw(mix(k,kd,A));';
// Half a profile that turns. A: how much of the turn is done (0..1).
const turnp = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.2);vec3 c=vec3(.05,.045,.09);float y=p.y;float r=1.55;r=mix(r,1.3,step(.5,y));r=mix(r,1.75,step(3.1,y));r=mix(r,2.,step(3.7,y));float ins=step(0.,y)*step(y,4.1);float a=A*6.2832;float x=p.x/r;float vis=0.;float sh=0.;if(abs(x)<1.){float w=acos(clamp(x,-1.,1.));float front=step(6.2832-w,a);float back=step(w,a);vis=max(front,back);sh=front>.5?(.55+.45*sin(w)):.28;}vec3 st=vec3(.62,.56,.47)*sh;c=mix(c,st,vis*ins);float lx=cos(a)*r;float ln=smoothstep(.07,.04,abs(p.x-lx))*ins;c=mix(c,vec3(1.,.7,.35),ln);c=mix(c,vec3(.35,.45,.8),smoothstep(.03,.01,abs(p.x))*step(.5,fract(p.y*3.))*.8);return raw(c);';
// A dome of points. A: the turn. B: the normals turn too. C: how open the doors are.
const dome = 'vec2 p=(U-.5)*vec2(8.,5.);float d=length(p);vec3 c=vec3(.05,.045,.09);float R=1.75;float w=atan(p.y,p.x);float an=A;float g=w-an;g=mod(g+3.14159,6.28318)-3.14159;float ring=step(abs(d-R),.13);float gap=step(abs(g+1.1),.3);float nl=w-mix(0.,0.,B);float n=B>.5?w:w-an;float li=max(0.,dot(vec2(cos(n),sin(n)),normalize(vec2(-.7,.75))));c=mix(c,vec3(.2,.5,.43)*(.35+1.1*li),ring*(1.-gap));float op=C*.3;float do1=step(abs(g+1.1+.15+op),.15),do2=step(abs(g+1.1-.15-op),.15);c=mix(c,vec3(.55,.78,.7)*(.4+.9*li),step(abs(d-R-.17),.06)*max(do1,do2));vec2 q=vec2(cos(an)*p.x+sin(an)*p.y,-sin(an)*p.x+cos(an)*p.y);vec2 t=vec2(cos(-1.1),sin(-1.1));float al=dot(q,t),ac=abs(q.x*t.y-q.y*t.x);c=mix(c,vec3(.5,.36,.22),step(ac,.2)*step(-.6,al)*step(al,1.5));c=mix(c,vec3(.45,.75,1.),step(ac,.2)*step(1.4,al)*step(al,1.5));vec2 s=normalize(vec2(-.7,.75));float sl=dot(p,s),sc=abs(p.x*s.y-p.y*s.x);c=mix(c,vec3(1.,.8,.45),smoothstep(.04,.02,sc)*step(2.15,sl)*step(sl,2.9));float nn=abs(fract(w/.5236)-.5);return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Monumental architecture', 'Arquitectura monumental') },
    pic('monument-night', '#1'),
    lines(['#2.2', 'Bigger is not enough', 'Más grande no basta'], ['#3', 'Stairs, tower, columns, dome', 'Escalera, torre, columnas, cúpula'], ['#3.1', 'And the dome opens', 'Y la cúpula se abre']),
  ] },
  { id: 'scale', from: '#5', items: [
    kick('The eye compares', 'El ojo compara'),
    plane('#5', scale, { h: 42, params: { A: [0, ['#6.2', 1, 1.5]] } }),
    lines(['#6.1', 'It compares', 'Compara'], ['#6.2', 'It looks for a size it knows', 'Busca un tamaño que conoce']),
  ] },
  { id: 'same', from: '#8', items: [
    kick('The same model', 'El mismo modelo'),
    pic('monument-scale', '#8'),
    lines(['#8.1', 'From above: a scale model', 'Desde arriba: una maqueta'], ['#8.2', 'From below: it is imposing', 'Desde abajo: impone'], ['#10.1', 'A step: always 15 cm', 'Un escalón: siempre 15 cm'], ['#11', 'Big, medium and small', 'Grande, mediano y pequeño'], ['#12.1', 'Equal pieces let you count', 'Las piezas iguales dejan contar'], ['#13.3', 'They see it from the side', 'La ve de lado']),
  ] },
  { id: 'steps', from: '#14', items: [
    kick('The staircase', 'La escalera'),
    act('c22-steps', [['#17', 'step'], ['#18', 'array'], ['#18.1', 'fields'], ['#19', 'side']]),
    table('1.3fr 1.5fr', [['#15.2', '3 / 0.15', ['20 steps', '20 escalones']], ['#15.3', '6 / 20', ['0.3 deep', '0.3 de fondo']], ['#17', 'Stairs', '4, 0.31, 0.15'], ['#18.1', 'Offset', '0, 0.3, 0.15']], { lit: true }),
    lines(['#22.1', 'One centimeter under the next', 'Un centímetro bajo el siguiente'], ['#23.1', 'Apply the scale first', 'Aplica antes la escala']),
  ] },
  { id: 'turn', from: '#24', items: [
    kick('A line that turns', 'Una línea que da la vuelta'),
    plane('#24', turnp, { h: 42, params: { A: [.002, ['#25', 1, 4]] } }),
    lines(['#25', 'Draw half a profile', 'Dibuja medio perfil'], ['#25.2', 'The Screw modifier', 'El modificador Screw']),
  ] },
  { id: 'drum', from: '#26', items: [
    kick('The tower', 'La torre'),
    act('c22-drum', [['#26', 'dot'], ['#27', 'place'], ['#28', 'profile'], ['#29', 'screw'], ['#29.1', 'panel'], ['#30', 'smooth']]),
    table('1.3fr 1.5fr', [['#27', 'G, X', '3.95'], ['#27.1', 'G, Z', '3'], ['#28', 'E', ['axis + number', 'eje + número']], ['#29.1', 'Steps', '48']], { lit: true }),
    lines(['#32.1', 'Around the origin', 'Alrededor del origen'], ['#33.2', 'Each face: half a meter', 'Cada cara: medio metro'], ['#34.2', 'Change the line, change the tower', 'Cambia la línea, cambia la torre']),
  ] },
  { id: 'column', from: '#35', items: [
    kick('The columns', 'Las columnas'),
    act('c22-column', [['#37', 'body'], ['#38', 'alone'], ['#39.1', 'cut'], ['#40', 'thin'], ['#41', 'circle']]),
    table('1.3fr 1.5fr', [['#38', '/', ['alone in the view', 'sola en la vista']], ['#40', 'S', '0.84'], ['#41', 'Circle', '12'], ['#42', 'R, Z', '15']], { lit: true }),
    lines(['#44.3', 'Never in front of the door', 'Nunca delante de la puerta']),
  ] },
  { id: 'dome', from: '#45', items: [
    kick('The dome', 'La cúpula'),
    act('c22-dome', [['#46', 'ball'], ['#47', 'half'], ['#48', 'thick'], ['#50', 'cutter'], ['#51', 'bool'], ['#52', 'scope']]),
    table('1.3fr 1.5fr', [['#46', 'Dome', '7.4, 7.4, 8.2'], ['#49', 'Solidify', '0.1'], ['#50', 'Slit', '1.5, 4, 4.5'], ['#51', 'Boolean', 'Slit']], { lit: true }),
    lines(['#54.1', 'A bit higher than half a ball', 'Algo más alta que media esfera'], ['#55.1', 'The cut shows the thickness', 'El corte enseña el grosor'], ['#56', 'The doors: two parts', 'Las puertas: dos trozos']),
  ] },
  { id: 'trim', from: '#57', items: [
    kick('The sheet again', 'Otra vez la lámina'),
    pic('ornament-sheet', '#57', { w: 84 }),
    lines(['#59.1', 'The end matches the beginning', 'El final coincide con el principio'], ['#59.4', 'From 27.02 to 27', 'De 27.02 a 27'], ['#60.3', 'High up: double size', 'En lo alto: al doble'], ['#61.1', 'The small detail costs', 'El detalle pequeño cuesta']),
  ] },
  { id: 'vertex', from: '#62', items: [
    kick('Move the model', 'Mover el modelo'),
    plane('#62', dome, { h: 42, params: { A: [0, ['#64.2', 1.6, 3], ['#66', 0, .6], ['#66.2', 1.6, 2.5]], B: [1, ['#66', 0, .1], ['#66.3~0.5', 1, .5]], C: [0, ['#65', 1, 2]] } }),
    lines(['#63.1', 'Vertex: once per vertex', 'Vertex: una vez por vértice'], ['#64.1', 'Ask for the position', 'Pregunta por la posición'], ['#65.4', 'U 0 and U 1: each door', 'U 0 y U 1: cada puerta'], ['#66.3', 'Without the normal, it looks painted', 'Sin la normal, parece pintada'], ['#67.1', 'The air covers a little', 'El aire tapa un poco']),
  ] },
  { id: 'paint', from: '#68', items: [
    kick('Prepare the model', 'Prepara el modelo'),
    pic('monument-night', '#68', { w: 78 }),
    table('1.3fr 1.5fr', [['#69.1', ['copper', 'cobre'], 'FF00FF'], ['#69.1', ['ground', 'suelo'], '00FFFF'], ['#69.1', ['doors', 'puertas'], 'FFFFFF'], ['#70', ['U of the doors', 'U de las puertas'], '0, 1']], { lit: true }),
  ] },
  { id: 'slide', from: '#72', items: [
    kick('To slide is to turn', 'Deslizar es girar'),
    plane('#72', dome, { h: 42, params: { A: [.6], B: [1], C: [0, ['#74.1', 1, 2.5], ['#75', .8, 1]] } }),
    lines(['#74.2', 'It never leaves the curve', 'Nunca se separa de la curva'], ['#75.2', 'From inside: negative', 'Desde dentro: negativo']),
  ] },
  { id: 'see', from: '#76', items: [
    kick('Look at it', 'Míralo'),
    hub('monument', [['#77', 'drop'], ['#78', 'open'], ['#79', 'spin'], ['#80', 'fog'], ['#81', 'windows'], ['#82', 'day']]),
    lines(['#79.1', 'The light slides over it', 'La luz resbala'], ['#80.1', 'How big does it seem?', '¿Qué tamaño parece tener?'], ['#81.1', 'One by one', 'Una a una']),
  ] },
  { id: 'try', from: '#85', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('monument-scale', '#85'),
    lines(['#86', 'Steps twice as high', 'Escalones el doble de altos'], ['#87', 'A square tower', 'Una torre cuadrada'], ['#88', 'It turns by itself', 'Gira sola'], ['#89', 'It opens only at night', 'Se abre solo de noche'], ['#94.1', 'Why does it still look small?', '¿Por qué sigue pareciendo pequeño?']),
  ] },
];
