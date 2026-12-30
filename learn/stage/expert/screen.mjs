// Stage of "Full screen without buffers": three invented vertices, the triangle that covers the screen, centered coordinates.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const TRI = 'vec2 p=(U-.5)*vec2(9.6,6.)+vec2(1.,.9);float box=step(max(abs(p.x),abs(p.y)),1.);float tri=step(-1.,p.x)*step(-1.,p.y)*step(p.x+p.y,2.);float be=smoothstep(.05,.02,abs(max(abs(p.x),abs(p.y))-1.));float te=smoothstep(.05,.02,min(min(abs(p.x+1.)+step(3.05,p.y)+step(p.y,-1.05),abs(p.y+1.)+step(3.05,p.x)+step(p.x,-1.05)),abs(p.x+p.y-2.)*.7+step(p.x,-1.05)+step(p.y,-1.05)));';
const DOTS = 'float d=min(length(p-vec2(-1.)),9.);d=mix(d,min(d,length(p-vec2(3.,-1.))),step(.34,A));d=mix(d,min(d,length(p-vec2(-1.,3.))),step(.67,A));c=mix(c,vec3(1.,.48,.7),step(.02,A)*smoothstep(.16,.12,d));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Full screen<br>without buffers', 'Pantalla completa<br>sin buffers') },
    plane('#2', 'vec2 p=(U-.5)*vec2(1.6,1.);float n=fb(vec3(p*3.,T*.15),5);vec3 c=mix(vec3(.05,.04,.12),vec3(.4,.55,1.),n*n);c+=vec3(1.,.4,.6)*exp(-abs(length(p)-.28)*30.)*.8;return c;', { h: 38, cap: L('an effect of the whole screen', 'un efecto de toda la pantalla') }),
    say('Until now: a rectangle stored in a buffer', 'Hasta ahora: un rectángulo guardado en un buffer', '#2.2'),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The idea', 'La idea'),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['every pixel runs Fragment', 'que cada pixel ejecute Fragment']], ['#5', ['And for that?', '¿Y para eso?'], ['a triangle that covers everything', 'un triángulo que cubra todo']], ['#6', ['Its vertices?', '¿Sus vértices?'], ['they are invented', 'se inventan']]),
    flow([['i', 14, 50, '#6.3', '⟦gl_VertexIndex⟧', { sub: '0, 1, 2' }], ['v', 52, 50, '#6.3~0.4', 'Vertex', { cls: 'accent' }], ['p', 86, 50, '#6.3~0.75', ['Position', 'Posición']]], [['i', 'v', '#6.3~0.4'], ['v', 'p', '#6.3~0.75', { dot: 'pink' }]], { aspect: 3, h: 26 }),
  ] },
  { id: 'triangle', from: '#7', items: [
    plane('#7', TRI + 'vec3 c=vec3(.045,.045,.07)+vec3(.1,.11,.18)*box+vec3(.4,.3,.75)*tri*B*.55*mix(1.,box,C)+vec3(.24,.7,.6)*tri*box*C*.6;c=mix(c,vec3(.95),be);c=mix(c,vec3(.77,.64,1.),te*B*(1.-C*.7));' + DOTS + 'return raw(c);', { h: 44, params: { A: [0, ['#7.1', 1, 2]], B: [0, ['#8', 1, 0.8]], C: [0, ['#8.1', 1, 1]] } }),
    table('1fr 1fr 1fr', [['#7.1', '0', '-1', '-1'], ['#7.1~0.35', '1', '3', '-1'], ['#7.1~0.7', '2', '-1', '3']], { cls: 'mono', w: 60, head: [['vertex', 'vértice'], 'x', 'y'], at: '#7' }),
    lines(['#7', 'The white square is the screen', 'El cuadrado blanco es la pantalla'], ['#8', 'The triangle is bigger than the screen', 'El triángulo es más grande que la pantalla'], ['#8.1', 'The GPU cuts off the rest', 'La GPU recorta lo que sobra']),
  ] },
  { id: 'two', from: '#9', items: [
    kick('Why one and not two?', '¿Por qué uno y no dos?'),
    { k: 'row', items: [
      plane('#9.1', 'vec2 n=vec2(16.),k=floor(U*n),f=fract(U*n);float g=step(.07,f.x)*step(.07,f.y);vec2 q=floor(k*.5);float dg=step(abs(q.x-q.y),.1)*A;vec3 c=mix(vec3(.2,.32,.55),vec3(.3,.25,.6),step(k.x,k.y));c=mix(c,vec3(1.,.42,.42),dg);return raw(c*mix(.35,1.,g));', { w: 38, aspect: 1, params: { A: [0, ['#9.2', 1, 0.8]] }, cap: L('two triangles', 'dos triángulos') }),
      plane('#9.3', 'vec2 n=vec2(16.),k=floor(U*n),f=fract(U*n);float g=step(.07,f.x)*step(.07,f.y);return raw(vec3(.2,.55,.5)*mix(.35,1.,g));', { w: 38, aspect: 1, cap: L('one triangle', 'un triángulo') }) ] },
    lines(['#9.2', 'In red: calculated <b>twice</b>', 'En rojo: calculados <b>dos veces</b>'], ['#9.3', 'With one there is no line', 'Con uno solo no hay línea']),
  ] },
  { id: 'center', from: '#10', items: [
    kick('Comfortable coordinates', 'Coordenadas cómodas'),
    plane('#13', 'float a=1.6;vec2 uv=U,p=(U*2.-1.)*vec2(mix(1.,a,B),1.);vec3 c0=vec3(uv,0.),c1=vec3(.06)+vec3(1.,.3,.5)*max(p.x,0.)*.5+vec3(.3,.9,.8)*max(p.y,0.)*.5;vec2 g=abs(fract(p*2.+.5)-.5)/2.;c1+=smoothstep(.012,.004,min(g.x,g.y))*.25;c1=mix(c1,vec3(1.),smoothstep(.02,.008,abs(length(p)-.6)));return raw(mix(c0,c1,A));', { h: 42, params: { A: [0, ['#13.0~0.5', 1, 1]], B: [0, ['#14', 1, 1.2]] } }),
    lines(['#12', 'Vertex 1 has x = 3. Vertex 2 has y = 3', 'El vértice 1 tiene x = 3. El 2 tiene y = 3'], ['#13', '0, 0 in the center', '0, 0 en el centro'], ['#14', 'Divided by the height, a circle is round', 'Dividido entre la altura, el círculo es redondo'], ['#14.1', 'Without it, it would look oval', 'Sin ella, se vería ovalado']),
  ] },
  { id: 'see', from: '#15', items: [
    kick('See it', 'Míralo'),
    see('screen', [['#19', 'choose'], ['#21', 4]]),
    lines(['#20', 'No Model section: it asks for none', 'Sin sección Model: no pide ninguno'], ['#21', 'Vertices: <b>3</b>', 'Vertices: <b>3</b>'], ['#21.1', 'With 2 there is no triangle', 'Con 2 no hay triángulo'], ['#22', 'The circles stay round', 'Los círculos siguen redondos']),
  ] },
  { id: 'number', from: '#24', items: [
    kick('The vertex number is free data', 'El número de vértice es un dato gratis'),
    plane('#25', 'vec2 p=(U-.5)*vec2(3.2,2.);float m=9.;vec3 c=vec3(.05);float s=A;for(int i=0;i<48;i++){float k=float(i)/48.,a=k*6.2831853;vec2 q0=vec2(cos(a),sin(a))*.7,q1=vec2(k*2.8-1.4,sin(k*9.+T)*.35),q2=vec2(mod(float(i),8.)/7.*2.4-1.2,floor(float(i)/8.)/5.*1.5-.75);vec2 q=mix(mix(q0,q1,clamp(s,0.,1.)),q2,clamp(s-1.,0.,1.));m=min(m,length(p-q));}return raw(c+vec3(1.,.48,.7)*smoothstep(.045,.03,m));', { h: 42, params: { A: [0, ['#25.1~0.4', 1, 1.2], ['#25.1~0.7', 2, 1.2]] }, cap: L('48 numbers, any position', '48 números, cualquier posición') }),
    lines(['#25.2', 'Chapters 16 and 19: thousands of objects', 'Capítulos 16 y 19: miles de objetos'], ['#27', 'In your engine: ⟦Draw(3)⟧', 'En tu motor: ⟦Draw(3)⟧']),
  ] },
  { id: 'try', from: '#28', items: [
    kick('Challenges', 'Retos'),
    plane('#29', 'vec2 p=(U-.5)*vec2(3.2,2.);vec3 c=vec3(.05);float a=atan(p.y,p.x),r=length(p);float sq=step(max(abs(p.x),abs(p.y)),.6),ci=step(r,.75);vec3 s=mix(vec3(.77,.64,1.),vec3(.38,.94,.82),step(p.x,p.y))*sq,w=mix(vec3(1.,.48,.7),vec3(.6,.25,.45),step(.5,fract(a/6.2831853*16.)))*ci;return raw(c+mix(s,w,A)*.8);', { h: 40, params: { A: [0, ['#30', 1, 1]] }, cap: [{ at: 0, text: L('6 vertices', '6 vértices') }, { at: '#30', text: L('32 triangles', '32 triángulos') }] }),
    lines(['#29.1', 'First, the table of six pairs', 'Primero, la tabla con seis pares'], ['#30.1', 'Which vertices are in the center?', '¿Qué vértices están en el centro?'], ['#31', '0, 0 in the corner: what is it for?', '0, 0 en la esquina: ¿para qué sirve?'], ['#33', '<b>Explain it:</b> why up to 3?', '<b>Explícalo:</b> ¿por qué hasta 3?']),
  ] },
];
