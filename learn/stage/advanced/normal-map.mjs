// Stage of "Relief without more triangles": what the normal texture keeps, the directions t and b, dFdx, the function and the strength.
import { L, cs, kick, say, slot, row, model, clip, chain } from '../../lib/stage-kit.mjs';
const CL = (k) => `vec3 n=nrm(${k});float d=max(dot(n,Lt),0.);vec3 h=normalize(Lt+V);return vec3(.5,.42,.38)*(d*1.5+.12)+vec3(pow(max(dot(n,h),0.),30.)*.35);`;
const jar = (views, x = {}) => model('jar', { w: 58, h: 42, spin: 0.15, views, ...x });
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
// a patch of surface with the arrows t (right of the image), b (up of the image) and the normal, drawn on the jar
const GRID = 'vec2 g=abs(fract(U*18.)-.5);float a=smoothstep(.44,.48,g.x),b=smoothstep(.44,.48,g.y);float d=max(dot(G,Lt),0.)*.5+.12;return vec3(.2,.19,.24)*d*2.+vec3(1.,.25,.5)*b*.7+vec3(.25,.9,.7)*a*.6;';
export default [
  { id: 'goal', from: '#0', items: [
    kick('Relief without more triangles', 'Relieve sin más triángulos'),
    jar([{ frag: CL('0.') }, { at: '#1', frag: CL('A') }], { w: 66, h: 48, params: { A: [0, ['#1', 1.5, 2], ['#2', 0, 1], ['#3.3', 1.5, 1.6]] } }),
    slot(say('The same triangles', 'Los mismos triángulos', '#2~0.5', { out: '#3.1' }), chain('#3.1', ['#3.1', 'New normal', 'Otra normal'], ['#3.2', 'New light', 'Otra luz'], ['#3.2~0.6', 'Relief', 'Relieve'])),
  ] },
  { id: 'three', from: '#4', items: [
    kick('Three numbers, relative to the surface', 'Tres números, respecto a la superficie'),
    { k: 'vec', w: 84, h: 38, aspect: 1.75, o: [0.5, 0.7], tilt: [0, ['#9', 24, 2]], arrows: [{ name: 'Z', ang: 90, len: 0.8, color: 'violet', onSurf: true, at: '#8', out: '#9.2' }, { name: 'X', ang: 0, len: 0.8, mid: true, side: -1.3, color: 'pink', onSurf: true, at: '#6', out: '#9.2' }, { name: L('normal', 'normal'), ang: [90, ['#6', 62, 1.2]], len: 1, color: 'mint', onSurf: true, at: '#5' }, { name: 't', ang: 0, len: 0.9, mid: true, side: -1.3, color: 'pink', onSurf: true, at: '#9.3' }] },
    { k: 'rows', cols: '2em 1fr', w: 76, rows: [{ at: '#6', c: ['X', L('toward the right of the image', 'hacia la derecha de la imagen')], hl: [['#6', '#7']] }, { at: '#7', c: ['Y', L('toward the top of the image', 'hacia arriba de la imagen')], hl: [['#7', '#8']] }, { at: '#8', c: ['Z', L('straight out', 'recta hacia fuera')], hl: [['#8', '#9']] }] },
    slot(say('If the surface turns, “right” turns too', 'Si la superficie gira, «la derecha» también', '#9', { out: '#9.3' }), say('<b>t</b>: right of the image. <b>b</b>: up of the image', '<b>t</b>: derecha de la imagen. <b>b</b>: arriba', '#9.3')),
  ] },
  { id: 'dirs', from: '#10', items: [
    kick('Finding t and b', 'Encontrar t y b'),
    jar([{ frag: GRID }], { w: 40, h: 24, spin: 0.25 }),
    { k: 'plane', w: 50, h: 22, aspect: 2, at: '#11', params: { A: [0, ['#12.1', 1, 0.7], ['#12.2', 2, 0.7], ['#13', 3, 0.7]] }, frag: 'vec2 n=vec2(8.,4.),k=floor(U*n),f=fract(U*n);float l=step(.03,f.x)*step(.03,f.y),me=step(abs(k.x-3.)+abs(k.y-1.),.1),rt=step(abs(k.x-4.)+abs(k.y-1.),.1),up=step(abs(k.x-3.)+abs(k.y-2.),.1);float g=(k.x+.5)/n.x*.8+.05;vec3 c=vec3(g*.55)*vec3(1.,.8,1.1);c=mix(c,vec3(1.),me);c=mix(c,vec3(1.,.48,.7),rt*step(.5,A)*(A<1.6||A>2.5?1.:.35));c=mix(c,vec3(.38,.94,.82),up*step(1.5,A));return raw(c*mix(.25,1.,l));' },
    { k: 'rows', cols: '1fr 1.5fr', w: 80, rows: [{ at: '#12.1', c: [L('dFdx(value)', 'dFdx(valor)'), L('to the pixel on the right', 'hasta el pixel de la derecha')], hl: [['#12.1', '#12.2']] }, { at: '#12.2', c: [L('dFdy(value)', 'dFdy(valor)'), L('to the next pixel vertically', 'hasta el vecino en vertical')], hl: [['#12.2', '#13']] }, { at: '#13', c: [L('U grows', 'U aumenta'), L('that direction is t', 'esa dirección es t')], hl: [['#13']] }] },
  ] },
  { id: 'cross', from: '#14', items: [
    { k: 'word', cls: 's-mono', text: 'cross(a, b)' },
    { k: 'vec', w: 84, h: 40, aspect: 1.7, o: [0.5, 0.62], surf: false, dot: true, arrows: [{ name: 'a', ang: 0, len: 0.85, color: 'pink', at: '#14.1' }, { name: 'b', ang: 215, len: 0.7, color: 'violet', at: '#14.1~0.3' }, { name: 'cross(a, b)', ang: 90, len: 0.85, color: 'mint', at: '#14.1~0.6' }] },
    say('A right angle with both', 'Un ángulo recto con las dos', '#14.1~0.6'), say('It keeps <b>t</b> and <b>b</b> flat on the surface', 'Así <b>t</b> y <b>b</b> quedan pegadas a la superficie', '#14.2'),
  ] },
  { id: 'code', from: '#15', items: [
    { k: 'code', cls: 's-small', type: '#16', cps: 130, code: L(cs('Model.cs', 'protected vec3 ReadNormal(PixelIn pixel, float strength)\n{\n    vec3 m = texture(NormalMap, uv) * 2f - 1f;\n    vec3 px = dFdx(world), py = dFdy(world);\n    vec2 ux = dFdx(uv), uy = dFdy(uv);\n    vec3 t = sideY * ux.X + sideX * uy.X;\n    vec3 b = sideY * ux.Y + sideX * uy.Y;\n    return normalize((t * m.X - b * m.Y)\n        * (strength / size) + n * m.Z);\n}'), cs('Modelo.cs', 'protected vec3 LeerNormal(PixelIn pixel, float fuerza)\n{\n    vec3 m = texture(MapaNormal, uv) * 2f - 1f;\n    vec3 px = dFdx(mundo), py = dFdy(mundo);\n    vec2 ux = dFdx(uv), uy = dFdy(uv);\n    vec3 t = ladoY * ux.X + ladoX * uy.X;\n    vec3 b = ladoY * ux.Y + ladoX * uy.Y;\n    return normalize((t * m.X - b * m.Y)\n        * (fuerza / largo) + n * m.Z);\n}')), hl: [{ at: '#18', until: '#19', lines: [2] }, { at: '#19', until: '#20', lines: [3, 4] }, { at: '#20', until: '#21', lines: [5, 6] }, { at: '#21', until: '#23', lines: [7, 8] }, { at: '#23', lines: [8] }] },
    slot({ k: 'rows', at: '#18', out: '#19', cls: 'mono', cols: '1fr 1fr 1fr', w: 60, rows: [{ at: '#18', c: ['0', '0.5', '1'] }, { at: '#18.1', c: ['-1', '0', '1'] }] }, say('How the point and the UV change', 'Cuánto cambian el punto y la UV', '#19', { out: '#20' }), say('The two directions of the image', 'Las dos direcciones de la imagen', '#20', { out: '#21' }), say('Some of t, some of b, and the normal', 'Un poco de t, un poco de b y la normal', '#21', { out: '#22' }), say('V grows downward: that is why b is subtracted', 'V crece hacia abajo: por eso b se resta', '#22', { out: '#23' }), jar([{ frag: CL('A') }], { at: '#23', w: 40, h: 26, params: { A: [1, ['#23.1', 0, 1.2], ['#23.1~0.6', 2.5, 1.2]] } })),
    say('It works with any model, even without tangents', 'Funciona con cualquier modelo, aunque no traiga tangentes', '#24.1'),
  ] },
  { id: 'see', from: '#25', items: [
    clip('relief', [['#26', 0], ['#27', 'choose'], ['#27~0.5', 'Model'], ['#28', 'slide'], ['#29', 'slide+3'], ['#29~0.6', 'turn']], { out: '#32' }),
  ] },
  { id: 'same', from: '#32', items: [
    kick('The same shape', 'La misma forma'),
    { k: 'row', items: [['0', '0.'], ['1', '1.'], ['2', '2.5']].map(([c, k], i) => jar([{ frag: CL(k) }], { w: 25, h: 28, spin: 0, cam: { yaw: 0.4 }, at: `#32+${i * 0.4}`, cap: L(`strength ${c}`, `fuerza ${c}`) })) },
    jar([{ frag: CL('2.5') }], { w: 56, h: 32, at: '#32.2', spin: 0, cam: { yaw: 0.4, dist: 2.2, x: 0.62 } }),
    say('The outline is still smooth', 'El borde sigue siendo liso', '#32.2'),
  ] },
  { id: 'try', from: '#33', items: [
    kick('Challenges', 'Retos'),
    jar([{ frag: CL('1.') }, { at: '#34', frag: CL('3.*(1.-smoothstep(-.6,.5,L.y))') }, { at: '#35', frag: CL('(sin(T*2.)*.5+.5)*3.') }, { at: '#36', frag: 'vec3 n=normalize(G+vec3(sin(L.y*40.)*.3,0.,0.)),h=normalize(Lt+V);float d=max(dot(n,Lt),0.);return vec3(.5,.42,.38)*(d*1.5+.12)+vec3(pow(max(dot(n,h),0.),30.)*.35);' }], { w: 70, h: 52, cap: [{ at: 0, text: '&nbsp;' }, { at: '#34', text: L('Stronger at the bottom', 'Mayor abajo') }, { at: '#35', text: 'sin(Time)' }, { at: '#36', text: L('Relief made with ⟦sin⟧', 'Relieve hecho con ⟦sin⟧') }] }),
  ] },
];
