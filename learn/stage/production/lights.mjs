// Stage of "Five hundred lamps": store first, a limit for each lamp, zones, lists and what is gained.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// lamps on a grid of zones. A = how many are drawn, B = the grid, C = only the zone in the middle and what touches it
const MAP = (at, params, x) => plane(at, 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.03);vec2 z=floor(vec2(.05,.03)*vec2(10.)),k=floor(p*10.);float me=step(length(k-z),.1);float near=0.;for(int i=0;i<18;i++){float f=float(i);vec2 q=vec2(az(vec3(f,1.,3.))-.5,az(vec3(f,2.,3.))-.5)*vec2(1.6,1.)+.03*vec2(sin(T+f*2.),cos(T*.7+f));float d=length(p-q)/.24;float w=max(1.-d*d*d*d,0.);vec3 h=.55+.45*cos(f*1.7+vec3(0.,2.1,4.2));float on=step(f,A*18.);vec2 cc=(z+.5)*.1;float t=step(length(q-cc),.24+.07);c+=h*w*w*.55*on*mix(1.,mix(.12,1.,t),C);c=mix(c,h*mix(1.,mix(.35,1.,t),C),smoothstep(.014,.008,length(p-q))*on);}vec2 g=abs(fract(p*10.)-.5);c=mix(c,vec3(.5),smoothstep(.47,.495,max(g.x,g.y))*B*.5);c=mix(c,vec3(1.),me*C*smoothstep(.4,.46,max(g.x,g.y)));return raw(c);', { h: 38, params, ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Five hundred lamps', 'Quinientas lámparas') },
    { k: 'img', src: '/assets/production/luces.jpg', w: 90, at: '#1' },
    lines(['#2', 'Sparks, spells, lanterns', 'Chispas, hechizos, faroles'], ['#2.1', '<b>472 million</b> calculations', '<b>472 millones</b> de cálculos'], ['#2.2', 'And almost all of them give zero', 'Y casi todos dan cero']),
  ] },
  { id: 'first', from: '#4', items: [
    kick('First cost: light that nobody sees', 'Primer gasto: luz que nadie ve'),
    plane('#6', 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.05);float b=step(max(abs(p.x-.12),abs(p.y-.05)),.27);c=mix(c,vec3(1.,.55,.35),b);float a=step(length(p+vec2(.14,.04)),.27);c=mix(c,mix(vec3(.38,.75,.95),vec3(1.,.3,.3),.0),a);float s=a*b*(.5+.5*sin(T*4.));c=mix(c,vec3(1.,.2,.25),s*A*step(.5,fract((p.x+p.y)*18.)));return raw(c);', { h: 28, params: { A: [0, ['#6.1', 1, 0.6]] } }),
    need(['#6.2', ['What do I need?', '¿Qué necesito?'], ['know what is visible', 'saber qué se ve']], ['#6.4', ['And for that?', '¿Y para eso?'], ['store the data, light at the end', 'guardar los datos, iluminar al final']]),
    say('<b>Deferred rendering</b>', '<b>Deferred rendering</b>: luz diferida', '#6.6'),
  ] },
  { id: 'second', from: '#7', items: [
    kick('Second cost: lamps that do not reach', 'Segundo gasto: lámparas que no llegan'),
    MAP('#7', { A: 1, B: [0, ['#7.4', 1, 0.8]], C: [0, ['#7.4~0.5', 1, 0.8]] }),
    lines(['#7.2', 'A short list for each pixel', 'Una lista corta para cada pixel'], ['#7.4', 'Divide the view into zones', 'Dividir la vista en zonas'], ['#7.5', '<b>Clustered lighting</b>', '<b>Clustered lighting</b>']),
  ] },
  { id: 'limit', from: '#8', items: [
    kick('A lamp with a limit', 'Una lámpara con límite'),
    plane('#9', 'float x=U.x*1.25;float a=.045/(x*x+.05);float w=max(1.-x*x*x*x,0.);w*=w;float y=mix(a,a*w,A);vec3 c=vec3(.06);c=mix(c,vec3(.4),smoothstep(.012,.005,abs(U.y-.06-a*.95))*A);c=mix(c,vec3(1.,.75,.4)*.35,step(U.y,.06+y*.95)*step(.06,U.y));c=mix(c,vec3(1.,.75,.4),smoothstep(.016,.007,abs(U.y-.06-y*.95)));c=mix(c,vec3(1.,.48,.7),step(abs(x-1.),.004));return raw(c);', { h: 30, params: { A: [0, ['#10', 1, 1.4]] }, cap: L('pink line: the range', 'línea rosa: el alcance') }),
    mono('#11', ['(1 - (distance / range)⁴)²', '(1 - (distancia / alcance)⁴)²']),
    table('1fr 1fr 1fr 1fr', [['#11~0.5', '0.25', '0.5', '0.75', '1'], ['#11~0.8', '0.99', '0.88', '0.47', '0']], { cls: 'mono' }),
    lines(['#9.1', 'It goes down, but never reaches zero', 'Baja, pero nunca llega a cero'], ['#12', 'Near the lamp, nothing changes', 'Cerca de la lámpara, nada cambia'], ['#12.1', 'The cut happens at the end', 'El recorte ocurre al final']),
  ] },
  { id: 'zones', from: '#13', items: [
    kick('The zones', 'Las zonas'),
    plane('#14', 'vec2 p=vec2(U.x,U.y-.5);float z=p.x*20.+.5;float w=z*.022;float in1=step(abs(p.y),w);float s=log2(z/.5)/log2(60.)*24.;float e=mix((z-.5)/29.5*24.,s,A);float k=floor(e);float l=smoothstep(.1,.02,min(fract(e),1.-fract(e))*z/20.*mix(3.,1.4,A));vec3 c=mix(vec3(.05),mix(vec3(.18,.3,.5),vec3(.45,.25,.5),k/24.),in1);c=mix(c,vec3(.85),l*in1*.7);float r=abs(fract(p.y/w*4.5)-.5);c=mix(c,vec3(.6),step(.47,r)*in1*.5);return raw(c);', { h: 32, params: { A: [0, ['#15.2', 1, 1.6]] }, cap: L('from the side: the camera is on the left', 'de lado: la cámara está a la izquierda') }),
    say('16 × 9 × 24 = <b>3456</b>', '16 × 9 × 24 = <b>3456</b>', '#14'),
    lines(['#15.1', 'Near, a meter is half the screen', 'Cerca, un metro es media pantalla'], ['#15.2', 'Each layer, 19 % farther', 'Cada capa, un 19 % más lejana']),
  ] },
  { id: 'touch', from: '#16', items: [
    kick('Two spheres that touch', 'Dos esferas que se tocan'),
    plane('#16.1', 'vec2 p=(U-.5)*vec2(1.6,1.);vec2 a=vec2(-.28,0.),b=vec2(mix(.52,.13,A),0.);float ra=.22,rb=.26;float t=step(length(a-b),ra+rb);vec3 c=vec3(.05);c+=vec3(.1,.16,.24)*step(length(p-a),ra)+vec3(.35,.24,.1)*step(length(p-b),rb);vec3 k=mix(vec3(.6),vec3(.38,.94,.82),t);c=mix(c,k,smoothstep(.008,.003,min(abs(length(p-a)-ra),abs(length(p-b)-rb))));c=mix(c,k,step(abs(p.y),.004)*step(a.x,p.x)*step(p.x,b.x));vec2 q=abs(p-a);c=mix(c,vec3(.55,.75,1.),step(abs(max(q.x-.15,q.y-.13)),.004));return raw(c);', { h: 30, params: { A: [0, ['#16.2~0.5', 1, 1.6]] }, cap: L('zone · lamp', 'zona · lámpara') }),
    { k: 'row', at: '#17', items: [{ k: 'box', text: '3', cls: 'accent', at: '#17.1' }, { k: 'box', text: '17', at: '#17.1~0.6' }, { k: 'box', text: '204', at: '#17.1~0.7' }, { k: 'box', text: '390', at: '#17.1~0.8' }] },
    lines(['#16.2', 'distance < the sum of the radii', 'distancia < la suma de los radios'], ['#17.1', 'How many, and which ones', 'Cuántas, y cuáles'], ['#18.1', 'Who writes and who reads: the same calculation', 'Quien escribe y quien lee: la misma cuenta']),
  ] },
  { id: 'store', from: '#19', items: [
    kick('Store first, light later', 'Guardar primero, iluminar después'),
    { k: 'img', src: '/assets/production/guardado.jpg', w: 90, at: '#20' },
    table('2em 1.3fr 1fr', [['#20.2', '1', 'color', ['roughness', 'rugosidad']], ['#20.2+0.7', '2', 'normal', 'metal'], ['#20.2+1.4', '3', ['point', 'punto'], ['distance', 'distancia']]], { lit: true, w: 74 }),
    lines(['#21.1', 'They know nothing about lamps', 'No saben nada de lámparas'], ['#22.1', 'Its zone, its list, only those lamps', 'Su zona, su lista, solo esas lámparas'], ['#23.1', 'The same data hide the lamps behind', 'Los mismos datos esconden las de detrás']),
  ] },
  { id: 'see', from: '#24', items: [
    kick('See it', 'Míralo'),
    watch('lights', [['#25', 'choose'], ['#26', 'select:The same scene, with its depth'], ['#27', 'type:221184'], ['#28', 'pick@5'], ['#29', 'slide'], ['#30', 'slide@1'], ['#30.1', 'slide@1+1.6'], ['#30.2', 'slide@1+1.6'], ['#31', 'slide@3']]),
    lines(['#25', 'Seven passes, in order', 'Siete pases, en orden'], ['#26', '<b>The same scene, with its depth</b>', '<b>The same scene, with its depth</b>'], ['#27', '3456 × 64 = 221184', '3456 × 64 = 221184'], ['#29', 'Color, normal, roughness', 'Color, normal, rugosidad'], ['#30.1', 'Blue: few lamps. Orange: many', 'Azul: pocas. Naranja: muchas'], ['#31.1', 'The same image, another time', 'La misma imagen, otro tiempo']),
  ] },
  { id: 'gain', from: '#34', items: [
    kick('How much you gain', 'Cuánto se gana'),
    plane('#35', 'float x=U.x*14.;float a=step(.58,U.y)*step(U.y,.88),b=step(.14,U.y)*step(U.y,.44);vec3 c=vec3(.05);c=mix(c,vec3(1.,.42,.45),a*step(x,A));c=mix(c,vec3(.38,.94,.82),b*step(x,B));return raw(c);', { h: 20, aspect: 4, params: { A: [0, ['#35', 11.7, 1.4]], B: [0, ['#35~0.6', 3.5, 0.9]] } }),
    table('1.6fr 1fr', [['#35', ['every lamp', 'todas las lámparas'], '11.7 ms'], ['#35~0.6', ['only its zone', 'solo su zona'], '3.1 + 0.35 ms']]),
    lines(['#36', 'Identical, pixel by pixel', 'Idéntica, pixel por pixel'], ['#38', 'On a phone: zones, without storing images', 'En un teléfono: zonas, sin guardar imágenes']),
  ] },
  { id: 'try', from: '#39', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#40', '1', ['A larger range: what breaks?', 'Un alcance mayor: ¿qué se rompe?']], ['#41', '2', ['The point, from the distance', 'El punto, a partir de la distancia']], ['#42', '3', ['Add the light of the sky', 'Añadir la luz del cielo']]], { lit: true }),
    say('<b>Explain it:</b> why can a lamp be ignored?', '<b>Explícalo:</b> ¿por qué se puede ignorar una lámpara?', '#44'),
  ] },
];
