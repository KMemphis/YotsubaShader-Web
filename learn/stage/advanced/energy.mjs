// Stage of "Energy and aura": veins (lines and warp), the pulse, the masks joined, and the shells that make the flames.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const FULL = [{ fx: 'aura', params: { A: 0.8 } }, { fx: 'veins', params: { A: 1 } }];
const sw = (x = {}) => model('sword', { w: 74, h: 54, spin: 0.15, layers: FULL, ...x });
const PU = 'pow(fract(L.y*.5-T*.45),6.)', GR = 'float t=T*.7;float g=lines(warp(L*3.,t)+vec3(0.,-t,0.),26.);';
const v = (frag, x = {}) => model('sword', { w: 25, aspect: 0.72, h: 32, use: 'veins', spin: 0.15, cam: { dist: 4 }, views: [{ frag }], ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('Energy and aura', 'Energía y aura'),
    model('sword', { w: 80, h: 58, spin: 0.15, layers: [{ fx: 'aura', at: '#2', params: { A: 0.8 } }, { fx: 'veins', params: { A: [0, ['#1', 1, 2.5]] } }] }),
    slot(say('An iron sword, charged with power', 'Una espada de hierro, cargada de poder', '#2', { out: '#3' }), say('An improved weapon, a ready ability', 'Un arma mejorada, una habilidad lista', '#3')),
  ] },
  { id: 'split', from: '#4', items: [
    kick('Divide the idea', 'Divide la idea'),
    { k: 'row', items: [v(`${GR}return grey(g+.03);`, { at: '#5', cap: L('veins', 'venas') }), v(`return grey(${PU}+.03);`, { at: '#6', cap: L('a pulse', 'un pulso') }), model('sword', { w: 25, aspect: 0.72, h: 30, at: '#7', spin: 0.15, layers: [{ fx: 'aura', params: { A: 1 } }, { fx: 'real' }], cap: L('flames', 'llamas') })] },
    { k: 'rows', cols: '1fr 1.4fr', w: 78, rows: [{ at: '#8', c: [L('On the model', 'Sobre el modelo'), L('veins and pulse', 'venas y pulso')] }, { at: '#8.1', c: [L('Outside it', 'Fuera de él'), L('flames: another shader', 'llamas: otro shader')] }] },
  ] },
  { id: 'veins', from: '#9', items: [
    kick('The veins', 'Las venas'),
    { k: 'plane', w: 60, h: 42, aspect: 1.2, params: { A: [0, ['#11.2', 1, 3]], B: [1, ['#10.1~0.6', 18, 1.6]] }, frag: 'vec3 p=vec3(U*vec2(5.,4.2),T*.1);vec3 q=p+(vec3(fb(p+vec3(0.,-T*.4,0.),3),fb(p+vec3(5.2,-T*.4,1.3),3),0.)-.5)*3.*A;return grey(pow(1.-abs(fb(q,4)*2.-1.),B));' },
    { k: 'graph', w: 76, h: 28, aspect: 2.2, at: '#10.1', out: '#11', a: [1, ['#10.1~0.6', 8, 1.6]], curves: [{ f: 'pow(1-abs(x*2-1),a)', at: '#10.1' }], probe: { at: '#10.1', x: 0.5 }, strip: '#10.1' },
    slot(say('Noise as thin lines', 'El ruido como líneas finas', '#10', { out: '#11' }), say('Round and slow. They need tension', 'Redondas y lentas. Les falta tensión', '#11', { out: '#11.4' }), mono('#11.4', L('Warp(p): another noise moves p', 'Deformar(p): otro ruido mueve p'), { out: '#12' }), say('Three noises: one for X, one for Y, one for Z', 'Tres ruidos: uno para X, otro para Y, otro para Z', '#12')),
  ] },
  { id: 'pulse', from: '#13', items: [
    kick('The pulse', 'El pulso'),
    { k: 'row', items: [v('return grey(fract(L.y*.5-T*.45));', { w: 38, at: '#14', cap: L('fract(…)', 'fract(…)') }), v(`return grey(${PU});`, { w: 38, at: '#15.1', cap: 'pow(…, 6f)' })] },
    { k: 'graph', w: 84, h: 36, aspect: 1.9, at: '#14', x: [-1, 1], curves: [{ f: 'fract(x*0.5-t*0.45)', at: '#14', color: 'violet', jump: true }, { f: 'pow(fract(x*0.5-t*0.45),6)', at: '#15.1', jump: true }], strip: '#14' },
    say('One soft side, one hard side: speed', 'Un lado suave y otro duro: velocidad', '#15.2'),
  ] },
  { id: 'masks', from: '#16', items: [
    { k: 'code', type: '#17', cls: 's-small', cps: 80, code: L(cs('Veins.cs', 'float energy = large * (0.8f + pulse * 4f);\nvec3 light = Illuminate(…)\n    * mix(1f, 0.45f, Settings.Charge);\nlight += color * energy\n    + new vec3(large * large * pulse * 5f);'), cs('Venas.cs', 'float energia = grandes * (0.8f + pulso * 4f);\nvec3 luz = Iluminar(…)\n    * mix(1f, 0.45f, Ajustes.Carga);\nluz += color * energia\n    + new vec3(grandes * grandes * pulso * 5f);')), hl: [{ at: '#19', until: '#20', lines: [0] }, { at: '#20', until: '#21', lines: [2] }, { at: '#21', lines: [4] }] },
    slot({ k: 'row', out: '#20', items: [v(`${GR}return grey(g+.02);`, { at: '#19', cap: L('veins', 'venas') }), v(`return grey(${PU}+.02);`, { at: '#19', cap: L('pulse', 'pulso') }), v(`${GR}return grey(g*(.15+${PU}*2.));`, { at: '#19.1', cap: L('veins × pulse', 'venas × pulso') })] }, model('sword', { w: 60, h: 38, at: '#20', spin: 0.15, layers: [{ fx: 'veins', params: { A: 1 } }] })),
    slot(say('The veins obey the pulse', 'Las venas obedecen al pulso', '#19.1', { out: '#20' }), say('Dark around, and the light stands out', 'Oscuro alrededor, y la luz destaca', '#20', { out: '#21' }), say('White only where vein and pulse meet', 'Blanco solo donde coinciden vena y pulso', '#21')),
  ] },
  { id: 'shells', from: '#23', items: [
    kick('The aura', 'El aura'),
    model('sword', { w: 74, h: 50, spin: 0.15, layers: [{ fx: 'aura', at: '#28', params: { A: 0.9 } }, { fx: 'real' }, { geo: 'sword', at: '#27.1', out: '#28', add: 1, inst: 6, depth: false, params: { B: [0, ['#27.1', 6, 3, 'lin']] }, vert: 'if(i>=B)p=vec3(1e3);p+=n*(.055*(i+1.));X.x=i/6.;', frag: 'return mix(vec3(.2,.6,1.),vec3(.6,.2,1.),X.x)*pow(1.-abs(dot(G,V)),1.5)*.07;' }] }),
    slot(say('Flames that leave the surface, rise and come apart', 'Llamas que salen, suben y se deshacen', '#24', { out: '#26' }), say('Distance to the surface: we do not have it', 'Distancia a la superficie: no la tenemos', '#26', { out: '#27' }), say('Draw the model many times, each one a bit bigger', 'Dibujar el modelo muchas veces, cada vez más grande', '#27.1', { out: '#28' }), mono('#28.1', '[gl_InstanceIndex]  0, 1, 2 … 15')),
  ] },
  { id: 'flame', from: '#29', items: [
    { k: 'code', type: '#29', cls: 's-small', cps: 80, code: L(cs('Aura.cs', 'float layer = instance / 16f;\nfloat flame = smoothstep(layer * 0.55f + 0.2f,\n    layer * 0.55f + 0.5f, noise);\nfloat front = abs(dot(n, v));'), cs('Aura.cs', 'float capa = instancia / 16f;\nfloat llama = smoothstep(capa * 0.55f + 0.2f,\n    capa * 0.55f + 0.5f, ruido);\nfloat frente = abs(dot(n, v));')), hl: [{ at: '#31', until: '#32', lines: [0] }, { at: '#32', until: '#33', lines: [1, 2] }, { at: '#33', lines: [3] }] },
    { k: 'plane', w: 84, h: 36, aspect: 1.9, at: '#31', params: { A: [0, ['#32', 1, 1.6]] }, frag: 'float c=floor(U.y*16.)/16.,r=fb(vec3(U.x*9.,c*1.2-T*1.3,1.),3),f=smoothstep(c*.55+.2,c*.55+.5,r);vec3 k=mix(vec3(.35,.75,1.),vec3(.55,.1,1.),sqrt(c));float l=step(.08,fract(U.y*16.));return k*mix(.12+.25*(1.-c),f*(1.-c)*1.6,A)*mix(.5,1.,l);' },
    slot(say('Each row is one copy: 0 at the surface', 'Cada fila es una copia: 0 en la superficie', '#31', { out: '#32' }), say('Far away, only the highest noise is left', 'Lejos solo queda el ruido más alto', '#32.1', { out: '#33' }), say('It turns off the edge of each copy', 'Apaga el borde de cada copia', '#33', { out: '#34' }), mono('#34', L('PixelAura: + Layer', 'PixelAura: + Capa'))),
  ] },
  { id: 'join', from: '#35', items: [
    kick('Join the two', 'Junta las dos'),
    slot({ k: 'row', out: '#36.1~0.8', items: [model('sword', { w: 25, aspect: 0.72, h: 34, at: '#36', spin: 0.15, layers: [FULL[0]], cap: L('1. aura', '1. aura') }), model('sword', { w: 25, aspect: 0.72, h: 34, at: '#36', spin: 0.15, layers: [FULL[1]], cap: L('2. veins', '2. venas') }), model('sword', { w: 25, aspect: 0.72, h: 34, at: '#36.1', spin: 0.15, layers: FULL, cap: L('together', 'juntas') })] },
      clip('aura', [['#37', 'choose'], ['#37~0.4', 'Model'], ['#37.1', 'Drawing'], ['#37.1~0.6', 'type']], { at: '#36.1~0.8', out: '#39' }), clip('veins', [['#39', 'plus'], ['#39.1', 'Model'], ['#40', 'plus@1'], ['#40~0.8', 'slide']], { at: '#39', out: '#44' }), { k: 'row', at: '#44', items: [['4', 4], ['16', 16]].map(([t, n]) => model('sword', { w: 38, h: 34, spin: 0.1, layers: [{ fx: 'aura', inst: n, params: { A: n === 4 ? 4 : 1 }, ...(n === 4 && { vert: 'float c=i/4.;p+=n*(.2*c);p.y+=.3*c*c;l=p;X.x=c;' }) }, { fx: 'real' }], cap: L(`${t} layers`, `${t} capas`) })) }),
  ] },
  { id: 'game', from: '#45', items: [
    kick('In a game', 'En un juego'),
    model('sword', { w: 74, h: 50, spin: 0.15, layers: [{ fx: 'aura', params: { A: { wave: [0, 1, 5], at: 0 } } }, { fx: 'veins', params: { A: { wave: [0, 1, 5], at: 0 } } }] }),
    { k: 'dial', at: '#46', label: L('Charge', 'Carga'), range: [0, 1], fix: 2, v: { wave: [0, 1, 5], at: 0 } },
    say('Up while the button is held, down when the attack leaves', 'Sube al mantener el botón, baja al soltar el ataque', '#46.1'),
  ] },
  { id: 'try', from: '#47', items: [
    kick('Challenges', 'Retos'),
    slot({ k: 'row', out: '#49', items: [['fire', 'fuego', 'vec3(1.,.45,.08)', 'vec3(1.,.08,.02)'], ['ice', 'hielo', 'vec3(.5,.9,1.)', 'vec3(.12,.35,1.)'], ['poison', 'veneno', 'vec3(.45,1.,.12)', 'vec3(.05,.5,.1)']].map(([en, es, a, b], i) => model('sword', { w: 25, aspect: 0.72, h: 32, at: `#48~${i * 0.2}`, spin: 0.15, layers: [{ fx: 'aura', params: { A: 0.8 }, defs: { CA: a, CB: b } }, { fx: 'veins', params: { A: 1 }, defs: { CA: a, CB: b } }], cap: L(en, es) })) },
      { k: 'row', at: '#49', items: [model('sword', { w: 38, h: 40, at: '#49', spin: 0.15, use: 'veins', views: [{ frag: `${GR}return lit(nrm(1.))*.6+vec3(.3,.5,1.)*g*4.*metal();` }], cap: L('only on the metal', 'solo en el metal') }), model('sword', { w: 38, h: 34, at: '#50', spin: 0.15, layers: [{ fx: 'aura', params: { A: 1 }, vert: 'float c=i/16.;p+=n*(.2*c);p.y-=.3*c*c;l=p;X.x=c;', views: [{ frag: 'float c=X.x,r=fb(L*vec3(5.,2.,5.)+vec3(0.,T*1.6,0.),3),f=smoothstep(c*.55+.2,c*.55+.5,r)*abs(dot(G,V))*(1.-c);return mix(vec3(.35,.75,1.),vec3(.55,.1,1.),sqrt(c))*(f*A*1.9/16.);' }] }, { fx: 'real' }], cap: L('falling flames', 'llamas que caen') })] }),
  ] },
];
