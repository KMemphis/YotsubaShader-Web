// Stage of "How to think an effect": the mask, the five questions, the data you always have and dot.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const PIX = 'vec2 n=vec2(24.,15.),c=floor(U*n),f=fract(U*n),q=(c+.5)/n;float y=q.y*2.-1.-(q.x-.5)*.5,m=smoothstep(.26,.08,abs(y));float g=step(.05,f.x)*step(.05,f.y);';
const BANDL = 'float band(){return exp(-abs(L.y-(fract(T*.28)*2.6-1.3))*7.);}';
const VEIN = { use: 'veins', views: [{ frag: 'float g=lines(warp(L*3.,T*.7)+vec3(0.,-T*.7,0.),26.);return grey(g+.03);' }] };
const cell = (at, en, es, frag, x = {}) => model('jar', { w: 25, h: 22, at, views: [{ frag }], cap: L(en, es), ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('How to think an effect', 'Cómo pensar un efecto') },
    { k: 'big', cls: 's-accent', text: '5', at: '#1' }, say('questions, from the idea to the shader', 'preguntas, de la idea al shader', '#1'),
  ] },
  { id: 'pixel', from: '#4', items: [
    kick('One question', 'Una pregunta'),
    { k: 'plane', w: 80, params: { A: [0, ['#5.2', 1, 0.8]], B: [0, ['#5.0', 1, 3, 'lin']] }, frag: `${PIX}vec3 c0=mix(vec3(.13,.12,.2),vec3(1.,.48,.7),m);float id=(14.-c.y)*24.+c.x,on=step(id,B*360.);vec3 k=mix(vec3(.05),c0,on);float me=step(abs(c.x-9.),.1)*step(abs(c.y-6.),.1);k=mix(k,k*.12,A*(1.-me));return raw(k*mix(.55,1.,g));` },
    { k: 'word', text: L('What color is this pixel?', '¿De qué color es este pixel?'), at: '#5.1' },
    say('It does not know what its neighbors do', 'No sabe qué hacen los de al lado', '#5.2'),
  ] },
  { id: 'mask', from: '#6', items: [
    kick('Is this pixel on the line?', '¿Este pixel está en la línea?'),
    { k: 'plane', w: 80, params: { A: [0, ['#7', 1, 0.5], ['#8', 2, 0.5], ['#9', 3, 0.5], ['#10', 4, 0.8]] }, frag: `${PIX}float z=step(m,.02),u=step(.98,m),h=1.-max(z,u);float dimm=A<.5?1.:A<1.5?mix(.25,1.,z):A<2.5?mix(.25,1.,u):A<3.5?mix(.25,1.,h):1.;vec3 k=vec3(m*.92+.06)*dimm;if(A>.5&&A<1.5)k+=z*vec3(.02,.12,.1);k=mix(k,mix(vec3(.1,.09,.16),vec3(1.,.48,.7),m),clamp(A-3.,0.,1.));return raw(k*mix(.55,1.,g));` },
    { k: 'rows', cols: '1fr 2fr', w: 56, rows: [{ at: '#7', c: ['0', L('no', 'no')], hl: [['#7', '#8']] }, { at: '#8', c: ['1', L('yes', 'sí')], hl: [['#8', '#9']] }, { at: '#9', c: ['0.5', L('partly', 'en parte')], hl: [['#9', '#10']] }] },
    { k: 'word', text: L('This number is a <span class="s-accent">mask</span>', 'Ese número es una <span class="s-accent">máscara</span>'), at: '#10' },
  ] },
  { id: 'five', from: '#11', items: [
    kick('The five questions', 'Las cinco preguntas'),
    model('sword', { w: 60, h: 40, lib: BANDL, views: [{ fx: 'real' }, { at: '#12.1', frag: 'return lit(nrm(1.))+vec3(.5,.8,1.)*band()*2.5;' }, { at: '#13', frag: 'return grey(L.y*.5+.5);' }, { at: '#15', frag: 'return grey(band());' }, { at: '#16', frag: 'return lit(nrm(1.))+vec3(.5,.8,1.)*band()*2.5;' }] }),
    { k: 'rows', cols: '1.25fr 1fr', w: 86, rows: [
      { at: '#12', c: [L('What do I want to see?', '¿Qué quiero ver?'), { t: L('a band of light going up', 'una franja que sube'), at: '#12.2' }], hl: [['#12', '#13']] },
      { at: '#13', c: [L('What does it depend on?', '¿De qué depende?'), { t: L('height and time', 'altura y tiempo'), at: '#13.2' }], hl: [['#13', '#14']] },
      { at: '#14', c: [L('Which data gives me that?', '¿Qué dato me da eso?'), { t: L('Local.Y, Data.Time', 'Local.Y, Datos.Time'), at: '#14.1' }], hl: [['#14', '#15']] },
      { at: '#15', c: [L('Which function?', '¿Qué función?'), { t: L('exp(-abs(distance))', 'exp(-abs(distancia))'), at: '#15.1' }], hl: [['#15', '#16']] },
      { at: '#16', c: [L('What do I do with it?', '¿Qué hago con ella?'), { t: L('add light', 'sumar luz'), at: '#16.1' }], hl: [['#16', '#17']] } ] },
  ] },
  { id: 'split', from: '#17', items: [
    { k: 'flow', aspect: 1.2, h: 68, nodes: [
      { id: 'i', x: 50, y: 9, at: '#17.2', cls: 'accent', t: L('A magic sword', 'Una espada mágica') },
      { id: 'a', x: 17, y: 52, w: 28, at: '#17.3', item: model('sword', VEIN) }, { id: 'b', x: 50, y: 52, w: 28, at: '#17.3~0.3', item: model('sword', { views: [{ frag: 'return grey(pow(fract(L.y*.5-T*.45),6.)+.03);' }] }) }, { id: 'c', x: 83, y: 52, w: 28, at: '#17.3~0.5', item: model('sword', { views: [{ frag: 'return grey(pow(1.-sat(dot(G,V)),2.5));' }] }) },
      { id: 'at', x: 17, y: 88, at: '#17.3', item: { k: 'text', text: L('veins', 'venas') } }, { id: 'bt', x: 50, y: 88, at: '#17.3~0.3', item: { k: 'text', text: L('a pulse', 'un pulso') } }, { id: 'ct', x: 83, y: 88, at: '#17.3~0.5', item: { k: 'text', text: L('outline', 'contorno') } },
    ], edges: [{ a: 'i', b: 'a', at: '#17.3' }, { a: 'i', b: 'b', at: '#17.3~0.3' }, { a: 'i', b: 'c', at: '#17.3~0.5' }] },
    say('Three masks, with five questions each', 'Tres máscaras, con cinco preguntas cada una', '#17.3~0.6'),
  ] },
  { id: 'data', from: '#18', items: [
    kick('The data you always have', 'Los datos que siempre tienes'),
    { k: 'row', items: [cell('#19', 'height', 'altura', 'return grey(L.y*.5+.5);'), cell('#19~0.4', 'distance to a point', 'distancia a un punto', 'return grey(length(L-vec3(0.,.3,.5))*.62);'), cell('#19~0.7', 'faces the camera', 'mira a la cámara', 'return grey(dot(G,V));')] },
    { k: 'row', items: [cell('#19.1', 'faces the light', 'mira a la luz', 'return grey(dot(G,Lt));'), cell('#19.1~0.3', 'faces up', 'mira hacia arriba', 'return grey(G.y);'), cell('#19.1~0.6', 'the texture', 'la textura', 'return raw(texture(tCol,U).rgb);')] },
    { k: 'rows', cols: '1fr 1fr 1fr', w: 74, rows: [{ at: '#20', c: [L('bottom −1', 'abajo −1'), L('center 0', 'centro 0'), L('top 1', 'arriba 1')] }] },
  ] },
  { id: 'dot', from: '#21', items: [
    { k: 'word', cls: 's-mono', text: 'dot(a, b)' },
    { k: 'vec', w: 82, h: 40, surf: false, dot: true, o: [0.5, 0.44], aspect: 1.5, arrows: [{ name: 'a', ang: 90, len: 0.62, color: 'pink', at: '#22' }, { name: 'b', ang: [40, ['#22.1', 90, 1.2], ['#22.2', 0, 1.2], ['#22.3', -90, 1.4], ['#23.2', 90, 1.2], ['#23.3', 0, 1.2]], len: 0.62, color: 'mint', at: '#22~0.3' }], arcs: [{ a: 0, b: 1, at: '#22~0.5', dot: 'dot' }] },
    { k: 'rows', cols: '1.4fr 1fr', w: 74, rows: [{ at: '#22.1', c: [L('same direction', 'mismo lado'), '1'], hl: [['#22.1', '#22.2']] }, { at: '#22.2', c: [L('right angle', 'ángulo recto'), '0'], hl: [['#22.2', '#22.3']] }, { at: '#22.3', c: [L('opposite directions', 'lados opuestos'), '-1'], hl: [['#22.3', '#23']] }] },
    { k: 'text', cls: 's-mono', at: '#23', text: 'a.X·b.X + a.Y·b.Y + a.Z·b.Z' },
  ] },
  { id: 'workshop', from: '#24', items: [
    slot(
      { k: 'plane', w: 78, aspect: 5, at: '#25', out: '#26', frag: 'return grey(U.x);' },
      clip('workshop', [['#26', 'choose'], ['#26~0.4', 'drop'], ['#26~0.7', 'slide']], { at: '#26', out: '#29' }),
      { k: 'model', geo: 'jar', w: 66, at: '#29', out: '#33', views: [{ frag: 'return grey(L.y*.5+.5);' }, { at: '#30', frag: 'return grey(length(L)*.9);' }, { at: '#31', frag: 'return grey(dot(G,V));' }], cap: [{ at: '#29', text: L('0 · height', '0 · altura') }, { at: '#30', text: L('1 · distance to the center', '1 · distancia al centro') }, { at: '#31', text: L('2 · front', '2 · frente') }] },
      { k: 'flow', at: '#33', aspect: 1.2, h: 60, nodes: [{ id: 'm', x: 50, y: 22, w: 34, at: '#33.1', item: model('jar', { views: [{ frag: 'return grey(1.-smoothstep(-.3,.1,L.y));' }] }) }, { id: 'a', x: 24, y: 76, at: '#33.2', t: L('The mathematics', 'Las matemáticas'), sub: L('the mask is wrong', 'la máscara está mal') }, { id: 'b', x: 77, y: 76, at: '#33.3', t: L('What comes after', 'Lo que haces después'), sub: L('the mask is right', 'la máscara está bien') }], edges: [{ a: 'm', b: 'a', at: '#33.2', color: 'pink' }, { a: 'm', b: 'b', at: '#33.3', color: 'mint' }] } ),
    slot(say('black is <b>0</b>, white is <b>1</b>', 'negro es <b>0</b>, blanco es <b>1</b>', '#25.1', { out: '#26' }), say('Return the mask alone, and look at it', 'Devuelve la máscara sola y mírala', '#33.1')),
  ] },
  { id: 'wet', from: '#34', items: [
    kick('An object wet at the bottom', 'Un objeto mojado por abajo'),
    model('jar', { w: 60, h: 40, views: [{ fx: 'real' }, { at: '#37', frag: 'return grey(L.y*.5+.5);' }, { at: '#39', frag: 'return grey(1.-smoothstep(-.3,.1,L.y));' }, { at: '#40', frag: 'float m=1.-smoothstep(-.3,.1,L.y);return pbr(nrm(mix(1.,.3,m)),col()*mix(1.,.35,m),mix(rough(),.12,m),metal());' }] }),
    { k: 'rows', cols: '1.1fr 1.2fr', w: 86, rows: [
      { at: '#36', c: [L('See', 'Ver'), { t: L('darker and shinier', 'más oscura y más brillante'), at: '#36.1' }] }, { at: '#37', c: [L('Depends on', 'Depende de'), { t: L('the height', 'la altura'), at: '#37.1' }] }, { at: '#38', c: [L('Data', 'Dato'), { t: 'pixel.Local.Y', at: '#38.1' }] }, { at: '#39', c: [L('Function', 'Función'), { t: '1f - smoothstep(-0.3f, 0.1f, y)', at: '#39.1' }] }, { at: '#40', c: [L('Use', 'Uso'), { t: L('mix the color, lower the roughness', 'mezclar el color, bajar la rugosidad'), at: '#40.1' }] } ] },
  ] },
  { id: 'try', from: '#42', items: [
    kick('Challenges', 'Retos'),
    model('jar', { w: 66, h: 52, lib: 'float hand(){return exp(-length(L-vec3(.75*cos(T*.5),.2,.75*sin(T*.5)))*2.6);}', views: [{ fx: 'real' }, { at: '#44', frag: 'vec3 n=nrm(1.);float s=smoothstep(.25,.6,n.y+(fb(L*6.,3)-.5)*.4);return mix(lit(n),vec3(.75,.85,1.)*(max(dot(n,Lt),0.)+.35),s);' }, { at: '#45', frag: 'float h=hand();return lit(nrm(1.))+mix(vec3(1.,.15,.02),vec3(1.,.6,.2),h)*h*h*5.;' }, { at: '#46', frag: 'return lit(nrm(1.))+vec3(.3,.8,1.)*(sin(T*4.)*.5+.5)*(pow(1.-sat(dot(G,V)),2.)*2.+.15);' }] }),
    slot(say('Snow on top', 'Nieve encima', '#44', { out: '#45' }), say('Heat near the hand', 'Calor cerca de la mano', '#45', { out: '#46' }), say('It blinks when you can pick it up', 'Parpadea cuando se puede recoger', '#46', { out: '#47' }),
      { k: 'rows', cols: '1fr 1.4fr', w: 80, at: '#47', rows: [{ at: '#47.1', c: [L('Snow', 'Nieve'), 'n.Y'] }, { at: '#47.2', c: [L('Heat', 'Calor'), L('distance to the hand', 'distancia a la mano')] }, { at: '#47.3', c: [L('Blinking', 'Parpadeo'), L('Data.Time with ⟦sin⟧', 'Datos.Time con ⟦sin⟧')] }] }),
  ] },
];
