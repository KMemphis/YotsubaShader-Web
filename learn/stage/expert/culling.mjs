// Stage of "Drawing only what can be seen": the list of visible blades, the number that never leaves the GPU, the test of the screen.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// the field from above, with the camera at the bottom
const TOP = 'vec2 p=vec2((U.x-.5)*1.6,U.y);vec2 n=vec2(48.,30.),k=floor(U*n),f=fract(U*n);vec2 g=(k+.3+.4*vec2(az(vec3(k,1.)),az(vec3(k,2.))))/n;vec2 q=vec2((g.x-.5)*1.6,g.y);float an=.35*sin(T*.5),ca=cos(an),sa=sin(an);vec2 o=vec2(0.,.06);vec2 r=q-o;r=vec2(ca*r.x-sa*r.y,sa*r.x+ca*r.y);float vis=step(abs(r.x),r.y*.62+.02);vec2 pr=p-o;pr=vec2(ca*pr.x-sa*pr.y,sa*pr.x+ca*pr.y);float cone=step(abs(pr.x),pr.y*.62);float dt=smoothstep(.013,.009,length(p-q));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Drawing only<br>what can be seen', 'Dibujar solo<br>lo que se ve') },
    plane('#2', TOP + 'vec3 c=vec3(.045)+vec3(.07,.06,.1)*cone;c=mix(c,mix(vec3(.75,.25,.28),vec3(.4,.9,.5),vis),dt*mix(1.,1.,A));c=mix(c,vec3(1.),step(length(p-o),.02));return raw(c);', { h: 42, cap: L('green: seen. red: lost work', 'verde: se ve. rojo: trabajo perdido') }),
    lines(['#2', '16384 blades of grass', '16384 briznas de hierba'], ['#2.1', 'The others are calculated and thrown away', 'Las demás se calculan y se descartan']),
  ] },
  { id: 'idea', from: '#4', items: [
    kick('Who knows the number?', '¿Quién sabe el número?'),
    need(['#5', ['What do I need?', '¿Qué necesito?'], ['draw only the visible ones', 'dibujar solo las visibles']], ['#6', ['And for that?', '¿Y para eso?'], ['a list with them', 'una lista con ellas']], ['#7', ['How many do I draw?', '¿Cuántas dibujo?'], ['the GPU knows', 'lo sabe la GPU']]),
    flow([['c', 18, 50, '#7.3', ['Processor', 'Procesador'], { sub: ['gives the order', 'da la orden'] }], ['g', 82, 50, '#7.2', 'GPU', { cls: 'accent', sub: ['has the number', 'tiene el número'] }]], [['g', 'c', '#7.4', { label: ['several images late', 'varias imágenes tarde'], ly: -16, out: '#8.1' }], ['c', 'g', '#8.1', { dot: 'pink', label: ['“read it there”', '«léelo ahí»'], ly: -16 }]], { aspect: 2.4, h: 28 }),
    say('This is an <b>indirect draw</b>', 'Eso es un <b>draw indirecto</b>', '#8.2'),
  ] },
  { id: 'arguments', from: '#9', items: [
    kick('Four numbers in a buffer', 'Cuatro números en un buffer'),
    table('3em 1.4fr 1fr', [['#10.1', '0', ['vertices per copy', 'vértices por copia'], '6'], ['#10.1+0.6', '1', ['how many copies', 'cuántas copias'], { t: '0 … 5210', at: '#11' }], ['#10.1+1.2', '2', ['first vertex', 'primer vértice'], '0'], ['#10.1+1.8', '3', ['first copy', 'primera copia'], '0']], { w: 74 }),
    lines(['#11', 'The counter of the list <b>is</b> cell 1', 'El contador de la lista <b>es</b> la casilla 1'], ['#11.1', 'When the compute ends, the call is ready', 'Al terminar el compute, la llamada está lista']),
  ] },
  { id: 'test', from: '#12', items: [
    kick('Can this blade be seen?', '¿Se ve esta brizna?'),
    plane('#13.1', 'vec2 p=(U-.5)*vec2(1.6,1.)*3.2;float b=max(abs(p.x)/1.5,abs(p.y));vec3 c=vec3(.05)+vec3(.07,.06,.1)*step(b,1.);c=mix(c,vec3(.95),smoothstep(.02,.008,abs(b-1.)));float mg=max(abs(p.x)/1.5,abs(p.y))-.0;c=mix(c,vec3(1.,.48,.7),smoothstep(.02,.008,abs(b-1.22))*step(.5,fract((p.x+p.y)*4.))*A);for(int i=0;i<14;i++){float f=float(i);vec2 q=vec2((az(vec3(f,1.,1.))-.5)*4.6,(az(vec3(f,2.,1.))-.5)*2.9);float z=max(abs(q.x)/1.5,abs(q.y));float ok=step(z,1.+.22*A);float bl=step(abs(p.x-q.x-.05*sin(T+f)*(p.y-q.y+.2)),.028*(1.-clamp((p.y-q.y+.2)/.45,0.,1.)))*step(q.y-.2,p.y)*step(p.y,q.y+.25);c=mix(c,mix(vec3(.75,.25,.28),vec3(.4,.9,.5),ok),max(bl,step(length(p-q),.035)));}return raw(c);', { h: 34, params: { A: [0, ['#14', 1, 0.8]] } }),
    table('1fr 1.3fr 1fr', [['#13.1', 'X = 3, W = 5', '-5 < 3 < 5', ['seen', 'se ve']], ['#13.1~0.7', 'X = 7, W = 5', '7 > 5', ['outside', 'fuera']]], { w: 78 }),
    lines(['#14', 'With a margin: the tip may still be seen', 'Con un margen: la punta puede verse todavía'], ['#15', 'Second test: the distance', 'Segunda prueba: la distancia']),
  ] },
  { id: 'steps', from: '#16', items: [
    kick('Three steps', 'Tres pasos'),
    flow([['a', 16, 50, '#18', ['Empty', 'Vaciar'], { sub: ['counter = 0', 'contador = 0'] }], ['b', 50, 50, '#19', ['Choose', 'Elegir'], { cls: 'accent', sub: ['16384 tests', '16384 pruebas'] }], ['c', 84, 50, '#20', ['Draw', 'Dibujar'], { sub: ['reads the list', 'lee la lista'] }]], [['a', 'b', '#19'], ['b', 'c', '#20', { dot: 'pink' }]], { aspect: 2.8, h: 26 }),
  ] },
  { id: 'see', from: '#22', items: [
    kick('See it', 'Míralo'),
    see('culling', [['#24', 'choose'], ['#25', 'plus'], ['#26', 'plus@1'], ['#26.1', 'select'], ['#27', 'slide']]),
    lines(['#23.1', 'The four numbers come from a buffer', 'Los cuatro números salen de un buffer'], ['#26.2', 'Vertices and Instances: now in the buffer', 'Vertices e Instances: ahora están en el buffer'], ['#27.1', 'The far grass disappears', 'La hierba lejana desaparece'], ['#28.1', 'The image is the same, the work is not', 'La imagen es igual, el trabajo no']),
  ] },
  { id: 'saved', from: '#30', items: [
    kick('Copies that the GPU draws', 'Copias que dibuja la GPU'),
    table('1.6fr 1fr', [['#30', ['no filter', 'sin filtrar'], '16384'], ['#30+0.8', ['only what is seen', 'solo lo que se ve'], '3081'], ['#30+1.6', ['seen and near', 'lo que se ve y está cerca'], '240']], { w: 74 }),
    lines(['#31', 'The order is always the same', 'La orden es siempre la misma'], ['#31.1', 'The compute changes the number', 'El compute cambia el número'], ['#31.3', 'With hundreds of triangles per plant, the saving is large', 'Con cientos de triángulos por planta, se nota mucho']),
  ] },
  { id: 'game', from: '#32', items: [
    kick('In your game', 'En tu juego'),
    { k: 'code', at: '#33', cls: 's-short', code: L(cs('C#', 'Dispatch(emptyList, 1, 1, 1);\nBarrier(arguments);\nDispatch(chooseVisible, 16, 16, 1);\nBarrier(arguments, visible);\nDrawIndirect(drawVisible, arguments);'), cs('C#', 'Dispatch(vaciarLista, 1, 1, 1);\nBarrera(argumentos);\nDispatch(elegirVisibles, 16, 16, 1);\nBarrera(argumentos, visibles);\nDrawIndirect(dibujarVisibles, argumentos);')) },
    lines(['#34', 'Say that the buffer will be used to draw', 'Indica que el buffer se usará para dibujar'], ['#35', 'The shader does not need to know how many there are', 'El shader no necesita saber cuántas hay'], ['#36', 'Indirect dispatch: a compute decides the groups of the next one', 'Dispatch indirecto: un compute decide los grupos del siguiente']),
  ] },
  { id: 'more', from: '#37', items: [
    kick('One step more', 'Un paso más'),
    plane('#38', TOP + 'float w=step(abs(p.x-.05),.24)*step(abs(p.y-.42),.03);vec2 d=q-o;float sh=step(.42,q.y)*step(abs(d.x/d.y*.36-.05),.24);vec3 c=vec3(.045)+vec3(.07,.06,.1)*cone;float near=step(length(q-o),.45);vec3 gr=mix(vec3(.4,.9,.5),mix(vec3(1.,.48,.7),vec3(.77,.64,1.),1.-near),A);c=mix(c,gr,dt*vis*mix(1.-sh,1.,A));c=mix(c,vec3(.75,.6,.5),w*(1.-A));c=mix(c,vec3(1.),step(length(p-o),.02));return raw(c);', { h: 36, params: { A: [0, ['#39', 1, 0.8]] }, cap: [{ at: 0, text: L('Nothing behind the building', 'Nada detrás del edificio') }, { at: '#39', text: L('Close: many triangles. Far: few', 'Cerca: muchos triángulos. Lejos: pocos') }] }),
    say('<b>GPU-driven rendering</b>: whole cities and forests', '<b>GPU-driven rendering</b>: ciudades y bosques enteros', '#40'),
  ] },
  { id: 'try', from: '#42', items: [
    kick('Challenges', 'Retos'),
    plane('#43', TOP + 'float ci=step(.17,length(q-vec2(.3*sin(T),.5+.2*cos(T*.7))));float ne=step(length(q-o),.45);vec3 gr=mix(mix(vec3(.38,.94,.82),vec3(.77,.64,1.),1.-ne),vec3(.4,.9,.5),A);vec3 c=mix(vec3(.05),gr,dt*mix(vis,ci,A));return raw(c);', { h: 34, params: { A: [0, ['#44', 1, 0.6]] }, cap: [{ at: 0, text: L('Two lists', 'Dos listas') }, { at: '#44', text: L('Somebody steps on the grass', 'Alguien pisa la hierba') }] }),
    say('<b>Explain it:</b> why can the processor not ask and then draw?', '<b>Explícalo:</b> ¿por qué el procesador no puede preguntar y luego dibujar?', '#47'),
  ] },
];
