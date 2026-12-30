// Stage of "Passes and glow": one image as the input of the next shader, the threshold, the weighted average, 33 + 33 reads and the final details.
import { L, cs, kick, say, slot, row, model, clip, chain } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const PX = (n, body) => `vec2 n=vec2(${n}.),k=floor(U*n),f=fract(U*n);float g=step(.05,f.x)*step(.05,f.y);vec2 d=k-floor(n*.5);${body}`;
const sword = (glow, x = {}) => model('sword', { w: 25, h: 26, spin: 0.15, glow, use: "veins", views: [{ fx: 'veins' }], params: { A: 1 }, ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('Passes and glow', 'Pasadas y resplandor'),
    { k: 'row', items: [model('sword', { w: 40, h: 46, glow: 0, views: [{ fx: 'veins' }], params: { A: 1 }, cap: L('without glow', 'sin resplandor') }), model('sword', { w: 40, h: 46, glow: 0.9, at: '#2', views: [{ fx: 'veins' }], params: { A: 1 }, cap: L('with glow', 'con resplandor') })] },
    { k: 'flow', aspect: 3, h: 20, nodes: [{ id: 'a', x: 14, y: 50, at: '#3.3', t: 'Shader 1' }, { id: 'i', x: 50, y: 50, at: '#3.3~0.4', cls: 'accent', t: L('An image', 'Una imagen') }, { id: 'b', x: 86, y: 50, at: '#3.3~0.6', t: 'Shader 2' }], edges: [{ a: 'a', b: 'i', at: '#3.3~0.4' }, { a: 'i', b: 'b', at: '#3.3~0.6', dot: 'pink' }] },
  ] },
  { id: 'pass', from: '#4', items: [
    kick('What a pass is', 'Qué es una pasada'),
    { k: 'flow', aspect: 1.5, h: 42, nodes: [{ id: 'a', x: 17, y: 36, w: 26, at: '#5', item: sword(0) }, { id: 'b', x: 50, y: 36, w: 26, at: '#5.1', item: sword(0, { views: [{ frag: FXV('3.') }] }) }, { id: 'c', x: 83, y: 36, w: 26, at: '#5.2', item: sword(1) }, { id: 'at', x: 17, y: 88, at: '#5', t: L('Scene', 'Escena') }, { id: 'bt', x: 50, y: 88, at: '#5.1', t: L('Glow', 'Resplandor') }, { id: 'ct', x: 83, y: 88, at: '#5.2', t: L('Develop', 'Revelar') }], edges: [{ a: 'at', b: 'bt', at: '#5.1' }, { a: 'bt', b: 'ct', at: '#5.2', dot: 'pink' }] },
    { k: 'rows', cols: '1fr 1fr 1.2fr', w: 80, at: '#6', head: [L('light', 'luz'), L('screen', 'pantalla'), L('next shader', 'shader siguiente')], rows: [{ at: '#6.1', c: ['6', L('white', 'blanco'), { t: '6', at: '#6.1~0.7' }] }, { at: '#6.1~0.3', c: ['1', L('white', 'blanco'), { t: '1', at: '#6.1~0.8' }] }] },
  ] },
  { id: 'screen', from: '#7', items: [
    kick('A shader for the screen', 'Un shader de pantalla'),
    { k: 'flow', aspect: 1.7, h: 40, at: '#8', nodes: [{ id: 'e', x: 27, y: 45, w: 42, at: '#8.1', item: { k: 'plane', w: 40, aspect: 1.5, at: '#8.1', frag: 'float e=step(.985,max(max(U.x,1.-U.x),max(U.y,1.-U.y)));float d=step(abs((U.x-U.y)),.008);return vec3(.05,.045,.07)+vec3(1.,.3,.55)*max(e,d*.7);' } }, { id: 'p', x: 27, y: 92, at: '#10', t: '-1 … 1' }, { id: 'u', x: 78, y: 92, at: '#10~0.5', t: 'UV 0 … 1' }, { id: 'uu', x: 78, y: 45, w: 36, at: '#10~0.5', item: { k: 'plane', w: 34, aspect: 1.5, at: '#10~0.5', frag: 'return raw(vec3(U,0.));' } }], edges: [{ a: 'p', b: 'u', at: '#10.1', label: '× 0.5 + 0.5' }] },
    slot({ k: 'rows', at: '#9', out: '#10', cols: '1fr 1.4fr', w: 70, rows: [{ at: '#9', c: [L('Scene', 'Escena'), L('matrices, camera', 'matrices, cámara')] }, { at: '#9+0.6', c: [L('Screen', 'Pantalla'), L('images', 'imágenes')] }] }),
  ] },
  { id: 'strong', from: '#11', items: [
    kick('Keep only the strong light', 'Guardar solo la luz fuerte'),
    { k: 'row', items: [sword(0, { w: 38, h: 32, cap: L('scene', 'escena') }), sword(0, { w: 38, h: 32, at: '#12.1', views: [{ frag: FXV('1.') }], cap: L('strong light', 'luz fuerte') })] },
    { k: 'graph', w: 84, h: 34, aspect: 1.95, x: [0, 6], tx: [0, 1, 4, 6], at: '#12.1', curves: [{ f: 'max(x-1,0)/max(x,0.001)', at: '#12.1' }], lines: [{ x: 1, at: '#12.1', label: L('threshold', 'umbral') }], probe: { at: '#12.3', x: [1, ['#12.3', 4, 1.2]] } },
    mono('#12.3', '(4 − 1) / 4 = 0.75'),
  ] },
  { id: 'spread', from: '#13', items: [
    kick('Average of the neighbors', 'Promedio de los vecinos'),
    slot({ k: 'plane', w: 58, h: 38, aspect: 1, out: '#14.1', params: { A: [0, ['#13.1', 1, 1.6]], B: [0, ['#13.2', 1, 0.5]] }, frag: PX(15, 'float r=length(d),w=exp(-r*r*.05);float on=step(r,A*11.);vec3 c=mix(vec3(.05),vec3(1.,.48,.7)*w,on);c=mix(c,vec3(1.),step(r,.1));return raw(c*mix(.4,1.,g));') },
      { k: 'plane', w: 58, h: 38, aspect: 1, at: '#14.1', params: { A: [0, ['#14.2~0.5', 1, 1.2], ['#14.3~0.4', 2, 1.4], ['#14.3~0.7', 3, 1.4]] }, frag: PX(33, 'float a=1.-sat(A-1.),h=step(abs(d.y),.1)*step(abs(d.x),sat(A-1.)*17.),v=step(abs(d.x),.1)*step(abs(d.y),sat(A-2.)*17.),q=step(k.x+(32.-k.y)*33.,sat(A+.02)*1089.);vec3 c=vec3(.05);c=mix(c,vec3(1.,.48,.7)*.7,q*a);c=mix(c,vec3(.77,.64,1.),h);c=mix(c,vec3(.38,.94,.82),v);c=mix(c,vec3(1.),step(length(d),.1));return raw(c*mix(.85,1.,g));') }),
    slot({ k: 'graph', w: 70, h: 24, aspect: 2.4, x: [0, 8], tx: [0, 4, 8], at: '#13.3', out: '#14', curves: [{ f: 'exp(-x*x*0.05)', at: '#13.3' }], probe: { at: '#13.3', x: [0, ['#13.3~0.4', 7, 3]] } },
      { k: 'rows', at: '#14.2', cols: '1.6fr 1fr', w: 76, rows: [{ at: '#14.2', c: ['33 × 33', L('1089 reads', '1089 lecturas')], hl: [['#14.2', '#14.3']] }, { at: '#14.3', c: [L('horizontal, then vertical', 'horizontal y después vertical'), L('33 + 33 = 66', '33 + 33 = 66')], hl: [['#14.3']] }] }),
    slot(say('Near ones count more, far ones less', 'Los cercanos cuentan más, los lejanos menos', '#13.2', { out: '#14' }), mono('#16.1', 'uv + TexelSize')),
  ] },
  { id: 'finish', from: '#17', items: [
    kick('Finish and join', 'Terminar y juntar'),
    { k: 'plane', w: 84, h: 44, aspect: 1.6, params: { A: [0, ['#20', 1, 1], ['#21', 0, 0.6]], B: [0, ['#21.1', 1, 2.2]], C: [0, ['#22', 1, 1.4]] }, glow: [0, ['#18', 0.8, 1]], frag: `vec2 q=(U-.5)*vec2(1.6,1.);float r=length(q),wv=B*1.3,e=exp(-abs(r-wv)*14.)*step(.001,B)*step(B,.999);vec2 o=U-normalize(q+1e-4)*e*.06;vec3 c=vec3(0.);for(int i=0;i<3;i++){float s=float(i)-1.;vec2 u=(o-.5)*(1.-s*.035*A)+.5,z=(u-.5)*vec2(1.6,1.);vec2 g=abs(fract(z*5.+.5)-.5);float l=smoothstep(.03,.012,min(g.x,g.y))*.22+exp(-abs(length(z)-.22)*70.)*2.4;c[i]=l;}c*=vec3(.75,.85,1.);return c*(1.-C*dot(U-.5,U-.5)*1.9);` },
    { k: 'rows', cols: '1fr 1.5fr', w: 82, rows: [{ at: '#18', c: [L('Develop', 'Revelar'), L('scene + glow, to screen color', 'escena + resplandor, a color de pantalla')], hl: [['#18', '#19']] }, { at: '#20', c: [L('Split', 'Separar'), L('red outward, blue inward', 'rojo hacia fuera, azul hacia dentro')], hl: [['#20', '#21']] }, { at: '#21', c: [L('Wave', 'Onda'), L('pushes from the center', 'empuja desde el centro')], hl: [['#21', '#22']] }, { at: '#22', c: [L('Corners', 'Esquinas'), L('darker', 'más oscuras')], hl: [['#22']] }] },
  ] },
  { id: 'see', from: '#23', items: [
    clip('passes', [['#24', 'choose'], ['#24~0.3', 'slide'], ['#25', 'plus'], ['#25~0.5', 'plus@1']]),
    slot(say('Background: almost black', 'Background: casi negro', '#26', { out: '#28' }), { k: 'rows', at: '#28', out: '#30', cols: '1fr 1.4fr', w: 80, rows: [{ at: '#28.1', c: [L('First image', 'Primera imagen'), L('the previous pass', 'la pasada anterior')] }, { at: '#28.1~0.5', c: [L('Second image', 'Segunda imagen'), L('the scene without effects', 'la escena sin efectos')] }] }, say('Without strong light there is no glow: that is correct', 'Sin luz fuerte no hay resplandor: es correcto', '#30', { out: '#31' }), chain('#31.1', ['#31.1', 'Your effect', 'Tu efecto'], ['#31.1', 'Glow', 'Resplandor'], ['#31.1', 'Develop', 'Revelar'])),
  ] },
  { id: 'game', from: '#32', items: [
    kick('In a game', 'En un juego'),
    { k: 'row', items: ['dragon', 'sword', 'jar'].map((m) => model(m, { w: 25, h: 28, glow: 0.8, views: [{ fx: 'veins' }], params: { A: 0.8 } })) },
    say('Once for the whole image, not once per object', 'Una vez para toda la imagen, no una por objeto', '#33'),
  ] },
  { id: 'try', from: '#34', items: [
    kick('Challenges', 'Retos'),
    model('sword', { w: 80, h: 54, glow: [0.7, ['#35', 0.25, 1.5], ['#35.1', 1.6, 1.5], ['#36', 0.6, 1]], params: { A: 1, B: [0, ['#36', 1, 2], ['#37', 0, 0.8]] }, layers: [{ use: 'veins', frag: 'vec3 n=nrm(1.);float t=T*.7,g=lines(warp(L*3.,t)+vec3(0.,-t,0.),26.);vec3 c=lit(n)*.6+mix(vec3(.05,.45,1.),vec3(.75,.2,1.),sat(L.y*.5+.5))*g*4.;return mix(c,vec3(dot(c,vec3(.2,.7,.1))),B);' }], cap: [{ at: 0, text: '&nbsp;' }, { at: '#35', text: L('High threshold, then 0', 'Umbral alto, después 0') }, { at: '#36', text: L('Low health', 'Vida baja') }, { at: '#37', text: L('Red edges', 'Bordes rojos') }] }),
    { k: 'plane', w: 60, h: 16, aspect: 2.6, at: '#37', frag: 'float d=max(abs(U.x-.5),abs(U.y-.5))*2.;return vec3(1.,.08,.1)*pow(d,6.)*1.6+vec3(.02);' },
  ] },
];
function FXV(th) { return `vec3 n=nrm(1.);float t=T*.7;vec3 q=warp(L*3.,t);float g=lines(q+vec3(0.,-t,0.),26.),pu=pow(fract(L.y*.5-T*.45),6.);vec3 c=mix(vec3(.05,.45,1.),vec3(.75,.2,1.),sat(L.y*.5+.5))*g*(.8+pu*4.)*2.4;float m=max(c.r,max(c.g,c.b));return c*max(m-${th},0.)/max(m,.001);`; }
