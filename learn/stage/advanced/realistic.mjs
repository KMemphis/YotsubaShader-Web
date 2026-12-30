// Stage of "Metal and clay": tiny faces, the three questions D, G and F as grey images, and how the code joins them.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
// a surface seen up close: straight faces with random heights. A: roughness
const HY = 'float hy(float x){float i=floor(x*26.),f=x*26.-i;return .42+(mix(az(vec3(i,3.,1.)),az(vec3(i+1.,3.,1.)),f)-.5)*A*.34;}';
const facets = (paint) => `float y=hy(U.x),s=(hy(U.x+.0004)-hy(U.x-.0004))/.0008/2.4;vec2 n=normalize(vec2(-s,1.));float body=smoothstep(y,y-.006,U.y),edge=smoothstep(.02,.006,abs(U.y-y));vec3 c=vec3(.09,.085,.12)*body;${paint}return c;`;
const orb = (frag, x = {}) => ({ k: 'model', geo: 'sphere', w: 26, h: 26, spin: 0, views: Array.isArray(frag) ? frag : [{ frag }], ...x });
const D = (r) => `float ggx(float a){float h=max(dot(G,normalize(Lt+V)),0.),q=a*a,d=h*h*(q-1.)+1.;return q/(3.1416*d*d);}`;
export default [
  { id: 'goal', from: '#0', items: [
    kick('Metal and clay', 'Metal y barro'),
    { k: 'row', items: [model('sword', { w: 40, h: 46, views: [{ frag: 'float d=max(dot(G,Lt),0.);return col()*(d*2.6+.2);' }, { at: '#2', fx: 'real', d: 1 }], cap: L('iron', 'hierro') }), model('jar', { w: 40, h: 46, views: [{ frag: 'float d=max(dot(G,Lt),0.);return col()*(d*2.6+.2);' }, { at: '#2', fx: 'real', d: 1 }], cap: L('clay', 'barro') })] },
    { k: 'row', at: '#3.1', items: [{ k: 'box', text: L('roughness', 'rugosidad'), at: '#3.1' }, { k: 'word', text: '+', at: '#3.1' }, { k: 'box', text: 'metal', at: '#3.1' }, { k: 'arrow', at: '#3.2' }, { k: 'box', cls: 'accent', text: 'PBR', at: '#3.2' }] },
  ] },
  { id: 'faces', from: '#4', items: [
    kick('A surface up close', 'Una superficie de cerca'),
    { k: 'plane', w: 84, h: 34, aspect: 2.4, glow: 0, lib: HY, params: { A: [0.12, ['#5.2', 1, 1.6]] }, frag: facets('float t=fract(U.x*26.)-.5;c+=vec3(1.,.48,.7)*edge;vec2 o=vec2((floor(U.x*26.)+.5)/26.,0.);o.y=hy(o.x);vec2 q=(U-o)*vec2(2.4,1.);float a=dot(q,n),b=abs(dot(q,vec2(-n.y,n.x)));c+=vec3(.38,.94,.82)*step(0.,a)*step(a,.17)*smoothstep(.008,.004,b);') },
    slot(say('Polished: they face the same way', 'Pulida: miran hacia el mismo lado', '#5.1', { out: '#5.2' }), say('Rough: each one faces a different way', 'Áspera: cada una mira a un lado', '#5.2')),
    { k: 'rows', cols: '2em 1fr', w: 76, rows: [{ at: '#6', c: ['D', L('How many bounce toward the camera?', '¿Cuántas rebotan hacia la cámara?')] }, { at: '#6~0.4', c: ['G', L('How many are not covered?', '¿Cuántas no están tapadas?')] }, { at: '#6~0.7', c: ['F', L('What part of the light bounces?', '¿Qué parte de la luz rebota?')] }] },
  ] },
  { id: 'd', from: '#7', items: [
    { k: 'word', text: L('<em class="s-accent">D</em>: faces that look at h', '<em class="s-accent">D</em>: caras que miran hacia h') },
    { k: 'plane', w: 84, h: 28, aspect: 2.4, lib: HY, params: { A: [0.12, ['#8.2', 1, 1.6]] }, frag: facets('float k=pow(max(dot(n,normalize(vec2(-.05,1.))),0.),60.);c+=mix(vec3(.12,.1,.18),vec3(2.2,1.9,1.4),k)*edge;') },
    orb('return grey(min(ggx(A*A)*.35,1.));', { lib: D(), w: 44, h: 30, params: { A: [0.22, ['#8.2', 0.75, 1.6]] } }),
    slot(say('Smooth: small and strong', 'Lisa: pequeño y fuerte', '#8.1', { out: '#8.2' }), say('Rough: wide and weak', 'Áspera: ancho y débil', '#8.2')),
  ] },
  { id: 'g', from: '#9', items: [
    { k: 'word', text: L('<em class="s-accent">G</em>: faces that are not covered', '<em class="s-accent">G</em>: caras que no están tapadas') },
    { k: 'plane', w: 84, h: 28, aspect: 2.4, glow: 0, lib: HY + 'uniform float zz;'.slice(0, 0), params: { A: [1, ['#10.1', 1, 0.1]], B: [2.2, ['#10.1', 0.35, 2]] }, frag: facets('vec2 p=vec2(U.x,y+.004);float sh=1.;for(int i=1;i<60;i++){float x=float(i)*.004;if(hy(p.x+x)>p.y+x*2.4*B*.42)sh=0.;}c+=mix(vec3(.28,.12,.2),vec3(.38,.94,.82),sh)*edge;') },
    row(null, orb('float k=(.3+1.)*(.3+1.)/8.,a=max(dot(G,V),.001),b=max(dot(G,Lt),.001);return grey(a/(a*(1.-k)+k)*b/(b*(1.-k)+k));', { at: '#10.1', cap: L('smooth', 'lisa') }), orb('float k=.5,a=max(dot(G,V),.001),b=max(dot(G,Lt),.001);return grey(a/(a*(1.-k)+k)*b/(b*(1.-k)+k)*.75);', { at: '#10.1~0.6', cap: L('very rough', 'muy áspera') })),
    slot(say('Some faces cover others', 'Unas caras tapan a otras', '#10', { out: '#10.1' }), say('Seen sideways, more of them are covered', 'De lado, hay más caras tapadas', '#10.1')),
  ] },
  { id: 'f', from: '#11', items: [
    { k: 'word', text: L('<em class="s-accent">F</em>: what part of the light bounces', '<em class="s-accent">F</em>: qué parte de la luz rebota') },
    { k: 'vec', w: 84, h: 30, aspect: 2.2, o: [0.5, 0.86], arrows: [{ ang: [80, ['#12.2', 12, 3]], len: 1.15, color: 'violet', end: 'eye', at: '#12.1' }, { ang: [100, ['#12.2', 168, 3]], len: 0.95, color: 'sun', in: true, at: '#12.1' }] },
    { k: 'row', items: [orb('float n=max(dot(G,V),0.);return grey(.04+.96*pow(1.-n,5.));', { at: '#12.2', cap: L('clay: 4 %', 'barro: 4 %') }), orb('float n=max(dot(G,V),0.);vec3 f=vec3(1.,.72,.3);return raw(f+(1.-f)*pow(1.-n,5.));', { at: '#13.2', cap: L('metal: much more', 'metal: mucha más') }), orb('return pbr(G,vec3(1.,.68,.25),.22,1.);', { at: '#13.3', cap: L('gold', 'oro') })] },
    slot(say('Straight on: little light', 'De frente: poca luz', '#12.1', { out: '#12.2' }), say('Very sideways: almost all of it', 'Muy de lado: casi toda', '#12.2', { out: '#13' }), say('<b>f0</b>: the part that bounces straight on', '<b>f0</b>: la parte que rebota de frente', '#13')),
  ] },
  { id: 'code', from: '#14', items: [
    { k: 'code', cls: 's-small', type: '#15', cps: 90, code: L(cs('Material.cs', 'vec3 f0 = mix(new vec3(0.04f), baseColor, metal);\nvec3 f = Fresnel(hv, f0);\nvec3 highlight = D * G * f\n    / (4f * nl * nv + 0.001f);\nvec3 diffuse = (1f - f) * (1f - metal)\n    * baseColor / Pi;\nreturn (diffuse + highlight) * light * nl\n    + Surroundings(…);'), cs('Material.cs', 'vec3 f0 = mix(new vec3(0.04f), colorBase, metal);\nvec3 f = Fresnel(hv, f0);\nvec3 reflejo = D * G * f\n    / (4f * nl * nv + 0.001f);\nvec3 difusa = (1f - f) * (1f - metal)\n    * colorBase / Pi;\nreturn (difusa + reflejo) * luz * nl\n    + Entorno(…);')), hl: [{ at: '#17', until: '#18', lines: [0] }, { at: '#18', until: '#19', lines: [2, 3] }, { at: '#19', until: '#20', lines: [4, 5] }, { at: '#20', until: '#21', lines: [7] }] },
    { k: 'row', items: [orb([{ frag: 'float n=max(dot(G,V),0.);return grey(.04+.96*pow(1.-n,5.));' }, { at: '#18', frag: 'return vec3(1.)*max(dot(G,Lt),0.)*min(ggx(.12)*.12,2.);' }, { at: '#19', frag: 'return vec3(.6,.25,.12)*max(dot(G,Lt),0.)*2.;' }, { at: '#20', frag: 'return vec3(.6,.25,.12)*env(G,1.);' }, { at: '#21', frag: 'return pbr(G,vec3(.6,.25,.12),.45,0.);' }], { lib: D(), w: 32, at: '#17', cap: L('not metal', 'no es metal') }), orb([{ frag: 'float n=max(dot(G,V),0.);vec3 f=vec3(1.,.72,.3);return raw(f+(1.-f)*pow(1.-n,5.));' }, { at: '#18', frag: 'return vec3(1.,.72,.3)*max(dot(G,Lt),0.)*min(ggx(.12)*.5,4.);' }, { at: '#19', frag: 'return vec3(0.);' }, { at: '#20', frag: 'return vec3(1.,.72,.3)*env(reflect(-V,G),.25);' }, { at: '#21', frag: 'return pbr(G,vec3(1.,.68,.25),.25,1.);' }], { lib: D(), w: 32, at: '#17', cap: L('metal', 'metal') })] },
    slot(say('4 %, or the color of the texture', '4 %, o el color de la textura', '#17', { out: '#18' }), say('The three answers, multiplied', 'Las tres respuestas, multiplicadas', '#18', { out: '#19' }), say('A metal has no diffuse light', 'Un metal no tiene luz difusa', '#19', { out: '#20' }), say('A metal needs something to reflect', 'Un metal necesita algo que reflejar', '#20', { out: '#21' }), say('How many faces, how many visible, how much light', 'Cuántas caras, cuántas visibles, cuánta luz', '#21')),
  ] },
  { id: 'see', from: '#22', items: [clip('realistic', [['#23', 0], ['#25', 'choose'], ['#26', 'select'], ['#26~0.5', 'turn'], ['#27', 'drop'], ['#27~0.6', 'Model@1']], { out: '#30' })] },
  { id: 'start', from: '#30', items: [
    { k: 'row', items: ['dragon', 'sword', 'jar'].map((m) => model(m, { w: 25, h: 30, views: [{ fx: 'real' }] })) },
    { k: 'flow', aspect: 1.9, h: 34, nodes: [{ id: 'm', x: 50, y: 18, at: '#30.1', cls: 'accent', t: 'Material', sub: L('Illuminate', 'Iluminar') }, ...[['Dissolve', 'Disolver'], ['Veins', 'Venas'], ['Ice', 'Hielo']].map(([en, es], i) => ({ id: `e${i}`, x: 18 + i * 32, y: 82, at: `#30.1~${0.3 + i * 0.15}`, t: L(en, es) }))], edges: [0, 1, 2].map((i) => ({ a: 'm', b: `e${i}`, at: `#30.1~${0.3 + i * 0.15}` })) },
    say('An effect can change the normal before the light', 'Un efecto puede cambiar la normal antes de la luz', '#30.2'),
  ] },
  { id: 'try', from: '#31', items: [
    kick('Challenges', 'Retos'),
    model('jar', { w: 70, h: 52, views: [{ fx: 'real' }, { at: '#32', frag: 'return pbr(nrm(.6),vec3(.75,.76,.8),.15,1.);' }, { at: '#33', frag: 'float n=max(dot(nrm(1.),V),0.);return grey(.04+.96*pow(1.-n,5.));' }, { at: '#34', frag: 'float m=1.-smoothstep(-.3,.1,L.y);return pbr(nrm(mix(1.,.3,m)),col()*mix(1.,.35,m),mix(rough(),.12,m),metal());' }], cap: [{ at: 0, text: '&nbsp;' }, { at: '#32', text: 'metal = 1f, 0.15f' }, { at: '#33', text: L('only f', 'solo f') }, { at: '#34', text: L('Wet', 'Mojado') }] }),
  ] },
];
