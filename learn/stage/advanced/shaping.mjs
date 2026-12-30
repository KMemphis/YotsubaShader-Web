// Stage of "Functions that give shape": each function as a curve with a point that goes from the input to the output, and the
// same function on the jar. Then masks joined with an operation, and shapes moved by changing the input.
import { L, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const jar = (f, x = {}) => model('jar', { w: 46, h: 33, spin: 0.15, frag: undefined, ...x, views: Array.isArray(f) ? f : [{ frag: `return grey(${f});` }] });
const g = (x) => ({ k: 'graph', w: 84, h: 38, aspect: 1.75, x: [-1, 1], ...x });
const tile = (at, frag, en, es, x = {}) => ({ k: 'plane', w: 20, aspect: 1, at, frag, cap: L(en, es), ...x });
const op = (t, at) => ({ k: 'word', text: t, at });
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const CIRC = 'float a=smoothstep(.42,.3,length(U-.5));', STR = 'float b=smoothstep(.35,.45,abs(fract(U.y*5.)-.5));';
const CONT = 'pow(1.-sat(dot(G,V)),2.)', LIN = 'pow(fract(L.y*4.-T*.5),8.)';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Functions that<br>give shape', 'Funciones que<br>dan forma') },
    { k: 'row', at: '#3.1', items: ['step', 'smoothstep', 'exp', 'pow', 'fract', 'sin'].map((t, i) => ({ k: 'box', cls: 's-mono', text: `⟦${t}⟧`, at: `#3.1+${i * 0.25}` })) },
    { k: 'rows', cols: '1fr 1fr 1fr', w: 74, rows: [{ at: '#3.3', c: [L('What goes in', 'Qué entra'), { t: L('What comes out', 'Qué sale'), at: '#3.3~0.5' }, { t: L('What you see', 'Qué se ve'), at: '#3.3~0.8' }] }] },
  ] },
  { id: 'fn', from: '#4', items: [
    { k: 'flow', aspect: 3.4, h: 16, nodes: [{ id: 'i', x: 12, y: 50, at: '#5.1', t: '0.75', sub: L('input', 'entrada') }, { id: 'f', x: 50, y: 50, at: '#5.0', cls: 'accent', t: L('function', 'función') }, { id: 'o', x: 88, y: 50, at: '#5.2', t: '0.5', sub: L('output', 'salida') }], edges: [{ a: 'i', b: 'f', at: '#5.1' }, { a: 'f', b: 'o', at: '#5.2', dot: 'pink' }] },
    { k: 'row', at: '#6', items: [['0', '0.'], ['0.5', '.5'], ['1', '1.']].map(([n, v], i) => ({ k: 'plane', w: 12, aspect: 1, at: `#6.1~${[0, 0.7, 0.35][i]}`, frag: `return grey(${v});`, cap: n })) },
    model('jar', { w: 34, h: 25, at: '#7', spin: 0, params: { A: [0, ['#7.1', 1, 3, 'lin']] }, views: [{ frag: 'vec2 q=floor(gl_FragCoord.xy/9.);float k=step(az(vec3(q,1.)),A*1.02);return mix(vec3(.02),grey(L.y*.5+.5),k);' }] }),
    { k: 'rows', cols: '1.4fr 1fr', w: 62, rows: [{ at: '#8', c: [L('Top', 'Arriba'), 'p.Y = 1'] }, { at: '#8', c: [L('Center', 'En el centro'), 'p.Y = 0'] }, { at: '#8', c: [L('Bottom', 'Abajo'), 'p.Y = -1'] }] },
  ] },
  { id: 'read', from: '#9', items: [
    kick('Reading a graph', 'Leer una gráfica'),
    g({ h: 46, aspect: 1.5, curves: [{ f: 'smooth(-0.8,0.8,x)' }], probe: { at: '#11', x: [0.4, ['#14.1', -0.3, 2]] }, strip: '#14.1', pts: [{ x: -0.4, at: '#14' }, { x: 0, at: '#14' }, { x: 0.7, at: '#14' }] }),
    { k: 'rows', cols: '2em 1fr', w: 76, rows: [{ at: '#11', c: ['1', L('Find the input, below', 'Busca la entrada, abajo')], hl: [['#11', '#12']] }, { at: '#12', c: ['2', L('Go up to the pink line', 'Sube hasta la línea rosa')], hl: [['#12', '#13']] }, { at: '#13', c: ['3', L('Read the output, on the left', 'Lee la salida, a la izquierda')], hl: [['#13', '#14']] }] },
  ] },
  { id: 'step', from: '#16', items: [
    { k: 'text', cls: 's-mono', text: L('step(limit, x)', 'step(limite, x)') },
    jar('step(A,L.y)', { params: { A: 0.3 } }),
    g({ a: 0.3, curves: [{ f: 'step(a,x)' }], lines: [{ x: 'a', at: '#18', label: L('limit 0.3', 'límite 0.3') }], probe: { at: '#17', x: [-0.5, ['#18.3', 0.8, 1.4], ['#20', -0.5, 1], ['#20+1.5', 0.3, 1], ['#21~0.5', 0.8, 1]] }, strip: '#17.1' }),
    slot(say('Has x reached the limit?', '¿x ha llegado al límite?', '#18.1', { out: '#18.2' }), say('No: <b>0</b>', 'No: <b>0</b>', '#18.2', { out: '#18.3' }), say('Yes: <b>1</b>', 'Sí: <b>1</b>', '#18.3', { out: '#21' }), say('Below, black. Above, white', 'Por debajo, negro. Por encima, blanco', '#21')),
  ] },
  { id: 'step-try', from: '#22', items: [clip('step', [['#22', 0], ['#22.1', 'slide'], ['#22.1~0.6', 'slide@1']]), say('Two zones with a <b>hard edge</b>', 'Dos zonas con un <b>borde duro</b>', '#24')] },
  { id: 'smooth', from: '#25', items: [
    { k: 'text', cls: 's-mono', text: L('smoothstep(a, b, x)', 'smoothstep(a, b, x)') },
    jar('smoothstep(-.3,.3,L.y)'),
    g({ a: -0.3, b: 0.3, curves: [{ f: 'step(0,x)', color: 'dim', at: '#27', dash: true, out: '#28' }, { f: 'smooth(a,b,x)' }], lines: [{ x: 'a', at: '#27.2', label: 'a', left: true }, { x: 'b', at: '#27.2~0.5', label: 'b' }], probe: { at: '#28', curve: 1, x: [-0.6, ['#29', 0.6, 1.2], ['#30', 0, 1.2], ['#33', -0.15, 1], ['#33.2', 0.15, 2.4]] }, strip: '#26.1' }),
    slot(say('Before <b>a</b>: 0', 'Antes de <b>a</b>: 0', '#28', { out: '#29' }), say('After <b>b</b>: 1', 'Después de <b>b</b>: 1', '#29', { out: '#30' }), say('Between them it rises', 'Entre los dos, sube', '#30', { out: '#33' }), say('It starts slowly, speeds up and slows down', 'Empieza despacio, acelera y frena', '#33.2')),
  ] },
  { id: 'smooth-try', from: '#34', items: [clip('smoothstep', [['#34', 0], ['#34.1', 'slide'], ['#34.2', 'slide@1'], ['#34.3', 'slide@2']]), say('Soft edges, and things that appear little by little', 'Bordes suaves y cosas que aparecen poco a poco', '#36')] },
  { id: 'smooth-down', from: '#37', items: [
    jar([{ frag: 'return grey(smoothstep(-.3,.3,L.y));' }, { at: '#37.1', frag: 'return grey(1.-smoothstep(-.3,.3,L.y));' }]),
    g({ curves: [{ f: 'smooth(-0.3,0.3,x)', color: 'violet', at: 0, out: '#37.1' }, { f: '1-smooth(-0.3,0.3,x)', at: '#37.1' }], strip: true }),
    mono('#37.1', '1f - smoothstep(a, b, x)'),
  ] },
  { id: 'distance', from: '#38', items: [
    kick('First, the distance', 'Primero, la distancia'),
    model('jar', { w: 46, h: 33, spin: 0.15, params: { A: [0.2, ['#42', 0.2, 0.8], ['#43', 0.7, 1], ['#44', -0.3, 1.2]], B: [0, ['#42', 1, 0.4]] }, views: [{ frag: 'float l=exp(-abs(L.y-.2)*30.),q=exp(-abs(L.y-A)*60.);return grey(.16+.1*L.y)+vec3(1.,.25,.5)*l*1.3+vec3(.2,.95,.75)*q*B*1.3;' }] }),
    g({ y: [-1.2, 1.2], ty: [-1, 0, 1], curves: [{ f: 'x-0.2', at: '#41', color: 'violet', out: '#45.1' }, { f: 'abs(x-0.2)', at: '#45.1', color: 'pink' }], lines: [{ x: 0.2, at: '#41', color: 'pink', label: L('the line, 0.2', 'la línea, 0.2') }], probe: { at: '#42', x: [0.2, ['#43', 0.7, 1], ['#44', -0.3, 1.2]] } }),
    slot(mono('#41', 'p.Y - 0.2f', { out: '#42' }), say('On the line: <b>0</b>', 'En la línea: <b>0</b>', '#42.1', { out: '#43' }), say('Above: <b>0.5</b>', 'Por encima: <b>0.5</b>', '#43.1', { out: '#44' }), say('Below: <b>−0.5</b>', 'Por debajo: <b>−0.5</b>', '#44.1', { out: '#45.1' }), say('<b>⟦abs⟧</b> removes the sign: both are 0.5', '<b>⟦abs⟧</b> quita el signo: los dos valen 0.5', '#45.1')),
  ] },
  { id: 'exp', from: '#46', items: [
    kick('Then, the function that goes down', 'Después, la función que baja'),
    jar('exp(-abs(L.y-.2)*A)', { params: { A: [4, ['#49.1', 14, 1.4], ['#49.2', 2, 1.6]] } }),
    g({ a: [4, ['#49.1', 14, 1.4], ['#49.2', 2, 1.6]], x: [0, 1], curves: [{ f: 'exp(-x*a)', at: '#46' }], probe: { at: '#46.1', x: [0, ['#48', 1, 3.5, 'lin'], ['#49', 0.25, 1]] }, strip: '#46.1' }),
    { k: 'dial', at: '#49', label: L('thickness number', 'número del grosor'), range: [0, 16], fix: 0, v: [4, ['#49.1', 14, 1.4], ['#49.2', 2, 1.6]] },
  ] },
  { id: 'exp-try', from: '#50', items: [
    slot(clip('exp', [['#50', 0], ['#50.1', 'slide'], ['#50.2', 'slide@1'], ['#50.2~0.5', 'slide@2']], { out: '#52' }),
      { k: 'row', at: '#52', items: [{ k: 'plane', w: 38, aspect: 1, at: '#52.1', cap: L('distance to a height', 'distancia a una altura'), frag: 'float d=abs(U.y-.55);return grey(exp(-d*14.));' }, { k: 'plane', w: 38, aspect: 1, at: '#52.1~0.5', cap: L('distance to a circle', 'distancia a un círculo'), frag: 'float d=abs(length(U-.5)-.3);return grey(exp(-d*24.));' }] }),
  ] },
  { id: 'pow', from: '#54', items: [
    { k: 'text', cls: 's-mono', text: L('pow(x, 5f)', 'pow(x, 5f)') },
    jar('pow(1.-sat(dot(G,V)),A)', { params: { A: [1, ['#56', 5, 2.4], ['#57', 2, 1], ['#57.4', 5, 1.6]] } }),
    g({ x: [0, 1], a: [1, ['#56', 5, 2.4], ['#57', 2, 1], ['#57.4', 5, 1.6]], curves: [{ f: 'x', color: 'dim', dash: true }, { f: 'pow(x,a)' }], probe: { at: '#57', curve: 1, x: [0.5, ['#59', 0, 0.8], ['#59~0.5', 1, 0.8], ['#59.1', 0.5, 1], ['#59.2', 0.9, 1.4]] }, strip: '#56' }),
    slot(mono('#56.1', 'x · x · x · x · x', { out: '#57' }), mono('#57.3', '0.5 × 0.5 = 0.25', { out: '#59' }), say('0 and 1 stay. The middle gets darker', '0 y 1 no cambian. Lo de en medio se oscurece', '#59', { out: '#59.2' }), say('The bright zone is narrower', 'La zona clara es más estrecha', '#59.2')),
  ] },
  { id: 'pow-try', from: '#60', items: [clip('pow', [['#60', 0], ['#60.1', 'slide'], ['#60.4', 'slide@1']]), say('Small highlights and thin outlines', 'Brillos pequeños y contornos finos', '#62')] },
  { id: 'fract', from: '#63', items: [
    { k: 'text', cls: 's-mono', text: L('fract(x)', 'fract(x)') },
    jar([{ frag: 'return grey(fract(L.y));' }, { at: '#68.2', frag: 'return grey(fract(L.y*4.));' }]),
    slot(
      g({ out: '#68', x: [0, 3], tx: [0, 1, 2, 3], curves: [{ f: 'fract(x)', jump: true, at: '#64' }, { f: 'floor(x)/3', jump: true, at: 9999 }], probe: { at: '#65', x: [2.3, ['#67', 0.3, 0.9], ['#67~0.35', 1.3, 0.9], ['#67~0.6', 2.3, 0.9]] }, strip: '#64.1' }),
      g({ at: '#68', out: '#69', curves: [{ f: 'fract(x)', jump: true, at: '#68', out: '#68.2' }, { f: 'fract(x*4)', jump: true, at: '#68.2' }], strip: true }),
      g({ at: '#69', x: [0, 3], y: [0, 3], ty: [0, 1, 2, 3], tx: [0, 1, 2, 3], curves: [{ f: 'fract(x)', jump: true, at: '#69' }, { f: 'floor(x)', color: 'violet', jump: true, at: '#69' }], probe: { at: '#69.1', curve: 1, x: [2.3, ['#69.2', 2.3, 0.1]] } })),
    slot(say('2.3: the 2 goes, <b>0.3</b> stays', '2.3: se va el 2, queda <b>0.3</b>', '#65', { out: '#67' }), say('0.3, 1.3 and 2.3 give the same', '0.3, 1.3 y 2.3 dan lo mismo', '#67', { out: '#68' }), say('from −1 to 1: two repetitions', 'de −1 a 1: dos repeticiones', '#68', { out: '#68.2' }), say('× 4: <b>eight</b> repetitions', '× 4: <b>ocho</b> repeticiones', '#68.3', { out: '#69' }), say('<span class="s-accent">⟦fract⟧</span>: where inside. <span style="color:#c5a3ff">⟦floor⟧</span>: which one', '<span class="s-accent">⟦fract⟧</span>: en qué punto. <span style="color:#c5a3ff">⟦floor⟧</span>: en cuál', '#69.2')),
  ] },
  { id: 'fract-try', from: '#70', items: [
    slot(clip('fract', [['#70', 0], ['#70.1', 'slide'], ['#70.1~0.5', 'slide@1']], { out: '#72' }), { k: 'plane', w: 76, aspect: 1.7, at: '#72', frag: 'float v=fract(T);vec2 q=vec2((U.x-.5)*1.7,U.y-.5);float d=length(q-vec2(0.,v*.8-.4));return vec3(1.,.3,.55)*exp(-abs(d-.03)*50.)*3.+grey(.07)*step(abs(U.x-.5),.004);' }),
    mono('#72', 'fract(Datos.Time)', { text: L('fract(Data.Time)', 'fract(Datos.Time)') }),
  ] },
  { id: 'sin', from: '#73', items: [
    { k: 'text', cls: 's-mono', text: L('sin(x)', 'sin(x)') },
    jar([{ frag: 'return grey(sin(L.y*9.42));' }, { at: '#78', frag: 'return grey(sin(L.y*9.42)*.5+.5);' }]),
    g({ x: [0, 12.566], tx: [0, 6.283, 12.566], y: [-1, 1], ty: [-1, 0, 1], curves: [{ f: 'fract(x/6.283)', color: 'dim', jump: true, at: '#75', out: '#76', dash: true }, { f: 'sin(x)', at: '#74', color: 'violet', out: '#77' }, { f: 'sin(x)*0.5', at: '#77', color: 'mint', out: '#78', draw: 0.1 }, { f: 'sin(x)*0.5+0.5', at: '#78', draw: 0.1 }], probe: { at: '#80', curve: 3, x: [0, ['#80', 6.283, 2.6, 'lin']] }, strip: '#78' }),
    slot(say('It rises and falls without jumps', 'Sube y baja sin saltos', '#75.1', { out: '#76' }), say('It goes from −1 to 1', 'Va de −1 a 1', '#76', { out: '#77' }), mono('#77', '* 0.5f', { out: '#78' }), mono('#78', '* 0.5f + 0.5f', { out: '#80' }), say('Everything repeats at <b>6.28</b>, two times pi', 'Todo se repite en <b>6.28</b>, dos veces pi', '#80')),
  ] },
  { id: 'sin-try', from: '#81', items: [
    slot(clip('sin', [['#81', 0], ['#81.1', 'slide'], ['#81.1~0.6', 'slide@1']], { out: '#85' }), model('jar', { w: 62, at: '#85', views: [{ frag: 'return grey(smoothstep(.2,.8,fb(L*3.5+T*.15,4)));' }], cap: L('Noise', 'Ruido') })),
    slot(say('Waves, and lights that turn on and off softly', 'Ondas, y luces que se encienden y se apagan suavemente', '#83', { out: '#85' })),
  ] },
  { id: 'choose', from: '#86', items: [
    kick('Which function?', '¿Qué función?'),
    { k: 'rows', cols: '1.5fr 1fr', w: 86, rows: [['two zones with a cut', 'dos zonas con un corte', 'step'], ['one zone turns into the other', 'una zona pasa a la otra', 'smoothstep'], ['bright here, darker far away', 'brilla aquí y se apaga lejos', 'exp(-abs(d))'], ['a narrower bright zone', 'una zona clara más estrecha', 'pow'], ['it repeats and starts again', 'se repite y vuelve a empezar', 'fract'], ['it rises and falls', 'sube y baja sin parar', 'sin']].map(([en, es, f], i) => ({ at: `#87~${i * 0.15}`, c: [L(en, es), f] })) },
  ] },
  { id: 'join', from: '#88', items: [
    kick('Joining two masks', 'Juntar dos máscaras'),
    { k: 'row', items: [tile('#89', CIRC + 'return grey(a);', 'a', 'a'), op('×', '#89.1'), tile('#89~0.6', STR + 'return grey(b);', 'b', 'b')] },
    { k: 'row', items: [op('=', '#89.1~0.6'), { k: 'plane', w: 24, aspect: 1, at: '#89.1~0.6', views: [{ frag: CIRC + STR + 'return grey(a*b);' }, { at: '#92', frag: CIRC + STR + 'return grey((a+b)*.62);' }], cap: [{ at: 0, text: 'a × b' }, { at: '#92', text: 'a + b' }] }] },
    { k: 'rows', cls: 'mono', cols: '1.2fr 1.1fr .8fr', w: 78, at: '#90', head: [L('a = 0.8, b = 0.3', 'a = 0.8, b = 0.3'), '', ''], rows: [{ at: '#91', c: ['a * b', '0.8 × 0.3', '0.24'], hl: [['#91', '#92']] }, { at: '#91.1', c: ['a * 0', '0.8 × 0', '0'], hl: [['#91.1', '#91.2']] }, { at: '#92', c: ['a + b', '0.8 + 0.3', '1.1'], hl: [['#92']] }] },
    slot(say('One mask decides where the other can be seen', 'Una máscara decide dónde se ve la otra', '#91.3', { out: '#92' }), say('More than 1: extra light for a glow', 'Más de 1: luz de más para un resplandor', '#92.1')),
  ] },
  { id: 'example', from: '#93', items: [
    slot({ k: 'word', text: L('Lines that go up, only on the outline', 'Líneas que suben, solo en el contorno'), at: 0 }),
    model('jar', { w: 66, h: 50, spin: 0.15, views: [{ frag: 'return grey(L.y*.18+.3);' }, { at: '#96.1', frag: 'return grey(fract(L.y*4.));' }, { at: '#97.1', frag: 'return grey(fract(L.y*4.-T*.5));' }, { at: '#97.3~0.5', frag: `return grey(${LIN});` }, { at: '#99', frag: 'return grey(dot(G,V));' }, { at: '#99.2', frag: `return grey(${CONT});` }, { at: '#100.1', frag: `return grey(${LIN}*${CONT}*1.6);` }, { at: '#102.1', frag: `return lit(nrm(1.))+vec3(.35,.8,1.)*(${LIN}*${CONT}*7.);` }],
      cap: [{ at: 0, text: '&nbsp;' }, { at: '#96.1', text: 'fract(p.Y * 4f)' }, { at: '#97.1', text: L('fract(p.Y * 4f - Data.Time)', 'fract(p.Y * 4f - Datos.Time)') }, { at: '#97.3~0.5', text: 'pow(…, 8f)' }, { at: '#99', text: L('front', 'frente') }, { at: '#99.2', text: L('pow(1f - front, 2f)', 'pow(1f - frente, 2f)') }, { at: '#100.1', text: L('lines * outline', 'lineas * contorno') }] }),
    slot({ k: 'rows', out: '#99', cls: 'mono', cols: '1fr 1fr', w: 50, at: '#98', rows: [{ at: '#98', c: ['0.5', '0.004'] }, { at: '#98.1', c: ['0.9', '0.43'] }] },
      { k: 'rows', at: '#101', cols: '1.4fr .8fr .3fr .8fr .3fr .9fr', w: 86, rows: [{ at: '#101', c: [L('Outline', 'Contorno'), '0.43', '×', '0.64', '=', '0.28'] }, { at: '#101+1.6', c: [L('Center', 'Centro'), '0.43', '×', '0.01', '=', '0.004'] }] }),
  ] },
  { id: 'input', from: '#103', items: [
    kick('Changing the input', 'Cambiar lo que entra'),
    model('jar', { w: 46, h: 33, spin: 0.12, params: { A: [0, ['#107.1', 0.5, 1.4], ['#108', 0, 0.8], ['#108.2', 0.5, 2.6, 'lin'], ['#109', 0, 1]], B: [8, ['#109.1', 24, 1.6]] }, views: [{ frag: 'return grey(exp(-abs(L.y-A)*B));' }] }),
    g({ a: [0, ['#107.1', 0.5, 1.4], ['#108', 0, 0.8], ['#108.2', 0.5, 2.6, 'lin'], ['#109', 0, 1]], b: [8, ['#109.1', 24, 1.6]], curves: [{ f: 'exp(-abs(x)*8)', color: 'dim', dash: true, at: '#107' }, { f: 'exp(-abs(x-a)*b)', at: '#105' }], lines: [{ x: 'a', at: '#106', color: 'mint', label: L('input = 0', 'entrada = 0') }], probe: { at: '#109.3', curve: 1, x: 0.2 }, strip: '#105' }),
    slot(say('Where is the input 0 now?', '¿Dónde vale 0 la entrada ahora?', '#106.2', { out: '#107' }), mono('#107.1', 'p.Y - 0.5f', { out: '#108' }), mono('#108.1', L('p.Y - Data.Time', 'p.Y - Datos.Time'), { out: '#109' }), mono('#109.1', 'p.Y * 3f')),
  ] },
  { id: 'wave', from: '#110', items: [
    kick('Making it wavy', 'Ondularla'),
    { k: 'plane', w: 84, h: 44, aspect: 1.5, glow: 0, params: { A: [0, ['#110.1', 1, 1.8]], B: [0, ['#112', 1, 0.5], ['#113', 2, 0.5], ['#114', 3, 0.5], ['#115', 0, 0.5]] }, frag: `vec2 p=vec2(U.x*2.-1.,(U.y*2.-1.)*.7);float s=sin(p.x*10.),e=p.y+s*.1*A,m=exp(-abs(e)*14.);vec3 c=vec3(m);
float q=B<1.5?0.:B<2.5?1.:-1.,on=step(.5,B);for(int i=-3;i<=3;i++){float x=(B<1.5?float(i)*.31416:(B<2.5?.15708:-.15708)+float(i)*.62832),d=length(p-vec2(x,-.1*q*A));c=mix(c,vec3(.38,.94,.82),on*smoothstep(.026,.018,d));}c+=vec3(.12)*step(abs(p.y),.0035);return raw(c);` },
    mono('#110.1', 'p.Y + sin(p.X * 10f) * 0.1f'),
    { k: 'rows', cols: '1fr 1.3fr', w: 78, rows: [{ at: '#112', c: ['⟦sin⟧ = 0', L('band at height 0', 'franja en la altura 0')], hl: [['#112', '#113']] }, { at: '#113', c: ['⟦sin⟧ = 1', L('band at −0.1', 'franja en −0.1')], hl: [['#113', '#114']] }, { at: '#114', c: ['⟦sin⟧ = −1', L('band at 0.1', 'franja en 0.1')], hl: [['#114', '#115']] }] },
  ] },
  { id: 'warp', from: '#116', items: [
    kick('A simple shape with a warped input', 'Una forma sencilla con la entrada deformada'),
    { k: 'row', items: [{ k: 'plane', w: 38, aspect: 1, at: '#116.1', frag: 'float w=smoothstep(1.,3.5,T);vec2 p=U*3.;p+=(vec2(fb(vec3(p,T*.2),3),fb(vec3(p+5.,T*.2),3))-.5)*1.8*w;return grey(exp(-abs(fract(p.y)-.5)*16.));' }, model('sword', { w: 42, at: '#116.2', layers: [{ fx: 'veins', params: { A: 1 } }] })] },
    { k: 'row', items: [say('a line, warped', 'una línea deformada', '#116.1'), { k: 'arrow', at: '#116.2' }, say('veins of energy', 'venas de energía', '#116.2')] },
  ] },
  { id: 'sum', from: '#117', items: [
    kick('Summary', 'Resumen'),
    { k: 'rows', cols: '2em 1fr', w: 84, rows: [{ at: '#118', c: ['1', L('A number goes in, a number comes out, in every pixel', 'Entra un número y sale otro, en cada pixel')] }, { at: '#119', c: ['2', L('Say what you want to see: that chooses the function', 'Di lo que quieres ver: eso elige la función')] }, { at: '#120', c: ['3', L('Join shapes with an operation', 'Junta formas con una operación')] }, { at: '#121', c: ['4', L('Change the input to move or warp', 'Cambia la entrada para mover o deformar')] }] },
  ] },
  { id: 'try', from: '#122', items: [
    kick('Challenges', 'Retos'),
    model('jar', { w: 70, h: 54, spin: 0, cam: { yaw: 0.15 }, lib: 'const vec3 q=vec3(0.,.3,.5);float st(){return .5+.5*sin(L.y*30.);}float ri(float r){return exp(-abs(length(L-q)-r)*30.);}', views: [{ frag: 'return grey(L.y*.18+.3);' }, { at: '#124', frag: 'return grey(exp(-abs(L.y-(fract(T*.4)*2.-1.))*14.));' }, { at: '#125', frag: 'return grey(ri(.35));' }, { at: '#126', frag: 'return grey(ri(fract(T*.5)*1.1));' }, { at: '#127', frag: 'return grey(exp(-abs(L.y+L.x)*12.));' }, { at: '#128', frag: 'float k=mod(T,4.5),r=ri(.35);return grey(k<1.5?r*st():k<3.?max(r,st()*.6):st()*(1.-r));' }],
      cap: [{ at: 0, text: '&nbsp;' }, { at: '#124', text: L('A band that starts again', 'Una franja que vuelve a empezar') }, { at: '#125', text: L('A ring', 'Un anillo') }, { at: '#126', text: L('A ring that grows', 'Un anillo que crece') }, { at: '#127', text: L('Diagonal bands', 'Franjas inclinadas') }, { at: '#128', text: L('Ring and bands, three ways', 'Anillo y franjas, de tres maneras') }] }),
  ] },
];
