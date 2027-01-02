// Stage of "An interior you can be inside": which walls look away from the camera, the sum of the stairs and how a flame is cut out of a plane.
import { L, kick, slot, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// The room from above. A: the angle of the camera around it, in degrees. B: 0 normals outward, 1 inward. C: what is not drawn goes away.
const walls = 'vec2 p=(U-.5)*vec2(11.2,7.);vec3 c=vec3(.05,.04,.09);float a=radians(A);vec2 E=vec2(cos(a)*4.4,sin(a)*3.1);float inr=step(abs(p.x),1.9)*step(abs(p.y),1.5);c=mix(c,vec3(.13,.11,.14),inr);for(int i=0;i<4;i++){float f=float(i);vec2 n=f<.5?vec2(1.,0.):(f<1.5?vec2(-1.,0.):(f<2.5?vec2(0.,1.):vec2(0.,-1.)));vec2 m=n*vec2(1.9,1.5);vec2 t=vec2(n.y,n.x);float h=dot(abs(t),vec2(1.9,1.5));vec2 q=p-m;float w=step(abs(dot(q,n)),.1)*step(abs(dot(q,t)),h+.1);vec2 N=mix(n,-n,step(.5,B));float face=step(0.,dot(N,E-m));float see=mix(1.,face,C);c=mix(c,mix(vec3(.85,.3,.38),vec3(.75,.62,.45),face),w*mix(.16,1.,see));float l=dot(q,N),s=abs(dot(q,t));float ar=step(.1,l)*step(l,.55)*step(s,.035)+step(.5,l)*step(l,.72)*step(s,(.72-l)*.6);c=mix(c,vec3(.55,.8,1.),clamp(ar,0.,1.)*mix(.25,1.,see));}float fire=smoothstep(.34,.1,length((p-vec2(.4,1.1))*vec2(1.,1.5)));c=mix(c,vec3(1.,.6,.25),fire);vec2 e=p-E;c=mix(c,vec3(.95),smoothstep(.24,.2,length(e)));c=mix(c,vec3(.1,.1,.18),smoothstep(.12,.09,length(e+normalize(E)*.06)));return raw(c);';
// The stairs from the side. A: how many steps are there. B: the lines of the measures.
const steps = 'vec2 p=(U-.5)*vec2(6.4,4.)+vec2(2.5,1.75);vec3 c=vec3(.05,.04,.09);if(p.x>-.1&&p.x<5.&&p.y>-.1&&p.y<3.)c=vec3(.1,.085,.12);c=mix(c,vec3(.45,.38,.3),step(abs(p.y+.05),.05)*step(-.1,p.x)*step(p.x,5.1));c=mix(c,vec3(.45,.38,.3),step(abs(p.y-3.05),.05)*step(3.85,p.x)*step(p.x,5.1));c=mix(c,vec3(.45,.38,.3),step(abs(p.x-5.05),.05)*step(-.1,p.y)*step(p.y,3.1));for(int i=0;i<15;i++){float f=float(i);if(f>=A)break;vec2 o=vec2(.25*f,.2*f);float s=step(o.x,p.x)*step(p.x,o.x+.28)*step(o.y+.015,p.y)*step(p.y,o.y+.2);c=mix(c,mix(vec3(.62,.38,.2),vec3(1.,.75,.42),step(A-1.01,f)*step(f,13.9)),s);}float v=step(abs(p.x-3.87),.02)*step(0.,p.y)*step(p.y,3.);float h=step(abs(p.y+.2),.02)*step(0.,p.x)*step(p.x,3.75);c=mix(c,vec3(.4,.85,1.),max(v,h)*B);return raw(c);';
// One plane of the flame. A: the shape. B: the patches that go up. C: what is outside is removed. T is the time of the stage.
const flame = 'vec2 p=(U-.5)*vec2(1.6,1.)*1.15;vec3 c=vec3(.05,.04,.09);vec2 q=vec2(p.x*1.25+.5,p.y+.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return raw(c);float t=A*0.+D;vec2 u=vec2(q.x*4.,q.y*3.-t*2.6);vec2 i=floor(u),f=fract(u);f=f*f*(3.-2.*f);float n00=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5),n10=fract(sin(dot(i+vec2(1.,0.),vec2(12.9898,78.233)))*43758.5),n01=fract(sin(dot(i+vec2(0.,1.),vec2(12.9898,78.233)))*43758.5),n11=fract(sin(dot(i+vec2(1.),vec2(12.9898,78.233)))*43758.5);float n=mix(mix(n00,n10,f.x),mix(n01,n11,f.x),f.y);float w=(1.-q.y)*(.35+.65*smoothstep(0.,.25,q.y));float s=w-abs(q.x-.5)*1.5+(n-.5)*1.1*q.y*B;float cut=.21;vec3 g=mix(vec3(.1,.1,.16),vec3(.75,.75,.8),clamp(s,0.,1.))*A+vec3(.16,.15,.2)*(1.-A);float k=clamp((s-cut)*2.2,0.,1.);vec3 fl=vec3(1.,.45,.13)*(.85+k)+vec3(.3,.5,.25)*k*k;c=mix(g,mix(c,fl,step(cut,s)),C);return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('An interior', 'Un interior') },
    pic('interior-shader', '#1'),
    lines(['#2.2', 'The walls block the view', 'Las paredes tapan la vista'], ['#2.4', 'An empty box', 'Una caja vacía'], ['#3.2', 'The camera lives inside', 'La cámara vive dentro']),
  ] },
  { id: 'think', from: '#5', items: [
    kick('Before modeling', 'Antes de modelar'),
    pic('interior-inside', '#5', { w: 78 }),
    table('1.3fr 1.5fr', [['#6.1', ['What is done here?', '¿Qué se hace aquí?'], ['cook, eat, get warm', 'cocinar, comer, calentarse']], ['#7.1', ['What is seen first?', '¿Qué se ve primero?'], ['the fire', 'el fuego']], ['#8.1', ['Where do you walk?', '¿Por dónde se anda?'], ['80 cm free', '80 cm libres']], ['#9.1', ['And the light?', '¿Y la luz?'], ['fire and window', 'fuego y ventana']]], { lit: true }),
    lines(['#10.1', 'The interior is a separate model', 'El interior es un modelo aparte'], ['#10.4', 'The camera needs room', 'La cámara necesita sitio']),
  ] },
  { id: 'room', from: '#11', items: [
    kick('A box seen from inside', 'Una caja vista por dentro'),
    act('c19-room', [['#12', 'cube'], ['#13', 'flip'], ['#13.1', 'menu'], ['#14', 'cull'], ['#16', 'see']]),
    table('1.1fr 1.7fr', [['#12', 'Room', '6, 5, 3'], ['#13', 'Alt + N', 'Flip'], ['#14', ['view', 'vista'], 'Backface Culling']], { lit: true }),
  ] },
  { id: 'walls', from: '#16', items: [
    kick('Faces that look away', 'Caras de espaldas'),
    plane('#16', walls, { h: 42, params: { A: [235, ['#17', 585, 6], ['#18.2', 945, 7]], B: [0, ['#16.4', 1, .8]], C: [0, ['#16.5', 1, 1]] } }),
    lines(['#16.2', 'The normal points to the front', 'La normal señala el lado de delante'], ['#16.4', 'Flip turns them inward', 'Flip las gira hacia dentro'], ['#16.6', 'If it looks away, it is not drawn', 'Si te da la espalda, no se dibuja'], ['#17.1', 'You always see the inside', 'Siempre ves el interior'], ['#18.2', 'Games do it too', 'Los juegos también lo hacen']),
  ] },
  { id: 'window', from: '#19', items: [
    kick('The window', 'La ventana'),
    act('c19-window', [['#21', 'across'], ['#23', 'up'], ['#24', 'pick'], ['#25', 'out'], ['#26', 'open']]),
    table('1.1fr 1.7fr', [['#22', 'S, Y', '0.84'], ['#23.1', 'S, Z', '1.2'], ['#25', 'E', '-0.25'], ['#26', 'X', 'Faces']], { lit: true }),
    lines(['#28.1', 'E follows the normal', 'E sigue la normal'], ['#28.2', 'With a minus, outward', 'Con menos, hacia fuera'], ['#29.1', 'Here the thickness is seen', 'Aquí se ve el grosor'], ['#30', 'The door and the stairs, the same', 'La puerta y la escalera, igual']),
  ] },
  { id: 'beams', from: '#31', items: [
    kick('The beams', 'Las vigas'),
    act('c19-beams', [['#32', 'beam'], ['#33', 'array']]),
    table('1.1fr 1.7fr', [['#32.1', 'Beams', '0.2, 4.98, 0.24'], ['#33', 'Array', '5, X 1.1']], { lit: true }),
    lines(['#35.1', 'In the same place, they flicker', 'En el mismo sitio, parpadean'], ['#36.2', 'They lead your eyes to the fire', 'Llevan la mirada al fuego']),
  ] },
  { id: 'hearth', from: '#37', items: [
    kick('The fireplace', 'La chimenea'),
    act('c19-hearth', [['#38', 'side'], ['#39', 'beam'], ['#40', 'hood'], ['#41', 'top']]),
    table('1.1fr 1.7fr', [['#38.3', 'Alt + D, X', '1.65'], ['#41.1', 'S, X', '0.47'], ['#41.2', 'S, Y', '0.55'], ['#42', 'G, Y', '0.16']], { lit: true }),
    lines(['#44.1', 'It moved away from the wall', 'Se separó de la pared'], ['#44.3', 'Sloped in front, straight behind', 'Delante inclinada, detrás recta']),
  ] },
  { id: 'sum', from: '#46', items: [
    kick('The sum of the stairs', 'La cuenta de la escalera'),
    plane('#46', steps, { h: 42, params: { A: [0, ['#47.1', 15, 5]], B: [0, ['#47.3', 1, 1]] } }),
    lines(['#47.2', '3 / 0.2 = 15 steps', '3 / 0.2 = 15 escalones'], ['#47.4', '15 × 0.25 = 3.75 m', '15 × 0.25 = 3.75 m'], ['#47.5', 'It fits in 5', 'Cabe en 5']),
  ] },
  { id: 'stairs', from: '#48', items: [
    kick('One step, fifteen times', 'Un escalón, quince veces'),
    act('c19-stairs', [['#48', 'step'], ['#49', 'array'], ['#51', 'see']]),
    table('1.1fr 1.7fr', [['#48.1', 'Stairs', '0.95, 0.28, 0.2'], ['#49', 'Array', '15'], ['#49', 'Offset', '0, 0.25, 0.2']], { lit: true }),
    lines(['#51.1', '3 cm under the next one', '3 cm debajo del siguiente']),
  ] },
  { id: 'table', from: '#52', items: [
    kick('Two Arrays', 'Dos Array'),
    act('c19-table', [['#53', 'top'], ['#54', 'leg'], ['#55', 'first'], ['#56', 'second']]),
    table('1.1fr 1.7fr', [['#54.2', 'Legs', '0.09, 0.09, 0.71'], ['#55', 'Array', '2, X 1.7'], ['#56', 'Array', '2, Y 0.66']], { lit: true }),
    lines(['#58.2', 'The second repeats the two', 'El segundo repite las dos'], ['#59', 'Door, benches, shelves, pots', 'Puerta, bancos, estantes, cacharros'], ['#60.1', 'Who left it there?', '¿Quién la ha dejado ahí?']),
  ] },
  { id: 'light', from: '#61', items: [
    kick('Look from inside', 'Mira desde dentro'),
    act('c19-light', [['#62', 'camera'], ['#63', 'light'], ['#64', 'data+3'], ['#65', 'inside'], ['#65.1', 'render']]),
    table('1.1fr 1.7fr', [['#62.1', 'Focal Length', '19'], ['#63.1', 'Power', '60'], ['#64', 'Temperature', '1900'], ['#65.1', 'Z, 8', 'Rendered']], { lit: true }),
    lines(['#67.3', 'A short lens opens the view', 'Una lente corta abre la vista'], ['#68.2', 'A flame: 1900 kelvin', 'Una llama: 1900 kelvin'], ['#69.1', 'The shadows start from the fire', 'Las sombras salen del fuego']),
  ] },
  { id: 'remove', from: '#71', items: [
    kick('The wall in the way', 'La pared que estorba'),
    plane('#71', walls, { h: 42, params: { A: [225, ['#73', 400, 9], ['#74', 585, 8]], B: [1], C: [0, ['#73.3', 1, 1]] } }),
    lines(['#72.1', 'Inside, from any side', 'Por dentro, desde cualquier lado'], ['#73.2', 'Does it look away from me?', '¿Me da la espalda?'], ['#73.3', 'Negative product: discard', 'Producto negativo: discard'], ['#74.2', 'Beams and window go with it', 'Vigas y ventana se van con ella']),
  ] },
  { id: 'flame', from: '#75', items: [
    kick('A flame', 'Una llama'),
    plane('#75', flame, { h: 42, params: { A: [0, ['#75.2', 1, 1]], B: [0, ['#75.3', 1, 1]], C: [0, ['#75.3', 1, 5]], D: [0, ['#75', 14, 30]] } }),
    lines(['#75.1', 'Three crossed planes', 'Tres planos cruzados'], ['#75.2', 'Wide below, narrow above', 'Ancha abajo, estrecha arriba'], ['#75.3', 'Patches go up, the outside is removed', 'Suben manchas y se quita lo de fuera'], ['#76.1', 'Closer: more light', 'Más cerca: más luz'], ['#78', 'Above the firewood, with UV', 'Encima de la leña, con UV'], ['#80', 'kitchen.glb', 'kitchen.glb']),
  ] },
  { id: 'axes', from: '#81', items: [
    kick('My mistake', 'Mi error'),
    pic('interior-shader', '#81', { w: 78 }),
    table('1.3fr 1.5fr', [['#83.2', ['up in Blender', 'arriba en Blender'], 'Z'], ['#83.3', ['up in the viewer', 'arriba en el visor'], 'Y'], ['#83.4', ['change', 'cambia'], ['the point and the normal', 'el punto y la normal']]], { lit: true }),
    lines(['#84.1', 'It only knows its own point', 'Solo conoce su punto'], ['#84.3', 'Bake the shadows', 'Hornea las sombras']),
  ] },
  { id: 'see', from: '#85', items: [
    kick('Look at it', 'Míralo'),
    hub('interior', [['#86', 'drop'], ['#87', 'turn'], ['#88', 'walls'], ['#89', 'fire'], ['#90', 'night'], ['#91', 'sun']]),
    lines(['#87.1', 'The walls go and come back', 'Las paredes se van y vuelven'], ['#88.1', 'A closed box', 'Una caja cerrada'], ['#90.1', 'Only the fire', 'Solo el fuego'], ['#91.1', 'The sun crosses the floor', 'El sol cruza el suelo']),
  ] },
  { id: 'try', from: '#94', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('interior-inside', '#94'),
    lines(['#95.1', 'A shop, with five objects', 'Una tienda, con cinco objetos'], ['#96', 'The upper floor', 'El piso de arriba'], ['#97', 'Only embers', 'Solo brasas'], ['#98', 'Someone left in a hurry', 'Alguien se fue con prisa'], ['#103.1', 'Why do you see the sky?', '¿Por qué se ve el cielo?']),
  ] },
];
