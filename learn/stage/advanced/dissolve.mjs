// Stage of "Disappear and appear": the subtraction with a limit, the hot edge, and the same idea with the height.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const dr = (fx, x = {}) => model('dragon', { w: 70, h: 50, spin: 0.15, views: [{ fx }], params: { A: { wave: [0.1, 0.8, 6], at: 0 } }, ...x });
const BAND = 'float r=fb(vec3(U*vec2(7.,3.5),1.),4)-mix(.15,.85,A);';
export default [
  { id: 'goal', from: '#0', items: [
    kick('Disappear and appear', 'Desaparecer y aparecer'),
    { k: 'row', items: [dr('dissolve', { w: 40, h: 40, at: '#2', cap: L('it comes apart', 'se deshace') }), dr('materialize', { w: 40, h: 40, at: '#2~0.6', cap: L('it appears', 'aparece') })] },
    say('The player understands what happened', 'El jugador entiende qué ha pasado', '#3.1'),
  ] },
  { id: 'five', from: '#4', items: [
    kick('Dissolve', 'Disolver'),
    dr('dissolve', { w: 54, h: 34 }),
    { k: 'rows', cols: '1fr 1.6fr', w: 86, rows: [{ at: '#5', c: [L('See', 'Ver'), L('holes that grow, with a hot edge', 'agujeros que crecen, con borde encendido')], hl: [['#5', '#6']] }, { at: '#6', c: [L('Depends on', 'Depende de'), L('an irregular drawing, the progress', 'un dibujo irregular y el avance')], hl: [['#6', '#7']] }, { at: '#7', c: [L('Data', 'Dato'), L('noise, Progress', 'ruido, Avance')], hl: [['#7', '#8']] }, { at: '#8', c: [L('Function', 'Función'), L('noise < limit', 'ruido < limite')], hl: [['#8', '#9']] }, { at: '#9', c: [L('Use', 'Uso'), 'discard()'], hl: [['#9', '#10']] }] },
  ] },
  { id: 'subtract', from: '#10', items: [
    mono('#10', L('remains = noise - limit', 'resto = ruido - limite')),
    { k: 'plane', w: 84, h: 27, aspect: 2, params: { A: [0.35, ['#11.1', 0.55, 2]], B: [0, ['#10~0.5', 1, 0.8]], C: [0, ['#11.2', 1, 0.8]] }, frag: `${BAND}float n=fb(vec3(U*vec2(7.,3.5),1.),4);vec3 c=vec3(smoothstep(.15,.85,n));c=mix(c,mix(vec3(.03,.03,.05),vec3(.3),step(0.,r)),B);c=mix(c,vec3(1.,.48,.7),step(0.,r)*(1.-smoothstep(0.,.05,r))*C);return raw(c);` },
    { k: 'graph', w: 84, h: 26, aspect: 2.1, at: '#11', x: [0, 1], tx: [0, 1], y: [-0.5, 0.5], ty: [-0.5, 0, 0.5], curves: [{ f: '0.28*sin(x*9)+0.14*sin(x*23+1)-0.05', at: '#11' }], probe: { at: '#11.1', x: [0.5, ['#11.1', 0.52, 1], ['#11.2', 0.34, 1.4]] } },
    { k: 'rows', cols: '1.2fr 1fr', w: 76, rows: [{ at: '#11.1', c: [L('negative', 'negativo'), L('erased', 'borrado')], hl: [['#11.1', '#11.2']] }, { at: '#11.2', c: [L('positive and small', 'positivo y pequeño'), L('hot edge', 'borde encendido')], hl: [['#11.2', '#12']] }] },
    say('Which side you are on, and how far from the edge', 'En qué lado estás y a qué distancia del borde', '#12.1'),
  ] },
  { id: 'code', from: '#13', items: [
    { k: 'code', type: '#13', cls: 's-small', cps: 80, code: L(cs('Dissolve.cs', 'float limit = mix(0.15f, 0.85f, Settings.Progress);\nfloat remains = Noise.Layers(p, 4) - limit;\nfloat edge = 1f - smoothstep(0f, 0.05f, remains);\nvec3 light = Illuminate(…)\n    + Settings.EdgeColor * (edge * edge * 12f);\nif (remains < 0f) discard();'), cs('Disolver.cs', 'float limite = mix(0.15f, 0.85f, Ajustes.Avance);\nfloat resto = Ruido.Capas(p, 4) - limite;\nfloat borde = 1f - smoothstep(0f, 0.05f, resto);\nvec3 luz = Iluminar(…)\n    + Ajustes.ColorBorde * (borde * borde * 12f);\nif (resto < 0f) discard();')), hl: [{ at: '#14', until: '#15', lines: [0] }, { at: '#15', until: '#16', lines: [5] }, { at: '#16', lines: [4] }] },
    dr('dissolve', { w: 60, h: 36, at: '#14', params: { A: [0, ['#14', 1, 5], ['#15', 0.5, 1.2]] } }),
    slot(say('The noise almost never reaches 0 or 1', 'El ruido casi nunca llega a 0 ni a 1', '#14', { out: '#15' }), say('No color and no depth: you see what is behind', 'Ni color ni profundidad: se ve lo que hay detrás', '#15.1', { out: '#16' }), say('12 times the light: Glow spreads it', '12 veces la luz: Resplandor la extiende', '#16')),
  ] },
  { id: 'see', from: '#17', items: [clip('dissolve', [['#18', 'choose'], ['#18~0.5', 'Model'], ['#19', 'plus'], ['#20', 'pick'], ['#21', 'Uniforms']])] },
  { id: 'materialize', from: '#24', items: [
    kick('Two different answers', 'Dos respuestas distintas'),
    dr('materialize', { w: 60, h: 38, params: { A: { loop: [0.12, 1, 6], at: 0 } } }),
    { k: 'rows', cols: '1fr 1.6fr', w: 86, rows: [{ at: '#26', c: [L('Depends on', 'Depende de'), L('height + noise: from the bottom up', 'altura + ruido: de abajo arriba')], hl: [['#26', '#27']] }, { at: '#27', c: [L('Use', 'Uso'), L('light, and vertices that swell', 'luz, y vértices que se inflan')], hl: [['#27', '#28']] }] },
    { k: 'row', at: '#28', items: [model('dragon', { w: 32, h: 22, at: '#28.1', spin: 0.15, params: { A: 0.5 }, lib: 'float en(vec3 p){float a=mix(-1.3,1.3,A);return smoothstep(a-.3,a+.3,p.y+(fb(p*3.,3)-.5)*.4);}', views: [{ frag: 'return grey(en(L));' }] }), { k: 'text', text: L('0 formed · 1 nothing yet', '0 formada · 1 todavía nada'), at: '#28.1' }] },
  ] },
  { id: 'both', from: '#29', items: [
    slot({ k: 'flow', out: '#31', aspect: 1.6, h: 40, at: '#30', nodes: [{ id: 'e', x: 50, y: 18, at: '#30', cls: 'accent', t: L('Energy(p)', 'Energia(p)') }, { id: 'v', x: 24, y: 78, at: '#30', cls: 's-mono', t: 'Vertex', sub: L('swells', 'infla') }, { id: 'f', x: 76, y: 78, at: '#30', cls: 's-mono', t: 'Fragment', sub: L('lights and erases', 'ilumina y borra') }], edges: [{ a: 'e', b: 'v', at: '#30.1~0.4' }, { a: 'e', b: 'f', at: '#30.1~0.4', dot: 'pink' }] }, clip('materialize', [['#31', 'choose'], ['#31.1~0.1', 'Model'], ['#31.1~0.4', 'plus'], ['#31.1~0.8', 'slide']], { at: '#31' })),
  ] },
  { id: 'game', from: '#34', items: [
    kick('Challenges', 'Retos'),
    slot(dr('dissolve', { views: [{ frag: 'float r=(fb(L*3.5,4)-.5)*.7+length(L-vec3(0.,.3,.5))-A*2.2;if(r<0.)discard;float c=1.-smoothstep(0.,.07,r);return lit(nrm(1.))+vec3(1.,.35,.05)*(c*c*12.);' }], out: '#37' }),
      { k: 'plane', w: 74, h: 50, aspect: 1.4, at: '#37', out: '#38', params: { A: { loop: [0, 1.1, 7], at: 0 } }, frag: 'float r=fb(vec3(U*5.,1.),4)*.6+U.x*.9-A*1.3-.1;if(r<0.)return vec3(.004);vec3 p=vec3(.75,.62,.42)*(.55+.1*sn(vec3(U*90.,1.)));vec3 c=mix(vec3(.01),p,smoothstep(.06,.16,r));return c+vec3(1.,.28,.02)*4.*exp(-abs(r-.04)*60.)+vec3(1.,.8,.2)*4.*exp(-r*160.);' },
      dr('dissolve', { at: '#38', views: [{ frag: 'float r=az(floor(L*16.)+.5)*.8+.1-mix(.05,.95,A);if(r<0.)discard;float c=1.-smoothstep(0.,.08,r);return lit(nrm(1.))+vec3(.1,.7,1.)*(c*c*6.);' }] })),
    slot(say('It starts where the hit landed', 'Empieza donde cayó el golpe', '#36', { out: '#37' }), say('Paper: yellow, orange, black', 'Papel: amarillo, naranja, negro', '#37', { out: '#38' }), say('Squares: round the position', 'Cuadrados: redondear la posición', '#38')),
  ] },
];
