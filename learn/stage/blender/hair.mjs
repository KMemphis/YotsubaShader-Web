// Stage of "Hair and beard": layers on a head, strips that lie on the surface, a direction stored in a color, a strip cut into strands and the band of shine of a cylinder.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}vec2 dr(float a){return vec2(cos(a),sin(a));}float ar(vec2 p,vec2 a,vec2 b,float r){vec2 m=normalize(b-a);float s=sg(p,a,b-m*.16,r);vec2 w=p-b;float h=max(abs(dot(w,vec2(-m.y,m.x)))+dot(w,m)*.55,-dot(w,m)-.24);return min(s,h);}float hs(float n){return fract(sin(n*127.1)*4375.5);}float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f);}';
// A head cut from the side. A: 1 the cap, 2 bottom, 3 middle, 4 top.
const layers = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,.35);vec3 c=bg(U);float hd=length(p/vec2(1.35,1.6))-1.;float nk=max(abs(p.x-.35)-.55,max(p.y+.9,-p.y-2.9));vec3 s=vec3(.8,.58,.46);c=mix(c,s*.75,step(nk,0.));c=mix(c,s,step(hd,0.));float no=max(max(-(p.x+1.75),p.x+1.2),abs(p.y+.2)-(p.x+1.75)*.55);c=mix(c,s,step(no,0.));c=mix(c,vec3(.05),step(length(p-vec2(-.95,.1)),.1));float a=atan(p.y/1.6,p.x/1.35);float an=degrees(a);float sc=step(-35.,an)*step(an,142.);float r=length(p/vec2(1.35,1.6));c=mix(c,vec3(.34,.2,.14),step(abs(r-1.02),.03)*sc*clamp(A,0.,1.));for(int k=0;k<3;k++){float f=float(k),on=clamp(A-1.-f,0.,1.);if(on<=0.)continue;vec3 q=k==0?vec3(.5,.27,.14):k==1?vec3(.75,.42,.2):vec3(1.,.66,.33);float R=1.1+f*.1;float e=abs(r-R)-.05;float st=step(.0,-e)*step(mix(95.,-20.+f*12.,on),an)*step(an,125.+f*5.);float fr=step(abs(r-R),.05)*step(an,mix(95.,140.-f*3.,on))*step(90.,an);c=mix(c,q,max(st,fr));vec2 h=dr(radians(-20.+f*12.))*R*vec2(1.35,1.6);c=mix(c,q,step(sg(p,h,h+vec2(.05,-1.15+f*.35)*on,.07),0.)*step(.9,on));}return raw(c);' };
// Strips seen from their end, around a head. A: they turn until they lie on it. B: the arrows of the surface.
const lie = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,1.3);vec3 c=bg(U);float R=2.1;c=mix(c,vec3(.72,.5,.4),step(length(p),R));for(int i=0;i<11;i++){float a=radians(14.+float(i)*15.2);vec2 n=dr(a),o=n*(R+.32);float w=mix(hs(float(i)+3.)*3.1,a+1.5708,A);if(abs(w-a-1.5708)>1.5708)w+=3.1416*0.;vec2 d=dr(w);c=mix(c,vec3(.98,.6,.28),step(sg(p,o-d*.3,o+d*.3,.045),0.));c=mix(c,vec3(.5,.9,.8),B*step(ar(p,n*R,n*(R+.95),.022),0.));}return raw(c);' };
// A direction and its color. A: the arrow turns. The bars are x, y, z from -1..1 to 0..1. B: they are moved to 0..1.
const code = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float t=T*.7;vec3 d=normalize(vec3(cos(t),sin(t*1.3),.4*sin(t*.8)));vec2 q=p-vec2(-2.2,0.);c=mix(c,d*.5+.5,step(length(q),1.5)*B);c=mix(c,vec3(.4,.42,.55),step(abs(length(q)-1.5),.02));c=mix(c,vec3(1.),step(ar(q,-d.xy*1.1,d.xy*1.25,.05),0.));for(int i=0;i<3;i++){float x=.9+float(i)*1.05;vec3 k=i==0?vec3(1.,.4,.4):i==1?vec3(.45,.9,.5):vec3(.45,.6,1.);float v=i==0?d.x:i==1?d.y:d.z;float lo=mix(0.,-1.5,B),h=mix(v*1.5,-1.5+(v*.5+.5)*3.,B);float b=max(abs(p.x-x)-.3,max(min(lo,h)-p.y,p.y-max(lo,h)));c=mix(c,k,step(b,0.));}c=mix(c,vec3(.7,.72,.85),step(abs(p.y-mix(0.,-1.5,B)),.02)*step(.4,p.x)*step(p.x,3.5));return raw(c);' };
// A strip. A: the random number of each strand. B: how much is missing at the sides and the tip.
const cut = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 u=vec2((p.y+1.3)/2.6,(p.x+3.5)/7.);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float z=ns(u.x*26.+.25*sin(u.y*5.))*.85+.15*ns(u.x*60.);float f=max(smoothstep(.35,1.05,abs(u.x-.5)*2.),smoothstep(.45,1.05,u.y));f=max(f,1.-smoothstep(0.,.1,u.y));vec3 h=vec3(.85,.47,.2)*(.55+.6*z)*(.55+.45*smoothstep(0.,.5,u.y));vec3 k=mix(vec3(.85,.47,.2),vec3(z),A*(1.-B));k=mix(k,h,B);c=mix(k,c,step(z,f*B-.02));}return raw(c);' };
// Left: a ball with a point of light. Right: a cylinder with a ring. A: the cylinders become many. B: strands moved.
const band = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 q=p-vec2(-2.3,0.);float d=length(q)/1.35;vec3 L=normalize(vec3(.3,.45+.35*sin(T),1.));vec3 H=normalize(L+vec3(0.,0.,1.));if(d<1.){vec3 n=vec3(q/1.35,sqrt(1.-d*d));c=vec3(.55,.3,.16)*(.25+.8*max(dot(n,L),0.))+pow(max(dot(n,H),0.),60.);}vec2 w=p-vec2(1.9,0.);float N=mix(1.,15.,A),W=mix(.55,1.65,A);if(abs(w.x)<W&&abs(w.y)<2.){float x=(w.x+W)/(2.*W)*N;float i=floor(x),f=fract(x)*2.-1.;float z=sqrt(max(1.-f*f,0.));float cv=w.y/2.*.9;vec3 t=normalize(vec3(0.,cos(cv),-sin(cv)));float s=(hs(i+2.)-.5)*.5*B;t=normalize(t+vec3(0.,0.,1.)*s);float k=dot(t,H);float sp=pow(sqrt(max(1.-k*k,0.)),90.);c=vec3(.55,.3,.16)*(.35+.65*z)+sp*vec3(1.,.9,.75)*(.35+.65*z);}return raw(c);' };
// A lock in the wind. A: the strength. The root does not move.
const wind = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);c=mix(c,vec3(.72,.5,.4),step(length(p-vec2(0.,2.6))-1.1,0.));for(int i=0;i<9;i++){float f=float(i)-4.;float t=clamp((1.75-p.y)/3.6,0.,1.);float x=f*.24+f*.1*t+A*t*t*(.9*sin(T*1.9+f*.5+t*1.5));float w=.13*(1.-.6*t);float s=max(abs(p.x-x)-w,max(p.y-1.75,-1.85-p.y));c=mix(c,mix(vec3(.45,.24,.12),vec3(1.,.66,.33),t)*(.75+.25*hs(f+9.)),step(s,0.));}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Hair and beard', 'Pelo y barba') },
    pic('hair-four', '#1'),
  ] },
  { id: 'strip', from: '#2', items: [
    kick('Groups, not hairs', 'Grupos, no pelos'),
    P('#2', cut, { h: 40, params: { A: [0, ['#3.1', 1, .6]], B: [0, ['#3.1~0.5', 1, 1.2]] } }),
    lines(['#2.1', 'A hundred thousand hairs', 'Cien mil pelos'], ['#3.1', 'A flat strip, with many strands', 'Una tira plana, con muchas hebras'], ['#3.2', 'About two hundred strips', 'Unas doscientas tiras']),
  ] },
  { id: 'layers', from: '#5', items: [
    kick('In layers', 'En capas'),
    P('#5', layers, { h: 50, params: { A: [0, ['#6.1', 4, 5]] } }),
    lines(['#6.1', 'It is born, follows the head and falls', 'Nace, sigue la cabeza y cae'], ['#6.2', 'The one on top covers the one below', 'El de arriba tapa al de abajo']),
  ] },
  { id: 'cap', from: '#7', items: [
    kick('The cap', 'La gorra'),
    act('c40-cap', [['#9', 'group'], ['#11', 'copy'], ['#13', 'name'], ['#14', 'fat']]),
    table('1.2fr 1.6fr', [['#10', 'Scalp', 'Select'], ['#12', 'P', 'Selection'], ['#14', 'Alt + S', '0.002']], { lit: true }),
  ] },
  { id: 'draw', from: '#17', items: [
    kick('Draw the locks', 'Dibujar los mechones'),
    act('c40-draw', [['#19', 'add'], ['#22', 'offset'], ['#23', 'first'], ['#25', 'more'], ['#26', 'front']]),
    lines(['#21', 'On the head: Surface', 'Sobre la cabeza: Surface'], ['#25.2', 'The start is the root', 'El principio es la raíz'], ['#26.1', 'From a point or from a line', 'De un punto o de una línea']),
  ] },
  { id: 'mesh', from: '#27', items: [
    kick('From curve to strip', 'De curva a tira'),
    act('c40-strip', [['#28', 'new'], ['#29', 'points'], ['#30', 'mesh'], ['#31', 'line'], ['#32', 'wire']]),
    table('1.3fr 1.5fr', [['#29.1', 'Count', '10'], ['#31.1', 'Start', '0 · -0.013 · 0'], ['#31.1~0.5', 'End', '0 · 0.013 · 0']], { lit: true }),
  ] },
  { id: 'lie', from: '#34', items: [
    kick('Which side is up?', '¿Qué lado es arriba?'),
    P('#34', lie, { h: 46, params: { A: [0, ['#35.2', 1, 1.6]], B: [0, ['#35.1', 1, .6]] } }),
    lines(['#34.1', 'Many stand on their edge', 'Muchas están de canto'], ['#35.1', 'The head faces outwards', 'La cabeza mira hacia fuera'], ['#35.2', 'The strips copy it', 'Las tiras la copian']),
  ] },
  { id: 'flat', from: '#36', items: [
    kick('Ask the head', 'Pregúntale a la cabeza'),
    act('c40-flat', [['#36', 'add'], ['#37~0.6', 'data'], ['#39', 'wires'], ['#40~0.6', 'look']]),
    table('1.6fr 1.1fr', [['#36', 'Object Info', 'Head'], ['#37', 'Sample Nearest Surface', 'Vector'], ['#39.1', 'Set Curve Normal', 'Free']], { lit: true }),
  ] },
  { id: 'code', from: '#43', items: [
    kick('A direction in a color', 'Una dirección en un color'),
    P('#43', code, { h: 42, params: { B: [0, ['#45.3', 1, 1.2]] } }),
    lines(['#45.1', 'Three numbers', 'Tres números'], ['#45.2', 'From -1 to 1', 'De -1 a 1'], ['#45.3', 'From 0 to 1', 'De 0 a 1'], ['#46.1', 'Blender: height is Z', 'Blender: la altura es Z'], ['#46.2', 'The viewer: it is Y', 'El visor: es Y'], ['#46.4', 'X, Z, -Y', 'X, Z, -Y']),
  ] },
  { id: 'on', from: '#47', items: [
    kick('Layer by layer', 'Capa a capa'),
    act('c40-layers', [['#47', 'bottom'], ['#47~0.6', 'middle'], ['#49', 'top']]),
    lines(['#49', 'convert mesh', 'convert mesh']),
  ] },
  { id: 'beard', from: '#50', items: [
    kick('Paint the beard', 'Pinta la barba'),
    act('c40-beard', [['#53', 'mode'], ['#54', 'mirror'], ['#55', 'chin'], ['#55~0.5', 'mustache'], ['#57', 'side'], ['#58', 'object']]),
    table('1.4fr 1.4fr', [['#53', 'Weight Paint', 'Beard'], ['#54', 'Size', '46'], ['#57.2', ['points, strip, turn, tilt', 'puntos, tira, giro'], ['4 steps', '4 pasos']]], { lit: true }),
  ] },
  { id: 'cut', from: '#59', items: [
    kick('Cut the strip', 'Cortar la tira'),
    P('#59', cut, { h: 44, params: { A: [0, ['#62.1', 1, .6]], B: [0, ['#62.3', 1, 1.4]] } }),
    lines(['#62.1', 'A random number in each strand', 'Un número al azar en cada hebra'], ['#62.2', 'In the center they all stay', 'En el centro se quedan todas'], ['#62.3', 'At the sides and the tip, some go', 'En los lados y la punta, faltan'], ['#62.4', 'You never see the rectangle', 'Nunca se ve el rectángulo']),
  ] },
  { id: 'band', from: '#63', items: [
    kick('A band of shine', 'Una banda de brillo'),
    P('#63', band, { h: 46, params: { A: [0, ['#63.3', 1, 1.2]], B: [0, ['#68.2', 1, 1]] } }),
    lines(['#63.1', 'A ball: a point', 'Una bola: un punto'], ['#63.2', 'A hair: all around it', 'Un pelo: toda su vuelta'], ['#63.3', 'Many together: a band', 'Muchos juntos: una banda'], ['#64.1', 'The direction of the strand', 'La dirección de la hebra'], ['#67.1', 'White: it bounces outside', 'Blanco: rebota fuera'], ['#67.2', 'With color: it comes from inside', 'Con color: sale de dentro'], ['#68.1', 'All the same: plastic', 'Todas iguales: plástico']),
  ] },
  { id: 'wind', from: '#70', items: [
    kick('Which hair hangs?', '¿Qué pelo cuelga?'),
    P('#70', wind, { h: 46, params: { A: [0, ['#70.4', 1, 1]] } }),
    lines(['#70.2', 'Whole part: who it is', 'Parte entera: quién es'], ['#70.3', 'Decimal part: how much it hangs', 'Parte decimal: cuánto cuelga'], ['#70.4', 'The root does not move', 'La raíz no se mueve']),
  ] },
  { id: 'see', from: '#72', items: [
    kick('Look at it', 'Míralo'),
    hub('hair', [['#73', 'drop:hair.glb'], ['#74', 'turn'], ['#75', 'strands'], ['#76', 'shine'], ['#77', 'wind'], ['#78', 'gray'], ['#79', 'dye']]),
    lines(['#75.1', 'Do you see the strips?', '¿Ves las tiras?'], ['#77.1', 'What moves and what does not?', '¿Qué se mueve y qué no?']),
  ] },
  { id: 'try', from: '#82', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#82', wind, { h: 42, params: { A: [.6] } }),
    lines(['#83', 'A braid', 'Una trenza'], ['#85', 'Wet hair', 'Pelo mojado'], ['#87', 'A three day beard', 'Una barba de tres días'], ['#95', 'The mane and the body of a horse', 'La crin y el cuerpo de un caballo']),
  ] },
];
