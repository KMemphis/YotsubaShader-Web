// Stage of "Derivatives": an edge at three distances, the subtraction in the 2 × 2 block, the infinite grid, normals without data.
import { L, kick, say, slot, plane, model, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const PIX = (n, d) => `vec2 n=vec2(${n}.*1.6,${n}.),q=(floor(U*n)+.5)/n;vec2 p=(q-.5)*vec2(1.6,1.);float w=1./${n}.;float d=${d};`;
const FLOOR = 'float y=max(.62-U.y,.002),d=.22/y;vec2 q=vec2((U.x-.5)*1.6*d*2.,d*3.+T*.3);vec2 w=max(fwidth(q),1e-5);float sky=step(.62,U.y);vec2 l=abs(fract(q+.5)-.5);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Derivatives', 'Derivadas') },
    { k: 'row', items: [
      plane('#2', PIX(26, 'length(p)-.32') + 'return grey(step(d,0.));', { w: 27, aspect: 1, cap: '⟦step⟧' }),
      plane('#2.1', 'vec2 p=(U-.5)*.16+vec2(.226,.226);float d=length(p)-.32;return grey(1.-smoothstep(-.01,.01,d));', { w: 27, aspect: 1, cap: L('close: blurry', 'de cerca: borroso') }),
      plane('#2.1~0.6', PIX(26, 'length(p)-.32') + 'return grey(1.-smoothstep(-.005,.005,d));', { w: 27, aspect: 1, cap: L('far: steps', 'de lejos: escalones') }) ] },
    say('That 0.02 does not work for all sizes', 'Ese 0.02 no sirve para todos los tamaños', '#2.2'),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The idea', 'La idea'),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['an edge of one pixel, always', 'un borde de un pixel, siempre']], ['#5', ['And for that?', '¿Y para eso?'], ['how much the number changes per pixel', 'cuánto cambia el número por pixel']]),
    { k: 'row', at: '#6', items: [{ k: 'box', text: '0.30' }, { k: 'box', text: '0.34', at: '#6~0.4' }] },
    { k: 'row', at: '#6', items: [{ k: 'box', text: '0.31', at: '#6.1' }, { k: 'box', text: '0.35', at: '#6.1' }] },
    table('1fr 1.4fr 1fr', [['#6.1~0.4', '⟦dFdx(v)⟧', '0.34 - 0.30', '0.04'], ['#6.1~0.6', '⟦dFdy(v)⟧', '0.31 - 0.30', '0.01'], ['#6.1~0.8', '⟦fwidth(v)⟧', '0.04 + 0.01', '0.05']], { cls: 'mono', w: 72 }),
  ] },
  { id: 'maths', from: '#7', items: [
    kick('The distance, in pixels', 'La distancia, en pixeles'),
    { k: 'graph', at: '#8', h: 34, aspect: 2, x: [-0.02, 0.02], tx: [-0.02, 0, 0.02], curves: [{ f: 'clamp(0.5-x/a)', at: '#9' }], a: [0.01, ['#10.1', 0.003, 1.6]], probe: { at: '#9', x: [-0.012, ['#9', 0, 1.6], ['#9.1', 0.006, 1.6]] } },
    table('1fr 1fr 1fr', [['#9', '-0.01', '-1', ['1, inside', '1, dentro']], ['#9.1', '0', '0', ['0.5, half', '0.5, mitad']], ['#9.1~0.6', '0.01', '1', ['0, outside', '0, fuera']]], { at: '#8.1', w: 74, head: ['d', 'd / fwidth(d)', ['covered', 'cubierto']] }),
    lines(['#10', 'How much of the pixel is covered', 'Qué parte del pixel está cubierta'], ['#10.1', 'Closer: less change, and the division makes up for it', 'Más cerca: menos cambio, y la división lo compensa'], ['#10.2', 'The edge is always one pixel', 'El borde siempre mide un pixel']),
  ] },
  { id: 'grid', from: '#11', items: [
    kick('An infinite floor of lines', 'Un suelo de líneas infinito'),
    plane('#12', FLOOR + 'float a=max(step(l.x,.03),step(l.y,.03));vec2 s2=1.-smoothstep(vec2(.03)-w,vec2(.03)+w,l);float b=max(s2.x,s2.y);vec2 dw=max(vec2(.03),w*.5),s3=(1.-smoothstep(dw-w*.5,dw+w*.5,l))*clamp(.03/dw,0.,1.);s3=mix(s3,vec2(.06),clamp(w*2.-1.,0.,1.));float c=max(s3.x,s3.y);float v=mix(mix(a,b,A),c,B);return raw(vec3(.05,.06,.1)+vec3(.3,.8,.95)*v*(1.-sky));', { h: 44, res: 0.6, params: { A: [0, ['#17', 1, 0.4]], B: [0, ['#18', 1, 0.4]] }, cap: [{ at: 0, text: L('Method 0', 'Método 0') }, { at: '#17', text: L('Method 1', 'Método 1') }, { at: '#18', text: L('Method 2', 'Método 2') }] }),
    lines(['#14', 'Near the horizon, the point is farther', 'Cerca del horizonte, el punto está más lejos'], ['#15', 'Distance to the nearest line', 'Distancia a la línea más cercana'], ['#16.1', 'Yes or no: steps and flickering', 'Sí o no: escalones y parpadeo'], ['#17.1', 'Soft, but at the back everything fills up', 'Suave, pero al fondo se llena todo'], ['#18.1', 'Thinner than a pixel? One pixel wide, but weaker', '¿Más fina que un pixel? De un pixel, pero más débil'], ['#20', 'A detail smaller than a pixel: draw its <b>average</b>', 'Un detalle menor que un pixel: dibuja su <b>promedio</b>']),
  ] },
  { id: 'normals', from: '#21', items: [
    kick('Normals without data', 'Normales sin datos'),
    { k: 'vec', h: 32, aspect: 1.8, tilt: 0, arrows: [{ ang: 8, len: 0.85, at: '#22.1', color: 'pink', name: L('neighbor X', 'vecino X'), mono: false }, { ang: 38, len: 0.7, at: '#22.3', color: 'violet', name: L('neighbor Y', 'vecino Y'), mono: false }, { ang: 90, len: 0.9, at: '#22.4', color: 'mint', name: 'normal' }] },
    { k: 'row', items: [
      model('jar', { at: '#23', w: 34, h: 26, views: [{ frag: 'return raw(normalize(N)*.5+.5);' }], cap: L('stored normals', 'normales guardadas') }),
      model('jar', { at: '#23.3', w: 34, h: 26, views: [{ frag: 'vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,V)<0.)n=-n;return raw(n*.5+.5);' }], cap: '⟦cross(dFdx(p), dFdy(p))⟧' }) ] },
    lines(['#22', 'They also work with vectors', 'También funcionan con vectores'], ['#23.1', 'The shape changed: the stored ones are no longer useful', 'La forma cambió: las guardadas ya no sirven'], ['#24', 'The derivatives give you the new normals for free', 'Las derivadas te dan las normales nuevas gratis'], ['#26.1', 'If it points away from the camera, it is turned around', 'Si apunta lejos de la cámara, se le da la vuelta']),
  ] },
  { id: 'see', from: '#27', items: [
    kick('See it', 'Míralo'),
    see('derivatives', [['#28', 'choose'], ['#28~0.5', 'slide'], ['#29', 'slide@1'], ['#30', 'choose@1'], ['#30.1', 'Model'], ['#30.2', 'slide@3']]),
    lines(['#28.1', 'Look at the horizon', 'Mira el horizonte'], ['#29.1', 'With 0, it flickers', 'Con 0, parpadea'], ['#29.2', 'With 2, it is still', 'Con 2, está quieto'], ['#30.2', 'First deform it, then the flat normals', 'Primero deforma, después las normales planas']),
  ] },
  { id: 'care', from: '#32', items: [
    kick('Be careful with this', 'Cuidado con esto'),
    table('2em 1fr', [['#33', '1', ['They only exist in Fragment', 'Solo existen en Fragment']], ['#34', '2', ['Not inside an if: calculate them before', 'No dentro de un if: calcúlalas antes']], ['#35', '3', ['Jumps deceive them', 'Los saltos las engañan']]], { lit: true }),
    { k: 'graph', at: '#35', h: 28, aspect: 2.2, x: [0, 3], tx: [0, 1, 2, 3], curves: [{ f: 'fract(x)', jump: true, at: '#35' }], lines: [{ x: 1, at: '#35.1', color: 'pink', label: L('huge change', 'cambio enorme') }, { x: 2, at: '#35.1', color: 'pink' }] },
    mono('#35.2', '⟦fwidth(suelo)⟧, no ⟦fwidth(fract(suelo))⟧', { text: L('⟦fwidth(floor)⟧, not ⟦fwidth(fract(floor))⟧', '⟦fwidth(suelo)⟧, no ⟦fwidth(fract(suelo))⟧') }),
  ] },
  { id: 'try', from: '#36', items: [
    kick('Challenges', 'Retos'),
    plane('#37', 'vec2 q=(U-.5)*vec2(16.,10.);vec2 l=abs(fract(q+.5)-.5),k=abs(mod(floor(q+.5),5.));float t=max(step(l.x,k.x<.5?.13:.035),step(l.y,k.y<.5?.13:.035));float r=length((U-.5)*vec2(1.6,1.)),R=.25+.15*sin(T);float ri=step(abs(r-R),.006);return raw(vec3(.05)+vec3(.38,.94,.82)*mix(t,ri,A)*.85);', { h: 38, params: { A: [0, ['#39', 1, 0.6]] }, cap: [{ at: 0, text: L('Every fifth line, thicker', 'Cada quinta línea, más gruesa') }, { at: '#39', text: L('A ring of 3 pixels, at any size', 'Un anillo de 3 pixeles, a cualquier tamaño') }] }),
    say('<b>Explain it:</b> why does ⟦fwidth(d)⟧ work close and far, and 0.01 does not?', '<b>Explícalo:</b> ¿por qué ⟦fwidth(d)⟧ sirve de cerca y de lejos, y 0.01 no?', '#42'),
  ] },
];
