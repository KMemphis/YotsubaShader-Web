// Stage of "Baking the detail": the edge an image cannot change, the lines that leave the simple chest, the three baked images and the light that travels through the grooves.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// Two balls with the same bumps. Left: real bumps, also on the edge. Right: bumps of an image, smooth edge. A: how much relief.
const edge = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);float l=step(p.x,0.);vec2 a=p-vec2(mix(.4,-.4,l),0.);float r=length(a),t=atan(a.y,a.x);float q=r/.3;float b=sin(t*16.)*sin(asin(min(q,1.))*12.+1.);float R=.3+l*A*.014*sin(t*16.);if(r>R)return raw(k);vec3 v=vec3(a/.3,sqrt(max(1.-q*q,.0)));vec3 n=normalize(v+A*.35*vec3(cos(t*16.)*-sin(t)+b*cos(t),cos(t*16.)*cos(t)+b*sin(t),0.)*.6);float li=.2+.85*max(dot(n,normalize(vec3(-.5,.6,.65))),0.);vec3 c=vec3(.75,.5,.22)*li+vec3(1.,.85,.6)*pow(max(dot(n,normalize(vec3(-.3,.35,1.))),0.),40.)*.5;return raw(c);';
// A cut of the chest: a board with a rivet and a groove. The pink line is the simple chest. A: Extrusion.
const rays = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);float X=p.x;float s0=-.16;vec2 d=vec2(X+.25,0.);float dome=sqrt(max(.03-d.x*d.x,0.))*1.1;float g=s0-.01+dome;g=mix(g,s0-.13,step(abs(X-.35),.06));vec3 c=mix(k,vec3(.42,.24,.12),step(p.y,g));c=mix(c,vec3(.75,.53,.24),step(p.y,g)*step(s0-.01,p.y)*step(.001,dome));float i=floor(X/.09+.5)*.09;float di=sqrt(max(.03-(i+.25)*(i+.25),0.))*1.1;float gi=mix(s0-.01+di,s0-.13,step(abs(i-.35),.06));float y0=s0+A*.36;float bad=step(y0,gi-.004);float e=mix(gi,s0-.3,bad);float on=smoothstep(.005,.003,abs(X-i))*step(e,p.y)*step(p.y,y0)*step(abs(i),.73);c=mix(c,mix(vec3(.35,.8,1.),vec3(1.,.3,.3),bad),on);float dt=smoothstep(.014,.011,length(p-vec2(i,y0)))*step(abs(i),.73);c=mix(c,vec3(1.),dt);float ht=smoothstep(.016,.013,length(p-vec2(i,gi)))*(1.-bad)*step(abs(i),.73);c=mix(c,vec3(.35,.8,1.),ht);c=mix(c,vec3(1.,.45,.7),smoothstep(.006,.003,abs(p.y-s0))*.8);return raw(c);';
// The front of the chest. A: how far the light has gone. B: the circle of that distance. C: relief.
const wake = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);float bx=step(abs(p.x),.72)*step(abs(p.y),.38);vec2 a=p-vec2(0.,-.09);float r=length(a),t=atan(a.y,a.x);float gr=0.;for(int i=0;i<3;i++){gr=max(gr,smoothstep(.012,.005,abs(p.y+.19-float(i)*.16)));}float band=step(abs(abs(p.x)-.52),.055);float disk=step(r,.2);float ring=step(abs(r-.185),.016)+step(abs(r-.085),.009)+step(r,.05);float ry=abs(fract(t*16./6.2832+.5)-.5)*6.2832/16.*r;float ray=smoothstep(.013,.009,length(vec2(ry,(r-.135)*.4)));float br=min(1.,ring+ray);float met=max(band,br);float gap=max(gr*(1.-band)*(1.-br),0.);float halo=disk*(1.-br)*.75;halo=max(halo,smoothstep(.02,.0,abs(abs(abs(p.x)-.52)-.06))*(1.-band)*.5);gap=max(gap,halo*.8);vec3 wood=vec3(.34,.17,.08)*(.85+.25*sin(p.y*90.+sin(p.x*5.)*3.));vec3 c=mix(wood,vec3(.62,.42,.17),met);c*=1.-gap*.75*C;float d=r;float on=smoothstep(0.,.12,A-d);float fr=on*smoothstep(.25,0.,A-d);c+=vec3(.25,.8,1.)*gap*(on+fr*1.2);c=mix(k,c,bx);c=mix(c,vec3(1.,.45,.7),smoothstep(.006,.003,abs(d-A))*B);return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Baking the detail', 'Hornear el detalle') },
    pic('chest-shader', '#1'),
    lines(['#2.1', 'With all the detail: 30,000 triangles', 'Con todo el detalle: 30 000 triángulos'], ['#3.1', 'Blender looks and saves images', 'Blender mira y guarda imágenes'], ['#3.2', 'The simple one looks carved', 'El sencillo parece tallado']),
  ] },
  { id: 'edge', from: '#5', items: [
    kick('What the simple one needs', 'Qué necesita el sencillo'),
    plane('#5', edge, { h: 36, params: { A: [0, ['#6.1', 1, 1.6]] } }),
    table('1.2fr 1.6fr', [['#6.1', ['left', 'izquierda'], ['modeled: the edge has bumps', 'modelado: el borde tiene bultos']], ['#6.2', ['right', 'derecha'], ['image: the edge is smooth', 'imagen: el borde es liso']]], { lit: true }),
    lines(['#6.3', 'The round lid is modeled', 'La tapa redonda se modela'], ['#6.5', 'The rivets go in the image', 'Los remaches van en la imagen']),
  ] },
  { id: 'low', from: '#7', items: [
    kick('The simple chest', 'El cofre sencillo'),
    act('c14-low', [['#7', 0], ['#9', 'lid'], ['#10', 'round'], ['#11', 'copy'], ['#12', 'floor'], ['#13', 'uv'], ['#13.1', 'ok']]),
    table('1.1fr 1.7fr', [['#9.1', 'mesh cube', '0.6 × 0.36 × 0.13'], ['#10.1', 'Ctrl + B', ['0.12, 6 segments', '0.12, 6 segmentos']], ['#12.1', 'G Z', '-0.25'], ['#13.1', 'Island Margin', '0.02']], { lit: true }),
    lines(['#8.1', 'The lid works for both', 'La tapa sirve para los dos'], ['#12.2', 'A whole chest: 60 triangles', 'Un cofre entero: 60 triángulos'], ['#15.1', 'The bake goes beyond each piece', 'El horneado sale de cada pieza'], ['#15.2', 'Leave space', 'Deja espacio']),
  ] },
  { id: 'high', from: '#16', items: [
    kick('The detailed chest', 'El cofre detallado'),
    act('c14-high', [['#16', 'band'], ['#18.3', 'two'], ['#19', 'hide'], ['#21', 'board'], ['#22', 'three'], ['#24', 'core']]),
    table('1.1fr 1.7fr', [['#18', 'Band', '0.045 × 0.378 × 0.38'], ['#21.1', 'Board', '0.6 × 0.36 × 0.078'], ['#22', 'Array', ['3, every 0.083', '3, cada 0.083']], ['#24', 'Core', '0.57 × 0.33 × 0.3']], { lit: true }),
    lines(['#17', 'Loose pieces: it is never exported', 'Piezas sueltas: nunca se exporta'], ['#22.1', 'A groove of five millimeters', 'Una ranura de cinco milímetros'], ['#26.2', 'Weighted Normal: flat faces', 'Weighted Normal: caras planas'], ['#27.1', 'Core closes the grooves', 'Core cierra las ranuras']),
  ] },
  { id: 'sun', from: '#28', items: [
    kick('The carved sun', 'El sol tallado'),
    act('c14-sun', [['#28', 'center'], ['#31', 'ring'], ['#32', 'ray'], ['#33', 'sixteen']]),
    table('1.1fr 1.7fr', [['#30', 'Shift + S, 2', 'Cursor to Selected'], ['#31.2', 'Depth', '0.006'], ['#32.2', 'F3', 'origin to 3d'], ['#33', 'Array', ['circle, 16', 'círculo, 16']]], { lit: true }),
    lines(['#30.1', 'The cursor marks the center', 'El cursor marca el centro'], ['#32.1', 'One ray', 'Un rayo'], ['#33', 'And its fifteen copies', 'Y sus quince copias']),
  ] },
  { id: 'rivets', from: '#35', items: [
    kick('Rivets and colors', 'Remaches y colores'),
    slot(
      act('c14-rivet', [['#35', 'rivet'], ['#35.2', 'look']], { out: '#37' }),
      act('c14-colors', [['#37', 'wood'], ['#37.2', 'all'], ['#37.3', 'brass'], ['#37.3~0.5', 'others'], ['#37.3~0.9', 'see']], { at: '#37' })),
    table('1.1fr 1.7fr', [['#35.1', 'Array', ['5, every 0.05', '5, cada 0.05']], ['#37.1', 'Wood', '6B3D1E'], ['#37.3', 'Brass', 'C08A3E']], { lit: true }),
    lines(['#35.2', 'Almost 30,000 triangles', 'Casi 30 000 triángulos'], ['#37.2', 'Ctrl + L: Link Materials', 'Ctrl + L: Link Materials']),
  ] },
  { id: 'image', from: '#39', items: [
    kick('An image that waits', 'Una imagen que espera'),
    act('c14-image', [['#39', 'show'], ['#41.1', 'pick'], ['#42', 'space'], ['#42~0.5', 'new'], ['#43', 'node'], ['#43.1', 'image']]),
    table('1.1fr 1.7fr', [['#41', 'Alt + H', ['show everything', 'mostrar todo']], ['#43', 'Shift + A', 'image texture'], ['#43.2', 'chest-normal', '2048 × 2048']], { lit: true }),
    lines(['#40.1', 'It saves in the selected node', 'Guarda en el nodo elegido'], ['#45.2', '1.7 pixels per millimeter', '1.7 píxeles por milímetro'], ['#45.3', 'A groove: eight pixels', 'Una ranura: ocho píxeles']),
  ] },
  { id: 'normal', from: '#46', items: [
    kick('Baking the relief', 'Hornear el relieve'),
    act('c14-normal', [['#46', 0], ['#48', 'data'], ['#49', 'cycles'], ['#50', 'panel'], ['#51', 'active'], ['#52', 'all'], ['#53', 'bake'], ['#53~0.8', 'done']]),
    table('1.3fr 1.5fr', [['#48', 'Color Space', 'Non-Color'], ['#49.1', 'Render Engine', 'Cycles'], ['#51', 'Selected to Active', ['on', 'marcado']], ['#51.1', 'Extrusion', '0.03']], { lit: true }),
    lines(['#47.1', 'A line for each pixel', 'Una línea por cada píxel'], ['#47.2', 'Which way does it face?', '¿Hacia dónde mira?'], ['#52.1', 'All selected, Chest active', 'Todo elegido, Chest activo']),
  ] },
  { id: 'rays', from: '#55', items: [
    kick('Extrusion', 'Extrusion'),
    plane('#55', rays, { h: 36, params: { A: [0, ['#55.4', 1, 2]] } }),
    lines(['#55.1', 'Where the lines start', 'Desde dónde salen las líneas'], ['#55.3', 'In red: they start inside the rivet', 'En rojo: salen dentro del remache'], ['#55.4', 'From outside, they touch everything', 'Desde fuera, lo tocan todo']),
  ] },
  { id: 'purple', from: '#57', items: [
    kick('What it stores', 'Lo que guarda'),
    pic('chest-extrusion', '#57'),
    lines(['#57', 'Purple: straight', 'Morado: recto'], ['#57.1', 'Another color: a tilt', 'Otro color: una inclinación']),
  ] },
  { id: 'gaps', from: '#58', items: [
    kick('Baking the gaps', 'Hornear los huecos'),
    act('c14-ao', [['#58', 0], ['#60.1', 'wires'], ['#61', 'second'], ['#61~0.8', 'space'], ['#62', 'layout'], ['#62~0.4', 'ao']]),
    table('1.2fr 1.6fr', [['#59.1', ['white', 'blanco'], ['open', 'abierto']], ['#59.2', ['dark', 'oscuro'], ['a corner', 'un rincón']], ['#61', 'chest-ao', 'Non-Color'], ['#62', 'Bake Type', 'Ambient Occlusion']], { lit: true }),
    lines(['#59', 'How much free space is around?', '¿Cuánto espacio libre hay?'], ['#60', 'Normal Map, between the two', 'Normal Map, entre los dos'], ['#61.1', 'The selected one receives the bake', 'La elegida recibe el horneado']),
  ] },
  { id: 'option', from: '#64', items: [
    kick('Baking the color', 'Hornear el color'),
    act('c14-pref', [['#64', 0], ['#66.1', 'open'], ['#66.2', 'tick']]),
    lines(['#65.1', 'One single material', 'Un solo material'], ['#66.1', 'Edit, Preferences, Add-ons', 'Edit, Preferences, Add-ons'], ['#66.2', 'Shader Editor Add-ons', 'Shader Editor Add-ons'], ['#66.3', 'Only once', 'Solo una vez']),
  ] },
  { id: 'color', from: '#68', items: [
    kick('The third image', 'La tercera imagen'),
    act('c14-color', [['#68', 'third'], ['#68.1', 'node'], ['#69', 'layout'], ['#69.1', 'influence'], ['#70', 'hide'], ['#71', 'link'], ['#72', 'occ'], ['#72.1', 'gltf'], ['#72.1~0.7', 'end']]),
    table('1.1fr 1.7fr', [['#68.2', 'Color Space', 'sRGB'], ['#69', 'Diffuse', ['only Color', 'solo Color']], ['#70', 'Shift + H', ['hide the rest', 'ocultar lo demás']], ['#72.1', 'Occlusion', 'chest-ao']], { lit: true }),
    lines(['#74.1', 'Baked light stays painted', 'La luz horneada queda pintada'], ['#75.1', 'The .glb has a place for the gaps', 'El .glb tiene sitio para los huecos']),
  ] },
  { id: 'maps', from: '#77', items: [
    kick('Three images, 60 triangles', 'Tres imágenes, 60 triángulos'),
    pic('chest-maps', '#77'),
    table('1.2fr 1.6fr', [['#77', 'pack resources', ['inside the .blend', 'dentro del .blend']], ['#77.2', 'Include', 'Visible Objects']], { lit: true }),
    lines(['#77.3', 'The detailed one stays home', 'El detallado no sale'], ['#77.4', 'chest.glb: a megabyte and a half', 'chest.glb: un megabyte y medio']),
  ] },
  { id: 'wake', from: '#78', items: [
    kick('The chest that wakes up', 'El cofre que despierta'),
    plane('#78', wake, { h: 36, params: { A: [0, ['#79.1', .25, 1.4], ['#79.2', 1, 3], ['#81', .05, .8], ['#81.2', .9, 5]], B: [0, ['#81.1', 1, .5], ['#82', 0, .5]], C: [1] } }),
    lines(['#79.2', 'The light follows the grooves', 'La luz sigue las ranuras'], ['#80.2', 'Dark in the image: a gap', 'Oscuro en la imagen: un hueco'], ['#81.1', 'The distance to the sun', 'La distancia al sol'], ['#81.3', 'Closer than the number: lit', 'Más cerca que el número: encendido'], ['#82.2', 'Brass: more green', 'Latón: más verde']),
  ] },
  { id: 'code', from: '#84', items: [
    kick('Distance and gaps', 'Distancia y huecos'),
    code('#84', ['Chest.cs', 'float gap = smoothstep(0.1f, 0.75f, 1f - open);\nfloat distance = length(pixel.Point - sun);\nfloat arrival = smoothstep(0f, 0.25f, progress - distance);\nfloat magic = gap * (arrival * beat + front * 1.5f);'], ['Cofre.cs', 'float hueco = smoothstep(0.1f, 0.75f, 1f - abierto);\nfloat distancia = length(pixel.Punto - sol);\nfloat llegada = smoothstep(0f, 0.25f, avance - distancia);\nfloat magia = hueco * (llegada * latido + frente * 1.5f);']),
    table('1.2fr 1.6fr', [['#86.3', '2 / 0.6', '3.33'], ['#86.4', '0.065 × 3.33', '0.217'], ['#87.2', ['NormalMap', 'MapaNormal'], ['the relief', 'el relieve']], ['#87.3', ['MapAO', 'MapaAO'], ['the gaps', 'los huecos']]], { lit: true }),
    lines(['#86.2', 'In the viewer, the long side is 2', 'En el visor, el lado largo mide 2'], ['#87.1', 'The name decides the image', 'El nombre decide la imagen']),
  ] },
  { id: 'see', from: '#88', items: [
    kick('Look at it', 'Míralo'),
    hub('chest', [['#88', 0], ['#89', 'drop'], ['#90', 'uniforms'], ['#91', 'slide@1'], ['#91.2', 'slide@3'], ['#92', 'wake'], ['#92.1', 'turn'], ['#93', 'slide@6'], ['#94', 'tint']]),
    lines(['#90', '60 triangles', '60 triángulos'], ['#91.1', 'A painted box', 'Una caja pintada'], ['#92.1', 'The light turns the corner', 'La luz dobla la esquina'], ['#94.1', 'Like fire inside', 'Como si hubiera fuego dentro']),
  ] },
  { id: 'try', from: '#96', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('chest-shader', '#96'),
    lines(['#98', 'A moon or a letter', 'Una luna o una letra'], ['#99', 'Is 512 enough?', '¿Bastan 512?'], ['#100', 'The light starts at the lid', 'La luz empieza en la tapa'], ['#101', 'The brass cools down', 'El latón se enfría'], ['#108', 'Why does the knocker disappear?', '¿Por qué desaparece la aldaba?']),
  ] },
];
