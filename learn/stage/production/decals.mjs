// Stage of "Decals": the box that paints what it has inside, the point behind each pixel, inside or outside, the tilted box, the circle made of distances, and the relief made with two lights.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
// The ground seen from the side: g is its height at p.x.
const SIDE = 'vec2 p=vec2(U.x*1.6,U.y);float g=.33+.05*sin(p.x*4.6+.4)+.018*sin(p.x*13.);vec3 c=mix(vec3(.2,.25,.36),vec3(.13,.16,.25),U.y);c=p.y<g?mix(vec3(.17,.2,.13),vec3(.36,.44,.24),smoothstep(.1,0.,g-p.y)):c;';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Decals', 'Decals') },
    { k: 'img', src: PIC + 'decals.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'The texture repeats over the island', 'La textura se repite por la isla'], ['#2.3', 'A flat square does not follow the relief', 'Un cuadrado plano no sigue el relieve'], ['#3', 'An image projected on the ground', 'Una imagen proyectada en el suelo'], ['#6', 'Where do you paint?', '¿Dónde se pinta?'], ['#7', 'Which point is in each pixel?', '¿Qué punto hay en cada pixel?'], ['#8', 'Where in the drawing?', '¿En qué lugar del dibujo?'], ['#9', 'What do you paint?', '¿Qué se pinta?']),
  ] },
  { id: 'box', from: '#10', items: [
    kick('A box that paints what it has inside', 'Una caja que pinta lo que tiene dentro'),
    plane('#11', SIDE + 'vec2 q=abs(p-vec2(.8,.33));vec2 b=q-vec2(.3,.17);float d=max(b.x,b.y);c+=vec3(.05,.07,.12)*step(d,0.)*A*(1.-.6*B);c=mix(c,vec3(.6,.72,1.),smoothstep(.006,.003,abs(d))*A);float s=step(d,0.)*smoothstep(.014,.009,abs(p.y-g));c=mix(c,vec3(.35,.85,1.),s*B);return raw(c);', { h: 32, params: { A: [0, ['#11~0.2', 1, 0.7]], B: [0, ['#14', 1, 0.8]] } }),
    table('2em 1fr', [['#12', '1', ['Which point does the pixel show?', '¿Qué punto se ve en el pixel?']], ['#13', '2', ['Is it inside the box?', '¿Está dentro de la caja?']], ['#14', '3', ['Inside: paint it', 'Dentro: píntalo']]], { lit: true }),
    lines(['#11.1', 'The walls are not drawn', 'Las paredes no se dibujan'], ['#14.1', 'Outside: nothing', 'Fuera: nada']),
  ] },
  { id: 'see-box', from: '#16', items: [
    kick('Inside, in color', 'Lo de dentro, en color'),
    { k: 'img', src: PIC + 'caja.jpg', w: 94, at: '#16' },
  ] },
  { id: 'corners', from: '#17', items: [
    kick('A box without a model', 'Una caja sin modelo'),
    table('1.4fr 1fr', [['#18', ['faces', 'caras'], '6'], ['#18.1', ['triangles in each one', 'triángulos en cada una'], '2'], ['#18.1~0.5', ['vertices in each one', 'vértices en cada uno'], '3'], ['#18.2', ['in total', 'en total'], '36']], { lit: true }),
    table('1fr 1fr 1fr', [['#19.3', '0', '0', '0'], ['#19.3~0.3', '7', '1', '1'], ['#19.3~0.6', '35', '5', '5']], { head: [['vertex', 'vértice'], ['face', 'cara'], ['which', 'cuál']] }),
  ] },
  { id: 'point', from: '#20', items: [
    kick('The point that the pixel shows', 'El punto que se ve en el pixel'),
    plane('#21', SIDE + 'vec2 o=vec2(.2,.82),e=vec2(1.02,.33);e.y=.33+.05*sin(e.x*4.6+.4)+.018*sin(e.x*13.);vec2 n=normalize(e-o),w=p-o;float t=clamp(dot(w,n),0.,length(e-o)*B);float d=length(w-n*t);c=mix(c,vec3(1.,.75,.35),smoothstep(.007,.003,d)*step(.01,B));vec2 b=abs(p-vec2(.95,.33))-vec2(.26,.16);float x=max(b.x,b.y);c=mix(c,vec3(.6,.72,1.),smoothstep(.006,.003,abs(x)));c=mix(c,vec3(1.,.5,.65),smoothstep(.034,.028,length(w)));c=mix(c,vec3(.35,.9,1.),smoothstep(.03,.024,length(p-e))*smoothstep(.95,1.,B));return raw(c);', { h: 32, params: { B: [0, ['#22.1', .62, 1.2], ['#22.2', 1, 1]] } }),
    table('1.5fr 1fr 1fr 1fr', [['#23.1', ['camera', 'cámara'], '0', '1', '0'], ['#23.1~0.4', ['direction × 1.5', 'dirección × 1.5'], '0', '-0.9', '1.2'], ['#23.1~0.75', ['point', 'punto'], '0', '0.1', '1.2']], { lit: true, head: ['', 'X', 'Y', 'Z'] }),
    lines(['#21.1', 'I need the position of the ground', 'Necesito la posición del suelo'], ['#22', 'The camera', 'La cámara'], ['#22.1', 'The direction', 'La dirección'], ['#22.2', 'The distance: the fourth number', 'La distancia: el cuarto número']),
  ] },
  { id: 'inside', from: '#24', items: [
    kick('Inside or outside', 'Dentro o fuera'),
    plane('#25', 'vec2 p=(U-.5)*vec2(3.2,2.);float d=max(abs(p.x),abs(p.y))-.8;vec3 c=vec3(.1,.12,.18);c=mix(c,vec3(.16,.24,.36),step(d,0.));c=mix(c,vec3(.6,.72,1.),smoothstep(.014,.007,abs(d)));c=mix(c,vec3(.4,.46,.6),smoothstep(.01,.005,min(abs(p.x),abs(p.y)))*step(d,0.));vec2 q=vec2(A*.8,.25);c=mix(c,A>1.?vec3(1.,.4,.45):vec3(.35,.95,.8),smoothstep(.075,.06,length(p-q)));return raw(c);', { h: 28, params: { A: [0, ['#25.3', .5, 1], ['#26', 1, .8], ['#26~0.6', 1.5, .8]] } }),
    table('1fr 1fr 1.3fr', [['#25.4', '0', '0', ['center', 'centro']], ['#25.4~0.5', '0.08', '0.5', ['halfway', 'a mitad']], ['#26', '0.16', '1', ['wall', 'pared']], ['#26~0.6', '0.24', '1.5', ['outside', 'fuera']]], { lit: true, head: [['distance', 'distancia'], '÷ 0.16', ''] }),
    lines(['#27', 'Between -1 and 1: inside', 'Entre -1 y 1: dentro'], ['#27.1', 'The largest of the three is enough', 'Basta con el mayor de los tres'], ['#28', 'Two of them are the place in the drawing', 'Dos de ellos son el lugar en el dibujo']),
  ] },
  { id: 'slope', from: '#29', items: [
    kick('On a slope', 'En una cuesta'),
    plane('#30', 'vec2 p=vec2(U.x*1.6,U.y);float g=.42+(p.x-.8)*.55;vec3 c=mix(vec3(.2,.25,.36),vec3(.13,.16,.25),U.y);c=p.y<g?mix(vec3(.17,.2,.13),vec3(.36,.44,.24),smoothstep(.12,0.,g-p.y)):c;float a=A*.503,s=sin(a),k=cos(a);vec2 r=p-vec2(.8,.42);r=vec2(r.x*k+r.y*s,r.y*k-r.x*s);vec2 b=abs(r)-vec2(.36,.09);float d=max(b.x,b.y);c=mix(c,vec3(.6,.72,1.),smoothstep(.006,.003,abs(d)));c=mix(c,vec3(.35,.85,1.),step(d,0.)*smoothstep(.02,.014,abs(p.y-g)));return raw(c);', { h: 30, params: { A: [0, ['#32.3', 1, 1.5]] } }),
    need(['#32.1', ['What do I need?', '¿Qué necesito?'], ['the tilt of the ground', 'la inclinación del suelo']], ['#32.3', ['And for that?', '¿Y para eso?'], ['the stored normal', 'la normal guardada']]),
    lines(['#30.1', 'The drawing is cut', 'El dibujo queda cortado'], ['#33', 'Height to place it, normal to tilt it', 'Altura para ponerla, normal para inclinarla'], ['#35', 'A vertical wall stretches the drawing', 'Una pared vertical estira el dibujo'], ['#35.2', 'There, it disappears little by little', 'Ahí, desaparece poco a poco'], ['#37', '<b>Decal.cs</b>', '<b>Decal.cs</b>'], ['#38.2', 'The classes that inherit decide what to paint', 'Las clases que heredan deciden qué se pinta']),
  ] },
  { id: 'circle', from: '#39', items: [
    kick('A magic circle', 'Un círculo de magia'),
    plane('#40', 'vec2 p=(U-.5)*vec2(3.5,2.2);float r=length(p);float an=atan(p.y,p.x)/6.2831853+.5;float d=abs(r-.93);float l=smoothstep(.018,.006,d)+exp(d*-30.)*.3;d=abs(r-.58);l+=(smoothstep(.018,.006,d)+exp(d*-30.)*.3)*B;float cs=cos(T*.3),sn=sin(T*.3);vec2 q=vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs);float t1=abs(max(q.y,abs(q.x)*.866-q.y*.5)-.27),t2=abs(max(-q.y,abs(q.x)*.866+q.y*.5)-.27);l+=(smoothstep(.018,.006,min(t1,t2))+exp(min(t1,t2)*-30.)*.3)*B*step(r,.59);float ce=fract(an+T*.01)*24.,i=floor(ce);float h=fract(sin(i*91.7)*4375.5);vec2 s=vec2(fract(ce)-.5,(r-.76)/.2);float m=smoothstep(.11,.04,abs(s.x+(h-.5)*.4))+smoothstep(.11,.04,abs(s.y-s.x*(h>.5?1.2:-1.2)))*step(abs(s.x),.3);l+=min(m,1.)*smoothstep(.42,.36,abs(s.y))*C;float w=fract(T*.4);l*=1.+smoothstep(.14,0.,abs(r-w))*(1.-w)*1.6*A;l*=smoothstep(D*1.15,D*1.15-.1,r);vec3 c=vec3(.07,.09,.14)+vec3(.25,.75,1.)*l+l*l*.12;return raw(c);', { h: 36, params: { B: [0, ['#43', 1, 0.8]], C: [0, ['#44', 1, 0.8]], D: [1, ['#45', 0.05, 0.6], ['#45.1', 1, 1.3]], A: [0, ['#46', 1, 0.5]] } }),
    table('1fr 1fr 1fr', [['#41.2', '0.93', '0', ['the line', 'la línea']], ['#41.3', '0.90', '-0.03', ['a little', 'poca']], ['#41.3~0.5', '0.70', '-0.23', ['none', 'ninguna']]], { lit: true, head: [['distance', 'distancia'], '- 0.93', ['light', 'luz']] }),
    lines(['#40', 'No images: only distances', 'Sin imágenes: solo distancias'], ['#43', 'Two triangles', 'Dos triángulos'], ['#44', '24 cells', '24 casillas'], ['#45', 'The charge', 'La carga'], ['#46', 'The wave', 'La onda'], ['#47', 'The color is added: it is light', 'El color se suma: es luz'], ['#48', '<b>MagicCircle.cs</b>', '<b>CirculoMagico.cs</b>']),
  ] },
  { id: 'burn', from: '#49', items: [
    kick('The mark of an impact', 'La marca de un golpe'),
    { k: 'img', src: PIC + 'marcas.jpg', w: 94, at: '#50' },
    table('1fr 1.2fr .7fr', [['#50.3', ['add', 'sumar'], '0.4 + 0.5', '0.9'], ['#50.3~0.35', ['multiply', 'multiplicar'], '0.4 × 0.07', '0.03'], ['#50.3~0.7', ['mix', 'mezclar'], 'mix(0.4, 0.8, 1)', '0.8']], { lit: true }),
    lines(['#50.1', 'It removes light', 'Quita luz'], ['#50.2', 'Multiply by a small number', 'Multiplicar por un número pequeño']),
  ] },
  { id: 'relief', from: '#52', items: [
    kick('A relief without changing the ground', 'Un relieve sin cambiar el suelo'),
    plane('#53', 'vec2 p=(U-.5)*vec2(3.2,2.);float r=length(p);vec3 g=mix(vec3(.3,.4,.2),vec3(.4,.5,.26),.5+.5*sin(p.x*9.+sin(p.y*7.)*2.));float sl=smoothstep(.75,.45,r)*smoothstep(0.,.35,r)-.5*smoothstep(.95,.8,r)*smoothstep(.65,.8,r);vec2 n=p/max(r,.001);float k=1.+dot(n,normalize(vec2(.8,-.6)))*sl*.75*A;vec3 c=g*k;c=mix(c,c*.12,smoothstep(.85,.3,r+.06*sin(atan(p.y,p.x)*7.))*B);float cr=abs(sin(p.x*5.+sin(p.y*4.)*1.4)*.5+sin(p.y*6.+p.x*2.)*.5);float f=smoothstep(.09,.0,cr)*smoothstep(.7,.2,r)*C;c+=vec3(1.4,.4,.06)*f*(.75+.25*sin(T*2.+p.x*5.));return raw(c);', { h: 30, params: { A: [0, ['#54.4', 1, 1.4]], B: [0, ['#55.1', 1, 1.6]], C: [0, ['#58.2', 1, 1]] } }),
    table('1.4fr .7fr .7fr .7fr', [['#54.4', ['faces the sun', 'mira al sol'], '0.8', '1.2', '× 1.5'], ['#54.4~0.35', ['no dent', 'sin hueco'], '0.8', '0.8', '× 1'], ['#54.4~0.7', ['faces away', 'de espaldas'], '0.8', '0.4', '× 0.5']], { lit: true, head: ['', ['before', 'antes'], ['now', 'ahora'], ['change', 'cambio']] }),
    lines(['#53.1', 'The light is already calculated', 'La luz ya está calculada'], ['#54.3', 'How much does it change?', '¿Cuánto cambia?'], ['#55', 'Multiply the color by the change', 'Multiplica el color por el cambio'], ['#56', 'The normal comes from a height', 'La normal sale de una altura'], ['#58', 'The cracks: ridges of a noise', 'Las grietas: crestas de un ruido'], ['#58.3', 'The fire is added at the end', 'El fuego se suma al final']),
  ] },
  { id: 'many', from: '#59', items: [
    kick('Many marks in a single pass', 'Muchas marcas en un solo pase'),
    plane('#60', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.27,.35,.18),vec3(.34,.43,.23),.5+.5*sin(p.x*17.+sin(p.y*13.)*2.));for(int i=0;i<9;i++){float f=float(i);vec2 o=vec2(.2+.6*mod(f,3.),.18+.32*floor(f/3.))+.07*vec2(sin(f*7.3),cos(f*5.1));float z=.07+.05*fract(sin(f*37.7)*91.3);float s=step(f+.5,A);float a=f*1.7;vec2 r=p-o;r=vec2(r.x*cos(a)-r.y*sin(a),r.x*sin(a)+r.y*cos(a));float l=length(r)/z;c=mix(c,c*.12,smoothstep(1.,.35,l)*s);float k=abs(sin(r.x*46.+sin(r.y*38.)*1.3)*.5+sin(r.y*55.+r.x*20.)*.5);c+=vec3(1.3,.38,.06)*smoothstep(.12,0.,k)*smoothstep(.8,.2,l)*s;}return raw(c);', { h: 32, params: { A: [1, ['#60.2', 9, 2.2]] } }),
    table('1fr 1fr', [['#60.3', ['which', 'cual'], ['place', 'lugar']], ['#60.3~0.3', '', ['size', 'medida']], ['#60.3~0.6', '', ['turn', 'giro']]]),
    lines(['#60', 'One more box for each impact', 'Una caja más por cada golpe'], ['#60.1', 'A single pass', 'Un solo pase'], ['#61', 'In your game: a list', 'En tu juego: una lista'], ['#61.2', 'When it is full, the oldest one goes', 'Al llenarse, se va la más antigua'], ['#62', '<b>Scorch.cs</b>', '<b>Quemadura.cs</b>']),
  ] },
  { id: 'see', from: '#63', items: [
    kick('See it', 'Míralo'),
    watch('decals', [['#65', 'plus'], ['#66', 'type:36'], ['#67', 'select@1'], ['#68', 'slide'], ['#69', 'slide@2'], ['#69.1', 'slide@3'], ['#70', 'slide@4'], ['#71', 'plus@1'], ['#72', 'slide@5']]),
    lines(['#64', 'A day without rain', 'Un día sin lluvia'], ['#65', 'The circle, before the fog', 'El círculo, antes de la niebla'], ['#66', '<b>Vertices: 36</b>', '<b>Vertices: 36</b>'], ['#67', 'The stored height', 'La altura guardada'], ['#68', '<b>View: 1</b>', '<b>Vista: 1</b>'], ['#69', 'It follows the shape of the ground', 'Sigue la forma del suelo'], ['#70', 'The charge', 'La carga'], ['#71', 'The burns', 'Las quemaduras'], ['#71.1', '<b>Instances: 9</b>', '<b>Instances: 9</b>'], ['#72', 'Scatter and heat', 'Esparcir y calor']),
  ] },
  { id: 'order', from: '#74', items: [
    kick('The order', 'El orden'),
    table('2em 1fr', [['#74.1', '1', ['the ground', 'el suelo']], ['#74.1~0.5', '2', ['the decals', 'los decals']], ['#74.2', '3', ['the fog', 'la niebla']]], { lit: true }),
  ] },
  { id: 'cost', from: '#75', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#76.1', ['200 circles', '200 círculos'], '8 ms'], ['#76.1~0.6', ['360 burns', '360 quemaduras'], '10 ms']], { lit: true }),
    lines(['#76', 'Only the pixels of its box', 'Solo los pixels de su caja'], ['#77.1', 'The box, as large as the drawing', 'La caja, tan grande como el dibujo'], ['#79', 'It also paints what walks over it', 'También pinta a quien pase por encima'], ['#79.1', 'Decals before the characters', 'Los decals, antes que los personajes']),
  ] },
  { id: 'try', from: '#80', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#81', '1', ['Marks that cool down', 'Marcas que se enfrían']], ['#82', '2', ['A cone attack area', 'Una zona de ataque en cono']], ['#83', '3', ['Footprints in the snow', 'Pisadas en la nieve']]], { lit: true }),
    say('<b>Explain it:</b> how does the box know which point of the ground is in a pixel?', '<b>Explícalo:</b> ¿cómo sabe la caja qué punto del suelo hay en un pixel?', '#85'),
  ] },
];
