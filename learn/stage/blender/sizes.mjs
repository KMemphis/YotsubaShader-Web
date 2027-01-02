// Stage of "Sizes": the same figure scaled and with other proportions, a wall with its own ruler, two threads that swing, a camera that goes down and a border with a grain in centimeters.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-mix(ra,rb,h);}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}float man(vec2 p,float hd,float w,float ft){p.x=abs(p.x);float d=length((p-vec2(0.,1.-hd))*vec2(1.25,1.))-hd;d=min(d,sg(p,vec2(0.,1.-hd),vec2(0.,1.-hd*2.-.08),hd*.5,hd*.6));d=min(d,sg(p,vec2(0.,1.-hd*2.-.03-.085*w),vec2(0.,.52),.088*w,.075*w));d=min(d,sg(p,vec2(.085*w,1.-hd*2.-.01-.085*w),vec2(.19*w,.48),.034*w,.022*w));d=min(d,length(p-vec2(.2*w,.45))-.03*ft);d=min(d,sg(p,vec2(.045*w,.52),vec2(.06*w,.05),.045*w,.03*w));d=min(d,sg(p,vec2(.058*w,.024*ft),vec2(.058*w+.03*ft,.024*ft),.024*ft,.02*ft));return d;}';
// Three figures of the same height on the screen. A: the middle one becomes a giant, the right one a tiny being. B: real size.
const three = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);p.y+=2.2;c=mix(c,vec3(.13,.17,.09),step(p.y,0.));float h1=mix(3.4,1.45,B),h2=mix(3.4,4.5,B),h3=mix(3.4,.36,B);float a=man((p-vec2(-2.7,0.))/h1,.068,1.,1.)*h1;float b=man((p-vec2(0.,0.))/h2,mix(.068,.053,A),mix(1.,1.3,A),mix(1.,1.5,A))*h2;float d=man((p-vec2(2.6,0.))/h3,mix(.068,.135,A),mix(1.,.95,A),mix(1.,1.45,A))*h3;c=mix(c,vec3(.5,.62,.78),step(a,0.));c=mix(c,vec3(.72,.56,.4),step(b,0.));c=mix(c,vec3(.45,.75,.4),step(d,0.));return raw(c);' };
// A cube and its weight. A: the side goes from 1 to 2.
const cube = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);p.y+=1.9;c=mix(c,vec3(.13,.17,.09),step(p.y,0.));float s=mix(1.3,2.6,A);vec2 q=p-vec2(-2.9,0.);if(q.x>0.&&q.x<1.3&&q.y>0.&&q.y<1.3)c=vec3(.5,.62,.78);q=p-vec2(.3,0.);if(q.x>0.&&q.x<s&&q.y>0.&&q.y<s){c=vec3(.72,.56,.4);vec2 g=abs(fract(q/1.3)-.5);c*=1.-.35*A*step(.475,max(g.x,g.y));}float y=q.y;if(q.x>0.&&q.x<s&&y<.0&&y>-.14)c=vec3(1.,.42,.55);if(p.x>-2.9&&p.x<-1.6&&p.y<0.&&p.y>-.14)c=vec3(1.,.42,.55);return raw(c);' };
// A wall. A: how big. B: the ruler is applied (real bricks).
const wall = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.);vec3 c=bg(U);c=mix(c,vec3(.13,.17,.09),step(p.y,0.));for(int i=0;i<2;i++){float s=i==0?1.:mix(1.,2.9,A);vec2 q=p-vec2(i==0?-3.2:-.9,0.);if(q.x>0.&&q.x<1.35*s&&q.y>0.&&q.y<1.35*s){vec2 k=q/(i==0?1.:mix(s,1.,B));k/=vec2(.45,.19);float r=floor(k.y);k.x+=mod(r,2.)*.5;vec2 g=abs(fract(k)-.5);float m=max(smoothstep(.44,.47,g.x),smoothstep(.38,.43,g.y));c=mix(vec3(.62,.25,.16)*(.75+.5*hs(vec2(floor(k.x),r))),vec3(.75,.7,.62),m);}}return raw(c);' };
// Two threads. A: the long one is four times longer. B: they swing.
const swing = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);p.y-=2.2;for(int i=0;i<2;i++){float l=i==0?1.:mix(1.,4.,A);float a=.42*B*sin(T*4.2/sqrt(l))/mix(1.,1.45,i==0?0.:A);vec2 o=vec2(i==0?-2.:1.5,0.);vec2 e=o+l*vec2(sin(a),-cos(a));float d=sg(p,o,e,.02,.02);c=mix(c,vec3(.7,.7,.78),step(d,0.));d=length(p-e)-.2;c=mix(c,i==0?vec3(.45,.75,.4):vec3(.72,.56,.4),step(d,0.));}c=mix(c,vec3(.35,.33,.4),step(-.06,p.y));return raw(c);' };
// Threads against pixels. A: distance. B: the detail fades.
const dots = { lib: B2, frag: 'vec2 q=floor(U*vec2(64.,40.))/vec2(64.,40.);vec2 o=(q-.5)*vec2(8.,5.)*mix(1.,7.,A);float w=sin(o.x*9.)*sin(o.y*9.);float v=mix(1.,1.-smoothstep(1.5,4.,mix(1.,7.,A)),B);float st=.8+.3*ns(o*.35);vec3 c=vec3(.3,.45,.55)*st*(1.+.55*w*v);vec2 g=fract(U*vec2(64.,40.));c*=1.-.18*max(step(g.x,.08),step(g.y,.08));return raw(c);' };
// The border that climbs over two bodies. A: how far. B: the grain grows with the body (wrong). C: the burning edge.
const melt = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.2);vec3 c=bg(U);c=mix(c,vec3(.13,.17,.09),step(p.y,0.));for(int i=0;i<2;i++){float h=i==0?4.3:1.1;vec2 o=vec2(i==0?-1.2:2.3,0.);float d=man((p-o)/h,i==0?.053:.125,i==0?1.3:.95,1.4)*h;if(d<0.){float g=mix(.17,h*.11,B);float n=ns(p/g)*.7+ns(p*2.7/g)*.3;float f=(p.y-o.y)+(n-.5)*g*2.6-(A*(h*1.06+g*2.6)-g*1.3);if(f>0.){c=i==0?vec3(.72,.56,.4):vec3(.45,.75,.4);c=mix(c,vec3(1.,.72,.25),(1.-smoothstep(0.,.10,f))*C);}}}return raw(c);' };
// Light behind two hands. A: the lamp turns on.
const thin = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float l=length(p-vec2(0.,.3));c+=vec3(1.,.8,.5)*A*.9/(l*l*1.3+.7);for(int i=0;i<2;i++){float r=i==0?1.5:.38;float w=i==0?-1.9:2.;float d=length((p-vec2(w,.1))*vec2(1.25,1.))-r;if(d<0.){float t=sqrt(max(0.,-d*(2.*r+d)))*2.;vec3 s=vec3(.62,.38,.28)*mix(1.,.3,A);c=s+A*vec3(1.1,.3,.14)*exp(-t*2.3);}}return raw(c);' };
// A camera in front of a giant. A: it goes down and close. B: it looks up.
const cam = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,2.1);vec3 c=bg(U);c=mix(c,vec3(.13,.17,.09),step(p.y,0.));vec2 e=vec2(mix(-3.3,-1.3,A),mix(2.,.28,A));float a=mix(0.,.72,B);vec2 q=p-e;q=vec2(cos(a)*q.x+sin(a)*q.y,-sin(a)*q.x+cos(a)*q.y);float w=mix(.36,.62,B);if(q.x>0.&&abs(q.y)<q.x*w)c+=vec3(.16,.14,.07)*exp(-q.x*.18);float d=man((p-vec2(1.9,0.))/4.4,.053,1.3,1.5)*4.4;c=mix(c,vec3(.72,.56,.4)*(abs(q.y)<q.x*w?1.:.55),step(d,0.));vec2 b=abs(q+vec2(.22,0.))-vec2(.24,.15);c=mix(c,vec3(.8,.8,.86),step(max(b.x,b.y),0.));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Sizes', 'Tamaños') },
    pic('sizes-three', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('Bigger is not enough', 'Más grande no basta'),
    P('#2', three, { h: 46, params: { A: [0, ['#3.2', 1, 1.6]], B: [0] } }),
    lines(['#2.3', 'The same person, closer', 'La misma persona, más cerca'], ['#3.1', 'You work size out', 'El tamaño se deduce'], ['#3.3', 'Nothing left to compare', 'Nada con lo que comparar']),
  ] },
  { id: 'heads', from: '#5', items: [
    kick('Count the heads', 'Cuenta las cabezas'),
    P('#5', three, { h: 40, params: { A: [1], B: [0, ['#6.3', 1, 1.6]] } }),
    table('1.4fr 1fr', [['#6.1', ['adult', 'adulto'], '7.5'], ['#6.3', ['giant', 'gigante'], '9']], { lit: true }),
  ] },
  { id: 'weight', from: '#7', items: [
    kick('Twice the side', 'El doble de lado'),
    P('#7', cube, { h: 44, params: { A: [0, ['#7.2', 1, 1.4]] } }),
    lines(['#7.2', 'Weight × 8, base × 4', 'Peso × 8, base × 4'], ['#7.3', 'Thicker legs', 'Piernas más gruesas']),
  ] },
  { id: 'giant', from: '#8', items: [
    kick('Grow and change', 'Crecer y cambiar'),
    act('c49-giant', [['#10.1', 'scale'], ['#11', 'head'], ['#14', 'hands'], ['#15', 'local'], ['#15.2~.7', 'look']]),
    table('1.1fr 1.5fr', [['#10.1', 'S  2.6', ['the same, bigger', 'igual, más grande']], ['#13', 'L  S  0.7', ['small head', 'cabeza pequeña']], ['#15.2', 'L  S  1.35', ['hands and feet', 'manos y pies']]], { lit: true }),
  ] },
  { id: 'done', from: '#17', items: [
    kick('The man of chapter 43', 'El hombre del capítulo 43'),
    P('#17', three, { h: 46, params: { A: [0, ['#19.2', 1, 1.6]], B: [1] } }),
    lines(['#17.1', 'L: the whole loose piece', 'L: toda la pieza suelta'], ['#18.1', 'Each one from its center', 'Cada una desde su centro'], ['#19.2', 'Nine heads, more weight', 'Nueve cabezas, más peso']),
  ] },
  { id: 'tiny', from: '#20', items: [
    kick('Not a child', 'No es un niño'),
    act('c49-tiny', [['#21.1', 'scale'], ['#23', 'head'], ['#24', 'thin'], ['#25', 'feet'], ['#25~.8', 'look']]),
    table('1.1fr 1.5fr', [['#21.1', 'S  0.2', '34 cm'], ['#23', 'L  S  1.9', ['big head', 'cabeza grande']], ['#24.1', 'S  X  0.8', ['narrow body', 'cuerpo estrecho']], ['#25', 'S  1.4', ['big feet', 'pies grandes']]], { lit: true }),
  ] },
  { id: 'acorn', from: '#27', items: [
    kick('What it would find', 'Lo que encontraría'),
    pic('sizes-tiny', '#27', { w: 62 }),
    lines(['#27.3', 'A beard, wrinkles, a pose', 'Barba, arrugas, postura'], ['#28.3', 'Everybody knows an acorn', 'Todos conocen una bellota']),
  ] },
  { id: 'apply', from: '#30', items: [
    kick('A centimeter is a centimeter', 'Un centímetro es un centímetro'),
    act('c49-apply', [['#34', 'scale'], ['#35', 'apply'], ['#35.1~.7', 'look']]),
    table('1.1fr 1.5fr', [['#34', 'S  2.6', ['big bricks', 'ladrillos grandes']], ['#35', 'Ctrl + A', ['many bricks', 'muchos ladrillos']]], { lit: true }),
  ] },
  { id: 'ruler', from: '#37', items: [
    kick('Each one, its ruler', 'Cada uno, su regla'),
    P('#37', wall, { h: 46, params: { A: [1], B: [0, ['#37.4', 1, 1.2], ['#38.1', 0, .8], ['#38.3', 1, 1.2]] } }),
    lines(['#37.3', 'The ruler stretched too', 'La regla también se estiró'], ['#37.4', 'In meters again', 'Otra vez en metros'], ['#38.2', 'With an image: UV × 2.6', 'Con una imagen: UV × 2.6'], ['#39.2', 'Leaves of 10 cm', 'Hojas de 10 cm']),
  ] },
  { id: 'camera', from: '#40', items: [
    kick('Where you put the camera', 'Dónde pones la cámara'),
    act('c49-camera', [['#41', 'view'], ['#42', 'low'], ['#44', 'tilt'], ['#45', 'lens']]),
    table('1.1fr 1.5fr', [['#42', 'G  Z  -2.3', ['low', 'abajo']], ['#43', 'G  Y  6.2', ['close', 'cerca']], ['#44', 'R  X  17', ['looking up', 'hacia arriba']], ['#45', '24 mm', ['wide', 'ancha']]], { lit: true }),
  ] },
  { id: 'low', from: '#47', items: [
    kick('From your eyes', 'Desde tus ojos'),
    P('#47', cam, { h: 46, params: { A: [0, ['#47.1', 1, 1.4]], B: [0, ['#47.2', 1, 1.2]] } }),
    lines(['#47.2', 'Legs close, head far', 'Piernas cerca, cabeza lejos'], ['#48.2', 'At the height of the small one', 'A la altura del pequeño'], ['#48.4', 'The mushrooms are trees', 'Las setas son árboles']),
  ] },
  { id: 'swing', from: '#49', items: [
    kick('The root of the height', 'La raíz de la altura'),
    P('#49', swing, { h: 46, params: { A: [0, ['#50.1', 1, 1]], B: [0, ['#50.1~.6', 1, .8]] } }),
    lines(['#50.3', '4 times longer, 2 times slower', '4 veces más largo, 2 veces más lento'], ['#51.2', '√13 = 3.6', '√13 = 3.6']),
  ] },
  { id: 'pixel', from: '#52', items: [
    kick('Smaller than a pixel', 'Más pequeño que un píxel'),
    P('#52', dots, { h: 46, params: { A: [0, ['#52.1', 1, 2]], B: [0, ['#52.3', 1, 1]] } }),
    lines(['#52.2', 'Dots that shake', 'Puntos que tiemblan'], ['#52.3', 'What does not fit, out', 'Lo que no cabe, fuera']),
  ] },
  { id: 'grain', from: '#53', items: [
    kick('The same grain', 'El mismo grano'),
    P('#53', melt, { h: 46, params: { A: [.45], B: [1, ['#53.2', 0, .8]], C: [1] } }),
    lines(['#53.1', 'If it grows, they break alike', 'Si crece, se rompen igual'], ['#53.2', 'Fixed, in centimeters', 'Fijo, en centímetros'], ['#53.3', 'In thousands of pieces', 'En miles de trozos']),
  ] },
  { id: 'light', from: '#54', items: [
    kick('Thin lets light through', 'Lo fino deja pasar la luz'),
    P('#54', thin, { h: 46, params: { A: [0, ['#54.1', 1, 1.2]] } }),
    lines(['#54.3', 'Thickness matters', 'Importa el grosor']),
  ] },
  { id: 'code', from: '#55', items: [
    kick('Two rulers', 'Dos reglas'),
    pic('sizes-detail', '#55'),
    table('1fr 1.6fr', [['#57.2', '0', ['it grows with the body', 'crece con el cuerpo']], ['#57.1', '1', ['in meters', 'en metros']]]),
  ] },
  { id: 'see', from: '#59', items: [
    kick('Look at it', 'Míralo'),
    hub('sizes', [['#60', 'drop:sizes.glb'], ['#61', 'detail'], ['#62', 'move'], ['#63', 'rhythm'], ['#64', 'moss'], ['#65', 'dissolve'], ['#66', 'grain']]),
    lines(['#61.2', 'Which one looks bigger?', '¿En cuál parece mayor?'], ['#63.2', 'What has it lost?', '¿Qué ha perdido?'], ['#65', 'In pieces of the same size', 'En trozos del mismo tamaño']),
  ] },
  { id: 'try', from: '#69', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#69', melt, { h: 42, params: { A: [0, ['#70', .5, 2], ['#74', .9, 1.5], ['#76', 0, 2]], B: [0], C: [1] } }),
    lines(['#71', 'Twenty meters', 'Veinte metros'], ['#72', 'Three things from your desk', 'Tres cosas de tu mesa'], ['#73', 'The girl, slow', 'La niña, lenta'], ['#74', 'From the head down', 'Desde la cabeza'], ['#75', 'Haze', 'Bruma']),
  ] },
];
