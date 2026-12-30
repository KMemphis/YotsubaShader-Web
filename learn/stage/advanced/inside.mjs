// Stage of "Look inside an object": a straight line behind each pixel, the steps, the fog that covers what is behind, and the galaxy.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const gal = (x = {}) => model('jar', { w: 74, h: 54, spin: 0.2, views: [{ fx: 'galaxy' }], params: { A: 1 }, ...x });
const SEG = '#define SEG(P0,P1,K,W) {vec2 o=p-(P0),d=(P1)-(P0);float h=clamp(dot(o,d)/dot(d,d),0.,1.);c=mix(c,K,smoothstep(W,W*.5,length(o-d*h)));}\n';
// the model cut in half: the camera on the left, the line and the points inside. A: how many points; B: fog; C: light that is left
const CUT = `vec2 p=(U-.5)*vec2(2.2,1.);vec3 c=vec3(.02,.018,.03);float e=length(p-vec2(.35,0.))-.42;float f=max(fb(vec3(p*5.,T*.15),4)-.38,0.)*3.*step(e,0.)*B;c+=mix(vec3(.16,.12,.9),vec3(1.,.4,.15),smoothstep(.3,0.,length(p-vec2(.35,0.))))*f;c=mix(c,vec3(.85,.45,.25),smoothstep(.012,.006,abs(e)));\n${SEG}vec2 a=vec2(-.95,.12),s=vec2(-.05,.06),d=normalize(s-a);SEG(a,s,vec3(.6),.007)SEG(s,s+d*.8*sat(A/8.),vec3(.35),.005)float g=1.;for(int i=0;i<8;i++){if(float(i)>=A)break;vec2 q=s+d*(.05+float(i)*.1);float r=max(fb(vec3(q*5.,T*.15),4)-.38,0.)*3.;c=mix(c,mix(vec3(.38,.94,.82),vec3(.38,.94,.82)*g,C),smoothstep(.024,.018,length(p-q)));g*=exp(-r*1.3);}c=mix(c,vec3(1.),smoothstep(.035,.028,length(p-a)));return raw(c);`;
export default [
  { id: 'goal', from: '#0', items: [
    kick('Look inside an object', 'Mirar dentro de un objeto'),
    gal({ params: { A: [0, ['#2', 1, 5]] } }),
    slot(say('A clay jar with a galaxy inside', 'Una vasija de barro con una galaxia dentro', '#2~0.4', { out: '#3' }), say('Chests, magic crystals, portals', 'Cofres, cristales mágicos, portales', '#3')),
  ] },
  { id: 'empty', from: '#4', items: [
    kick('An inside that does not exist', 'Un interior que no existe'),
    { k: 'model', geo: 'jar', w: 60, h: 38, spin: 0.2, layers: [{ add: 1, depth: false, frag: 'return vec3(.5,.35,.8)*pow(1.-abs(dot(G,V)),2.2)*.8;', out: '#5.4' }, { at: '#5.4', views: [{ fx: 'galaxy' }], params: { A: 1 } }] },
    { k: 'flow', aspect: 3.4, h: 18, nodes: [{ id: 'p', x: 14, y: 50, at: '#5.5', t: L('a point', 'un punto') }, { id: 'f', x: 50, y: 50, at: '#5.4', cls: 'accent', t: L('function (noise)', 'función (ruido)') }, { id: 'r', x: 87, y: 50, at: '#5.5~0.5', t: L('fog', 'niebla') }], edges: [{ a: 'p', b: 'f', at: '#5.5' }, { a: 'f', b: 'r', at: '#5.5~0.5', dot: 'pink' }] },
    slot(say('Inside there is nothing: no triangles, no textures', 'Dentro no hay nada: ni triángulos ni texturas', '#5.1', { out: '#7' }), say('Which points are behind each pixel?', '¿Qué puntos hay detrás de cada pixel?', '#7')),
  ] },
  { id: 'march', from: '#8', items: [
    kick('Advance along the line', 'Avanzar por la línea'),
    { k: 'plane', w: 86, h: 34, aspect: 2.2, glow: 0, params: { A: [0, ['#10', 1, 0.4], ['#11', 2, 0.6], ['#14', 8, 3, 'lin']], B: 1, C: 0 }, frag: CUT },
    { k: 'rows', cols: '2em 1fr', w: 74, rows: [{ at: '#10', c: ['1', L('Start at the surface', 'Empieza en la superficie')], hl: [['#10', '#11']] }, { at: '#11', c: ['2', L('Advance one step', 'Avanza un paso')], hl: [['#11', '#12']] }, { at: '#12', c: ['3', L('How much fog is there?', '¿Cuánta niebla hay ahí?')], hl: [['#12', '#13']] }, { at: '#13', c: ['4', L('Add its light', 'Suma su luz')], hl: [['#13', '#14']] }, { at: '#14', c: ['5', L('Repeat', 'Repite')], hl: [['#14', '#15']] }] },
    slot({ k: 'row', at: '#15', out: '#15.1', items: [{ k: 'word', cls: 's-accent', text: 'raymarching' }] }, mono('#15.1', L('start + direction * distance', 'inicio + direccion * distancia'), { out: '#15.2' }), mono('#15.2', '40 × 0.045 = 1.8')),
  ] },
  { id: 'cover', from: '#16', items: [
    kick('The fog covers what is behind', 'La niebla tapa lo que hay detrás'),
    { k: 'plane', w: 86, h: 34, aspect: 2.2, glow: 0, params: { A: 8, B: 1, C: [0, ['#17.1', 1, 1.6]] }, frag: CUT },
    { k: 'graph', w: 84, h: 32, aspect: 2.1, at: '#18', x: [0, 1.8], tx: [0, 0.9, 1.8], curves: [{ f: 'exp(-x*1.6-0.15*sin(x*7))', at: '#18' }], probe: { at: '#18.1', x: [0, ['#18.2', 1.5, 5, 'lin']] } },
    slot(say('Near fog covers far fog', 'La niebla cercana tapa a la lejana', '#17.1', { out: '#18' }), say('How much light can still arrive', 'Cuánta luz todavía puede llegar', '#18', { out: '#19' }), mono('#19', L('exp(-fog * step)', 'exp(-niebla * paso)'))),
  ] },
  { id: 'space', from: '#20', items: [
    kick('Everything in the measures of the model', 'Todo en las medidas del modelo'),
    { k: 'row', items: [gal({ w: 38, h: 34, at: '#21.1', spin: 0.5, cap: L('it turns with the jar', 'gira con la vasija') })] },
    { k: 'flow', aspect: 2.6, h: 22, nodes: [{ id: 'l', x: 20, y: 50, at: '#21.1', t: L('Model', 'Modelo'), sub: 'pixel.Local' }, { id: 'w', x: 80, y: 50, at: '#21.2', t: L('World', 'Mundo'), sub: L('camera', 'cámara') }], edges: [{ a: 'w', b: 'l', at: '#21.3', label: '<b>InverseWorld</b>', dot: 'pink' }] },
    say('Subtract two points only in the same coordinates', 'Resta dos puntos solo en las mismas coordenadas', '#22'),
  ] },
  { id: 'parts', from: '#23', items: [
    kick('One function, one question', 'Una función, una pregunta'),
    gal({ w: 70, h: 44, views: [{ fx: 'galaxy' }, { at: '#26', frag: 'vec3 cam=transpose(R)*Cam,d=normalize(L-cam),s=vec3(0.);float g=1.;for(int i=0;i<36;i++){vec3 p=L+d*(.05*(float(i)+.5));float f=fog(p)*2.2,k=exp(-dot(p,p)*5.);s+=mix(vec3(.16,.12,.9),vec3(1.,.4,.15),k)*(f*(.5+k*2.6))*g*.05;g*=exp(-f*.07);}return s*1.6;' }, { at: '#27', frag: 'vec3 cam=transpose(R)*Cam,d=normalize(L-cam);float s=0.;for(int i=0;i<40;i++)s+=star(L+d*(.045*(float(i)+.5)),13.);return vec3(.9,.95,1.)*s*.9;' }, { at: '#28', fx: 'galaxy' }], params: { A: [1, ['#28', 0.25, 1.5], ['#28.1', 0.75, 3]] } }),
    slot({ k: 'code', at: '#24', out: '#26', type: '#24', cls: 's-small', code: L(cs('Galaxy.cs', 'float Fog(vec3 p) { … }\nfloat Stars(vec3 p) { … }\nvec3 Inside(PixelIn pixel) { … }'), cs('Galaxia.cs', 'float Niebla(vec3 p) { … }\nfloat Estrellas(vec3 p) { … }\nvec3 Interior(PixelIn pixel) { … }')) }, say('It turns more near the center: the arms of the spiral', 'Gira más cerca del centro: los brazos de la espiral', '#26.1', { out: '#27' }), say('One random number per cell: a star if it is above 0.93', 'Un número por celda: hay estrella si pasa de 0.93', '#27', { out: '#28' }), mono('#28.1', L('noise - limit', 'ruido - limite'))),
  ] },
  { id: 'see', from: '#29', items: [clip('galaxy', [['#30', 'choose'], ['#30~0.5', 'Model'], ['#31', 'plus'], ['#32', 'pick'], ['#33', 'slide'], ['#33.1', 'turn']])] },
  { id: 'cost', from: '#36', items: [
    kick('The cost', 'El coste'),
    gal({ w: 50, h: 34 }),
    { k: 'rows', cols: '1.5fr 1fr', w: 80, rows: [{ at: '#37', c: [L('40 steps × 4 layers', '40 pasos × 4 capas'), L('160 per pixel', '160 por pixel')] }, { at: '#38', c: [L('16 longer steps', '16 pasos más largos'), L('64 per pixel', '64 por pixel')] }, { at: '#39', c: [L('3 layers', '3 capas'), L('48 per pixel', '48 por pixel')] }] },
    say('Only for special objects', 'Solo para objetos especiales', '#40'),
  ] },
  { id: 'try', from: '#41', items: [
    kick('Challenges', 'Retos'),
    gal({ use: 'galaxy', views: ['fire', 'core', 'potion'].map((n, i) => ({ at: ['#41', '#43', '#44'][i], frag: `vec3 cam=transpose(R)*Cam,d=normalize(L-cam),s=vec3(0.);float g=1.;for(int i=0;i<36;i++){vec3 p=L+d*(.05*(float(i)+.5));${[
      'float f=max(fb(p*vec3(4.,2.6,4.)-vec3(0.,T*1.3,0.),4)-.42,0.)*5.*smoothstep(.95,-.7,p.y),k=smoothstep(.2,1.2,f);vec3 c=mix(vec3(1.,.1,.01),vec3(1.,.6,.12),k)*f*1.3;',
      'float f=fog(p)*2.2,k=exp(-dot(p,p)*5.);vec3 c=mix(vec3(.16,.12,.9),vec3(1.,.4,.15),k)*(f*(.5+k*2.));if(length(p)<.24){s+=vec3(1.,.85,.6)*g*(1.6-length(p)*3.);g=0.;}',
      'float y=.15+.05*sin(p.x*5.+T*2.)+.03*sin(p.z*7.-T*1.6),f=step(p.y,y)*step(length(p.xz),.75)*(.8+fb(p*4.-vec3(0.,T*.4,0.),3));vec3 c=vec3(.1,1.,.45)*f*1.1+vec3(.7,1.,.8)*exp(-abs(p.y-y)*40.)*step(length(p.xz),.75);'][i]}s+=c*g*.05;g*=exp(-f*.05);}float b=pow(1.-sat(dot(nrm(1.),V)),4.);return s*1.8+vec3(.3,.3,.4)*b;` })) }),
    slot(say('Fire', 'Fuego', '#42', { out: '#43' }), say('A solid sphere in the center', 'Una esfera sólida en el centro', '#43', { out: '#44' }), say('A potion', 'Una poción', '#44')),
  ] },
];
