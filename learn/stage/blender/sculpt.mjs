// Stage of "Sculpting": volumes that become one skin, a skin made of little cubes, hollows that turn dark and bronze that turns green.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const N2 = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}';
const S = 'float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/max(k,.001);return min(a,b)-h*h*k*.25;}float el(vec2 p,vec2 c,vec2 r){vec2 q=p-c;float a=length(q/r),b=length(q/(r*r));return a*(a-1.)/max(b,.001);}float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-mix(ra,rb,h);}float owl(vec2 p,float k,float sd){vec2 m=vec2(abs(p.x),p.y);if(sd<.5&&p.x>0.)m=vec2(9.,p.y);float d=el(p,vec2(0.,-.35),vec2(.98,1.5));d=sm(d,el(p,vec2(0.,1.25),vec2(.95,.78)),k);d=sm(d,el(m,vec2(.92,-.2),vec2(.3,1.25)),k*.5);d=sm(d,el(m,vec2(.45,-1.45),vec2(.36,.45)),k);return sm(d,sg(m,vec2(.55,1.75),vec2(.95,2.35),.26,.04),k*1.2);}';
// A: 0 a box with a beak, 1 the owl. B: how much the pieces melt. C: the other side. D: eyes, brow and beak.
const body = { lib: S, frag: 'vec2 p=(U-.5)*vec2(8.,5.);p.y*=1.08;vec3 c=mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);vec2 q=abs(p-vec2(0.,-.3))-vec2(1.,1.4);float bx=min(max(q.x,q.y),max(abs(p.x)-.9,abs(p.y-1.55)-.42));float k=.02+B*.5,d=mix(bx,owl(p,k,C),A);vec2 e=vec2(.02,0.);float f=mix(bx,owl(p,k,C),A);vec2 n=vec2(owl(p+e.xy,k,C)-owl(p-e.xy,k,C),owl(p+e.yx,k,C)-owl(p-e.yx,k,C))/.04;float z=sqrt(max(1.-pow(clamp(1.+f/.9,0.,1.),2.),.0));float l=clamp(dot(normalize(vec3(n*(1.-z),z+.15)),normalize(vec3(-.5,.6,.7))),0.,1.);vec3 o=vec3(.72,.6,.47)*(.25+.85*mix(.6,l,A));vec2 m=vec2(abs(p.x),p.y);if(C<.5&&p.x>0.)m.x=9.;float ey=length(m-vec2(.4,1.28))-.25;o=mix(o,vec3(.95,.66,.16),step(ey,0.)*D);o=mix(o,vec3(.03),step(length(m-vec2(.4,1.28)),.11)*D);o=mix(o,vec3(.45,.33,.22),step(sg(m,vec2(.06,1.38),vec2(.85,1.95),.09,.07),0.)*D);o=mix(o,vec3(.35,.25,.17),step(sg(p,vec2(0.,1.25),vec2(0.,.85),.12,.02),0.)*D);c=mix(c,o,step(d,0.));return raw(c);' };
// Remesh. A: little cubes appear. B: 0 big cubes, 1 small ones. C: the new skin.
const cubes = { lib: S + 'float two(vec2 p){return min(el(p,vec2(-.8,-.2),vec2(1.5,1.3)),el(p,vec2(1.25,.45),vec2(1.15,.85)));}', frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);float s=mix(.5,.2,B);vec2 g=(floor(p/s)+.5)*s,f=abs(p-g)/s;float a=el(p,vec2(-.8,-.2),vec2(1.5,1.3)),b=el(p,vec2(1.25,.45),vec2(1.15,.85)),d=two(p);float ins=step(two(g),0.);float on=step(length(g+vec2(4.,2.5)),A*11.);vec3 k=vec3(.2,.19,.27);c=mix(c,k,step(d,0.));c=mix(c,vec3(.95,.45,.6),smoothstep(.05,.02,abs(a))+smoothstep(.05,.02,abs(b)));c=mix(c,mix(vec3(.72,.6,.47),vec3(.52,.42,.33),step(.44,max(f.x,f.y))),ins*on*(1.-C*.55));float w=smoothstep(.07,.03,abs(d+.03))*C;c=mix(c,mix(vec3(.2,.19,.27),vec3(.72,.6,.47),.35),step(d,0.)*C*.6);c=mix(c,vec3(1.,.85,.55),w);return raw(c);' };
// A profile with bumps. A: dark hollows and light tops. B: water on it. C: how many years have passed. D: hands that polish.
const prof = { lib: N2 + 'float hp(float x){return .35*sin(x*1.9)+.22*sin(x*4.3+1.)+.1*sin(x*9.+2.)-.3;}', frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.05,.05,.1),vec3(.1,.1,.17),U.y);float h=hp(p.x),av=0.;for(int i=-4;i<=4;i++)av+=hp(p.x+float(i)*.14);av/=9.;float cv=(h-av)*9.;float dp=h-p.y;vec3 m=vec3(.62,.38,.18);m=mix(m,m*mix(.12,2.1,smoothstep(-.9,.9,cv)),A*(1.-C*.5));float wt=smoothstep(.3,-.8,cv)*.8+n2(p*3.)*.35-smoothstep(.1,.9,cv)*D*.9;float gr=smoothstep(0.,.12,wt-(1.25-C*1.25))*step(.001,C);m=mix(m,vec3(.25,.6,.52)*(.8+.4*n2(p*7.)),gr);m=mix(m,vec3(1.,.78,.45),smoothstep(.2,.9,cv)*D*(1.-gr)*.7);m=mix(vec3(.3,.18,.09),m,smoothstep(.5,.25,dp));m*=mix(1.,.45,smoothstep(.5,2.2,dp));c=mix(c,m,step(p.y,h));float lv=-.32;float sw=step(p.y,av+.05)*step(h,p.y)*step(cv,-.05);c=mix(c,vec3(.25,.55,.95),sw*B*.85);float r=step(.94,h2(vec2(floor(p.x*9.),floor(p.y*2.2+T*6.))))*step(h+.1,p.y);c=mix(c,vec3(.45,.65,.95),r*B*.7*step(.35,fract(p.x*9.))*step(fract(p.x*9.),.5));return raw(c);' };
// The eye by an angle. A: the angle that is being measured (0..1). B: the rings are filled in.
const eye = { lib: N2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);vec2 e=p+vec2(1.9,0.);float R=1.7,l=length(e);float an=asin(clamp(l/R,0.,1.));vec3 ir=mix(vec3(.72,.27,.03),vec3(1.,.66,.14),n2(vec2(atan(e.y,e.x)*6.,l*3.)));vec3 o=mix(vec3(.3,.19,.1),ir,step(an,.98)*B);o=mix(o,vec3(.02),step(an,.36)*B);o*=.5+.6*sqrt(max(1.-l*l/R/R,0.));c=mix(c,o,step(l,R));c+=vec3(.9)*smoothstep(.16,.08,length(e-vec2(.25,.3)))*B;vec2 s=p-vec2(1.7,0.);float a=atan(s.y,s.x),w=A*1.25;c=mix(c,vec3(.35,.33,.45),smoothstep(.04,.01,abs(length(s)-1.5))*step(0.,s.x+1.6));c=mix(c,vec3(1.,.45,.65),smoothstep(.05,.02,abs(s.y))*step(0.,s.x)*step(s.x,2.)); vec2 d=vec2(cos(w),sin(w));float t=clamp(dot(s,d),0.,1.9);c=mix(c,vec3(1.,.85,.55),smoothstep(.06,.02,length(s-d*t)));vec3 z=w<.36?vec3(.75):(w<.98?vec3(1.,.62,.14):vec3(.45,.3,.2));c=mix(c,z*.55,step(0.,a)*step(a,w)*step(length(s),.9));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Sculpting', 'Esculpir') },
    pic('sculpt-owl', '#1'),
  ] },
  { id: 'push', from: '#2', items: [
    kick('A box with a beak', 'Una caja con pico'),
    P('#2', body, { h: 42, params: { A: [0, ['#3.1', 1, 1.6]], B: [.4], C: [1], D: [0, ['#3.2', 1, .8]] } }),
    lines(['#3', 'A house: planes', 'Una casa: planos'], ['#3~0.5', 'An animal: bulges', 'Un animal: bultos'], ['#3.2', 'Push the surface, like clay', 'Empuja la superficie, como barro']),
  ] },
  { id: 'order', from: '#5', items: [
    kick('From big to small', 'De grande a pequeño'),
    pic('sculpt-stages', '#6'),
    lines(['#6.2', 'First: the shape', 'Primero: la forma'], ['#8.2', 'A hundred feathers, ruined', 'Cien plumas, estropeadas'], ['#8.3', 'Recognize it in step 1', 'Que se reconozca en el paso 1']),
  ] },
  { id: 'blocks', from: '#9', items: [
    kick('Only the left side', 'Solo el lado izquierdo'),
    act('c34-blocks', [['#11', 'body'], ['#12', 'head'], ['#13', 'side'], ['#14', 'rest'], ['#15', 'join'], ['#16', 'soft'], ['#17', 'soft+1.6'], ['#18', 'apply']]),
    table('1.3fr 1.6fr', [['#15', 'A, Ctrl + J', 'Owl'], ['#16', 'Ctrl + 2', 'shade smooth'], ['#17', 'F3', 'visual geometry to mesh'], ['#18', 'Ctrl + A', 'All Transforms']], { lit: true }),
  ] },
  { id: 'why', from: '#20', items: [
    kick('Round and centered', 'Redondo y centrado'),
    P('#20', body, { h: 42, params: { A: [1], B: [0], C: [0, ['#21.3', 1, 1.5]], D: [1] } }),
    lines(['#20.2', 'Flat faces stay in the clay', 'Las caras planas se quedan en el barro'], ['#21.2', 'A scale: oval marks', 'Con escala: marcas ovaladas'], ['#21.3', 'Symmetry starts at the origin', 'La simetría sale del origen']),
  ] },
  { id: 'skin', from: '#22', items: [
    kick('One single skin', 'Una sola piel'),
    act('c34-remesh', [['#24', 'tab'], ['#25', 'voxel'], ['#26', 'remesh'], ['#27', 'sym'], ['#27.1', 'mirror'], ['#28', 'pop']]),
    table('1.4fr 1.3fr', [['#26', 'Voxel Size', '0.004'], ['#27.1', 'Mirror', 'X'], ['#28', 'Symmetrize', '-X → +X']], { lit: true }),
  ] },
  { id: 'cubes', from: '#30', items: [
    kick('Full of little cubes', 'Llena de cubitos'),
    P('#30', cubes, { h: 42, params: { A: [0, ['#30.1', 1, 2.2]], B: [0, ['#31.2', 1, .05]], C: [0, ['#30.2', 1, 1]] } }),
    lines(['#30.2', 'What was inside disappears', 'Lo de dentro desaparece'], ['#31.1', 'Smallest detail ÷ 3', 'El detalle más pequeño ÷ 3'], ['#32.1', 'Half the size: 4 times more faces', 'La mitad de tamaño: 4 veces más caras']),
  ] },
  { id: 'brush', from: '#33', items: [
    kick('Push', 'Empujar'),
    act('c34-grab', [['#36', 'ear'], ['#37', 'chin'], ['#38', 'side'], ['#38.1', 'beak'], ['#39', 'tail'], ['#40', 'again']]),
    table('1fr 1.9fr', [['#35', 'F', ['size', 'tamaño']], ['#35~0.5', 'Shift + F', ['strength', 'fuerza']], ['#35.1', 'Ctrl', ['the opposite', 'lo contrario']], ['#35.2', 'Shift', ['smooth', 'alisar']]], { lit: true }),
  ] },
  { id: 'again', from: '#42', items: [
    kick('Long faces, no points', 'Caras largas, sin puntos'),
    P('#42', cubes, { h: 42, params: { A: [1], B: [0, ['#42.2', 1, 1.2]], C: [1] } }),
    lines(['#42.1', 'Stretching makes long faces', 'Estirar hace caras largas'], ['#42.2', 'Ctrl + R every time', 'Ctrl + R cada vez']),
  ] },
  { id: 'clay', from: '#43', items: [
    kick('Add and remove', 'Poner y quitar'),
    act('c34-clay', [['#45', 'clay'], ['#46', 'clay+5'], ['#47', 'carve'], ['#48', 'smooth']]),
    table('1.2fr 1.6fr', [['#45', 'C', '55 · 0.9'], ['#47', 'Ctrl', ['sink', 'hundir']], ['#48', 'Shift', ['smooth', 'alisar']]], { lit: true }),
    lines(['#50.1', 'You see it grow', 'Ves cómo crece'], ['#51.2', 'Brow and ear: one line', 'Ceja y oreja: una línea']),
  ] },
  { id: 'feathers', from: '#52', items: [
    kick('The feathers', 'Las plumas'),
    act('c34-feathers', [['#54', 'crease'], ['#56', 'wing'], ['#57', 'puff']]),
    table('1.3fr 1.5fr', [['#53', 'Voxel Size', '0.002'], ['#54', 'Shift + C', '26'], ['#57', 'I', ['inflate', 'inflar']]], { lit: true }),
    lines(['#59.3', 'Light on top, shade below', 'Luz arriba, sombra abajo'], ['#60.1', 'The eye needs to rest', 'El ojo necesita descansar']),
  ] },
  { id: 'old', from: '#61', items: [
    kick('The bronze grows old', 'El bronce envejece'),
    P('#61', prof, { h: 42, params: { A: [0, ['#65', 1, 1]], B: [0, ['#62.1', 1, .6], ['#65', 0, .8]], C: [0, ['#62.1', .6, 4], ['#65', 0, .8]], D: [0, ['#64', 1, 1], ['#65', 0, .8]] } }),
    lines(['#63', 'Where water stays: green', 'Donde queda agua: verde'], ['#64', 'Where people touch: it shines', 'Donde la gente toca: brilla'], ['#65.1', 'You only have to save it', 'Solo falta guardarlo']),
  ] },
  { id: 'dirt', from: '#66', items: [
    kick('Blender paints the hollows', 'Blender pinta los huecos'),
    act('c34-dirt', [['#66', 'mode'], ['#67', 'dirty'], ['#68', 'object'], ['#69', 'light'], ['#69~0.7', 'ratio']]),
    table('1.5fr 1.3fr', [['#67', 'dirty vertex colors', ['dark = hollow', 'oscuro = hueco']], ['#69', 'Decimate', '0.24']], { lit: true }),
  ] },
  { id: 'divide', from: '#71', items: [
    kick('Hollow or edge', 'Hueco o borde'),
    P('#71', prof, { h: 42, params: { A: [1], B: [0], C: [0, ['#74.4', .55, 3]], D: [0] } }),
    lines(['#71.2', 'The neighbors are higher', 'Los vecinos están más altos'], ['#74.2', 'Flat: owl 0.03, stone 0.17', 'Llano: búho 0.03, piedra 0.17'], ['#74.3', 'After dividing, flat = 1', 'Al dividir, llano = 1'], ['#74.4', '< 1 hollow · > 1 edge', '< 1 hueco · > 1 borde']),
  ] },
  { id: 'metal', from: '#75', items: [
    kick('A place that does not exist', 'Un lugar que no existe'),
    pic('sculpt-eye', '#75'),
    lines(['#75.1', 'Nothing around: black', 'Sin nada alrededor: negro'], ['#75.2', 'Sky, ground and windows', 'Cielo, suelo y ventanas'], ['#75.3', 'Rough: blurry', 'Áspero: borroso']),
  ] },
  { id: 'eye', from: '#76', items: [
    kick('An eye with an angle', 'Un ojo con un ángulo'),
    P('#76', eye, { h: 42, params: { A: [0, ['#76.2', .24, 1.5], ['#76.3', 1, 3.2]], B: [0, ['#76.3', 1, .8]] } }),
    lines(['#76.3', 'Close to zero: pupil', 'Cerca de cero: pupila'], ['#76.3~0.5', 'Then iris, then nothing', 'Después iris, después nada']),
  ] },
  { id: 'see', from: '#78', items: [
    kick('Look at it', 'Míralo'),
    hub('sculpt', [['#79', 'drop'], ['#80', 'years'], ['#81', 'hands'], ['#82', 'rain'], ['#83', 'gaze'], ['#84', 'rust']]),
    lines(['#80.1', 'Where is the first green?', '¿Dónde está el primer verde?'], ['#84.1', 'Now it is rusty iron', 'Ahora es hierro oxidado']),
  ] },
  { id: 'try', from: '#87', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('sculpt-years', '#87'),
    lines(['#88', 'Another animal: 5 spheres', 'Otro animal: 5 esferas'], ['#89', 'Turn its head', 'Gira su cabeza'], ['#90', 'Older near the ground', 'Más viejo cerca del suelo'], ['#91', 'Silver', 'Plata'], ['#97', 'A fish in a fountain', 'Un pez en una fuente']),
  ] },
];
