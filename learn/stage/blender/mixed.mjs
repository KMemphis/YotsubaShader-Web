// Stage of "Mixed creatures": two halves that become one skin, a line of fur broken by a noise, balls that melt together, leaves that wait for their turn, and water by thickness.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-mix(ra,rb,h);}float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/max(k,.0001);return min(a,b)-h*h*h*k/6.;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*4375.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}';
// Two halves. A: 0 apart, 1 one inside the other. B: one skin. C: the waist is smooth.
const join = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 q=vec2(abs(p.x),p.y);float up=mix(1.05,0.,A);vec2 t=q-vec2(0.,up);float a=sg(t,vec2(0.,.05),vec2(0.,1.15),.46,.62);a=sm(a,sg(t,vec2(.55,1.35),vec2(1.15,.1),.2,.14),.25);a=sm(a,length(t-vec2(0.,2.12))-.34,.35);float b=sg(q,vec2(.28,-.1),vec2(.42,-1.05),.40,.24);b=sm(b,sg(q,vec2(.42,-1.05),vec2(.34,-1.55),.2,.14),.1);b=sm(b,sg(q,vec2(.34,-1.55),vec2(.38,-2.2),.13,.12),.08);b=min(b,length((q-vec2(0.,-.02))*vec2(.8,1.))-.52);vec3 ca=vec3(.2,.47,.38),cb=vec3(.5,.29,.16);float d=sm(a,b,.02+C*.75);vec3 col=mix(cb,ca,smoothstep(-.02-.25*C,.02+.25*C,p.y-.18-up*.5));col=mix(col,a<b?ca:cb,1.-B);if(d<0.)c=col*(.75+.35*clamp(-d*2.5,0.,1.));float in_=step(a,0.)*step(b,0.)*(1.-B);c=mix(c,vec3(1.,.42,.62),in_*.75);return raw(c);' };
// Skin above, fur below. A: 0 a straight line, 1 locks. B: only the number.
const fur = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float g=clamp(.5-p.y*.34,0.,1.);float n=ns(vec2(p.x*5.5,p.y*1.3));float k=g+(n-.5)*.62*A;float f=smoothstep(.49-.06*A,.51+.06*A,k);float hair=.55+.75*ns(vec2(p.x*26.,p.y*3.5));vec3 skin=mix(vec3(.86,.62,.47),vec3(.62,.42,.30),smoothstep(.15,.5,k)*A);vec3 c=mix(skin,vec3(.42,.25,.13)*hair,f);vec3 num=mix(vec3(.08,.12,.5),vec3(1.,.15,.08),g);num=mix(num,vec3(.2,.9,.35),smoothstep(.28,0.,abs(g-.5)));return raw(mix(c,num,B));' };
// Balls that join. A: distance of the small one. B: shows the strength around them.
const balls = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec2 a=p-vec2(-1.3,0.),b=p-vec2(-1.3+A,0.);float fa=pow(max(0.,1.-dot(a,a)/5.3),3.),fb=pow(max(0.,1.-dot(b,b)/2.6),3.);float s=fa+fb;vec3 c=bg(U);c+=vec3(.05,.22,.32)*s*B*1.6;c=mix(c,vec3(.35,.7,.85),step(abs(fract(s*6.)-.5),.03)*B*.5*step(.02,s));if(s>.42){float l=clamp((s-.42)*2.2,0.,1.);c=mix(vec3(.5,.84,.95),vec3(.08,.42,.58),l);c+=.5*smoothstep(.35,0.,length(a-vec2(-.35,.45)))+.35*smoothstep(.2,0.,length(b-vec2(-.12,.2)));}return raw(c);' };
// Leaves with a turn. A: how far the control has gone.
const leaves = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float d=sg(p,vec2(0.,-2.6),vec2(.1,1.9),.3,.06);d=min(d,sg(p,vec2(0.,-.6),vec2(-1.9,.9),.14,.04));d=min(d,sg(p,vec2(.05,.1),vec2(1.9,1.5),.12,.04));c=mix(c,vec3(.36,.25,.17)*(.7+.5*ns(vec2(p.x*9.,p.y*1.6))),step(d,0.));for(int i=0;i<30;i++){float k=float(i);float t=fract(k*.618);vec2 a,e;float m=mod(k,3.);if(m<.5){a=vec2(0.,-.3);e=vec2(.1,1.9);}else if(m<1.5){a=vec2(-.3,-.4);e=vec2(-1.9,.9);}else{a=vec2(.4,.35);e=vec2(1.9,1.5);}vec2 o=mix(a,e,.25+.75*t);float turn=clamp((o.y+.6)/2.7,0.,1.);float g=smoothstep(turn*.85,turn*.85+.15,A);float an=hs(vec2(k,1.))*6.28;vec2 dir=vec2(cos(an),sin(an));vec2 q=p-o;float u=dot(q,dir)/(.62*g+.001),v=dot(q,vec2(-dir.y,dir.x))/(.2*g+.001);float w=1.-4.*(u-.5)*(u-.5);if(g>.02&&u>0.&&u<1.&&v*v<w){c=mix(mix(vec3(.75,.68,.2),vec3(.3,.58,.14),g),vec3(.7,.85,.4),step(abs(v),.07))*(.8+.3*u);}}return raw(c);' };
// Water of different thickness over a checker. A: the background bends. B: the edge reflects. C: dark water.
const water = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float d=sg(p,vec2(-2.9,0.),vec2(1.6,0.),.35,1.75);vec2 q=p;float t=clamp(-d/1.75,0.,1.);vec2 e=vec2(.01,0.);vec2 g=vec2(sg(p+e.xy,vec2(-2.9,0.),vec2(1.6,0.),.35,1.75)-d,sg(p+e.yx,vec2(-2.9,0.),vec2(1.6,0.),.35,1.75)-d)/.01;if(d<0.)q=p-g*(.55*(1.-t))*A;vec2 k=floor(q*1.6);vec3 back=mix(vec3(.16,.15,.24),vec3(.42,.4,.5),mod(k.x+k.y,2.));vec3 c=back*.8;if(d<0.){vec3 tint=vec3(.05,.42,.55);float h=sqrt(max(0.,1.-(1.-t)*(1.-t)));float pass=exp(-h*mix(1.2,3.6,smoothstep(-3.,1.6,p.x))*(1.+2.*C));c=mix(tint*.7,back*vec3(.75,1.,1.05),pass);float f=pow(1.-h,3.);c=mix(c,mix(vec3(.2,.24,.2),vec3(.8,.92,1.),smoothstep(-.3,.5,g.y)),f*B);}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Mixed creatures', 'Criaturas mixtas') },
    pic('mixed-three', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('Two halves are not a body', 'Dos mitades no son un cuerpo'),
    P('#2', join, { h: 46, params: { A: [0, ['#2.2', 1, 1]], B: [0, ['#3', 1, .6]], C: [0, ['#3', 1, 1.2]] } }),
    lines(['#2.3', 'The edge, the waist, the fur', 'El borde, la cintura, el pelo'], ['#3', 'Each part, its reason', 'Cada parte, su motivo']),
  ] },
  { id: 'ask', from: '#5', items: [
    kick('Four questions', 'Cuatro preguntas'),
    table('1.3fr 1.5fr', [['#5', ['which two?', '¿qué dos?'], ['person and goat', 'persona y cabra']], ['#6', ['where?', '¿dónde?'], ['at the waist', 'en la cintura']], ['#6.2', ['what for?', '¿para qué?'], ['to jump', 'para saltar']], ['#7', ['what stays?', '¿qué queda?'], ['face and hands', 'cara y manos']]], { lit: true }),
  ] },
  { id: 'join', from: '#8', items: [
    kick('Join two halves', 'Unir dos mitades'),
    act('c47-join', [['#11', 'down'], ['#12', 'join'], ['#13', 'remesh'], ['#14', 'smooth']]),
    table('1.2fr 1.5fr', [['#12', 'Ctrl + J', ['one object', 'un objeto']], ['#13', 'Voxel Remesh', ['one skin', 'una piel']], ['#14', 'Shift', ['no step', 'sin escalón']]], { lit: true }),
  ] },
  { id: 'inside', from: '#17', items: [
    kick('What is inside goes away', 'Lo de dentro desaparece'),
    P('#17', join, { h: 46, params: { A: [1], B: [0, ['#17.1', 1, .8]], C: [0, ['#18.2', 1, 1.4]] } }),
    lines(['#17.1', 'A single skin outside', 'Una sola piel por fuera'], ['#18.2', 'One centimeter, not five', 'Un centímetro, no cinco']),
  ] },
  { id: 'mask', from: '#19', items: [
    kick('How much animal?', '¿Cuánto animal?'),
    act('c47-mask', [['#21', 'mode'], ['#22', 'gradient'], ['#24', 'arms'], ['#24.1~.7', 'look']]),
    table('.5fr 1.5fr', [['#20.2', '0', ['person', 'persona']], ['#23', '1', ['goat', 'cabra']], ['#24.1', '0', ['the hands', 'las manos']]], { lit: true }),
  ] },
  { id: 'line', from: '#26', items: [
    kick('Not a line', 'No es una línea'),
    P('#26', fur, { h: 46, params: { A: [0, ['#26.1', 1, 1.6]], B: [0, ['#26.3', 1, .8], ['#27', 0, .8]] } }),
    lines(['#26.1', 'First, short and sparse', 'Primero, corto y separado'], ['#26.3', 'The number in between', 'El número intermedio'], ['#27.1', 'Ears: 0.3', 'Orejas: 0.3']),
  ] },
  { id: 'sticks', from: '#29', items: [
    kick('A body of branches', 'Un cuerpo de ramas'),
    act('c47-sticks', [['#31', 'skin'], ['#32', 'thin'], ['#33', 'trunk'], ['#34', 'roots'], ['#35', 'hand'], ['#36', 'branches']]),
    table('1fr 1.5fr', [['#32', 'Ctrl + A', ['thickness', 'grosor']], ['#34', 'E', ['a new branch', 'una rama nueva']], ['#36', 'Clipping', ['off', 'quitado']]], { lit: true }),
  ] },
  { id: 'tree', from: '#39', items: [
    kick('When is it a tree?', '¿Cuándo es un árbol?'),
    pic('mixed-wood', '#39'),
    lines(['#40.1', 'Tips that split, roots for feet', 'Puntas que se dividen, raíces por pies'], ['#41.1', 'Grooves that go down', 'Surcos que bajan'], ['#41.3', 'Dark inside, or sap', 'Dentro, oscuro o savia']),
  ] },
  { id: 'drops', from: '#42', items: [
    kick('Balls that melt together', 'Bolas que se funden'),
    act('c47-drops', [['#44', 'ball'], ['#46', 'copy'], ['#47', 'more'], ['#48', 'apart']]),
    table('1.3fr 1.2fr', [['#45', ['smooth', 'suave'], '0.08'], ['#46.1', ['close', 'cerca'], ['they join', 'se juntan']], ['#48.2', ['far', 'lejos'], ['a drop', 'una gota']]], { lit: true }),
  ] },
  { id: 'force', from: '#50', items: [
    kick('They add their strength', 'Suman su fuerza'),
    P('#50', balls, { h: 46, params: { A: [4, ['#50.2', 2.3, 2], ['#51', 4, 1.6], ['#52.1', 2.6, 1.6]], B: [0, ['#50.1', 1, .8], ['#51', 0, .8]] } }),
    lines(['#50.1', 'Less strength, further away', 'Menos fuerza, más lejos'], ['#50.3', 'The sum gets there sooner', 'La suma llega antes'], ['#52.2', 'Two hollows and a bump', 'Dos huecos y un bulto']),
  ] },
  { id: 'alive', from: '#53', items: [
    kick('The line breaks', 'La línea se rompe'),
    P('#53', fur, { h: 46, params: { A: [0, ['#54.1', 1, 2]], B: [0] } }),
    lines(['#54.1', 'Number + noise', 'Número + ruido'], ['#54.4', 'Locks, not a border', 'Mechones, no una frontera']),
  ] },
  { id: 'leaf', from: '#55', items: [
    kick('Each leaf, its turn', 'Cada hoja, su turno'),
    P('#55', leaves, { h: 46, params: { A: [0, ['#55.2', 1.02, 4]] } }),
    lines(['#55.1', 'Low first, the top at the end', 'Primero abajo, la copa al final'], ['#55.4', 'It grows from its stem', 'Crece desde su tallo']),
  ] },
  { id: 'water', from: '#56', items: [
    kick('Water without transparency', 'Agua sin transparencia'),
    P('#56', water, { h: 46, params: { A: [0, ['#56.3', 1, 1.4]], B: [0, ['#59', 1, 1.2]], C: [0, ['#57.1', .5, 1]] } }),
    lines(['#56.2', 'It imagines what is behind', 'Imagina lo que hay detrás'], ['#57.1', 'Thin: it lets through', 'Fina: deja pasar'], ['#57.3', 'Thick: it gets its color', 'Gruesa: coge su color'], ['#59.2', 'The edge reflects', 'El borde refleja']),
  ] },
  { id: 'tone', from: '#60', items: [
    kick('Before the fur, a tone', 'Antes del pelo, un tono'),
    pic('mixed-faun', '#60'),
    lines(['#60.1', 'Hairs you cannot see one by one', 'Pelos que no se ven uno a uno']),
  ] },
  { id: 'see', from: '#62', items: [
    kick('Look at it', 'Míralo'),
    hub('mixed', [['#63', 'drop:mixed.glb'], ['#64', 'blend'], ['#65', 'sprout'], ['#66', 'sap'], ['#67', 'flow'], ['#68', 'clear'], ['#69', 'color']]),
    lines(['#65.2', 'Which ones come first?', '¿Cuáles salen antes?'], ['#66.1', 'Now it looks dangerous', 'Ahora parece peligroso'], ['#69.1', 'Water of another place', 'Agua de otro lugar']),
  ] },
  { id: 'try', from: '#73', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#73', balls, { h: 42, params: { A: [4, ['#74', 2.2, 1.6], ['#77', 3.6, 1.4], ['#85', 2.2, 1.6]], B: [0, ['#85', 1, .8]] } }),
    lines(['#75', 'A mermaid', 'Una sirena'], ['#76', 'Person and horse', 'Persona y caballo'], ['#77', 'A stone guardian', 'Un guardián de piedra'], ['#78', 'Autumn', 'Otoño'], ['#79', 'A being of fire', 'Un ser de fuego']),
  ] },
];
