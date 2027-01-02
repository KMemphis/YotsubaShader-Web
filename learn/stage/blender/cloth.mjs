// Stage of "Period clothes and cloth simulation": a tube that is squeezed and gathers, cloth that remembers its size, threads that cross, a check made of dyed threads and why threads vanish from far away.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}float hs(float n){return fract(sin(n*127.1)*4375.5);}float md(float a,float b){return a-b*floor(a/b);}';
// A skirt seen from the front. A: 0 flat cloth, 1 sewn and worn. B: it falls in folds.
const skirt = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float t=clamp((1.7-p.y)/3.4,0.,1.);float w=mix(3.3,mix(1.02,1.7,B*smoothstep(0.,.5,t))+mix(.62*smoothstep(0.,.12,t),0.,B),A);float h=max(abs(p.x)-w,max(p.y-1.7,-1.7-p.y+.10*B*sin(p.x/w*14.)));float u=p.x/w;float n=mix(0.,sin(asin(clamp(u,-1.,1.))*9.+.5*sin(u*3.)),A*B);float l=.75+.28*n*mix(1.,.75,t);vec3 q=vec3(.16,.48,.54)*l;float k=abs(fract(asin(clamp(u,-1.,1.)*.999)/1.5708*mix(6.,6.,A)+.0)-.5);q=mix(q,vec3(.95,.72,.35)*l,step(.47,k)*(1.-.0*A));c=mix(c,q,step(h,0.));c=mix(c,vec3(1.,.5,.6),step(abs(p.y-1.7),.05)*step(abs(p.x),w));return raw(c);' };
// The ring of the waist from above. A: squeezed to a third. B: the extra cloth goes out and in.
const ring = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float a=atan(p.y,p.x),r=length(p);c=mix(c,vec3(.72,.5,.4),step(length(p/vec2(1.,.78)),.72));float R=mix(2.2,.95,A);float w=B*.34*sin(a*14.+.6*sin(a*3.));float sl=B*.34*14.*cos(a*14.)/max(R,.1);float d=abs(r-R-w*1.-B*.34)/sqrt(1.+sl*sl*.8);c=mix(c,vec3(.25,.72,.78),step(d,.045));return raw(c);' };
// Cloth over a table corner. A: how hard it is to bend.
const bend = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);for(int k=0;k<3;k++){float f=float(k);vec2 q=p-vec2(-2.6+f*2.6,0.);float n=f<.5?11.:f<1.5?5.:1.;float am=f<.5?.9:f<1.5?.8:.18;float w=f<1.5?.95:1.1;float u=q.x/w;if(abs(u)<1.&&q.y<1.3&&q.y>-1.3+.08*sin(u*n*3.)){float s=sin(asin(u)*n+f)*am*clamp(A-f,0.,1.);c=vec3(.16,.48,.54)*(.8+.4*s);}}return raw(c);' };
// Sleeve held at both ends. A: the cloth grows and wrinkles.
const sleeve = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float x=(p.x+3.)/6.;c=mix(c,vec3(.72,.5,.4),step(abs(p.y),.55-.1*x)*step(-3.6,p.x)*step(p.x,3.7));if(x>0.&&x<1.){float e=smoothstep(0.,.12,x)*smoothstep(1.,.88,x);float g=A*e*.16*sin(x*58.+p.y*1.4+3.*sin(x*5.))*(.35+x);float h=.85*(.72+.28*e)-.15*x;if(abs(p.y)<h+g)c=vec3(.86,.82,.74)*(.72+.28*sqrt(max(1.-p.y*p.y/(h*h*1.4),0.))+g*1.6);c=mix(c,vec3(1.,.5,.6),step(abs(abs(x-.5)-.485),.012)*step(abs(p.y),h));}return raw(c);' };
// Woven cloth. A: 0 plain, 1 twill, 2 herringbone. B: colored threads. C: how many threads fit.
const weave = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float S=mix(1.6,7.,C);vec2 q=p*S+200.;vec2 i=floor(q),f=fract(q);float dir=A>1.5?sign(md(i.x,16.)-7.5):1.;float o=A<.5?step(.5,md(i.x+i.y,2.)):step(1.5,md(i.x+i.y*dir,4.));vec3 a=vec3(.16,.48,.54),b=a*.72;float ia=md(i.x,24.),ib=md(i.y,24.);vec3 ca=ia>11.5&&ia<19.5?a*.25:ia>4.5&&ia<5.5+.9?vec3(.95,.72,.35):a;vec3 cb=ib>11.5&&ib<19.5?a*.25:ib>4.5&&ib<6.4?vec3(.95,.72,.35):a;vec3 k=mix(mix(b,a,o),mix(cb,ca,o),B);float h=mix(f.y,f.x,o)*2.-1.;k*=1.-.65*h*h;k*=.82+.18*cos((mix(f.x,f.y,o)-.5)*3.);return raw(k);' };
// Pixels over threads. A: seen from far away. B: the mix is used.
const far = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);float S=mix(.9,5.,A);float sh=T*.35;vec2 g=vec2(.5);vec2 c0=(floor(p/g)+.5)*g;vec2 q=c0*S+sh+200.;float o=step(.5,fract((floor(q.x)+floor(q.y))*.5));vec3 a=vec3(.25,.72,.78),b=vec3(.95,.6,.3);vec3 k=mix(a,b,o);k=mix(k,(a+b)*.5,B);vec2 e=abs(fract(p/g)-.5);k*=step(max(e.x,e.y),.46);return raw(k);' };
// The edge of wool: little hairs. A: the light they catch.
const fuzz = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float r=length(p),a=atan(p.y,p.x);float i=floor(a*60.);float h=.10+.22*hs(i);float hair=step(abs(fract(a*60.)-.5),.16)*step(r,1.7+h)*step(1.68,r);c=mix(c,mix(vec3(.14,.2,.36),vec3(.75,.82,1.),A),hair);if(r<1.7){float z=sqrt(max(1.-r*r/2.89,0.));c=vec3(.10,.15,.30)*(.45+.75*z)+vec3(.5,.6,.9)*A*pow(1.-z,3.);}return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Period clothes and cloth simulation', 'Ropa de época y simulación de tela') },
    pic('cloth-two', '#1'),
  ] },
  { id: 'why', from: '#2', items: [
    kick('The folds come by themselves', 'Los pliegues salen solos'),
    P('#2', skirt, { h: 46, params: { A: [1], B: [0, ['#2.3', 1, 2]] } }),
    lines(['#2.1', 'A hundred folds', 'Cien pliegues'], ['#2.4', 'Extra cloth and gravity', 'Tela de sobra y gravedad'], ['#3.1', 'How much, from where, against what', 'Cuánta, de dónde, contra qué']),
  ] },
  { id: 'kinds', from: '#5', items: [
    kick('Two kinds of clothes', 'Dos clases de ropa'),
    table('1.2fr 1.6fr', [['#6', ['Close', 'Pegada'], ['a copy of the body', 'una copia del cuerpo']], ['#6.1', ['Some extra', 'Algo de sobra'], ['a bigger tube', 'un tubo más grande']], ['#7', ['Hanging', 'Que cuelga'], ['held at the top', 'sujeta por arriba']]], { lit: true }),
  ] },
  { id: 'tube', from: '#8', items: [
    kick('The skirt is a tube', 'La falda es un tubo'),
    P('#8', skirt, { h: 42, params: { A: [0, ['#9.2', 1, 1.4]], B: [0] } }),
    lines(['#9', 'A long rectangle', 'Un rectángulo largo'], ['#9.1', 'Sewn: a tube', 'Cosido: un tubo'], ['#9.2', 'Squeezed at the top', 'Apretado por arriba']),
  ] },
  { id: 'make', from: '#10', items: [
    kick('128 sides, 40 cuts', '128 lados, 40 cortes'),
    act('c41-tube', [['#11', 'add'], ['#12', 'size'], ['#14', 'cuts'], ['#15', 'name']]),
    table('1.2fr 1fr', [['#12', 'Vertices', '128'], ['#12~0.35', 'Radius', '0.32'], ['#12~0.7', 'Depth', '0.45'], ['#13', 'Cap Fill Type', 'Nothing']], { lit: true }),
  ] },
  { id: 'extra', from: '#17', items: [
    kick('Three times more cloth', 'Tres veces más tela'),
    P('#17', ring, { h: 46, params: { A: [0, ['#18.2', 1, 1.2]], B: [0, ['#18.3', 1, 1.4]] } }),
    lines(['#17.1', 'It bends where there is a vertex', 'Se dobla donde hay un vértice'], ['#18.1', 'The tube: two meters', 'El tubo: dos metros'], ['#18.2', 'The waist: 70 centimeters', 'La cintura: 70 centímetros'], ['#18.3', 'The extra will be the folds', 'Lo que sobra serán los pliegues']),
  ] },
  { id: 'waist', from: '#19', items: [
    kick('Two shapes', 'Dos formas'),
    act('c41-waist', [['#23', 'keys'], ['#24', 'loop'], ['#26', 'waist'], ['#27', 'pin']]),
    table('1fr 1.6fr', [['#23.1', 'Basis', ['the flat cloth', 'la tela plana']], ['#23.1~0.6', 'Key 1', ['the worn cloth', 'la tela puesta']], ['#27.1', 'Group', ['what is held', 'lo que se sujeta']]], { lit: true }),
  ] },
  { id: 'fall', from: '#30', items: [
    kick('Let it fall', 'Deja que caiga'),
    act('c41-drop', [['#31', 'body'], ['#32', 'cloth'], ['#33', 'bend'], ['#34', 'shape'], ['#36~0.3', 'play']]),
    table('1.4fr 1fr', [['#33', 'Bending', '5'], ['#34.1', 'Pin Group', 'Group'], ['#35', 'Rest Shape Key', 'Basis']], { lit: true }),
  ] },
  { id: 'remember', from: '#38', items: [
    kick('The cloth remembers', 'La tela recuerda'),
    P('#38', ring, { h: 46, params: { A: [1], B: [0, ['#38.3', 1, 1.6]] } }),
    lines(['#38.1', 'It measures a third', 'Mide un tercio'], ['#38.2', 'It wants to go back to its size', 'Quiere volver a su tamaño'], ['#38.3', 'It goes outwards and inwards', 'Sale hacia fuera y hacia dentro']),
  ] },
  { id: 'bend', from: '#39', items: [
    kick('Silk, wool, leather', 'Seda, lana, cuero'),
    P('#39', bend, { h: 42, params: { A: [0, ['#39.1', 3, 2.4]] } }),
    lines(['#39.1', 'Bending: how hard it is to bend', 'Bending: cuánto cuesta doblarla'], ['#39.2', '0.1 · 5 · 150', '0.1 · 5 · 150']),
  ] },
  { id: 'sleeve', from: '#41', items: [
    kick('A sleeve with extra cloth', 'Una manga con tela de sobra'),
    act('c41-wrinkle', [['#44', 'cloth'], ['#45', 'grow'], ['#47', 'play']]),
    table('1.5fr 1fr', [['#45', 'Pin Group', 'Group'], ['#46', 'Shrinking Factor', '-0.06']], { lit: true }),
  ] },
  { id: 'grow', from: '#49', items: [
    kick('Shrinking -6 % is growing', 'Encoger -6 % es crecer'),
    P('#49', sleeve, { h: 42, params: { A: [0, ['#49.2', 1, 1.6]] } }),
    lines(['#49.2', 'The ends do not move', 'Los extremos no se mueven'], ['#49.2~0.5', 'The extra wrinkles', 'Lo que sobra se arruga']),
  ] },
  { id: 'keep', from: '#50', items: [
    kick('Keep the shape', 'Guarda la forma'),
    act('c41-keep', [['#52', 'convert'], ['#53', 'solid']]),
    table('1.4fr 1.2fr', [['#52', 'F3', 'convert mesh'], ['#53', 'Solidify', '0.003'], ['#56.1', ['The body below', 'El cuerpo de debajo'], ['deleted', 'se borra']]], { lit: true }),
  ] },
  { id: 'uv', from: '#57', items: [
    kick('UVs in meters', 'UV en metros'),
    P('#57', skirt, { h: 42, params: { A: [0, ['#63.3', 1, 1.2]], B: [0, ['#63.3', 1, 1.6]] } }),
    lines(['#59', 'One meter: one unit', 'Un metro: una unidad'], ['#60', 'S, X: 2.01', 'S, X: 2.01'], ['#61', 'S, Y: 0.9', 'S, Y: 0.9'], ['#63.2', 'They belong to the flat cloth', 'Son de la tela plana']),
  ] },
  { id: 'weave', from: '#64', items: [
    kick('Weave', 'Tejer'),
    P('#64', weave, { h: 46, params: { A: [0, ['#68.2~0.45', 1, .05], ['#68.2~0.75', 2, .05]], B: [0, ['#69.1', 1, 1]], C: [.0, ['#68.2~0.75', .35, .8], ['#69.1', .75, 1.2]] } }),
    lines(['#67.1', 'Some go down, others cross', 'Unos bajan y otros cruzan'], ['#67.2', 'At each crossing, one on top', 'En cada cruce, uno encima'], ['#68.2', 'Plain: one and one', 'Tafetán: uno y uno'], ['#68.2~0.45', 'Twill: two and two', 'Sarga: dos y dos'], ['#68.2~0.75', 'Herringbone: it changes side', 'Espiga: cambia de lado'], ['#69.2', 'The pattern is made of dyed threads', 'El dibujo son hilos teñidos']),
  ] },
  { id: 'far', from: '#71', items: [
    kick('From far away', 'De lejos'),
    P('#71', far, { h: 42, params: { A: [0, ['#71.2', 1, 1.2]], B: [0, ['#71.4', 1, .8]] } }),
    lines(['#71.2', 'Each pixel chooses one: it flickers', 'Cada píxel elige uno: parpadea'], ['#71.3', 'fwidth: how many fit', 'fwidth: cuántos caben'], ['#71.4', 'The mix of the two', 'La mezcla de los dos']),
  ] },
  { id: 'fuzz', from: '#72', items: [
    kick('Fuzz', 'La pelusa'),
    P('#72', fuzz, { h: 42, params: { A: [0, ['#72.3', 1, 1]] } }),
    lines(['#72.1', 'Little hairs that stick out', 'Pelitos que salen'], ['#72.3', 'At the edge they catch the light', 'En el borde atrapan la luz'], ['#73.1', 'Red: how much it hangs', 'Rojo: cuánto cuelga'], ['#73.2', 'The wind is multiplied by it', 'El viento se multiplica por él']),
  ] },
  { id: 'see', from: '#75', items: [
    kick('Look at it', 'Míralo'),
    hub('cloth', [['#76', 'drop:clothes.glb'], ['#77', 'near'], ['#78', 'pattern'], ['#79', 'thick'], ['#80', 'far'], ['#81', 'fuzz'], ['#82', 'wind'], ['#83', 'color']]),
    lines(['#77.1', 'Which thread goes on top?', '¿Qué hilo pasa por encima?'], ['#79.1', 'The check grows with the thread', 'El cuadro crece con el hilo'], ['#80.1', 'When do they disappear?', '¿Cuándo dejan de verse?']),
  ] },
  { id: 'try', from: '#86', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#86', skirt, { h: 42, params: { A: [1], B: [0, ['#87', 1, 2]] } }),
    lines(['#87', 'A cape', 'Una capa'], ['#88', 'A tablecloth', 'Un mantel'], ['#89', 'Another check', 'Otro cuadro'], ['#91', 'Force Field: Wind', 'Force Field: Wind'], ['#99', 'A flag held by one side', 'Una bandera sujeta por un lado']),
  ] },
];
