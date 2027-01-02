// Stage of "PBR materials": one ball that goes from plastic to metal and from mirror to matte, the pieces of the writing set, and the light of a candle that gets weaker with distance.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// A ball in a room with a window. A is the metal, B the roughness.
const ball = 'vec2 p=(U-.5)*vec2(1.6,1.)/.4;float r=length(p);vec3 k=vec3(.05,.04,.09);if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r));vec3 v=vec3(0.,0.,1.),d=reflect(-v,n);float s=.05+B;float w=smoothstep(.3+s,.3-s*.5,abs(d.x-.45))*smoothstep(.35+s,.35-s*.5,abs(d.y-.45));float bar=1.-.7*smoothstep(.05,.02,abs(d.x-.45))*(1.-min(B*3.,1.));vec3 room=vec3(.06,.05,.09)+vec3(.2,.2,.3)*smoothstep(-s,s,d.y)+vec3(2.6)*w*bar/(1.+B*3.);vec3 c=vec3(.7,.37,.05);float l=max(dot(n,normalize(vec3(.4,.6,.7))),0.);vec3 f=mix(vec3(.05)+.4*pow(1.-n.z,4.),c,A);vec3 o=c*(1.-A)*(.15+l*.9)+f*room;k=mix(k,pow(1.-exp(-o*1.6),vec3(.55)),smoothstep(1.,.985,r));}return raw(k);';
// A light at the height of the flame over a table: A is how strong it is.
const candle = 'vec2 p=(U-vec2(.5,.2))*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 q=p-vec2(0.,.42);float d=length(q);float w=.92+.08*sin(T*9.)*sin(T*5.7);k+=vec3(1.,.5,.16)*A*w*.02/(d*d+.03);float t=smoothstep(.004,-.004,p.y);vec2 e=vec2(p.x,-.42);float g=A*w*.42*.42/pow(dot(e,e),1.5);k=mix(k,vec3(.1,.14,.13)*(.25)+vec3(.6,.36,.18)*g*.5,t);float c=smoothstep(.034,.028,abs(p.x))*step(0.,p.y)*step(p.y,.36);k=mix(k,vec3(.85,.72,.55)*(.35+A*.65*smoothstep(0.,.36,p.y)),c);float f=length(q*vec2(1.6,.8)-vec2(0.,.0));k=mix(k,vec3(1.,.85,.5),A*smoothstep(.034,.026,f));return raw(k);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('PBR materials', 'Materiales PBR') },
    pic('writing-set-shader', '#1'),
    lines(['#2.2', 'What makes you tell them apart?', '¿Qué hace que los distingas?'], ['#2.3', 'Only another color: all plastic', 'Solo otro color: todo es plástico'], ['#3', 'How they give the light back', 'Cómo devuelven la luz']),
  ] },
  { id: 'three', from: '#5', items: [
    kick('Three values', 'Tres valores'),
    plane('#5', ball, { h: 32, params: { A: [0, ['#7~0.4', 1, 1.2]], B: [.35, ['#7~0.8', .04, 1]] } }),
    table('1.2fr 1.8fr', [['#7', 'Base Color', ['without shadows or highlights', 'sin sombras ni brillos']], ['#7~0.4', 'Metallic', ['0 no · 1 yes', '0 no · 1 sí']], ['#7~0.7', 'Roughness', ['0 mirror · 1 matte', '0 espejo · 1 mate']]], { lit: true }),
    lines(['#6.1', 'What it is like, not how it looks', 'Cómo es, no cómo se ve'], ['#6.3', 'By day, at night, next to a candle', 'De día, de noche, junto a una vela']),
  ] },
  { id: 'knobs', from: '#8', items: [
    kick('Try it on a sphere', 'Pruébalo en una esfera'),
    slot(
      act('c10-knobs', [['#8', 0], ['#9', 'view'], ['#10', 'new'], ['#11', 'new+6'], ['#12', 'metal'], ['#13', 'smooth'], ['#13~0.6', 'rough']], { out: '#15' }),
      plane('#15', ball, { h: 34, params: { A: [1, ['#15.4', 0, 1], ['#16', 1, .8]], B: [.12, ['#16.1', .02, .8], ['#16.2', .75, 1.6], ['#17', .2, 1]] } })),
    table('1.1fr 1.8fr', [['#15.1', ['metal', 'metal'], ['it only reflects, with its color', 'solo refleja, con su color']], ['#15.4', ['not metal', 'no metal'], ['white and weak reflection', 'reflejo blanco y débil']], ['#16.1', ['smooth', 'lisa'], ['a clear reflection', 'un reflejo claro']], ['#16.2', ['rough', 'áspera'], ['big, weak and blurry', 'grande, débil y borroso']]], { lit: true }),
    lines(['#9.1', 'Third ball: Material Preview', 'Tercera bola: Material Preview'], ['#11', 'Hex D9A441', 'Hex D9A441'], ['#13', 'A mirror, and then matte', 'Un espejo, y después mate'], ['#15.3', 'The reflection takes the base color', 'El reflejo toma el color base'], ['#16', 'One direction, or many', 'Una dirección, o muchas'], ['#17.2', 'It is metal, or it is not', 'Es metal o no lo es']),
  ] },
  { id: 'choose', from: '#18', items: [
    kick('Look, then answer', 'Mira y contesta'),
    table('1.3fr 1fr .6fr .8fr', [['#20', ['marble', 'mármol'], '3E5A50', '0', '0.12'], ['#20~0.5', ['brass', 'latón'], 'E6C372', '1', '0.2'], ['#21', ['old iron', 'hierro viejo'], '4A4744', '1', '0.6'], ['#21.2', ['varnished wood', 'madera con barniz'], '5A2E18', '0', '0.4'], ['#22', ['wax', 'cera'], 'F0E3C4', '0', '0.5'], ['#23.1', ['charcoal', 'carbón'], '0C0A09', '0', '0.9']], { lit: true, head: ['', 'Hex', 'Metal', ['rough', 'rugoso']] }),
    lines(['#20', '1. Is it metal?', '1. ¿Es metal?'], ['#21', '2. Do I see things reflected?', '2. ¿Veo cosas reflejadas?'], ['#22', '3. What color is it in the shade?', '3. ¿De qué color es a la sombra?'], ['#23', 'Never fully black or fully white', 'Nunca negro del todo ni blanco del todo']),
  ] },
  { id: 'metal', from: '#24', items: [
    kick('Marble and brass', 'Mármol y latón'),
    act('c10-metal', [['#24', 0], ['#28.1', 'stone'], ['#29', 'polish'], ['#30', 'brass'], ['#31', 'others'], ['#32', 'link'], ['#34', 'look']]),
    table('1fr 1.8fr', [['#29', 'Marble', '3E5A50 · 0 · 0.12'], ['#30.1', 'Brass', 'E6C372 · 1 · 0.2'], ['#32', 'Ctrl + L', 'Link Materials']], { lit: true }),
    lines(['#25', 'Inkwell, candle and pen', 'Tintero, vela y pluma'], ['#26', 'writing-set-start.blend', 'writing-set-start.blend'], ['#28.2', 'New, and a name', 'New, y un nombre'], ['#31.1', 'The candle holder goes last', 'El candelero, el último'], ['#34.1', 'Three pieces, one material', 'Tres piezas, un material'], ['#35', 'A name you understand', 'Un nombre que se entienda']),
  ] },
  { id: 'glass', from: '#36', items: [
    kick('Glass lets light through', 'El vidrio deja pasar la luz'),
    slot(
      act('c10-glass', [['#36', 0], ['#38', 'glass'], ['#39', 'through'], ['#40', 'ink'], ['#41', 'back']], { out: '#44' }),
      act('c10-ray', [['#44', 'scene'], ['#44~0.6', 'ray'], ['#45', 'material'], ['#45.1', 'trans'], ['#47', 'look']], { at: '#44' })),
    table('1.5fr 1.3fr', [['#39', 'Transmission', 'Weight 1'], ['#40', ['hide and show', 'esconder y mostrar'], 'H · Alt + H'], ['#44', ['Render tab', 'pestaña Render'], 'Raytracing'], ['#45.1', 'Settings', 'Raytraced Transm.']], { lit: true }),
    lines(['#43.1', 'Where is the ink?', '¿Dónde está la tinta?'], ['#43.2', 'The fast way forgets what is inside', 'El cálculo rápido olvida lo de dentro'], ['#47.1', 'Slower: games use tricks', 'Es más lento: los juegos usan trucos'], ['#48.2', 'IOR: water 1.33 · glass 1.5', 'IOR: agua 1.33 · vidrio 1.5']),
  ] },
  { id: 'wax', from: '#49', items: [
    kick('Light that goes in and comes out', 'Luz que entra y que sale'),
    act('c10-wax', [['#50', 'wax'], ['#51', 'sub'], ['#52', 'flame'], ['#52.1', 'emit'], ['#54', 'look']]),
    table('1.3fr 1.5fr', [['#51', 'Subsurface', 'Weight 0.4'], ['#52.1', 'Emission', 'FF9A3C · 2'], ['#54.1', 'Wood · Charcoal', ['your turn', 'te tocan a ti']]], { lit: true }),
    lines(['#51.1', 'It spreads inside', 'Se reparte por dentro'], ['#51.2', 'Also skin, milk and leaves', 'También piel, leche y hojas'], ['#52.2', 'The flame gives its own light', 'La llama da luz propia']),
  ] },
  { id: 'game', from: '#55', items: [
    kick('What reaches the game', 'Qué llega al juego'),
    act('c10-paint', [['#55', 0], ['#59', 'ink'], ['#60', 'convert'], ['#60~0.4', 'join'], ['#60~0.7', 'paint'], ['#61', 'glass']]),
    table('1fr 1fr .65fr .7fr .65fr', [['#57.2', ['brass', 'latón'], '00FF00', '0', '1', '0'], ['#57.2~0.4', ['glass', 'vidrio'], 'FF0000', '1', '0', '0'], ['#57.2~0.7', ['wax', 'cera'], '00FFFF', '0', '1', '1']], { lit: true, head: ['', 'Hex', ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul']] }),
    lines(['#56', 'Color, metal, roughness, emission', 'Color, metal, rugosidad, emisión'], ['#56.3', 'The viewer shows your shader', 'El visor enseña tu shader'], ['#59.1', 'The shader will paint the ink', 'La tinta la pinta el shader'], ['#63', 'From chapter 11: in images', 'Desde el capítulo 11: en imágenes']),
  ] },
  { id: 'candle', from: '#64', items: [
    kick('The light of a candle', 'La luz de una vela'),
    slot(
      plane('#64', ball, { h: 30, out: '#68', params: { A: [1], B: [.1, ['#67.1', .02, .8], ['#67.2', .7, 1.4]] } }),
      plane('#68', candle, { h: 30, params: { A: [.2, ['#68.1', 1, 1.2]] } })),
    table('1.2fr 1.7fr', [['#66.1', ['each material', 'cada material'], ['color, metal, roughness', 'color, metal, rugosidad']], ['#67.3', ['the total light', 'la luz total'], ['the same, spread out', 'la misma, repartida']], ['#68.2', ['further away', 'más lejos'], ['less light', 'menos luz']], ['#69.2', ['the ink', 'la tinta'], ['look at the height', 'mira la altura']]], { lit: true }),
    lines(['#65', 'Same materials, and an inkwell to empty', 'Los mismos materiales, y vaciar el tintero'], ['#68', 'A light that comes from a point', 'Una luz que sale de un punto'], ['#69.3', 'Below, ink; above, what is behind', 'Debajo, tinta; encima, lo de detrás']),
  ] },
  { id: 'numbers', from: '#70', items: [
    kick('The same numbers', 'Los mismos números'),
    table('1fr 1.8fr', [['#70', 'Hex', '3E5A50'], ['#70.2', 'Linear · RGB', '0.048 · 0.102 · 0.08'], ['#71', ['flame', 'llama'], '-0.08 · 0.015 · 0.143'], ['#71.3', ['in the viewer', 'en el visor'], '-0.533 · 0.347 · -0.1']], { lit: true }),
    lines(['#70.1', 'Light needs linear values', 'La luz pide valores lineales'], ['#71.1', 'Scale: 2 / 0.3 = 6.67', 'Escala: 2 / 0.3 = 6.67']),
  ] },
  { id: 'code', from: '#72', items: [
    kick('Read it in parts', 'Léelo por partes'),
    code('#72', ['WritingSet.cs', 'float a = max(rough * rough, 0.004f);\nfloat d = nh * nh * (a * a - 1f) + 1f;\nvec3 reflection = mix(white, color, metal);\nreturn (color * (1f - metal) + reflection * min(shine, 60f)) * nl;'], ['Escribania.cs', 'float a = max(rugoso * rugoso, 0.004f);\nfloat d = nh * nh * (a * a - 1f) + 1f;\nvec3 reflejo = mix(blanco, color, metal);\nreturn (color * (1f - metal) + reflejo * min(brillo, 60f)) * nl;']),
    plane('#72', candle, { h: 28, params: { A: [1] } }),
    lines(['#73', 'Metal reflects its own color', 'El metal refleja su propio color'], ['#73.1', 'The rest: 4% of white', 'Lo demás: un 4 % de blanco']),
  ] },
  { id: 'see', from: '#74', items: [
    kick('Look at it', 'Míralo'),
    hub('writing', [['#74', 0], ['#75', 'drop'], ['#76', 'slide'], ['#77', 'slide@1'], ['#77.1', 'slide@2'], ['#78', 'slide@4'], ['#78.1', 'turn'], ['#79', 'slide@5'], ['#80', 'tint']]),
    lines(['#75', 'Drag writing-set.glb', 'Arrastra writing-set.glb'], ['#76.1', 'Only the cold light of the window', 'Solo la luz fría de la ventana'], ['#77.1', 'From polished to old', 'De pulido a viejo'], ['#78.1', 'The window, reflected in the marble', 'La ventana, reflejada en el mármol'], ['#79', 'Empty and fill the inkwell', 'Vacía y llena el tintero'], ['#80', 'Red ink', 'Tinta roja']),
  ] },
  { id: 'try', from: '#82', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('writing-set-shader', '#82'),
    lines(['#84', 'Three objects from your home', 'Tres objetos de tu casa'], ['#85', 'Brass that looks like old iron', 'Latón que parezca hierro viejo'], ['#86', 'A silver lid', 'Una tapa de plata'], ['#87', 'Wind that blows the candle out', 'Un viento que apague la vela'], ['#94', 'Gold or plastic?', '¿Oro o plástico?']),
  ] },
];
