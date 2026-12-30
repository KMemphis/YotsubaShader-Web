// Stage of "Face, eyes and hair": the order in which the face goes dark, the deep iris, the eyes over the hair and the ring.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
// the same formula as the chapter on a simple face. A = the turn of the light in degrees, B = the two details, C = shows the number instead of the light
const FACE = (at, params, x) => plane(at, 'vec2 p=(U-.5)*vec2(1.6,1.);float w=.29*pow(max(1.-pow(abs(p.y+.01)/.4,2.5),0.),.5)*mix(1.,.8,smoothstep(.0,-.4,p.y));float in1=smoothstep(w,w-.008,abs(p.x));float x=clamp(p.x/.3,-1.,1.);float fr=cos(A*.01745)*.5+.5;float y=p.y*-.3+.0;float lim=.52-.36*x;float ch=1.-smoothstep(.02,.05,abs(x+.42)*.22+abs(y)*.6);lim-=ch*.25*B;float dn=sat((-p.y-.03)/.07);lim+=step(-.13*dn,x)*step(x,0.)*step(-.1,p.y)*step(p.y,-.03)*.2*B;float k=smoothstep(lim-.012,lim+.012,fr);vec3 skin=vec3(1.,.9,.87);vec3 c=vec3(.07);c=mix(c,mix(skin*vec3(.92,.6,.68),skin,k),in1);c=mix(c,vec3(lim),in1*C);vec2 e=vec2(abs(p.x)-.125,p.y+.02);float eye=smoothstep(.04,.034,length(e*vec2(1.,.72)));float lash=smoothstep(.014,.008,abs(e.y-.052+e.x*e.x*4.))*step(abs(e.x),.06);c=mix(c,vec3(.55,.12,.25)*(1.-C)+C*lim*.6,eye*in1);c=mix(c,vec3(.2,.1,.2),lash*in1*(1.-C));float hy=.12+.05*abs(fract(p.x*7.)-.5);float hd=smoothstep(.36,.352,length(p*vec2(1.,.86)-vec2(0.,.07)));c=mix(c,vec3(.68,.6,.8)*(.55+.45*mix(1.,step(p.x,p.x)*k,.7)),hd*max(step(hy,p.y),1.-in1)*step(-.2,p.y)*(1.-C));float m=smoothstep(.006,.002,abs(p.y+.255+p.x*p.x*2.))*step(abs(p.x),.05);c=mix(c,vec3(.75,.3,.35),m*(1.-C));float an=A*.01745;vec2 s=vec2(sin(an),cos(an))*vec2(.62,-.38);c=mix(c,vec3(1.,.9,.6),smoothstep(.035,.028,length(p-s)));return raw(c);', { h: 38, params, ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Face, eyes and hair', 'Rostro, ojos y pelo') },
    { k: 'img', src: '/assets/production/cara.jpg', w: 72, at: '#1' },
    lines(['#2.3', 'Each relief makes its own patch', 'Cada relieve hace su mancha'], ['#2.4', 'And the patches jump', 'Y las manchas saltan'], ['#3.1', 'Do not calculate it: <b>decide</b> it', 'No calcularla: <b>decidirla</b>']),
  ] },
  { id: 'order', from: '#5', items: [
    kick('A shadow that you decide', 'Una sombra decidida'),
    FACE('#6', { A: [0, ['#8.2', 60, 1.2], ['#8.2~0.35', 95, 1.2], ['#8.2~0.7', 150, 1.4], ['#8.3', 45, 1.5]] }, { cap: L('yellow: the light that goes around', 'amarillo: la luz que da la vuelta') }),
    lines(['#7.1', 'Without the normal', 'Sin la normal'], ['#7.2', 'Each point stores a number', 'Cada punto guarda un número'], ['#8.1', 'In front: everything lit', 'De frente: todo encendido'], ['#8.2', 'First the far cheek, then the nose', 'Primero la mejilla contraria, luego la nariz'], ['#8.3', 'Compare two numbers', 'Comparar dos números']),
  ] },
  { id: 'turn', from: '#9', items: [
    kick('The turn of the light', 'El giro de la luz'),
    FACE('#10', { A: [0, ['#11.1', 45, 0.8], ['#11.1~0.4', 90, 0.8], ['#11.1~0.7', 135, 0.8]] }, { h: 28 }),
    table('1fr 1fr 1fr 1fr', [['#11.1', '0°', '45°', '90°', '135°'], ['#11.1~0.2', '1', '0.85', '0.5', '0.15']], { cls: 'mono' }),
    lines(['#10.1', 'The face turns with the character', 'La cara gira con el personaje'], ['#10.2', 'The light, seen from the model', 'La luz, vista desde el modelo']),
  ] },
  { id: 'number', from: '#12', items: [
    kick('The number of each point', 'El número de cada punto'),
    FACE('#13', { A: [45, ['#14.1', 100, 2]], C: [0, ['#13.2', 1, 0.8], ['#14', 0, 0.8]] }, { h: 28 }),
    table('1.4fr 1fr 1fr', [['#13.3', ['near cheek', 'mejilla de la luz'], '1', '0.16'], ['#13.3~0.4', ['nose', 'nariz'], '0', '0.52'], ['#13.3~0.8', ['far cheek', 'mejilla contraria'], '-1', '0.88']], { head: ['', 'x', ['limit', 'límite']] }),
    say('0.52 - 0.36 * x', '0.52 - 0.36 * x', '#13.3', { cls: 's-mono' }),
  ] },
  { id: 'details', from: '#15', items: [
    kick('Two details', 'Dos detalles'),
    FACE('#16', { A: [95, ['#17', 70, 1.4]], B: [0, ['#16.2', 1, 1]] }),
    lines(['#16', 'The triangle of light', 'El triángulo de luz'], ['#16.2', 'The limit goes down 0.25', 'El límite baja 0.25'], ['#17', 'The shadow of the nose', 'La sombra de la nariz'], ['#18', 'In a studio: painted in a texture', 'En un estudio: pintado en una textura']),
  ] },
  { id: 'iris', from: '#19', items: [
    kick('Eyes with depth', 'Ojos con profundidad'),
    plane('#20', 'vec2 p=(U-.5)*vec2(1.6,1.);float v=sin(T*1.1);vec2 e=p*vec2(1.,1.25);float sh=smoothstep(.34,.333,length(e-vec2(0.,-.06)))*smoothstep(.36,.353,length(e+vec2(0.,-.06)));vec2 q=p-vec2(.09*v*A,0.);float r=length(q);vec3 c=mix(vec3(.07),vec3(.95),sh);vec3 ir=mix(vec3(.95,.3,.42),vec3(.25,.05,.25),smoothstep(-.12,.16,q.y));ir=mix(ir,vec3(.06,.02,.08),smoothstep(.065,.055,r));ir=mix(ir,vec3(1.,.7,.6),smoothstep(.02,.0,abs(r-.11))*.4);c=mix(c,ir,sh*smoothstep(.2,.194,r));c=mix(c,vec3(1.),sh*smoothstep(.035,.03,length(p-vec2(-.06,.08))));c=mix(c,vec3(1.,.48,.7),smoothstep(.02,.014,length(p-vec2(.62*v,-.44))));return raw(c);', { h: 34, params: { A: [0, ['#21.2', 1, 1]] }, cap: L('pink: the camera', 'rosa: la cámara') }),
    mono('#22.1', ['view.X / view.Z * Sink', 'vista.X / vista.Z * Hundir']),
    lines(['#20.2', 'It has to look inside the eye', 'Que parezca estar dentro del ojo'], ['#21.2', 'What is deeper moves', 'Lo que está al fondo se mueve'], ['#21.3', 'Read the texture in another place', 'Leer la textura en otro lugar'], ['#23', 'A limit, so that it never becomes huge', 'Un límite, para que nunca sea enorme']),
  ] },
  { id: 'over', from: '#24', items: [
    kick('Eyes through the hair', 'Ojos a través del pelo'),
    plane('#25', 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=mix(vec3(.07),vec3(1.,.9,.87),step(abs(p.x),.62));vec3 k=c;vec2 e=vec2(abs(p.x)-.27,p.y+.08);float in1=smoothstep(.13,.124,length(e*vec2(1.,.8)));vec3 ir=mix(vec3(.95,.3,.42),vec3(.25,.05,.25),smoothstep(-.1,.1,e.y));float br=smoothstep(.016,.01,abs(e.y-.2+e.x*e.x*1.5))*step(abs(e.x),.13);c=mix(c,ir,in1);c=mix(c,vec3(.35,.25,.35),br);float g=abs(fract(p.x*4.2+.1)-.5)*2.;float h=step(-.12+.16*g,p.y)*step(abs(p.x),.66);vec3 hc=vec3(.75,.68,.82)*(.85+.15*sin(p.x*70.));c=mix(c,hc,h);c=mix(c,mix(c,mix(ir,vec3(.35,.25,.35),br),.38*A),max(in1,br)*h);return raw(c);', { h: 34, params: { A: [0, ['#28', 1, 1.2]] } }),
    table('2em 1fr', [['#27', '1', ['only the eye', 'solo el ojo']], ['#28', '2', ['without comparing the distance', 'sin comparar la distancia']], ['#29', '3', ['almost transparent: 0.38', 'casi transparente: 0.38']], ['#30', '4', ['only from the front', 'solo de frente']]], { lit: true }),
  ] },
  { id: 'ring', from: '#32', items: [
    kick('The ring of the hair', 'El anillo del pelo'),
    plane('#33', 'vec2 p=(U-.5)*vec2(1.6,1.);float r=length(p)/.4;float s=smoothstep(1.,.985,r);vec3 n=vec3(p/.4,sqrt(max(1.-r*r,0.)));vec3 l=normalize(vec3(.3*sin(T*.6),.75,.6)),h=normalize(l+vec3(0.,0.,1.));vec3 t=normalize(vec3(0.,-1.,0.)-n*dot(vec3(0.,-1.,0.),n)+.0001);float th=dot(normalize(t+n*.18),h);float a=pow(sqrt(max(1.-th*th,0.)),90.);float d=.5+.5*sin(atan(n.x,n.z)*46.)*sin(atan(n.x,n.z)*17.);float ring=mix(a,smoothstep(.25,.5,a*(.45+d*.6)),B);float dot1=pow(max(dot(n,h),0.),90.);vec3 b=vec3(.62,.52,.72)*(.6+.4*max(dot(n,l),0.))*mix(1.,.88+.12*sin(atan(n.x,n.z)*46.),A);vec3 c=mix(vec3(.07),b+mix(dot1,ring,A)*.75,s);return raw(c);', { h: 36, params: { A: [0, ['#33.1', 1, 1.2]], B: [0, ['#37.2', 1, 1.2]] } }),
    lines(['#33', 'A sphere: a point', 'Una esfera: un punto'], ['#33.1', 'Hair: a ring', 'El pelo: un anillo'], ['#34', 'Threads: only their direction matters', 'Hilos: solo importa su dirección'], ['#35.2', 'Down, along the head', 'Hacia abajo, pegado a la cabeza'], ['#36.1', 'Perpendicular: 0, and the ring shines', 'Perpendicular: 0, y el anillo brilla'], ['#37.2', 'With strands, an irregular edge', 'Con mechones, un borde irregular']),
  ] },
  { id: 'see', from: '#39', items: [
    kick('See it', 'Míralo'),
    watch('face', [['#40', 'choose'], ['#40.1', 'lift'], ['#41', 'plus'], ['#42', 'plus@1'], ['#42.1', 'select:The previous image'], ['#43', 'plus@2'], ['#44', 'type:0.94'], ['#44.1', 'slide@1'], ['#45', 'slide@3'], ['#46', 'slide@4'], ['#46.1', 'turn@2']]),
    lines(['#40.1', 'Right button: raise the camera', 'Botón derecho: subir la cámara'], ['#42.1', 'On top, almost transparent', 'Encima, casi transparente'], ['#44.1', 'Without the map, with the map', 'Sin el mapa, con el mapa'], ['#45', 'The iris moves inside the eye', 'El iris se mueve dentro del ojo'], ['#46.1', 'The ring stays at the same height', 'El anillo se queda a la misma altura']),
  ] },
  { id: 'try', from: '#49', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#51', '1', ['Use the height of the light', 'Usar la altura de la luz']], ['#52', '2', ['A second ring', 'Un segundo anillo']], ['#53', '3', ['Eyes that tremble', 'Ojos que tiemblan']]], { lit: true }),
    say('<b>Explain it:</b> why is it cleaner than the normal?', '<b>Explícalo:</b> ¿por qué es más limpia que con la normal?', '#55'),
  ] },
];
