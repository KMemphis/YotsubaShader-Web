// Stage of "The final scene": one decision per part, five passes, the room, the guardian, what to take away.
import { L, kick, say, slot, plane, model, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// room with ten columns over water: A columns, B water that reflects, C moving normal
const ROOM = 'float mp(vec3 p){float a=atan(p.z,p.x),s=.6283185;a=mod(a+s*.5,s)-s*.5;vec2 q=length(p.xz)*vec2(cos(a),sin(a));float c=length(q-vec2(3.,0.))-.24;float cap=length(max(vec3(abs(q.x-3.),abs(p.y-2.3),abs(q.y))-vec3(.34,.1,.34),0.))-.05;float ba=length(max(vec3(abs(q.x-3.),abs(p.y),abs(q.y))-vec3(.34,.12,.34),0.))-.05;return min(min(c,min(cap,ba)),5.2-length(p.xz));}vec3 sh(vec3 ro,vec3 rd){float t=.05;for(int i=0;i<60;i++){float d=mp(ro+rd*t);if(d<.004)break;t+=d*.9;if(t>12.)break;}vec3 p=ro+rd*t;vec2 e=vec2(.01,0.);vec3 n=normalize(vec3(mp(p+e.xyy)-mp(p-e.xyy),mp(p+e.yxy)-mp(p-e.yxy),mp(p+e.yyx)-mp(p-e.yyx)));vec3 l=vec3(0.,1.,0.)-p;float ld=length(l);float g=max(dot(n,l/ld),0.)/(1.+ld*ld*.35);float wall=smoothstep(4.6,5.1,length(p.xz));vec3 c=vec3(.015,.018,.045)+vec3(.2,.75,1.)*g*1.7+vec3(.14,.1,.32)*pow(max(dot(n,normalize(vec3(-.6,.5,.3))),0.),1.5)*.5;return mix(c,c*.22+vec3(.02,.015,.05),wall)+vec3(.25,.8,1.)*.0035/max(.004,dot(cross(rd,vec3(0.,1.,0.)-ro),cross(rd,vec3(0.,1.,0.)-ro)));}';
const EYE = 'float an=T*.12;vec3 ro=vec3(sin(an)*2.3,1.2,cos(an)*2.3);vec2 u=(U-.5)*vec2(1.6,1.);vec3 f=normalize(vec3(-ro.x,-.38,-ro.z)),r=normalize(cross(f,vec3(0.,1.,0.))),v=cross(r,f);vec3 rd=normalize(f*1.05+r*u.x*1.25+v*u.y*1.25);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('The final scene', 'La escena final') },
    { k: 'img', src: '/assets/expert/santuario.jpg', w: 90, at: '#1' },
    lines(['#1.1', 'Each technique is where it solves a problem', 'Cada técnica está donde resuelve un problema'], ['#2.1', 'The hardest thing: deciding which one to use', 'Lo más difícil: decidir cuál usar'], ['#4', 'A stone guardian wakes up, at night, over calm water', 'Un guardián de piedra despierta, de noche, sobre agua en calma'], ['#4.1', 'The energy lights the columns', 'La energía ilumina las columnas']),
  ] },
  { id: 'decide', from: '#5', items: [
    kick('One decision per part', 'Una decisión por cada parte'),
    table('1fr 1.3fr', [['#5', ['Room', 'Sala'], ['distances: simple and repeated', 'distancias: simple y repetida']], ['#5~0.3', ['Water', 'Agua'], ['it is calm: move the normal', 'está en calma: mover la normal']], ['#5~0.6', ['Reflection', 'Reflejo'], ['a second ray', 'un segundo rayo']], ['#6', ['Guardian', 'Guardián'], ['a model: a lot of detail', 'un modelo: mucho detalle']], ['#6~0.4', ['Glow', 'Resplandor'], ['two lines: fewer readings', 'dos líneas: menos lecturas']]]),
    say('Look at the <b>why</b>: you have to be able to do that part alone', 'Mira el <b>porqué</b>: esa parte tienes que saber hacerla tú', '#6.1'),
  ] },
  { id: 'passes', from: '#7', items: [
    kick('Five passes', 'Cinco pases'),
    flow([['s', 14, 25, '#7', ['Room', 'Sala'], { cls: 'accent' }], ['g', 14, 78, '#7~0.3', ['Guardian', 'Guardián'], { cls: 'accent' }], ['h', 50, 78, '#7~0.5', ['Blur 1, 0', 'Desenfoque 1, 0']], ['v', 86, 78, '#7~0.65', ['Blur 0, 1', 'Desenfoque 0, 1']], ['f', 86, 25, '#7~0.8', 'Final', { cls: 'accent' }]], [['s', 'g', '#7~0.3'], ['g', 'h', '#7~0.5'], ['h', 'v', '#7~0.65'], ['v', 'f', '#7~0.8', { dot: 'pink' }]], { aspect: 2, h: 40 }),
  ] },
  { id: 'room', from: '#8', items: [
    kick('The room', 'La sala'),
    plane('#9', EYE + 'vec3 c;float tw=-ro.y/min(rd.y,-1e-4);float t=.05;for(int i=0;i<60;i++){float d=mp(ro+rd*t);if(d<.004)break;t+=d*.9;if(t>12.)break;}if(rd.y<0.&&tw<t){vec3 p=ro+rd*tw;float w=.05*C;vec3 n=normalize(vec3(sn(vec3(p.xz*4.,T*.6))*w,1.,sn(vec3(p.zx*4.+7.,T*.6))*w));vec3 rf=reflect(rd,n);float fr=.03+.97*pow(1.-max(dot(-rd,n),0.),5.);c=mix(vec3(.01,.02,.05),sh(p,rf),mix(0.,mix(.75,fr*1.6,step(.99,E)),B));}else c=sh(ro,rd);return c*1.5;', { lib: ROOM, h: 42, res: 0.7, params: { B: [0, ['#11', 1, 0.8]], C: [0, ['#11.1', 1, 1]], E: [0, ['#12', 1, 0.6]] } }),
    lines(['#9', 'The same camera as the model', 'La misma cámara que el modelo'], ['#9.2', '⟦InverseViewProjection⟧: from the screen to the world', '⟦InverseViewProjection⟧: de la pantalla al mundo'], ['#9.3', 'far - near = direction', 'lejano - cercano = dirección'], ['#10', 'The ten columns are only one', 'Las diez columnas son una sola'], ['#11.1', 'A normal that trembles, and a ray that bounces', 'Una normal que tiembla, y un rayo que rebota'], ['#12', 'Fresnel: from the front, the bottom. From the side, the reflection', 'Fresnel: de frente, el fondo. De lado, el reflejo']),
  ] },
  { id: 'guardian', from: '#13', items: [
    kick('The guardian', 'El guardián'),
    model('dragon', { at: '#13', w: 66, h: 42, views: [{ frag: 'vec3 l=normalize(vec3(.4,.8,.5));float n=fb(L*7.,4)*.5+.5,y=L.y/2.6+.5;float f=pow(1.-max(dot(N,V),0.),3.);float ve=exp(-abs(sn(L*5.))*16.);float up=smoothstep(A+.05,A-.15,y);vec3 c=mix(vec3(.05,.055,.07),vec3(.17,.17,.2),n)*(.3+.9*max(dot(N,l),0.));return c+vec3(.2,.9,1.)*(ve*up*1.8+f*up*.8);' }], params: { A: [0, ['#14', 1.2, 6]] } }),
    lines(['#14', '⟦texelFetch⟧: one exact pixel, without mixing', '⟦texelFetch⟧: un pixel exacto, sin mezclar'], ['#14.1', 'Column and sky: their average means nothing', 'Columna y cielo: su media no significa nada'], ['#15.1', '⟦discard()⟧ turns off early-Z', '⟦discard()⟧ desactiva el early-Z'], ['#15.2', 'Accepted: it is only one object', 'Se acepta: es un solo objeto'], ['#17', 'The blur makes the glow', 'El desenfoque hace el resplandor']),
  ] },
  { id: 'see', from: '#19', items: [
    kick('See it', 'Míralo'),
    see('sanctuary', [['#20', 'choose'], ['#21', 'plus'], ['#22', 'plus@1'], ['#23', 'plus@3'], ['#24', 'slide']]),
    lines(['#21.1', 'It reads the distance: output 2', 'Lee la distancia: output 2'], ['#22', 'Two blurs: 1, 0 and 0, 1', 'Dos desenfoques: 1, 0 y 0, 1'], ['#23.1', 'Sharp: the guardian. Blurry: the last blur', 'Nítida: el guardián. Borrosa: el último desenfoque'], ['#24', 'Move the progress, and turn the camera', 'Mueve el avance, y gira la cámara']),
  ] },
  { id: 'remove', from: '#26', items: [
    kick('What to take away', 'Qué quitar'),
    table('1.2fr 1fr', [['#28', ['without glow', 'sin resplandor'], ['is the energy lost?', '¿se pierde la energía?']], ['#29', ['without the second ray', 'sin el segundo rayo'], ['is the place lost?', '¿se pierde el lugar?']], ['#30', ['half the steps', 'la mitad de pasos'], ['do you notice?', '¿lo notas?']]], { lit: true }),
    say('If nobody notices, <b>your game is now faster</b>', 'Si nadie se da cuenta, <b>tu juego ya es más rápido</b>', '#31'),
  ] },
  { id: 'try', from: '#32', items: [
    kick('Challenges', 'Retos'),
    plane('#33', EYE + 'vec3 c=sh(ro,rd);float tw=-ro.y/min(rd.y,-1e-4);float t=.05;for(int i=0;i<60;i++){float d=mp(ro+rd*t);if(d<.004)break;t+=d*.9;if(t>12.)break;}if(rd.y<0.&&tw<t){vec3 p=ro+rd*tw;float rr=length(p.xz);vec3 n=normalize(vec3(p.x,0.,p.z)/max(rr,.1)*sin(rr*14.-T*4.)*.12*exp(-rr*.5)*B+vec3(0.,1.,0.));c=mix(vec3(.01,.02,.05),sh(p,reflect(rd,n)),.6);}c*=1.5;return mix(c,c*vec3(2.2,.75,.55)+vec3(.16,.06,.05),A*(1.-B));', { lib: ROOM, h: 36, res: 0.7, params: { A: [0, ['#33', 1, 2]], B: [0, ['#34', 1, 0.8]] }, cap: [{ at: 0, text: L('Dawn: which three numbers?', 'Amanece: ¿qué tres números?') }, { at: '#34', text: L('Waves born at its feet', 'Ondas que nacen en sus pies') }, { at: '#35', text: L('First the sentence and the table', 'Primero la frase y la tabla') }] }),
    say('<b>Explain it:</b> defend the opposite option', '<b>Explícalo:</b> defiende la opción contraria', '#37'),
  ] },
];
