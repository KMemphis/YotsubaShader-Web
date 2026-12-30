// Stage of "Light": the light a point receives (dot with l), the light that bounces (dot with h, pow), the colour line and the sliders.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const N = 'vec3 n=nrm(.7),h=normalize(Lt+V);float d=max(dot(n,Lt),0.),s=max(dot(n,h),0.);';
const jar = (views, x = {}) => model('jar', { w: 58, h: 42, spin: 0.15, views, ...x });
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('Light', 'La luz'),
    jar([{ frag: 'return raw(col()*.7);' }, { at: '#2', frag: `${N}return col()*(d*2.6+.12)+vec3(pow(s,40.)*1.2);` }]),
    { k: 'rows', cols: '2em 1fr', w: 74, rows: [{ at: '#3.2', c: ['1', L('How much light arrives', 'Cuánta luz recibe')] }, { at: '#3.2~0.5', c: ['2', L('How much bounces toward the camera', 'Cuánta rebota hacia la cámara')] }] },
  ] },
  { id: 'diffuse', from: '#4', items: [
    kick('How much light it receives', 'Cuánta luz recibe'),
    { k: 'vec', w: 84, h: 38, aspect: 1.75, o: [0.5, 0.66], arrows: [{ name: 'n', ang: 90, len: 0.85, color: 'mint', at: '#5.3' }, { name: 'l', ang: [90, ['#5~0.3', 90, 0.1], ['#5~0.4', 15, 2.4], ['#5.3', 40, 1], ['#6', -14, 2.4], ['#6.2', 40, 1.6]], len: 0.95, color: 'sun', end: 'lamp', at: '#5' }], arcs: [{ a: 0, b: 1, at: '#5.3~0.3', dot: 'dot(n, l)' }] },
    jar([{ frag: 'return grey(dot(G,Lt)*.5+.5);' }, { at: '#6.1', frag: 'return grey(dot(G,Lt));' }], { w: 42, h: 30, at: '#5.3', cam: { light: [0.7, ['#6', 3.4, 2.4], ['#6.2', 0.7, 1.6]] } }),
    slot(say('It faces the lamp: a lot of light', 'Mira a la lámpara: mucha luz', '#5', { out: '#5~0.45' }), say('Sideways: little light', 'De lado: poca luz', '#5~0.5', { out: '#5.3' }), say('n is the normal. l goes to the light', 'n es la normal. l va hacia la luz', '#5.3', { out: '#6' }), say('The other way: a negative number', 'Al lado contrario: un número negativo', '#6', { out: '#6.1' }), mono('#6.1', 'max(dot(n, l), 0f)')),
  ] },
  { id: 'half', from: '#7', items: [
    kick('How much bounces to the camera', 'Cuánta rebota hacia la cámara'),
    { k: 'vec', w: 84, h: 38, aspect: 1.75, o: [0.5, 0.66], arrows: [{ name: 'l', ang: 145, len: 0.95, color: 'sun', end: 'lamp', at: '#8' }, { name: 'v', ang: 45, len: 0.95, color: 'violet', end: 'eye', at: '#8.1', side: -1 }, { name: 'h', ang: 95, len: 0.95, color: 'pink', at: '#9' }, { name: 'n', ang: [60, ['#10', 95, 2]], len: 0.6, color: 'mint', at: '#10', out: '#11' }], arcs: [{ a: 3, b: 2, at: '#10', out: '#11', dot: 'dot(n, h)' }] },
    jar([{ frag: `${N}return raw(col()*(d*.7+.2)+vec3(pow(s,90.)));` }, { at: '#10', frag: `${N}return grey(s);` }, { at: '#11', frag: `${N}return grey(pow(s,A));` }], { w: 42, h: 30, spin: 0, cam: { yaw: 0.3 }, params: { A: [1, ['#11.1', 12, 1.6], ['#11.2', 120, 3]] } }),
    slot(mono('#9.1', 'h = normalize(l + v)', { out: '#10' }), say('n on top of h: it bounces to the camera', 'n coincide con h: rebota hacia la cámara', '#10', { out: '#11' }), { k: 'dial', at: '#11.1', label: 'pow(dot(n, h), …)', range: [1, 120], fix: 0, v: [1, ['#11.1', 12, 1.6], ['#11.2', 120, 3]] }),
  ] },
  { id: 'line', from: '#12', items: [
    { k: 'code', type: '#13', cls: 's-small', cps: 70, code: L(cs('BasicLight.cs', 'vec3 result =\n    color * (light * diffuse\n        + Settings.Ambient)\n    + light * highlight;'), cs('LuzBasica.cs', 'vec3 resultado =\n    color * (luz * difusa\n        + Ajustes.Ambiente)\n    + luz * reflejo;')), hl: [{ at: '#15', until: '#16', lines: [1] }, { at: '#16', until: '#17', lines: [2] }, { at: '#17', lines: [3] }] },
    { k: 'row', items: [['light × diffuse', 'luz × difusa', '#15', 'return col()*d*2.6;'], ['ambient', 'ambiente', '#16', 'return col()*.3;'], ['highlight', 'reflejo', '#17', 'return vec3(pow(s,40.)*1.2);']].map(([en, es, at, f]) => jar([{ frag: N + f }], { w: 25, h: 20, at, spin: 0, cam: { yaw: 0.3 }, cap: L(en, es) })) },
    jar([{ frag: `${N}return col()*d*2.6;` }, { at: '#16', frag: `${N}return col()*(d*2.6+.3);` }, { at: '#17', frag: `${N}return col()*(d*2.6+.3)+vec3(pow(s,40.)*1.2);` }], { w: 36, h: 26, at: '#15~0.5', spin: 0, cam: { yaw: 0.3 }, cap: [{ at: '#15~0.5', text: L('result', 'resultado') }] }),
  ] },
  { id: 'see', from: '#18', items: [clip('light', [['#19', 'choose'], ['#20', 'Model'], ['#20~0.5', 'select'], ['#21', 'slide'], ['#22', 'slide@1'], ['#22~0.5', 'slide@2']])] },
  { id: 'gamma', from: '#25', items: [
    kick('From light to screen color', 'De la luz al color de pantalla'),
    { k: 'graph', w: 74, h: 33, aspect: 1.8, curves: [{ f: 'pow(x,2.2)', at: '#26', color: 'violet' }, { f: 'pow(x,1/2.2)', at: '#26.2' }], probe: { at: '#26.1', curve: 0, x: 0.5, out: '#26.2' } },
    { k: 'row', items: [{ k: 'plane', w: 32, h: 13, aspect: 1.6, at: '#26.1', frag: 'return raw(vec3(.218));', cap: L('too dark', 'sale oscuro') }, { k: 'plane', w: 32, h: 13, aspect: 1.6, at: '#26.2', frag: 'return raw(vec3(.5));', cap: 'pow(0.5, 1 / 2.2)' }] },
    say('Calculate with light. Convert once, at the end', 'Calcula con luz. Convierte una vez, al final', '#27'),
  ] },
  { id: 'game', from: '#28', items: [
    kick('In a game', 'En un juego'),
    model('sword', { w: 74, h: 58, spin: 0.1, cam: { light: { loop: [0, 6.283, 8], at: 0 } }, views: [{ frag: `${N}return col()*(d*2.8+.15)+vec3(pow(s,40.)*1.5);` }] }),
    say('The game controls the direction and the color of the light', 'El juego controla la dirección y el color de la luz', '#29.1'),
  ] },
  { id: 'try', from: '#30', items: [
    kick('Challenges', 'Retos'),
    jar([{ frag: `${N}return col()*(d*2.6+.12);` }, { at: '#31', frag: `${N}return col()*((floor(sat(d*1.3)*3.)/3.)*2.6+.35);` }, { at: '#32', frag: `${N}return col()*mix(vec3(.12,.25,1.1),vec3(2.7,2.5,2.2),d);` }, { at: '#33', frag: `${N}return col()*(d*2.2+.1)+vec3(.5,.75,1.)*pow(1.-max(dot(n,V),0.),3.)*3.;` }], { w: 70, h: 52, cap: [{ at: 0, text: '&nbsp;' }, { at: '#31', text: L('Three flat tones', 'Tres tonos planos') }, { at: '#32', text: L('Bluish shadows', 'Sombras azuladas') }, { at: '#33', text: L('Rim light', 'Luz de contorno') }] }),
  ] },
];
