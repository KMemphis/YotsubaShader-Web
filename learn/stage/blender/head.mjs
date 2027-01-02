// Stage of "The head": a face with its measures, the eyelid out of the eye, the arc of the teeth, the planes and an eye that follows.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
const B2 = 'float el(vec2 p,vec2 c,vec2 r){vec2 q=p-c;float a=length(q/r),b=length(q/(r*r));return a*(a-1.)/max(b,.001);}float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/max(k,.001);return min(a,b)-h*h*k*.25;}float sg(vec2 p,vec2 a,vec2 b,float r){vec2 u=b-a;float h=clamp(dot(p-a,u)/dot(u,u),0.,1.);return length(p-a-u*h)-r;}vec3 bg(vec2 U){return mix(vec3(.05,.045,.09),vec3(.09,.09,.16),U.y);}'
  + 'float eyeS(vec2 q,float w,float h){float R=(w*w+h*h)/(2.*h);return max(length(q-vec2(0.,h-R))-R,length(q+vec2(0.,h-R))-R);}';
// A face seen from the front, 4 units tall. A: 0 eyes too high, 1 eyes at half. B: the guide lines. C: five eyes across.
const face = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);p.x+=.0;float hd=sm(el(p,vec2(0.,.55),vec2(1.42,1.45)),el(p,vec2(0.,-.75),vec2(1.08,1.25)),.5);float ea=el(vec2(abs(p.x),p.y),vec2(1.45,-.1),vec2(.2,.42));float y=mix(.85,0.,A);vec3 s=vec3(.72,.5,.38)*(.72+.3*smoothstep(1.6,-1.2,p.x-p.y*.3));c=mix(c,s*.8,step(ea,0.));c=mix(c,s,step(hd,0.));vec2 m=vec2(abs(p.x),p.y);float e=eyeS(m-vec2(.56,y),.3,.14);c=mix(c,vec3(.93,.9,.86),step(e,0.));c=mix(c,vec3(.25,.4,.45),step(e,0.)*step(length(m-vec2(.56,y)),.135));c=mix(c,vec3(.03),step(e,0.)*step(length(m-vec2(.56,y)),.06));c=mix(c,vec3(.25,.16,.13),step(abs(e),.018));float br=sg(m,vec2(.25,y+.42),vec2(.85,y+.45),.045);c=mix(c,vec3(.28,.17,.12),step(br,0.));float n=sg(p,vec2(.06,y-.1),vec2(.16,-.62),.02);n=min(n,sg(m,vec2(0.,-.7),vec2(.17,-.66),.03));c=mix(c,s*.55,step(n,0.));float mo=sg(m,vec2(0.,-1.2),vec2(.42,-1.17),.035);c=mix(c,vec3(.62,.26,.24),step(mo,0.));float g=0.;for(int i=0;i<5;i++){float v=i==0?-2.:i==1?-1.2:i==2?-.7:i==3?0.:2.;g=max(g,step(abs(p.y-v),.016));}g*=step(abs(p.x),2.3);float tk=step(abs(p.x-2.3),.014)*step(abs(p.y),2.);tk=max(tk,step(abs(fract((p.y+2.)/.4+.5)-.5),.035)*step(abs(p.x-2.3),.1)*step(abs(p.y),2.02));c=mix(c,vec3(1.,.4,.6),max(g,tk)*B);float five=step(abs(fract(p.x/.57+.5+.0)-.5)*.57,.0);float k=abs(fract((p.x+1.425)/.57)-.5)*.57;c=mix(c,vec3(1.,.85,.5),step(.272,k)*step(abs(p.x),1.45)*step(abs(p.y),.32)*C);return raw(c);' };
// The eyelid from the side: the ball, a bigger copy and the opening. A: the copy appears. B: it opens. C: it joins the head.
const lid = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(.1,0.);vec3 c=bg(U);float d=length(p);float a=atan(p.y,-p.x);vec3 sk=vec3(.72,.5,.38);float h=max(el(p,vec2(1.9,0.),vec2(2.3,2.3)),-(d-1.5));h=max(h,-.15-p.x-.0);c=mix(c,sk*.75,step(h,0.)*C);float R=1.5;float ring=abs(d-R-.09)-.11;float op=mix(0.,.52,B);float in1=step(op,abs(a-.1));c=mix(c,sk,step(ring,0.)*A*in1);float cs=step(abs(abs(a-.1)-op),.03)*step(ring,0.)*B;c=mix(c,vec3(1.,.5,.65),cs);c=mix(c,vec3(.9,.87,.83),step(d,1.36));c=mix(c,vec3(.25,.42,.48),step(d,1.36)*step(p.x,-1.13));c=mix(c,vec3(.03),step(d,1.36)*step(p.x,-1.3));return raw(c);' };
// The mouth seen from above: the teeth make an arc. A: 0 flat, 1 it follows the arc.
const arc = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.)+vec2(0.,.3);vec3 c=bg(U);float hd=el(p,vec2(0.,1.4),vec2(3.1,2.9));c=mix(c,vec3(.45,.3,.24),step(hd,0.));float r=length((p-vec2(0.,1.1))*vec2(1.,.8));float t=abs(r-1.55)-.13;float an=atan(p.x,-(p.y-1.1));float te=step(t,0.)*step(abs(an),1.15);float gap=step(.06,abs(fract(an*5.+.5)-.5));c=mix(c,vec3(.95,.93,.86)*(.65+.35*gap),te);float yc=mix(-1.25,1.1-sqrt(max(1.95*1.95-p.x*p.x,0.))*1.25+.05,A);float li=abs(p.y-yc)-.16*sqrt(max(1.-pow(p.x/1.25,2.),0.));c=mix(c,vec3(.8,.3,.3),step(li,0.)*step(abs(p.x),1.25));float ec=length(vec2(abs(p.x),p.y)-vec2(1.25,mix(-1.25,-.72,A)))-.09;c=mix(c,vec3(1.,.85,.5),step(ec,0.));return raw(c);' };
// The planes: a head of soft shapes lit by a light that turns. A: how much the normal is rounded. B: 1 light from below.
const planes = { lib: B2 + 'float ht(vec2 p){float z=sqrt(max(1.-dot(p/vec2(1.5,2.),p/vec2(1.5,2.)),0.))*1.3;float n=.55*exp(-pow(p.x/.2,2.)-pow((p.y+.35)/.42,2.));n+=.2*exp(-pow(p.x/.16,2.)-pow((p.y-.1)/.45,2.));vec2 m=vec2(abs(p.x),p.y);n-=.32*exp(-dot((m-vec2(.56,.12))/vec2(.3,.2),(m-vec2(.56,.12))/vec2(.3,.2)));n+=.16*exp(-pow((m.x-.5)/.5,2.)-pow((p.y-.45)/.12,2.));n+=.12*exp(-dot((m-vec2(.75,-.3))/vec2(.3,.25),(m-vec2(.75,-.3))/vec2(.3,.25)));n+=.14*exp(-pow(p.x/.4,2.)-pow((p.y+.95)/.1,2.))+.14*exp(-pow(p.x/.32,2.)-pow((p.y+1.17)/.1,2.));n+=.15*exp(-pow(p.x/.35,2.)-pow((p.y+1.55)/.2,2.));return z+n;}', frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);float e=.012;float h=ht(p);vec3 n=normalize(vec3(ht(p-vec2(e,0.))-ht(p+vec2(e,0.)),ht(p-vec2(0.,e))-ht(p+vec2(0.,e)),2.*e));float yw=atan(n.x,n.z),pt=atan(n.y,length(n.xz));yw=mix(yw,floor(yw/.55+.5)*.55,A);pt=mix(pt,floor(pt/.5+.5)*.5,A);n=vec3(sin(yw)*cos(pt),sin(pt),cos(yw)*cos(pt));float t=sin(T*.5)*1.1*(1.-B)-.0;vec3 l=normalize(mix(vec3(sin(t),.6,cos(t)),vec3(0.,-1.1,.55),B));float d=max(dot(n,l),0.);vec3 s=vec3(.78,.55,.42)*(d*1.15+.09)+vec3(.05,.07,.12);float in1=1.-step(1.,length(p/vec2(1.5,2.)));c=mix(c,s,in1);return raw(c);' };
// An eye that follows a point. The iris goes where the normal faces it. A: the normals are seen.
const look = { lib: B2, frag: 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=bg(U);vec2 o=vec2(-1.2,0.);vec2 cam=vec2(2.9,1.7*sin(T*.9));vec2 q=p-o;float d=length(q);vec2 w=normalize(cam-o);c=mix(c,vec3(1.,.85,.5),step(abs(dot(q,vec2(-w.y,w.x))),.014)*step(0.,dot(q,w))*step(length(q),length(cam-o)-.2)*step(1.5,d)*.8);c=mix(c,vec3(.92,.88,.84)*(.75+.25*smoothstep(1.5,0.,d)),step(d,1.5));float a=acos(clamp(dot(q/max(d,.001),w),-1.,1.));c=mix(c,vec3(.25,.45,.52),step(d,1.5)*step(1.15,d)*step(a,.48));c=mix(c,vec3(.03),step(d,1.5)*step(1.15,d)*step(a,.2));float an=atan(q.y,q.x);float s=abs(fract(an/.3927+.5)-.5)*.3927*d;float nn=step(s,.014)*step(1.54,d)*step(d,1.95);c=mix(c,vec3(.55,.65,1.),nn*A);vec2 k=p-cam;c=mix(c,vec3(.85),step(max(abs(k.x)-.3,abs(k.y)-.2),0.));c=mix(c,vec3(.85),step(max(abs(k.x+.36)-.1,abs(k.y)-.12),0.));return raw(c);' };
const P = (at, o, x) => ({ ...plane(at, o.frag, x), lib: o.lib });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('The head', 'La cabeza') },
    pic('head-light', '#1'),
  ] },
  { id: 'order', from: '#2', items: [
    kick('In order', 'En orden'),
    pic('head-stages', '#2'),
    lines(['#2.3', 'Too high, too close, too big', 'Muy arriba, muy juntos, muy grandes'], ['#3.1', 'Skull, sockets, details', 'Cráneo, huecos, detalles']),
  ] },
  { id: 'where', from: '#5', items: [
    kick('Where each thing goes', 'Dónde va cada cosa'),
    P('#5', face, { h: 46, params: { A: [0, ['#8', 1, 1.4]], B: [0, ['#6.1', 1, .8]], C: [0, ['#9', 1, .6]] } }),
    lines(['#6.1', 'Ten parts, from the chin', 'Diez partes, desde la barbilla'], ['#8', 'The eyes, at half', 'Los ojos, en la mitad'], ['#9', 'Five eyes across', 'Cinco ojos a lo ancho']),
  ] },
  { id: 'mass', from: '#10', items: [
    kick('The mass', 'La masa'),
    act('c36-blocks', [['#11', 'skull'], ['#12', 'face'], ['#13', 'chin'], ['#14', 'neck'], ['#15', 'join'], ['#16', 'remesh'], ['#16.1', 'smooth'], ['#18', 'look']]),
    table('1.1fr 1.7fr', [['#11', ['skull', 'cráneo'], '0.15 × 0.19 × 0.17'], ['#12', ['face', 'cara'], '0.12 × 0.115 × 0.15'], ['#14', ['neck', 'cuello'], '-12°'], ['#16', ['voxel', 'vóxel'], '0.003']], { lit: true }),
  ] },
  { id: 'sockets', from: '#20', items: [
    kick('The eye sockets', 'Los huecos de los ojos'),
    act('c36-sockets', [['#21', 'dig'], ['#22', 'brow'], ['#22.1', 'cheek'], ['#23', 'smooth'], ['#24', 'eye'], ['#25', 'copy'], ['#27', 'look']]),
    table('1.3fr 1.5fr', [['#21', 'V + Ctrl', ['sink', 'hundir']], ['#24', 'S', '0.0137'], ['#25', 'Alt + D, X', '0.063']], { lit: true }),
  ] },
  { id: 'nose', from: '#29', items: [
    kick('The nose, with pieces', 'La nariz, con piezas'),
    act('c36-nose', [['#31', 'hide'], ['#32', 'bridge'], ['#33', 'tip'], ['#34', 'wing'], ['#35', 'join'], ['#36', 'sculpt'], ['#36.1', 'smooth'], ['#38', 'look']]),
    table('1.1fr 1.7fr', [['#32', ['bridge', 'puente'], '0.017 × 0.026 × 0.076'], ['#33', ['tip', 'punta'], '0.022'], ['#34', 'Shift + D, X', '0.022'], ['#36', ['voxel', 'vóxel'], '0.0016']], { lit: true }),
  ] },
  { id: 'lids', from: '#40', items: [
    kick('The eyelids', 'Los párpados'),
    act('c36-lids', [['#42', 'copy'], ['#44', 'open'], ['#45', 'thick'], ['#46', 'pair'], ['#47', 'sculpt'], ['#48.1', 'fold']]),
    table('1.3fr 1.4fr', [['#42.1', 'S', '1.2'], ['#43', 'R, Z', '90'], ['#44', 'Alt + clic', ['5 bands', '5 franjas']], ['#45', 'Solidify', '0.003']], { lit: true }),
  ] },
  { id: 'lid', from: '#50', items: [
    kick('Out of the eye', 'Sale del ojo'),
    P('#50', lid, { h: 42, params: { A: [0, ['#50.1', 1, .8]], B: [0, ['#50.2', 1, 1.2]], C: [0, ['#50.2~0.7', 1, 1]] } }),
    lines(['#50.1', 'A bigger copy', 'Una copia más grande'], ['#50.2', 'Open in the middle', 'Abierta por el centro']),
  ] },
  { id: 'mouth', from: '#51', items: [
    kick('The mouth', 'La boca'),
    act('c36-mouth', [['#53', 'mound'], ['#54', 'lips'], ['#55', 'line'], ['#56', 'smooth'], ['#57', 'chin']]),
    table('1.2fr 1.6fr', [['#53', 'V', ['the whole area', 'toda la zona']], ['#54', 'V', ['two lips', 'dos labios']], ['#55', 'Shift + C', ['the line', 'la línea']]], { lit: true }),
  ] },
  { id: 'arc', from: '#59', items: [
    kick('Seen from above', 'Vista desde arriba'),
    P('#59', arc, { h: 42, params: { A: [0, ['#59.2', 1, 1.4]] } }),
    lines(['#59.1', 'Below the center of each eye', 'Debajo del centro de cada ojo'], ['#59.2', 'The corners go backwards', 'Las esquinas van hacia atrás'], ['#59.3', 'Flat, it looks like a sticker', 'Plana, parece una pegatina']),
  ] },
  { id: 'ear', from: '#60', items: [
    kick('The ear', 'La oreja'),
    act('c36-ear', [['#61', 'disc'], ['#63', 'mirror'], ['#64', 'scale'], ['#65', 'sculpt'], ['#66', 'bowl'], ['#66.1', 'ridge'], ['#68', 'look']]),
    table('1.2fr 1.6fr', [['#61', ['disc', 'disco'], '0.012 × 0.034 × 0.058'], ['#64', 'Ctrl + A', 'All Transforms'], ['#65', ['voxel', 'vóxel'], '0.0011']], { lit: true }),
  ] },
  { id: 'ages', from: '#69', items: [
    kick('One face, four ages', 'Una cara, cuatro edades'),
    pic('head-guides', '#69'),
    lines(['#70.1', 'Only the measures change', 'Solo cambian las medidas'], ['#71.1', 'Wrinkles: where the skin folds', 'Arrugas: donde la piel se dobla']),
  ] },
  { id: 'studio', from: '#72', items: [
    kick('A studio for the face', 'Un estudio para la cara'),
    P('#72', planes, { h: 44, params: { A: [0, ['#75', 1, 1.2]], B: [0] } }),
    lines(['#73.1', 'One light hides mistakes', 'Una sola luz esconde errores'], ['#75', 'The planes: round the angles', 'Los planos: redondear los ángulos'], ['#75.4', 'Understood from far away', 'Se entiende desde lejos']),
  ] },
  { id: 'follow', from: '#77', items: [
    kick('The eye follows you', 'El ojo te sigue'),
    P('#77', look, { h: 42, params: { A: [0, ['#77.1', 1, .8]] } }),
    lines(['#77.1', 'The normal looks outwards', 'La normal señala hacia fuera'], ['#77.3', 'The iris, where it faces you', 'El iris, donde te mira'], ['#78.2', 'More blood in the center', 'Más sangre en el centro']),
  ] },
  { id: 'see', from: '#80', items: [
    kick('Look at it', 'Míralo'),
    hub('head', [['#81', 'drop'], ['#82', 'turn'], ['#83', 'low'], ['#84', 'planes'], ['#85', 'guides'], ['#86', 'zones']]),
    lines(['#82.1', 'Bumps you did not expect?', '¿Bultos que no esperabas?'], ['#83.1', 'From below, it is scary', 'Desde abajo, da miedo'], ['#86.1', 'They follow you', 'Te siguen']),
  ] },
  { id: 'try', from: '#89', items: [
    kick('Your turn', 'Te toca a ti'),
    P('#89', planes, { h: 44, params: { A: [0, ['#91', 1, .6], ['#92', 0, .6]], B: [0, ['#90', 1, .8], ['#91', 0, .6]] } }),
    lines(['#90', 'A scared face', 'Una cara asustada'], ['#91', 'How many planes?', '¿Cuántos planos?'], ['#92', 'Eyes that follow the light', 'Ojos que siguen la luz'], ['#93', '20 years older', '20 años más'], ['#100', 'What would you check first?', '¿Qué comprobarías primero?']),
  ] },
];
