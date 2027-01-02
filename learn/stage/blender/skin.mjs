// Stage of "Skin and eyes": light that enters and comes out further away, a light formula that goes into the shadow, color by color, a sunken iris and an atlas of four.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}vec2 dr(float a){return vec2(cos(a),sin(a));}float ar(vec2 p,vec2 a,vec2 b,float r){vec2 m=normalize(b-a);float s=sg(p,a,b-m*.16,r);vec2 w=p-b;float h=max(abs(dot(w,vec2(-m.y,m.x)))+dot(w,m)*.55,-dot(w,m)-.24);return min(s,h);}';
// The surface from the side. A: the ray arrives. B: 0 plastic (bounces), 1 skin (enters, and three colors come out at different distances).
const enter = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float y=0.;vec3 f=mix(vec3(.62,.2,.16),vec3(.66,.4,.3),B);f*=mix(1.,.75+.25*U.y,1.);c=mix(c,f,step(p.y,y));vec2 h=vec2(-2.2,0.);float gl=exp(-length((p-h)*vec2(1.,1.4))*.9)*B*step(p.y,0.);c+=vec3(.75,.16,.05)*gl;vec2 s=vec2(-3.9,2.2);vec2 e=mix(s,h,clamp(A,0.,1.));c=mix(c,vec3(1.,.95,.8),step(ar(p,s,e,.035),0.)*step(.15,A));float k=clamp(A-1.,0.,1.);vec2 o=h+vec2(0.,0.);if(k>.05){vec3 w=vec3(1.,.95,.8);c=mix(c,w,(1.-B)*step(ar(p,o,o+vec2(1.7,2.2)*k,.035),0.));for(int i=0;i<3;i++){float d=i==0?4.4:i==1?1.25:.6;vec3 q=i==0?vec3(1.,.25,.2):i==1?vec3(.3,.85,.4):vec3(.35,.55,1.);float u=clamp(k*2.,0.,1.),v=clamp(k*2.-1.,0.,1.);float x=clamp((p.x-h.x)/d,0.,1.);float yy=-sin(x*3.1416)*(.35+d*.28);float ln=step(abs(p.y-yy),.05+.06*abs(cos(x*3.1416))*d*.4)*step(h.x,p.x)*step(p.x,h.x+d*u);c=mix(c,q,ln*B);c=mix(c,q,B*step(.05,v)*step(ar(p,vec2(h.x+d,0.),vec2(h.x+d+.5,1.5*v),.035),0.));}}return raw(c);' };
// A ball lit from the left. A: how much the light goes into the shadow. B: color by color.
const wrap = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(1.9,0.);vec3 c=bg(U);float R=1.7,d=length(p);if(d<R){vec3 n=vec3(p/R,sqrt(1.-d*d/R/R));float l=dot(n,normalize(vec3(-.9,.35,.35)));vec3 w=mix(vec3(.28),vec3(.28,.12,.06),B)*A;vec3 q=max((l+w)/(1.+w),0.);c=vec3(.84,.58,.46)*q*1.1+vec3(.05,.05,.07);}vec2 g=(p-vec2(2.35,-1.35))/vec2(3.1,2.7);float x=g.x*1.6-.6;if(g.x>-.01&&g.x<1.&&g.y>-.02&&g.y<1.05){float ax=max(step(abs(g.y),.012),step(abs(x),.012));c=mix(c,vec3(.4,.42,.55),ax);for(int i=0;i<3;i++){float w=(i==0?.28:i==1?mix(.28,.12,B):mix(.28,.06,B))*A;float v=max((x+w)/(1.+w),0.);vec3 q=i==0?vec3(1.,.3,.25):i==1?vec3(.35,.9,.45):vec3(.4,.6,1.);c=mix(c,mix(vec3(1.,.66,.2),q,B),step(abs(g.y-v),.018+.01*(1.-B)));}}return raw(c);' };
// An eye cut in half, from above. A: the eye looked at from the side (the ray bends). B: the iris inside (1) or painted on the ball (0).
const eye = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,-.55);vec3 c=bg(U);float R=1.9,d=length(p);c=mix(c,vec3(.86,.83,.8),step(d,R));float lim=-1.25;vec2 q=p;float win=step(abs(p.x),1.05)*step(p.y,-1.2)*step(d,R);c=mix(c,mix(vec3(.86,.83,.8),vec3(.45,.62,.72),B),win);float pos=mix(-1.72,-1.24,B);float ir=step(abs(p.y-pos),.07)*step(abs(p.x),1.02)*step(.3,abs(p.x));float arc=step(abs(d-R),.07)*step(abs(p.x),1.02)*step(.3,abs(p.x))*step(p.y,0.);c=mix(c,vec3(.25,.55,.35),mix(arc,ir,B));float pu=mix(step(abs(d-R),.07)*step(p.y,0.),step(abs(p.y-pos),.07),B)*step(abs(p.x),.3);c=mix(c,vec3(.02),pu);float s=A*1.1*sin(T*.9);vec2 h=vec2(.62*sin(s*.9),0.);h.y=-sqrt(R*R-h.x*h.x);vec2 o=h+vec2(1.6*sin(s),-1.5);float ry=sg(p,o,h,.03);vec2 n=h/R,i=normalize(h-o);float k=.75;float cs=-dot(n,i);vec2 t=k*i+(k*cs-sqrt(max(1.-k*k*(1.-cs*cs),0.)))*n;vec2 f=h+t*((pos-h.y)/max(t.y,.05));float rb=sg(p,h,f,.03);c=mix(c,vec3(1.,.66,.2),step(ry,0.)*step(.01,A));c=mix(c,vec3(1.,.66,.2),step(rb,0.)*B*step(.01,A));c=mix(c,vec3(1.,.4,.55),step(length(p-(B>.5?f:h)),.1)*step(.01,A));return raw(c);' };
// Blood: three people in one drawing. A: how much blood. B: the skin is dark.
const face = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);for(int i=0;i<3;i++){vec2 q=p-vec2(float(i)*2.5-2.5,0.);float m=float(i)*.9;vec3 s=vec3(pow(.86,1.+m*2.4),pow(.64,1.+m*1.25),pow(.52,1.+m*1.1));float hd=length(q/vec2(.95,1.35))-1.;float er=min(length((q-vec2(1.,.05))/vec2(.17,.32)),length((q+vec2(1.,-.05))/vec2(.17,.32)))-1.;float b=exp(-dot((vec2(abs(q.x),q.y)-vec2(.5,-.25))*3.,(vec2(abs(q.x),q.y)-vec2(.5,-.25))*3.))+exp(-dot((q-vec2(0.,-.2))*vec2(5.,4.),(q-vec2(0.,-.2))*vec2(5.,4.)));b=mix(b,1.,step(er,0.)*step(0.,hd));vec3 k=mix(s,s*vec3(.98,.42,.42),clamp(b,0.,1.)*A);if(min(hd,er)<0.){c=mix(k,vec3(clamp(b,0.,1.)),B);float ey=length((vec2(abs(q.x),q.y)-vec2(.36,.18))/vec2(.17,.1))-1.;c=mix(c,vec3(.05),step(ey,0.)*(1.-B));float mo=length((q-vec2(0.,-.72))/vec2(.3,.09))-1.;c=mix(c,s*vec3(.8,.36,.42),step(mo,0.)*(1.-B));}}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Skin and eyes', 'Piel y ojos') },
    pic('skin-four', '#1'),
  ] },
  { id: 'enter', from: '#2', items: [
    kick('The light enters', 'La luz entra'),
    P('#2', enter, { h: 44, params: { A: [0, ['#2.2', 1, .7], ['#3.1', 2, .8], ['#3.2', 1, .1], ['#3.2~0.3', 2, 1.6]], B: [0, ['#3.2', 1, .3]] } }),
    lines(['#3.1', 'Plastic: it bounces', 'Plástico: rebota'], ['#3.2', 'Skin: it enters and comes out further away', 'Piel: entra y sale más lejos'], ['#6.2', 'Only the red comes out', 'Solo sale el rojo'], ['#7.2', 'The edge of the shadow is reddish', 'El borde de la sombra es rojizo']),
  ] },
  { id: 'sub', from: '#8', items: [
    kick('Subsurface', 'Subsurface'),
    act('c39-sub', [['#10', 'mat'], ['#10~0.6', 'sub'], ['#12', 'scale'], ['#13', 'look']]),
    table('1.2fr 1.6fr', [['#11', 'Weight', '1'], ['#12', 'Scale', ['0.02, like wax', '0.02, como cera']], ['#13', 'Scale', '0.006']], { lit: true }),
  ] },
  { id: 'radius', from: '#15', items: [
    kick('Three distances', 'Tres distancias'),
    P('#15', enter, { h: 44, params: { A: [1, ['#15.1', 2, 1.6]], B: [1] } }),
    lines(['#15.3', 'Red: 1. Green: 0.2. Blue: 0.1', 'Rojo: 1. Verde: 0.2. Azul: 0.1'], ['#15.4', 'Blood eats the other two', 'La sangre se come los otros dos'], ['#16.2', 'A few millimeters', 'Unos milímetros'], ['#17.1', 'In a game: a cheaper version', 'En un juego: una versión más barata']),
  ] },
  { id: 'blood', from: '#18', items: [
    kick('Where is there more blood?', '¿Dónde hay más sangre?'),
    P('#18', face, { h: 44, params: { A: [0, ['#19.2', 1, 1]], B: [0, ['#20', 1, .6]] } }),
    lines(['#19.2', 'Nose, cheeks and ears', 'Nariz, mejillas y orejas'], ['#20', 'Black: nothing. White: a lot', 'Negro: nada. Blanco: mucha']),
  ] },
  { id: 'blush', from: '#21', items: [
    kick('Paint the blush', 'Pinta el rubor'),
    act('c39-blush', [['#21', 'mode'], ['#22', 'brush'], ['#23', 'soft'], ['#25', 'cheeks'], ['#25~0.4', 'nose'], ['#25~0.7', 'ears'], ['#27', 'look']]),
    table('1.2fr 1.6fr', [['#22', 'Paint Soft', ['X symmetry', 'simetría X']], ['#23', 'Strength', '0.25'], ['#24', 'X', ['white', 'blanco']]], { lit: true }),
  ] },
  { id: 'same', from: '#28', items: [
    kick('Store how much, not which color', 'Guarda cuánta, no qué color'),
    P('#28', face, { h: 40, params: { A: [1], B: [1, ['#28.1', 0, .8]] } }),
    table('.5fr 2fr', [['#29', 'R', ['blood', 'sangre']], ['#29~0.3', 'G', ['hollows', 'huecos']], ['#29~0.5', 'B', ['thin flesh', 'carne fina']], ['#29~0.7', 'A', ['lips', 'labios']]], { lit: true }),
  ] },
  { id: 'ball', from: '#31', items: [
    kick('A ball with depth', 'Una bola con fondo'),
    P('#31', eye, { h: 44, params: { A: [0], B: [0, ['#32.1', 1, 1]] } }),
    lines(['#32', 'Painted: a sticker', 'Pintado: una pegatina'], ['#32.1', 'The iris is further inside', 'El iris está más adentro']),
  ] },
  { id: 'eye', from: '#33', items: [
    kick('The eye', 'El ojo'),
    act('c39-eye', [['#33', 'sphere'], ['#34', 'place'], ['#34~0.7', 'turn'], ['#35', 'smooth'], ['#37', 'mirror'], ['#38', 'pole']]),
    table('1.2fr 1.6fr', [['#33.1', 'Radius', '0.0145'], ['#34', 'Rotation X', '90'], ['#36', 'Ctrl + A', 'All Transforms'], ['#37', 'Mirror', 'X']], { lit: true }),
  ] },
  { id: 'atlas', from: '#43', items: [
    kick('Four heads, one image', 'Cuatro cabezas, una imagen'),
    act('c39-quarter', [['#46', 'uv'], ['#48', 'pivot'], ['#49', 'half'], ['#50', 'move'], ['#52', 'look']]),
    table('1.2fr 1.6fr', [['#48', '. 6', '2D Cursor'], ['#49', 'S', '0.5'], ['#50', 'G, X', '0.5'], ['#50~0.6', 'G, Y', '0.5']], { lit: true }),
  ] },
  { id: 'red', from: '#53', items: [
    kick('Two cheap tricks', 'Dos trucos baratos'),
    pic('skin-red', '#53'),
    lines(['#57', 'Light goes a little into the shadow', 'La luz pasa un poco a la sombra'], ['#58', 'Red does not see the wrinkles', 'El rojo no ve las arrugas']),
  ] },
  { id: 'wrap', from: '#59', items: [
    kick('One formula', 'Una fórmula'),
    P('#59', wrap, { h: 46, params: { A: [0, ['#60', 1, 1.4]], B: [0, ['#61', 1, 1.2]] } }),
    lines(['#59.1', 'w: how much goes over', 'w: cuánto pasa'], ['#61', 'Red 0.28, blue 0.06', 'Rojo 0.28, azul 0.06'], ['#61.1', 'Red without blue at the edge', 'En el borde, rojo sin azul']),
  ] },
  { id: 'melanin', from: '#63', items: [
    kick('Melanin', 'Melanina'),
    P('#63', face, { h: 42, params: { A: [.7], B: [0] } }),
    lines(['#63.2', 'The more there is, the more light it eats', 'Cuanta más hay, más luz se come'], ['#63.4', 'Dark skin still has red and shine', 'La piel oscura sigue teniendo rojo y brillo'], ['#64.1', 'A wide highlight', 'Un brillo ancho'], ['#64.2', 'And a small one, of oil', 'Y otro pequeño, de grasa']),
  ] },
  { id: 'iris', from: '#65', items: [
    kick('The sunken iris', 'El iris hundido'),
    P('#65', eye, { h: 46, params: { A: [1], B: [1] } }),
    lines(['#65.1', 'The line of sight bends', 'La mirada se dobla'], ['#65.2', 'And the iris moves', 'Y el iris se mueve'], ['#67', 'The white is not white', 'El blanco no es blanco']),
  ] },
  { id: 'ear', from: '#68', items: [
    kick('Thin flesh', 'Carne fina'),
    pic('skin-ear', '#68'),
    lines(['#68.1', 'Channel B: it is thin here', 'Canal B: aquí es fina'], ['#68.2', 'Light from behind goes through', 'La luz de detrás la atraviesa']),
  ] },
  { id: 'see', from: '#70', items: [
    kick('Look at it', 'Míralo'),
    hub('skin', [['#71', 'drop:skin.glb'], ['#72', 'turn'], ['#73', 'scatter'], ['#74', 'melanin'], ['#75', 'blush'], ['#76', 'eye']]),
    lines(['#73.1', 'Which face is alive?', '¿Qué cara está viva?'], ['#76', 'The pupil opens and closes', 'La pupila se abre y se cierra']),
  ] },
  { id: 'try', from: '#79', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#79', face, { h: 42, params: { A: [0, ['#80', 1, 1.2]], B: [0] } }),
    lines(['#80', 'Someone who has been running', 'Alguien que acaba de correr'], ['#81', 'Cold', 'Frío'], ['#83', 'The eyes of a cat', 'Los ojos de un gato'], ['#84', 'Green blood', 'Sangre verde'], ['#91', 'Marble and skin', 'Mármol y piel']),
  ] },
];
