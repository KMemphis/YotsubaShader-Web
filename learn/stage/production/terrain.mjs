// Stage of "Terrain": from noise to ridges, the normal of a slope, the highest stone, the shadow step by step and the stored height.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// a profile of the terrain. A = noise becomes ridge, B = layers, C = each layer is multiplied by the previous one
const PROFILE = (at, params, x) => plane(at, 'float x=U.x*2.6+T*.12,s=0.,k=.5,pv=1.,q=x;for(int i=0;i<7;i++){float i0=floor(q),f=fract(q);f=f*f*(3.-2.*f);float a=fract(sin(i0*127.1+float(i)*31.7+3.7)*43758.5),b=fract(sin((i0+1.)*127.1+float(i)*31.7+3.7)*43758.5);float n=mix(a,b,f);float r=1.-abs(n*2.-1.);r*=r;float v=mix(n,r,A);s+=v*k*mix(1.,pv,C)*sat(B-float(i));pv=min(v*1.6,1.);k*=.5;q=q*2.03+5.3;}float h=.1+s*.72;vec3 c=mix(vec3(.62,.42,.62),vec3(1.,.66,.5),U.y);float d=h-U.y;vec3 g=mix(vec3(.3,.42,.2),vec3(.5,.46,.48),smoothstep(.3,.45,U.y));g=mix(g,vec3(.95,.96,1.),smoothstep(.56,.6,U.y));c=mix(c,g*(.75+.25*smoothstep(0.,.05,d)),smoothstep(0.,.006,d));return raw(c);', { h: 34, params, ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Terrain', 'Terreno') },
    { k: 'img', src: '/assets/production/terreno.jpg', w: 92, at: '#1' },
    lines(['#2.3', 'Mountains, valleys and beaches', 'Montañas, valles y playas'], ['#3', 'Two images and no model', 'Dos imágenes y ningún modelo'], ['#6', 'What height does each place have?', '¿Qué altura tiene cada lugar?'], ['#7', 'What material goes there?', '¿Qué material va ahí?'], ['#8', 'How do two materials join?', '¿Cómo se unen dos materiales?']),
  ] },
  { id: 'ridge', from: '#9', items: [
    kick('From hills to ridges', 'De colinas a crestas'),
    PROFILE('#10', { A: [0, ['#12.2', 1, 1.6]], B: [1, ['#11.3', 4, 1.2]] }),
    mono('#12.3', ['1 - abs(number * 2 - 1)', '1 - abs(numero * 2 - 1)']),
    lines(['#10.1', 'A place goes in, a height comes out', 'Entra un lugar, sale una altura'], ['#11.1', 'A smooth noise', 'Un ruido suave'], ['#11.4', 'Round hills', 'Colinas redondas'], ['#12.1', 'It passes through 0.5 many times', 'Pasa por 0.5 muchas veces'], ['#12.2', '0.5 becomes the highest point', '0.5 pasa a ser lo más alto']),
  ] },
  { id: 'layers', from: '#13', items: [
    kick('Detail only high up', 'Detalle solo en lo alto'),
    PROFILE('#14', { A: 1, B: 7, C: [0, ['#15.3', 1, 1.6]] }),
    table('1.4fr 1fr 1fr', [['#15.4', ['a top', 'una cima'], '1', ['all of it', 'todo']], ['#15.4~0.35', ['a slope', 'una ladera'], '0.48', ['half', 'la mitad']], ['#15.4~0.7', ['a valley', 'un valle'], '0.08', ['almost nothing', 'casi nada']]], { lit: true }),
    lines(['#14', 'The valleys fill with stones too', 'Los valles también se llenan de piedras'], ['#15.1', 'Am I in a high place?', '¿Estoy en un lugar alto?'], ['#15.3', 'Multiply by the previous layer', 'Multiplicar por la capa anterior']),
  ] },
  { id: 'natural', from: '#17', items: [
    kick('More natural', 'Más natural'),
    { k: 'img', src: '/assets/production/capas.jpg', w: 92, at: '#17' },
    table('2em 1fr', [['#18', '1', ['bend the place', 'torcer el lugar']], ['#19', '2', ['turn each layer', 'girar cada capa']], ['#20', '3', ['mountains here, plains there', 'montañas aquí, llanura allí']]], { lit: true }),
    lines(['#17', '1, 2, 4 and 8 layers', '1, 2, 4 y 8 capas'], ['#22.1', 'Same place, same height, always', 'Mismo lugar, misma altura, siempre']),
  ] },
  { id: 'normal', from: '#23', items: [
    kick('Which way does it lean?', '¿Hacia dónde se inclina?'),
    plane('#24', 'vec2 p=vec2((U.x-.5)*1.6,U.y);float w=2.6;float h=.36+.13*sin(p.x*w+.6)*A;float x=.5*sin(T*.6);float hx=.36+.13*sin(x*w+.6)*A,sl=.13*w*cos(x*w+.6)*A;vec3 c=vec3(.07);c=mix(c,vec3(.3,.4,.2),smoothstep(0.,.006,h-p.y));vec2 n=normalize(vec2(-sl,1.)),o=p-vec2(x,hx);float t=clamp(dot(o,n),0.,.3);c=mix(c,vec3(1.,.48,.7),smoothstep(.011,.006,length(o-n*t)));for(int i=0;i<2;i++){float s=i==0?-.1:.1;float y=.36+.13*sin((x+s)*w+.6)*A;c=mix(c,vec3(.38,.75,.95),smoothstep(.02,.014,length(p-vec2(x+s,y)))*B);c=mix(c,vec3(.38,.75,.95),step(abs(p.x-x-s),.003)*step(p.y,y)*B);}return raw(c);', { h: 32, params: { A: [0, ['#25', 1, 1.2]], B: [0, ['#25.4', 1, 0.8]] } }),
    table('1fr 1fr 1fr', [['#25.5', '0.1', '0.1', '0°'], ['#25.5~0.4', '0.1', '0.106', ['45° to the left', '45° a la izquierda']], ['#25.5~0.7', '0.106', '0.1', ['45° to the right', '45° a la derecha']]], { head: [['left', 'izquierda'], ['right', 'derecha'], ['it leans', 'se inclina']] }),
    lines(['#24.2', '393,216 vertices, no model', '393 216 vértices, sin modelo'], ['#25.4', 'Measure on both sides, and subtract', 'Medir a los dos lados, y restar'], ['#26', 'In each pixel, not in each vertex', 'En cada pixel, no en cada vértice']),
  ] },
  { id: 'materials', from: '#27', items: [
    kick('The shape decides', 'La forma decide'),
    { k: 'img', src: '/assets/production/mapas.jpg', w: 92, at: '#28' },
    table('1fr 1.8fr', [['#28.2', ['sand', 'arena'], ['height close to 0', 'altura cerca de 0']], ['#28.2~0.4', ['snow', 'nieve'], ['very high', 'muy alto']], ['#28.2~0.8', ['rock', 'roca'], ['steep ground', 'suelo inclinado']], ['#29', ['grass', 'hierba'], ['everything else', 'todo lo demás']]], { lit: true }),
    lines(['#28', 'Nobody paints the island', 'Nadie pinta la isla'], ['#29', '1 - n.Y', '1 - n.Y'], ['#30.1', 'Rock, from about 45°', 'Roca, desde unos 45°'], ['#31.1', 'A noise moves each limit', 'Un ruido mueve cada límite']),
  ] },
  { id: 'atlas', from: '#33', items: [
    kick('Four materials, two images', 'Cuatro materiales, dos imágenes'),
    { k: 'img', src: '/assets/production/ground-color.jpg', w: 84, at: '#35' },
    { k: 'img', src: '/assets/production/ground-relief.jpg', w: 84, at: '#36' },
    lines(['#37', 'Grass, rock, sand, snow', 'Hierba, roca, arena, nieve'], ['#37.2', 'The normal and the height', 'La normal y la altura'], ['#38.2', '12 images become 2', '12 imágenes pasan a ser 2'], ['#39.1', 'When it repeats, the coordinate jumps', 'Al repetir, la coordenada salta'], ['#39.4', 'Calculate the level before repeating', 'Calcular el nivel antes de repetir'], ['#41', 'The eye finds the same stone', 'El ojo encuentra la misma piedra'], ['#42.2', 'Read twice: normal, and turned', 'Leer dos veces: normal, y girada']),
  ] },
  { id: 'join', from: '#43', items: [
    kick('The highest one wins', 'Gana el más alto'),
    plane('#44', 'vec2 p=vec2(U.x*8.,U.y);float i=floor(p.x),f=fract(p.x)-.5;float r=fract(sin(i*91.7+2.)*4375.5);float st=(.34+.3*r)*sqrt(max(1.-f*f*4.,0.));float k=mix(.62,.12,smoothstep(.15,.85,U.x+.12*sin(T*.7)));float gr=k+.02*sin(U.x*160.+T*2.);vec3 c=vec3(.07);vec3 cs=vec3(.55,.5,.5)*(.75+.25*f+.2*r),cg=vec3(.36,.52,.2);float is=step(p.y,st+.06),ig=step(p.y,gr);float top=max(st+.06,gr);vec3 hard=st+.06>gr?cs:cg;vec3 soft=mix(cg,cs,smoothstep(.2,.8,U.x));vec3 q=mix(soft,mix(cg,cs,is),A);q=mix(q,cg,A*ig*(1.-is));q=mix(q,cs,A*is*step(gr,p.y));q=mix(q,cg*.8,A*is*ig);float h=mix(.45,top,A);c=mix(c,q,step(p.y,h));return raw(c);', { h: 30, params: { A: [0, ['#45.1', 1, 1.4]] } }),
    table('1.2fr 1fr 1fr', [['#46.1', ['tall stone', 'piedra alta'], '0.8 > 0.3', ['rock', 'roca']], ['#46.1~0.5', ['crack', 'grieta'], '0.2 < 0.6', ['grass', 'hierba']]], { lit: true }),
    lines(['#44.1', 'Half green, half gray: it does not exist', 'Mitad verde, mitad gris: no existe'], ['#45.1', 'The grass fills the gaps', 'La hierba llena los huecos'], ['#45.3', 'The highest one wins', 'Gana el más alto']),
  ] },
  { id: 'joined', from: '#47', items: [
    kick('Mixed, and by height', 'Mezclado, y por altura'),
    { k: 'img', src: '/assets/production/union.jpg', w: 92, at: '#47' },
    lines(['#47', 'A tall stone shows, a crack fills with grass', 'La piedra alta se ve, la grieta se llena'], ['#47.2', 'Blend at 1: the blurry mix', 'Union en 1: la mezcla borrosa']),
  ] },
  { id: 'shadow', from: '#50', items: [
    kick('The shadow of the mountain', 'La sombra de la montaña'),
    plane('#51', 'vec2 p=vec2(U.x*1.6,U.y);vec2 a=vec2(.22,.3),l=normalize(vec2(1.,mix(.62,.2,.5-.5*cos(T*.8))));vec3 c=mix(vec3(.12,.1,.18),vec3(.35,.2,.26),U.y);float bl=0.;float t=.05;for(int i=0;i<14;i++){vec2 q=a+l*t*1.1;float hq=.16+.12*sin(q.x*3.4+.7)+.42*exp(-pow((q.x-1.02)/.2,2.));float hit=step(q.y,hq);bl=max(bl,hit);float dd=length(p-q);c=mix(c,hit>.5?vec3(1.,.4,.45):vec3(1.,.85,.5),smoothstep(.014,.008,dd)*A*step(float(i),B*14.));t+=.022+t*.12;}float h=.16+.12*sin(p.x*3.4+.7)+.42*exp(-pow((p.x-1.02)/.2,2.));vec3 g=vec3(.34,.42,.24);c=mix(c,c*.35+g*.5,smoothstep(0.,.006,h-p.y)*.85);c=mix(c,mix(vec3(1.,.85,.5),vec3(.45,.35,.7),bl*A),smoothstep(.03,.024,length(p-a+vec2(0.,.015))));return raw(c);', { h: 34, params: { A: [0, ['#52', 1, 0.6]], B: [0, ['#52.3', 1, 2.4]] } }),
    table('1fr 1fr 1.2fr', [['#52.4', '0.4', '0.2', ['clear', 'libre']], ['#52.4~0.4', '0.4', '0.39', ['soft shadow', 'sombra suave']], ['#52.4~0.7', '0.4', '0.6', ['shadow', 'sombra']]], { head: [['path', 'camino'], ['terrain', 'terreno'], ''] }),
    lines(['#51.2', 'You know the height of any place', 'Conoces la altura de cualquier lugar'], ['#52.3', 'Toward the sun, step by step', 'Hacia el sol, paso a paso'], ['#53', 'The steps grow', 'Los pasos crecen']),
  ] },
  { id: 'classes', from: '#54', items: [
    kick('What each class does', 'Qué hace cada clase'),
    flow([['a', 50, 22, '#55.1', ['Landscape', 'Paisaje'], { sub: ['mesh, materials, light', 'malla, materiales, luz'] }], ['b', 24, 76, '#58', ['Terrain', 'Terreno'], { sub: ['formula', 'fórmula'] }], ['c', 76, 76, '#55.2', ['StoredTerrain', 'TerrenoGuardado'], { cls: 'accent', sub: ['image', 'imagen'] }]], [['a', 'b', '#58'], ['a', 'c', '#55.2', { dot: 'pink' }]], { aspect: 1.9, h: 38 }),
    lines(['#56', 'The rock, read from three sides', 'La roca, leída desde tres lados'], ['#57.1', 'The beach does not read the snow', 'La playa no lee la nieve']),
  ] },
  { id: 'see', from: '#59', items: [
    kick('See it', 'Míralo'),
    watch('terrain', [['#60', 'choose'], ['#61', 'plus'], ['#61.1', 'type:393216'], ['#62', 'image'], ['#62.1', 'plus@1'], ['#63', 'type:0.75'], ['#64', 'slide'], ['#64.1', 'slide@6'], ['#65', 'slide@10'], ['#66', 'slide@12'], ['#66.1', 'slide@13']]),
    lines(['#61.1', '<b>Vertices: 393216</b>', '<b>Vertices: 393216</b>'], ['#62', 'Color and relief', 'Color y relieve'], ['#63.1', 'A low sun, long shadows', 'Sol bajo, sombras largas'], ['#64', 'From 1 to 8 layers', 'De 1 a 8 capas'], ['#64.2', 'Each number, another island', 'Cada número, otra isla'], ['#65.1', 'Nobody paints them', 'Nadie los pinta'], ['#66', 'Each part on its own', 'Cada parte por separado']),
  ] },
  { id: 'cost', from: '#68', items: [
    kick('Where the time goes', 'Dónde se va el tiempo'),
    table('1fr 1fr 1fr', [['#70.2', ['normal', 'normal'], '4', '52'], ['#70.2~0.5', ['shadow', 'sombra'], '25', '225'], ['#71', ['total', 'total'], '29', '282']], { lit: true, head: ['', ['heights', 'alturas'], ['noises', 'ruidos']] }),
    lines(['#69.1', 'About 13 ms', 'Unos 13 ms'], ['#69.2', 'A frame has 16.6 for everything', 'Una imagen tiene 16.6 para todo'], ['#71', 'The shadow is the most expensive', 'La sombra es lo más caro']),
  ] },
  { id: 'store', from: '#72', items: [
    kick('Store it once', 'Guárdalo una vez'),
    need(['#73', ['What do I need?', '¿Qué necesito?'], ['ask without calculating', 'preguntar sin calcular']], ['#73.2', ['And for that?', '¿Y para eso?'], ['have it written in an image', 'tenerla escrita en una imagen']]),
    table('1fr 1fr 1fr 1fr', [['#74.2', 'X', 'Y', 'Z', 'W'], ['#74.2~0.4', ['height', 'altura'], 'n.X', 'n.Y', 'n.Z']]),
    lines(['#74', 'The island does not change', 'La isla no cambia'], ['#74.3', 'Each question, a single reading', 'Cada pregunta, una sola lectura']),
  ] },
  { id: 'stored', from: '#76', items: [
    kick('The same island, from an image', 'La misma isla, desde una imagen'),
    watch('stored', [['#76', 'choose'], ['#77', 'plus'], ['#78', 'plus@1'], ['#79', 'select@1'], ['#79.1', 'plus@2'], ['#80', 'time'], ['#82', 'turn']]),
    lines(['#76.1', 'The stored numbers, seen as colors', 'Los números guardados, como colores'], ['#80', 'From 13 ms to about 3', 'De 13 ms a unos 3'], ['#82.1', 'It looks the same', 'Se ve igual']),
  ] },
  { id: 'mesh', from: '#83', items: [
    kick('Far away, bigger cells', 'Lejos, cuadros más grandes'),
    plane('#83', 'vec2 p=(U-.5)*vec2(1.6,1.);float r=max(abs(p.x)/1.6,abs(p.y))*2.;float s=r<.25?32.:r<.5?16.:r<1.?8.:4.;s=mix(32.,s,A);vec2 g=abs(fract(p*s)-.5);float l=smoothstep(.5-.03*s/8.-.02,.5,max(g.x,g.y));vec3 c=mix(vec3(.09),mix(vec3(1.,.48,.7),vec3(.4,.75,.95),sat(r)),l*.8);return raw(c);', { h: 36, params: { A: [0, ['#83.2', 1, 1.4]] }, cap: L('the camera is in the center', 'la cámara está en el centro') }),
    lines(['#83.1', 'Smaller than a pixel: useless', 'Más pequeño que un pixel: no sirve'], ['#83.2', 'Double, four times, and so on', 'El doble, el cuádruple, y así']),
  ] },
  { id: 'try', from: '#84', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#86', '1', ['Moss, away from the sun', 'Musgo, donde no da el sol']], ['#87', '2', ['A volcanic island', 'Una isla volcánica']], ['#88', '3', ['Winter arrives', 'Llega el invierno']]], { lit: true }),
    say('<b>Explain it:</b> why are the valleys smooth?', '<b>Explícalo:</b> ¿por qué quedan lisos los valles?', '#90'),
  ] },
];
