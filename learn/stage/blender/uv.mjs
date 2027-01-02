// Stage of "UVs": the point that goes from the image to the face, a stretched grid that becomes square, the turn of each point of a page, and the two books.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// Left: the image (a grid with its point at A, B). Right: the same image on a tilted face, with the same point.
const pair = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);for(int i=0;i<2;i++){vec2 c=vec2(i==0?-.42:.38,0.);vec2 q=p-c;if(i==1){q.y-=q.x*.35;q.x/=.72;}q/=.62;vec2 v=q+.5;float d=max(abs(q.x),abs(q.y));float s=smoothstep(.5,.492,d);vec2 g=floor(v*6.);float h=mod(g.x+g.y,2.);vec3 c3=mix(vec3(.16+.6*v.x,.18+.5*v.y,.42),vec3(.3+.6*v.x,.3+.5*v.y,.6),h);k=mix(k,c3,s);float r=length((v-vec2(A,B))*vec2(i==1?.72:1.,1.));k=mix(k,vec3(1.),smoothstep(.045,.037,r)*s);k=mix(k,vec3(.95,.2,.45),smoothstep(.03,.022,r)*s);}return raw(k);';
// A face with a grid: A is how much it is stretched, B mirrors it.
const grid = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p/vec2(1.3,.72);float s=smoothstep(.5,.494,max(abs(q.x),abs(q.y)));vec2 v=(q+.5)*vec2(mix(9.03,3.,A),5.);vec2 g=floor(v),f=fract(v);float h=mod(g.x+g.y,2.);vec3 c=mix(vec3(.2,.34,.62),vec3(.42,.6,.9),h);c=mix(c,vec3(.95,.3,.5),.25*g.y/5.);float l=max(step(.32,f.x)*step(f.x,.44)*step(.2,f.y)*step(f.y,.8),step(.32,f.x)*step(f.x,.7)*max(step(.68,f.y)*step(f.y,.8),step(.44,f.y)*step(f.y,.55)*step(f.x,.62)));c=mix(c,vec3(.97),l);return raw(mix(k,c,s));';
// The two pages seen from above. A is the progress, B shows the cells.
const turns = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p/vec2(1.36,.86)+.5;float s=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);float r=step(.5,q.x);vec2 v=vec2(fract(q.x*2.),1.-q.y);vec2 h=(v-vec2(.12,.1))/vec2(.76,.8);float d=step(0.,h.x)*step(h.x,1.)*step(0.,h.y)*step(h.y,1.);vec2 n=vec2(14.,9.);vec2 g=floor(h*n),f=fract(h*n);vec2 z=g+vec2(r*40.,0.);float a=fract(sin(dot(z,vec2(127.1,311.7)))*4375.5),b=fract(sin(dot(z+3.,vec2(127.1,311.7)))*4375.5);float m=max(smoothstep(.16,.08,abs(f.x-.3-.3*a))*step(.15,f.y)*step(f.y,.85),smoothstep(.14,.07,abs(f.y-.25-.5*b))*step(.15,f.x)*step(f.x,.85))*step(.14,b);float o=(r+(g.y+h.x)/n.y)*.5,t=A*1.12,w=step(o,t),e=w*smoothstep(.11,0.,t-o);vec3 c=vec3(.72,.63,.46)*(.6+.4*smoothstep(0.,.1,abs(q.x-.5)));float ln=max(step(.94,f.x),step(.94,f.y));c=mix(c,vec3(.75,.2,.4),B*ln*d*.7);c=mix(c,vec3(.12,.07,.04),m*w*d*(1.-e));c=mix(c,vec3(.2,.75,1.),m*e*d);return raw(mix(k,c,s));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('UVs', 'UV') },
    pic('open-book-shader', '#1'),
    lines(['#2.1', 'A flat drawing, a book with depth', 'Un dibujo plano, un libro con fondo'], ['#2.3', 'Which point goes where?', '¿Qué punto va en cada sitio?'], ['#3.1', 'Two books: closed and open', 'Dos libros: cerrado y abierto']),
  ] },
  { id: 'what', from: '#5', items: [
    kick('Two more numbers', 'Dos números más'),
    plane('#5', pair, { h: 32, params: { A: [.1, ['#6.2', .9, 1.4], ['#7', .5, 1]], B: [.1, ['#6.2~0.6', .9, 1.2], ['#7', .5, 1]] } }),
    table('1fr 2fr', [['#6', 'X, Y, Z', ['its place in space', 'su sitio en el espacio']], ['#6.1', 'U, V', ['its place in the image', 'su sitio en la imagen']]], { lit: true }),
    lines(['#6.2', 'U to the right, V up', 'U a la derecha, V hacia arriba'], ['#7.1', 'The image can change size', 'La imagen puede cambiar de tamaño'], ['#8.3', 'One UV in each corner of each face', 'Una UV en cada esquina de cada cara']),
  ] },
  { id: 'closed', from: '#9', items: [
    kick('The closed book', 'El libro cerrado'),
    act('c11-closed', [['#9', 0], ['#11', 'add'], ['#12', 'three'], ['#13', 'inset'], ['#14', 'spine'], ['#15', 'end']]),
    table('1fr 2fr', [['#11', ['size', 'medidas'], '0.15 · 0.22 · 0.04'], ['#13', 'Inset', '0.003 · -0.004'], ['#14', 'Bevel', ['0.012 · 4 segments', '0.012 · 4 segmentos']]], { lit: true }),
    lines(['#12.3', 'The spine is not selected', 'El lomo no se elige'], ['#13.2', 'The pages, 4 mm inside', 'Las hojas, 4 mm hacia dentro'], ['#17.2', 'Negative: inward', 'Negativo: hacia dentro']),
  ] },
  { id: 'grid', from: '#18', items: [
    kick('See the UVs', 'Ver las UV'),
    slot(
      act('c11-grid', [['#18', 0], ['#20', 'material'], ['#21', 'image'], ['#22', 'new'], ['#22~0.8', 'look']], { out: '#25' }),
      plane('#25', grid, { h: 34, params: { A: [1], B: [0] } })),
    table('1.5fr 1.2fr', [['#25', ['square?', '¿cuadrados?'], ['no: stretched', 'no: estirados']], ['#26', ['the same size?', '¿igual de grandes?'], 'no'], ['#27', ['can you read it?', '¿se lee?'], ['look at the letters', 'mira las letras']]], { lit: true }),
    lines(['#21', 'Base Color: Image Texture', 'Base Color: Image Texture'], ['#22.1', 'Generated Type: Color Grid', 'Generated Type: Color Grid'], ['#24', 'Three questions', 'Tres preguntas'], ['#28.1', 'New shape, same old UVs', 'Forma nueva, las UV de antes']),
  ] },
  { id: 'seams', from: '#29', items: [
    kick('Where to cut', 'Dónde cortar'),
    act('c11-seams', [['#29', 0], ['#32', 'space'], ['#33', 'sharp'], ['#34', 'seam'], ['#35', 'unwrap'], ['#36', 'see']]),
    table('1.2fr 1.8fr', [['#30.3', 'seams', ['the edges you cut', 'las aristas que cortas']], ['#30.4', ['island', 'isla'], ['each loose piece', 'cada trozo suelto']], ['#35', 'U', 'Unwrap Angle Based']], { lit: true }),
    lines(['#31', 'The cover stays in one piece', 'La tapa queda en una pieza'], ['#33.1', 'F3: select sharp edges', 'F3: select sharp edges'], ['#34', 'F3: mark seam', 'F3: mark seam'], ['#36', 'Z and 2: see the material', 'Z y 2: ver el material'], ['#38.1', 'Less than 30 degrees: no cut', 'Menos de 30 grados: sin corte'], ['#39', 'Square, and all the same size', 'Cuadrados, y todos iguales']),
  ] },
  { id: 'pack', from: '#40', items: [
    kick('Arrange the islands', 'Ordenar las islas'),
    act('c11-pack', [['#40', 0], ['#42', 'turn'], ['#43', 'pack'], ['#44', 'box'], ['#44.1', 'go'], ['#46', 'look']]),
    table('1fr 1.8fr', [['#42.1', 'R', ['-90: letters upright', '-90: letras derechas']], ['#43', 'F3', 'pack islands'], ['#44', 'Margin', '0.01']], { lit: true }),
    lines(['#46.1', 'From far away, colors mix', 'De lejos, los colores se mezclan'], ['#46.3', 'About 4 pixels between islands', 'Unos 4 píxeles entre islas'], ['#47', 'Without Rotate: easier to paint', 'Sin Rotate: más fácil de pintar']),
  ] },
  { id: 'density', from: '#48', items: [
    kick('Pixels for each centimeter', 'Píxeles por centímetro'),
    plane('#48', grid, { h: 30, params: { A: [.95, ['#49', 0, 1.6]], B: [0] } }),
    table('1.4fr 1.4fr', [['#49', ['cover', 'tapa'], ['22 cm · 0.665 of the image', '22 cm · 0.665 de la imagen']], ['#49.1', '0.665 × 1024', '681 px'], ['#49.2', '681 / 22', ['31 per cm', '31 por cm']]], { lit: true }),
    lines(['#50.1', 'How close will you see it?', '¿Cómo de cerca se ve?'], ['#50.2', 'Objects together, similar density', 'Objetos juntos, densidad parecida']),
  ] },
  { id: 'open', from: '#51', items: [
    kick('The open book', 'El libro abierto'),
    slot(
      act('c11-open', [['#51', 0], ['#53', 'add'], ['#54', 'cut'], ['#55', 'shape'], ['#56', 'crease'], ['#57', 'inner']], { out: '#59' }),
      act('c11-cover', [['#59', 'mirror'], ['#59~0.5', 'subd'], ['#60', 'cover'], ['#60.1', 'bevel']], { at: '#59' })),
    table('1.2fr 1.6fr', [['#53.1', ['half the pages', 'media página'], '0.2 · 0.28 · 0.03'], ['#54.1', 'Ctrl + R', ['4 cuts', '4 cortes']], ['#55.1', ['lower 3 edges', 'bajar 3 aristas'], '-0.022 · -0.005 · -0.012'], ['#60', ['cover', 'tapa'], '0.425 · 0.3 · 0.006']], { lit: true }),
    lines(['#52.1', 'Mirror makes the other half', 'Mirror hace la otra mitad'], ['#56', 'Shift + E: edges that stay hard', 'Shift + E: aristas que siguen duras'], ['#59', 'Mirror and Subdivision Surface', 'Mirror y Subdivision Surface']),
  ] },
  { id: 'pages', from: '#62', items: [
    kick('Look from above and copy', 'Mirar desde arriba y copiar'),
    act('c11-pages', [['#62', 0], ['#65', 'space'], ['#66', 'top'], ['#67', 'project'], ['#68', 'wrong'], ['#70', 'apply'], ['#71', 'again'], ['#73', 'right']]),
    table('1.2fr 1.7fr', [['#63.2', 'U', ['0 to 1, the whole book', 'de 0 a 1, todo el libro']], ['#67', 'F3', 'project from view bounds'], ['#70.1', 'Mirror', ['Ctrl + A: apply', 'Ctrl + A: aplicar']]], { lit: true }),
    lines(['#64.2', 'No seams: project', 'Sin costuras: proyectar'], ['#69', 'The left page is backward', 'La página izquierda, al revés'], ['#73.1', 'No text: mirroring is fine', 'Sin texto: se puede reflejar'], ['#74.2', 'It looks shorter near the center', 'Cerca del centro se ve más corta'], ['#75.2', 'Edges: U from 0.375 to 0.625', 'Cantos: U de 0.375 a 0.625']),
  ] },
  { id: 'paint', from: '#76', items: [
    kick('Paint only some faces', 'Pintar solo unas caras'),
    act('c11-paint', [['#76', 0], ['#78', 'clean'], ['#79', 'edges'], ['#80', 'mask'], ['#80.2', 'pages'], ['#81', 'cover'], ['#82', 'join']]),
    table('1.3fr 1fr', [['#79', ['edges', 'cantos'], 'FF0000'], ['#80.2', ['pages', 'páginas'], '00FF00'], ['#81', ['cover', 'tapa'], '000000']], { lit: true }),
    lines(['#78.1', 'Without the grid: a lighter file', 'Sin la cuadrícula: pesa menos'], ['#80', '1: the paint mask', '1: la máscara de pintura'], ['#82', 'Convert, join and export', 'Convertir, unir y exportar']),
  ] },
  { id: 'writes', from: '#84', items: [
    kick('A book that writes itself', 'Un libro que se escribe solo'),
    plane('#84', turns, { h: 36, params: { A: [1, ['#86', 1, .3], ['#88', 0, .6], ['#88.1', 1, 5], ['#90', .55, 1.5]], B: [0, ['#86.1', 1, .8], ['#89', 0, .8]] } }),
    table('1.1fr 1.8fr', [['#86.1', ['where', 'dónde'], ['rows and columns', 'filas y columnas']], ['#87.1', ['each sign', 'cada signo'], ['3 strokes and a random number', '3 trazos y un número al azar']], ['#88.1', ['when', 'cuándo'], ['each point has its turn', 'cada punto tiene su turno']], ['#89.1', ['it glows', 'brilla'], ['if its turn has just passed', 'si su turno acaba de pasar']]], { lit: true }),
    lines(['#85.2', 'It glows, then stays as ink', 'Brilla y después es tinta'], ['#88.3', 'Progress past its turn: written', 'Avance mayor que su turno: escrito'], ['#90.1', 'In the .glb, V starts at the top', 'En el .glb, V empieza arriba']),
  ] },
  { id: 'code', from: '#91', items: [
    kick('Read it in parts', 'Léelo por partes'),
    code('#91', ['Book.cs', 'float order = (right + (cell.Y + area.X) / Lines) * 0.5f;\nfloat written = step(order, progress);\nfloat recent = written * smoothstep(0.11f, 0f, progress - order);'], ['Libro.cs', 'float orden = (derecha + (casilla.Y + hoja.X) / Lineas) * 0.5f;\nfloat escrito = step(orden, avance);\nfloat reciente = escrito * smoothstep(0.11f, 0f, avance - orden);']),
    plane('#91', turns, { h: 30, params: { A: [.3, ['#92', .9, 5]], B: [0] } }),
    lines(['#92', 'Page, row and place in the row', 'Página, fila y sitio en la fila'], ['#93.1', 'For a text you can read: an image', 'Para un texto que se lea: una imagen']),
  ] },
  { id: 'see', from: '#94', items: [
    kick('Look at it', 'Míralo'),
    hub('book', [['#94', 0], ['#95', 'drop'], ['#96', 'uv'], ['#96.3', 'click@1'], ['#97', 'slide'], ['#97~0.5', 'slide@1'], ['#98', 'slide@2'], ['#99', 'tint'], ['#99~0.6', 'slide@3']]),
    lines(['#95', 'Drag open-book.glb', 'Arrastra open-book.glb'], ['#96.1', 'Red is U, green is V', 'El rojo es U, el verde es V'], ['#97', 'You decide the progress', 'El avance lo decides tú'], ['#98', 'More lines, or fewer', 'Más líneas, o menos'], ['#99', 'Another magic', 'Otra magia']),
  ] },
  { id: 'try', from: '#101', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('open-book-shader', '#101'),
    lines(['#103', 'Erase the text in the same order', 'Borra el texto en el mismo orden'], ['#104', 'A bigger title', 'Un título más grande'], ['#105', 'Open the lantern flat', 'Abre el farol en plano'], ['#106', 'A circle of light that grows', 'Un círculo de luz que crece'], ['#115', 'Stretched and backward: why?', 'Estirado y al revés: ¿por qué?']),
  ] },
];
