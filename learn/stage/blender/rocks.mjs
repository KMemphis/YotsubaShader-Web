// Stage of "Rocks, snow and ice": a shape that becomes a rock by cutting it, snow only on what is flat, and a ray that stops inside the ice.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const N2 = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}float f2(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.3+n2(p*4.3+7.)*.15;}';
// A: 0 the potato (circle with noise), 1 the block. B: how many cuts (0..7).
const cuts = { lib: N2 + 'vec3 ct(int i){if(i==0)return vec3(.78,.62,1.5);if(i==1)return vec3(-.94,.34,1.62);if(i==2)return vec3(.95,-.3,1.72);if(i==3)return vec3(-.6,.8,1.5);if(i==4)return vec3(.25,.97,1.13);if(i==5)return vec3(-.7,-.71,1.72);return vec3(.5,-.86,1.45);}',
  frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);float an=atan(p.y,p.x);float pot=length(p*vec2(.85,1.15))-1.5-.28*(n2(vec2(cos(an),sin(an))*2.2+4.)-.5)-.12*(n2(vec2(cos(an),sin(an))*6.)-.5);vec2 q=abs(p)-vec2(1.75,1.25);float box=max(q.x,q.y);vec2 nn=abs(p.x)*1.25/1.75>abs(p.y)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));float last=0.;for(int i=0;i<7;i++){vec3 k=ct(i);float off=mix(3.,k.z,clamp(B-float(i),0.,1.));float d=dot(p,normalize(k.xy))-off;if(d>box){box=d;nn=normalize(k.xy);}float w=clamp(B-float(i),0.,1.);last=max(last,smoothstep(.04,.015,abs(d))*step(.02,w)*(1.-w));}float d=mix(pot,box,step(.5,A));vec2 m=A<.5?normalize(p):nn;vec3 col=vec3(.5,.46,.43)*(.45+.6*max(dot(m,normalize(vec2(-.5,.85))),0.))*(.85+.3*f2(p*3.));col=mix(col,col*1.8,smoothstep(.1,.03,-d)*step(.5,A)*step(6.9,B));c=mix(c,col,step(d,0.));c=mix(c,vec3(1.,.45,.65),last);return raw(c);' };
// Snow falls on a broken profile. A: how much there is. B: the blanket is round (0 hard, 1 soft).
const snow = { lib: N2 + 'float pr(float x){float a=min(.5+x*.1,1.15-max(0.,x-.4)*3.2);float b=min(-.4+(x+2.9)*.12,-.1-max(0.,x+1.)*4.);float k=max(-1.5,max(step(-3.,x)*(b+1.5)-1.5,step(-.55,x)*(a+1.5)-1.5));return k;}',
  frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.16,.2,.32),vec3(.08,.1,.2),U.y);float h=pr(p.x),s=0.,t=0.;for(int i=-6;i<=6;i++){float x=p.x+float(i)*.06;float e=abs(pr(x+.03)-pr(x-.03))/.06;t+=1.-step(.9,e);}t/=13.;float flatness=mix(step(.5,t),smoothstep(.25,1.,t),B);float top=h+.42*A*flatness;float f=step(.965,h2(floor(vec2(p.x*9.,p.y*9.+T*7.))))*A;c=mix(c,vec3(.9),f*.7*step(h,p.y));c=mix(c,vec3(.3,.28,.27)*(.75+.5*f2(p*3.)),step(p.y,h));c=mix(c,vec3(.9,.94,1.)*(.75+.3*smoothstep(-.3,0.,p.y-top)),step(p.y,top)*step(h,p.y));return raw(c);' };
