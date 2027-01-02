// Stage of "Anatomy and age": people measured in heads, a muscle from bone to bone, an edge cut at 0.5 and a skin made of dots.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/max(k,.001);return min(a,b)-h*h*k*.25;}float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-mix(ra,rb,h);}float el(vec2 p,vec2 c,vec2 r){vec2 q=p-c;float a=length(q/r),b=length(q/(r*r));return a*(a-1.)/max(b,.001);}'
  + 'float man(vec2 p,float g){vec2 m=vec2(abs(p.x),p.y);float hh=mix(.188,.135,g),lg=mix(.455,.52,g),sh=mix(.094,.112,g),sz=1.-hh-mix(.05,.056,g);float d=el(p,vec2(0.,1.-hh*.5),vec2(hh*.37,hh*.5));d=sm(d,sg(p,vec2(0.,1.-hh*1.02),vec2(0.,sz-.02),.03,.035),.03);d=sm(d,sg(m,vec2(.0,sz-.06),vec2(sh-.035,sz-.03),.055,.04),.04);d=sm(d,sg(p,vec2(0.,sz-.08),vec2(0.,lg+.03),.075,.066),.05);d=sm(d,sg(m,vec2(sh,sz-.015),vec2(sh+.1,sz-.16),.03,.021),.03);d=sm(d,sg(m,vec2(sh+.1,sz-.16),vec2(sh+.18,sz-.29),.021,.014),.015);d=sm(d,sg(m,vec2(sh+.18,sz-.29),vec2(sh+.21,sz-.36),.016,.01),.01);d=sm(d,sg(m,vec2(.047,lg),vec2(.052,lg*.53),.045,.03),.035);d=sm(d,sg(m,vec2(.052,lg*.53),vec2(.05,.045),.03,.02),.015);return sm(d,sg(m,vec2(.05,.03),vec2(.066,.018),.02,.016),.015);}';
