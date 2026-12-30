// Stage of "Advanced shaders": what the reader will build, and the way of thinking the chapters follow.
import { L, kick, say, slot, row, model } from '../../lib/stage-kit.mjs';
const PULSE = { use: 'veins', frag: 'float g=lines(warp(L*3.,T*.7)+vec3(0.,-T*.7,0.),26.);return vec3(.2,.5,1.)*g*2.+vec3(.01);' };
const STRIPE = { frag: 'return vec3(.75,.3,1.)*pow(fract(L.y*.5-T*.45),6.)*2.+vec3(.01);' };
export default [
  { id: 'models', from: '#0', items: [
    slot(
      { k: 'title', text: L('Advanced shaders', 'Shaders avanzados'), out: '#2.1' },
      { k: 'row', at: '#2.1', items: [
        model('dragon', { w: 25, at: '#2.1', layers: [{ fx: 'aura', params: { A: [0, ['#2.2~0.5', 0.4, 1.6]] } }, { fx: 'veins', params: { A: [0, ['#2.2~0.5', 0.6, 1.6]] } }] }),
        model('sword', { w: 25, at: '#2.1~0.4', layers: [{ fx: 'aura', params: { A: [0, ['#2.3~0.5', 1, 1.6]] } }, { fx: 'veins', params: { A: [0, ['#2.3~0.5', 1, 1.6]] } }] }),
        model('jar', { w: 25, at: '#2.1~0.8', layers: [{ fx: 'galaxy', params: { A: [0, ['#2.3~0.5', 0.62, 1.8]] } }] }),
      ] },
    ),
  ] },
  { id: 'goal', from: '#4', items: [
    { k: 'word', text: L('The goal: inventing your own effects', 'La meta: inventar tus propios efectos') },
    { k: 'rows', cols: '1fr 1.2fr', w: 74, rows: [
      { at: '#4.2', c: [L('Copying an effect', 'Copiar un efecto'), L('is useful once', 'te sirve una vez')] },
      { at: '#4.3', c: [L('Knowing how to reason', 'Saber razonar'), L('is always useful', 'te sirve siempre')], hl: [['#4.3']] } ] },
    { k: 'flow', aspect: 1.35, h: 50, nodes: [
      { id: 'i', x: 50, y: 9, at: '#4.4', t: L('A sword full of power', 'Una espada cargada de poder') },
      { id: 'a', x: 18, y: 45, w: 26, at: '#4.4~0.2', item: model('sword', { views: [PULSE], use: 'veins', spin: 0.3 }) },
      { id: 'b', x: 50, y: 45, w: 26, at: '#4.4~0.28', item: model('sword', { views: [STRIPE], spin: 0.3 }) },
      { id: 'c', x: 82, y: 45, w: 26, at: '#4.4~0.36', item: model('sword', { layers: [{ fx: 'aura', params: { A: 1 } }, { fx: 'real' }], spin: 0.3 }) },
      { id: 'r', x: 50, y: 84, w: 30, at: '#4.4~0.8', item: model('sword', { layers: [{ fx: 'aura', params: { A: 1 } }, { fx: 'veins', params: { A: 1 } }], spin: 0.3 }) },
    ], edges: [{ a: 'i', b: 'a', at: '#4.4~0.2' }, { a: 'i', b: 'b', at: '#4.4~0.28' }, { a: 'i', b: 'c', at: '#4.4~0.36' }, { a: 'a', b: 'r', at: '#4.4~0.75', color: 'mint' }, { a: 'b', b: 'r', at: '#4.4~0.75', color: 'mint' }, { a: 'c', b: 'r', at: '#4.4~0.75', color: 'mint' }] },
  ] },
  { id: 'learn', from: '#5', items: [
    kick('What you will learn', 'Qué vas a aprender'),
    slot(
      { k: 'rows', cols: '2em 1fr', w: 74, at: '#6', out: '#7', step: 0.2, rows: [['1', 'What do I want to see?', '¿Qué quiero ver?'], ['2', 'What does it depend on?', '¿De qué depende?'], ['3', 'Which data gives me that?', '¿Qué dato me da eso?'], ['4', 'Which function makes the mask?', '¿Qué función hace la máscara?'], ['5', 'What do I do with the mask?', '¿Qué hago con la máscara?']].map(([n, en, es], i) => ({ at: `#6~${0.15 * i}`, c: [n, L(en, es)] })) },
      { k: 'graph', at: '#7', out: '#8', x: [-1, 1], h: 50, curves: [{ f: 'step(0.2,x)', color: 'pink', at: '#7', out: '#7~0.3' }, { f: 'exp(-abs(x)*4)', color: 'violet', at: '#7~0.3', out: '#7~0.6' }, { f: 'fract(x*4)', jump: true, color: 'mint', at: '#7~0.6' }], strip: true },
      model('jar', { at: '#8', out: '#9', w: 56, views: [{ frag: 'return raw(texture(tCol,U).rgb);' }, { at: '#8~0.25', frag: 'return raw(texture(tNor,U).rgb);' }, { at: '#8~0.45', frag: 'return raw(vec3(0.,rough(),metal()));' }, { at: '#8~0.65', fx: 'real' }] }),
      model('dragon', { at: '#9', out: '#10', w: 62, layers: [
        { fx: 'hit', params: { A: { loop: [0, 1, 1.6], at: '#9' }, B: 0.1, C: 1 }, out: '#9~0.3', d: 0.3 },
        { fx: 'dissolve', params: { A: [0, ['#9~0.32', 0.75, 1.6]] }, at: '#9~0.3', out: '#9~0.46', d: 0.3 },
        { fx: 'ice', params: { A: [0, ['#9~0.46', 1, 1.4]] }, at: '#9~0.46', out: '#9~0.6', d: 0.3 },
        { fx: 'real', at: '#9~0.6', out: '#9~0.8', d: 0.3 }, { fx: 'shield', params: { A: [0, ['#9~0.7', 1, 1.4, 'lin']], B: [0, ['#9~0.58', 1, 0.8]] }, at: '#9~0.58', out: '#9~0.8', d: 0.3 },
        { fx: 'galaxy', params: { A: 0.6 }, at: '#9~0.8', d: 0.3 } ] }),
      model('quad', { at: '#10', out: '#11', w: 60, spin: 0, layers: [{ fx: 'particle', params: { B: { loop: [0, 1, 1.4], at: '#10' } }, out: '#10~0.55', d: 0.3 }, { fx: 'rise', params: { A: [0, ['#10~0.55', 1, 1.4]] }, at: '#10~0.55' }] }),
      model('sword', { at: '#11', w: 80, aspect: 1.2, cam: { pitch: 0.32, dist: 6.5, y: -0.1 }, layers: [{ fx: 'seal', params: { A: [0, ['#11', 1, 1]] } }, { fx: 'aura', params: { A: 1 }, at: '#11~0.3' }, { fx: 'veins', params: { A: 1 } }, { fx: 'rise', params: { A: [0, ['#11~0.5', 0.6, 1]] } }] }),
    ),
  ] },
  { id: 'game', from: '#12', items: [
    kick('In a game', 'En un juego'),
    model('dragon', { w: 60, layers: [{ fx: 'materialize', params: { A: [1, ['#12.1', 0, 2.2], ['#12.1~0.6', 1, 2.4]] } }] }),
    { k: 'dial', at: '#12.1', label: L('Progress', 'Avance'), v: [1, ['#12.1', 0, 2.2], ['#12.1~0.6', 1, 2.4]] },
    say('The game changes this value', 'El juego cambia este valor', '#12.1~0.5'),
  ] },
  { id: 'method', from: '#13', items: [
    kick('How the chapters are written', 'Cómo están escritos los capítulos'),
    { k: 'flow', aspect: 1.15, h: 66, nodes: [
      { id: 'g', x: 50, y: 8, at: '#14.0', t: L('What I want to achieve', 'Lo que quiero conseguir'), hl: [['#14.1', '#14.3']], ok: '#14.5~0.85' },
      { id: 'a', x: 25, y: 44, at: '#14.3', t: L('Small piece', 'Pieza pequeña'), ok: '#14.5~0.4' },
      { id: 'b', x: 74, y: 44, at: '#14.3~0.4', t: L('Big piece', 'Pieza grande'), hl: [['#14.4', '#14.5']], ok: '#14.5~0.7' },
      { id: 'c', x: 50, y: 84, at: '#14.4~0.6', t: L('Small piece', 'Pieza pequeña'), ok: '#14.5~0.5' },
      { id: 'd', x: 82, y: 84, at: '#14.4~0.75', t: L('Small piece', 'Pieza pequeña'), ok: '#14.5~0.58' },
    ], edges: [{ a: 'g', b: 'a', at: '#14.3' }, { a: 'g', b: 'b', at: '#14.3~0.4', label: L('What do I need?', '¿Qué necesito?'), lx: 60 }, { a: 'b', b: 'c', at: '#14.4~0.6' }, { a: 'b', b: 'd', at: '#14.4~0.75' }].map((e) => ({ ...e, run: false })) },
    slot(say('Written, and back up', 'Escrita, y volvemos atrás', '#14.5~0.5', { out: '#15' }), say('The same order works for your own ideas', 'El mismo orden sirve para tus propias ideas', '#15', { out: '#16' }), say('<b>Challenges:</b> you combine the pieces', '<b>Retos:</b> tú combinas las piezas', '#16')),
  ] },
  { id: 'before', from: '#17', items: [
    kick('What you need to know first', 'Qué necesitas saber antes'),
    { k: 'word', text: 'Get Started', at: '#18' },
    { k: 'rows', cols: '1fr 1.5fr', w: 80, rows: [
      { at: '#18.1', c: ['Shader', L('a program that runs on the GPU', 'un programa que se ejecuta en la GPU')] },
      { at: '#18.1~0.25', c: ['Vertex, Fragment', L('places each vertex, gives each pixel its color', 'coloca cada vértice, da color a cada pixel')] },
      { at: '#18.1~0.5', c: ['UV', L('a place on the texture, from 0 to 1', 'un lugar de la textura, de 0 a 1')] },
      { at: '#18.1~0.75', c: ['⟦mix⟧, ⟦clamp⟧, ⟦smoothstep⟧', L('mix, limit, change little by little', 'mezclar, limitar, cambiar poco a poco')] } ] },
  ] },
];
