// Stage of "A sky that changes with the hour": layers from back to front, one hour that moves everything, the path of the sun, the short time of dawn and the air between mountains.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const H = 'float h1(float x){return fract(sin(x*127.1)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}float ridge(float x,float s){return n1(x*1.1+s)*.6+n1(x*2.7+s*3.)*.28+n1(x*6.+s*5.)*.12;}float sy(float h){return sin((h-6.)/24.*6.28318);}float dawnOf(float y){return smoothstep(-.28,0.,y)*smoothstep(.42,.05,y);}vec3 skyc(float v,float y){float d=smoothstep(-.12,.3,y);vec3 a=mix(vec3(.02,.03,.1),vec3(.14,.36,.75),d);vec3 b=mix(vec3(.07,.1,.22),vec3(.58,.76,.92),d);vec3 c=mix(b,a,pow(clamp(v,0.,1.),.6));return mix(c,vec3(1.,.5,.25),dawnOf(y)*pow(1.-clamp(v,0.,1.),3.)*.85);}';
// The scene in layers. A: hour. B: how many layers (0..4). C: air. D: rows turned.
const view = { lib: H, frag: 'vec2 p=U*vec2(8.,5.);float y=sy(A);float v=(p.y-1.6)/3.4;vec3 c=B>.5?skyc(v,y):vec3(.3);float an=(A-6.)/24.*6.28318;vec2 s=vec2(4.+3.1*cos(an),1.5+3.*sin(an));if(B>.5){vec2 i=floor(p*5.);if(h2(i)>.93&&p.y>2.)c+=smoothstep(.2,0.,length(fract(p*5.)-.5))*smoothstep(.05,-.15,y)*.9;c=mix(c,vec3(1.,.95,.75),smoothstep(.3,.26,length(p-s)));vec2 m=vec2(4.-3.1*cos(an),1.5-3.*sin(an));c=mix(c,vec3(.9,.93,1.),smoothstep(.22,.19,length(p-m))*smoothstep(.05,-.1,y));}float lit=mix(.22,1.,smoothstep(-.1,.3,y));for(int k=2;k>=0;k--){float f=float(k);if(B<1.5)break;float h=1.5+f*.28+ridge(p.x+f*3.3*D,2.)*(1.+f*.45);if(p.y<h){vec3 r=vec3(.2,.24,.24)*lit;c=mix(r,skyc(.05,y),C*(.3+f*.27));}}if(B>2.5){float w=1e9;for(int q=0;q<2;q++){vec2 o=p-vec2(1.9+float(q)*4.3,4.+.3*float(q));float d=min(min(length(o)-.3,length(o-vec2(.38,-.08))-.22),length(o+vec2(.38,.08))-.22);d=max(d,-.16-o.y);w=min(w,d);}c=mix(c,mix(vec3(.3,.34,.46),mix(vec3(1.),vec3(1.,.72,.62),dawnOf(y)),lit),smoothstep(.02,-.02,w));}if(B>3.5){float g=1.1+.5*exp(-(p.x-4.)*(p.x-4.)*.5);vec3 st=vec3(.62,.58,.52)*lit;if(abs(p.x-4.)<.42&&p.y<2.45&&p.y>g-.1)c=st;if(length(p-vec2(4.,2.45))<.45&&p.y>2.45)c=vec3(.25,.5,.45)*lit;if(abs(p.x-4.15)<.08&&abs(p.y-2.05)<.13)c=mix(vec3(.1),vec3(1.,.75,.3),smoothstep(.03,-.05,y));if(p.y<g)c=mix(vec3(.1,.2,.07),vec3(.28,.45,.13),lit);}return raw(c);' };
// Dome from the side. A: cut in half. B: 1 when the faces look inwards. 
const dome = { lib: H, frag: 'vec2 p=(U-vec2(.5,.25))*vec2(8.,5.);vec3 c=vec3(.06,.06,.11);float d=length(p);bool keep=p.y>-3.4*A-.06+0.||A<.5;if(p.y<0.&&A>.5)keep=false;if(d<3.1&&keep){vec3 inside=mix(vec3(.6,.75,.9),vec3(.16,.36,.7),clamp(p.y/3.,0.,1.));vec3 outside=vec3(.45)*(.6+.4*sqrt(max(0.,1.-d*d/9.6)));c=mix(outside,inside,B);}if(abs(d-3.1)<.03&&keep)c=vec3(.95);if(keep&&d<3.9&&d>2.3){float a=atan(p.y,p.x);float k=floor(a/.3927+.5)*.3927;vec2 n=vec2(cos(k),sin(k));float al=dot(p,n)-3.1;float ac=dot(p,vec2(-n.y,n.x));float dir=mix(1.,-1.,B);float t=al*dir;if(t>0.&&t<.5&&abs(ac)<.025)c=vec3(1.,.55,.7);if(t>.38&&t<.58&&abs(ac)<(.58-t)*.6)c=vec3(1.,.55,.7);}if(p.y<0.&&p.y>-.06)c=vec3(.3,.5,.2);if(abs(p.x)<.2&&p.y>0.&&p.y<.7&&B>.5)c=vec3(.75,.7,.62);return raw(c);' };
// The turn of the sun. A: hour. 
const turn = { lib: H, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float y=sy(A);vec3 c=skyc((p.y+.2)/2.7,y)*.8;if(p.y<0.)c=vec3(.09,.11,.1);vec2 o=p+vec2(1.7,0.);float d=length(o);if(abs(d-1.8)<.015)c=mix(c,vec3(1.),.5);float an=(A-6.)/24.*6.28318;vec2 s=vec2(cos(an),sin(an))*1.8;if(abs(o.x-s.x)<.02&&o.y*sign(s.y)>0.&&abs(o.y)<abs(s.y))c=vec3(1.,.55,.7);if(length(o-s)<.2)c=vec3(1.,.9,.55);if(p.x>.7){float h=(p.x-.9)/2.8*24.;float q=sy(h)*1.8;if(h>0.&&h<24.){if(abs(p.y-q)<.03&&h<A)c=vec3(1.,.55,.7);if(abs(h-A)<.5&&abs(p.y-y*1.8)<.06)c=vec3(1.,.9,.55);if(abs(p.y)<.012)c=vec3(.7);}}return raw(c);' };
// Two transitions multiplied. x: height of the sun from -.5 to .6. A: first curve. B: second curve. C: product.
const dawn = { lib: H, frag: 'float x=mix(-.5,.6,U.x);float y=(U.y-.14)/.7;float a=smoothstep(-.28,0.,x),b=smoothstep(.42,.05,x);vec3 c=skyc(U.y,x)*.5;float m=a*b;if(y<m&&y>0.)c=mix(c,vec3(1.,.5,.25),.55*C);c=mix(c,vec3(.55,.8,1.),smoothstep(.014,.007,abs(y-a))*A);c=mix(c,vec3(.75,.65,1.),smoothstep(.014,.007,abs(y-b))*B);c=mix(c,vec3(1.,.9,.6),smoothstep(.02,.01,abs(y-m))*C);if(abs(x)<.003&&y<1.05)c=mix(c,vec3(1.),.5);if(abs(y)<.006)c=vec3(.6);return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('A sky that changes with the hour', 'Un cielo que cambia de hora') },
    pic('sky-view', '#1'),
  ] },
  { id: 'hour', from: '#2', items: [
    kick('A single number', 'Un solo número'),
    P('#2', view, { h: 42, params: { A: [12, ['#3', 6.3, 3], ['#4', 22, 4]], B: [0, ['#2.2', 4, .6]], C: [.7], D: [1] } }),
    lines(['#3.1', 'Not only the sky', 'No solo el cielo'], ['#4.1', 'The hour', 'La hora']),
  ] },
  { id: 'layers', from: '#6', items: [
    kick('From back to front', 'De atrás hacia delante'),
    P('#6', view, { h: 42, params: { A: [9], B: [0, ['#7', 1, .3], ['#7.1', 4, 2.4]], C: [.7], D: [1] } }),
    lines(['#7.1', 'Each one covers the one behind', 'Cada una tapa la de detrás'], ['#8.2', 'Small and close: it looks the same', 'Pequeño y cerca: se ve igual'], ['#9', 'The player must not get there', 'El jugador no debe llegar']),
  ] },
  { id: 'dome', from: '#10', items: [
    kick('The dome', 'La bóveda'),
    act('c32-dome', [['#11', 'ball'], ['#12', 'half'], ['#14', 'inside'], ['#14.1', 'look']]),
    table('1.5fr 1.3fr', [['#11', 'UV Sphere', '72 · 48 · 60'], ['#13', 'B, X', 'Vertices'], ['#14', 'Ctrl + Shift + N', ['inwards', 'hacia dentro']]], { lit: true }),
  ] },
  { id: 'inwards', from: '#16', items: [
    kick('Inwards', 'Hacia dentro'),
    P('#16', dome, { h: 42, params: { A: [1], B: [0, ['#16.3', 1, 1]] } }),
    lines(['#16.1', 'The player is inside', 'El jugador está dentro'], ['#17', 'It goes a little below the ground', 'Baja un poco más que el suelo']),
  ] },
  { id: 'hills', from: '#18', items: [
    kick('A wall is enough', 'Basta una pared'),
    act('c32-hills', [['#20', 'ring'], ['#21', 'wall'], ['#22', 'displace'], ['#23', 'clouds'], ['#25', 'more'], ['#25.2', 'look']]),
    table('1.3fr 1.5fr', [['#22', 'Displace', 'Direction Z'], ['#23', 'Clouds', '8 · 4'], ['#24', 'Strength', '20 · 0.35']], { lit: true }),
  ] },
  { id: 'rows', from: '#27', items: [
    kick('Three rows', 'Tres filas'),
    P('#27', view, { h: 42, params: { A: [9], B: [2], C: [.1, ['#28.2', .95, 1.6]], D: [0, ['#27.2', 1, 1.6]] } }),
    lines(['#27', 'The same row: you notice the copy', 'La misma fila: se nota la copia'], ['#28.2', 'Each one lighter: distance', 'Cada una más clara: distancia']),
  ] },
  { id: 'cloud', from: '#29', items: [
    kick('Clouds with volume', 'Nubes con volumen'),
    act('c32-cloud', [['#30', 'balls'], ['#31', 'join'], ['#32', 'flat'], ['#33', 'remesh'], ['#34', 'soft'], ['#36', 'look']]),
    table('1.3fr 1.5fr', [['#32', 'S, Z', '0'], ['#33', 'Remesh', '0.12'], ['#34', 'Smooth', '0.5 × 6'], ['#36.2', ['Flat base', 'Base plana'], ['same height', 'misma altura']]], { lit: true }),
  ] },
  { id: 'data', from: '#38', items: [
    kick('The hour changes everything', 'La hora lo cambia todo'),
    pic('sky-hours', '#38'),
    lines(['#42', 'One function: a direction in, a color out', 'Una función: entra una dirección, sale un color'], ['#43', 'Nothing looks out of place', 'Nada desentona']),
  ] },
  { id: 'sun', from: '#44', items: [
    kick('Where the sun is', 'Dónde está el sol'),
    P('#44', turn, { h: 42, params: { A: [6, ['#45', 23.5, 9]] } }),
    lines(['#45.1', '(hour − 6) / 24 × 6.28', '(hora − 6) / 24 × 6.28'], ['#46', 'At six, the height is 0', 'A las seis, la altura es 0']),
  ] },
  { id: 'dawn', from: '#47', items: [
    kick('When it is dawn', 'Cuándo es alba'),
    P('#47', dawn, { h: 42, params: { A: [0, ['#48', 1, .8]], B: [0, ['#48.1', 1, .8]], C: [0, ['#48.2', 1, .8]] } }),
    lines(['#48', 'It has started', 'Ya empieza'], ['#48.1', 'It hasn\'t ended', 'Aún no acaba'], ['#48.2', 'Multiplied: a short time', 'Multiplicadas: un rato corto']),
  ] },
  { id: 'air', from: '#50', items: [
    kick('The air', 'El aire'),
    P('#50', view, { h: 42, params: { A: [6.6], B: [4], C: [0, ['#51', 1, 2.5]], D: [1] } }),
    lines(['#51', 'Air has the color of the sky', 'El aire tiene el color del cielo'], ['#51.1', 'The same sum as for water', 'La misma cuenta del agua']),
  ] },
  { id: 'see', from: '#53', items: [
    kick('Look at it', 'Míralo'),
    hub('sky', [['#54', 'drop'], ['#55', 'enter'], ['#56', 'dawn'], ['#57', 'day'], ['#58', 'air'], ['#59', 'pink']]),
    lines(['#56.1', 'The stars go out', 'Las estrellas se apagan'], ['#57.1', 'The windows light up', 'Las ventanas se encienden']),
  ] },
  { id: 'outside', from: '#62', items: [
    kick('From outside', 'Desde fuera'),
    pic('sky-out', '#62'),
    lines(['#62.1', 'The near faces are not drawn', 'Las caras cercanas no se dibujan']),
  ] },
  { id: 'try', from: '#65', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('sky-air', '#65'),
    lines(['#66', 'A storm', 'Una tormenta'], ['#67', 'A shooting star', 'Una estrella fugaz'], ['#68', 'A second moon', 'Una segunda luna'], ['#74', 'Lamps and fireflies', 'Faroles y luciérnagas']),
  ] },
];
