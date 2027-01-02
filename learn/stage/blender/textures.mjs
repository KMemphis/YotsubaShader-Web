// Stage of "Images and textures that repeat": one meter of wood that starts again, the grain that turns, the seam that moves to the center, and the four passes of the cloth.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// Wood with four boards in one meter; the joints are dark lines. v: UV.
const wood = 'vec2 w=vec2(v.x,v.y*4.);float b=floor(w.y),n=fract(sin(mod(b,4.)*12.7)*43.7);float l=w.y*5.+sin(v.x*6.2832+n*6.)*.7+sin(v.x*12.566+n*9.)*.25;float g=.5+.5*sin(l*6.2832);vec3 c=mix(vec3(.3,.17,.085),vec3(.56,.35,.19),g*.55+n*.35);c*=.3+.7*smoothstep(0.,.05,min(fract(w.y),1.-fract(w.y)));';
// A top of 1.4 x 0.7 m. A: meters that one image covers (the real size is 1). B: frames of each image.
const size = `vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p+vec2(.7,.35);float s=step(0.,q.x)*step(q.x,1.4)*step(0.,q.y)*step(q.y,.7);vec2 v=q/A;${wood}vec2 f=fract(v);float e=max(smoothstep(.012,.004,min(f.x,1.-f.x)),smoothstep(.012,.004,min(f.y,1.-f.y)));c=mix(c,vec3(1.,.45,.7),e*B);return raw(mix(k,c,s));`;
// A leg and a piece of the top. A turns the grain of the leg.
const grain = `vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);float t=step(abs(p.x),.66)*step(abs(p.y-.3),.09),g1=step(abs(p.x+.5),.075)*step(abs(p.y+.12),.34)+step(abs(p.x-.5),.075)*step(abs(p.y+.12),.34);float a=A*1.5708;vec2 h=vec2(p.x-sign(p.x)*.5,p.y+.12);vec2 v=t>.5?vec2(p.x,p.y*1.25):vec2(cos(a)*h.x+sin(a)*h.y,-sin(a)*h.x+cos(a)*h.y)*1.2+.125;${wood}return raw(mix(k,c,clamp(t+g1,0.,1.)));`;
// A photo whose borders do not match. A moves it by half, B repairs the cross, C shows it repeated.
const seam = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p/.84;float s=step(max(abs(q.x),abs(q.y)),.5);vec2 v=(q+.5)*mix(1.,2.,C)+A*.5;vec2 f=fract(v);float x=f.x-.5,y=f.y;float d=min(f.x,1.-f.x);float m=smoothstep(0.,.3,d);float h1=sin(x*3.)*1.6+x*1.8,h2=h1*m;float h=mix(h1,h2,B);float l=y*9.+h+mix(y*.45,0.,B);float g=.5+.5*sin(l*6.2832);float t=mix(.5+x*.7,.5+x*.7*m,B);vec3 c=mix(vec3(.28,.15,.07),vec3(.6,.38,.2),g*.6+t*.4);return raw(mix(k,c,s));';
// The top seen from above. A: progress of the cloth, B: amount of dust, C: the path.
const cloth = `vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=(p+vec2(.7,.35))/vec2(1.4,.7);float s=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);vec2 v=q*vec2(1.4,.7);${wood}float r=(1.-q.y)*3.999,f=floor(r),o=mod(f,2.),x=mix(q.x,1.-q.x,o),t=(f+x)*.25;float z=smoothstep(0.,.01,A*1.02-t);float u=.5+.5*sin(q.x*13.+sin(q.y*9.)*2.)*sin(q.y*11.+q.x*5.);float j=1.-smoothstep(0.,.09,min(fract(v.y*4.),1.-fract(v.y*4.)));float d=smoothstep(0.,.6,B*1.45-(1.-j*.55-u*.45))*(1.-z);c=mix(c,vec3(.68,.63,.56),d*.8);float y=fract(r);float ln=smoothstep(.07,.03,abs(y-.5))*step(.04,q.x)*step(q.x,.96);c=mix(c,mix(vec3(1.,.45,.7),vec3(.4,.8,1.),o),ln*C);return raw(mix(k,c,s));`;
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Images that repeat', 'Imágenes que se repiten') },
    pic('desk-wood-shader', '#1'),
    lines(['#2.1', 'Wood on every face', 'Madera en todas las caras'], ['#2.4', 'One image for each thing?', '¿Una imagen para cada cosa?'], ['#3.1', 'One meter of wood, used everywhere', 'Un metro de madera para todo']),
  ] },
  { id: 'maps', from: '#5', items: [
    kick('Three numbers in each pixel', 'Tres números en cada píxel'),
    pic('wood-maps', '#5'),
    table('1fr 1.8fr', [['#6.2', 'color', ['without light or shadows', 'sin luz ni sombras']], ['#6.3', ['roughness', 'rugosidad'], ['black shines, white is matte', 'negro brilla, blanco es mate']], ['#7.1', 'normal', ['which way it leans', 'hacia dónde se inclina']]], { lit: true }),
    lines(['#7.3', 'Flat: 0.5, 0.5 and 1. Light purple', 'Plano: 0.5, 0.5 y 1. Morado claro'], ['#7.5', 'No new vertices', 'Sin vértices nuevos'], ['#8.1', 'Color has a curve: sRGB', 'El color lleva una curva: sRGB'], ['#8.3', 'Not a color: Non-Color', 'Si no es un color: Non-Color'], ['#9.1', 'The light of the game makes the shadow', 'La sombra la pone la luz del juego']),
  ] },
  { id: 'nodes', from: '#10', items: [
    kick('The wood on the desk', 'La madera en la mesa'),
    act('c12-nodes', [['#10', 0], ['#13', 'new'], ['#14', 'space'], ['#15', 'images'], ['#16', 'files'], ['#16.2', 'nodes'], ['#17', 'nodes']]),
    table('1.5fr 1.6fr', [['#11.2', 'Add-ons', 'Node Wrangler'], ['#15.1', 'Ctrl + Shift + T', ['choose the images', 'elegir las imágenes']], ['#17', 'Home', ['see all the nodes', 'ver todos los nodos']]], { lit: true }),
    lines(['#12', 'The three images, in one folder', 'Las tres imágenes, en una carpeta'], ['#14.3', 'Each box is a node', 'Cada caja es un nodo'], ['#19.1', 'It uses the name of the file', 'Usa el nombre del archivo'], ['#20', 'From left to right', 'De izquierda a derecha'], ['#21', 'A shader does the same with code', 'Un shader hace lo mismo con código']),
  ] },
  { id: 'size', from: '#22', items: [
    kick('The real size', 'El tamaño real'),
    plane('#22', size, { h: 34, params: { A: [1.9, ['#23.2', 1, 1.4], ['#28.2', 1.4, 1], ['#28.2~0.7', 1, 1]], B: [0, ['#24', 1, .6], ['#29', 0, .6]] } }),
    table('1.2fr 1.6fr', [['#23.2', ['1 in the UV', '1 en la UV'], ['1 meter of wood', '1 metro de madera']], ['#24.2', ['the desk', 'la mesa'], ['U from 0 to 1.4', 'U de 0 a 1.4']], ['#26', 'F3', 'cube projection'], ['#27.1', 'Cube Size', '1']], { lit: true }),
    lines(['#24.1', 'Past 1, the image starts again', 'Después de 1, empieza otra vez'], ['#28.1', 'The meters one image covers', 'Los metros que ocupa una imagen'], ['#29.2', 'They overlap: the same wood', 'Se pisan: es la misma madera']),
  ] },
  { id: 'grain', from: '#30', items: [
    kick('The grain follows the piece', 'La veta sigue la pieza'),
    slot(
      plane('#30', grain, { h: 34, params: { A: [0, ['#31.1', 1, 1.2], ['#31.3', 0, 1]] }, out: '#32' }),
      act('c12-uv', [['#32', 'legs'], ['#33', 'turn'], ['#34', 'shift'], ['#35', 'look']], { at: '#32' })),
    table('1fr 1.8fr', [['#32', 'L', ['select a whole leg', 'elegir una pata entera']], ['#33.1', 'R', ['90: along the leg', '90: a lo largo de la pata']], ['#34', 'G, Y', ['0.05: away from the joint', '0.05: lejos de la junta']]], { lit: true }),
    lines(['#31.1', 'The grain goes along each piece', 'La veta va a lo largo de la pieza'], ['#31.3', 'On these legs, it goes across', 'En estas patas está cruzada'], ['#37', 'Everybody notices it', 'Todos lo notan']),
  ] },
  { id: 'half', from: '#38', items: [
    kick('A photo does not repeat', 'Una foto no se repite'),
    plane('#38', seam, { h: 36, params: { A: [0, ['#40.1', 1, 1.6]], B: [0], C: [0, ['#39.2', 1, 1], ['#40', 0, .8]] } }),
    lines(['#39.2', 'The borders do not match', 'Los bordes no coinciden'], ['#39.3', 'That line is the seam', 'Esa línea es la costura'], ['#40.1', 'Move it by half', 'Muévela la mitad'], ['#40.2', 'The seam is now in the center', 'La costura queda en el centro']),
  ] },
  { id: 'seam', from: '#41', items: [
    kick('Remove the seam', 'Borrar la costura'),
    act('c12-seam', [['#41', 0], ['#42', 'repeat'], ['#43', 'back'], ['#44', 'half'], ['#45', 'paint'], ['#46', 'clone'], ['#47', 'smear'], ['#48', 'test']]),
    table('1fr 1.8fr', [['#44', 'G', '0.5 · Tab · 0.5'], ['#46', 'Clone', ['Ctrl + click: copy from here', 'Ctrl + clic: copia de aquí']], ['#47', 'Smear', ['short strokes along the grain', 'trazos cortos con la veta']]], { lit: true }),
    lines(['#42.3', 'Twice: now you see the seams', 'Dos veces: se ven las costuras'], ['#44.1', 'A cross in the center', 'Una cruz en el centro'], ['#48', 'Check it again', 'Compruébalo otra vez'], ['#50.3', 'Cloning up and down cuts the lines', 'Clonar de arriba abajo las corta'], ['#50.4', 'Smearing joins them', 'Arrastrar las une']),
  ] },
  { id: 'good', from: '#51', items: [
    kick('A good image for repeating', 'Una buena imagen para repetir'),
    plane('#51', seam, { h: 34, params: { A: [1], B: [0, ['#51.1', 1, 2]], C: [0, ['#52', 1, 1.2]] } }),
    lines(['#51.1', 'Image, Save As', 'Image, Save As'], ['#51.2', 'If you do not save it, it is lost', 'Si no la guardas, se pierde'], ['#52.2', 'A dark knot shows up every time', 'Un nudo oscuro se ve cada vez'], ['#52.3', 'Nothing stands out', 'Nada llama la atención']),
  ] },
  { id: 'export', from: '#53', items: [
    kick('Export with images', 'Exportar con imágenes'),
    pic('wood-maps', '#53'),
    table('1.2fr 1.7fr', [['#54', 'F3', 'pack resources'], ['#56.2', ['green', 'verde'], ['roughness: .Y', 'rugosidad: .Y']], ['#56.2~0.5', ['blue', 'azul'], 'metal: .Z'], ['#57', ['desk-wood.glb', 'desk-wood.glb'], ['1.6 MB, 60 triangles', '1,6 MB, 60 triángulos']]], { lit: true }),
    lines(['#56', 'The images go inside the .glb', 'Las imágenes van dentro del .glb'], ['#57.2', 'Many objects, the same images', 'Muchos objetos, las mismas imágenes']),
  ] },
  { id: 'dust', from: '#58', items: [
    kick('The dust and the cloth', 'El polvo y el paño'),
    plane('#58', cloth, { h: 32, params: { A: [0, ['#59.2', 1, 2.6], ['#60', 0, .6], ['#63.1', 1, 5]], B: [.8, ['#61', .35, .8], ['#62', .9, 1.4]], C: [0, ['#63', .85, .6]] } }),
    table('1.1fr 1.8fr', [['#60.1', ['where', 'dónde'], ['what faces up: Y = 1', 'lo que mira arriba: Y = 1']], ['#61.1', ['first', 'antes'], ['the grooves', 'las ranuras']], ['#62.1', ['it changes', 'cambia'], ['color, shine and relief', 'color, brillo y relieve']], ['#63.1', ['the cloth', 'el paño'], ['each point has its turn', 'cada punto tiene su turno']]], { lit: true }),
    lines(['#59.1', 'A forgotten desk', 'Una mesa olvidada'], ['#63.2', 'Four passes, there and back', 'Cuatro pasadas, de ida y vuelta']),
  ] },
  { id: 'code', from: '#64', items: [
    kick('One number changes three things', 'Un número cambia tres cosas'),
    code('#64', ['Dust.cs', 'vec3 color = mix(tone, Three(Settings.DustColor), dust * 0.75f);\nfloat shine = (1f - rough) * (1f - dust);\nvec3 n = normalize(mix(grain, face, dust * 0.8f));'], ['Polvo.cs', 'vec3 color = mix(tono, Tres(Ajustes.ColorPolvo), polvo * 0.75f);\nfloat brillo = (1f - rugoso) * (1f - polvo);\nvec3 n = normalize(mix(veta, plana, polvo * 0.8f));']),
    table('1.3fr 1.6fr', [['#66.2', 'normal', ['the normal map', 'el mapa de normales']], ['#66.3', 'metal, rough', ['the roughness', 'la rugosidad']], ['#66.4', ['the others', 'las demás'], ['the color', 'el color']]], { lit: true }),
    lines(['#65', 'Color, shine and normal', 'Color, brillo y normal'], ['#66.1', 'The viewer looks at the name', 'El visor mira el nombre']),
  ] },
  { id: 'see', from: '#67', items: [
    kick('Look at it', 'Míralo'),
    hub('dust', [['#67', 0], ['#68', 'drop'], ['#69', 'hand'], ['#69.1', 'slide@2'], ['#70', 'slide@3'], ['#71', 'slide@4'], ['#72', 'turn'], ['#73', 'tint']]),
    lines(['#68', 'Drag desk-wood.glb', 'Arrastra desk-wood.glb'], ['#69.1', 'What fills first?', '¿Qué se llena primero?'], ['#70.1', 'Follow the cloth', 'Sigue el paño'], ['#71', 'Without relief, smooth wood', 'Sin relieve, madera lisa'], ['#72', 'The window, only where it is clean', 'La ventana, solo en lo limpio'], ['#73.1', 'Flour or ash', 'Harina o ceniza']),
  ] },
  { id: 'try', from: '#75', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('desk-wood-shader', '#75'),
    lines(['#77', 'Wood on the armchair', 'Madera en el sillón'], ['#78', 'Dust that falls again', 'Polvo que vuelve a caer'], ['#79', 'The clean circle of a plate', 'El círculo limpio de un plato'], ['#80', 'Your own photo, without seams', 'Tu propia foto, sin costuras'], ['#89.1', 'Lines, size and shine: why?', 'Líneas, tamaño y brillo: ¿por qué?']),
  ] },
];
