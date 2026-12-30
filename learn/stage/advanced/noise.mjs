// Stage of "Noise": a fixed random number per cell, the smooth mix of the corners, the layers and the four ways of using it.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const jar = (views, x = {}) => model('jar', { w: 70, h: 50, spin: 0.15, views, ...x });
const sq = (at, frag, en, es, x = {}) => ({ k: 'plane', w: 38, aspect: 1, at, frag, cap: L(en, es), ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('Noise', 'Ruido'),
    { k: 'plane', w: 74, h: 48, aspect: 1.4, params: { A: [0, ['#2', 1, 2]] }, frag: 'float y=U.y+(fb(vec3(U.x*4.,U.y*3.-T*.8,T*.2),4)-.5)*.9*A,m=smoothstep(.5,.0,y-.1);vec3 c=mix(vec3(1.,.12,.02),vec3(1.,.75,.25),m*m);return c*m*m*(.35+m*.9);' },
    slot(say('Fire has no straight edges', 'El fuego no tiene bordes rectos', '#2.1', { out: '#3' }), say('A number that changes smoothly, without a pattern', 'Un número que cambia con suavidad, sin patrón', '#3.1', { out: '#4' }), { k: 'row', at: '#4', items: [{ k: 'box', text: L('Random numbers', 'Números al azar'), at: '#4.1' }, { k: 'word', text: '+', at: '#4.1~0.5' }, { k: 'box', text: L('A smooth union', 'Una unión suave'), at: '#4.1~0.5' }] }),
  ] },
  { id: 'random', from: '#5', items: [
    kick('Piece 1: a number that looks random', 'Pieza 1: un número que parece al azar'),
    { k: 'row', items: [sq('#6.1', 'return grey(az(vec3(floor(U*14.),floor(T*9.))));', 'it changes and flickers', 'cambia y parpadea'), sq('#6.2', 'return grey(az(vec3(floor(U*14.),3.)));', 'the same place, the same number', 'mismo lugar, mismo número')] },
    { k: 'rows', cls: 'mono', cols: '1.2fr 1fr 1fr', w: 82, at: '#7', head: [L('place', 'lugar'), L('multiply', 'multiplicar'), L('decimals', 'decimales')], rows: [{ at: '#7', c: ['1', '43.7585', { t: '0.7585', at: '#7~0.5' }] }, { at: '#7~0.3', c: ['2', '87.5170', { t: '0.5170', at: '#7~0.6' }] }, { at: '#7~0.4', c: ['3', '131.2755', { t: '0.2755', at: '#7~0.7' }] }] },
    say('Neighbors do not look alike', 'Los vecinos no se parecen', '#7.1'),
  ] },
  { id: 'smooth', from: '#8', items: [
    kick('Piece 2: join them smoothly', 'Pieza 2: unirlos con suavidad'),
    { k: 'plane', w: 60, h: 42, aspect: 1, params: { A: [0, ['#10.2', 1, 2.4]], B: [0, ['#10', 1, 0.8], ['#11.2~0.4', 0, 1]], C: [0, ['#9.1', 1, 0.8], ['#10', 0, 0.6]] }, frag: 'vec2 p=U*4.,c=floor(p),f=fract(p);float s=sn(vec3(p,0.)),h=az(vec3(floor(p+.5),0.)),l=1.-step(.015,min(min(f.x,f.y),min(1.-f.x,1.-f.y)));vec2 q=p-floor(p+.5);float d=smoothstep(.14,.12,length(q)),rg=smoothstep(.17,.15,length(q));vec3 k=mix(vec3(.05),vec3(s),A);k=mix(k,vec3(.25,.22,.35),l*(1.-A*.8));float me=step(abs(c.x-1.)+abs(c.y-2.),.1);k=mix(k,vec3(1.,.48,.7)*.6,me*C);k=mix(k,vec3(1.,.48,.7),rg*B);k=mix(k,vec3(h),d*B);return raw(k);' },
    { k: 'rows', cols: '1fr 1.5fr', w: 78, rows: [{ at: '#9.1', c: ['floor(p)', L('which cell', 'en qué celda')], hl: [['#9.1', '#9.1~0.6']] }, { at: '#9.1~0.6', c: ['fract(p)', L('which part of it', 'en qué parte de ella')], hl: [['#9.1~0.6', '#10']] }, { at: '#10', c: [L('corners', 'esquinas'), L('one number each; near ones count more', 'un número cada una; cuentan más las cercanas')], hl: [['#10', '#11']] }, { at: '#11', c: ['mix', L('4 in X, 2 in Y, 1 in Z', '4 en X, 2 en Y, 1 en Z')], hl: [['#11', '#12']] }] },
  ] },
  { id: 'layers', from: '#12', items: [
    kick('Piece 3: several layers', 'Pieza 3: varias capas'),
    { k: 'row', items: [[1, '#13'], [2, '#13.1'], [4, '#13.1~0.5']].map(([n, at]) => sq(at, `return grey(sn(vec3(U*3.*${n}.,${n}.)));`, ['large', 'medium', 'small'][n >> 1], ['grandes', 'medianos', 'pequeños'][n >> 1], { w: 24 })) },
    { k: 'row', items: [mono('#13.2', '1 + 0.5 + 0.25 + …')] },
    { k: 'plane', w: 56, h: 32, aspect: 1.4, at: '#13.2', params: { A: [1, ['#13.2', 5, 4, 'lin']] }, frag: 'float s=0.,f=.5,t=0.;vec3 p=vec3(U*vec2(4.2,3.),1.);for(int i=0;i<5;i++){float w=f*sat(A-float(i));s+=sn(p)*w;t+=w;p=p*2.03+17.1;f*=.5;}return grey(smoothstep(.2,.8,s/t));' },
    say('Divide by the sum: still from 0 to 1', 'Dividir entre la suma: sigue de 0 a 1', '#14'),
  ] },
  { id: 'see', from: '#15', items: [
    slot({ k: 'code', at: '#16', out: '#18', type: '#16', cls: 's-small', cps: 70, code: L(cs('Noise.cs', 'public static class Noise\n{\n    public static float Random(vec3 cell) { … }\n    public static float Smooth(vec3 p) { … }\n    public static float Layers(vec3 p, int n) { … }\n}'), cs('Ruido.cs', 'public static class Ruido\n{\n    public static float Azar(vec3 celda) { … }\n    public static float Suave(vec3 p) { … }\n    public static float Capas(vec3 p, int n) { … }\n}')) }, clip('noise', [['#19', 'choose'], ['#19~0.5', 'Model'], ['#20', 'slide'], ['#21', 'slide@1']], { at: '#18' })),
    say('It uses the 3D position: no cuts', 'Usa la posición en 3D: no hay cortes', '#24'),
  ] },
  { id: 'four', from: '#26', items: [
    kick('Four ways to use noise', 'Cuatro formas de usar el ruido'),
    { k: 'row', items: [sq('#28', 'return grey(smoothstep(.5,.6,fb(vec3(U*5.,1.),4)));', '1. mask', '1. máscara', { w: 34, h: 30 }), sq('#29', 'return grey(step(U.y+(fb(vec3(U*5.,2.),4)-.5)*.5,.5));', '2. break an edge', '2. romper un borde', { w: 34 })] },
    { k: 'row', items: [sq('#30', 'return grey(pow(1.-abs(fb(vec3(U*5.,3.),4)*2.-1.),14.));', '3. thin lines', '3. líneas finas', { w: 34 }), sq('#31', 'return grey(smoothstep(.3,.75,fb(vec3(U*5.-vec2(0.,T*1.2),4.),4)));', '4. in motion', '4. en movimiento', { w: 34 })] },
    slot(mono('#28.1', 'smoothstep(0.5f, 0.6f, n)', { out: '#29' }), mono('#29.1', 'p.Y + (n - 0.5f) * 0.3f', { out: '#30' }), mono('#30.1', '1f - abs(n * 2f - 1f)', { out: '#31' }), mono('#31.1', L('p - new vec3(0f, Data.Time, 0f)', 'p - new vec3(0f, Datos.Time, 0f)'), { out: '#32' }), say('− 0.5: the edge moves up and down equally', '− 0.5: el borde sube y baja por igual', '#32')),
  ] },
  { id: 'try', from: '#33', items: [
    kick('Challenges', 'Retos'),
    slot(jar([{ frag: 'return grey(smoothstep(.25,.75,fb(L*4.,4)));' }, { at: '#34', frag: 'float g=fb(L*vec3(9.,1.5,9.),4);return pbr(nrm(.3),mix(vec3(.12,.05,.02),vec3(.45,.24,.1),smoothstep(.3,.7,g)),.7,0.);' }], { out: '#35' }), model('sword', { w: 70, h: 50, at: '#35', out: '#36', views: [{ frag: 'float r=smoothstep(.45,.6,fb(L*7.,4));return pbr(nrm(1.),mix(col(),vec3(.25,.075,.02),r),mix(rough(),.95,r),metal()*(1.-r));' }] }), jar([{ frag: 'return grey(smoothstep(.25,.75,fb(L*4.+vec3(fb(L*4.,3)*3.+T*.15),4)));' }], { at: '#36' })),
    slot(say('Stretched noise: wood', 'Ruido estirado: madera', '#34~0.6', { out: '#35' }), say('Rust', 'Óxido', '#35', { out: '#36' }), say('Noise moved by another noise', 'Ruido movido por otro ruido', '#36')),
  ] },
];
