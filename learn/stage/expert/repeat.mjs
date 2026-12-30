// Stage of "Repeating space": the coordinates are repeated, not the columns; the mistake of the neighbor; a number for each copy.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const P = 'vec2 p=(U-.5)*vec2(1.6,1.)*10.;';
const GRID = 'vec2 k=floor(p/4.+.5),q=p-4.*k;float ed=min(abs(abs(q.x)-2.),abs(abs(q.y)-2.));vec3 c=vec3(.06)+vec3(.25)*smoothstep(.07,.02,ed)*A;';
const TEMPLE = 'vec3 ro=vec3(0.,1.1,-T*1.2),rd=normalize(vec3((U-.5)*vec2(1.6,1.)*1.3,-1.));float t=.05,n=0.;for(int i=0;i<90;i++){vec3 q=ro+rd*t;vec2 z=q.xz-vec2(2.,0.);z-=4.*floor(z/4.+.5);float d=min(length(z)-.42-.12*smoothstep(1.9,2.6,q.y),min(q.y,2.8-q.y));if(d<.004||t>40.)break;t+=d*.9;n+=1.;}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Repeating space', 'Repetir el espacio') },
    plane('#1', TEMPLE + 'return raw(mix(vec3(1.,.72,.45),vec3(.12,.08,.16),clamp(1.-exp(-t*.09)+.0,0.,1.))*(1.-n/140.));', { h: 44, res: 0.75 }),
    lines(['#2', 'A thousand columns', 'Mil columnas'], ['#2.1', 'A thousand sums in each step of each ray', 'Mil cuentas en cada paso de cada rayo'], ['#2.2', 'It does not work', 'No funciona']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('Only the nearest one matters', 'Solo importa la más cercana'),
    plane('#4', P + GRID + 'vec2 m=vec2(1.7+sin(T*.6)*4.,cos(T*.5)*2.);vec2 mk=floor(m/4.+.5);float near=step(length(k-mk),.1);c+=vec3(.12,.1,.2)*near*A;c=mix(c,mix(vec3(.35),vec3(.38,.94,.82),near),step(length(q),.6));vec2 e=mk*4.-m;float h=clamp(dot(p-m,e)/dot(e,e),0.,1.);c=mix(c,vec3(1.,.48,.7),smoothstep(.09,.05,length(p-m-e*h)));c=mix(c,vec3(1.),smoothstep(.24,.18,length(p-m)));return raw(c);', { h: 42, params: { A: [0, ['#5.1', 1, 0.8]] } }),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['the distance to the nearest', 'la distancia a la más cercana']], ['#5', ['And for that?', '¿Y para eso?'], ['know which cell I am in', 'saber en qué casilla estoy']]),
  ] },
  { id: 'coords', from: '#6', items: [
    kick('The coordinates are repeated', 'Se repiten las coordenadas'),
    plane('#6.1', P + GRID + 'vec3 u=vec3(q/4.+.5,.25);c=mix(raw(u)*0.+u*.8,c,.15);c=mix(c,vec3(1.),step(length(q),.6)*B);return raw(c);', { h: 36, params: { A: 1, B: [0, ['#6.2~0.6', 1, 0.8]] } }),
    mono('#7', ['x - spacing * round(x / spacing)', 'x - separacion * round(x / separacion)']),
    table('1fr 1.4fr 1fr', [['#7.1', '1', '1 - 4 × 0', '1'], ['#7.1~0.4', '5', '5 - 4 × 1', '1'], ['#8', '9', '9 - 4 × 2', '1']], { cls: 'mono', w: 72, at: '#7.1', head: ['x', '', ['inside the cell', 'en la casilla']] }),
  ] },
  { id: 'angle', from: '#9', items: [
    kick('With an angle too', 'Con un ángulo también'),
    plane('#10', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.2;float a=atan(p.y,p.x)+T*.15,s=.62831853,k=floor(a/s+.5),b=a-k*s,r=length(p);vec2 q=vec2(cos(b),sin(b))*r;vec3 c=vec3(.06)+vec3(.2)*smoothstep(.02,.008,abs(q.y-sin(s*.5)*r))*0.;c+=vec3(.12,.1,.2)*step(abs(k-0.),.1);c=mix(c,mix(vec3(.77,.64,1.),vec3(1.,.48,.7),step(abs(k),.1)),smoothstep(.1,.09,length(q-vec2(.78,0.))));return raw(c);', { h: 44, cap: L('one column written, ten drawn', 'una columna escrita, diez dibujadas') }),
  ] },
  { id: 'shader', from: '#11', items: [
    kick('The temple', 'El templo'),
    plane('#12', TEMPLE + 'vec3 c=mix(vec3(1.,.72,.45),vec3(.12,.08,.16),1.-exp(-t*.09))*(1.-n/140.);return raw(c);', { h: 40, res: 0.75 }),
    table('1fr 1.5fr', [['#13', 'X, Z', ['repeated', 'repetidas']], ['#13.1', 'Y', ['not repeated: one ceiling', 'sin repetir: un solo techo']], ['#14', '× 0.85', ['advance a little less, do not go through', 'avanzar un poco menos, no atravesar']]], { lit: true }),
  ] },
  { id: 'see', from: '#16', items: [
    kick('See it', 'Míralo'),
    see('repeat', [['#17', 'choose'], ['#18', 'slide'], ['#19', 'slide@1'], ['#20', 'slide@3']]),
    lines(['#17.1', 'It never reaches the end', 'Nunca llega al final'], ['#19', 'Color: the steps of each ray', 'Color: los pasos de cada rayo'], ['#20', 'With few steps, the far part disappears', 'Con pocos pasos, lo lejano desaparece']),
  ] },
  { id: 'mistake', from: '#22', items: [
    kick('The usual mistake', 'El error de siempre'),
    plane('#23', P + GRID + 'float off=1.25*B;float d=length(q-vec2(off,0.))-(.7+.5*B);float all=9.;for(int i=-1;i<=1;i++)all=min(all,length(q-vec2(off+4.*float(i),0.))-(.7+.5*B));float s=mix(d,all,D);c=mix(c,vec3(.77,.64,1.),step(s,0.));c=mix(c,vec3(1.,.35,.35),step(d,0.)*0.+step(all,0.)*step(0.,d)*(1.-D)*B*.9);return raw(c);', { h: 40, params: { A: 1, B: [0, ['#23.1', 1, 1]], D: 0 } }),
    lines(['#23', 'Centered and small: correct', 'Centrada y pequeña: correcto'], ['#23.1', 'Big or moved: the neighbor is nearer', 'Grande o movida: la del vecino está más cerca'], ['#23.2', 'In red, the part that is cut', 'En rojo, la parte que se corta']),
  ] },
  { id: 'different', from: '#24', items: [
    kick('Each copy, different', 'Cada copia, diferente'),
    plane('#25', P + GRID + 'float z=az(vec3(k,3.)),z2=az(vec3(k,8.));float r=mix(.8,.45+z*.9,B);vec3 cc=mix(vec3(.6),.55+.45*cos(vec3(0.,2.1,4.2)+z2*6.28),B);vec2 w=rot(q,z*6.*B);float d=mix(length(q)-r,max(abs(w.x),abs(w.y))-r*.8,step(.5,z2)*B);c=mix(c,cc,step(d,0.));return raw(c);', { h: 42, params: { A: 1, B: [0, ['#25.1', 1, 1.2]] } }),
    lines(['#25', 'The number of the cell is different in each one', 'El número de la casilla es distinto en cada una'], ['#25.1', 'Height, color, turn', 'Altura, color, giro'], ['#25.2', 'Infinite objects, all different', 'Infinitos objetos, todos diferentes']),
  ] },
  { id: 'try', from: '#27', items: [
    kick('Challenges', 'Retos'),
    plane('#28', P + 'vec2 k=floor(p/2.+.5),kk=clamp(k,vec2(-2.,-9.),vec2(2.,9.));vec2 q=p-2.*k;float z=az(vec3(k,1.));float bars=step(abs(q.x),.4)*step(p.y,-3.+z*0.+az(vec3(k.x,1.,1.))*6.);float five=step(length(p-2.*vec2(clamp(k.x,-2.,2.),0.)),.7);float beat=step(length(q),.35+.35*sin(T*(1.+z*3.)+z*6.));float v=mix(mix(bars,five,A),beat,B);return raw(vec3(.06)+vec3(.77,.64,1.)*v*.85);', { h: 42, params: { A: [0, ['#29', 1, 0.6]], B: [0, ['#30', 1, 0.6]] }, cap: [{ at: 0, text: L('A height for each column', 'Una altura para cada columna') }, { at: '#29', text: L('Only five', 'Solo cinco') }, { at: '#30', text: L('Each one at its own pace', 'Cada uno a su ritmo') }] }),
    say('<b>Explain it:</b> why do a thousand cost almost the same as one?', '<b>Explícalo:</b> ¿por qué mil cuestan casi lo mismo que una?', '#32'),
  ] },
];
