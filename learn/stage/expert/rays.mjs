// Stage of "3D shapes with rays": advancing the free distance, the normal from four points, soft shadows, corners.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// a scene seen from the side: a circle and the floor; the ray comes from the left
const MAP = 'float bl(vec2 p,vec2 c){return length(p-c);}float mp(vec2 p){return min(length(p-vec2(1.05,.1))-.42,p.y+.62);}float dots(vec2 p,vec2 q,float r){return smoothstep(r+.012,r,length(p-q));}float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h);}';
const W = 'vec2 p=(U-.5)*vec2(1.6,1.)*2.2;float m=mp(p);vec3 c=mix(vec3(.07,.075,.11),vec3(.34,.27,.55),step(m,0.));c=mix(c,vec3(.8),smoothstep(.016,.006,abs(m)));';
const S3 = 'float su(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}float sc(vec3 p){float a=length(p-vec3(0.,.1,0.))-.55,b=length(p-vec3(sin(T*.7)*.7,.45,cos(T*.7)*.7))-.24;return min(su(a,b,.35),p.y+.5);}vec3 no(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*sc(p+e.xyy)+e.yyx*sc(p+e.yyx)+e.yxy*sc(p+e.yxy)+e.xxx*sc(p+e.xxx));}';
const R3 = 'vec3 ro=vec3(0.,.7,3.1),rd=normalize(vec3((U-.5)*vec2(1.6,1.)*1.25,-1.6)+vec3(0.,-.28,0.));float t=0.;float hit=0.;for(int i=0;i<70;i++){float d=sc(ro+rd*t);if(d<.002){hit=1.;break;}t+=d;if(t>9.)break;}vec3 p=ro+rd*t,n=no(p),l=normalize(vec3(.6,.8,.4));float sh=1.,s=.03;for(int i=0;i<30;i++){float d=sc(p+n*.01+l*s);sh=min(sh,10.*d/s);s+=clamp(d,.02,.3);if(sh<.01||s>4.)break;}sh=clamp(sh,0.,1.);float ao=clamp(sc(p+n*.3)/.3,0.,1.);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('3D shapes<br>with rays', 'Formas en 3D<br>con rayos') },
    plane('#1', R3 + 'vec3 a=mix(vec3(.5,.45,.6),vec3(1.,.42,.2),step(-.49,p.y));vec3 c=a*(max(dot(n,l),0.)*sh+.22*ao);c=mix(vec3(.05,.05,.09),c,hit*exp(-t*.08));return raw(pow(c,vec3(.45)));', { lib: S3, h: 46, res: 0.7 }),
    say('No model. Only a function', 'Sin modelo. Solo una función', '#1.1'),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The idea', 'La idea'),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['the point seen in this pixel', 'el punto que se ve en este pixel']], ['#5', ['And for that?', '¿Y para eso?'], ['go out from the camera and stop on touching', 'salir de la cámara y parar al tocar']]),
    plane('#6', W + 'vec2 o=vec2(-1.55,.02);c=mix(c,vec3(1.,.48,.7),smoothstep(.014,.006,seg(p,o,o+vec2(A,0.))));c=mix(c,vec3(1.),dots(p,o,.035));c=mix(c,vec3(1.,.4,.4),dots(p,o+vec2(A,0.),.03));return raw(c);', { lib: MAP, h: 36, params: { A: [0.05, ['#6.1', 0.7, 2.6, 'lin'], ['#6.2', 2.6, 0.7], ['#6.3', 0.05, 0.6]] } }),
    lines(['#6.1', 'Small steps: slow', 'Pasos pequeños: lento'], ['#6.2', 'Big steps: it goes through', 'Pasos grandes: lo atraviesa'], ['#6.3', 'The nearest thing is at 2? You can advance <b>2</b>', '¿Lo más cercano está a 2? Puedes avanzar <b>2</b>']),
  ] },
  { id: 'march', from: '#7', items: [
    kick('Measure, advance, repeat', 'Medir, avanzar, repetir'),
    plane('#7', W + 'vec2 o=vec2(-1.55,mix(.02,.56,B)),d=vec2(1.,0.);float t=0.;for(int i=0;i<18;i++){if(float(i)>A)break;vec2 q=o+d*t;float r=mp(q),k=clamp(A-float(i),0.,1.);c=mix(c,vec3(.38,.94,.82),smoothstep(.014,.006,abs(length(p-q)-r*k))*.8);c=mix(c,vec3(1.,.48,.7),smoothstep(.014,.006,seg(p,q,q+d*r*k)));c=mix(c,vec3(1.),dots(p,q,.03));t+=r;if(r<.004||t>3.4)break;}return raw(c);', { lib: MAP, h: 42, params: { A: [0, ['#8', 1, 1], ['#9', 2, 1], ['#10', 5, 2.4, 'lin'], ['#12.1', 0, 0.1], ['#12.1+0.2', 16, 6, 'lin']], B: [0, ['#12.1', 1, 0.1]] } }),
    slot(table('1fr 1fr 1fr', [['#11.1', '0', '4', '4'], ['#11.1~0.5', '4', '0', ['touched', 'tocado']]], { cls: 'mono', w: 74, out: '#12', at: '#11.1', head: [['advanced', 'recorrido'], ['free distance', 'distancia libre'], ['new total', 'nuevo total']] }),
      say('Straight ahead: two steps', 'De frente: dos pasos', '#12', { out: '#12.1' }), say('Brushing past it: many more', 'Rozándola: muchos más', '#12.1')),
  ] },
  { id: 'normal', from: '#13', items: [
    kick('The normal', 'La normal'),
    { k: 'row', items: [
      plane('#14', W + 'float a=1.9;vec2 q=vec2(1.05,.1)+vec2(cos(a),sin(a))*.42,n=vec2(cos(a),sin(a));c+=vec3(.38,.94,.82)*.25*step(.6,fract(m*7.-T*.3))*step(0.,m)*A;for(int i=0;i<4;i++){float b=a+.785+1.5708*float(i);c=mix(c,vec3(1.,.8,.4),dots(p,q+vec2(cos(b),sin(b))*.1,.022)*B);}c=mix(c,vec3(1.,.48,.7),smoothstep(.02,.008,seg(p,q,q+n*.5*A)));c=mix(c,vec3(1.),dots(p,q,.03));return raw(c);', { lib: MAP, w: 42, aspect: 1.1, params: { A: [0, ['#14.1', 1, 0.8]], B: [0, ['#15', 1, 0.8]] } }),
      plane('#15.1', R3 + 'return raw(mix(vec3(.05),n*.5+.5,hit));', { lib: S3, w: 42, aspect: 1.1, res: 0.7 }) ] },
    lines(['#14', 'The distance grows as you go away', 'La distancia crece al alejarte'], ['#15', 'Four close points, compared', 'Cuatro puntos cercanos, comparados']),
  ] },
  { id: 'shadow', from: '#16', items: [
    kick('The shadow, and its soft edge', 'La sombra y su borde suave'),
    { k: 'row', items: [
      plane('#17', W + 'vec2 q=vec2(mix(.95,-.12,A),-.62),l=normalize(vec2(.62,1.));float r=9.,tt=0.;vec2 cl=q;for(int i=0;i<24;i++){vec2 s=q+l*(.06+float(i)*.07);float d=length(s-vec2(1.05,.1))-.42;if(d<r){r=d;cl=s;}}c=mix(c,vec3(1.,.83,.47),smoothstep(.014,.006,seg(p,q,q+l*mix(.33,2.4,A))));c=mix(c,vec3(.38,.94,.82),smoothstep(.014,.006,seg(p,cl,cl+normalize(vec2(1.05,.1)-cl)*max(r,0.)))*B);c=mix(c,vec3(1.),dots(p,q,.03));return raw(c);', { lib: MAP, w: 42, aspect: 1.1, params: { A: [0, ['#18', 1, 1]], B: [0, ['#18.1', 1, 0.6]] } }),
      plane('#18.3', R3 + 'return raw(vec3(sh)*hit);', { lib: S3, w: 42, aspect: 1.1, res: 0.7 }) ] },
    slot(say('It touches something: shadow', 'Toca algo: hay sombra', '#17.1', { out: '#18' }), say('It passes near: how much was missing?', 'Pasa cerca: ¿cuánto faltó?', '#18.1', { out: '#18.2' }), mono('#18.2', 'd / t'), ),
  ] },
  { id: 'corner', from: '#19', items: [
    kick('The corners', 'Los rincones'),
    plane('#20', R3 + 'return raw(vec3(ao)*hit);', { lib: S3, h: 38, res: 0.7 }),
    table('1.3fr 1fr 1fr', [['#20.1', ['open floor', 'suelo abierto'], '0.3 / 0.3', ['1, light', '1, claro']], ['#20.1~0.5', ['next to a wall', 'junto a una pared'], '0.1 / 0.3', ['0.33, dark', '0.33, oscuro']]], { at: '#20.1', w: 78 }),
  ] },
  { id: 'world', from: '#21', items: [
    kick('Everything asks the same function', 'Todo pregunta a la misma función'),
    flow([['w', 50, 84, '#23', ['World', 'Mundo'], { cls: 'accent' }], ['a', 13, 20, '#23', ['March', 'Marchar']], ['b', 38, 20, '#23~0.15', 'Normal'], ['c', 63, 20, '#23~0.3', ['SoftShadow', 'SombraSuave']], ['d', 88, 20, '#23~0.45', ['Hollow', 'Hueco']]], [['a', 'w', '#23~0.6'], ['b', 'w', '#23~0.6'], ['c', 'w', '#23~0.6'], ['d', 'w', '#23~0.6']], { aspect: 2, h: 38 }),
    lines(['#23.1', 'Another World is another scene, with its light', 'Otro Mundo es otra escena, con su luz'], ['#24', 'Why not in a base class?', '¿Por qué no en una clase base?'], ['#24.2', 'A GPU must know what to call when it is compiled', 'Una GPU necesita saber a qué llamar al compilar'], ['#24.3', 'Error <b>YS0405</b>: each shader has its own copy', 'Error <b>YS0405</b>: cada shader lleva su copia']),
  ] },
  { id: 'see', from: '#26', items: [
    kick('See it', 'Míralo'),
    see('rays', [['#27', 'choose'], ['#28', 'slide'], ['#29', 'slide@1'], ['#29~0.45', 'slide@2'], ['#29~0.7', 'slide@3']]),
    lines(['#28', 'The shadow changes with the shape', 'La sombra cambia con la forma'], ['#29', 'Distance, normals, shadow and corners', 'Distancia, normales, sombra y rincones']),
  ] },
  { id: 'try', from: '#33', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#34', '1', ['Add a cube: the box with three numbers', 'Un cubo: la caja con tres números']], ['#35', '2', ['Take a sphere away from the body', 'Quítale una esfera al cuerpo']], ['#36', '3', ['A floor that reflects: another ray', 'Un suelo que refleja: otro rayo']]], { lit: true }),
    plane('#38', W + 'vec2 o=vec2(-1.55,.3);float r=mp(o),a=T*.8;c=mix(c,vec3(.38,.94,.82),smoothstep(.014,.006,abs(length(p-o)-r)));vec2 o2=vec2(-.1,.3);float r2=mp(o2);c=mix(c,vec3(1.,.48,.7),smoothstep(.014,.006,abs(length(p-o2)-r2)));c=mix(c,vec3(1.),max(dots(p,o,.03),dots(p,o2,.03)));return raw(c);', { lib: MAP, h: 32, cap: L('Explain it: nothing is inside the circle', 'Explícalo: dentro del círculo no hay nada') }),
  ] },
];
