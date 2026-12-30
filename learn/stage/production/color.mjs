// Stage of "Light without a limit": the proportion of a color, the rule of the tutorial, three curves and the last pass.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// three bars, one per channel. A = how much light, B = the white line, C = which curve (0 cut, 1 divide, 2 keep the hue)
const TONE = 'vec3 e=vec3(1.,.16,.02)*A;float m=max(e.x,.001);float s=max(m-.6,0.);float k=m<.6?m:.6+.4*s/(s+.4);float w=m<.6?0.:1.-1./(.025*(m-k)+1.);vec3 hue=mix(e*(k/m),vec3(k),w);vec3 q=C<.5?min(e,vec3(1.)):C<1.5?mix(min(e,vec3(1.)),e/(e+1.),C>.5?1.:0.):hue;';
const BARS = (at, params, x) => plane(at, TONE + 'if(U.x>.68){vec2 p=(U-vec2(.84,.5))*vec2(1.6,1.);return raw(mix(vec3(.05),pow(q,vec3(1./2.2)),smoothstep(.215,.205,length(p))));}float i=floor(U.x/.68*3.),f=fract(U.x/.68*3.);float v=i<.5?q.x:i<1.5?q.y:q.z;vec3 h=i<.5?vec3(1.,.35,.35):i<1.5?vec3(.35,.9,.5):vec3(.35,.55,1.);float y=(U.y-.1)/.75;vec3 c=vec3(.06);c=mix(c,h,step(abs(f-.5),.3)*step(0.,y)*step(y,v));c=mix(c,vec3(1.),step(abs(y-1.),.006)*step(U.x,.66));return raw(c);', { h: 34, params, ...x });
const CRACK = 'vec2 p=(U-.5)*vec2(1.6,1.)*3.;float n=fb(vec3(p,T*.12),4);float d=abs(n-.5);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Light without a limit', 'Luz sin límite') },
    { k: 'img', src: '/assets/production/curvas.jpg', w: 92, at: '#1.1' },
    lines(['#2', 'Orange fire that shines a lot', 'Fuego naranja que brille mucho'], ['#2.1', 'You raise the light: yellow', 'Subes la luz: amarillo'], ['#2.2', 'You raise it more: white', 'La subes más: blanco'], ['#2.3', 'The color you chose is lost', 'El color que elegiste se pierde']),
  ] },
  { id: 'why', from: '#3', items: [
    kick('Why the color is lost', 'Por qué se pierde el color'),
    BARS('#4', { A: [1, ['#5', 24, 2]], C: 0 }),
    table('1.4fr 1fr 1fr 1fr', [['#4.1', ['the color', 'el color'], '1', '0.16', '0.02'], ['#5', '× 24', '24', '3.84', '0.48'], ['#6.1', ['on the screen', 'en la pantalla'], '1', '1', '0.48']], { cls: 'mono', lit: true }),
    lines(['#4.2', 'Orange is a proportion', 'El naranja es una proporción'], ['#6.1', 'Red with green: yellow', 'Rojo con verde: amarillo'], ['#6.3', 'The mistake is in the last step', 'El error está en el último paso']),
  ] },
  { id: 'idea', from: '#7', items: [
    kick('The idea', 'La idea'),
    need(['#8', ['What do I need?', '¿Qué necesito?'], ['24 has to fit in 1, with its proportion', 'que 24 quepa en 1, con su proporción']], ['#9', ['And for that?', '¿Y para eso?'], ['a curve: tone mapping', 'una curva: tone mapping']], ['#10', ['And for that?', '¿Y para eso?'], ['the light has to arrive whole', 'que la luz llegue entera']]),
  ] },
  { id: 'rule', from: '#11', items: [
    kick('The rule of this tutorial', 'La regla de este tutorial'),
    flow([['a', 14, 50, '#12', ['pass', 'pase']], ['b', 40, 50, '#12~0.4', ['pass', 'pase']], ['c', 70, 50, '#12.1', ['last pass', 'último pase'], { cls: 'accent' }]], [['a', 'b', '#12~0.4', { label: ['light', 'luz'], ly: -14 }], ['b', 'c', '#12.1', { label: ['light', 'luz'], ly: -14 }]], { aspect: 2.6, h: 24 }),
    lines(['#12', 'Every pass works with light', 'Todos los pases trabajan con luz'], ['#12.1', 'Only the last one, with screen color', 'Solo el último, con color de pantalla'], ['#13', '<b>HDR</b>: it stores values above 1', '<b>HDR</b>: guarda valores mayores que 1'], ['#13.1', '16 bits per channel', '16 bits por canal']),
  ] },
  { id: 'gamma', from: '#14', items: [
    kick('Two different numbers', 'Dos números diferentes'),
    plane('#15', 'float g=pow(U.x,2.2);float d=abs(U.y-g)/(1.+2.2*pow(U.x,1.2));vec3 c=vec3(.06)+.05*step(.97,max(fract(U.x*4.),fract(U.y*4.)));c=mix(c,vec3(.38,.94,.82),smoothstep(.012,.004,d));float x=A;c=mix(c,vec3(1.,.48,.7),smoothstep(.022,.014,length((U-vec2(x,pow(x,2.2)))*vec2(1.6,1.))));return raw(c);', { h: 32, params: { A: [0.25, ['#15.1', 0.75, 2.5], ['#16', 0.5, 0.8]] }, cap: L('number in the image → real light', 'número de la imagen → luz real') }),
    table('1fr 1.2fr 1fr', [['#16.3', ['numbers', 'números'], '0.5 + 0.5', '1'], ['#16.3+1.5', ['light', 'luz'], '0.22 + 0.22', '0.69']], { cls: 'mono', lit: true }),
    lines(['#16.1', 'Light adds up', 'La luz se suma'], ['#17', 'To light → calculate → to the screen', 'A luz → cuentas → a la pantalla'], ['#17.1', 'Normal, roughness, metal: data, not colors', 'Normal, rugosidad, metal: datos, no colores']),
  ] },
  { id: 'one', from: '#18', items: [
    kick('Curve 1: divide', 'Curva 1: dividir'),
    mono('#20', ['light / (light + 1)', 'luz / (luz + 1)']),
    BARS('#20', { A: [1, ['#20.1~0.5', 24, 1.4]], C: 1 }),
    lines(['#20.1', '1 → 0.5 · 24 → 0.96', '1 → 0.5 · 24 → 0.96'], ['#20.2', 'Each channel separately', 'Cada canal por separado'], ['#21', 'Green is almost equal to red: yellow', 'El verde casi iguala al rojo: amarillo']),
  ] },
  { id: 'two', from: '#22', items: [
    kick('Curve 2: contrast', 'Curva 2: contraste'),
    plane('#23', 'float x=U.x*3.;float a=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float b=x/(x+1.);vec3 c=vec3(.06);c=mix(c,vec3(.4),smoothstep(.014,.006,abs(U.y-b*.95)));c=mix(c,vec3(1.,.48,.7),smoothstep(.02,.008,abs(U.y-a*.95)*(U.x<.25?.5:1.)));return raw(c);', { h: 34, cap: L('pink: curve 2 · gray: curve 1', 'rosa: curva 2 · gris: curva 1') }),
    lines(['#23.1', 'Darker shadows, lighter middle', 'Sombras más oscuras, centro más claro'], ['#23.2', 'It also changes the hue', 'También cambia el tono']),
  ] },
  { id: 'three', from: '#24', items: [
    kick('Curve 3: keep the hue', 'Curva 3: conservar el tono'),
    BARS('#25', { A: [0.5, ['#27', 2, 1], ['#28', 24, 1.5]], C: 2 }),
    table('2em 1fr', [['#26', '1', ['Below 0.6: nothing changes', 'Menos de 0.6: nada cambia']], ['#27', '2', ['The excess: between 0.6 and 1', 'Lo que sobra: entre 0.6 y 1']], ['#28', '3', ['The three × new / largest', 'Los tres × nuevo / mayor']], ['#29.1', '4', ['And a little white', 'Y un poco de blanco']]], { lit: true }),
  ] },
  { id: 'embers', from: '#31', items: [
    kick('A shader that gives a lot of light', 'Un shader que da mucha luz'),
    slot(
      plane('#33', CRACK + 'return grey(n);', { out: '#34~0.6', h: 38, cap: L('a layer of noise', 'una capa de ruido') }),
      plane('#34~0.6', CRACK + 'return raw(mix(vec3(n*.35),vec3(.38,.94,.82),smoothstep(.018,.008,d)));', { out: '#34.1~0.4', h: 38, cap: L('where it is 0.5', 'donde vale 0.5') }),
      plane('#34.1~0.4', CRACK + 'float g=exp(-d*28.);vec3 e=vec3(1.,.16,.02)*g*A;return raw(vec3(.03,.03,.05)+e/(1.+max(e.x,0.)*.9)+max(e.x-1.,0.)*.03);', { h: 38, params: { A: [1, ['#34.1~0.7', 8, 1.5]] }, cap: L('exp turns it into a glow', 'exp la convierte en brillo') })),
    say('It returns light. It knows nothing about the screen.', 'Devuelve luz. No sabe nada de la pantalla.', '#35'),
  ] },
  { id: 'last', from: '#36', items: [
    kick('The last pass', 'El último pase'),
    plane('#37', 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 e=mix(vec3(.05,.08,.2),vec3(.9,.45,.2),U.y)+vec3(1.,.7,.4)*.05/(length(p-vec2(.25,.12))+.02);e*=.25*exp2(A);return raw(pow(e/(e+1.),vec3(.6)));', { h: 34, params: { A: [0, ['#38.1~0.4', 1, 0.5], ['#38.1~0.6', 2, 0.5], ['#38.1~0.8', -1, 0.6]] } }),
    table('1fr 1fr', [['#38.1~0.4', '⟦exp2⟧(1)', '× 2'], ['#38.1~0.6', '⟦exp2⟧(2)', '× 4'], ['#38.1~0.8', '⟦exp2⟧(-1)', '× 0.5']], { cls: 'mono', w: 60, lit: true }),
    say('<b>Exposure</b>: how much light comes in', '<b>Exposición</b>: cuánta luz entra', '#38'),
  ] },
  { id: 'free', from: '#39', items: [
    kick('An almost free measurement', 'Una medida casi gratis'),
    table('1fr 1fr 1.2fr', [['#41.1', 'Fragment', ['every pixel', 'cada pixel'], ['132 million', '132 millones']], ['#41.3', 'Vertex', ['3 times', '3 veces'], ['192 reads', '192 lecturas']]], { lit: true }),
    lines(['#40', 'The shader chooses the exposure', 'El shader elige la exposición'], ['#41.2', 'The same for the whole image', 'Igual para toda la imagen'], ['#42', 'The same result in every pixel? Do not do it in every pixel', '¿Lo mismo en todos los pixeles? No lo hagas en cada pixel'], ['#43', 'The average, with ⟦log2⟧', 'La media, con ⟦log2⟧'], ['#43.2', '1000 counts as 10', '1000 cuenta como 10']),
  ] },
  { id: 'see', from: '#44', items: [
    kick('See it', 'Míralo'),
    watch('color', [['#45', 'choose'], ['#46', 'plus'], ['#47', 'slide:0'], ['#48', 'slide@3'], ['#48.1', 'slide@3+1.2'], ['#48.2', 'slide@3+1.2'], ['#49', 'slide@5'], ['#50', 'tint']].map((k) => (k[1] === 'slide:0' ? ['#47', 'slide'] : k))),
    lines(['#47', 'Curves 0, 1 and 3', 'Curvas 0, 1 y 3'], ['#48.1', 'Yellow and red: above 1', 'Amarillo y rojo: pasa de 1'], ['#49.1', 'The orange stays', 'El naranja se mantiene'], ['#50', 'And the blue too', 'Y el azul también']),
  ] },
  { id: 'when', from: '#53', items: [
    kick('When to use each curve', 'Cuándo usar cada curva'),
    table('2em 1fr', [['#53', '1', ['To try something quickly', 'Para probar algo rápido']], ['#53+0.4', '2', ['Realistic scenes', 'Escenas realistas']], ['#53+0.8', '3', ['Effects, anime, chosen colors', 'Efectos, anime, colores elegidos']]]),
    lines(['#54', '<b>Once</b>, in the last pass', '<b>Una vez</b>, en el último pase'], ['#54.1', 'Two curves: a gray image', 'Dos curvas: una imagen gris']),
  ] },
  { id: 'try', from: '#55', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#56', '1', ['A curve 4: half 2, half 3', 'Una curva 4: mitad 2, mitad 3']], ['#57', '2', ['Cracks with two colors', 'Grietas con dos colores']], ['#58', '3', ['An exposure that changes little by little', 'Una exposición que cambia poco a poco']]], { lit: true }),
    say('<b>Explain it:</b> why does orange turn yellow?', '<b>Explícalo:</b> ¿por qué el naranja se vuelve amarillo?', '#60'),
  ] },
];
