// Stage of "The camera": the two positions that give the velocity, the shutter, the fast thing nearby, the circle of a lens, the spiral of reads, the copies of the glow and the order of the passes.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
// The night of the courtyard, and a round light of radius r at c.
const NIGHT = 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.17,.14,.24),vec3(.08,.08,.16),U.y);vec3 gold=vec3(1.,.72,.36),blue=vec3(.62,.5,1.);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('The camera', 'La cámara') },
    { k: 'img', src: PIC + 'lente.jpg', w: 94, at: '#1' },
    table('1fr 1.5fr', [['#4', ['The time', 'El tiempo'], ['a trail', 'una estela']], ['#5', ['The hole', 'El hueco'], ['a blurry background', 'un fondo desenfocado']], ['#6', ['The glass', 'El cristal'], ['a glow', 'un resplandor']]], { lit: true }),
    lines(['#2.1', 'Everything is equally sharp', 'Todo se ve igual de nítido'], ['#8', 'Read many pixels and mix them', 'Leer muchos pixeles y mezclarlos'], ['#8.2', 'Where from? How much of each?', '¿De dónde? ¿Cuánto de cada uno?']),
  ] },
  { id: 'move', from: '#9', items: [
    kick('Something that moves', 'Algo que se mueva'),
    plane('#10', NIGHT + 'float a=-2.4+T*.9;vec2 o=vec2(.8,.5);vec2 e=vec2(.55,.26);for(int i=0;i<5;i++){float k=a+float(i)*1.2566;vec2 q=o+e*vec2(cos(k),sin(k));vec3 t=mod(float(i),2.)<.5?gold:blue;c=mix(c,t*.45,smoothstep(.04,.034,length(p-(o+e*vec2(cos(k-.22),sin(k-.22)))))*A);c=mix(c,t,smoothstep(.04,.034,length(p-q)));}c=mix(c,vec3(.33,.3,.55),smoothstep(.012,0.,length((p-o)/vec2(.09,.2))-1.));return raw(c);', { h: 32, params: { A: [0, ['#12.3', 1, 0.8]] } }),
    need(['#12', ['What do I need?', '¿Qué necesito?'], ['how much it has moved', 'cuánto se ha movido']], ['#12.2', ['And for that?', '¿Y para eso?'], ['the place now and before', 'el lugar de ahora y el de antes']], ['#12.4', ['And for that?', '¿Y para eso?'], ['the same formula, twice', 'la misma fórmula, dos veces']]),
    lines(['#10.1', '60 small lights', '60 luces pequeñas'], ['#13', 'The velocity: a fourth image', 'La velocidad: una cuarta imagen'], ['#14', 'With a matrix it is the same', 'Con una matriz es igual'], ['#15', '<b>Orbs.cs</b>', '<b>Orbes.cs</b>']),
  ] },
  { id: 'camera', from: '#16', items: [
    kick('The movement of the camera', 'El movimiento de la cámara'),
    table('2em 1.2fr 1fr', [['#19', '1', ['stored distance', 'distancia guardada'], ['the point', 'el punto']], ['#20', '2', 'ViewProjection', ['now', 'ahora']], ['#21', '3', 'Previous…', ['before', 'antes']], ['#22', '4', ['subtract', 'restar'], ['velocity', 'velocidad']]], { lit: true }),
    lines(['#18', 'The courtyard is still', 'El patio está quieto'], ['#18.1', 'But the camera turns', 'Pero la cámara gira'], ['#23.1', 'The Shader Viewer gives it', 'El Shader Viewer la da'], ['#23.2', '<b>1.4.2 or higher</b>', '<b>1.4.2 o superior</b>']),
  ] },
  { id: 'shutter', from: '#24', items: [
    kick('The open time', 'El tiempo abierto'),
    plane('#25', NIGHT + 'float w=.36*A;float s=0.;for(int i=0;i<24;i++){float k=(float(i)+.5)/24.-.5;s+=smoothstep(.06,.052,length(p-vec2(.8+k*w,.5)))/24.;}c=mix(c,gold,min(s*1.6,1.));return raw(c);', { h: 28, params: { A: [0, ['#25.1', 0.5, 0.9], ['#25.2', 1, 0.9], ['#26.1', 2, 1.2]] } }),
    table('1fr 1fr', [['#25.1', '0.5', '5 px'], ['#25.2', '1', '10 px'], ['#26.1', '2', '20 px']], { lit: true, head: [['Shutter', 'Obturador'], ['trail', 'estela']] }),
    { k: 'img', src: PIC + 'estela.jpg', w: 94, at: '#26.1' },
  ] },
  { id: 'near', from: '#28', items: [
    kick('The trail leaves the object', 'La estela sale del objeto'),
    plane('#29', NIGHT + 'vec2 g=vec2(1.6,1.)/vec2(8.,5.);vec2 q=floor(p/g);c=mix(c,c*1.7,step(.5,B)*step(abs(q.x-4.),1.5)*step(abs(q.y-2.),.5));vec2 f=fract(p/g);c=mix(c,vec3(.4,.38,.6),B*.6*step(min(f.x,f.y),.02));float s=0.;for(int i=0;i<20;i++){float k=(float(i)+.5)/20.-.5;s+=smoothstep(.06,.052,length(p-vec2(.86+k*.44*C,.5)))/20.;}c=mix(c,blue,min(s*1.5,1.));vec2 m=abs(p-vec2(1.02,.5));c=mix(c,vec3(1.,.85,.4),step(max(m.x,m.y),.024)*A);return raw(c);', { h: 32, params: { A: [0, ['#29.1', 1, 0.4]], B: [0, ['#31', 1, 0.6]], C: [0, ['#32', 1, 1.2]] } }),
    table('1fr 1.5fr', [['#31', ['1. Nearby', '1. Cercano'], ['the largest velocity', 'la velocidad más grande']], ['#32', ['2. Trail', '2. Estela'], ['16 reads along it', '16 lecturas a lo largo']]], { lit: true }),
    lines(['#29.1', 'A still pixel of the wall', 'Un pixel quieto del muro'], ['#29.2', 'Its velocity is 0', 'Su velocidad es 0'], ['#30.1', 'Is there something fast nearby?', '¿Hay algo rápido cerca?']),
  ] },
  { id: 'weight', from: '#33', items: [
    kick('How much each read weighs', 'Cuánto pesa cada lectura'),
    table('1fr 1.5fr', [['#34', ['In front', 'Delante'], ['it reaches me', 'llega hasta mí']], ['#34.1', ['Behind', 'Detrás'], ['I move away', 'yo me aparto']]], { lit: true }),
    plane('#35', NIGHT + 'float i=floor(U.x*16.);vec2 f=fract(vec2(U.x*16.,U.y));float on=step(abs(i-7.5),2.);vec3 k=mix(vec3(.3,.28,.42),gold,on);c=mix(c,k,step(i+.5,A)*smoothstep(.36,.32,abs(f.x-.5))*step(abs(U.y-.5),.22));return raw(c);', { h: 22, params: { A: [0, ['#35', 16, 1.6]] } }),
    lines(['#35', '4 of 16: a quarter of the time', '4 de 16: una cuarta parte del tiempo'], ['#35.1', '4 of light, 12 of the wall', '4 de luz, 12 del muro'], ['#35.2', 'Fast: more transparent', 'Rápida: más transparente'], ['#36', '<b>Trail.cs</b>', '<b>Estela.cs</b>']),
  ] },
  { id: 'focus', from: '#37', items: [
    kick('The focus', 'El enfoque'),
    // A lens at x=.75: the rays of a point at the left cross at one place, and the image is a wall at x=1.35.
    plane('#38', NIGHT + 'float zx=mix(1.35,1.14,A);vec2 s=vec2(mix(.22,.06,A),.5);vec2 l=vec2(.75,.5);for(int i=0;i<3;i++){float y=.5+(float(i)-1.)*.26;vec2 a=s,b=vec2(.75,y);vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);c=mix(c,gold,smoothstep(.006,.002,length(p-a-d*t)));vec2 e=vec2(zx,.5);vec2 g=e-b;vec2 q=b+g*((1.35-b.x)/g.x);vec2 h=q-b;t=clamp(dot(p-b,h)/dot(h,h),0.,1.);c=mix(c,gold,smoothstep(.006,.002,length(p-b-h*t)));}float r=.26*abs(1.35-zx)/(zx-.75);c=mix(c,vec3(.6,.75,1.),smoothstep(.006,0.,length((p-l)/vec2(.045,.3))-1.)*.55);c=mix(c,vec3(.75),step(abs(p.x-1.36),.008));c=mix(c,vec3(1.,.4,.45),step(abs(p.x-1.36),.014)*step(abs(p.y-.5),max(r,.012)));c=mix(c,vec3(1.),smoothstep(.026,.02,length(p-s)));return raw(c);', { h: 30, params: { A: [0, ['#38.1', 1, 2]] } }),
    table('1fr 1.2fr', [['#39', '3.7', '9 px'], ['#39.2', '4.6', ['sharp', 'nítido']], ['#39.2~0.8', '6', '9 px'], ['#39.2~1.6', '20', '17 px']], { lit: true, head: [['distance', 'distancia'], ['circle', 'círculo']] }),
    lines(['#38', 'One distance is sharp', 'Una distancia es nítida'], ['#38.1', 'Another one: a circle', 'Otra: un círculo']),
  ] },
  { id: 'limitcircle', from: '#40', items: [
    kick('The size of the circle', 'El tamaño del círculo'),
    { k: 'img', src: PIC + 'foco.jpg', w: 94, at: '#40' },
    table('1fr 1fr 1fr', [['#42', ['blue: in front', 'azul: delante'], ['black: sharp', 'negro: nítido'], ['orange: behind', 'naranja: detrás']]], { lit: true }),
    lines(['#40', 'A maximum', 'Un máximo'], ['#40.1', 'Without it, a huge circle', 'Sin él, un círculo enorme']),
  ] },
  { id: 'spiral', from: '#43', items: [
    kick('Spread the reads', 'Repartir las lecturas'),
    plane('#44', NIGHT + 'vec2 o=vec2(.8,.5);c=mix(c,vec3(.4,.38,.6),smoothstep(.006,.002,abs(length(p-o)-.43)));for(int i=0;i<48;i++){float r=sqrt((float(i)+.5)/48.)*.42,a=float(i)*2.39996;vec2 q=o+r*vec2(cos(a),sin(a));c=mix(c,mix(gold,blue,float(i)/48.),smoothstep(.02,.015,length(p-q))*step(float(i)+.5,A));for(int j=1;j<4;j++){float b=a+float(j)*2.7;float s=sqrt((float(i)+float(j)/4.+.5)/49.)*.42;vec2 w=o+s*vec2(cos(b),sin(b));c=mix(c,vec3(.45,1.,.75),smoothstep(.012,.008,length(p-w))*B);}}return raw(c);', { h: 38, params: { A: [0, ['#44.2', 48, 4]], B: [0, ['#50.3', 1, 1]] } }),
    lines(['#44', '48 points, without gaps', '48 puntos, sin huecos'], ['#44.3', '137.5 degrees each time', '137.5 grados cada vez'], ['#45', '<b>sqrt(i / 48)</b>', '<b>sqrt(i / 48)</b>'], ['#47', 'Does its circle reach me?', '¿Su círculo llega hasta mí?'], ['#48.1', 'The dragon covers the sky', 'El dragón tapa el cielo'], ['#48.3', 'Behind: the smaller circle', 'Detrás: el círculo más pequeño'], ['#50', '48 reads: dotted', '48 lecturas: punteado'], ['#50.3', '16 pixels × 48 = 768', '16 pixeles × 48 = 768'], ['#51', 'A second image, two numbers', 'Una segunda imagen, dos números'], ['#52', '<b>DepthOfField.cs</b>', '<b>Enfoque.cs</b>']),
  ] },
  { id: 'glow', from: '#53', items: [
    kick('The glow', 'El resplandor'),
    plane('#54', NIGHT + 'float n=pow(2.,5.-floor(A+.5));vec2 g=vec2(1.6,1.)*n*2.;vec2 q=A<.5?p:(floor(p*n*4.)+.5)/(n*4.);float d=length(q-vec2(.8,.5));float r=.05+A*.06;c+=gold*(A<.5?smoothstep(.05,.042,d)*1.2:1.3*exp(-d*d/(r*r))/(1.+A*.35));return raw(c);', { h: 30, params: { A: [0, ['#56.1', 1, 0.01], ['#57', 2, 0.01], ['#57.1', 3, 0.01], ['#57.2', 4, 0.01]] } }),
    table('1fr 1fr 1fr', [['#56.1', ['Half', 'Mitad'], '2 × 2', '25 %'], ['#57', ['Quarter', 'Cuarto'], '4 × 4', '6 %'], ['#57.1', ['Eighth', 'Octavo'], '8 × 8', '1.6 %'], ['#57.2', ['Sixteenth', 'Dieciseisavo'], '16 × 16', '0.4 %']], { lit: true }),
    lines(['#54.1', 'A small part is deflected', 'Una pequeña parte se desvía'], ['#55.2', '64 × 64 = 4096 reads', '64 × 64 = 4096 lecturas'], ['#56.1', 'Reduce the image', 'Reduce la imagen'], ['#57', 'All four: a third of the image', 'Las cuatro: un tercio de la imagen'], ['#58', '13 places: it does not flicker', '13 lugares: no parpadea']),
  ] },
  { id: 'add', from: '#59', items: [
    kick('Add the copies', 'Sumar las copias'),
    { k: 'img', src: PIC + 'ancho.jpg', w: 94, at: '#60' },
    table('1fr 1fr 1fr', [['#60.1', '0', '0.4', '1']], { lit: true, head: [['sharp', 'nítida'], '', ['blurry', 'borrosa']] }),
    lines(['#60', 'Four copies', 'Cuatro copias'], ['#62', '<b>mix(scene, light, 0.12)</b>', '<b>mix(escena, luz, 0.12)</b>'], ['#62.2', '88 % sharp, 12 % deflected', '88 % nítida, 12 % desviada']),
  ] },
  { id: 'limit', from: '#63', items: [
    kick('Without a brightness limit', 'Sin límite de brillo'),
    table('1.3fr 1fr 1fr', [['#65', ['Stone', 'Piedra'], '0.2', '0.02'], ['#65.1', ['Sky', 'Cielo'], '1', '0.12'], ['#66', ['Light', 'Luz'], '9', '1.08']], { lit: true, head: ['', ['brightness', 'brillo'], '× 12 %'] }),
    { k: 'img', src: PIC + 'resplandor.jpg', w: 94, at: '#66' },
    lines(['#64', 'With a limit, it starts suddenly', 'Con un límite, empieza de golpe'], ['#65', 'You do not need a limit', 'No hace falta un límite'], ['#66', 'Its real brightness is enough', 'Su brillo real basta'], ['#68', '<b>Glow.cs</b>', '<b>Resplandor.cs</b>']),
  ] },
  { id: 'order', from: '#69', items: [
    kick('The order', 'El orden'),
    table('2em 1fr 1.4fr', [['#71', '1', ['Trail', 'Estela'], ['it happens in the scene', 'ocurre en la escena']], ['#72', '2', ['Focus', 'Enfoque'], ['the trail also blurs', 'la estela también se desenfoca']], ['#73', '3', ['Glow', 'Resplandor'], ['the blurry light also glows', 'lo borroso también resplandece']], ['#74', '4', ['Final', 'Final'], ['colors of the screen', 'colores de la pantalla']]], { lit: true }),
    lines(['#70', 'After the reflections', 'Después de los reflejos'], ['#74.2', 'Before, 9 would become 1', 'Antes, el 9 sería un 1']),
  ] },
  { id: 'see', from: '#75', items: [
    kick('See it', 'Míralo'),
    watch('camera', [['#77', 'lights'], ['#78', 'links'], ['#79', 'trail'], ['#80', 'trail2'], ['#81', 'focus'], ['#82', 'glow'], ['#83', 'sum'], ['#84', 'shutter'], ['#84.1', 'spin'], ['#85', 'circle'], ['#86', 'foco'], ['#87', 'amount']]),
    lines(['#76', 'The scene of the previous chapter', 'La escena del capítulo anterior'], ['#77.1', '<b>6 vertices, 60 instances</b>', '<b>6 vértices, 60 copias</b>'], ['#78.1', 'The lights in the water', 'Las luces en el agua'], ['#79', 'Before the final image', 'Antes de la imagen final'], ['#79.3', '<b>output 4, Eighth</b>', '<b>output 4, Eighth</b>'], ['#80.1', 'Three images', 'Tres imágenes'], ['#81.1', '<b>output 2</b>', '<b>output 2</b>'], ['#82', 'Four times the same shader', 'Cuatro veces el mismo shader'], ['#83.1', 'From large to small', 'De grande a pequeña'], ['#84', 'The shutter', 'El obturador'], ['#84.1', 'Turn the camera fast', 'Gira la cámara rápido'], ['#85.1', 'Black: sharp', 'Negro: nítido'], ['#86', 'The focus travels', 'El foco cambia de lugar'], ['#87', 'Amount and width', 'Cantidad y ancho']),
  ] },
  { id: 'cost', from: '#89', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#90', ['Trail', 'Estela'], '0.55 ms'], ['#91', ['Glow', 'Resplandor'], '0.20 ms'], ['#91.1', ['Focus', 'Enfoque'], '0.44 ms']], { lit: true }),
    lines(['#91', 'The glow: almost always', 'El resplandor: casi siempre'], ['#91.1', 'The focus: in recorded scenes', 'El enfoque: en escenas grabadas'], ['#93', 'An option to turn them off', 'Una opción para apagarlos']),
  ] },
  { id: 'try', from: '#94', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#95', '1', ['The focus follows the dragon', 'El foco sigue al dragón']], ['#96', '2', ['A hexagon', 'Un hexágono']], ['#97', '3', ['The shutter of a hit', 'El obturador de un golpe']]], { lit: true }),
    say('<b>Explain it:</b> why does the glow not need a limit?', '<b>Explícalo:</b> ¿por qué el resplandor no necesita un límite?', '#99'),
  ] },
];
