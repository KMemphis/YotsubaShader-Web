// Stage of "Many particles": the number of each copy, its own values, the three verbs of the movement, the sizes and other behaviours.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const rise = (o = {}, defs = {}, x = {}) => model('jar', { w: 76, h: 54, spin: 0.15, cam: { dist: 5.6, y: 0.1 }, layers: [{ fx: 'real' }, { fx: 'rise', params: { A: 1 }, defs, ...o }], ...x });
const H = (n) => `az(vec3(i,${n}.,7.)+.5)`;
export default [
  { id: 'goal', from: '#0', items: [
    kick('Many particles', 'Muchas partículas'), rise(),
    slot(say('Hundreds, rising in a spiral', 'Cientos, subiendo en espiral', '#2.1', { out: '#3' }), say('Level up, heal, collect, charge', 'Subir de nivel, curarse, recoger, cargar', '#3', { out: '#4' }), say('How are they different from each other?', '¿En qué se diferencian unas de otras?', '#4.1')),
  ] },
  { id: 'number', from: '#5', items: [
    kick('From one to many', 'De una a muchas'),
    { k: 'plane', w: 84, h: 34, aspect: 2, params: { A: [1, ['#6', 24, 2.4, 'lin']], B: [0, ['#7.1', 1, 1]], C: [0, ['#8.1', 1, 0.4], ['#8.1+3', 0, 0.4]] }, frag: 'vec2 g=vec2(6.,4.),q=U*g,k=floor(q);k.y=3.-k.y;float n=k.x+k.y*6.;vec2 f=fract(q)-.5;float on=step(n,A-.5),z=az(vec3(n,2.,7.)+.5)*(1.-C),s=az(vec3(n,6.,7.)+.5),v=fract(T*.45+z),l=smoothstep(0.,.08,v)*(1.-v)*(1.-v);float r=length(f)*mix(1.,mix(2.4,.8,s),B),e=mix(1.,l*1.6,B);return mix(vec3(.4,.8,1.),vec3(.7,.3,1.),B*s)*(exp(-r*14.)*2.2+exp(-abs(f.x)*40.-abs(f.y)*7.)*.8+exp(-abs(f.y)*40.-abs(f.x)*7.)*.8)*on*e;' },
    { k: 'rows', cls: 'mono', cols: '1.7fr 1fr 1fr', w: 84, at: '#7.1', head: [L('RandomOf(number, seed)', 'AzarDe(numero, semilla)'), L('particle 0', 'partícula 0'), L('particle 1', 'partícula 1')], rows: [{ at: '#7.2~0.2', c: [L('seed 1: speed', 'semilla 1: velocidad'), '0.31', '0.82'] }, { at: '#7.2~0.6', c: [L('seed 2: start', 'semilla 2: inicio'), '0.67', '0.15'], hl: [['#8', '#9']] }] },
    slot(mono('#6.1', '[gl_InstanceIndex]  0, 1, 2 …', { out: '#7.1' }), say('Without it, all would be born at the same time', 'Sin ella, todas nacerían a la vez', '#8.1')),
  ] },
  { id: 'move', from: '#9', items: [
    kick('Three verbs, three lines', 'Tres verbos, tres líneas'),
    slot(...[['#10', '#13', 'c=vec3(cos(i)*.9,-1.+v*2.,sin(i)*.9);'], ['#13', '#14', 'float g=i+v*7.54;c=vec3(cos(g)*1.05,-1.+v*2.,sin(g)*1.05);'], ['#14', null, 'float g=i+v*7.54,r=1.15*(1.-v*.75);c=vec3(cos(g)*r,-1.+v*2.,sin(g)*r);']].map(([at, out, m]) => model('jar', { w: 74, h: 42, spin: 0, cam: { dist: 5.4 }, at, ...(out && { out }), layers: [{ fx: 'rise', params: { A: 0.06 }, defs: { MOVE: m, SIZE: '.16' } }] }))),
    { k: 'rows', cols: '1.1fr 1.7fr', w: 88, rows: [{ at: '#12', c: [L('They rise', 'Suben'), L('height grows with life', 'altura crece con vida')], hl: [['#12', '#13']] }, { at: '#13', c: [L('In a spiral', 'En espiral'), L('angle grows: ⟦cos⟧ and ⟦sin⟧', 'angulo crece: ⟦cos⟧ y ⟦sin⟧')], hl: [['#13', '#14']] }, { at: '#14', c: [L('They get closer', 'Se acercan'), L('radius drops with life', 'radio baja con vida')], hl: [['#14', '#15']] }] },
    say('Position calculated from life, never saved', 'La posición sale de vida, no se guarda', '#10.1'),
  ] },
  { id: 'size', from: '#15', items: [
    kick('Many small, a few big', 'Muchas pequeñas y pocas grandes'),
    { k: 'plane', w: 84, h: 28, aspect: 2.4, params: { A: [0, ['#16', 1, 1.8]] }, frag: 'vec2 g=vec2(16.,7.),q=U*g,k=floor(q);float z=az(vec3(k,6.)+.5),s=mix(z,z*z*z,A);vec2 f=fract(q)-.5;return raw(vec3(.55,.8,1.)*smoothstep(.02,-.02,length(f)-.05-s*.42));' },
    { k: 'graph', w: 84, h: 38, aspect: 1.8, at: '#16', curves: [{ f: 'x', color: 'dim', dash: true }, { f: 'x*x*x', at: '#16' }], probe: { at: '#16.1', curve: 1, x: [0.9, ['#16.1', 0.5, 1.6]] } },
    say('Most stay small', 'La mayoría queda pequeña', '#16.2'),
  ] },
  { id: 'see', from: '#17', items: [
    slot({ k: 'code', at: '#18', out: '#21', type: '#18', cls: 's-small', cps: 80, code: L(cs('Rise.cs', 'float life = fract(Data.Time * speed + start);\nfloat height = -1f + life * 2f;\nfloat angle = turn + life * 7.5f;\nfloat radius = 1.1f * (1f - life * 0.6f);\nvec3 center = new vec3(cos(angle) * radius,\n    height, sin(angle) * radius);'), cs('Ascenso.cs', 'float vida = fract(Datos.Time * velocidad + inicio);\nfloat altura = -1f + vida * 2f;\nfloat angulo = giro + vida * 7.5f;\nfloat radio = 1.1f * (1f - vida * 0.6f);\nvec3 centro = new vec3(cos(angulo) * radio,\n    altura, sin(angulo) * radio);')) }, clip('rise', [['#22', 'Model'], ['#23', 'plus'], ['#23.1', 'Model@1'], ['#23.2', 'Drawing'], ['#23.3', 'Textures'], ['#24', 'plus@1'], ['#26', 'type:700']], { at: '#21' })),
    say('Start with 30 and go up slowly', 'Empieza con 30 y sube poco a poco', '#26'),
  ] },
  { id: 'others', from: '#27', items: [
    kick('Same particle, other movement', 'La misma partícula, otro movimiento'),
    slot(rise({ params: { A: 0.6 } }, {}, { out: '#29' }),
      rise({ params: { A: 1 } }, { SIZE: '.1', MOVE: `v=fract(T*.45+${H(8)}*.12);vec3 d=normalize(vec3(${H(3)},${H(4)},${H(5)})-.5);c=d*(1.-(1.-v)*(1.-v)*(1.-v))*1.7;` }, { at: '#29', out: '#30' }),
      rise({ params: { A: 0.7 } }, { MOVE: `c=vec3((${H(3)}-.5)*3.,1.6-v*2.9,(${H(4)}-.5)*3.);` }, { at: '#30', out: '#31' }),
      rise({ params: { A: 0.7 } }, { MOVE: `vec3 d=normalize(vec3(${H(3)},${H(4)},${H(5)})-.5);c=d*(1.-v)*(1.-v)*1.9;` }, { at: '#31' })),
    slot(say('Explosion: it leaves and slows down', 'Explosión: sale y frena', '#29', { out: '#30' }), say('Rain: the height drops', 'Lluvia: la altura baja', '#30', { out: '#31' }), say('Absorb energy: the radius goes to zero', 'Absorber energía: el radio va a cero', '#31')),
  ] },
  { id: 'try', from: '#32', items: [
    kick('Challenges', 'Retos'),
    slot(rise({ params: { A: 0.035 } }, { MOVE: `float w=T*.35+i*9.;v=fract(T*.12+${H(2)});c=vec3(sin(w*.9+i)*1.4,sin(w*1.3+i*2.)*.9,cos(w*.7+i*3.)*1.4);`, SIZE: '.15', CA: 'vec3(1.,.9,.3)', CB: 'vec3(.5,1.,.2)' }, { out: '#34' }),
      rise({ params: { A: 1 } }, { SIZE: '.1', MOVE: `v=fract(T*.4+${H(8)}*.12);vec3 d=normalize(vec3(${H(3)},${H(4)}+.5,${H(5)})-.5);c=d*v*2.+vec3(0.,-v*v*2.6,0.);`, CA: 'vec3(1.,.75,.3)', CB: 'vec3(1.,.2,.05)' }, { at: '#34', out: '#35' }),
      rise({ params: { A: 0.8 } }, { MOVE: `float g=${H(3)}*6.2831853,s=sin(v*3.14159);c=vec3(cos(g+v*3.)*s*1.4,-1.+v*2.4,sin(g+v*3.)*s*1.4);` }, { at: '#35' })),
    slot(say('Fireflies', 'Luciérnagas', '#33', { out: '#34' }), mono('#34', L('height - life * life', 'altura - vida * vida'), { out: '#35' }), say('Three verbs: rise, open, close', 'Tres verbos: subir, abrirse, cerrarse', '#35')),
  ] },
];
