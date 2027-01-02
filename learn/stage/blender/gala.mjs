// Stage of "Gala clothes, crowns and armor": where armor bends, a plate above the body, plates that overlap, the rolled border, and what velvet, brocade and steel do with light.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float md(float a,float b){return a-b*floor(a/b);}vec3 room(float y,float x,float s){vec3 f=vec3(.10,.085,.075),k=mix(vec3(.75,.78,.85),vec3(.2,.25,.36),clamp(y*1.3,0.,1.));vec3 c=mix(f,k,smoothstep(-.05-s*.5,.05+s*.5,y));float w=smoothstep(.35-.05-s*.5,.4+s*.5,sin(x*4.))*smoothstep(.0-s*.5,.1+s*.5,y)*smoothstep(.8+s*.5,.7-s*.5,y);return c+vec3(1.,.95,.85)*w*(1.-s*.6);}';
// An arm with its pieces. A: how much it bends. B: plates. C: narrow plates. D: mail.
const arm = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 s=vec2(-2.9,1.1),e=vec2(-.2,-.5);float t=-.53+A*1.5;vec2 w=e+vec2(cos(t),sin(t))*2.9;float d=min(sg(p,s,e,.42),sg(p,e,w,.36));c=mix(c,vec3(.72,.5,.4),step(d,0.));vec2 u1=normalize(e-s),u2=normalize(w-e);float a=dot(p-s,u1),b=dot(p-e,u2);float h1=abs(dot(p-s,vec2(-u1.y,u1.x))),h2=abs(dot(p-e,vec2(-u2.y,u2.x)));float j=length(p-e);vec3 mail=vec3(.42,.44,.5)*(.6+.5*step(.25,abs(length(fract(p*6.+vec2(floor(p.y*6.)*.5,0.))-.5)-.1)));c=mix(c,mail,D*step(j,.62));float st=vec3(.7,.74,.82).x;vec3 steel=vec3(.68,.72,.8);c=mix(c,steel*(.6+.5*(1.-h1)),B*step(1.3,a)*step(a,2.5)*step(h1,.54));c=mix(c,steel*(.6+.5*(1.-h2)),B*step(.62,b)*step(b,2.5)*step(h2,.48));if(a>-.55&&a<1.3){float k=floor((a+.55)/.46),f=fract((a+.55)/.46);c=mix(c,steel*(.95-.45*f),C*step(h1,.70-.04*k));}return raw(c);' };
// A cut of the chest from above. A: the plate moves away. B: it is smoothed.
const plate = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);p.y+=1.1;vec3 c=bg(U);float a=atan(p.x,p.y),r=length(p/vec2(1.25,1.));float m=.16*sin(a*7.)*sin(a*3.+1.57)+.10*cos(a*11.);float R=1.7+m;c=mix(c,vec3(.72,.5,.4)*(.75+.12*r),step(r,R));float P=1.7+mix(m,.02,B)+.55*A;float d=abs(r-P);c=mix(c,vec3(.75,.8,.9),step(d,.07)*step(abs(a),1.35)*step(.02,A));return raw(c);' };
// Plates seen from the side. A: overlap. B: the arm bends.
const lames = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float S=mix(1.25,.78,A);vec2 q=vec2(0.,2.0);float t=0.;for(int k=0;k<4;k++){float f=float(k);vec2 u=vec2(sin(t),-cos(t)),n=vec2(u.y,-u.x);vec2 a=q-n*(1.5-.13*f);float d=sg(p,a,a+u*1.2,.055);c=mix(c,mix(vec3(.7,.75,.85),vec3(.95,.72,.35),f/3.),step(d,0.));vec2 b=q+n*(1.5-.13*f);d=sg(p,b,b+u*1.2,.055);c=mix(c,mix(vec3(.7,.75,.85),vec3(.95,.72,.35),f/3.),step(d,0.));q+=u*S;t+=B*.24;}return raw(c);' };
// The border of a plate: cut from the side on the left, seen from the front on the right. A: 0 cut, 1 rolled.
const edge = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);if(p.x<-.6){float d=sg(p,vec2(-2.7,2.6),vec2(-2.7,-.6),.09);vec2 q=p-vec2(-2.15,-.6);float a=atan(-q.y,-q.x);if(a<0.)a+=6.283;if(a<A*4.6)d=min(d,abs(length(q)-.55)-.09);c=mix(c,vec3(.75,.8,.9),step(d,0.));}else{float nx=p.x*.10;if(p.y>-.6)c=room(.25+.03*p.y,1.9+nx,.25)*vec3(.62,.64,.68);else if(p.y>-.6-1.1*A){float f=(-.6-p.y)/1.1;float an=f*3.14;c=room(cos(an),1.55+nx*.6,.03)*vec3(.72,.74,.78)+vec3(.9)*exp(-pow((f-.25)*14.,2.));}}c=mix(c,vec3(.05,.045,.09),step(abs(p.x+.5),.1));return raw(c);' };
// A ring of points. A: half of them go up. B: stones.
const ring = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float x=p.x*1.15;float i=floor(x),f=fract(x);float u=md(i,2.)<.5?1.-f:f;float top=.2+A*u*1.5;vec3 g=vec3(.85,.6,.25);c=mix(c,g*(.75+.25*u),step(p.y,top)*step(-1.5,p.y));float vx=min(f,1.-f)/1.15;float n=f<.5?i:i+1.;float ty=.2+A*(md(n,2.)<.5?1.5:0.);c=mix(c,vec3(1.,.5,.6),step(length(vec2(vx,p.y-ty)),.11)*step(-3.6,p.x)*step(p.x,3.6));float k=md(n,2.)<.5?1.:0.;vec2 q=vec2(vx,p.y+.75);float d=abs(q.x)+abs(q.y);c=mix(c,mix(vec3(.5,.02,.06),vec3(1.,.35,.4),step(q.y,abs(q.x)*.5+.02)*.5+.3*step(d,.2)),B*k*step(d,.36));return raw(c);' };
// A stone. A: 0 flat faces, 1 smooth.
const stone = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);for(int k=0;k<2;k++){float f=float(k);vec2 q=p-vec2(-1.9+3.8*f,0.);float a=atan(q.y,q.x),r=length(q);float s=floor(a/.7854+.5)*.7854;float R=mix(1.45*cos(.3927)/cos(a-s),1.42,f);if(r<R){vec2 n=f<.5?vec2(cos(s),sin(s))*step(.55*R,r)*.75:q/1.5;float l=f<.5?fract(sin(floor(a/.7854+.5)*3.7+T*.25)*4.3):0.;float v=.3+.5*clamp(dot(n,normalize(vec2(-.5,.8))),0.,1.)+.45*l*step(.55*R,r);c=vec3(.75,.05,.12)*v*1.5+vec3(1.,.7,.7)*(f<.5?step(.78,l)*step(.55*R,r)*.5:pow(max(1.-length(q-vec2(-.4,.5)),0.),6.));if(f<.5&&r<.55*R)c=vec3(.85,.12,.2);}}return raw(c);' };
// Hairs standing on a curved surface. A: 0 plastic, 1 velvet.
const velvet = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float r=length(p)/1.95;if(r<1.){float z=sqrt(1.-r*r);vec3 t=vec3(.62,.05,.12);vec3 a=t*(.35+.65*z)+vec3(.9)*pow(max(dot(vec3(p/1.95,z),normalize(vec3(-.3,.4,.9))),0.),40.);vec3 b=t*(.14+1.9*pow(1.-z,1.6))+vec3(.35,.16,.18)*pow(1.-z,4.);c=mix(a,b,A);}return raw(c);' };
// Little hairs from the side. A: where you look from.
const hairs = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);if(p.y<-1.2)c=vec3(.22,.015,.04);float i=floor(p.x/.42),f=(fract(p.x/.42)-.5)*.42;float h=step(abs(f),.075)*step(p.y,.5)*step(-1.2,p.y)*step(-3.4,p.x)*step(p.x,3.4);c=mix(c,mix(vec3(.3,.02,.06),vec3(.95,.25,.32),clamp((p.y+1.2)/1.7,0.,1.)),h);float t=A*1.25;for(int k=0;k<5;k++){float x=-1.05+.42*float(k)+.0;vec2 e=vec2(x-A*.6,mix(-1.2,.3,A)),o=e+vec2(-sin(t),cos(t))*3.6;float d=sg(p,e,o,.022);if(p.y<2.2)c=mix(c,vec3(.95,.75,.35),step(d,0.)*(1.-h*.0));}return raw(c);' };
// Two directions of thread. A: where the light is.
const silk = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float r=length(p),a=atan(p.x,p.y);float in_=step(r,1.15+.5*cos(a*6.))*step(.09,abs(r-.62));float x=mix(p.x,p.y,in_);float th=.75+.25*cos(x*38.);float s=mix(1.-A,A,in_);vec3 g=mix(vec3(.46,.38,.26),vec3(.62,.40,.14),in_);vec3 c=g*(.45+.95*s)*th+vec3(.5,.4,.2)*s*s*.5*th;return raw(c);' };
// A metal ball in a room. A: there is a room. B: polish. C: gold. D: the border is engraved.
const ball = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(bg(U),room(p.y*.36,p.x*.4+T*.0,.25)*.35,A);float r=length(p)/1.95;if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p/1.95,z);vec3 q=reflect(vec3(0.,0.,-1.),n);vec3 k=mix(vec3(.5),room(q.y,atan(q.x,q.z)+T*.15,1.-B),A);vec3 t=mix(vec3(.62,.64,.68),vec3(1.,.66,.26),C);c=k*t;c=mix(c,vec3(1.)*k,pow(1.-z,5.)*.6);}return raw(c);' };
// Rows of rings. A: each row moves half a ring.
const mail = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)/.9+20.;float y=floor(p.y);vec2 f=vec2(fract(p.x+A*.5*md(y,2.)),fract(p.y))-.5;float d=abs(length(f*vec2(1.,.9))-.38);vec3 c=mix(vec3(.05,.045,.09),vec3(.62,.66,.74)*(.65+.9*max(f.y,0.)),smoothstep(.12,.09,d));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Gala clothes, crowns and armor', 'Ropa de gala, coronas y armaduras') },
    pic('gala-two', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('Not only the shape', 'No es solo la forma'),
    P('#2', ball, { h: 46, params: { A: [0, ['#3', 1, 1]], B: [.9], C: [0] } }),
    lines(['#2.2', 'Only a color: it looks like plastic', 'Solo un color: parece plástico'], ['#3', 'How it answers the light', 'Cómo responde a la luz'], ['#3.1', 'Hard pieces, and three materials', 'Piezas duras y tres materiales']),
  ] },
  { id: 'bend', from: '#5', items: [
    kick('Where does it bend?', '¿Por dónde se dobla?'),
    P('#5', arm, { h: 42, params: { A: [0, ['#7', 1, 1.6], ['#8', .4, 1.4]], B: [0, ['#7.1', 1, .6]], C: [0, ['#8', 1, .6]], D: [0, ['#8~0.5', 1, .6]] } }),
    table('1.2fr 1.3fr', [['#7.1', ['Does not change', 'No cambia'], ['one whole plate', 'una placa entera']], ['#8', ['Bends a little', 'Se dobla poco'], ['narrow plates', 'láminas']], ['#8~0.5', ['Bends a lot', 'Se dobla mucho'], ['rings', 'anillos']]], { lit: true }),
  ] },
  { id: 'chest', from: '#9', items: [
    kick('From the chest', 'Del pecho'),
    act('c42-plate', [['#11', 'group'], ['#14', 'copy'], ['#17', 'fat'], ['#18', 'smooth'], ['#19', 'thick']]),
    table('1fr 1.1fr', [['#14', ['Copy', 'Copiar'], 'Shift + D, P'], ['#17', ['Separate', 'Separar'], 'Alt + S, 0.02'], ['#18', 'Smooth', '30'], ['#19', 'Solidify', '0.004']], { lit: true }),
  ] },
  { id: 'gap', from: '#21', items: [
    kick('Two centimeters', 'Dos centímetros'),
    P('#21', plate, { h: 46, params: { A: [.03, ['#21.1', 1, 1.2]], B: [0, ['#22.2', 1, 1.4]] } }),
    lines(['#21.1', 'There is padded cloth below', 'Debajo hay tela acolchada'], ['#22.1', 'A sheet of metal, curved with blows', 'Una chapa curvada a golpes'], ['#22.3', 'Smooth removes the muscles', 'Smooth borra los músculos']),
  ] },
  { id: 'lames', from: '#23', items: [
    kick('One plate, repeated', 'Una lámina, repetida'),
    act('c42-lames', [['#26', 'array'], ['#27', 'step'], ['#29', 'scale'], ['#30', 'thick']]),
    table('1fr 1fr', [['#27', 'Offset Z', '-0.62'], ['#28', 'Count', '4'], ['#29', 'Scale X, Y', '0.94'], ['#30', 'Solidify', '0.003']], { lit: true }),
  ] },
  { id: 'overlap', from: '#32', items: [
    kick('They overlap', 'Se solapan'),
    P('#32', lames, { h: 46, params: { A: [0, ['#32.3', 1, 1]], B: [0, ['#32.2', 1, 1.2], ['#32.3', 0, .8], ['#32.4', 1, 1.4]] } }),
    lines(['#32.2', 'With -1, a gap opens', 'Con -1, se abre un hueco'], ['#32.3', 'With -0.62, a part is hidden', 'Con -0.62, una parte queda escondida'], ['#33.1', 'The lower one fits inside', 'La de abajo entra dentro']),
  ] },
  { id: 'edge', from: '#34', items: [
    kick('The rolled border', 'El borde doblado'),
    P('#34', edge, { h: 46, params: { A: [0, ['#35.2', 1, 1.4]] } }),
    lines(['#35.2', 'Folded outwards', 'Doblado hacia fuera'], ['#36.3', 'It is round: it always has a bright line', 'Es redondo: siempre tiene una línea clara'], ['#37.1', 'Extrude and turn', 'Extruir y girar']),
  ] },
  { id: 'crown', from: '#38', items: [
    kick('Half of the points go up', 'La mitad de los puntos sube'),
    P('#38', ring, { h: 42, params: { A: [0, ['#39', 1, 1.6]], B: [0] } }),
  ] },
  { id: 'make', from: '#40', items: [
    kick('The crown in Blender', 'La corona en Blender'),
    act('c42-crown', [['#40', 'add'], ['#42', 'points'], ['#44', 'lift'], ['#45', 'thick'], ['#47', 'gem'], ['#48', 'around']]),
    table('1.4fr 1.3fr', [['#41', 'Vertices', '16'], ['#43', 'F3', 'checker deselect'], ['#44', ['Raise, open', 'Subir, abrir'], '0.05, 1.12'], ['#48', 'Array', 'Circle, 8']], { lit: true }),
  ] },
  { id: 'stone', from: '#51', items: [
    kick('Flat faces', 'Caras planas'),
    P('#51', stone, { h: 42, params: { A: [0] } }),
    lines(['#51.1', 'Cut: flat faces', 'Tallada: caras planas'], ['#51.2', 'Each one reflects something different', 'Cada una refleja una cosa distinta'], ['#51.3', 'Smoothed, it looks like candy', 'Suavizada, parece un caramelo']),
  ] },
  { id: 'ask', from: '#53', items: [
    kick('Three questions for the light', 'Tres preguntas a la luz'),
    table('1fr', [['#54', ['Where does it shine?', '¿Dónde brilla?']], ['#54~0.4', ['What color is the shine?', '¿De qué color es el brillo?']], ['#54~0.75', ['Does it change when you move?', '¿Cambia al moverte tú?']]], { lit: true }),
  ] },
  { id: 'hairs', from: '#55', items: [
    kick('Velvet: hairs standing up', 'Terciopelo: pelitos de punta'),
    P('#55', hairs, { h: 42, params: { A: [0, ['#56.2', 1, 1.6]] } }),
    lines(['#56.1', 'From the front: the dark bottom', 'De frente: el fondo oscuro'], ['#56.2', 'From the side: their lit sides', 'De lado: sus costados iluminados']),
  ] },
  { id: 'velvet', from: '#57', items: [
    kick('The edge is bright', 'El borde es claro'),
    P('#57', velvet, { h: 46, params: { A: [1, ['#57.1', 0, 1], ['#59', 1, 1]] } }),
    lines(['#57', 'Dark in the center', 'Oscuro en el centro'], ['#57.1', 'The opposite of plastic', 'Lo contrario del plástico'], ['#59.1', '1 - dot(hair, eye)', '1 - dot(pelo, ojo)']),
  ] },
  { id: 'silk', from: '#60', items: [
    kick('Brocade: two directions', 'Brocado: dos direcciones'),
    P('#60', silk, { h: 46, params: { A: [.5, ['#62.1', 1, 1], ['#62.2', 0, 1.2]] } }),
    lines(['#61', 'The same thread', 'El mismo hilo'], ['#61.2', 'Ground: along. Pattern: across', 'Fondo: a lo largo. Dibujo: a lo ancho'], ['#62.1', 'Light from one side: the pattern shines', 'Luz de un lado: brilla el dibujo'], ['#62.2', 'From the other: it goes dark', 'Del otro: se apaga']),
  ] },
  { id: 'steel', from: '#64', items: [
    kick('Steel shows the room', 'El acero enseña la sala'),
    P('#64', ball, { h: 46, params: { A: [0, ['#66', 1, 1.2]], B: [1], C: [0, ['#68', 1, 1]] } }),
    lines(['#65.2', 'An empty room: gray steel', 'Sala vacía: acero gris'], ['#66.1', 'Dark floor, bright sky, windows', 'Suelo oscuro, cielo claro, ventanas'], ['#68.1', 'Gold: the same with another tone', 'Oro: lo mismo con otro tono'], ['#68.3', 'Plastic always shines white', 'El plástico siempre brilla blanco']),
  ] },
  { id: 'mail', from: '#70', items: [
    kick('Chain mail', 'Cota de malla'),
    P('#70', mail, { h: 42, params: { A: [0, ['#71.3', 1, 1]] } }),
    lines(['#70.1', 'Second UV: distance to the border', 'Segundo UV: distancia al borde'], ['#71.1', 'Thousands of rings', 'Miles de anillos'], ['#71.3', 'Each row moves half a ring', 'Cada fila se mueve medio anillo']),
  ] },
  { id: 'see', from: '#72', items: [
    kick('Look at it', 'Míralo'),
    hub('gala', [['#73', 'drop:gala.glb'], ['#74', 'velvet'], ['#75', 'turn'], ['#76', 'motif'], ['#77', 'polish'], ['#78', 'engrave'], ['#79', 'color'], ['#80', 'drop:crown.glb']]),
    lines(['#74.1', 'The edge of the skirt', 'El borde de la falda'], ['#75.1', 'The flowers light up', 'Las flores se encienden'], ['#77.1', 'Blurry windows', 'Ventanas borrosas'], ['#80.1', 'The same shader', 'El mismo shader']),
  ] },
  { id: 'try', from: '#83', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#83', ring, { h: 38, params: { A: [1], B: [0, ['#85', 1, 1]] } }),
    lines(['#84', 'The plates of the waist', 'Las láminas de la cintura'], ['#85', 'Points of two heights', 'Puntas de dos alturas'], ['#86.1', 'A room at sunset', 'Una sala al atardecer'], ['#87', 'Rust', 'Óxido'], ['#88', 'A metal glove', 'Un guante de metal'], ['#96', 'Metal spoon or plastic one?', '¿Cuchara de metal o de plástico?']),
  ] },
];
