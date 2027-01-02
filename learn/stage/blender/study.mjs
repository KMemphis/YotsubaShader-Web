// Stage of "Project: a furnished study": the room step by step, the two UVs, the walk through the air and the letters that appear in reading order.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// Two UVs. Left: twelve faces fall on the same color square. Right: the same faces, each in its own place. A: the left ones gather. B: the right ones spread.
const two = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.05,.04,.09);vec2 l=p-vec2(-.4,0.),r=p-vec2(.4,0.);if(max(abs(l.x),abs(l.y))<.34){vec2 g=floor((l+.34)/.17);float h=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5);vec3 k=mix(vec3(.5,.28,.14),vec3(.2,.32,.5),step(.5,h));k=mix(k,vec3(.6,.5,.34),step(.75,h));c=k*.55;if(g.x>.5&&g.x<1.5&&g.y>1.5&&g.y<2.5)c=vec3(.85,.52,.2);}if(max(abs(r.x),abs(r.y))<.34)c=vec3(.09,.08,.13);for(int i=0;i<12;i++){float f=float(i);vec2 o=vec2(mod(f,4.),floor(f/4.));vec2 a=(o-vec2(1.5,1.))*vec2(.165,.2);vec2 e=mix(a,vec2(-.085,.085),A);float z=mix(.05,.012,A);vec2 q=abs(l-e);c=mix(c,vec3(1.,.95,.8),step(max(q.x,q.y),z)*.85);vec2 b=mix(vec2(0.),a,B);vec2 w=r-b;vec2 m=abs(w);float s=.25+.75*smoothstep(-.07,.07,w.x+w.y*.6);c=mix(c,vec3(.95,.93,.88)*s,step(max(m.x/.07,m.y/.085),1.)*step(.02,B));}return raw(c);';
// The walk: from the point on the wall to the eye, step by step. A: how many steps are taken.
const walk = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.05,.04,.09);float wx=-.6,s=-.55;float y0=p.y-s*(p.x-wx);float open=step(.06,y0)*step(y0,.4)*step(.018,abs(y0-.23));float air=step(wx,p.x)*step(-.42,p.y);c=c+vec3(.5,.3,.12)*open*air*.55;c=mix(c,vec3(.24,.16,.1),step(p.y,-.42));float wy=step(abs(p.x-wx),.02)*step(-.42,p.y);float w1=step(.06,p.y)*step(p.y,.4)*step(.018,abs(p.y-.23));c=mix(c,mix(vec3(.45,.36,.32),vec3(.35,.6,.95),w1),wy);vec2 P=vec2(-.56,-.34),C=vec2(.68,.2);vec2 d=C-P;float t=clamp(dot(p-P,d)/dot(d,d),0.,1.);c=mix(c,vec3(.55,.52,.6),smoothstep(.004,.002,length(p-P-d*t))*.6);float sum=0.;for(int i=0;i<16;i++){float f=(float(i)+.5)/16.;vec2 q=P+d*f;float z=q.y-s*(q.x-wx);float on=step(.06,z)*step(z,.4)*step(.018,abs(z-.23));float gone=step(f,A);sum+=on*gone;vec3 k=mix(vec3(.42,.5,.75),vec3(1.,.82,.42),on);c=mix(c,k,smoothstep(.017,.013,length(p-q))*gone);}c=mix(c,vec3(.95,.4,.45),smoothstep(.02,.016,length(p-P)));vec2 e=p-C;c=mix(c,vec3(.95),smoothstep(.045,.041,length(e*vec2(.8,1.3))));c=mix(c,vec3(.1,.1,.18),smoothstep(.02,.016,length(e)));vec2 b=p-vec2(.68,-.25);float box=step(abs(b.x),.035)*step(abs(b.y),.13);c=mix(c,vec3(.13,.12,.18),box);c=mix(c,vec3(1.,.72,.34),box*step(b.y,-.13+.26*sum/8.));return raw(c);';
// The page: cells, two strokes in each and a turn for each. A: how much is written. B: the grid. C: the strokes are seen.
const page = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.05,.04,.09);vec2 q=p/vec2(.144,.15)+vec2(5.,3.);if(q.x<0.||q.x>=10.||q.y<0.||q.y>=6.)return raw(c);c=vec3(.86,.78,.62);vec2 g=floor(q),f=q-g;float row=5.-g.y;float n=row*10.+g.x;float a=fract(sin(n*12.98+1.)*43758.5),b=fract(sin(n*78.2+2.)*43758.5),h=fract(sin(n*37.7+3.)*43758.5);float turn=(n+.5)/60.;float st=step(abs(f.x-.25-a*.3),.07)*step(abs(f.y-.5),.3);float ra=step(abs(f.y-.3-b*.4),.055)*step(abs(f.x-.45),.32);float on=step(turn,A);float ink=max(st,ra)*step(.14,h)*on*C;c=mix(c,vec3(.13,.36,.75),ink);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));c=mix(c,vec3(.5,.4,.3),step(e,.02)*B);return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('A furnished study', 'Un estudio amueblado') },
    pic('study-final', '#1'),
    lines(['#2.2', 'Each piece in its own file', 'Cada pieza en su archivo'], ['#2.4', 'Too many materials for one room', 'Demasiados materiales para una sala'], ['#3', 'One model, one material', 'Un modelo, un material'], ['#3.1', 'Light, dust and writing', 'Luz, polvo y escritura']),
  ] },
  { id: 'who', from: '#6', items: [
    kick('Who lives here', 'Quién vive aquí'),
    pic('study-final', '#6'),
    lines(['#7', 'At random: a shop', 'Al azar: una tienda'], ['#7.1', 'Three questions first', 'Antes, tres preguntas'], ['#8.1', 'A set, seen from outside', 'Un decorado, visto desde fuera'], ['#9', 'Real meters', 'Metros de verdad'], ['#9.2', 'The old pieces fit', 'Las piezas de antes encajan']),
  ] },
  { id: 'floor', from: '#10', items: [
    kick('Floor and walls', 'Suelo y paredes'),
    act('c16-floor', [['#12', 'plank'], ['#13', 'bevel'], ['#14', 'ten'], ['#15', 'left'], ['#15.1', 'back']]),
    table('1.1fr 1.7fr', [['#12.1', ['plank', 'tablón'], '4, 0.336, 0.08'], ['#13', 'Bevel', '0.006'], ['#14', 'Array', '10, Y 0.34']], { lit: true }),
    lines(['#17.1', '4 millimeters of gap', '4 milímetros de ranura'], ['#18.2', 'The top sits at 0', 'La parte de arriba queda en 0']),
  ] },
  { id: 'window', from: '#19', items: [
    kick('The window', 'La ventana'),
    act('c16-window', [['#20', 'cut'], ['#21', 'boolean'], ['#21.1', 'pick'], ['#22', 'hide'], ['#23', 'pane'], ['#25', 'bars'], ['#26', 'wire']]),
    table('1.1fr 1.7fr', [['#21', 'Boolean', 'Cut'], ['#25.1', 'Ctrl + R', ['1 cut and 2 cuts', '1 corte y 2 cortes']], ['#26', 'Wireframe', '0.06'], ['#26.1', 'Boundary', ['on', 'marcado']]], { lit: true }),
    lines(['#23.2', 'mesh plane: the second result', 'mesh plane: el segundo resultado'], ['#28.1', 'Each edge becomes a bar', 'Cada arista es un listón'], ['#29.1', 'Without trims it looks like paper', 'Sin remates parece de papel']),
  ] },
  { id: 'atlas', from: '#30', items: [
    kick('One image for everything', 'Una imagen para todo'),
    pic('study-atlas-map', '#30', { w: 62 }),
    table('1.1fr 1.7fr', [['#34', ['rows 1 and 2', 'filas 1 y 2'], ['wood, metal', 'madera, metal']], ['#34', ['rows 3 and 4', 'filas 3 y 4'], ['cloth, light', 'tela, luz']], ['#34.2', ['below', 'abajo'], ['chest and map', 'cofre y mapa']]], { lit: true }),
    lines(['#31.1', 'Each change of material costs', 'Cada cambio de material cuesta'], ['#32', 'A shared image: atlas', 'Una imagen compartida: atlas'], ['#35.1', 'The row says what it is made of', 'La fila dice de qué está hecho']),
  ] },
  { id: 'paint', from: '#36', items: [
    kick('All the faces on one color', 'Todas las caras en un color'),
    act('c16-atlas', [['#36', 'mat'], ['#37', 'dot'], ['#37.1', 'open'], ['#38', 'uv'], ['#38.1', 'color'], ['#40', 'walls'], ['#41', 'two']]),
    table('1.5fr 1.5fr', [['#38.1', ['Shift + right click', 'Shift + clic derecho'], ['cursor on the color', 'cursor en el color']], ['#39', 'Shift + S, 8', ['faces to the cursor', 'caras al cursor']], ['#40.1', 'Ctrl + L', 'Link Materials']], { lit: true }),
    lines(['#43.1', 'Good for a plain color', 'Sirve para un color liso'], ['#43.4', 'The shader adds the grain', 'La veta la pone el shader'], ['#44.2', 'Cut needs color too', 'Cut también necesita color']),
  ] },
  { id: 'case', from: '#45', items: [
    kick('The bookcase', 'La librería'),
    act('c16-case', [['#46', 'side'], ['#48', 'shelf']]),
    table('1.1fr 1.7fr', [['#47', 'Side', ['Array 2, X 1.26', 'Array 2, X 1.26']], ['#49', 'Shelf', ['Array 6, Z 0.38', 'Array 6, Z 0.38']]], { lit: true }),
    lines(['#51', 'Back, cornice and base', 'Fondo, cornisa y base'], ['#51.1', 'Dark outside, light inside', 'Oscuro por fuera, claro por dentro']),
  ] },
  { id: 'book', from: '#52', items: [
    kick('From another file', 'De otro archivo'),
    act('c16-book', [['#54', 'append'], ['#57', 'active'], ['#58', 'stand'], ['#59', 'second']]),
    table('1.1fr 1.7fr', [['#55', 'book.blend', ['double click', 'doble clic']], ['#56', 'Object', 'Book'], ['#58', 'Rotation', '90, 0, 90'], ['#59.1', 'Scale', '1, 1.1, 1.3']], { lit: true }),
    lines(['#53.1', 'The copy is yours', 'La copia es tuya'], ['#57.1', 'Click it before typing', 'Haz clic antes de escribir']),
  ] },
  { id: 'rows', from: '#61', items: [
    kick('98 books, 6 meshes', '98 libros, 6 mallas'),
    act('c16-rows', [['#61', 'search'], ['#64', 'copy']]),
    table('1.1fr 1.7fr', [['#63.1', 'A', ['all the books', 'todos los libros']], ['#64', 'Alt + D, X', '0.607'], ['#65', 'Alt + D, Z', ['0.38 per shelf', '0.38 por estante']]], { lit: true }),
    lines(['#61.1', 'Different heights and thickness', 'Altos y gruesos distintos'], ['#67.2', 'Alt + D shares the mesh', 'Alt + D comparte la malla'], ['#68.1', 'Gaps hide the repetition', 'Los huecos esconden la repetición']),
  ] },
  { id: 'chair', from: '#69', items: [
    kick('A whole piece of furniture', 'Un mueble entero'),
    act('c16-chair', [['#71', 'append'], ['#74.1', 'active'], ['#75', 'place']]),
    table('1.1fr 1.7fr', [['#72', 'Collection', 'Collection'], ['#73', 'Instance Collections', ['on', 'marcado']], ['#75', 'Location', '1, -0.3, 0.02'], ['#75', 'Rotation Z', '-42']], { lit: true }),
    lines(['#70', 'Three objects, one piece', 'Tres objetos, una pieza'], ['#77', 'The others, the same way', 'Las demás, igual'], ['#78.2', 'The chest: only its object', 'El cofre: solo su objeto']),
  ] },
  { id: 'details', from: '#79', items: [
    kick('What says someone lives here', 'Lo que dice que alguien vive aquí'),
    pic('study-final', '#79'),
    lines(['#80.1', 'The rug: four low cylinders', 'La alfombra: cuatro cilindros'], ['#81.1', 'The chart: frame and cloth', 'El mapa: marco y tela'], ['#82', 'Three books on the floor', 'Tres libros en el suelo']),
  ] },
  { id: 'real', from: '#83', items: [
    kick('From pieces to objects', 'De piezas a objetos'),
    act('c16-real', [['#84', 'all'], ['#86', 'real']]),
    lines(['#84.1', 'Move everything now', 'Mueve todo ahora'], ['#85', 'A: everything', 'A: todo'], ['#86', 'make instances real', 'make instances real'], ['#86.1', 'Each piece opens', 'Cada pieza se abre']),
  ] },
  { id: 'globe', from: '#88', items: [
    kick('The globe', 'El globo'),
    act('c16-globe', [['#89', 'pick'], ['#90', 'part'], ['#92', 'link'], ['#93', 'uv'], ['#94', 'half']]),
    table('1.1fr 1.7fr', [['#90', 'P', 'By Material'], ['#93', 'Shift + S, 1', ['cursor to the corner', 'cursor a la esquina']], ['#94', 'S, 0.5', ['half the size', 'la mitad']], ['#94.1', 'G, X, 0.5', ['to its quarter', 'a su cuarto']]], { lit: true }),
    lines(['#90.1', 'Three objects', 'Tres objetos'], ['#96.1', 'The map filled it all', 'El mapa lo ocupaba todo'], ['#96.3', 'The chest: only the half', 'El cofre: solo la mitad']),
  ] },
  { id: 'brass', from: '#97', items: [
    kick('In groups', 'Por grupos'),
    act('c16-brass', [['#98', 'search'], ['#99', 'link'], ['#100', 'again'], ['#101', 'reset']]),
    table('1.1fr 1.7fr', [['#98', ['search', 'buscar'], 'brass'], ['#99', 'Ctrl + L', 'Link Materials'], ['#101', 'U', 'Reset'], ['#101.1', 'Shift + S, 8', ['to the brass color', 'al color de latón']]], { lit: true }),
    lines(['#98.2', 'Four pieces at once', 'Cuatro piezas de una vez'], ['#103.1', 'One had no UV', 'Una no tenía UV'], ['#104', 'The same with each color', 'Igual con cada color']),
  ] },
  { id: 'join', from: '#105', items: [
    kick('One single object', 'Un solo objeto'),
    act('c16-join', [['#106', 'all'], ['#107', 'f3'], ['#108', 'join'], ['#109', 'empties'], ['#110', 'data'], ['#111', 'smart']]),
    table('1.2fr 1.6fr', [['#107', 'convert mesh', ['apply everything', 'aplicar todo']], ['#108', 'Ctrl + J', ['join', 'unir']], ['#110.1', 'UV Maps +', 'Shadows'], ['#111.1', 'Island Margin', '0.0015']], { lit: true }),
    lines(['#109.1', 'Delete crosses and Cut', 'Borra las cruces y Cut'], ['#111', 'smart uv project', 'smart uv project']),
  ] },
  { id: 'two', from: '#113', items: [
    kick('Two UVs', 'Dos UV'),
    plane('#113', two, { h: 38, params: { A: [0, ['#113.2', 1, 2]], B: [0, ['#113.3', 1, 2]] } }),
    lines(['#113.2', 'The first: many faces, one color', 'El primero: muchas caras, un color'], ['#113.3', 'The second: each face, its place', 'El segundo: cada cara, su sitio'], ['#114', 'Save a copy before joining', 'Guarda una copia antes de unir']),
  ] },
  { id: 'bake', from: '#115', items: [
    kick('The shadows of the room', 'Las sombras de la habitación'),
    act('c16-bake', [['#117', 'image'], ['#117.1', 'space'], ['#118', 'map'], ['#119', 'wire'], ['#120', 'cycles'], ['#121', 'bake']]),
    table('1.1fr 1.7fr', [['#117', 'study-shadows', '2048'], ['#118.1', 'UV Map', 'Shadows'], ['#120', 'Max Samples', '64'], ['#121', 'Bake', 'Ambient Occlusion']], { lit: true }),
    lines(['#117.1', 'Non-Color', 'Non-Color'], ['#119.1', 'The image node, selected', 'El nodo de la imagen, elegido']),
  ] },
  { id: 'gltf', from: '#123', items: [
    kick('The shadows, in the file', 'Las sombras, en el archivo'),
    act('c16-gltf', [['#123', 'add'], ['#124', 'link-1.5']]),
    lines(['#123', 'pack resources', 'pack resources'], ['#124', 'gltf material output', 'gltf material output'], ['#124', 'Color to Occlusion', 'Color a Occlusion'], ['#126', 'study.glb', 'study.glb']),
  ] },
  { id: 'compare', from: '#128', items: [
    kick('Without shadows and with them', 'Sin sombras y con ellas'),
    pic('study-shadows-compare', '#128', { w: 96 }),
    lines(['#128', 'Under the desk, between the books', 'Bajo la mesa, entre los libros'], ['#128.1', 'Without them, it floats', 'Sin ellas, flota']),
  ] },
  { id: 'walk', from: '#129', items: [
    kick('Light in the air', 'Luz en el aire'),
    plane('#129', walk, { h: 38, params: { A: [0, ['#132.1', 1, 5]] } }),
    lines(['#130.1', 'A band of sun with dust', 'Una franja de sol con polvo'], ['#131.2', 'You see the dust, not the air', 'Se ve el polvo, no el aire'], ['#132.1', 'From the point to the camera', 'Desde el punto a la cámara'], ['#132.4', 'With sun: add a little', 'Con sol: suma un poco'], ['#133', 'ThroughWindow answers', 'Contesta PorLaVentana'], ['#134.2', 'One speck in each box', 'Una mota en cada caja']),
  ] },
  { id: 'page', from: '#135', items: [
    kick('Writing without letters', 'Escribir sin letras'),
    plane('#135', page, { h: 38, params: { A: [1, ['#136', 0, .6], ['#136.1', 1, 6]], B: [0, ['#135.1', 1, 1]], C: [0, ['#135.2', 1, 1.2]] } }),
    lines(['#135.1', 'The page, in cells', 'La hoja, en casillas'], ['#135.2', 'Two random strokes', 'Dos trazos al azar'], ['#136.1', 'A turn for each cell', 'Un turno para cada casilla'], ['#136.2', 'It shows if its turn has passed', 'Se ve si su turno ha pasado']),
  ] },
  { id: 'code', from: '#137', items: [
    kick('From Blender to the viewer', 'De Blender al visor'),
    code('#137', ['Study.cs', 'return new vec3(x + 0.08f,\n    z - 1.36f,\n    0.075f - y) * 0.4808f;'], ['Estudio.cs', 'return new vec3(x + 0.08f,\n    z - 1.36f,\n    0.075f - y) * 0.4808f;']),
    table('1.2fr 1.6fr', [['#139.2', '2 / 4.16', '0.4808'], ['#139.3', ['center', 'centro'], '-0.08, 0.075, 1.36'], ['#139.4', ['window', 'ventana'], '-2.05, -0.1, 1.6']], { lit: true }),
    lines(['#139.1', 'The longest side measures 2', 'El lado más largo mide 2'], ['#140.1', 'The furniture does not block the sun', 'Los muebles no tapan el sol'], ['#140.4', 'The baked shadows hide it', 'Las sombras horneadas lo disimulan']),
  ] },
  { id: 'see', from: '#141', items: [
    kick('Look at it', 'Míralo'),
    hub('study', [['#142', 'drop'], ['#143', 'turn'], ['#143.1', 'dust'], ['#144', 'hour'], ['#145', 'writing'], ['#146', 'night'], ['#147', 'shadows']]),
    lines(['#143', 'The band, from the side', 'La franja, de lado'], ['#144.1', 'The sun goes down the wall', 'El sol baja por la pared'], ['#145.1', 'The book and the chart', 'El libro y el mapa'], ['#146.1', 'Only the lanterns', 'Solo los faroles']),
  ] },
  { id: 'try', from: '#149', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('study-final', '#149'),
    lines(['#151', 'Another owner, five changes', 'Otro dueño, cinco cambios'], ['#152', 'A lighter clock', 'Un reloj más ligero'], ['#153', 'Writing that repeats', 'Una escritura que se repite'], ['#163', 'First level finished', 'Primer nivel terminado'], ['#163.2', 'Why two UVs?', '¿Por qué dos UV?']),
  ] },
];
