// Stage of "A shield with impacts": the two grids of centres, the distance to the border, three views on the sphere, the colours of the film and the hit.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const SH = (x = {}) => ({ fx: 'shield', params: { A: { loop: [0.02, 1, 2.6], at: 0 }, B: 1 }, ...x });
const scene = (x = {}) => model('dragon', { w: 78, h: 54, spin: 0.12, cam: { dist: 5.6 }, layers: [{ fx: 'real' }, SH()], ...x });
const HEX = 'vec2 p=(U-.5)*vec2(6.4,4.),s=vec2(1.,1.7320508),a=p-s*floor(p/s+.5),q=p-s*.5,b=q-s*floor(q/s+.5);float da=dot(a,a),db=dot(b,b);vec2 k=da<db?a:b;';
const ball = (views, x = {}) => ({ k: 'model', geo: 'sphere', w: 30, h: 28, spin: 0.2, use: 'shield', views, ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('A shield with impacts', 'Un escudo con impactos'), scene(),
    slot(say('It protects, and shows where the hit landed', 'Protege y muestra dónde cayó el impacto', '#2', { out: '#3' }), say('Where the attacks come from, and when it is about to fall', 'De dónde vienen los ataques y cuándo va a caer', '#3.1')),
  ] },
  { id: 'split', from: '#4', items: [
    kick('Divide the idea', 'Divide la idea'),
    { k: 'row', items: [ball([{ frag: 'return grey(pow(1.-abs(dot(G,V)),3.));' }], { at: '#4', cap: L('1. outline', '1. contorno'), w: 38 }), ball([{ frag: 'return grey(net(normalize(L),7.));' }], { at: '#4+0.8', cap: L('2. hexagons', '2. hexágonos'), w: 38 })] },
    { k: 'row', items: [ball([{ frag: 'float d=acos(clamp(dot(normalize(L),normalize(vec3(.3,.3,.8))),-1.,1.)),w=fract(T*.5);return grey(exp(-abs(d-w*2.5)*9.)*(1.-w));' }], { at: '#4+1.6', spin: 0, cap: L('3. a ring', '3. un anillo'), w: 38 }), ball([{ frag: 'return film(abs(dot(G,V)),420.+(fb(normalize(L)*2.+T*.1,3)-.5)*300.)*.6;' }], { at: '#4+2.4', cap: L('4. film colors', '4. colores de película'), w: 38 })] },
    say('1 and 3 you already know', 'La 1 y la 3 ya las sabes hacer', '#5'),
  ] },
  { id: 'hex', from: '#6', items: [
    kick('The net of hexagons', 'La malla de hexágonos'),
    { k: 'plane', w: 86, h: 40, aspect: 1.6, params: { A: [1, ['#8', 0, 0.6], ['#14', 1, 1.2]], B: [0, ['#8.2~0.5', 1, 0.8]], C: [0, ['#8.3', 1, 0.8]], D: [0, ['#10.1', 1, 0.7], ['#11.1', 2, 0.7], ['#12', 3, 0.7], ['#14', 4, 0.6]] }, frag: `${HEX}float e=.5-max(dot(abs(k),vec2(.5,.8660254)),abs(k.x));vec3 c=vec3(.03,.028,.045);c+=vec3(1.,.48,.7)*smoothstep(.085,.065,sqrt(da))*B+vec3(.38,.94,.82)*smoothstep(.085,.065,sqrt(db))*C;
vec2 m=vec2(.62,.42),ma=m-s*floor(m/s+.5),mq=m-s*.5,mb=mq-s*floor(mq/s+.5);vec2 r=p-m;c=mix(c,vec3(1.),smoothstep(.07,.05,length(r)));
for(int i=0;i<2;i++){vec2 v=i==0?ma:mb;vec2 o=p-(m-v);float t=clamp(dot(o,v)/dot(v,v),0.,1.),d=length(o-v*t);float on=i==0?step(.5,D)*(D<2.5||dot(ma,ma)<dot(mb,mb)?1.:.15):step(1.5,D)*(D<2.5||dot(mb,mb)<dot(ma,ma)?1.:.15);c=mix(c,i==0?vec3(1.,.48,.7):vec3(.38,.94,.82),smoothstep(.028,.015,d)*on*step(D,3.6));}
c=mix(c,vec3(.95,.93,1.),(1.-smoothstep(.0,.05,e))*A);return raw(c);` },
    { k: 'rows', cols: '2em 1fr', w: 82, rows: [{ at: '#10', c: ['a', L('to the nearest center of the first grid', 'al centro más cercano de la 1.ª cuadrícula')], hl: [['#10', '#11']] }, { at: '#11', c: ['b', L('to the nearest center of the second grid', 'al centro más cercano de la 2.ª cuadrícula')], hl: [['#11', '#12']] }, { at: '#12', c: ['✓', L('keep the shorter one', 'quédate con la más corta')], hl: [['#12', '#13']] }] },
    slot(say('Almost zero: the point is on a line', 'Casi cero: el punto está en una línea', '#7.2', { out: '#8' }), say('Two grids: one normal, one moved half a step', 'Dos cuadrículas: una normal y otra movida medio paso', '#8.3', { out: '#10' }), mono('#13', 'floor(x + 0.5f)', { out: '#14' }), say('Distance to the border, in three directions', 'Distancia al borde, en tres direcciones', '#14')),
  ] },
  { id: 'sphere', from: '#15', items: [
    kick('From flat to a sphere', 'De plano a una esfera'),
    { k: 'row', items: [ball([{ frag: 'vec3 p=normalize(L);vec2 u=vec2(atan(p.x,p.z)/6.2831853*22.,asin(p.y)/3.14159*11.*1.);return grey(1.-smoothstep(0.,.07,hexa(u)));' }], { at: '#16', w: 40, cam: { pitch: 0.9 }, cap: L('with UV: crushed', 'con UV: aplastados') }), ball([{ frag: 'return grey(net(normalize(L),7.));' }], { at: '#17.1', w: 40, cam: { pitch: 0.9 }, cap: L('from three sides', 'desde tres lados') })] },
    ball([{ frag: 'vec3 p=normalize(L),w=pow(abs(p),vec3(A));w/=w.x+w.y+w.z;return raw(w.x*vec3(1.,.48,.7)+w.y*vec3(.38,.94,.82)+w.z*vec3(.77,.64,1.));' }], { at: '#17.2', w: 50, h: 32, params: { A: [1, ['#17.4', 8, 1.8]] } }),
    slot(say('Each color is one view', 'Cada color es una vista', '#17.2', { out: '#17.4' }), say('Raised to 8: one view wins', 'Elevado a 8: gana una sola vista', '#17.4', { out: '#18' }), say('<b>Triplanar projection</b>: rock and soil without UV', '<b>Proyección triplanar</b>: roca y tierra sin UV', '#18')),
  ] },
  { id: 'film', from: '#19', items: [
    kick('The colors of the film', 'Los colores de la película'),
    { k: 'plane', w: 84, h: 30, aspect: 2.2, at: '#20.1', glow: 0, params: { A: [0.32, ['#20.2~0.4', 0.18, 2], ['#21', 0.36, 3]] }, frag: 'vec2 p=(U-.5)*vec2(2.2,1.);float t=.08,b=t-A;vec3 c=vec3(.03,.028,.045);c+=vec3(.1,.13,.22)*step(b,p.y)*step(p.y,t);\n#define SEG(P0,P1,K) {vec2 o=p-(P0),d=(P1)-(P0);float h=clamp(dot(o,d)/dot(d,d),0.,1.);c=mix(c,K,smoothstep(.012,.007,length(o-d*h)));}\nfloat w=A*.55;SEG(vec2(-.75,.5),vec2(-.3,t),vec3(1.,.8,.4))SEG(vec2(-.3,t),vec2(.15,.5),vec3(1.,.48,.7))SEG(vec2(-.3,t),vec2(-.3+w,b),vec3(1.,.8,.4)*.7)SEG(vec2(-.3+w,b),vec2(-.3+2.*w,t),vec3(.38,.94,.82)*.8)SEG(vec2(-.3+2.*w,t),vec2(.15+2.*w,.5),vec3(.38,.94,.82))return raw(c);' },
    { k: 'graph', w: 84, h: 30, aspect: 2.2, at: '#21.1', x: [200, 700], tx: [200, 450, 700], curves: [{ f: 'cos(6.283*2.66*x/650+3.1416)*0.5+0.5', color: 'pink', at: '#21.1' }, { f: 'cos(6.283*2.66*x/532+3.1416)*0.5+0.5', color: 'mint', at: '#21.1~0.4' }, { f: 'cos(6.283*2.66*x/450+3.1416)*0.5+0.5', color: 'violet', at: '#21.1~0.7' }] },
    { k: 'plane', w: 84, h: 8, aspect: 9, at: '#21.3', use: 'shield', frag: 'return film(1.,mix(200.,700.,U.x))*.8;' },
    slot(say('The light bounces outside and inside', 'La luz rebota fuera y dentro', '#20.1', { out: '#21' }), say('Red 650 · green 532 · blue 450', 'Rojo 650 · verde 532 · azul 450', '#21.1', { out: '#22' }), say('⟦cos⟧ with a different number in each channel', '⟦cos⟧ con un número distinto en cada canal', '#22')),
  ] },
  { id: 'hit', from: '#23', items: [
    { k: 'code', type: '#24', cls: 's-small', cps: 80, code: L(cs('Shield.cs', 'vec3 direction = normalize(vertex.Position);\nvec3 p = direction * Settings.Radius;\n…\nfloat d = acos(dot(direction, hitPoint));\nlight += color * net * (zone * 4f + ring * 7f);'), cs('Escudo.cs', 'vec3 direccion = normalize(vertice.Position);\nvec3 p = direccion * Ajustes.Radio;\n…\nfloat d = acos(dot(direccion, punto));\nluz += color * malla * (zona * 4f + anillo * 7f);')), hl: [{ at: '#25', until: '#26', lines: [0, 1] }, { at: '#26', until: '#27', lines: [3] }, { at: '#27', lines: [4] }] },
    slot({ k: 'model', geo: 'jar', w: 60, h: 40, at: '#25', out: '#26', params: { A: [0, ['#25.1', 1, 2.4]] }, layers: [{ vert: 'vec3 d=normalize(p);p=mix(p,d*1.15,A);n=normalize(mix(n,d,A));', frag: 'float d=max(dot(G,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' }] },
      ball([{ frag: 'float d=acos(clamp(dot(normalize(L),normalize(vec3(.3,.3,.8))),-1.,1.));return grey(1.-d/3.1416)+vec3(1.,.2,.5)*exp(-abs(fract(d*3.)-.5)*40.)*.6;' }], { at: '#26', out: '#27', w: 60, h: 40, spin: 0 }),
      ball([{ frag: 'vec3 p=normalize(L);float d=acos(clamp(dot(p,normalize(vec3(.3,.3,.8))),-1.,1.)),w=fract(T*.45),q=(1.-w)*(1.-w),a=exp(-abs(d-w*2.5)*9.)*q,z=exp(-d*3.5)*q,m=net(p,7.);return vec3(.15,.5,1.)*m*(.08+z*4.+a*7.)+vec3(a*m*2.);' }], { at: '#27', w: 60, h: 40, spin: 0 })),
    slot(say('Any model becomes a sphere', 'Cualquier modelo se convierte en una esfera', '#25.2', { out: '#26' }), say('The angle: distance over the surface', 'El ángulo: distancia sobre la superficie', '#26', { out: '#27' }), say('The hit is seen on the net', 'El impacto se ve en la malla', '#27')),
  ] },
  { id: 'see', from: '#29', items: [clip('shield', [['#30', 'Model'], ['#31', 'plus'], ['#31.1', 'Model@1'], ['#31.2', 'Drawing'], ['#32', 'plus@1'], ['#32~0.6', 'slide']])] },
  { id: 'game', from: '#34', items: [
    kick('In a game', 'En un juego'),
    model('dragon', { w: 70, h: 46, spin: 0.12, cam: { dist: 5.6 }, layers: [{ fx: 'real' }, SH({ out: '#38', params: { A: { loop: [0.02, 1, 2], at: 0 }, B: [1, ['#37', 0, 1.6], ['#37~0.6', 1, 1.6]] } }), SH({ at: '#38', defs: { CA: 'vec3(1.,.12,.06)' } })] }),
    { k: 'rows', cols: '1fr 1.5fr', w: 86, rows: [{ at: '#35', c: [L('HitPoint', 'PuntoImpacto'), L('direction from the center', 'dirección desde el centro')] }, { at: '#36', c: [L('Impact', 'Impacto'), L('0 → 1 after each hit', '0 → 1 después de cada golpe')] }, { at: '#37', c: [L('Active', 'Activo'), L('on and off', 'encender y apagar')] }, { at: '#38', c: [L('ShieldColor', 'ColorEscudo'), L('from blue to red', 'de azul a rojo')] }] },
  ] },
  { id: 'try', from: '#39', items: [
    kick('Challenges', 'Retos'),
    slot({ k: 'plane', w: 80, h: 48, aspect: 1.6, at: 0, out: '#41', frag: `${HEX}float e=.5-max(dot(abs(k),vec2(.5,.8660254)),abs(k.x)),z=az(vec3(floor((p-k)*2.+.5),2.)),on=step(.3,z);return vec3(.15,.5,1.)*((1.-smoothstep(0.,.05,e))*1.4*on+.06*on+.5*step(.85,z)*(sin(T*4.+z*40.)*.5+.5));` }, { k: 'plane', w: 80, h: 48, aspect: 1.6, at: '#41', out: '#42', frag: 'vec2 q=abs(fract((U-.5)*vec2(9.6,6.))-.5);return vec3(.15,.5,1.)*(smoothstep(.45,.49,max(q.x,q.y))*1.4+.05);' }, model('dragon', { w: 78, h: 52, at: '#42', spin: 0.1, cam: { dist: 5.6 }, layers: [{ fx: 'real' }, SH(), { fx: 'shield', params: { A: { loop: [0.02, 1, 1.9], at: 0 }, B: 1 }, vert: 'l=normalize(vec3(-p.x,p.y,-p.z));n=normalize(p);p=n*1.25;' }] })),
    slot(say('Broken hexagons: one number per center', 'Hexágonos rotos: un número por centro', '#40', { out: '#41' }), say('Squares: how many grids?', 'Cuadrados: ¿cuántas cuadrículas?', '#41', { out: '#42' }), say('Two hits at the same time', 'Dos impactos a la vez', '#42')),
  ] },
];
