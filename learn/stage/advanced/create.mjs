// Stage of "Create your own effect": from the sentence of the game to the pieces, the progress with its calculation, piece by piece, and the ideas.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const PRE = 'float h=froz(L);vec3 n=nrm(mix(1.,.4,h)),m=lit(n),c=vec3(.35,.75,1.);float g=pow(1.-abs(fb(L*5.,4)*2.-1.),14.),k=pow(1.-sat(dot(n,V)),2.5),b=pow(max(dot(n,normalize(Lt+V)),0.),90.),e=sat(n.y)*smoothstep(.35,.7,fb(L*12.,3));';
const ST = ['return mix(m,m*c*.6+c*.06,h);', 'return mix(m,m*c*.6+c*(.06+k*1.1),h);', 'return mix(m,m*c*.6+c*(.06+k*1.1+g*.5),h);', 'return mix(m,m*c*.6+c*(.06+k*1.1+g*.5)+vec3(e*.45),h);', 'return mix(m,m*c*.6+c*(.06+k*1.1+g*.5)+vec3(b*2.5+e*.45),h);'];
const LIB = 'float froz(vec3 p){float l=A*1.5-.25;return 1.-smoothstep(l-.04,l+.04,p.y*.5+.5+(fb(p*4.,4)-.5)*.45);}';
const sw = (views, x = {}) => model('sword', { w: 60, h: 42, spin: 0.15, lib: LIB, params: { A: 1 }, views, ...x });
const ice = (x = {}) => model('sword', { w: 74, h: 54, spin: 0.15, layers: [{ fx: 'ice', params: { A: { wave: [0, 1, 7], at: 0 } } }], ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('Create your own effect', 'Crea tu propio efecto'), ice(),
    say('What matters is the order of the decisions', 'Importa el orden de las decisiones', '#2.2'),
  ] },
  { id: 'game', from: '#3', items: [
    kick('1. Start with the game', '1. Empieza por el juego'),
    { k: 'word', cls: 'dim', text: L('“I want to use noise”', '«Quiero usar ruido»'), at: '#4', strike: '#4.1' },
    { k: 'word', text: L('“This object is frozen<br>and cannot be used”', '«Este objeto está congelado<br>y no se puede usar»'), at: '#5' },
    ice({ w: 60, h: 40, at: '#5', layers: [{ fx: 'ice', params: { A: [0, ['#5', 1, 3]] } }] }),
    say('If the player does not understand it, the effect fails', 'Si el jugador no lo entiende, el efecto falla', '#6.1'),
  ] },
  { id: 'look', from: '#7', items: [
    kick('2. Observe', '2. Observa'),
    sw([{ fx: 'real' }, ...ST.slice(0, 4).map((s, i) => ({ at: ['#9', '#10', '#11', '#12'][i], frag: PRE + s })), { at: '#14', frag: PRE + ST[4] }], { h: 40 }),
    { k: 'rows', cols: '2em 1fr', w: 74, rows: [['bluish and light', 'azulado y claro'], ['the outline shines', 'el borde brilla'], ['white cracks', 'grietas blancas'], ['frost on top', 'escarcha encima'], ['icicles below', 'carámbanos debajo'], ['strong small reflections', 'reflejos pequeños y fuertes']].map(([en, es], i) => ({ at: `#${9 + i}`, c: [String(i + 1), L(en, es)], hl: [[`#${9 + i}`, `#${10 + i}`]] })) },
  ] },
  { id: 'ask', from: '#16', items: [
    kick('3. Each sentence, a known piece', '3. Cada frase, una pieza conocida'),
    { k: 'rows', cols: '1fr 1.5fr', w: 88, rows: [['blue', 'azul', 'mix(color, blue, ice)', 'mix(color, azul, hielo)'], ['outline', 'borde', 'pow(1 - front, 2.5)', 'pow(1 - frente, 2.5)'], ['cracks', 'grietas', '1 - abs(noise * 2 - 1)', '1 - abs(ruido * 2 - 1)'], ['frost', 'escarcha', 'n.Y × noise', 'n.Y × ruido'], ['icicles', 'carámbanos', 'move vertices down', 'mover vértices abajo'], ['reflections', 'reflejos', 'pow(dot(n, h), 90)', 'pow(dot(n, h), 90)']].map(([en, es, f, g], i) => ({ at: `#16+${1 + i * 0.7}`, c: [L(en, es), L(f, g)] })) },
    { k: 'word', text: L('The new thing is the <span class="s-accent">combination</span>', 'Lo nuevo es la <span class="s-accent">combinación</span>'), at: '#17.1' },
  ] },
  { id: 'progress', from: '#18', items: [
    kick('4. What the game controls', '4. Qué controla el juego'),
    sw([{ frag: 'float y=L.y*.5+.5,l=A;return grey(1.-smoothstep(l-.01,l+.01,y));' }, { at: '#20.1', frag: 'return grey(froz(L));' }], { h: 36, params: { A: [0.5, ['#21.2', 0, 1.2], ['#21.3', 1, 1.6], ['#22', 0.5, 1]] } }),
    { k: 'plane', w: 84, h: 20, aspect: 3.4, at: '#21', params: { A: [0, ['#21.2', 0, 0.5], ['#21.3', 1, 1.6], ['#21.4', 0.5, 1]] }, frag: 'float x=mix(-.4,1.4,U.x),l=A*1.5-.25;vec3 c=vec3(.03,.028,.045);float y=abs(U.y-.5);c+=vec3(.2,.19,.27)*step(y,.2)*step(-.22,x)*step(x,1.22);c+=vec3(.25,.24,.32)*step(y,.2)*step(0.,x)*step(x,1.);c=mix(c,vec3(.35,.75,1.),.55*step(x,l)*step(y,.2)*step(-.22,x)*step(x,1.22));c=mix(c,vec3(1.,.48,.7),step(abs(x-l),.008)*step(y,.4));return raw(c);' },
    slot(say('From the ground: something is freezing it', 'Desde el suelo: algo lo está congelando', '#19.3', { out: '#20' }), say('Height + noise', 'Altura + ruido', '#20.1', { out: '#21' }), { k: 'rows', at: '#21.2', cls: 'mono', cols: '1fr 1.4fr', w: 74, rows: [{ at: '#21.2', c: ['0', L('limit -0.25: nothing', 'límite -0.25: nada')] }, { at: '#21.3', c: ['1', L('limit 1.25: everything', 'límite 1.25: todo')] }] }),
    mono('#21.4', '1.5f * A - 0.25f', { text: L('Progress * 1.5f - 0.25f', 'Avance * 1.5f - 0.25f') }),
  ] },
  { id: 'build', from: '#23', items: [
    kick('5. One piece at a time', '5. Una pieza cada vez'),
    sw([{ frag: 'return grey(froz(L));' }, { at: '#24.2', frag: PRE + ST[0] }, { at: '#24.3', frag: PRE + ST[1] }, { at: '#24.3~0.5', frag: PRE + ST[2] }, { at: '#24.4', frag: PRE + ST[4] }], { h: 44, params: { A: 0.6 } }),
    { k: 'rows', cols: '2em 1fr', w: 66, rows: [{ at: '#24.1', c: ['1', L('the mask, in gray', 'la máscara, en gris')] }, { at: '#24.2', c: ['2', L('the color', 'el color')] }, { at: '#24.3', c: ['3', L('one piece, and look', 'una pieza, y míralo')] }, { at: '#24.3~0.5', c: ['4', L('another piece', 'otra pieza')] }] },
    say('Six at once: you will not know which one fails', 'Seis a la vez: no sabrás cuál falla', '#24.4'),
  ] },
  { id: 'edge', from: '#25', items: [
    { k: 'code', at: '#25', type: '#25', cls: 's-small', code: L(cs('Ice.cs', 'light += color * (ice * (1f - ice) * 10f);'), cs('Hielo.cs', 'luz += color * (hielo * (1f - hielo) * 10f);')) },
    { k: 'graph', w: 84, h: 27, aspect: 2.2, at: '#27', x: [0, 1], curves: [{ f: '1-smooth(0.35,0.65,x)', at: '#27', color: 'violet' }, { f: '4*smooth(0.35,0.65,x)*(1-smooth(0.35,0.65,x))', at: '#27.1' }], probe: { at: '#27.1', curve: 1, x: [0.1, ['#27.1', 0.5, 3]] } },
    { k: 'row', items: [sw([{ frag: 'return grey(froz(L));' }], { w: 34, h: 24, at: '#27', params: { A: 0.55 }, cap: L('mask', 'máscara') }), sw([{ frag: 'float h=froz(L);return grey(h*(1.-h)*4.);' }], { w: 34, h: 24, at: '#27.1', params: { A: 0.55 }, cap: L('its edge', 'su borde') })] },
    say('The edge of any mask', 'El borde de cualquier máscara', '#27.2'),
  ] },
  { id: 'see', from: '#28', items: [clip('ice', [['#28', 'choose'], ['#28~0.35', 'Model'], ['#28~0.5', 'plus'], ['#28~0.7', 'pick'], ['#28~0.85', 'slide']])] },
  { id: 'remove', from: '#31', items: [
    kick('6. Remove', '6. Quita'),
    sw([4, 3, 2, 1, 4].map((i, n) => ({ ...(n && { at: `#32~${n * 0.18}` }), frag: PRE + ST[i] })), { h: 50 }),
    say('No difference? Delete it', '¿No se nota la diferencia? Bórrala', '#32.1'),
  ] },
  { id: 'stuck', from: '#33', items: [
    kick('When you do not know how', 'Cuando no sepas cómo'),
    slot({ k: 'plane', w: 76, h: 30, aspect: 2.2, at: '#35', out: '#38', frag: 'vec3 p=vec3(U*vec2(6.,3.),T*.06);float n=fb(p,4),l=pow(1.-abs(fb(p*1.3+3.,4)*2.-1.),20.);return vec3(.035,.018,.015)*(.5+n)+vec3(1.,.2,.02)*l*1.6;', cap: L('lava', 'lava') }, { k: 'row', at: '#38', items: [{ k: 'model', geo: 'dragon', w: 38, h: 30, cam: { dist: 5.6 }, layers: [{ fx: 'real' }, { fx: 'shield', params: { A: { loop: [0.02, 1, 2.4], at: 0 }, B: 1 } }], cap: L('shield: a ring', 'escudo: un anillo') }, { k: 'model', geo: 'dragon', w: 38, h: 30, params: { A: { loop: [0, 1, 1.8], at: 0 }, B: 0.12, C: 1 }, views: [{ frag: "vec3 n=nrm(1.);float r=1.-A,d=length(L-vec3(0.,.3,.5)),a=exp(-abs(d-A*2.2)*9.);return lit(n)+vec3(1.,.25,.1)*(a*7.*r);" }], cap: L('hit: a ring', 'golpe: un anillo') }] }),
    { k: 'rows', cols: '2em 1fr', w: 86, rows: [['#35', 'Can I say it with a simpler sentence?', '¿Puedo decirlo con una frase más sencilla?'], ['#36', 'Which number is different?', '¿Qué número lo distingue?'], ['#37', 'Do I have that value?', '¿Tengo ese dato?'], ['#38', 'Does it look like something I already did?', '¿Se parece a algo que ya hice?'], ['#39', 'Can I change the input?', '¿Puedo cambiar la entrada?']].map(([at, en, es], i) => ({ at, c: [String(i + 1), L(en, es)], hl: [[at, `#${36 + i}`]] })) },
  ] },
  { id: 'end', from: '#40', items: [
    kick('What you take with you', 'Lo que te llevas'),
    { k: 'row', items: [model('dragon', { w: 25, h: 24, views: [{ fx: 'materialize' }], params: { A: { wave: [0.1, 1, 6], at: 0 } } }), model('sword', { w: 25, h: 24, layers: [{ fx: 'aura', params: { A: 0.8 } }, { fx: 'veins', params: { A: 1 } }] }), model('jar', { w: 25, h: 24, views: [{ fx: 'galaxy' }], params: { A: 0.8 } })] },
    { k: 'rows', cols: '2em 1fr', w: 86, rows: [{ at: '#43', c: ['1', L('Find the number that gives the answer', 'Encuentra el número que da la respuesta')] }, { at: '#44', c: ['2', L('Almost everything is masks from 0 to 1', 'Casi todo son máscaras entre 0 y 1')] }, { at: '#45', c: ['3', L('A difficult effect is a list of easy ones', 'Un efecto difícil es una lista de fáciles')] }, { at: '#46', c: ['4', L('The common part, in base classes', 'Lo común, en clases base')] }, { at: '#47', c: ['5', L('If it fails, show the number', 'Si falla, muestra el número')] }] },
    { k: 'word', text: L('Five questions, and the mask in gray', 'Cinco preguntas, y la máscara en gris'), at: '#48' },
  ] },
];
