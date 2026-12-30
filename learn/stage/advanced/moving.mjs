// Stage of "Move the surface": the hit, the height as a product of three parts, the slope and the corrected normal.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const hit = (x) => model('dragon', { w: 70, h: 50, spin: 0, cam: { yaw: 0.35 }, views: [{ fx: 'hit' }], layers: undefined, params: { A: { loop: [0, 1, 1.8], at: 0 }, B: 0.16, C: 1 }, ...x });
const W = '0.7*exp(-x*0.9)*sin(x*7-t*3)';
export default [
  { id: 'goal', from: '#0', items: [
    kick('Move the surface', 'Mover la superficie'), hit(),
    slot(say('Waves from the hit, and a ring of light', 'Ondas desde el golpe y un anillo de luz', '#2.1', { out: '#3' }), say('“The attack landed”, without text', '«Has acertado», sin texto', '#3')),
  ] },
  { id: 'five', from: '#4', items: [
    kick('The five questions', 'Las cinco preguntas'), hit({ w: 56, h: 34 }),
    { k: 'rows', cols: '1fr 1.5fr', w: 86, rows: [
      { at: '#5', c: [L('See', 'Ver'), L('waves that leave a point and fade out', 'ondas que salen de un punto y se apagan')], hl: [['#5', '#6']] }, { at: '#6', c: [L('Depends on', 'Depende de'), L('distance to the hit, time', 'distancia al golpe, tiempo')], hl: [['#6', '#7']] }, { at: '#7', c: [L('Data', 'Dato'), L('length(p - HitPoint), Progress', 'length(p - PuntoGolpe), Avance')], hl: [['#7', '#8']] }, { at: '#8', c: [L('Function', 'Función'), L('⟦sin⟧ × ⟦exp⟧ × (1 - Progress)', '⟦sin⟧ × ⟦exp⟧ × (1 - Avance)')], hl: [['#8', '#9']] }, { at: '#9', c: [L('Use', 'Uso'), L('move the vertex along its normal', 'mover el vértice por su normal')], hl: [['#9', '#10']] } ] },
  ] },
  { id: 'move', from: '#10', items: [
    mono(0, L('p + n * height', 'p + n * altura')),
    { k: 'vec', w: 84, h: 30, aspect: 2.2, o: [0.5, 0.7], arrows: [{ name: 'n', ang: [90, ['#11.1~0.6', 270, 0.01]], len: [0.02, ['#11.0', 0.95, 0.8], ['#11.1~0.5', 0.02, 0.3], ['#11.1~0.61', 0.4, 0.8]], color: 'mint', at: '#10' }] },
    { k: 'model', geo: 'jar', w: 44, h: 32, at: '#11', spin: 0.1, params: { A: [0, ['#11.1', 0.22, 1], ['#11.1~0.6', -0.16, 1.2]] }, layers: [{ vert: 'p+=n*A*exp(-pow(length(p-vec3(0.,.1,.6))*2.2,2.));', frag: 'vec3 g=normalize(cross(dFdx(P),dFdy(P)));float d=max(dot(g,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' }], cam: { yaw: 0.9 } },
    slot(say('Positive: it goes out', 'Positivo: sale', '#11.1', { out: '#11.1~0.55' }), say('Negative: it goes in', 'Negativo: entra', '#11.1~0.6')),
  ] },
  { id: 'height', from: '#12', items: [
    kick('Three parts, multiplied', 'Tres partes multiplicadas'),
    { k: 'graph', w: 86, h: 42, aspect: 1.6, x: [0, 4], y: [-1, 1], ty: [-1, 0, 1], tx: [0, 2, 4], curves: [{ f: 'sin(x*7-t*3)', at: '#12', out: '#12+1.6', color: 'violet' }, { f: 'exp(-x*0.9)', at: '#12+1.4', color: 'dim', dash: true }, { f: 'sin(x*7-t*3)*exp(-x*0.9)', at: '#12+1.6' }] },
    { k: 'rows', cols: '1.4fr 1fr', w: 84, rows: [{ at: '#12', c: [L('sin(distance − Progress)', 'sin(distancia − Avance)'), L('waves', 'ondas')] }, { at: '#12+1.4', c: [L('exp(−distance)', 'exp(−distancia)'), L('fade with distance', 'se apagan lejos')] }, { at: '#12+2.4', c: [L('1 − Progress', '1 − Avance'), L('fade with time', 'se apagan con el tiempo')] }] },
    slot(say('Subtract: the waves move away', 'Restar: las ondas se alejan', '#13', { out: '#13.1' }), say('Add: they would come back', 'Sumar: irían hacia el golpe', '#13.1')),
  ] },
  { id: 'normal', from: '#14', items: [
    kick('The old normal', 'La normal de antes'),
    { k: 'row', items: [0, 1].map((c) => model('jar', { w: 41, h: 30, spin: 0, cam: { yaw: 0 }, at: c ? '#16' : 0, params: { A: { loop: [0.05, 0.75, 3.2], at: 0 }, B: 0.045, C: c }, views: [{ fx: 'hit', frag: 'if(dot(G,V)<-.15)discard;vec3 h=normalize(Lt+V);float d=max(dot(G,Lt),0.);return vec3(.42,.4,.46)*(d*1.2+.12)+vec3(pow(max(dot(G,h),0.),40.)*.5);' }], layers: [{ fx: 'hit', views: [{ frag: 'if(dot(G,V)<-.15)discard;vec3 h=normalize(Lt+V);float d=max(dot(G,Lt),0.);return vec3(.42,.4,.46)*(d*1.2+.12)+vec3(pow(max(dot(G,h),0.),40.)*.5);' }] }], cap: c ? L('new normal', 'normal nueva') : L('old normal', 'normal de antes') })) },
    { k: 'graph', w: 84, h: 32, aspect: 2.1, at: '#16.2', x: [0, 3], y: [-1, 1], ty: [-1, 0, 1], tx: [0, 3], curves: [{ f: 'sin(x*4)*0.8', at: '#16.2' }], probe: { at: '#16.2', x: [0.1, ['#16.2~0.3', 1.4, 3]] } },
    say('Slope: how much the height changes', 'Pendiente: cuánto cambia la altura', '#16.2'),
  ] },
  { id: 'slope', from: '#17', items: [
    kick('Two rules', 'Dos reglas'),
    slot({ k: 'graph', w: 86, h: 42, aspect: 1.6, out: '#19', x: [0, 6.283], tx: [0, 3.142, 6.283], y: [-1, 1], ty: [-1, 0, 1], curves: [{ f: 'sin(x)', at: '#18', color: 'violet' }, { f: 'cos(x)', at: '#18~0.4' }], probe: { at: '#18.1', curve: 1, x: [0, ['#18.1', 1.571, 1.4]] }, lines: [{ x: 1.571, at: '#18.1', label: L('top: slope 0', 'arriba: pendiente 0') }] },
      { k: 'graph', w: 86, h: 42, aspect: 1.6, at: '#19', x: [0, 3], tx: [0, 1.5, 3], y: [-1, 1], ty: [-1, 0, 1], curves: [{ f: 'exp(-x)', at: '#19', color: 'violet' }, { f: '-exp(-x)', at: '#19~0.4' }] }),
    { k: 'rows', cls: 'mono', cols: '1fr 1.2fr', w: 80, head: [L('height', 'altura'), L('slope', 'pendiente')], rows: [{ at: '#18', c: ['sin(x * k)', 'k * cos(x * k)'] }, { at: '#19', c: ['exp(-x * k)', '-k * exp(-x * k)'] }] },
    say('Our height multiplies both: two parts, added', 'Nuestra altura multiplica las dos: dos partes que se suman', '#20'),
  ] },
  { id: 'tilt', from: '#21', items: [
    kick('From the slope to the normal', 'De la pendiente a la normal'),
    { k: 'vec', w: 84, h: 42, aspect: 1.6, o: [0.5, 0.68], tilt: [0, ['#21', 24, 1.6]], arrows: [{ name: L('old normal', 'normal de antes'), ang: 90, len: 1.1, color: 'dim', dash: true, mono: false }, { name: L('gradient', 'gradiente'), ang: [0, ['#21', 24, 1.6]], len: 0.7, mid: true, side: 1.6, color: 'pink', at: '#21' }, { name: L('new normal', 'normal nueva'), ang: [90, ['#21.1', 114, 1.8]], len: 0.85, color: 'mint', at: '#21.1', mono: false }] },
    say('It goes up to the right: the normal tilts to the left', 'Sube hacia la derecha: la normal se inclina a la izquierda', '#21.2'),
  ] },
  { id: 'see', from: '#22', items: [
    slot({ k: 'code', at: '#23', out: '#25', type: '#23', cls: 's-small', code: L(cs('Hit.cs', 'Pixel pixel = Place(moved, n, vertex);\npixel.Local = p;\nreturn pixel;'), cs('Golpe.cs', 'Pixel pixel = Colocar(movido, n, vertice);\npixel.Local = p;\nreturn pixel;')), hl: [{ at: '#24', lines: [1] }] }, clip('hit', [['#26', 'choose'], ['#26~0.5', 'Model'], ['#27', 'plus'], ['#28', 'pick'], ['#29', 'slide'], ['#29.1', 'slide@1']], { at: '#25', out: '#32' }), { k: 'plane', w: 70, aspect: 1.4, at: '#32', frag: 'vec2 q=(U-.5)*vec2(1.4,1.);float r=fract(T*.5),d=length(q)-r*.75;return vec3(1.,.25,.1)*exp(-abs(d)*30.)*3.*(1.-r);' }),
    slot(say('The position before it moved', 'La posición sin mover', '#24', { out: '#25' }), mono('#32', L('exp(-abs(distance - radius))', 'exp(-abs(distancia - radio))'))),
  ] },
  { id: 'game', from: '#33', items: [
    kick('In a game', 'En un juego'),
    hit({ w: 60, h: 38, params: { A: [0, ['#36', 1, 1.6]], B: 0.16, C: 1 } }),
    { k: 'rows', cols: '2em 1fr', w: 84, rows: [{ at: '#35', c: ['1', L('Save the hit point in HitPoint', 'Guarda el punto en PuntoGolpe')] }, { at: '#36', c: ['2', L('Progress from 0 to 1 in 0.4 seconds', 'Avance de 0 a 1 en 0.4 segundos')] }, { at: '#37', c: ['3', L('At 1, the model looks normal', 'En 1, el modelo se ve normal')] }] },
  ] },
  { id: 'try', from: '#38', items: [
    kick('Challenges', 'Retos'),
    slot({ k: 'model', geo: 'quad', w: 74, h: 50, spin: 0, at: 0, out: '#40', cam: { yaw: 0.3, pitch: 0.15, dist: 4 }, layers: [{ inst: 60, vert: 'float a=(p.x*.5+.5),x=(i+a)/60.;p=vec3(x*2.6-1.3,p.y*.8,sin(x*7.-T*3.)*.35*x);X.x=cos(x*7.-T*3.)*x;U=vec2(x,p.y);', frag: 'return vec3(1.,.2,.42)*(.55+X.x*.45)*(.6+.4*step(.0,L.y));' }] }, { k: 'model', geo: 'dragon', w: 74, h: 50, at: '#40', layers: [{ out: '#41', vert: 'p+=n*(sin(T*2.)*.5+.5)*.05;', frag: 'return lit(nrm(1.));' }, { at: '#41', vert: 'p-=n*.16*(1.-fract(T*.6))*exp(-pow(length(p-vec3(0.,.3,.5))*2.6,2.));', frag: 'return lit(nrm(1.));' }] }),
    slot(say('The pole does not move: multiply by the distance to it', 'El mástil no se mueve: multiplica por la distancia a él', '#39', { out: '#40' }), mono('#40', L('sin(Data.Time)', 'sin(Datos.Time)'), { out: '#41' }), say('It sinks, without swinging', 'Se hunde, sin oscilar', '#41')),
  ] },
];
