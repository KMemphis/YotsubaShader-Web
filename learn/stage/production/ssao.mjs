// Stage of "SSAO": the two images of the scene, the normal made with neighbors, the places around a point that are covered, the 4 x 4 square, and the ambient light alone.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
// A floor and a wall seen from the side: s is below zero inside the stone.
const ROOM = 'vec2 p=vec2(U.x*1.6,U.y);float s=min(p.y-.2,1.12-p.x);s=min(s,max(max(abs(p.x-.93)-.19,p.y-.36),-9.));s=min(p.y-.2,min(1.12-p.x,max(abs(p.x-.98)-.14,p.y-.38)));vec3 c=mix(vec3(.24,.3,.43),vec3(.15,.19,.3),U.y);c=s<0.?mix(vec3(.2,.18,.17),vec3(.42,.38,.35),smoothstep(-.12,0.,s)):c;';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('SSAO', 'SSAO') },
    { k: 'img', src: PIC + 'ssao.jpg', w: 94, at: '#1' },
    lines(['#2.1', 'The statue seems to float', 'La estatua parece flotar'], ['#3.1', 'The stone covers part of the sky', 'La piedra tapa una parte del cielo'], ['#5', 'Ambient occlusion', 'Oclusión ambiental'], ['#7', 'What is near each point?', '¿Qué hay cerca de cada punto?'], ['#8', 'How much sky does it have left?', '¿Cuánto cielo le queda?'], ['#9', 'How do you remove the grain?', '¿Cómo se quita el grano?'], ['#10', 'From which light?', '¿A qué luz se le resta?']),
  ] },
  { id: 'two', from: '#11', items: [
    kick('Two images at once', 'Dos imágenes a la vez'),
    need(['#12.1', ['What do I need?', '¿Qué necesito?'], ['to remove only ambient', 'quitar solo ambiente']], ['#12.3', ['And for that?', '¿Y para eso?'], ['the two lights apart', 'las dos luces separadas']]),
    table('1fr 1.3fr 1.1fr', [['#13', ['Light', 'Luz'], ['the full light', 'la luz completa'], ['distance', 'distancia']], ['#13~0.5', ['Ambient', 'Ambiente'], ['only the ambient', 'solo la ambiente'], ['roughness', 'rugosidad']]], { lit: true }),
    lines(['#12.4', 'In the sum they cannot be told apart', 'En la suma ya no se distinguen'], ['#14.1', 'The roughness is for the next chapter', 'La rugosidad es para el capítulo siguiente']),
  ] },
  { id: 'yard', from: '#15', items: [
    kick('A courtyard without models', 'Un patio sin modelos'),
    table('.8fr 1.6fr', [['#16.2', '0', ['the floor', 'el suelo']], ['#16.2~0.2', '1, 2', ['the steps', 'los escalones']], ['#16.2~0.4', '3 - 34', ['eight columns', 'ocho columnas']], ['#16.2~0.6', '35 - 64', ['the wall', 'el muro']], ['#16.2~0.8', '65 - 89', ['loose stones', 'piedras sueltas']]], { lit: true }),
    lines(['#16', 'A box: 36 vertices', 'Una caja: 36 vértices'], ['#16.2', 'The pass draws 90 copies', 'El pase dibuja 90 copias'], ['#17', 'It inherits how to read the rock', 'Hereda cómo leer la roca'], ['#17.3', 'The statue, for any model', 'La estatua, para cualquier modelo'], ['#18', '<b>Courtyard.cs</b>', '<b>Patio.cs</b>']),
  ] },
  { id: 'point', from: '#19', items: [
    kick('From a pixel to a point', 'De un pixel a un punto'),
    table('1fr 1.4fr', [['#21', ['PointAt', 'PuntoEn'], ['from the image to the scene', 'de la imagen a la escena']], ['#21.1', ['InTheImage', 'EnLaImagen'], ['from the scene to the image', 'de la escena a la imagen']]], { lit: true }),
    lines(['#20', 'It only receives an image', 'Solo recibe una imagen'], ['#20.4', 'Distance and direction', 'Distancia y dirección'], ['#21.3', 'You can go and come back', 'Puedes ir y volver']),
  ] },
  { id: 'normal', from: '#22', items: [
    kick('The normal, without storing it', 'La normal, sin guardarla'),
    plane('#23', 'vec2 q=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.17,.2,.28),vec3(.1,.12,.18),U.y);vec2 ex=vec2(.42,-.1),ey=vec2(.2,.2),o=vec2(.5,.3);float dt=ex.x*ey.y-ex.y*ey.x;vec2 w=q-o;vec2 k=vec2(w.x*ey.y-w.y*ey.x,ex.x*w.y-ex.y*w.x)/dt;vec2 g=abs(fract(k*2.+.5)-.5);float in1=step(-.25,k.x)*step(k.x,1.75)*step(-.25,k.y)*step(k.y,1.75);c=mix(c,vec3(.36,.34,.33),in1);c=mix(c,vec3(.52,.5,.48),in1*smoothstep(.03,.012,min(g.x,g.y)));vec2 a=o+ex*.5+ey*.5;for(int i=0;i<3;i++){vec2 v=i==0?ex*.5:i==1?ey*.62:vec2(.03,.36);float on=i==2?B:A;vec2 h=q-a;float t=clamp(dot(h,v)/dot(v,v),0.,max(on,.001));float d=length(h-v*t);vec3 col=i==0?vec3(1.,.45,.6):i==1?vec3(.5,.7,1.):vec3(.4,1.,.75);c=mix(c,col,smoothstep(.011,.006,d)*step(.02,on));c=mix(c,col,smoothstep(.024,.018,length(h-v*on))*step(.02,on));}c=mix(c,vec3(1.),smoothstep(.024,.018,length(q-a)));return raw(c);', { h: 32, params: { A: [0, ['#24.1', 1, 1.2]], B: [0, ['#24.2', 1, 1.2]] } }),
    lines(['#23.1', 'It is not in any image', 'No está en ninguna imagen'], ['#24', 'Three neighbor points', 'Tres puntos vecinos'], ['#24.1', 'Two directions of the surface', 'Dos direcciones de la superficie'], ['#24.2', 'The cross product: the normal', 'El producto cruzado: la normal'], ['#26.1', 'At an edge, another object', 'En un borde, otro objeto'], ['#26.2', 'You choose the nearest neighbor', 'Se elige el vecino más cercano']),
  ] },
  { id: 'cover', from: '#27', items: [
    kick('How many are covered?', '¿Cuántas están tapadas?'),
    plane('#28', ROOM + 'vec2 a=vec2(.72,.2);float R=.3;float ring=smoothstep(.006,.003,abs(length(p-a)-R))*step(.2,p.y);c=mix(c,vec3(.7,.78,.95),ring*.6);for(int i=0;i<12;i++){float f=float(i);float an=.13+(f+.5)/12.*2.88;float le=R*(.35+.62*fract(f*.618+.2));vec2 q=a+vec2(cos(an),sin(an))*le;float sq=min(q.y-.2,min(1.12-q.x,max(abs(q.x-.98)-.14,q.y-.38)));vec3 col=sq<0.?vec3(1.,.35,.42):vec3(.4,1.,.75);col=mix(vec3(.9,.93,1.),col,B);c=mix(c,col,smoothstep(.021,.015,length(p-q))*step(f+.5,A));}c=mix(c,vec3(1.,.8,.4),smoothstep(.026,.02,length(p-a)));return raw(c);', { h: 32, params: { A: [0, ['#28.1', 12, 2]], B: [0, ['#28.3', 1, 0.8]] } }),
    table('1fr 1fr .8fr 1.1fr', [['#32', '5.2', '5.6', '-0.4', ['free', 'libre']], ['#32~0.5', '5.2', '5.0', '0.2', ['covered', 'tapado']], ['#33', '5.2', '2.0', '3.2', ['hardly counts', 'casi no cuenta']]], { lit: true, head: [['place', 'lugar'], ['stored', 'guardada'], '-', ''] }),
    lines(['#28.1', '12 nearby places', '12 lugares cercanos'], ['#28.3', 'Is it inside something?', '¿Está dentro de algo?'], ['#30', 'The distance of the place', 'La distancia del lugar'], ['#31', 'The stored distance', 'La distancia guardada'], ['#33.1', 'A near column does not cover the wall', 'Una columna cercana no tapa el muro'], ['#34', '3 covered out of 12: 0.75 open', '3 tapados de 12: 0.75 abierto']),
  ] },
  { id: 'radius', from: '#35', items: [
    kick('The radius', 'El radio'),
    { k: 'img', src: PIC + 'radio.jpg', w: 94, at: '#36' },
    lines(['#36.1', 'Small: only the cracks', 'Pequeño: solo las grietas'], ['#36.2', 'Large: also the columns', 'Grande: también las columnas'], ['#38', 'According to the size of your objects', 'Según el tamaño de tus objetos']),
  ] },
  { id: 'grain', from: '#39', items: [
    kick('The grain', 'El grano'),
    plane('#40', 'vec2 q=vec2(U.x*1.6,U.y)*8.;vec2 i=floor(q),f=fract(q);float base=smoothstep(.0,1.,length((i+.5)-vec2(6.4,1.))/8.);float id=mod(i.x,4.)+4.*mod(i.y,4.);float n=fract(id*.618034)-.5;float v=mix(base+n*.42*A,base,B);vec3 c=vec3(sqrt(sat(v)));c=mix(c,c*.72,step(.95,max(f.x,f.y)));vec2 sq=abs(fract(q/4.)-.5);c=mix(c,vec3(1.,.42,.6),smoothstep(.482,.49,max(sq.x,sq.y))*C);return raw(c);', { h: 32, params: { A: [0, ['#40.2', 1, 0.8]], C: [0, ['#41.2', 1, 0.8]], B: [0, ['#41.4', 1, 1.6]] } }),
    table('1.5fr 1fr', [['#42', ['one pixel', 'un pixel'], '12'], ['#42~0.5', ['a square of 16', 'un cuadro de 16'], '192']], { lit: true }),
    lines(['#40.1', 'The same directions: bands', 'Las mismas direcciones: franjas'], ['#40.2', 'Different directions: grain', 'Otras direcciones: grano'], ['#41.2', 'Squares of 4 × 4', 'Cuadros de 4 × 4'], ['#41.4', 'Another pass mixes them', 'Otro pase los mezcla'], ['#44.1', 'It does not mix another object', 'No mezcla otro objeto']),
  ] },
  { id: 'ambient', from: '#45', items: [
    kick('Only the ambient light', 'Solo la luz ambiente'),
    table('1.3fr 1.5fr .7fr', [['#47.1', ['everything', 'todo'], '0.8 × 0.47', '0.38'], ['#47.1~0.6', ['only ambient', 'solo ambiente'], '0.8 - 0.3 × 0.53', '0.64']], { lit: true }),
    table('1fr 1fr', [['#48.1', '1', '1'], ['#48.2', '0.75', '0.47'], ['#48.2~0.5', '0.5', '0.16']], { head: [['open', 'abierto'], 'pow(x, 2.6)'] }),
    lines(['#46.1', 'It says nothing about the sun', 'No dice nada del sol'], ['#47', 'Ambient 0.3 and sun 0.5', 'Ambiente 0.3 y sol 0.5'], ['#48.2', 'The corners go down', 'Los rincones bajan'], ['#49', '<b>Occlusion.cs</b>', '<b>Oclusion.cs</b>']),
  ] },
  { id: 'see', from: '#51', items: [
    kick('See it', 'Míralo'),
    watch('ssao', [['#52', 'sky'], ['#53', 'plus'], ['#54', 'image'], ['#55', 'plus@1'], ['#56', 'plus@2'], ['#57', 'select@3'], ['#58', 'slide'], ['#59', 'slide@2'], ['#60', 'slide@5']]),
    lines(['#52', 'The sky', 'El cielo'], ['#53.1', '<b>36 vertices, 90 instances</b>', '<b>36 vértices, 90 copias</b>'], ['#54', 'The rock', 'La roca'], ['#55', 'The dragon, in the same scene', 'El dragón, en la misma escena'], ['#56', 'The three passes', 'Los tres pases'], ['#57.1', '<b>output 2</b>', '<b>output 2</b>'], ['#58', '<b>View: 1</b>', '<b>Vista: 1</b>'], ['#59.1', 'The floor below the dragon', 'El suelo debajo del dragón'], ['#60', 'Radius and samples', 'Radio y muestras']),
  ] },
  { id: 'cost', from: '#62', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#63', ['12 samples', '12 muestras'], '0.22 ms'], ['#63~0.35', ['32 samples', '32 muestras'], '0.6 ms'], ['#63~0.7', ['12, at half', '12, a la mitad'], '0.11 ms']], { lit: true }),
    lines(['#65', 'Pixels and samples', 'Pixeles y muestras'], ['#65.1', 'Not the number of models', 'No la cantidad de modelos'], ['#67', 'It only knows what you see', 'Solo conoce lo que se ve']),
  ] },
  { id: 'try', from: '#68', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#69', '1', ['An occlusion with color', 'Una oclusión con color']], ['#70', '2', ['A radius that changes', 'Un radio que cambia']], ['#71', '3', ['The courtyard in the rain', 'El patio con lluvia']]], { lit: true }),
    say('<b>Explain it:</b> how does it know that there is a stone next to a point?', '<b>Explícalo:</b> ¿cómo sabe que hay una piedra al lado de un punto?', '#73'),
  ] },
];
