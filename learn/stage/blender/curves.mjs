// Stage of "Curves": a line with two handles that gets thickness, the arm, the scroll, the plate and the ring, the cross-section of a rope that turns, and a lantern that swings around its hook.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// A cubic Bézier between a and d; A moves its second handle, B is the thickness. The stage only knows the parameters A to F.
const line = 'vec2 p=(U-.5)*vec2(1.6,1.);vec2 a=vec2(-.55,-.2),b=vec2(-.35,.35),c=vec2(.1+A*.25,-.45+A*.75),d=vec2(.5,.12);float m=9.;vec2 o=a;for(int i=1;i<=32;i++){float t=float(i)/32.;float s=1.-t;vec2 q=s*s*s*a+3.*s*s*t*b+3.*s*t*t*c+t*t*t*d;vec2 e=q-o,g=p-o;m=min(m,length(g-e*clamp(dot(g,e)/dot(e,e),0.,1.)));o=q;}vec3 k=vec3(.05,.04,.09);float w=.004+B*.05;float z=sqrt(max(0.,1.-m*m/(w*w)));k=mix(k,mix(vec3(1.,.56,.71),vec3(.62,.6,.7)*(.25+.75*z),smoothstep(.0,.3,B)),smoothstep(.003,-.003,m-w));vec2 g=p-a,e=b-a;float h=length(g-e*clamp(dot(g,e)/dot(e,e),0.,1.));g=p-d;e=c-d;h=min(h,length(g-e*clamp(dot(g,e)/dot(e,e),0.,1.)));k=mix(k,vec3(.88,.7,.33),smoothstep(.0035,.001,h));float r=min(length(p-b),length(p-c));k=mix(k,vec3(.88,.7,.33),smoothstep(.018,.015,r));r=min(length(p-a),length(p-d));k=mix(k,vec3(1.),smoothstep(.021,.018,r));return raw(k);';
// The cut of a cable and the cut of a rope; A goes from one to the other and B turns it.
const cut = 'vec2 p=(U-.5)*vec2(1.6,1.);float g=atan(p.y,p.x)+B;float r=.3-A*.075+A*.075*cos(g*4.);float d=length(p)-r;vec3 k=vec3(.05,.04,.09);vec3 c=mix(vec3(.42,.42,.5),vec3(.72,.52,.29),A)*(.7+.5*smoothstep(-.2,0.,d));k=mix(k,c,smoothstep(.004,-.004,d));k=mix(k,vec3(1.,.56,.71),smoothstep(.007,.003,abs(d)));return raw(k);';
// The same cut along a rope: A says how many turns it has.
const twist = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);float a=(p.x+.8)*A;float w=.0;vec3 c=vec3(0.);float best=-1.;for(int i=0;i<4;i++){float g=a+float(i)*1.5708;float y=cos(g)*.1,z=sin(g);float d=(p.y-y)/.095;if(abs(d)<1.){float h=z*.1+sqrt(1.-d*d)*.095;if(h>best){best=h;c=vec3(.78,.56,.31)*(.18+.82*clamp(sqrt(1.-d*d)*.75+d*.35,0.,1.))*(.6+.4*z);}}}if(best>-1.)k=c;return raw(k);';
// A lantern that hangs: B turns it around the hook (A = 1) or around its own center (A = 0).
const swing = 'vec2 p=(U-vec2(.5,.5))*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 h=vec2(0.,.36);vec2 c=mix(vec2(0.,-.1),h,A);float a=sin(T*2.1)*.32*B;vec2 q=p-c;q=vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a))+c;float rope=max(abs(q.x)-.008,abs(q.y-.19)-.17);k=mix(k,vec3(.72,.52,.29),smoothstep(.003,-.003,rope));float roof=max(abs(q.y-.005)-.035,abs(q.x)-(.12-(q.y+.03)*1.1));float body=max(abs(q.x)-.105,abs(q.y+.165)-.14);float glass=max(abs(q.x)-.08,abs(q.y+.165)-.115);k=mix(k,vec3(.3,.31,.4),smoothstep(.003,-.003,min(roof,body)));k=mix(k,vec3(1.,.62,.2)*(1.2-length(q-vec2(0.,-.17))*2.6),smoothstep(.003,-.003,glass));k+=vec3(1.,.5,.15)*.12*exp(-dot(q-vec2(0.,-.17),q-vec2(0.,-.17))*14.);float bar=max(abs(p.y-.375)-.014,abs(p.x+.3)-.42);k=mix(k,vec3(.5,.5,.6),smoothstep(.003,-.003,bar));k=mix(k,vec3(1.,.56,.71),smoothstep(.019,.015,length(p-c)));return raw(k);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Curves, ropes and ornaments', 'Curvas, cuerdas y adornos') },
    pic('hanging-lantern', '#1'),
    lines(['#2.2', 'A cube is no use here', 'Un cubo no sirve aquí'], ['#2.3', 'Vertex by vertex: slow, and with bumps', 'Vértice a vértice: lento, y con bultos'], ['#3.2', 'Draw a line, and give it thickness', 'Dibuja una línea, y dale grosor']),
  ] },
  { id: 'what', from: '#5', items: [
    kick('One line and a thickness', 'Una línea y un grosor'),
    plane('#5', line, { h: 40, params: { B: [0, ['#6.1', 1, 1.6], ['#7', 0, 0.9]], A: [0, ['#7.1', 1, 1.4]] }, cap: L('two points and two handles', 'dos puntos y dos tiradores') }),
    table('1.7fr 1fr', [['#6', ['pipe, rope, scroll, frame', 'tubo, cuerda, voluta, marco'], ['curve', 'curva']], ['#6.2', ['table, box, stone', 'mesa, caja, piedra'], ['mesh', 'malla']]], { lit: true }),
    lines(['#6.1', 'Can I draw it with one line?', '¿Puedo dibujarlo con una línea?'], ['#7.1', 'The handles bend the line', 'Los tiradores doblan la línea']),
  ] },
  { id: 'arm', from: '#8', items: [
    kick('The arm, in seven points', 'El brazo, en siete puntos'),
    act('c07-arm', [['#9', 0], ['#11', 'add'], ['#12', 'edit'], ['#13', 'points'], ['#14', 'auto'], ['#16', 'data']]),
    table('1.5fr 1.2fr', [['#11', 'Shift + A', 'curve bezier'], ['#12.1', 'X', 'Vertices'], ['#13', ['Ctrl + right click', 'Ctrl + clic derecho'], ['a point', 'un punto']], ['#14', 'V', 'Automatic']], { lit: true }),
    lines(['#13.2', 'Four for the arm, three for the tip', 'Cuatro para el brazo, tres para la punta'], ['#16.1', 'As few as possible', 'Los menos posibles'], ['#16.2', 'One where the direction changes', 'Uno donde cambia la dirección'], ['#16.3', 'Too many points make bumps', 'Demasiados puntos hacen bultos']),
  ] },
  { id: 'thick', from: '#18', items: [
    kick('Thickness, and a thin tip', 'Grosor, y una punta fina'),
    act('c07-thick', [['#18', 0], ['#20', 'depth'], ['#21', 'caps'], ['#22', 'edit'], ['#22.1', 'tip'], ['#23', 'next']]),
    table('1.5fr 1.2fr', [['#20', 'Depth', '0.011'], ['#21', 'Fill Caps', ['closed ends', 'extremos cerrados']], ['#22.1', 'Alt + S', '0.35'], ['#23', ['the two before', 'los dos anteriores'], '0.6 · 0.8']], { lit: true }),
    lines(['#20.1', 'It is the radius: half the bar', 'Es el radio: la mitad de la barra'], ['#22.2', 'Only at that point', 'Solo en ese punto'], ['#25.1', 'That is how a blacksmith works', 'Así trabaja un herrero'], ['#25.3', 'How it is made tells you its shape', 'Cómo se fabrica te dice su forma']),
  ] },
  { id: 'scroll', from: '#26', items: [
    kick('Another line, the same iron', 'Otra línea, el mismo hierro'),
    act('c07-scroll', [['#27', 0], ['#28', 'edit'], ['#29', 'points'], ['#30', 'auto'], ['#31', 'thin'], ['#32', 'tip']]),
    table('1.5fr 1.2fr', [['#29', ['Ctrl + right click', 'Ctrl + clic derecho'], ['eight points', 'ocho puntos']], ['#30', 'Ctrl + L', ['the whole line', 'toda la línea']], ['#31', 'Alt + S', '0.7'], ['#32', ['only the tip', 'solo la punta'], '0.5']], { lit: true }),
    lines(['#27.1', 'Inside the same curve', 'Dentro de la misma curva'], ['#29.2', 'Each turn, smaller than the last', 'Cada vuelta, más pequeña'], ['#31.1', 'It holds no weight, so it is thinner', 'No sujeta peso, así que es más fino']),
  ] },
  { id: 'plate', from: '#34', items: [
    kick('The plate and the ring', 'La placa y la anilla'),
    act('c07-plate', [['#35', 'plate'], ['#36', 'ring'], ['#37', 'size'], ['#38', 'depth']]),
    table('1.2fr 1.5fr', [['#35', ['plate', 'placa'], '0.02 · 0.09 · 0.36'], ['#36', ['ring', 'anilla'], 'curve circle'], ['#37', 'Tab · S', '0.028'], ['#38', 'Depth', '0.004']], { lit: true }),
    lines(['#37.1', 'The size changes inside the object', 'El tamaño cambia dentro del objeto'], ['#40.1', 'Scaling the object scales the thickness', 'Escalar el objeto escala el grosor'], ['#40.2', 'In Edit Mode, only the points move', 'En Edit Mode, solo se mueven los puntos']),
  ] },
  { id: 'cut', from: '#41', items: [
    kick('A cable or a rope?', '¿Un cable o una cuerda?'),
    slot(
      plane('#41', cut, { h: 40, out: '#44', params: { A: [0, ['#42.3', 1, 1.2]], B: [0, ['#42.4', 6.283, 4]] }, cap: L('the cut, seen from the front', 'el corte, visto de frente') }),
      act('c07-profile', [['#44', 'circle'], ['#45', 'edit'], ['#46', 'divide'], ['#47', 'half'], ['#47.2', 'small'], ['#48.1', 'name'], ['#49', 'light']], { at: '#44' })),
    table('1.2fr 1.5fr', [['#45', 'S', '0.007'], ['#46', 'F3', 'subdivide'], ['#47.2', ['four points · S', 'cuatro puntos · S'], '0.45'], ['#49', 'Resolution Preview', '2']], { lit: true }),
    lines(['#42.1', 'Several thick strands that go around', 'Varios hilos gruesos que dan vueltas'], ['#42.4', 'A cut with dents, and a turn', 'Un corte con entrantes, y un giro'], ['#51.1', 'It repeats along the whole rope', 'Se repite a lo largo de la cuerda'], ['#51.2', '12 divisions: about 30,000 triangles', '12 divisiones: unos 30 000 triángulos'], ['#51.3', '2 divisions: about 5,000', '2 divisiones: unos 5000']),
  ] },
  { id: 'path', from: '#52', items: [
    kick('Over the arm and down to the wall', 'Por encima del brazo, hasta la pared'),
    act('c07-rope', [['#53', 0], ['#54', 'add'], ['#55', 'points'], ['#56', 'sides'], ['#58', 'object'], ['#58.1', 'caps']]),
    table('1.5fr 1.2fr', [['#55', ['the path', 'el camino'], ['five points', 'cinco puntos']], ['#56.1', 'G · Y', '-0.02'], ['#57.1', 'G · Y', '0.02'], ['#58', 'Bevel · Object', 'Profile']], { lit: true }),
    lines(['#53', 'Ring, arm, wall', 'Anilla, brazo, pared'], ['#56.2', 'In front of the arm', 'Por delante del brazo'], ['#57.2', 'And behind it on the way down', 'Y por detrás al bajar'], ['#58', 'The cut goes along the path', 'El corte recorre el camino']),
  ] },
  { id: 'twist', from: '#60', items: [
    kick('Tilt: each point turns the cut', 'Tilt: cada punto gira el corte'),
    slot(
      plane('#60', twist, { h: 34, out: '#62', params: { A: [0, ['#61.1', 16, 3]] }, cap: L('the cut turns from one end to the other', 'el corte gira de un extremo al otro') }),
      act('c07-twist', [['#62', 'edit'], ['#63', 'tilt'], ['#64', 6.6], ['#65', 12.8], ['#66', 'smooth'], ['#68', 'look']], { at: '#62' })),
    table('1.7fr 1fr', [['#63', ['all but the first', 'todos menos el primero'], '1000'], ['#64', ['the next two', 'los dos siguientes'], '300 · 300'], ['#65', ['the last one', 'el último'], '1800'], ['#66.1', 'Resolution Preview', '40']], { lit: true }),
    lines(['#61', 'Ctrl + T', 'Ctrl + T'], ['#61.1', 'Different turns: it goes around', 'Giros distintos: da vueltas'], ['#68.1', 'The turn depends on the length', 'El giro depende del largo'], ['#68.4', 'Twice as long, twice the turns', 'El doble de largo, el doble de vueltas'], ['#69', 'hanging-lantern.blend', 'hanging-lantern.blend']),
  ] },
  { id: 'idea', from: '#70', items: [
    kick('Swing around the hook', 'Girar alrededor del gancho'),
    plane('#70', swing, { h: 42, params: { B: [0, ['#71.1', 1, 1]], A: [0, ['#73.1', 1, 1.2]] }, cap: L('the pink point does not move', 'el punto rosa no se mueve') }),
    table('1.2fr 1.6fr', [['#72', ['what moves?', '¿qué se mueve?'], ['lantern and hanging rope', 'farol y cuerda que cuelga']], ['#73', ['how?', '¿cómo?'], ['around the hook', 'alrededor del gancho']], ['#74', ['each vertex', 'cada vértice'], ['swings, or not: 1 or 0', 'se balancea o no: 1 o 0']]], { lit: true }),
  ] },
  { id: 'ask', from: '#75', items: [
    kick('Three separate questions', 'Tres preguntas separadas'),
    table('1fr 1.6fr', [['#76', ['red', 'rojo'], ['is it glass?', '¿es vidrio?']], ['#76~0.35', ['green', 'verde'], ['is it rope?', '¿es cuerda?']], ['#76~0.7', ['blue', 'azul'], ['does it swing?', '¿se balancea?']]], { lit: true }),
    table('1.5fr .6fr .6fr .6fr 1fr', [['#76.1', 'Iron', '0', '0', '0', '000000'], ['#76.1~0.5', 'Rope', '0', '1', '0', '00FF00'], ['#76.2', 'RopeSwing', '0', '1', '1', '00FFFF'], ['#76.3', 'Metal', '0', '0', '1', '0000FF'], ['#76.3~0.5', 'Glass', '1', '0', '1', 'FF00FF']], { lit: true, head: ['', ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul'], 'Hex'] }),
    lines(['#76.2', 'The same rope, in two parts', 'La misma cuerda, en dos partes'], ['#77', 'Eight combinations', 'Ocho combinaciones']),
  ] },
  { id: 'parts', from: '#78', items: [
    kick('What swings, apart', 'Lo que se balancea, aparte'),
    slot(
      act('c07-parts', [['#79', 0], ['#80.1', 'convert'], ['#81', 'rope'], ['#82', 'box'], ['#82.1', 'separate'], ['#83', 'names'], ['#84', 'iron'], ['#84.1', 'metal']], { out: '#86' }),
      act('c07-paint', [['#86', 'profile'], ['#87', 'metal'], ['#87~0.6', 'rope']], { at: '#86' })),
    table('1fr 1.8fr', [['#80.1', 'F3', 'visual geometry'], ['#82', 'B', ['the rectangle', 'el rectángulo']], ['#82.1', 'P', 'Selection'], ['#84', 'Ctrl + J', ['join', 'unir']]], { lit: true }),
    lines(['#80.2', 'The curves become meshes', 'Las curvas pasan a ser mallas'], ['#81.1', 'Alt + Z: also what is behind', 'Alt + Z: también lo de detrás'], ['#82.2', 'Now they are two objects', 'Ahora son dos objetos'], ['#87', 'One color for each part', 'Un color para cada parte'], ['#89', 'hanging-lantern.glb', 'hanging-lantern.glb']),
  ] },
  { id: 'hook', from: '#90', items: [
    kick('From Blender to the viewer', 'De Blender al visor'),
    plane('#90', swing, { h: 36, params: { B: [1], A: [1] }, cap: L('0.635 in Blender, 0.74 in the viewer', '0.635 en Blender, 0.74 en el visor') }),
    table('1.5fr 1.4fr .8fr', [['#91.1', ['height', 'altura'], '', '0.635'], ['#91.2', ['scale', 'escala'], '2 / 0.73', '2.74'], ['#91.2~0.4', ['from the center', 'desde el centro'], '0.635 - 0.365', '0.27'], ['#91.2~0.7', ['in the viewer', 'en el visor'], '0.27 × 2.74', '0.74']], { lit: true }),
    lines(['#91.2', 'The viewer centers and scales', 'El visor centra y escala'], ['#92', 'X, the same way: 0.33', 'Con X, igual: 0.33']),
  ] },
  { id: 'code', from: '#93', items: [
    kick('Copy, turn, and place', 'Copiar, girar y colocar'),
    code('#94', ['HangingLantern.cs', 'float a = Angle() * vertex.Color.Z;\nVertexIn moved = vertex;\nmoved.Position = Swing(vertex.Position, a);\nmoved.Normal = Turn(vertex.Normal, a);'], ['FarolColgado.cs', 'float a = Angulo() * vertice.Color.Z;\nVertice movido = vertice;\nmovido.Position = Balancear(vertice.Position, a);\nmovido.Normal = Girar(vertice.Normal, a);']),
    table('1fr 1.7fr', [['#95', ['input', 'entrada'], ['change a copy', 'cambia una copia']], ['#96', 'normal', ['it turns too', 'también gira']], ['#97', ['one method', 'un método'], ['light and lantern together', 'luz y farol, juntos']], ['#98', ['distance', 'distancia'], '1 / (1 + d2 * 2.2)']], { lit: true }),
  ] },
  { id: 'see', from: '#99', items: [
    kick('Look at it', 'Míralo'),
    hub('hanging', [['#99', 0], ['#100', 'drop'], ['#101', 'slide'], ['#102', 'turn'], ['#103', 'slide@1'], ['#103.2', 'slide@2'], ['#104', 'slide@3']]),
    lines(['#100', 'Drag hanging-lantern.glb', 'Arrastra hanging-lantern.glb'], ['#101.1', 'The bracket stays still', 'El soporte no se mueve'], ['#102.1', 'The light passes over the scroll', 'La luz pasa sobre la voluta'], ['#103.1', 'Another point: the rope comes apart', 'Otro punto: la cuerda se separa'], ['#104.1', 'Only the light of the night', 'Solo la luz de la noche']),
  ] },
  { id: 'try', from: '#106', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('hanging-lantern', '#106'),
    lines(['#108', 'The handle of a cup', 'El mango de una taza'], ['#109', 'A picture frame', 'Un marco de cuadro'], ['#110', 'A chain: one link and an Array', 'Una cadena: un eslabón y un Array'], ['#111', 'Swing toward the camera too', 'Balancearse también hacia la cámara'], ['#117', 'A swing: curves, colors and a point', 'Un columpio: curvas, colores y un punto']),
  ] },
];
