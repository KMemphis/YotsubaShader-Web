// Stage of "Painting textures": a map painted from big to small, the same island on the ball and on the image, the strip outside the faces, and day and night over the globe.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// An invented world. In: lo (-pi..pi), la (-pi/2..pi/2). Out: h (height of the land) and ice.
const world = 'float h=.5*sin(2.*lo+1.3*sin(la*2.)+.6)*cos(la*1.5+.5*sin(lo*3.))+.2*sin(lo*5.+la*3.)+.13*sin(lo*9.-la*7.)+.07*sin(lo*17.+la*13.);float ic=smoothstep(.03,.0,1.24+.06*sin(lo*5.)-abs(la));vec3 sea=vec3(.17,.37,.47),sh=vec3(.37,.61,.66),ld=vec3(.61,.6,.36),de=vec3(.79,.65,.42),fo=vec3(.37,.48,.27),mo=vec3(.35,.26,.19),iv=vec3(.91,.9,.86);';
// The flat map. A: 1 shallow water, 2 land, 3 ice, 4 deserts and forests, 5 mountains.
const order = `vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p/vec2(1.5,.75);float s=step(max(abs(q.x),abs(q.y)),.5);float lo=q.x*6.2832,la=q.y*3.1416;${world}float w=q.x+.5;vec3 c=sea;c=mix(c,sh,smoothstep(.1,.12,h)*step(w,A));c=mix(c,ld,smoothstep(.2,.22,h)*step(w,A-1.));c=mix(c,iv,ic*step(w,A-2.));float n=sin(lo*3.+1.)*sin(la*4.+lo);c=mix(c,mix(de,fo,smoothstep(-.1,.1,n)),smoothstep(.34,.48,h)*smoothstep(.15,.5,abs(n))*step(w,A-3.)*(1.-ic));float z=abs(h-.56+.035*sin(lo*60.));c=mix(c,mo,smoothstep(.022,.012,z)*step(.3,sin(lo*2.+la*3.))*step(w,A-4.)*(1.-ic));return raw(mix(k,c,s));`;
// The same round island on the ball (left) and on the image (right). A: latitude of the island.
const stretch = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec3 sea=vec3(.17,.37,.47),ld=vec3(.61,.6,.36),sh=vec3(.37,.61,.66);vec2 a=(p+vec2(.47,0.))/.29;vec2 b=(p-vec2(.3,0.))/vec2(.88,.44);float ra=dot(a,a);float l0=A;vec3 o=vec3(0.,sin(l0),cos(l0));vec3 P=vec3(0.);float m=0.,li=1.;if(ra<1.){vec3 v=vec3(a,sqrt(1.-ra));float t=.45;P=vec3(v.x,v.y*cos(t)+v.z*sin(t),-v.y*sin(t)+v.z*cos(t));m=1.;li=.55+.5*max(dot(v,normalize(vec3(-.4,.6,.7))),0.);}else if(max(abs(b.x),abs(b.y))<.5){float lo=b.x*6.2832,la=b.y*3.1416;P=vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));m=1.;}float d=acos(clamp(dot(P,o),-1.,1.));vec3 c=sea;float la=asin(clamp(P.y,-1.,1.)),lo=atan(P.x,P.z);float g=max(smoothstep(.03,.0,abs(fract(la*3.8197+.5)-.5))*1.,smoothstep(.03,.0,abs(fract(lo*3.8197+.5)-.5))*step(abs(la),1.35));c+=g*.07;c=mix(c,sh,smoothstep(.29,.27,d));c=mix(c,ld,smoothstep(.22,.2,d));return raw(mix(k,c*li,m));';
// The top of the image. A: size of the pixels (the smaller copy). B: the strip is painted.
const strip = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p/vec2(1.5,.8)+.5;float s=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);vec3 sea=vec3(.17,.37,.47),iv=vec3(.91,.9,.86);float n=max(1.,floor(mix(160.,14.,A)));vec2 g=vec2(n,floor(n*.55)+1.);vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 f=(floor(q*g)+(vec2(float(i),float(j))+.5)/4.)/g;float t=abs(fract(f.x*12.)-.5)*2.;float y=(f.y-.62)/.38;float in1=step(y,1.-t)*step(0.,y);float ice=step(.3+.05*sin(f.x*14.),f.y)*max(step(f.y,.62),max(in1,step(1.-f.x,B*1.02)));c+=mix(sea,iv,ice)/16.;}float y2=(q.y-.62)/.38;float t2=abs(fract(q.x*12.)-.5)*2.;float e=smoothstep(.05,.0,abs(y2-(1.-t2)))*step(0.,y2)+smoothstep(.006,.0,abs(q.y-.62));c=mix(c,vec3(1.,.45,.7),e*.55*(1.-A));return raw(mix(k,c,s));';
// The globe. A: how far the map has turned, B: the hour (0 to 1), C: clouds, D: lights of the cities, E: show what is sea.
const globe = `vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 a=p/.42;float ra=dot(a,a);if(ra>1.)return raw(k+vec3(.1,.2,.4)*exp(-(sqrt(ra)-1.)*14.)*.5);vec3 v=vec3(a,sqrt(1.-ra));float la=asin(clamp(v.y,-1.,1.)),lo=atan(v.x,v.z)+A;${world}vec3 c=sea;c=mix(c,sh,smoothstep(.1,.12,h));c=mix(c,ld,smoothstep(.2,.22,h));c=mix(c,fo,smoothstep(.4,.55,h)*.8);c=mix(c,iv,ic);float wt=(1.-smoothstep(.18,.22,h))*(1.-ic);float an=B*6.2832;vec3 sn=normalize(vec3(sin(an),.25,cos(an)));float so=dot(v,sn);float dy=smoothstep(-.12,.25,so);float cl=C*smoothstep(.15,.6,sin(v.x*7.+A)*sin(v.y*9.+1.)+.5*sin(v.x*15.-v.y*11.+A*2.)+.25*sin(v.y*31.+v.x*19.));vec2 g=vec2(lo*9.,la*9.);vec2 gi=floor(g),gf=fract(g)-.5;float rn=fract(sin(dot(mod(gi+56.,56.),vec2(12.9,78.2)))*437.5);float ct=smoothstep(.17,.06,length(gf-(rn-.5)*.5))*step(.55,rn)*smoothstep(.2,.24,h)*(1.-smoothstep(.42,.5,h))*(1.-ic);vec3 br=mix(c,vec3(.87,.89,.92),cl*.85)*(.3+.9*max(so,0.));br+=vec3(1.,.9,.7)*pow(max(dot(v,normalize(sn+vec3(0.,0.,1.))),0.),60.)*wt*(1.-cl)*.7;vec3 dk=c*vec3(.07,.09,.17)+vec3(1.,.62,.22)*ct*D*(1.-cl*.8)*1.6;vec3 o=mix(dk,br,dy)+vec3(.25,.5,.95)*pow(1.-v.z,3.)*(.15+dy*.6);o=mix(o,mix(vec3(.2,.13,.1),vec3(.3,.75,1.),wt),E);return raw(o);`;
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Painting textures', 'Pintar texturas') },
    pic('globe-shader', '#1'),
    lines(['#2.1', 'Wood repeats', 'La madera se repite'], ['#2.2', 'A map does not', 'Un mapa no'], ['#3', 'You paint it yourself', 'Lo pintas tú'], ['#3.2', 'And at night, the cities light up', 'Y de noche se encienden las ciudades']),
  ] },
  { id: 'ball', from: '#5', items: [
    kick('The globe', 'El globo'),
    act('c13-ball', [['#5', 0], ['#7', 'ball'], ['#8', 'ring'], ['#9', 'open'], ['#10', 'thick']]),
    table('1.1fr 1.7fr', [['#7', 'uv sphere', ['0.26, leaning 23.5', '0.26, inclinada 23.5']], ['#8', 'curve circle', 'S 0.155'], ['#9.1', 'F3', 'toggle cyclic'], ['#10', 'Depth', '0.005']], { lit: true }),
    lines(['#6.2', 'The same lean as the Earth', 'Inclinada como la Tierra'], ['#12.1', 'It already has the UV of a map', 'Ya trae la UV de un mapa'], ['#12.2', 'Around the world, pole to pole', 'La vuelta al mundo, de polo a polo']),
  ] },
  { id: 'stand', from: '#13', items: [
    kick('The stand', 'El pie'),
    act('c13-stand', [['#13', 'axis'], ['#13.1', 'post'], ['#14', 'bevel'], ['#14~0.8', 'look']]),
    lines(['#13.1', 'An axis, a post and a base', 'Un eje, un poste y una base'], ['#14', 'Apply the scale before the Bevel', 'Aplica la escala antes del Bevel']),
  ] },
  { id: 'image', from: '#16', items: [
    kick('An empty image', 'Una imagen vacía'),
    act('c13-slot', [['#16', 0], ['#19', 'space'], ['#20', 'slot'], ['#21', 'image'], ['#22', 'sea']]),
    table('1.1fr 1.7fr', [['#18.2', ['size', 'tamaño'], ['2048 × 1024', '2048 × 1024']], ['#19.1', '/', ['only the ball', 'solo la bola']], ['#20.1', '+', 'Base Color'], ['#22', 'Hex', '2B5F78']], { lit: true }),
    lines(['#17.1', 'The UV is ready. The image is missing', 'La UV ya está. Falta la imagen'], ['#18.2', 'Two and a half pixels per millimeter', 'Dos píxeles y medio por milímetro'], ['#21.1', 'Without Alpha', 'Sin Alpha'], ['#24.2', 'Both sides are the same image', 'Los dos lados son la misma imagen']),
  ] },
  { id: 'order', from: '#25', items: [
    kick('From big to small', 'Del tamaño grande al pequeño'),
    plane('#25', order, { h: 34, params: { A: [0, ['#26', 1, 1], ['#26.1', 2, 1.2], ['#26.1~0.8', 3, .8], ['#26.2', 4, 1.2], ['#26.2~0.5', 5, 1.2]] } }),
    lines(['#26.1', 'First, what you see from far away', 'Primero, lo que se ve desde lejos'], ['#26.2', 'The mountains, at the end', 'Las montañas, al final'], ['#27', 'The first square is the color', 'El primer cuadro es el color'], ['#27.2', 'F: size of the brush', 'F: tamaño del pincel']),
  ] },
  { id: 'land', from: '#28', items: [
    kick('The first continent', 'El primer continente'),
    slot(
      act('c13-land', [['#28', 'shore'], ['#29', 'land'], ['#30', 'fill']], { out: '#32' }),
      act('c13-world', [['#32', 'second'], ['#32.1', 'third'], ['#32.2', 'poles']], { at: '#32' })),
    table('1fr 1.8fr', [['#28', '5E9CA8', ['shallow water', 'agua poco profunda']], ['#29', '9C9A5B', ['land', 'tierra']], ['#32.2', 'E8E6DC', ['ice at the poles', 'hielo en los polos']]], { lit: true }),
    lines(['#28.2', 'A straight coast looks fake', 'Una costa recta parece falsa'], ['#29.2', 'A light border stays', 'Queda un borde claro'], ['#30', 'Now, the inside', 'Ahora, el interior'], ['#32.2', 'A big ocean helps too', 'Un océano grande también ayuda']),
  ] },
  { id: 'stretch', from: '#34', items: [
    kick('On the ball, not on the image', 'Sobre la bola, no en la imagen'),
    plane('#34', stretch, { h: 34, params: { A: [0, ['#34.2', 1.2, 2.4], ['#34.5', .3, 1.6], ['#34.6', 1.1, 2]] } }),
    lines(['#34.2', 'In the image, it stretches', 'En la imagen, se estira'], ['#34.3', 'On the ball, it is always round', 'En la bola, siempre es redonda'], ['#34.6', 'Blender calculates the stretch', 'Blender calcula el estirón']),
  ] },
  { id: 'detail', from: '#35', items: [
    kick('The details', 'Los detalles'),
    act('c13-detail', [['#35', 'soft'], ['#35.1', 'desert'], ['#35.2', 'hard']]),
    table('1.2fr 1.6fr', [['#35.1', 'Paint Soft', ['deserts and forests', 'desiertos y bosques']], ['#35.2', 'Paint Hard', ['mountains, in zigzag', 'montañas, en zigzag']]], { lit: true }),
    lines(['#37.1', 'A map on old paper', 'Un mapa en papel viejo'], ['#37.2', 'The light makes the colors stronger', 'La luz hace más fuertes los colores'], ['#37.3', 'Leave room for it', 'Déjale sitio']),
  ] },
  { id: 'save', from: '#38', items: [
    kick('Save what you paint', 'Guardar lo que pintas'),
    pic('globe-map', '#38'),
    table('1fr 1.8fr', [['#40', 'Image, Pack', ['the image, inside the .blend', 'la imagen, dentro del .blend']], ['#40.2', 'Ctrl + S', ['save the file', 'guardar el archivo']]], { lit: true }),
    lines(['#39', 'The paint is only in memory', 'La pintura está solo en la memoria'], ['#39.2', 'A whole continent was lost', 'Se perdió un continente entero'], ['#40.4', 'Asterisk: not saved yet', 'Asterisco: aún sin guardar']),
  ] },
  { id: 'strip', from: '#41', items: [
    kick('The border of the UV', 'El borde de la UV'),
    plane('#41', strip, { h: 34, params: { A: [0, ['#43.1', 1, 1.8], ['#44', 0, 1]], B: [0, ['#44.1', 1, 2.2]] } }),
    lines(['#42.1', 'Triangles of sea between the ice', 'Triángulos de mar entre el hielo'], ['#42.2', 'No face uses them', 'Ninguna cara los usa'], ['#43.1', 'From far away: a smaller copy', 'De lejos: una copia más pequeña'], ['#43.2', 'The sea gets into the ice', 'El mar se cuela en el hielo'], ['#44', 'Paint outside the faces too', 'Pinta también fuera de las caras']),
  ] },
  { id: 'lights', from: '#45', items: [
    kick('The lights of the cities', 'Las luces de las ciudades'),
    act('c13-city', [['#45', 'strip'], ['#47', 'glow'], ['#49', 'new'], ['#50', 'preview'], ['#51', 'city']]),
    table('1.1fr 1.7fr', [['#47', 'Strength', '1'], ['#48', 'Color', 'Image Texture'], ['#49.1', 'Lights', ['black, 2048 × 1024', 'negra, 2048 × 1024']], ['#51.1', ['brush', 'pincel'], ['white, size 11', 'blanco, tamaño 11']]], { lit: true }),
    lines(['#46.3', 'Black, with white dots', 'Negra, con puntos blancos'], ['#46.4', 'Emission: light of its own', 'Emission: luz propia'], ['#53.2', 'On the coast, near the forests', 'En la costa, cerca de los bosques'], ['#53.5', 'In groups, with gaps', 'En grupos, con huecos'], ['#54.1', 'It is not a color', 'No es un color'], ['#54.2', 'It says where and how much', 'Dice dónde y cuánto']),
  ] },
  { id: 'parts', from: '#55', items: [
    kick('One object, three parts', 'Un objeto, tres partes'),
    act('c13-parts', [['#55', 'back'], ['#58', 'wood'], ['#58.1', 'brass'], ['#59', 'link'], ['#59.2', 'stand'], ['#60', 'mask'], ['#61', 'join'], ['#61~0.8', 'end']]),
    table('1.1fr 1.7fr', [['#60.1', '00FF00', ['brass', 'latón']], ['#60.2', 'FF0000', ['wood', 'madera']], ['#60.3', '000000', ['the world', 'el mundo']]], { lit: true }),
    lines(['#57', 'Back to Layout', 'De vuelta a Layout'], ['#59.1', 'Ctrl + L: Link Materials', 'Ctrl + L: Link Materials'], ['#61', 'The ball last, A and Ctrl + J', 'La bola al final, A y Ctrl + J'], ['#63.1', 'Without a material, it takes the map', 'Sin material, recibe el mapa'], ['#64', 'globe.glb, half a megabyte', 'globe.glb, medio megabyte']),
  ] },
  { id: 'night', from: '#65', items: [
    kick('Day and night', 'El día y la noche'),
    plane('#65', globe, { h: 36, params: { A: [0, ['#66.1', .8, 2.5], ['#67.1', 2.6, 4], ['#69', 3.1, 3], ['#70', 3.9, 6]], B: [.05, ['#66.2', .27, 1.4], ['#68', .05, 1], ['#68.2', .3, 2.4]], C: [0, ['#70.1', 1, 1.2]], D: [1], E: [0, ['#69.2', 1, .7], ['#70', 0, .7]] } }),
    lines(['#66.2', 'On one side, day', 'En un lado, de día'], ['#66.3', 'On the other, the cities', 'En el otro, las ciudades'], ['#67.1', 'The image moves, the model does not', 'Se mueve la imagen, no el modelo'], ['#68.1', 'Day: what faces the sun', 'De día: lo que mira al sol'], ['#69.2', 'Sea: more blue than red', 'Mar: más azul que rojo'], ['#70.2', 'Clouds cover everything', 'Las nubes lo tapan todo']),
  ] },
  { id: 'code', from: '#71', items: [
    kick('What the image already says', 'Lo que la imagen ya dice'),
    code('#71', ['Planet.cs', 'float city = texture(Emission, uv).X;\nfloat sea = smoothstep(0.02f, 0.12f, map.Z - map.X);\nfloat day = smoothstep(-0.12f, 0.25f, sunny);\nvec3 world = mix(dark, bright, day);'], ['Planeta.cs', 'float ciudad = texture(Emision, uv).X;\nfloat mar = smoothstep(0.02f, 0.12f, mapa.Z - mapa.X);\nfloat dia = smoothstep(-0.12f, 0.25f, solar);\nvec3 mundo = mix(oscuro, claro, dia);']),
    table('1.2fr 1.6fr', [['#73.2', ['the lamp', 'la lámpara'], ['lights the brass', 'alumbra el latón']], ['#73.2~0.5', ['its own sun', 'su propio sol'], ['lights the map', 'alumbra el mapa']], ['#74.2', ['Emission', 'Emision'], ['the lights', 'las luces']], ['#74.3', ['ColorMap', 'MapaColor'], ['the color', 'el color']]], { lit: true }),
    lines(['#73.1', 'An object inside a room', 'Un objeto dentro de una habitación'], ['#74.1', 'The viewer looks at the name', 'El visor mira el nombre']),
  ] },
  { id: 'see', from: '#75', items: [
    kick('Look at it', 'Míralo'),
    hub('globe', [['#75', 0], ['#76', 'drop'], ['#77', 'clear'], ['#78', 'slide@2'], ['#79', 'slide@3'], ['#80', 'slide@5'], ['#81', 'tint']]),
    lines(['#76', 'Drag globe.glb', 'Arrastra globe.glb'], ['#77', 'Without clouds', 'Sin nubes'], ['#78.1', 'Night arrives, the cities light up', 'Llega la noche, se encienden'], ['#79', 'The sun on the sea', 'El sol en el mar'], ['#80.1', 'Dark under the clouds', 'Apagadas bajo las nubes'], ['#81.1', 'Another planet', 'Otro planeta']),
  ] },
  { id: 'try', from: '#83', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('globe-shader', '#83'),
    lines(['#85', 'Ship routes', 'Rutas de barcos'], ['#86', 'No clouds at night', 'Sin nubes de noche'], ['#87', 'An orange sunrise', 'Un amanecer naranja'], ['#88', 'The cover of the book', 'La tapa del libro'], ['#95', 'Why is the island squashed?', '¿Por qué sale aplastada la isla?']),
  ] },
];
