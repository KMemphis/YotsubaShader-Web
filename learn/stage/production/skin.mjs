// Stage of "Skin, cloth and light that gets through": thin areas, the red border, the fuzz and the drawn reflection.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
const N = 'vec2 p=(U-.5)*vec2(1.6,1.);float r=length(p)/.38;float s=smoothstep(1.,.985,r);vec3 n=vec3(p/.38,sqrt(max(1.-r*r,0.)));vec3 c=vec3(.07);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Skin, cloth and light<br>that gets through', 'Piel, tela y luz<br>que atraviesa') },
    { k: 'img', src: '/assets/production/cuerpo.jpg', w: 92, at: '#1' },
    table('1fr 1.8fr', [['#3.2', ['skin', 'piel'], ['it lets the light in', 'deja entrar la luz']], ['#4', ['cloth', 'tela'], ['it collects it at the edges', 'la recoge en los bordes']], ['#4.1', ['metal', 'metal'], ['it reflects what is around', 'refleja lo que hay alrededor']]], { lit: true }),
  ] },
  { id: 'through', from: '#5', items: [
    kick('The light that gets through', 'La luz que atraviesa'),
    plane('#6', 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=vec3(.07);float w=mix(.05,.2,smoothstep(-.1,-.3,p.y));float in1=step(abs(p.x),w)*step(abs(p.y),.4);float beam=step(abs(p.y-.14),.1)*step(p.x,-.05)+0.;c+=vec3(1.,.92,.7)*beam*.75;float low=step(abs(p.y+.3),.06)*step(p.x,-w);c+=vec3(1.,.92,.7)*low*.75;c=mix(c,vec3(.85,.6,.55),in1);float d=(p.x+w)/(2.*w);float g=step(abs(p.y-.14),.1);vec3 li=mix(vec3(1.,.9,.75),vec3(1.,.16,.1),sat(d*1.4));c=mix(c,li,in1*g*A);float dl=step(abs(p.y+.3),.06);c=mix(c,li*exp(-d*4.),in1*dl*A*.9*exp(-d*3.));c+=vec3(1.,.16,.1)*g*step(w,p.x)*exp(-(p.x-w)*3.)*.9*A;return raw(c);', { h: 34, params: { A: [0, ['#6.2', 1, 1.4]] }, cap: L('above, a thin part · below, a thick one', 'arriba, una parte fina · abajo, una gruesa') }),
    lines(['#6.1', 'The edges of the fingers look red', 'Los bordes de los dedos se ven rojos'], ['#6.3', 'Blood absorbs green and blue', 'La sangre absorbe el verde y el azul'], ['#8', 'Is the area thin?', '¿Es fina la zona?'], ['#9', 'Does the light come from behind?', '¿Viene la luz de detrás?']),
    mono('#12', '1, 0.16, 0.1'),
  ] },
  { id: 'behind', from: '#10', items: [
    kick('From behind', 'Desde detrás'),
    table('1.5fr 1fr 1fr', [['#10', ['behind', 'detrás'], '1', '1'], ['#10~0.4', ['at 45°', 'a 45°'], '0.71', '0.35'], ['#10~0.7', ['at the side', 'de lado'], '0', '0']], { head: ['', 'dot(v, -l)', ['cubed', 'al cubo']], lit: true }),
    lines(['#11', 'A little of the normal, and it is not flat', 'Un poco de la normal, y no se ve plana'], ['#12.1', 'A lot of red', 'Mucho rojo']),
  ] },
  { id: 'border', from: '#13', items: [
    kick('The border of the skin', 'La frontera de la piel'),
    plane('#14', N + 'vec3 l=normalize(vec3(cos(T*.4)*.9,.4,.45));float m=dot(n,l)*.5+.5;float k=smoothstep(.47,.53,m);vec3 b=vec3(.98,.84,.8);vec3 q=mix(b*vec3(.8,.58,.66),b,k);float ce=1.-smoothstep(0.,.11,abs(m-.5));q*=mix(vec3(1.),vec3(1.12,.62,.55),ce*.75*A);c=mix(c,min(q,1.),s);return raw(c);', { h: 34, params: { A: [0, ['#14.2', 1, 1.2]] } }),
    lines(['#14.1', 'Not straight from light to dark', 'No pasa directo de claro a oscuro'], ['#14.2', 'A redder band', 'Una franja más roja'], ['#15.3', 'The difference is the distance', 'La diferencia es la distancia'], ['#16', 'Red up, green and blue down', 'Sube el rojo, bajan el verde y el azul']),
  ] },
  { id: 'fuzz', from: '#17', items: [
    kick('The fuzz of the cloth', 'La pelusa de la tela'),
    plane('#18', N + 'float f=pow(1.-n.z,2.5);vec3 b=vec3(.16,.15,.32)*(.7+.3*n.y);b*=.94+.06*sin(U.x*260.)*sin(U.y*170.);c=mix(c,b+vec3(.6,.56,.95)*f*A,s);return raw(c);', { h: 32, params: { A: [0, ['#18.2', 1, 1.4]] } }),
    table('1fr 1fr 1fr 1fr', [['#19.2', '1', '0.5', '0.2', '0'], ['#19.2~0.4', '0', '0.18', '0.57', '1']], { cls: 'mono' }),
    lines(['#18', 'Thousands of small fibers', 'Miles de pelitos'], ['#18.2', 'At the edge, many at once', 'En el borde, muchos a la vez'], ['#20.1', 'The line has a cut', 'La línea tiene un corte'], ['#20.3', 'The fuzz grows little by little', 'La pelusa crece poco a poco']),
  ] },
  { id: 'metal', from: '#21', items: [
    kick('A drawn reflection', 'Un reflejo dibujado'),
    plane('#22', N + 'float a=T*.8;n=normalize(n+.12*vec3(sin(p.y*9.+a),cos(p.x*8.+a),0.));vec3 rr=reflect(vec3(0.,0.,-1.),n);vec3 q=mix(vec3(.12,.07,.24),vec3(.62,.72,1.),smoothstep(-.12,.2,rr.y));q=mix(q,vec3(1.),smoothstep(.72,.8,rr.y));c=mix(c,mix(vec3(.5),q,A),s);return raw(c);', { h: 32, params: { A: [0, ['#22.3', 1, 1.2]] } }),
    table('1fr 1.4fr', [['#23', 'r.Y < -0.12', ['the floor', 'el suelo']], ['#23~0.4', 'r.Y > 0.2', ['the sky', 'el cielo']], ['#23~0.8', 'r.Y > 0.8', ['the light above', 'la luz de arriba']]], { cls: 'mono' }),
    lines(['#24', 'The areas slide', 'Las zonas se deslizan'], ['#24.1', 'The eye recognizes metal', 'El ojo reconoce el metal'], ['#25.1', 'The blue channel says where', 'El canal azul dice dónde']),
  ] },
  { id: 'order', from: '#26', items: [
    kick('The order matters', 'El orden importa'),
    table('2em 1fr', [['#26.1', '1', ['head and shadow', 'la cabeza y la sombra']], ['#26.2', '2', ['multiply the color', 'multiplicar el color']], ['#26.2~0.35', '3', ['add light', 'sumar luz']], ['#26.2~0.7', '4', ['replace the color: metal', 'reemplazar el color: metal']]], { lit: true }),
    say('Metal at the end: the fuzz does not cover it', 'El metal al final: la pelusa no lo tapa', '#26.3'),
  ] },
  { id: 'see', from: '#27', items: [
    kick('See it', 'Míralo'),
    watch('skin', [['#28', 'choose'], ['#28.1', 'plus'], ['#29', 'type:-0.6+0'], ['#29.2', 'slide@1'], ['#30', 'slide@2'], ['#31', 'slide@3'], ['#32', 'slide@4']]),
    lines(['#29.1', 'The light, behind', 'La luz, detrás'], ['#29.2', 'The ears light up', 'Las orejas se encienden'], ['#30', 'The edge of the coat', 'El borde del abrigo'], ['#31', 'Buttons and buckles', 'Botones y hebillas'], ['#32.1', 'Each rule on its own', 'Cada regla por separado']),
  ] },
  { id: 'try', from: '#35', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#37', '1', ['A leaf against the light', 'Una hoja a contraluz']], ['#38', '2', ['Silk, with the ring of the hair', 'Seda, con el anillo del pelo']], ['#39', '3', ['A horizon in the metal', 'Un horizonte en el metal']]], { lit: true }),
    say('<b>Explain it:</b> multiply, add, replace', '<b>Explícalo:</b> multiplicar, sumar, reemplazar', '#41'),
  ] },
];
