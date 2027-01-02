// Stage of "Wear, breaks and ruins": a wall that loses blocks in steps, how open each point is, and a turn that decides when the moss arrives.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// A wall of blocks. A: how much has fallen (0..1). B: the pile at its foot.
const wall = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.1);vec3 c=mix(vec3(.06,.06,.11),vec3(.09,.1,.17),U.y);c=mix(c,vec3(.14,.12,.1),step(p.y,0.));float j=floor(p.y/.5);float o=mod(j,2.)*.45;float i=floor((p.x+o)/.9);vec2 f=vec2((p.x+o)/.9-i,p.y/.5-j);float cx=(i+.5)*.9-o;float h=fract(sin(i*12.9+j*78.2)*437.5);float lim=4.-A*(1.5+max(0.,cx+1.)*1.15);float on=step(0.,j)*step(j,7.)*step(abs(cx),2.8)*step((j+.5)*.5,lim);float b=step(.03,f.x)*step(f.x,.97)*step(.05,f.y)*step(f.y,.95);c=mix(c,vec3(.55,.5,.43)*(.8+.3*h),on*b);for(int k=0;k<11;k++){float q=float(k);vec2 m=vec2(.9+fract(sin(q*7.1)*91.7)*2.4,.17+step(7.,q)*.32);float w=fract(sin(q*3.3)*57.3)*1.2-.6;vec2 d=p-m;d=vec2(cos(w)*d.x+sin(w)*d.y,-sin(w)*d.x+cos(w)*d.y);float s=.13+.16*fract(sin(q*5.7)*33.1);c=mix(c,vec3(.62,.56,.46)*(.7+.05*q),step(abs(d.x),s*1.3)*step(abs(d.y),s*.8)*step(q,B*11.-.5));}return raw(c);';
// A corner. A: where the point is, B: whether the rays are drawn.
const open = 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.4);vec3 c=vec3(.05,.05,.09);float solid=max(step(p.y,0.),step(p.x,-2.2)*step(p.y,2.6));vec2 o=vec2(mix(2.1,-2.02,A),.06);float d=length(p-o);float w=atan(p.y-o.y,p.x-o.x);float r=1.5;vec2 e=vec2(cos(w),sin(w));float hit=step(e.x,-.001)*step((-2.2-o.x)/min(e.x,-.001),r);float ray=smoothstep(.1,.05,abs(fract(w/.2618)-.5)*d)*step(d,r)*step(.02,w)*step(w,3.12);c=mix(c,mix(vec3(.4,.8,1.),vec3(1.,.4,.3),hit),ray*B*(1.-solid));float q=p.y<0.?clamp((p.x+2.2)/1.6,0.,1.):clamp(p.y/1.6,0.,1.);float ed=p.y<0.?smoothstep(-.9,0.,p.y):smoothstep(-3.1,-2.2,p.x);c=mix(c,mix(vec3(.16,.15,.14),vec3(.3,.28,.25)+vec3(.35,.3,.24)*(.25+.75*q),ed),solid);c=mix(c,vec3(1.,.8,.4),step(d,.09));return raw(c);';
// Moss that arrives by turns. A: how much it has grown. B: 1 shows the turns as numbers from dark to light.
const turns = 'vec2 p=U*vec2(8.,5.);float n=0.;float a=.55;vec2 q=p*1.3;for(int k=0;k<4;k++){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float h0=fract(sin(dot(i,vec2(127.1,311.7)))*4375.5);float h1=fract(sin(dot(i+vec2(1.,0.),vec2(127.1,311.7)))*4375.5);float h2=fract(sin(dot(i+vec2(0.,1.),vec2(127.1,311.7)))*4375.5);float h3=fract(sin(dot(i+vec2(1.,1.),vec2(127.1,311.7)))*4375.5);n+=a*mix(mix(h0,h1,f.x),mix(h2,h3,f.x),f.y);a*=.5;q=q*2.1+3.;}float j=floor(p.y/.62);float x=p.x/1.15+mod(j,2.)*.5;vec2 g=vec2(fract(x),fract(p.y/.62));float e=min(min(g.x,1.-g.x)*1.15,min(g.y,1.-g.y)*.62);float op=clamp(e/.24,0.,1.);float t=clamp(.1+op*.4+U.y*.3+(n-.5)*.75,0.,1.);vec3 s=vec3(.5,.46,.4)*(.55+.45*op)*(.8+.4*n);float m=smoothstep(0.,.04,A*1.1-t);vec3 v=mix(vec3(.07,.13,.03),vec3(.35,.5,.12),n);vec3 c=mix(s,v,m);c+=vec3(.25,.5,.15)*m*(1.-smoothstep(0.,.07,A*1.1-t))*step(.001,A);return raw(mix(c,vec3(t)*vec3(.9,.95,1.),B));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Wear, breaks and ruins', 'Desgaste, roturas y ruinas') },
    pic('ruins-moss', '#1'),
    lines(['#2.3', 'It looks unfinished', 'Parece sin terminar'], ['#3', 'It is missing a story', 'Le falta una historia'], ['#3.1', 'Each thing broke because of something', 'Cada cosa se rompió por algo']),
  ] },
  { id: 'story', from: '#5', items: [
    kick('What happened?', '¿Qué pasó?'),
    plane('#5', wall, { h: 42, params: { A: [0, ['#6', 1, 2.5]], B: [0, ['#7', 1, 2]] } }),
    lines(['#7', 'Missing above: it is below', 'Falta arriba: está abajo'], ['#8', 'Big: close. Small: far', 'Grande: cerca. Pequeño: lejos'], ['#9', 'What holds weight lasts longer', 'Lo que sostiene dura más']),
  ] },
  { id: 'falls', from: '#11', items: [
    kick('Read the ruin', 'Lee la ruina'),
    pic('ruins-falls', '#11'),
    lines(['#11.1', 'In a row, in order', 'En fila, en orden'], ['#11.2', 'You know which way it fell', 'Sabes hacia dónde cayó'], ['#13', 'Worn and broken, both', 'Gastado y roto, las dos cosas'], ['#13.1', 'Only rounded: soap', 'Solo redondo: jabón'], ['#13.2', 'Only broken: yesterday', 'Solo roto: ayer']),
  ] },
  { id: 'stone', from: '#14', items: [
    kick('A worn stone', 'Una piedra gastada'),
    act('c23-stone', [['#15', 'block'], ['#16', 'sub'], ['#17', 'rand'], ['#18', 'cut'], ['#19', 'fill']]),
    table('1.3fr 1.5fr', [['#15', 'Stone', '1.4, 0.7, 0.6'], ['#16.2', 'Number of Cuts', '5'], ['#17.1', 'Amount', '0.03'], ['#19', 'Bisect', 'Fill, Clear Outer']], { lit: true }),
    lines(['#21.1', 'Without points, nothing moves', 'Sin puntos, nada se mueve'], ['#23.3', 'The silhouette hardly changes', 'La silueta casi no cambia'], ['#24', 'Make four or five', 'Haz cuatro o cinco']),
  ] },
  { id: 'snap', from: '#25', items: [
    kick('A broken column', 'Una columna rota'),
    act('c23-snap', [['#27', 'column'], ['#28', 'cutter'], ['#29', 'rough'], ['#30', 'less'], ['#31', 'hide']]),
    table('1.3fr 1.5fr', [['#27', 'Column', '0.84, 0.84, 4.6'], ['#28', 'Break', '0, 14, 0'], ['#29.1', 'Randomize', '0.12'], ['#30', 'Boolean', 'Break']], { lit: true }),
    lines(['#33.3', 'The low side: where the blow came from', 'El lado bajo: de dónde vino el golpe'], ['#35.1', 'Intersect: the other piece', 'Intersect: el otro trozo']),
  ] },
  { id: 'joints', from: '#36', items: [
    kick('Along the joints', 'Por las juntas'),
    plane('#36', wall, { h: 42, params: { A: [0, ['#37.1', 1, 2.5]], B: [0] } }),
    lines(['#37.1', 'It is made of blocks', 'Está hecho de bloques']),
  ] },
  { id: 'wall', from: '#38', items: [
    kick('A wall that falls', 'Un muro que se cae'),
    act('c23-wall', [['#39', 'loose'], ['#40', 'origin'], ['#41', 'random'], ['#41.1', 'panel'], ['#42', 'remove'], ['#43', 'fall']]),
    table('1.3fr 1.5fr', [['#39.1', 'P', 'By Loose Parts'], ['#40.1', 'F3', 'origin to geometry'], ['#41.1', 'Location', '0.02'], ['#41.1', 'Rotation', '2']], { lit: true }),
    lines(['#45.1', 'Each block rests on two', 'Cada bloque se apoya en dos'], ['#46.3', 'Each one turns on its center', 'Cada uno gira en su centro'], ['#47.3', 'It only stops being perfect', 'Solo deja de ser perfecto']),
  ] },
  { id: 'place', from: '#48', items: [
    kick('Put it together', 'Monta la ruina'),
    pic('ruins-falls', '#48'),
    lines(['#50', 'The floor', 'El suelo'], ['#51', 'What is still standing', 'Lo que sigue en pie'], ['#52', 'What fell', 'Lo que cayó'], ['#53', 'The pile', 'El montón'], ['#54', 'A gap to walk through', 'Un hueco para pasar'], ['#55.1', 'A tilted line calls the eye', 'Una línea inclinada llama al ojo']),
  ] },
  { id: 'where', from: '#56', items: [
    kick('Where does it begin?', '¿Dónde empieza?'),
    plane('#56', turns, { h: 42, params: { A: [0, ['#57', .35, 2], ['#58', 0, .5], ['#58.2', .55, 4]], B: [0] } }),
    lines(['#57.2', 'Has it already arrived?', '¿Ha llegado ya?'], ['#58.2', 'The corners keep water', 'Los rincones guardan agua'], ['#58.5', 'Almost never on a new break', 'Casi nunca en una rotura nueva']),
  ] },
  { id: 'open', from: '#59', items: [
    kick('How open is a point', 'Cuánto aire tiene un punto'),
    plane('#59', open, { h: 42, params: { A: [0, ['#60.1', 1, 4]], B: [0, ['#60', 1, .6]] } }),
    lines(['#59.2', 'It only sees that point', 'Solo ve ese punto'], ['#60.1', 'It counts the free directions', 'Cuenta las direcciones libres']),
  ] },
  { id: 'bake', from: '#61', items: [
    kick('Store it in the vertices', 'Guárdalo en los vértices'),
    act('c23-bake', [['#61', 'tab'], ['#66', 'open'], ['#66.2', 'menu'], ['#67', 'bake']]),
    table('1.3fr 1.5fr', [['#61.1', ['red', 'rojo'], ['breaks', 'roturas']], ['#64', ['green', 'verde'], 'AO'], ['#65', ['blue', 'azul'], ['earth', 'tierra']], ['#66.2', 'Target', 'Active Color Attribute']], { lit: true }),
    lines(['#69.1', 'One piece of data per vertex', 'Un dato por vértice'], ['#70.1', 'It looks 1.2 meters away', 'Mira a 1.2 metros']),
  ] },
  { id: 'turn', from: '#72', items: [
    kick('A turn for each point', 'Un turno para cada punto'),
    plane('#72', turns, { h: 42, params: { A: [0, ['#74.1', .9, 4], ['#75', .5, 1]], B: [0, ['#73', 1, .8], ['#74.1', 0, .8]] } }),
    lines(['#73', 'Dark: early. Light: late', 'Oscuro: pronto. Claro: tarde'], ['#74.2', 'One number moves it', 'Un número lo mueve'], ['#75.2', 'The patches make it irregular', 'Las manchas lo desordenan'], ['#76.1', 'It is never black in the shadow', 'En la sombra nunca es negro']),
  ] },
  { id: 'see', from: '#77', items: [
    kick('Look at it', 'Míralo'),
    hub('ruins', [['#78', 'drop'], ['#79', 'grow'], ['#80', 'wet'], ['#81', 'flowers'], ['#82', 'edge'], ['#83', 'color']]),
    lines(['#79.1', 'Where does it begin?', '¿Por dónde empieza?'], ['#80.1', 'Darker from below', 'Más oscura desde abajo'], ['#83.1', 'Another plant, another world', 'Otra planta, otro mundo']),
  ] },
  { id: 'try', from: '#86', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('ruins-moss', '#86'),
    lines(['#87', 'The story of a fire', 'La historia de un incendio'], ['#88', 'Turn the moss into snow', 'Convierte el musgo en nieve'], ['#89', 'It grows from a fountain', 'Crece desde una fuente'], ['#90', 'It grows by itself', 'Crece solo'], ['#95.2', 'What three questions?', '¿Qué tres preguntas?']),
  ] },
];