// Two people. A: 0 the small one is the adult scaled, 1 it is a child. B: the bands of the heads. C: both are equally tall. D: sticks instead of volume.
const two = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);c=mix(c,vec3(.13,.12,.2),step(p.y,-2.1));for(int i=0;i<2;i++){float kid=float(i);float H=mix(4.2,mix(2.6,4.2,C),kid),g=mix(1.,1.-A,kid);vec2 q=(p-vec2(mix(-1.5,1.5,kid),-2.1))/H;float d=man(q,g)*H;float hh=mix(.188,.135,g);vec3 o=mix(vec3(.75,.55,.42),vec3(.2,.3,.45),smoothstep(0.,.006,min(min(.30+.45*g*.0+q.y-.02-.0,1.)-.3,1.-hh*1.25-q.y)));o*=.7+.4*smoothstep(-.25,.0,-d-.1);float n=(1.-q.y)/hh;vec3 b=mix(vec3(1.,.45,.62),vec3(.35,.5,.95),step(.5,fract(n*.5)));o=mix(o,b*.85,B);o=mix(o,vec3(1.,.95,.85),B*(1.-step(.05,min(fract(n),1.-fract(n)))));float sk=abs(d+.0)-.02;c=mix(c,o,step(d,0.)*(1.-D*.82));c=mix(c,vec3(.9,.8,.6),step(abs(d),.018)*D*.5);vec2 m=vec2(abs(q.x),q.y);float lg=mix(.455,.52,g),sh=mix(.094,.112,g),sz=1.-hh-.055;float s=min(sg(m,vec2(0.,lg),vec2(0.,1.-.03),.004,.004),min(sg(m,vec2(0.,lg),vec2(.05,lg-.03),.004,.004),min(sg(m,vec2(.05,lg-.03),vec2(.052,lg*.53),.004,.004),sg(m,vec2(.052,lg*.53),vec2(.05,.04),.004,.004))));s=min(s,min(sg(m,vec2(0.,sz-.02),vec2(sh,sz-.01),.004,.004),min(sg(m,vec2(sh,sz-.01),vec2(sh+.1,sz-.16),.004,.004),sg(m,vec2(sh+.1,sz-.16),vec2(sh+.2,sz-.33),.004,.004))));float j=min(length(m-vec2(.052,lg*.53)),min(length(m-vec2(.05,.04)),min(length(m-vec2(.05,lg-.03)),min(length(m-vec2(sh,sz-.01)),length(m-vec2(sh+.1,sz-.16))))))-.013;c=mix(c,vec3(1.,.85,.55),step(s*H,0.)*D);c=mix(c,vec3(1.,.45,.65),step(j,0.)*D);}return raw(c);' };
// A muscle pulls two bones. A: how much it pulls. B: the strokes that make it.
const pull = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(.6,.2);vec3 c=mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);vec2 s=vec2(-2.6,1.2),e=vec2(.6,-.9);float w=mix(-.25,1.15,A);vec2 h=e+vec2(cos(w),sin(w))*3.1;float sk=sm(sg(p,s,e,.95,.72),sg(p,e,h,.7,.42),.5);c=mix(c,vec3(.42,.28,.22),step(sk,0.));vec2 m0=mix(s,e,.06)+vec2(.42,.55),m1=mix(e,h,.2)+vec2(-.1,.25);vec2 u=m1-m0;float t=clamp(dot(p-m0,u)/dot(u,u),0.,1.);float r=mix(.12,.34+.2*A,sin(t*3.1416));float mu=length(p-m0-u*t)-r;float st=.5+.5*sin(dot(p-m0,normalize(vec2(-u.y,u.x)))*26.);c=mix(c,mix(vec3(.85,.3,.3),vec3(.95,.5,.42),st*.6),step(mu,0.));c=mix(c,vec3(.97,.9,.8),step(mu,0.)*(step(t,.08)+step(.92,t)));vec3 bo=vec3(.9,.85,.72);float b=min(sg(p,s,e,.17,.17),sg(p,e,h,.15,.12));b=min(b,length(p-e)-.3);c=mix(c,bo,step(b,0.)*step(0.,mu));float k=fract(T*.5);vec2 a=mix(m0,m1,k);c=mix(c,vec3(1.,.9,.6),smoothstep(.1,.05,length(p-a))*B);c=mix(c,vec3(1.,.9,.6),smoothstep(.05,.02,length(p-m0-u*min(t,k)))*B*.8);return raw(c);' };
// A painted edge on a mesh. A: 0 painted with 0 and 1, 1 a wide gradient. B: cut at 0.5.
const cut = { lib: B2 + 'float ht(vec2 g,float w){float y=g.y*.62+.22*(h2(g)-.5)*2.;return clamp(.5+(y-.15)/w,0.,1.);}', frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec2 q=p/vec2(.9,.62),i=floor(q),f=fract(q);float w=mix(.05,3.2,A);float a=ht(i,w),b=ht(i+vec2(1.,0.),w),c0=ht(i+vec2(0.,1.),w),d=ht(i+1.,w);a=clamp(.5+(i.y*.62-.15)/w,0.,1.);b=a;c0=clamp(.5+((i.y+1.)*.62-.15)/w,0.,1.);d=c0;if(A<.5){a=step(.5,a+.3*(h2(i)-.5));b=step(.5,b+.9*(h2(i+vec2(1.,0.))-.5)*step(abs(i.y*.62-.15),.7));a=step(.5,clamp(.5+(i.y*.62-.15)/.05,0.,1.)*.6+.4*step(.5,h2(i)));b=step(.5,clamp(.5+(i.y*.62-.15)/.05,0.,1.)*.6+.4*step(.5,h2(i+vec2(1.,0.))));c0=step(.5,clamp(.5+((i.y+1.)*.62-.15)/.05,0.,1.)*.6+.4*step(.5,h2(i+vec2(0.,1.))));d=step(.5,clamp(.5+((i.y+1.)*.62-.15)/.05,0.,1.)*.6+.4*step(.5,h2(i+1.)));}float v=f.x+f.y<1.?a+(b-a)*f.x+(c0-a)*f.y:d+(c0-d)*(1.-f.x)+(b-d)*(1.-f.y);float k=mix(v,smoothstep(.47,.53,v),B);vec3 c=mix(vec3(.72,.5,.37),vec3(.13,.22,.34),k);float l=min(min(f.x,f.y),abs(f.x+f.y-1.)*.7);c=mix(c,vec3(.95),smoothstep(.04,.01,l)*.22);return raw(c);' };
// Skin made of dots over a bone. A: how many dots are erased in the middle. B: the outline glows.
const dots = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=mix(vec3(.05,.045,.09),vec3(.08,.08,.14),U.y);float d=sg(p,vec2(-3.6,.6),vec2(3.6,-.4),1.5,1.15);vec2 u=normalize(vec2(7.2,-1.));float y=abs(dot(p-vec2(-3.6,.6),vec2(-u.y,u.x)))/mix(1.5,1.15,U.x);float b=min(sg(p,vec2(-4.5,.72),vec2(4.5,-.52),.34,.3),length(p-vec2(.1,.08))-.62);float l=.55+.45*clamp(1.-abs(y*3.),0.,1.);vec3 bo=vec3(.88,.82,.68)*l;c=mix(c,bo,step(b,0.));float rim=pow(clamp(y,0.,1.),5.);float n=h2(floor(p*26.));float keep=step(n,mix(1.,rim*.95+.015,A));vec3 s=mix(vec3(.72,.5,.38)*(1.1-.6*y),vec3(.3,.9,1.)*(.4+rim),A*B);c=mix(c,s,step(d,0.)*keep);return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Anatomy and age', 'Anatomía y edad') },
    pic('body-people', '#1'),
  ] },
  { id: 'small', from: '#2', items: [
    kick('An adult far away', 'Un adulto muy lejos'),
    P('#2', two, { h: 42, params: { A: [0, ['#3.1', 1, 1.6]], B: [0], C: [0], D: [0] } }),
    lines(['#2.3', 'Scaled to half: not a child', 'A la mitad: no es un niño'], ['#3.1', 'Big head, short legs', 'Cabeza grande, piernas cortas'], ['#3.2', 'The relation between the parts', 'La relación entre las partes']),
  ] },
  { id: 'ruler', from: '#5', items: [
    kick('The head is the ruler', 'La cabeza es la regla'),
    P('#5', two, { h: 42, params: { A: [1], B: [0, ['#6.2', 1, 1]], C: [0, ['#8.1', 1, 2.4]], D: [0] } }),
    lines(['#6.1', 'Meters do not work', 'Los metros no sirven'], ['#8.1', 'The body grows, the head hardly', 'El cuerpo crece, la cabeza casi no'], ['#8.2', 'Fewer heads: younger', 'Menos cabezas: más joven']),
  ] },
  { id: 'make', from: '#10', items: [
    kick('Make the ruler', 'Haz la regla'),
    act('c35-ruler', [['#11', 'head'], ['#12', 'copy'], ['#13', 'again'], ['#15', 'look']]),
    table('1.3fr 1.5fr', [['#11', ['head', 'cabeza'], '0.18 × 0.2 × 0.24'], ['#12', 'Alt + D, Z', '-0.24'], ['#13', 'Shift + R', '× 6']], { lit: true }),
  ] },
  { id: 'sticks', from: '#16', items: [
    kick('First, the sticks', 'Primero, los palitos'),
    act('c35-stick', [['#19', 'point'], ['#21', 'spine'], ['#22', 'leg'], ['#23', 'arm'], ['#24', 'mirror']]),
    table('1.2fr 1.7fr', [['#19', 'M', 'At Center'], ['#20', 'G, Z', '0.98'], ['#21', 'E, Z', '0.2 · 0.24 · 0.1 · 0.08 · 0.16']], { lit: true }),
  ] },
  { id: 'bend', from: '#26', items: [
    kick('Where it bends', 'Dónde se dobla'),
    P('#26', two, { h: 42, params: { A: [1], B: [0], C: [0], D: [1] } }),
    lines(['#26', 'E, x, Tab, y, Tab, z', 'E, x, Tab, y, Tab, z'], ['#27.2', 'Arms halfway: less deformation', 'Brazos a media altura: se deforman menos'], ['#28', 'The knee, a bit forward', 'La rodilla, un poco hacia delante']),
  ] },
  { id: 'skin', from: '#29', items: [
    kick('Then, the volume', 'Después, el volumen'),
    act('c35-skin', [['#30', 'skin'], ['#31', 'all'], ['#32', 'sub'], ['#33', 'chest'], ['#34', 'head'], ['#35', 'limbs'], ['#37', 'look']]),
    table('1.3fr 1.5fr', [['#31', 'Ctrl + A', ['thickness', 'grosor']], ['#33', ['chest', 'pecho'], 'X · 2.1'], ['#33.2', ['hip, waist', 'cadera, cintura'], '1.7 · 1.5'], ['#35', ['elbow, wrist', 'codo, muñeca'], '0.62']], { lit: true }),
  ] },
  { id: 'age', from: '#39', items: [
    kick('The same person, six years old', 'La misma persona, con seis años'),
    act('c35-age', [['#40', 'copy'], ['#41', 'scale'], ['#42', 'head'], ['#43', 'legs'], ['#44', 'narrow'], ['#46', 'look']]),
    table('1.3fr 1.4fr', [['#41', 'S', '0.62'], ['#42', ['head', 'cabeza'], '1.35'], ['#43', ['hip', 'cadera'], '-0.04'], ['#44', ['shoulder', 'hombro'], '-0.03']], { lit: true }),
  ] },
  { id: 'muscles', from: '#47', items: [
    kick('The ones that change the outline', 'Los que cambian el contorno'),
    act('c35-muscle', [['#50', 'chest'], ['#51', 'arm'], ['#52', 'belly'], ['#53', 'back'], ['#54', 'calf']]),
    table('1.2fr 1.6fr', [['#48', '600', ['you need about ten', 'necesitas unos diez']], ['#50', 'C', ['center → arm', 'centro → brazo']], ['#52', 'Shift + C', ['two lines', 'dos líneas']]], { lit: true }),
  ] },
  { id: 'pull', from: '#56', items: [
    kick('From bone to bone', 'De hueso a hueso'),
    P('#56', pull, { h: 42, params: { A: [0, ['#56.1', 1, 1.8], ['#56.2', .35, 1.2]], B: [0, ['#56.2', 1, .4]] } }),
    lines(['#56.1', 'A muscle pulls a bone', 'Un músculo tira de un hueso'], ['#56.2', 'Stroke: from bone to bone', 'La pasada: de hueso a hueso'], ['#57.1', 'Hard: elbow, wrist, knee, ankle', 'Duros: codo, muñeca, rodilla, tobillo']),
  ] },
  { id: 'inside', from: '#58', items: [
    kick('Looking inside', 'Mirar por dentro'),
    pic('body-bones', '#58'),
    lines(['#59.1', 'A scanner, a spell', 'Un escáner, un hechizo'], ['#60.1', 'Two meshes in the same place', 'Dos mallas en el mismo sitio']),
  ] },
  { id: 'edge', from: '#61', items: [
    kick('The edge is 0.5', 'El borde es 0.5'),
    P('#61', cut, { h: 42, params: { A: [0, ['#61.2', 1, .05]], B: [0, ['#61.2~0.6', 1, 1]] } }),
    lines(['#61.1', 'Only 0 or 1: zigzag', 'Solo 0 o 1: zigzag'], ['#61.2', 'A gradient, cut at 0.5', 'Un degradado, cortado en 0.5'], ['#61.3', 'It falls between two vertices', 'Cae entre dos vértices']),
  ] },
  { id: 'dots', from: '#63', items: [
    kick('Skin made of dots', 'Piel hecha de puntos'),
    P('#63', dots, { h: 42, params: { A: [0, ['#63.2', 1, 2]], B: [0, ['#63.3', 1, 1]] } }),
    lines(['#63.2', 'More on the outline', 'Más en el contorno'], ['#63.3', 'Nothing has to be sorted', 'No hay que ordenar nada']),
  ] },
  { id: 'same', from: '#64', items: [
    kick('The same height', 'La misma altura'),
    pic('body-same', '#64'),
    lines(['#64.1', 'Height is a number', 'La altura es un número'], ['#64.2', 'The bands move by themselves', 'Las franjas se mueven solas']),
  ] },
  { id: 'see', from: '#66', items: [
    kick('Look at it', 'Míralo'),
    hub('body', [['#67', 'drop'], ['#68', 'ray'], ['#69', 'near'], ['#70', 'heads'], ['#71', 'same'], ['#72', 'skin']]),
    lines(['#69.1', 'Where does the bone touch?', '¿Dónde toca el hueso?'], ['#71.1', 'The child still looks like a child', 'El niño sigue pareciendo un niño']),
  ] },
  { id: 'try', from: '#75', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('body-heads', '#75'),
    lines(['#76', 'A 14-year-old', 'Un adolescente de 14'], ['#77', 'A hero of 8 heads', 'Un héroe de 8 cabezas'], ['#78', 'The ray goes up', 'El rayo sube'], ['#79', 'Measure yourself', 'Mídete'], ['#85', '8 years old or 40?', '¿8 años o 40?']),
  ] },
];
