// Stage of "One particle": the mask, the rectangle that faces the camera, the life and what happens to each property.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const LIFE = { loop: [0, 1, 2.4], at: 0 };
const one = (x = {}, l = {}) => ({ k: 'model', geo: 'quad', w: 60, h: 42, spin: 0, cam: { dist: 3.4 }, layers: [{ fx: 'particle', params: { B: LIFE }, ...l }], ...x });
const CAMQ = 'float a=C*(1.-A);vec3 r=vec3(cos(a),0.,sin(a));P=r*aP.x*.62+vec3(0.,aP.y*.62,0.);';
export default [
  { id: 'goal', from: '#0', items: [
    kick('One particle', 'Una partícula'), one({ w: 74, h: 52 }),
    slot(say('A beautiful one. Only one', 'Una bonita. Solo una', '#2.1', { out: '#3' }), say('One hundred ugly ones are one hundred problems', 'Cien feas son cien problemas', '#3.1', { out: '#3.2' }), say('If one is beautiful, multiplying it is easy', 'Si una es bonita, multiplicarla es fácil', '#3.2')),
  ] },
  { id: 'mask', from: '#4', items: [
    kick('star_06.png, from Kenney (CC0)', 'star_06.png, de Kenney (CC0)'),
    { k: 'model', geo: 'quad', w: 60, h: 42, spin: 0, cam: { yaw: 0, pitch: 0, dist: 3.4 }, params: { A: [0, ['#7.4', 1, 1.6]] }, layers: [{ lib: '\n#define ST texture(tStar,U).r\n', star: 1, views: [{ frag: 'float f=texture(tStar,U).r;return mix(raw(vec3(f)),vec3(.35,.7,1.)*f*2.+vec3(f*f*f),A);' }] }] },
    slot({ k: 'rows', out: '#7', at: '#5', cols: '1fr 1.6fr', w: 78, rows: [{ at: '#5.1', c: [L('Licence', 'Licencia'), L('CC0: any project', 'CC0: cualquier proyecto')] }, { at: '#6', c: [L('File', 'Archivo'), 'star_06.png'] }, { at: '#6.1', c: [L('Folder', 'Carpeta'), L('black background', 'fondo negro')] }] }, { k: 'rows', at: '#7', out: '#7.4', cols: '1fr 1.6fr', w: 78, rows: [{ at: '#7.2', c: ['1', L('there is particle here', 'aquí hay partícula')] }, { at: '#7.2~0.5', c: ['0', L('there is nothing', 'no hay nada')] }] }, say('You choose the color', 'El color lo pones tú', '#7.4')),
  ] },
  { id: 'face', from: '#8', items: [
    kick('Always facing the camera', 'Siempre de cara a la cámara'),
    { k: 'model', geo: 'quad', w: 60, h: 40, spin: 0, cam: { yaw: 0, pitch: 0.12, dist: 3.4 }, params: { A: [0, ['#10.1', 1, 1.4]], C: [0, ['#9.1', 1.5, 3]] }, layers: [{ star: 1, place: CAMQ, add: 1, depth: false, views: [{ frag: 'float e=step(.975,max(abs(U.x-.5),abs(U.y-.5))*2.),d=step(abs(U.x-(1.-U.y)),.008),f=texture(tStar,U).r;return vec3(1.,.4,.65)*max(e,d*.6)+vec3(.35,.7,1.)*f*1.5;' }] }] },
    { k: 'rows', cols: '1fr 1.8fr', w: 82, rows: [{ at: '#11', c: [L('front', 'frente'), L('from the particle to the camera', 'de la partícula a la cámara')], hl: [['#11', '#12']] }, { at: '#12', c: [L('right', 'derecha'), L('cross(up of the world, front)', 'cross(arriba del mundo, frente)')], hl: [['#12', '#13']] }, { at: '#13', c: [L('up', 'arriba'), L('cross(front, right)', 'cross(frente, derecha)')], hl: [['#13', '#14']] }] },
    slot(say('Seen from the side, it disappears', 'De lado, desaparece', '#9.1', { out: '#10.1' }), mono('#14', L('center + right * x + up * y', 'centro + derecha * x + arriba * y'))),
  ] },
  { id: 'life', from: '#15', items: [
    kick('Its life, from 0 to 1', 'Su vida, de 0 a 1'),
    one({ w: 48, h: 32 }),
    { k: 'dial', at: '#16.1', label: L('life', 'vida'), range: [0, 1], fix: 2, v: LIFE },
    { k: 'graph', w: 84, h: 34, aspect: 1.9, at: '#17', x: [0, 1], curves: [{ f: 'min(1,smooth(0,0.08,x)*(1-x)*(1-x)*1.17)', at: '#18' }, { f: '0.6+0.4*pow(x,0.5)', at: '#17', out: '#18', color: 'mint' }], probe: { at: '#17', x: LIFE } },
    slot(say('Size', 'Tamaño', '#17', { out: '#18' }), say('Brightness: on at once, off slowly', 'Brillo: se enciende de golpe, se apaga despacio', '#18.2', { out: '#19' }), say('Edge: the weak parts disappear first', 'Borde: las partes débiles desaparecen antes', '#19')),
  ] },
  { id: 'code', from: '#20', items: [
    { k: 'flow', aspect: 1.6, h: 38, nodes: [{ id: 'p', x: 50, y: 18, at: '#21', cls: 'accent', t: L('Particle', 'Particula'), sub: L('texture, turn to the camera, look', 'textura, giro a la cámara, aspecto') }, { id: 'u', x: 26, y: 80, at: '#23', t: L('OneParticle', 'UnaParticula'), sub: L('only the stages', 'solo las stages') }, { id: 'a', x: 76, y: 80, at: '#23~0.5', t: L('Rise', 'Ascenso'), sub: L('next chapter', 'próximo capítulo') }], edges: [{ a: 'p', b: 'u', at: '#23' }, { a: 'p', b: 'a', at: '#23~0.5' }] },
    one({ w: 46, h: 30, at: '#21' }),
  ] },
  { id: 'see', from: '#26', items: [
    slot(clip('particle', [['#27', 'choose'], ['#27.1', 'Model'], ['#27.2', 'Drawing'], ['#28', 'Textures'], ['#29', 'plus']], { out: '#31' }), clip('slow', [['#31', 0]], { at: '#31', out: '#33' }), { k: 'row', at: '#33', items: [one({ w: 40, h: 38, cap: 'Add' }), one({ w: 40, h: 38, cap: L('the black square is visible', 'se ve el cuadro negro') }, { add: 0, depth: true })] }),
    slot(say('Change one thing at a time', 'Cambia una sola cosa cada vez', '#31.1', { out: '#33' }), say('Black adds zero', 'El negro suma cero', '#33.1')),
  ] },
  { id: 'good', from: '#34', items: [
    kick('Is it good?', '¿Es buena?'), one({ w: 56, h: 40 }),
    { k: 'rows', cols: '2em 1fr', w: 82, rows: [{ at: '#35', c: ['1', L('You understand it without an explanation', 'Se entiende sin explicarla')] }, { at: '#36', c: ['2', L('One part is lighter: a place to look', 'Una parte más clara: un punto donde mirar')] }, { at: '#37', c: ['3', L('A soft ending', 'Un final suave')] }] },
  ] },
  { id: 'try', from: '#38', items: [
    kick('Challenges', 'Retos'),
    slot({ k: 'plane', w: 70, h: 50, aspect: 1.2, at: 0, out: '#40', frag: 'float v=fract(T*.3);vec2 p=(U-.5)*vec2(1.2,1.)-vec2(0.,v*.25-.12);float r=length(p)/(.14+v*.28),n=fb(vec3(p*7.-vec2(0.,v),v*2.),4),m=smoothstep(1.,.2,r+(n-.5)*1.3)*smoothstep(0.,.12,v)*(1.-v);return vec3(.012,.011,.017)+vec3(.5,.48,.52)*m*.55*(.5+n);' }, one({ w: 70, h: 50, at: '#40', out: '#41' }, { place: 'P=(Rt*aP.x+Up*aP.y)*mix(.5,.85,sqrt(B))+vec3(0.,B*.4-.2,0.);', defs: { CA: 'vec3(.35,1.,.5)', CB: 'vec3(.05,.7,.35)' } }), one({ w: 70, h: 50, at: '#41' }, { views: [{ frag: 'vec2 p=U-.5;float v=B,r=length(p),a=atan(p.y,p.x),f=exp(-r*9.)+exp(-abs(r-.28)*40.)*.7+pow(abs(cos(a*2.)),30.)*exp(-r*5.)*.8;return mix(vec3(1.,.8,.3),vec3(1.,.25,.1),v)*f*smoothstep(0.,.08,v)*(1.-v)*(1.-v)*3.*smoothstep(.5,.38,r);' }] })),
    slot(say('Smoke: it grows, without a white center', 'Humo: crece, sin blanco en el centro', '#39', { out: '#40' }), say('Healing: green and calm', 'Curación: verde y tranquila', '#40', { out: '#41' }), say('Another texture, the same code', 'Otra textura, el mismo código', '#41')),
  ] },
];
