// Stage of "Reading the geometry from a buffer": the vertex goes to get its data, three divisions, two numbers in one.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const CLOTH = 'float hh(vec2 q){return .16*sin(q.x*2.2+T)+.12*sin(q.y*2.8-T*.8+q.x)+.1*sn(vec3(q*1.6,T*.3));}';
const DRAW = 'vec3 ro=vec3(0.,1.25,2.6),rd=normalize(vec3((U-.5)*vec2(1.6,1.)*1.3,-1.4)+vec3(0.,-.55,0.));float t=.6;for(int i=0;i<70;i++){vec3 p=ro+rd*t;float d=p.y-hh(p.xz*1.3);if(d<.003)break;t+=d*.45;if(t>9.)break;}vec3 p=ro+rd*t;vec2 e=vec2(.02,0.);vec2 g=vec2(hh((p.xz+e)*1.3)-hh((p.xz-e)*1.3),hh((p.xz+e.yx)*1.3)-hh((p.xz-e.yx)*1.3))/.04;vec3 n=normalize(vec3(-g.x,1.,-g.y));vec2 l=abs(fract(p.xz*5.)-.5);float w=t*.006;float li=1.-smoothstep(w,w*2.5,.5-max(l.x,l.y));float in1=step(t,8.);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Reading geometry<br>from a buffer', 'Leer la geometría<br>de un buffer') },
    plane('#2', DRAW + 'vec3 c=mix(vec3(.25,.12,.6),vec3(.9,.2,.45),smoothstep(-.3,.3,p.y))*(.3+.8*max(dot(n,normalize(vec3(.5,.8,.3))),0.));c=mix(c,vec3(1.,.8,.55),li*.7);return raw(mix(vec3(.05),c,in1*exp(-t*.12)));', { lib: CLOTH, h: 42, res: 0.75 }),
    lines(['#2', 'A cloth, a terrain, the trail of a sword', 'Una tela, un terreno, la estela de una espada'], ['#2.1', 'A different shape in each image', 'Una forma distinta en cada imagen']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The other way round', 'Al revés'),
    flow([['g', 14, 25, '#4', ['The game', 'El juego']], ['v', 84, 25, '#4~0.5', 'Vertex', { sub: ['receives', 'recibe'] }], ['n', 14, 78, '#5.1', ['A number', 'Un número']], ['w', 50, 78, '#5.1~0.4', 'Vertex', { cls: 'accent' }], ['b', 84, 78, '#5.1~0.8', 'Buffer']], [['g', 'v', '#4~0.5', { label: ['data already read', 'datos ya leídos'], ly: -14 }], ['n', 'w', '#5.1~0.4'], ['w', 'b', '#5.1~0.8', { dot: 'pink' }]], { aspect: 1.9, h: 38 }),
    lines(['#5.2', 'This is <b>vertex pulling</b>', 'Esto es <b>vertex pulling</b>'], ['#5.3', 'The particles already did it', 'Las partículas ya lo hacían']),
    table('2em 1fr', [['#7', '1', ['A compute can write the shape', 'Un compute puede escribir la forma']], ['#8', '2', ['A vertex can read several data', 'Un vértice puede leer varios datos']], ['#9', '3', ['You store the data your way', 'Guardas los datos a tu manera']]], { lit: true }),
  ] },
  { id: 'number', from: '#10', items: [
    kick('From a number to a point', 'De un número a un punto'),
    plane('#11.1', 'vec2 n=vec2(6.,3.),q=U*n*vec2(1.02,1.04)-vec2(.05,.05);vec2 k=floor(q),f=fract(q);k.y=2.-k.y;float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),dg=abs(f.x-f.y)*.7;float in1=step(k.x,5.5)*step(0.,q.x)*step(0.,q.y)*step(q.y,3.);float ln=smoothstep(.03,.015,min(e,dg))*in1;float i=k.x+k.y*6.;float me=step(abs(i-A*8.),.3);vec3 c=vec3(.05)+vec3(.25)*ln;c+=in1*me*mix(vec3(.4,.2,.35),vec3(.15,.4,.35),step(f.x,f.y));vec2 co=vec2(1.,0.);float d=length((f-vec2(1.,0.))*vec2(1.,1.));c=mix(c,vec3(1.),step(d,.09)*step(abs(i-8.),.3)*B);return raw(c);', { h: 28, aspect: 2, params: { A: [0, ['#13.1', 1, 2, 'lin']], B: [0, ['#14', 1, 0.5]] } }),
    table('1.3fr 1fr 1fr', [['#13.1', ['square', 'cuadro'], '1000 / 6', '166'], ['#13.1+0.9', ['corner', 'esquina'], '1000 - 166 × 6', '4'], ['#13.1+1.8', ['column, row', 'columna, fila'], '166 / 127', '39, 1']], { lit: true }),
    lines(['#11', '128 × 128 points, 127 × 127 squares', '128 × 128 puntos, 127 × 127 cuadros'], ['#11.1', 'Each square: two triangles, six vertices', 'Cada cuadro: dos triángulos, seis vértices'], ['#14', 'Corner 4: one to the right and one below: <b>(40, 2)</b>', 'Esquina 4: uno a la derecha y uno abajo: <b>(40, 2)</b>'], ['#15', 'Read six times, stored only once', 'Leído seis veces, guardado una sola']),
  ] },
  { id: 'less', from: '#16', items: [
    kick('Storing less', 'Guardar menos'),
    { k: 'row', items: ['X', 'Y', 'Z', 'nX', 'nY', 'nZ'].map((t, i) => ({ k: 'box', text: t, at: `#17~${i * 0.12}` })) },
    { k: 'row', at: '#19', items: [{ k: 'box', text: 'X' }, { k: 'box', text: 'Y' }, { k: 'box', text: 'Z' }, { k: 'box', cls: 'accent', text: 'nX, nZ', at: '#19~0.4' }] },
    table('1.3fr 1fr', [['#18.2', 'nY', 'sqrt(1 - x² - z²)'], ['#19.1', ['two in one', 'dos en uno'], '1200 + 3000 / 4096'], ['#20', ['whole part, rest', 'parte entera, resto'], ['first, second', 'primero, segundo']]], { lit: true }),
    lines(['#18', 'The normal always measures 1', 'La normal siempre mide 1'], ['#19.1', '4096 values per axis are enough', '4096 valores por eje son suficientes'], ['#21.1', '24 bytes → 16: a third less memory', '24 bytes → 16: un tercio menos de memoria'], ['#21.2', 'And reading memory is what is slow', 'Y leer memoria es lo lento']),
  ] },
  { id: 'shader', from: '#22', items: [
    kick('One weaves, the other draws', 'Uno teje, el otro dibuja'),
    flow([['a', 14, 50, '#24', ['Weave', 'Tejer'], { cls: 'accent', sub: 'compute' }], ['b', 50, 50, '#24~0.5', ['Points', 'Puntos']], ['c', 86, 50, '#24.1', ['Cloth', 'Manto'], { cls: 'accent', sub: '⟦gl_VertexIndex⟧' }]], [['a', 'b', '#24~0.5'], ['b', 'c', '#24.1', { dot: 'pink' }]], { aspect: 2.8, h: 24 }),
    plane('#24', DRAW + 'vec3 c=mix(n*.5+.5,vec3(.4,.15,.5)*(.4+.7*max(dot(n,normalize(vec3(.5,.8,.3))),0.)),A);c=mix(c,vec3(1.,.8,.55),li*A*.8);return raw(mix(vec3(.05),c,in1*exp(-t*.12)));', { lib: CLOTH, h: 34, res: 0.75, params: { A: [0, ['#24.1', 1, 1]] }, cap: [{ at: 0, text: L('normals: comparing nearby heights', 'normales: comparando alturas cercanas') }, { at: '#24.1', text: L('threads of the same width, with ⟦fwidth⟧', 'hilos del mismo ancho, con ⟦fwidth⟧') }] }),
  ] },
  { id: 'see', from: '#26', items: [
    kick('See it', 'Míralo'),
    see('pulling', [['#27', 'choose'], ['#28', 'plus'], ['#29', 'slide'], ['#30', 'type:30000']]),
    lines(['#28', '127 × 127 × 6 = <b>96774</b> vertices', '127 × 127 × 6 = <b>96774</b> vértices'], ['#30.1', 'With 30000, only the first rows', 'Con 30000, solo las primeras filas']),
  ] },
  { id: 'game', from: '#32', items: [
    kick('In a game', 'En un juego'),
    slot(
      plane('#33', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float a=T*2.2,r=length(p),b=mod(a-atan(p.y,p.x),6.2831853);float s=step(.45,r)*step(r,.92)*exp(-b*1.3);vec3 c=mix(vec3(1.,.25,.5),vec3(.5,.7,1.),smoothstep(.45,.92,r))*s*2.;c+=vec3(1.)*step(b,.035)*step(.2,r)*step(r,.95);return c+vec3(.004);', { out: '#34', h: 34 }),
      plane('#34', 'vec3 c=vec3(.04,.05,.07);for(int j=0;j<3;j++){float f=float(j),n=26.+f*14.,x=U.x*n+sin(T+U.x*6.+f)*.5*U.y;for(int i=-1;i<=1;i++){float k=floor(x)+float(i);float h=(.35+.35*az(vec3(k,f,1.)))*(1.1-f*.2);float y=(U.y+.02)/h;float d=abs(x-k-.5-.6*(az(vec3(k,f,2.))-.5)*y*y);c=mix(c,mix(vec3(.05,.2,.12),vec3(.5,.85,.4),y)*(.5+.25*f),step(d,.2*(1.-y))*step(y,1.));}}return raw(c);', { out: '#35', h: 34 }),
      flow([['t', 16, 50, '#35.0', ['Table', 'Tabla'], { sub: '0, 5200, 9800' }], ['b', 62, 50, '#35.0~0.4', ['One huge buffer', 'Un buffer enorme'], { cls: 'accent', sub: ['dragon | jar | sword', 'dragón | vasija | espada'] }]], [['t', 'b', '#35.0~0.4', { dot: 'pink' }]], { at: '#35', aspect: 2, h: 34 })),
    table('1fr 1.3fr', [['#33', ['Trail of a sword', 'Estela de espada'], ['the last 32 positions', 'las últimas 32 posiciones']], ['#34', ['Grass, feathers, hair', 'Césped, plumas, pelo'], ['one point per blade', 'un punto por brizna']], ['#35', ['Many models, one call', 'Muchos modelos, una llamada'], ['modern engines', 'los motores modernos']]], { lit: true }),
  ] },
  { id: 'when', from: '#36', items: [
    kick('With a normal model', 'Con un modelo normal'),
    table('1fr 1.3fr', [['#37', ['With indices', 'Con índices'], ['vertices are used again', 'se reutilizan vértices']], ['#37.1', ['Without indices', 'Sin índices'], ['each corner is calculated', 'se calcula cada esquina']], ['#37.2', ['In your game', 'En tu juego'], ['you can have both', 'puedes tener las dos cosas']]], { lit: true }),
  ] },
  { id: 'try', from: '#38', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#39', '1', ['Turn the cloth into a cylinder', 'Convierte la tela en un cilindro']], ['#40', '2', ['A ribbon that follows a spiral', 'Una cinta que sigue una espiral']], ['#41', '3', ['Store a color too', 'Guarda también un color']]], { lit: true }),
    say('<b>Explain it:</b> from 1000 to (40, 2), with pencil and paper', '<b>Explícalo:</b> de 1000 a (40, 2), con lápiz y papel', '#43'),
  ] },
];
