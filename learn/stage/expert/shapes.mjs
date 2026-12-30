// Stage of "Shapes with distances": one number per point, the circle, the box folded on its corner, joining shapes, the layers of the emblem.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const P = 'vec2 p=(U-.5)*vec2(1.6,1.)*1.2;';
const FIELD = 'vec3 fd(float d){vec3 c=mix(vec3(.24,.62,.58),vec3(.36,.22,.5),step(0.,d));c*=.55+.45*exp(-abs(d)*3.);c*=.82+.18*smoothstep(-.3,.3,cos(d*110.));return mix(c,vec3(1.),smoothstep(.012,.005,abs(d)));}float bx(vec2 p,vec2 s){vec2 q=abs(p)-s;return length(max(q,0.))+min(max(q.x,q.y),0.);}float su(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}';
const EMB = 'float em(vec2 p){float d=length(p)-.17;for(int i=0;i<3;i++){float a=T*.7+float(i)*2.0944;d=su(d,length(p-vec2(cos(a),sin(a))*.24)-.06,E);}vec2 q=rot(p,.7854);return min(d,abs(bx(q,vec2(.36))-.04)-.022);}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Shapes with<br>distances', 'Formas con<br>distancias') },
    { k: 'row', items: [
      plane('#2.1', P + 'vec2 q=floor(p*14.+.5)/14.;return grey(step(length(q),.32));', { w: 38, aspect: 1.2, cap: L('an image, up close', 'una imagen, de cerca') }),
      plane('#2.1~0.6', P + 'float d=length(p)-.32;return grey(smoothstep(.004,-.004,d));', { w: 38, aspect: 1.2, cap: L('a distance', 'una distancia') }) ] },
  ] },
  { id: 'idea', from: '#3', items: [
    kick('How far is the edge?', '¿A qué distancia está el borde?'),
    plane('#4', P + 'float d=length(p)-.3;vec2 q=mix(mix(vec2(.1,.02),vec2(.3,0.),B),vec2(.62,.12),C);vec3 c=fd(d)*A;float r=abs(length(q)-.3);c=mix(c,vec3(1.,.48,.7),smoothstep(.01,.004,abs(length(p-q)-r))*step(.02,r));c=mix(c,vec3(1.),smoothstep(.026,.018,length(p-q)));return raw(c);', { lib: FIELD, h: 44, params: { A: [0.25, ['#4.0~0.5', 1, 1]], B: [0, ['#6', 1, 0.8]], C: [0, ['#7', 1, 0.8]] } }),
    table('1fr 1fr', [['#5', ['negative', 'negativo'], ['inside', 'dentro']], ['#6', ['zero', 'cero'], ['on the edge', 'en el borde']], ['#7', ['positive', 'positivo'], ['outside', 'fuera']]], { lit: true, w: 60 }),
    say('Signed distance: <b>SDF</b>', 'Distancia con signo: <b>SDF</b>', '#8'),
  ] },
  { id: 'circle', from: '#10', items: [
    mono('#11', 'length(p) - 0.3'),
    plane('#11', P + 'float d=length(p)-.3*A;return raw(fd(d));', { lib: FIELD, h: 40, params: { A: [0.02, ['#11.1', 1, 1.2]] } }),
    table('1fr 1fr 1fr', [['#11.2', '0.1', '0.1 - 0.3', '-0.2'], ['#11.2~0.4', '0.3', '0.3 - 0.3', '0'], ['#11.2~0.8', '0.8', '0.8 - 0.3', '0.5']], { cls: 'mono', w: 72, head: [['to the center', 'al centro'], '', ['to the edge', 'al borde']], at: '#11.2' }),
  ] },
  { id: 'box', from: '#12', items: [
    kick('A box', 'Una caja'),
    plane('#13', P + 'vec2 s=vec2(.42,.24);vec2 z=mix(p,abs(p),A);float d=bx(p,s-.09*D)-.09*D;vec3 c=mix(vec3(.06)+.1*step(bx(p,s),0.),fd(d),max(B,D));c+=vec3(.38,.94,.82)*.25*step(0.,p.x)*step(0.,p.y)*A*(1.-B);c=mix(c,vec3(1.),smoothstep(.009,.004,abs(bx(p,s-.09*D)-.09*D)));vec2 m=vec2(-.62,.4)*vec2(1.);vec2 w=mix(m,abs(m),A);c=mix(c,vec3(1.,.48,.7),smoothstep(.03,.022,length(p-w)));return raw(c);', { lib: FIELD, h: 42, params: { A: [0, ['#14.1', 1, 1.2]], B: [0, ['#16', 1, 0.8]], D: [0, ['#18', 1, 1.2]] } }),
    slot(say('<b>⟦abs(p)⟧</b>: one corner is enough', '<b>⟦abs(p)⟧</b>: basta con una esquina', '#14.1', { out: '#15' }), mono('#15', ['q = abs(p) - size', 'q = abs(p) - tamano'], { out: '#16' }), say('Outside: ⟦length(max(q, 0))⟧', 'Fuera: ⟦length(max(q, 0))⟧', '#16', { out: '#17' }), say('Inside: ⟦max(q.X, q.Y)⟧', 'Dentro: ⟦max(q.X, q.Y)⟧', '#17', { out: '#18' }), say('A smaller box, minus the same amount: <b>round corners</b>', 'Una caja más pequeña, menos esa cantidad: <b>esquinas redondas</b>', '#18')),
  ] },
  { id: 'join', from: '#19', items: [
    kick('Joining shapes', 'Unir formas'),
    plane('#20', P + 'float a=length(p+vec2(.17,0.))-.26,b=length(p-vec2(.2,0.))-.2;float d=min(a,b);d=mix(d,max(a,b),A);d=mix(d,max(a,-b),B);d=mix(d,su(a,b,.02+.4*D),C);return raw(fd(d));', { lib: FIELD, h: 42, params: { A: [0, ['#20.1', 1, 0.6], ['#20.1~0.55', 0, 0.6]], B: [0, ['#20.1~0.55', 1, 0.6], ['#21', 0, 0.6]], C: [0, ['#21', 1, 0.6]], D: [0, ['#21.1', 1, 2.2]] }, cap: [{ at: 0, text: '⟦min(a, b)⟧' }, { at: '#20.1', text: '⟦max(a, b)⟧' }, { at: '#20.1~0.55', text: '⟦max(a, -b)⟧' }, { at: '#21', text: L('SmoothUnion(a, b, k)', 'UnirSuave(a, b, k)') }] }),
    lines(['#20', 'The shortest distance joins them', 'La distancia más corta las une'], ['#21.1', 'It grows where they touch', 'Crece donde se tocan'], ['#21.2', 'k: how similar they must be', 'k: cuánto se tienen que parecer']),
  ] },
  { id: 'emblem', from: '#24', items: [
    kick('An emblem, layer by layer', 'Un emblema, capa por capa'),
    plane('#25', P + 'float d=em(p),s=em(p+vec2(-.03,.04));vec3 c=vec3(.13,.14,.2)*(1.-dot(p,p)*.8);c*=1.-A*.8*smoothstep(.05,-.03,s);c+=vec3(1.,.35,.12)*exp(-max(d,0.)*14.)*B*.8*step(0.,d);c=mix(c,vec3(.75,.2,.1),C*step(d,0.));c=mix(c,vec3(1.,.9,.7),D*smoothstep(.012,.006,abs(d)));return raw(c);', { lib: FIELD + EMB, h: 46, params: { E: 0.15, A: [0, ['#26~0.35', 1, 0.6]], B: [0, ['#26~0.55', 1, 0.6]], C: [0, ['#26~0.75', 1, 0.6]], D: [0, ['#26~0.9', 1, 0.6]] } }),
    lines(['#25', 'Everything comes from one function', 'Todo sale de una función'], ['#26', 'Background, shadow, glow, fill and edge', 'Fondo, sombra, brillo, relleno y borde'], ['#26.2', 'Fill, edge and glow use the same number <b>d</b>', 'Relleno, borde y brillo usan el mismo número <b>d</b>']),
  ] },
  { id: 'see', from: '#28', items: [
    kick('See it', 'Míralo'),
    see('shapes', [['#29', 'choose'], ['#30', 'slide'], ['#31', 'slide@1']]),
    lines(['#30', 'A low value: the gems separate', 'Un valor bajo: las gemas se separan'], ['#30.1', 'A high value: they melt', 'Un valor alto: se funden'], ['#31', 'Edge, glow and shadow', 'Borde, brillo y sombra']),
  ] },
  { id: 'game', from: '#33', items: [
    kick('In a game', 'En un juego'),
    slot(
      plane('#34', P + 'float b=bx(p-vec2(0.,.2),vec2(.5,.05))-.03;vec3 c=vec3(.06);float v=.35+.3*sin(T);c=mix(c,vec3(.2),step(b,0.));c=mix(c,vec3(.35,.9,.5),step(b+.012,0.)*step(p.x,v));float r=length(p+vec2(0.,.15)),a=fract(atan(p.x,p.y+.15)/6.2831853);float ring=abs(r-.17)-.025;c=mix(c,mix(vec3(.2),vec3(1.,.48,.7),step(a,fract(T*.25))),smoothstep(.004,-.004,ring));return raw(c);', { out: '#35', lib: FIELD, h: 44, cap: L('interface', 'interfaz') }),
      plane('#35', P + 'float z=mix(1.,.28,A);p*=z;float a=bx(p-vec2(-.0,.0),vec2(.05,.34)),b=bx(p-vec2(0.,.3),vec2(.24,.05));float d=min(a,b);return grey(smoothstep(.004*z,-.004*z,d));', { out: '#36', lib: FIELD, h: 44, params: { A: { wave: [0, 1, 5] } }, cap: L('sharp letters at any size', 'letras nítidas a cualquier tamaño') }),
      plane('#36', P + 'p.y*=1.9;float r=length(p),R=.3+.3*fract(T*.4);vec3 c=vec3(.09,.1,.1)+.03*sn(vec3(p*20.,1.));c+=vec3(1.,.15,.1)*(.35*step(r,.62)+exp(-abs(r-.62)*40.)+exp(-abs(r-R)*50.)*.6);return raw(c);', { h: 44, cap: L('danger areas', 'zonas de peligro') })),
  ] },
  { id: 'try', from: '#38', items: [
    kick('Challenges', 'Retos'),
    plane('#39', P + 'float mo=max(length(p)-.36,-(length(p-vec2(.16,.08))-.3));float r=length(p),a=fract(atan(p.x,p.y)/6.2831853);float ri=max(abs(r-.33)-.05,(a-fract(T*.25))*2.);float dt=abs(r-.33)-.012+step(.5,fract(a*24.));float d=mix(mix(mo,ri,A),dt,B);return raw(vec3(.05)+vec3(.95,.85,.7)*smoothstep(.004,-.004,d));', { h: 42, params: { A: [0, ['#40', 1, 0.6]], B: [0, ['#41', 1, 0.6]] }, cap: [{ at: 0, text: L('A moon', 'Una luna') }, { at: '#40', text: L('A recharge ring', 'Un anillo de recarga') }, { at: '#41', text: L('A dotted edge', 'Un borde de puntos') }] }),
    say('<b>Explain it:</b> why does “inside or outside” not give a glow?', '<b>Explícalo:</b> ¿por qué con «dentro o fuera» no hay brillo?', '#43'),
  ] },
];