// A ray goes into the ice and stops three times. A: how far along it goes (0..1). B: the camera moves.
const ray = { lib: N2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.07,.07,.13),vec3(.05,.05,.1),U.y);float in_=step(p.y,.6);float cr=smoothstep(.05,.015,abs(f2(p*1.3+2.)-.5));c=mix(c,vec3(.08,.3,.38)+vec3(.35,.45,.5)*cr*.6+.08*f2(p*2.),in_);c+=vec3(.5,.8,.9)*smoothstep(.04,.01,abs(p.y-.6));vec2 e=vec2(-3.+B*1.6,2.1),h=vec2(-.9+B*.8,.6);vec2 d=normalize(h-e);vec2 r=refract(d,vec2(0.,1.),.76);float a=min(A*2.,1.),b=clamp(A*2.-1.,0.,1.);vec2 v=p-e;float t=clamp(dot(v,d),0.,length(h-e)*a);c=mix(c,vec3(1.,.8,.4),smoothstep(.05,.02,length(v-d*t)));v=p-h;t=clamp(dot(v,r),0.,2.7*b);c=mix(c,vec3(1.,.8,.4),smoothstep(.05,.02,length(v-r*t))*step(.001,b));for(int i=0;i<3;i++){float s=.45+float(i)*.95;vec2 q=h+r*s;float on=step(s,2.7*b);c=mix(c,mix(vec3(1.,.45,.65),vec3(.1,.3,.38),float(i)*.28),step(length(p-q),.15)*on);}c=mix(c,vec3(1.,.45,.65),step(length(p-e),.16));return raw(c);' };
// Each point has its turn. A: cold (0..1). B: 0 everything fades at once, 1 by turns.
const turns = { lib: N2, frag: 'vec2 p=U*vec2(5.,3.1);float k=f2(p*1.3);float g=smoothstep(.0,.03,A*1.1-.05-(k-.2)*1.55);float w=mix(A,g,B);vec3 a=vec3(.05,.17,.2)+.05*n2(p*3.+T*.6);vec3 i=vec3(.45,.78,.85)+.25*smoothstep(.04,.01,abs(f2(p*2.+9.)-.5))-.12*n2(p*4.);vec3 c=mix(a,i,w);c+=vec3(.5,.6,.6)*smoothstep(.06,.0,abs(g-.5)*.1)*step(.02,g)*step(g,.98)*B;return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Rocks, snow and ice', 'Rocas, nieve y hielo') },
    pic('rocks-icefall', '#1'),
  ] },
  { id: 'potato', from: '#2', items: [
    kick('Stone breaks', 'La piedra se parte'),
    P('#2', cuts, { h: 42, params: { A: [0, ['#3.1', 1, .05]], B: [0, ['#3.2', 7, 4]] } }),
    lines(['#2.2', 'A sphere with noise: a potato', 'Una esfera con ruido: una patata'], ['#3', 'It does not grow or swell', 'No crece ni se hincha'], ['#3.1', 'It breaks: flat faces, hard edges', 'Se parte: caras planas, bordes duros']),
  ] },
  { id: 'look', from: '#5', items: [
    kick('Look before modeling', 'Mira antes de modelar'),
    table('1.1fr 1.7fr', [['#6', ['breaks', 'se parte'], ['cut it', 'córtalo']], ['#6.1', ['falls', 'cae'], ['put it on top', 'ponlo encima']], ['#6.2', ['freezes', 'se congela'], ['columns', 'columnas']]], { lit: true }),
    pic('rocks-parts', '#6'),
  ] },
  { id: 'rock', from: '#8', items: [
    kick('Seven cuts', 'Siete cortes'),
    act('c26-rock', [['#9', 'block'], ['#11', 'cut'], ['#12', 'fill'], ['#13', 'cut2'], ['#14', 'turn'], ['#15', 'bevel']]),
    table('1.3fr 1.5fr', [['#11', 'F3', 'bisect'], ['#12', 'Fill', 'Clear Outer'], ['#14', ['turn the view', 'gira la vista'], ['every 2 cuts', 'cada 2 cortes']], ['#15', 'Bevel', '0.05 · 1']], { lit: true }),
  ] },
  { id: 'sizes', from: '#17', items: [
    kick('How much to cut', 'Cuánto cortar'),
    P('#17', cuts, { h: 42, params: { A: [1], B: [0, ['#17.1', 7, 9]] } }),
    lines(['#17.2', 'If you do not turn, it is a coin', 'Si no giras, sale una moneda'], ['#18.1', '2 big, 3 medium, 2 small', '2 grandes, 3 medianos, 2 pequeños'], ['#19.1', 'The edge catches the light', 'El borde recoge la luz']),
  ] },
  { id: 'cliff', from: '#20', items: [
    kick('A cliff with one rock', 'Un acantilado con una roca'),
    act('c26-cliff', [['#21', 'copy'], ['#23', 'third'], ['#23.1', 'second'], ['#24', 'foot'], ['#26', 'look']]),
    table('1.3fr 1.5fr', [['#21', 'Alt + D, X', '2.2'], ['#22', 'R, Z', '90'], ['#22~0.6', 'S', '1.25']], { lit: true }),
    lines(['#26.1', 'Each copy shows another side', 'Cada copia enseña otro lado'], ['#27.2', 'Each level rests on the one below', 'Cada piso se apoya en el de abajo'], ['#28.1', 'It broke in layers', 'Se rompió por capas']),
  ] },
  { id: 'snow', from: '#29', items: [
    kick('Snow falls from above', 'La nieve cae desde arriba'),
    act('c26-snow', [['#30', 'faces'], ['#32', 'dup'], ['#33', 'sep'], ['#33.2', 'pick'], ['#34', 'solid'], ['#35', 'remesh'], ['#36', 'smooth']]),
    table('1.3fr 1.5fr', [['#34', 'Solidify', '0.2 · Offset 1'], ['#35', 'Remesh', '0.05'], ['#36', 'Smooth', '10']], { lit: true }),
  ] },
  { id: 'blanket', from: '#38', items: [
    kick('Only on what is flat', 'Solo en lo llano'),
    P('#38', snow, { h: 42, params: { A: [.5, ['#39', 1, 3]], B: [0, ['#38.3', 1, 2]] } }),
    lines(['#38.1', 'Smooth moves points', 'Smooth mueve puntos'], ['#38.3', 'Remesh creates hundreds', 'Remesh crea cientos'], ['#39.1', 'Less than 45 degrees', 'Menos de 45 grados']),
  ] },
  { id: 'ice', from: '#40', items: [
    kick('The ice', 'El hielo'),
    act('c26-fall', [['#42', 'grid'], ['#42.2', 'panel'], ['#43', 'loops'], ['#45', 'pull'], ['#46', 'some'], ['#47', 'round']]),
    table('1.5fr 1.4fr', [['#42', 'Grid', '12 × 16'], ['#44', ['Shift + Alt + click', 'Shift + Alt + clic'], ['every other', 'una sí, otra no']], ['#45', 'G, Y', '-0.35'], ['#47', 'Ctrl + 2', 'shade smooth']], { lit: true }),
  ] },
  { id: 'hang', from: '#49', items: [
    kick('Where the water was', 'Por donde iba el agua'),
    pic('rocks-icefall', '#49'),
    lines(['#49.1', 'More water, more ice', 'Más agua, más hielo'], ['#50.1', 'Wider at the foot', 'Más ancha al pie'], ['#51.2', 'Where the snow ends', 'Donde termina la nieve']),
  ] },
  { id: 'data', from: '#52', items: [
    kick('One setting', 'Un solo ajuste'),
    table('1.1fr 1.6fr', [['#53', ['red', 'rojo'], ['ice', 'hielo']], ['#53~0.4', ['green', 'verde'], ['how much sky', 'cuánto cielo']], ['#53.1', ['blue', 'azul'], ['snow', 'nieve']], ['#54', 'U > 1.5', ['icicle', 'carámbano']]], { lit: true }),
    lines(['#54.2', 'In the UV Editor: G, X, 2', 'En el UV Editor: G, X, 2']),
  ] },
  { id: 'inside', from: '#56', items: [
    kick('Look inside', 'Mira dentro'),
    P('#56', ray, { h: 42, params: { A: [0, ['#56.1', .5, 1.2], ['#56.2', .52, .3], ['#56.3', 1, 3]], B: [0, ['#56.4', 1, 2.5]] } }),
    lines(['#56.2', 'refract bends the ray', 'refract dobla el rayo'], ['#56.3', 'Three stops: is there a crack?', 'Tres paradas: ¿hay una grieta?'], ['#56.4', 'What is inside moves less', 'Lo de dentro se mueve menos']),
  ] },
  { id: 'turns', from: '#57', items: [
    kick('Each point has its turn', 'Cada punto tiene su turno'),
    P('#57', turns, { h: 42, params: { A: [0, ['#57', .6, 2], ['#57.2', 0, .05], ['#57.3', 1, 5]], B: [0, ['#57.2', 1, .05]] } }),
    lines(['#57.1', 'All at once: a video fade', 'Todo a la vez: un fundido'], ['#57.3', 'Cold goes over its number', 'Frio supera su número'], ['#57.4', 'Islands that join', 'Islas que se juntan'], ['#58.1', 'The shadows are blue, like the sky', 'Las sombras son azules, como el cielo']),
  ] },
  { id: 'see', from: '#60', items: [
    kick('Look at it', 'Míralo'),
    hub('rocks', [['#61', 'drop'], ['#62', 'thaw'], ['#63', 'freeze'], ['#64', 'deep'], ['#65', 'frost'], ['#66', 'tint']]),
    lines(['#62.1', 'What thaws first?', '¿Qué se descongela antes?'], ['#66.1', 'A lake with algae', 'Un lago con algas']),
  ] },
  { id: 'try', from: '#69', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('rocks-thaw', '#69'),
    lines(['#70', 'A river stone', 'Una piedra de río'], ['#71', 'An ice cave', 'Una cueva de hielo'], ['#72', 'The year repeats', 'El año se repite'], ['#73', 'Thaw from the bottom', 'Deshielo desde abajo'], ['#78', 'How did it form?', '¿Cómo se ha formado?']),
  ] },
];
