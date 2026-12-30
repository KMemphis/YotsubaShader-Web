// Stage of "All together": the order of the passes, the three scenes, the three moments of an ability, the keys and the export.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const O = { CA: 'vec3(1.,.55,.15)', CB: 'vec3(1.,.2,.05)' };
const S = (o = {}) => ({ fx: 'seal', geo: 'quad', params: { A: 1 }, ...o }), R = (o = {}) => ({ fx: 'rise', geo: 'quad', params: { A: 0.8 }, ...o });
const AU = (o = {}) => ({ fx: 'aura', params: { A: 0.8 }, ...o }), VE = (o = {}) => ({ fx: 'veins', params: { A: 1 }, ...o });
const sc = (geo, layers, x = {}) => model(geo, { w: 84, h: 60, aspect: 1.2, spin: 0.12, cam: { dist: 6.5, pitch: 0.3, y: -0.1 }, layers, ...x });
const W = '#28';
export default [
  { id: 'goal', from: '#0', items: [
    kick('All together', 'Todo junto'), sc('sword', [S(), AU(), VE(), R()]),
    slot(say('Each shader does one part', 'Cada shader hace una parte', '#2~0.4', { out: '#3' }), say('You choose what, in which order, how strong', 'Eliges qué, en qué orden y cuánto', '#3.1')),
  ] },
  { id: 'order', from: '#4', items: [
    kick('The order', 'El orden'),
    sc('sword', [S({ at: '#6' }), AU({ at: '#7' }), VE({ at: '#8' }), R({ at: '#9' })], { h: 44, glow: [0, ['#10', 0.6, 1]] }),
    { k: 'rows', cols: '2em 1fr 1.4fr', w: 82, rows: [{ at: '#6', c: ['1', L('ground', 'suelo'), L('Seal', 'Sello')], hl: [['#6', '#7']] }, { at: '#7', c: ['2', L('light around', 'luz alrededor'), 'Aura'], hl: [['#7', '#8']] }, { at: '#8', c: ['3', L('object', 'objeto'), L('Veins, Galaxy…', 'Venas, Galaxia…')], hl: [['#8', '#9']] }, { at: '#9', c: ['4', L('particles', 'partículas'), L('Rise', 'Ascenso')], hl: [['#9', '#10']] }, { at: '#10', c: ['5', L('image', 'imagen'), L('Glow, Develop', 'Resplandor, Revelar')], hl: [['#10', '#11']] }] },
  ] },
  { id: 'build', from: '#11', items: [
    slot(clip('scene', [['#11', 'plus'], ['#11~0.7', 'plus@3']], { out: '#14' }), clip('order', [['#14', 'pick'], ['#14~0.5', 'click@1'], ['#14.1', 'click@3']], { at: '#14' })),
    slot(say('The arrows move the pass', 'Las flechas mueven la pasada', '#14~0.5', { out: '#14.1' }), say('The eye removes it for a moment', 'El ojo la quita un momento', '#14.1')),
  ] },
  { id: 'sword', from: '#16', items: [
    kick('The sword', 'La espada'),
    { k: 'row', items: [model('sword', { w: 30, h: 46, aspect: 0.75, at: '#18', spin: 0.12, cam: { dist: 5.8, pitch: 0.3 }, views: [{ fx: 'real' }], cap: L('before', 'antes') }), sc('sword', [S(), AU(), VE(), R()], { w: 50, h: 46, aspect: 1, cap: L('now', 'ahora') })] },
    say('Not one triangle has changed', 'No se ha tocado ni un triángulo', '#18.1'),
  ] },
  { id: 'jar', from: '#19', items: [
    kick('The jar', 'La vasija'),
    sc('jar', [S({ defs: O, at: '#20.1', d: 1 }), { views: [{ fx: 'galaxy' }], params: { A: [0.2, ['#20', 0.9, 2.5]] } }, R({ defs: O, at: '#20.1', d: 1 })]),
    say('Orange makes the violet stand out', 'El naranja hace destacar el violeta', '#20.1'),
  ] },
  { id: 'dragon', from: '#22', items: [
    kick('The dragon', 'El dragón'),
    sc('dragon', [S(), AU({ params: { A: [1.6, ['#23.2~0.5', 0.4, 2]] } }), VE({ params: { A: [1.6, ['#23.2', 0.6, 2]] } }), R({ params: { A: 0.4 } })], { h: 52 }),
    { k: 'dial', at: '#23.2', label: L('Charge', 'Carga'), range: [0, 1], fix: 1, v: [1, ['#23.2', 0.6, 2]] }, { k: 'dial', at: '#23.2~0.5', label: L('Strength of the aura', 'Fuerza del aura'), range: [0, 1], fix: 1, v: [1, ['#23.2~0.5', 0.4, 2]] },
    say('Simple model: many effects. Detailed: few and soft', 'Modelo sencillo: muchos. Detallado: pocos y suaves', '#25'),
  ] },
  { id: 'time', from: '#26', items: [
    kick('Time is designed too', 'El tiempo también se diseña'),
    sc('sword', [S({ params: { A: { loop: [0, 3, 6], at: 0 } } }), { fx: 'real' }, { fx: 'veins', views: [{ frag: 'float q=fract((T)/6.),a=smoothstep(.33,.4,q)*(1.-smoothstep(.62,1.,q));vec3 n=nrm(1.);float t=T*.7,g=lines(warp(L*3.,t)+vec3(0.,-t,0.),26.);return lit(n)*(1.-a*.5)+mix(vec3(.05,.45,1.),vec3(.75,.2,1.),sat(L.y*.5+.5))*g*a*9.+vec3(.5,.7,1.)*exp(-abs(q-.36)*60.)*2.;' }] }, R({ params: { A: { loop: [0, 1, 6], at: 0 } } })], { h: 46 }),
    { k: 'rows', cols: '2em 1fr 1.6fr', w: 86, rows: [{ at: '#27.1', c: ['1', L('Warning', 'Anuncio'), L('the seal is drawn', 'se dibuja el sello')], hl: [['#28', '#29']] }, { at: '#27.1~0.4', c: ['2', L('Hit', 'Golpe'), L('all the light at once', 'toda la luz de golpe')] }, { at: '#27.1~0.7', c: ['3', L('End', 'Final'), L('it goes out slowly', 'se apaga despacio')] }] },
    say('Without the warning, the player hardly sees the hit', 'Sin el anuncio, el jugador casi no ve el golpe', '#28.1'),
  ] },
  { id: 'keys', from: '#29', items: [
    clip('keys', [['#29', 'Uniforms'], ['#30', 'slide'], ['#31', 'click@1'], ['#32', 'slide@1'], ['#33', 'click@2']]),
    { k: 'graph', w: 74, h: 18, aspect: 3.1, at: '#29.1', x: [0, 2], tx: [0, 1, 2], curves: [{ f: 'min(1,max(0,(x-0.3)/1.2))', at: '#29.1' }], pts: [{ x: 0.3, at: '#30' }, { x: 1.5, at: '#32' }], probe: { at: '#33', x: { loop: [0, 2, 3], at: '#33' } } },
  ] },
  { id: 'export', from: '#35', items: [
    clip('export', [['#36', 'click'], ['#38', 'click+1'], ['#39', 'click@1']]),
    slot({ k: 'rows', at: '#38', out: '#40', cols: '1fr 1.5fr', w: 84, rows: [{ at: '#38', c: ['Image, GIF, Video', L('to show it', 'para enseñarlo')] }, { at: '#39', c: ['For an engine', L('for your game, with its plugin', 'para tu juego, con su plugin')] }] }, { k: 'rows', at: '#40', out: '#41', cols: '2em 1fr', w: 78, rows: [{ at: '#40.1', c: ['1', L('Fill in Data', 'Rellena Datos')] }, { at: '#40.1~0.35', c: ['2', L('Change Settings', 'Cambia Ajustes')] }, { at: '#40.1~0.6', c: ['3', L('Draw the instances', 'Dibuja las instancias')] }, { at: '#40.1~0.8', c: ['4', L('Choose the blending', 'Elige la mezcla')] }] }, { k: 'row', at: '#41', items: [{ k: 'box', text: L('Data + Settings', 'Datos + Ajustes') }, { k: 'arrow', at: '#41.2' }, { k: 'box', cls: 'accent', text: L('one structure', 'una estructura'), at: '#41.2', sub: 'MonoGame + Vulkan' }] }),
  ] },
  { id: 'try', from: '#42', items: [
    kick('Challenges', 'Retos'),
    slot(sc('sword', [VE(), S()], { out: '#44' }), sc('sword', [S({ defs: { CA: 'vec3(.5,.9,1.)', CB: 'vec3(.1,.35,1.)' } }), { fx: 'ice', params: { A: { loop: [0, 1.2, 5], at: 0 } } }, R({ params: { A: 0.4 }, defs: { CA: 'vec3(.7,.95,1.)', CB: 'vec3(.2,.5,1.)' } })], { at: '#44' })),
    slot(say('Half of the effects', 'La mitad de los efectos', '#43', { out: '#44' }), say('Ice: warning, hit, end', 'Hielo: anuncio, golpe, final', '#44')),
  ] },
];
