// Stage of "Retopology": rings that close, an eyelid over a ball, a hole filled with squares, what a normal map stores, a jaw that turns and two numbers in one.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}float bx(vec2 p,vec2 c,vec2 s,float r){vec2 q=abs(p-c)-s+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}vec2 dr(float a){return vec2(cos(a),sin(a));}';
// The rings of an eye (left) and of a mouth (right). A: they are drawn. B: how much they close. Squares between the rings.
const rings = { lib: B2 + 'vec3 rg(vec3 c,vec2 q,float k,float n,vec3 t,float A,float hole,vec3 ins){float top=q.y>0.?1.:0.;vec2 e=vec2(1.,.62);float y=q.y/mix(1.,k,1.);float a=atan(q.y/.62,q.x);float yy=abs(q.y)+.384*(1.-k)*(1.-smoothstep(0.,1.15,abs(q.y)))*(1.-smoothstep(.45,1.8,abs(q.x)));a=atan(sign(q.y+.0001)*yy/.62,q.x);float r2=length(vec2(q.x,yy/.62));float g=(r2-.62)/.33;float i=floor(g);float ed=abs(fract(g)-.5);float sp=abs(fract(a/6.2832*16.)-.5);if(r2<.62)return ins;if(g<4.){vec3 m=mix(vec3(.6,.44,.36),t,.55*A);float ln=max(smoothstep(.43,.47,ed),smoothstep(.5-.03/max(r2*.39,.1),.5-.015/max(r2*.39,.1),sp));return mix(m,vec3(.06),ln*A*.85);}return c;}', frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=vec3(.55,.4,.33)*(.9+.15*U.y);vec2 q=abs(fract(p/.5)-.5);float gl=smoothstep(.45,.48,max(q.x,q.y));c=mix(c,vec3(.08),gl*A*.8);float w=.5+.5*sin(T*1.6);float k=mix(1.,mix(1.,.22,w),B);float d=length(p-vec2(-2.,0.));vec3 eye=mix(vec3(.9,.88,.84),vec3(.2,.38,.42),step(d,.34));eye=mix(eye,vec3(.03),step(d,.15));c=rg(c,p-vec2(-2.,0.),k,4.,vec3(1.,.66,.2),A,0.,eye);c=rg(c,p-vec2(2.,0.),k,4.,vec3(1.,.35,.5),A,0.,vec3(.16,.03,.03));return raw(c);' };
// The eyelid from the side, over the ball. A: it closes. B: 0 one single piece, 1 four pieces.
const lid = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(-.4,0.);vec3 c=bg(U);float R=1.55;float d=length(p);c=mix(c,vec3(.9,.87,.83),step(d,R));c=mix(c,vec3(.25,.42,.48),step(d,R)*step(p.x,-1.22));c=mix(c,vec3(.03),step(d,R)*step(p.x,-1.42));float a0=2.05,a1=mix(2.5,3.55,A);vec2 h0=dr(a0)*(R+.35);float l=9.,j=9.;vec2 pr=h0;for(int i=1;i<=4;i++){float f=float(i)/4.;vec2 q=dr(mix(a0,a1,f))*(R+.16);if(B<.5)q=mix(h0,dr(a1)*(R+.16),f);l=min(l,sg(p,pr,q,.085));if(B>.5||i==4)j=min(j,length(p-q)-.13);pr=q;}l=min(l,sg(p,h0,h0+vec2(.5,1.1),.085));j=min(j,length(p-h0)-.13);float lo=sg(p,dr(3.75)*(R+.14),dr(4.3)*(R+.3),.085);l=min(l,lo);c=mix(c,vec3(.74,.52,.4),step(l,0.));c=mix(c,vec3(1.,.66,.2),step(j,0.));return raw(c);' };
// A hole. A: it is filled. B: one more edge, and a triangle is left over.
const fill = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=vec3(.5,.37,.31);vec2 q=abs(fract(p/.9+vec2(0.,.5)*0.)-.5);float ln=smoothstep(.46,.475,max(q.x,q.y));vec2 o=p-vec2(0.,0.);float in1=step(max(abs(o.x),abs(o.y)),1.8);vec2 id=floor(p/.9)+2.;float n=id.x+id.y*4.;float on=step(n,A*16.-.5+.0);vec3 hol=vec3(.06,.055,.1);vec3 f=mix(hol,vec3(.95,.6,.25),on);c=mix(c,f,in1);c=mix(c,vec3(.07),ln*mix(1.,on,in1));float bd=abs(max(abs(o.x),abs(o.y))-1.8);c=mix(c,vec3(1.,.85,.4),step(bd,.05));vec2 k=abs(fract(p/.9+.5)-.5)*.9;float dt=step(length(k),.1)*step(bd,.12);c=mix(c,vec3(1.,.4,.55),dt);vec2 x=p-vec2(.45,1.8);c=mix(c,vec3(.95,.25,.3),B*step(length(x),.14));float tr=max(max(-(p.y-1.0),p.y-1.8),abs(p.x-.45)-(p.y-.9)*.5);c=mix(c,vec3(.8,.2,.25),B*step(tr,0.));return raw(c);' };
// A surface from the side. The sculpt (thin line), the low mesh (thick) and the arrows that the image stores. A: the arrows follow the sculpt. B: the light that each place gets.
const store = { lib: B2 + 'float hs(float x){return .35*sin(x*1.05+.5)+.16*sin(x*3.3)+.1*sin(x*7.1+1.);}float hl(float x){float s=1.33;float i=floor(x/s),f=fract(x/s);return mix(hs(i*s),hs((i+1.)*s),f);}', frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,.5);vec3 c=bg(U);float y=hl(p.x);float e=.02;float dl=(hl(p.x+e)-hl(p.x-e))/(2.*e),ds=(hs(p.x+e)-hs(p.x-e))/(2.*e);vec2 n=normalize(mix(vec2(-dl,1.),vec2(-ds,1.),A));float li=max(dot(n,normalize(vec2(-.6,.8))),0.);vec3 f=mix(vec3(.45,.33,.28),vec3(.85,.6,.46)*li*1.1+vec3(.04,.04,.08),B);c=mix(c,f,step(p.y,y));c=mix(c,vec3(1.,.66,.2),step(abs(p.y-y),.05));c=mix(c,vec3(.55,.6,.8),step(abs(p.y-hs(p.x)),.02)*.9);float g=.5;float i=floor(p.x/g);for(int k=-2;k<=2;k++){float x=(i+float(k)+.5)*g;if(abs(x)>3.8)continue;float a1=(hl(x+e)-hl(x-e))/(2.*e),a2=(hs(x+e)-hs(x-e))/(2.*e);vec2 m=normalize(mix(vec2(-a1,1.),vec2(-a2,1.),A));vec2 o=vec2(x,hl(x)+.06);float s=sg(p,o,o+m*.75,.02);vec2 t=o+m*.85;vec2 w=p-t;float hd=max(abs(dot(w,vec2(-m.y,m.x)))+dot(w,m)*.55-.02,-dot(w,m)-.16);c=mix(c,vec3(.5,.9,.8),step(min(s,hd),0.));}return raw(c);' };
// A jaw from the side. A: 0 it goes straight down, 1 it turns near the ear. B: the path of the chin.
const jaw = { lib: B2 + 'vec2 rt(vec2 p,float a){return vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));}', frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(-.3,-.5);vec3 c=bg(U);float w=.5-.5*cos(T*1.7);vec2 h=vec2(.55,-.35);float an=.5*w;vec2 q=mix(p+vec2(0.,.75*w),h+rt(p-h,-an*-1.),step(.5,A));vec3 s=vec3(.72,.5,.38);float sk=length((p-vec2(.35,.75))/vec2(1.75,1.35))-1.;sk=min(sk,max(bx(p,vec2(-.75,-.1),vec2(.85,.75),.3),-.72-p.y));float j=min(min(sg(q,h,vec2(.35,-1.35),.26),sg(q,vec2(.35,-1.35),vec2(-1.35,-1.75),.3)),max(bx(q,vec2(-.85,-1.25),vec2(.72,.45),.12),q.y+.82));float nk=sg(p,vec2(.95,-.6),vec2(1.25,-2.6),.55);c=mix(c,s*.6,step(nk,0.));c=mix(c,s*.85,step(j,0.));c=mix(c,s,step(sk,0.));float no=max(max(-(p.x+2.05),p.x+1.55),abs(p.y-.0)-(p.x+2.05)*.6);c=mix(c,s,step(no,0.));c=mix(c,vec3(.05),step(length(p-vec2(-1.05,.4)),.1));vec2 ch=vec2(-1.6,-1.85);float pa=mix(step(abs(p.x-ch.x-.0),.03)*step(p.y,ch.y)*step(ch.y-.75,p.y),step(abs(length(p-h)-length(ch-h)),.03)*step(atan(p.y-h.y,-(p.x-h.x)),atan(ch.y-h.y,-(ch.x-h.x)))*step(-1.15,atan(p.y-h.y,-(p.x-h.x)))*step(p.x,h.x),step(.5,A));c=mix(c,vec3(.5,.9,.8),pa*B);c=mix(c,vec3(1.,.66,.2),step(abs(length(p-h)-.16),.04)*step(.5,A));return raw(c);' };
// Two numbers in one: the type takes the even numbers and the place is added. A: the place goes from 0 to 1. B: floor cuts it.
const pack = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float x=(p.x+3.5)/1.17;float w=.5+.5*sin(T*1.3);for(int i=0;i<3;i++){float f=float(i);vec3 k=i==0?vec3(.5,.6,.95):i==1?vec3(1.,.66,.2):vec3(1.,.4,.55);float b=max(abs(x-f*2.-.5)-.5,abs(p.y)-.55);c=mix(c,mix(k*.35,k,step(x-f*2.,w)*A),step(b,0.));c=mix(c,k,step(abs(b),.02));float m=step(abs(x-f*2.-w),.03)*step(abs(p.y),.8)*A;c=mix(c,vec3(1.),m);float z=step(length((p-vec2(f*2.*1.17-3.5,-1.25))),.16);c=mix(c,k,z*B);}float ax=step(abs(p.y+.75),.015)*step(0.,x)*step(x,6.);c=mix(c,vec3(.5,.52,.65),ax);float tk=step(abs(fract(x+.5)-.5)*1.17,.015)*step(abs(p.y+.75),.12)*step(-.1,x)*step(x,6.1);c=mix(c,vec3(.7,.72,.85),tk);return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Retopology', 'Retopología') },
    pic('retopo-three', '#1'),
  ] },
  { id: 'mold', from: '#2', items: [
    kick('A new mesh on top', 'Una malla nueva encima'),
    pic('retopo-three', '#2'),
    lines(['#2.2', 'Thousands of triangles, no order', 'Miles de triángulos, sin orden'], ['#3.1', 'The sculpt is the mold', 'La escultura es el molde'], ['#3.2', 'The new mesh is the one that moves', 'La malla nueva es la que se mueve']),
  ] },
  { id: 'auto', from: '#5', items: [
    kick('Only remove triangles?', '¿Solo quitar triángulos?'),
    act('c38-auto', [['#8', 'decimate'], ['#9', 'ratio'], ['#10', 'look']]),
    lines(['#9.1', '2% is left', 'Queda el 2 %'], ['#12.3', 'It does not know there is a mouth', 'No sabe que ahí hay una boca'], ['#12.4', 'From one lip to the other', 'De un labio al otro']),
  ] },
  { id: 'rings', from: '#13', items: [
    kick('Rings', 'Anillos'),
    P('#13', rings, { h: 46, params: { A: [0, ['#14', 1, .9]], B: [0, ['#14.1', 1, .8]] } }),
    lines(['#14.1', 'The muscle of the eye is a ring', 'El músculo del ojo es un anillo'], ['#15.1', 'All the edges get closer', 'Todas las aristas se acercan'], ['#16.1', 'A row of squares has a direction', 'Una fila de cuadrados tiene dirección']),
  ] },
  { id: 'lid', from: '#17', items: [
    kick('An eyelid covers a ball', 'Un párpado cubre una bola'),
    P('#17', lid, { h: 44, params: { A: [0, ['#17.2~0.4', 1, 1.1]], B: [0, ['#17.3~0.6', 1, .1]] } }),
    lines(['#17.3', 'One row goes through the ball', 'Una sola fila atraviesa la bola'], ['#17.3~0.6', 'With four, it goes around it', 'Con cuatro, la rodea']),
  ] },
  { id: 'eye', from: '#18', items: [
    kick('The first ring', 'El primer anillo'),
    act('c38-eye', [['#19', 'circle'], ['#21', 'flat'], ['#22', 'mirror'], ['#23', 'wrap'], ['#25', 'rings'], ['#27', 'look']]),
    table('1.2fr 1.6fr', [['#19', ['vertices', 'vértices'], '16'], ['#21', 'S, Z', '0.6'], ['#23', 'Shrinkwrap', 'Above Surface'], ['#25.1', 'E, S', '1.2 · 1.25 · 1.3']], { lit: true }),
  ] },
  { id: 'fill', from: '#30', items: [
    kick('Join the rings', 'Unir los anillos'),
    act('c38-fill', [['#33', 'border'], ['#34', 'fill'], ['#35', 'smooth'], ['#35~0.8', 'look']]),
    table('1.2fr 1.6fr', [['#32', 'In Front', ['always visible', 'siempre visible']], ['#33', 'Alt + clic', ['the border', 'el borde']], ['#34', 'F3', 'grid fill']], { lit: true }),
  ] },
  { id: 'even', from: '#37', items: [
    kick('An even number', 'Un número par'),
    P('#37', fill, { h: 46, params: { A: [0, ['#37.1', 1, 1.8]], B: [0, ['#37.2', 1, .4], ['#38', 0, .4]] } }),
    lines(['#37.1', '16 edges: only squares', '16 aristas: solo cuadrados'], ['#37.2', 'One is left over', 'Sobra una'], ['#38.2', 'A pole: five edges', 'Un polo: cinco aristas']),
  ] },
  { id: 'quad', from: '#39', items: [
    kick('What does not move', 'Lo que no se mueve'),
    act('c38-quad', [['#41', 'data'], ['#42', 'voxel'], ['#43', 'big'], ['#44', 'quad'], ['#45', 'dialog'], ['#46', 'small'], ['#48', 'look']]),
    table('1.3fr 1.5fr', [['#42', 'Voxel Size', '0.005'], ['#43.1', 'S', '20'], ['#45', 'Number of Faces', '3000'], ['#46.1', 'S', '0.05']], { lit: true }),
  ] },
  { id: 'seams', from: '#50', items: [
    kick('Open the mesh', 'Abrir la malla'),
    act('c38-seams', [['#53', 'loop'], ['#54', 'back'], ['#54~0.6', 'other'], ['#55', 'seam'], ['#56', 'uv'], ['#58', 'look']]),
    lines(['#53', 'The line behind the ear', 'La línea de detrás de la oreja'], ['#56', 'Minimum Stretch', 'Minimum Stretch'], ['#58.2', 'Almost nobody looks there', 'Casi nadie mira ahí']),
  ] },
  { id: 'bake', from: '#59', items: [
    kick('The detail, to an image', 'El detalle, a una imagen'),
    act('c38-bake', [['#61', 'panel'], ['#62', 'active'], ['#63', 'pick'], ['#64', 'bake'], ['#65', 'done']]),
    table('1.5fr 1.2fr', [['#62.1', 'Extrusion', '0.007'], ['#62.1~0.6', 'Max Ray Distance', '0.02'], ['#63.1', ['last', 'la última'], ['the clean one', 'la limpia']]], { lit: true }),
  ] },
  { id: 'store', from: '#68', items: [
    kick('What it stores', 'Qué guarda'),
    P('#68', store, { h: 42, params: { A: [0, ['#68.1', 1, 1.2]], B: [0, ['#68.3', 1, .8]] } }),
    lines(['#68.1', 'Where the surface faces', 'Hacia dónde mira la superficie'], ['#68.2', 'Not its shape', 'Su forma, no'], ['#68.4', 'The outline is the one of the mesh', 'El contorno es el de la malla']),
  ] },
  { id: 'move', from: '#70', items: [
    kick('A movement test', 'Una prueba de movimiento'),
    pic('retopo-open', '#70'),
    lines(['#71', 'A mesh is not judged when still', 'Una malla no se juzga quieta'], ['#72.1', 'Lower lip 1, upper lip 0', 'Labio de abajo 1, el de arriba 0'], ['#72.3', 'And copied to the other two', 'Y se copian a las otras dos']),
  ] },
  { id: 'jaw', from: '#74', items: [
    kick('Turn, not lower', 'Girar, no bajar'),
    P('#74', jaw, { h: 46, params: { A: [1, ['#74.2', 0, .1], ['#75', 1, .1]], B: [0, ['#74.1', 1, .5]] } }),
    lines(['#74.1', 'The chin draws an arc', 'El mentón dibuja un arco'], ['#74.2', 'Straight down, the face gets longer', 'En línea recta, la cara se alarga'], ['#75', 'The normal turns too', 'La normal también gira']),
  ] },
  { id: 'pack', from: '#76', items: [
    kick('Two numbers in one', 'Dos números en uno'),
    P('#76', pack, { h: 42, params: { A: [0, ['#76.3', 1, .8]], B: [0, ['#76.4', 1, .5]] } }),
    lines(['#76.2', 'The type: 0, 2, 4', 'El tipo: 0, 2, 4'], ['#76.3', 'The place, from 0 to 1, is added', 'El lugar, de 0 a 1, se suma'], ['#76.4', 'floor separates them', 'floor los separa'], ['#77.1', 'fwidth: from pixel to pixel', 'fwidth: de píxel a píxel']),
  ] },
  { id: 'see', from: '#79', items: [
    kick('Look at it', 'Míralo'),
    hub('retopo', [['#80', 'drop:retopo.glb'], ['#81', 'mouth'], ['#82', 'lid'], ['#83', 'talk'], ['#84', 'detail']]),
    lines(['#81.1', 'And the first and the third?', '¿Y la primera y la tercera?'], ['#82.1', 'The rings close together', 'Los anillos se cierran juntos'], ['#84.1', 'Only an image changes', 'Solo cambia una imagen']),
  ] },
  { id: 'try', from: '#87', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#87', rings, { h: 44, params: { A: [1], B: [1] } }),
    lines(['#88', 'The rings of a hand', 'Los anillos de una mano'], ['#89', 'Close only one eye', 'Cerrar un solo ojo'], ['#90', 'a, o, m', 'a, o, m'], ['#91', '1,500 triangles', '1 500 triángulos'], ['#98', 'A glove that closes, and a statue', 'Un guante que se cierra, y una estatua']),
  ] },
];
