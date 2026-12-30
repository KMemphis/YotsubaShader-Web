// Stage of "Randomness and accumulation": a few readings per image, an average with one texture, trails, better randomness, motion.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const PIC = 'float pic(vec2 p){float r=length(p-vec2(-.15,.05));float s=sqrt(max(0.,.1-r*r))*3.1;float l=clamp(dot(normalize(vec3(p-vec2(-.15,.05),.22)),normalize(vec3(.5,.6,.6))),0.,1.);float fl=.62-.35*smoothstep(.42,.05,length((p-vec2(-.3,-.32))*vec2(1.,2.4)));return r<.316?.12+.85*l:mix(.3,fl,step(p.y,-.12));}';
// A = how many images have been averaged
const GRAIN = 'vec2 k=floor(gl_FragCoord.xy/2.);vec2 p=(U-.5)*vec2(1.6,1.);float v=pic(p),s=0.;float f=floor(T*20.);float n=max(1.,A);float g=az(vec3(k,f))-.5;v+=g*.75/sqrt(n);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Randomness and<br>accumulation', 'Azar y<br>acumulación') },
    plane('#1', GRAIN + 'return raw(vec3(v)*vec3(1.,.93,.98));', { lib: PIC, h: 42, params: { A: [1, ['#1', 60, 4]] } }),
    lines(['#1', 'A little in each image, and the average', 'Un poco en cada imagen, y el promedio'], ['#2.1', 'There is no time for all in one image', 'No hay tiempo para todas en una sola imagen']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('The idea', 'La idea'),
    need(['#4', ['What do I need?', '¿Qué necesito?'], ['100 readings per pixel', '100 lecturas por pixel']], ['#5', ['Do they have to be now?', '¿Tienen que ser ahora?'], ['no: the next image is almost the same', 'no: la siguiente es casi igual']], ['#6', ['Then?', '¿Entonces?'], ['a few in each image', 'unas pocas en cada imagen']]),
    plane('#6', 'vec2 n=vec2(20.,5.),k=floor(U*n),f=fract(U*n);float id=k.x+(4.-k.y)*20.;float g=step(.12,f.x)*step(.12,f.y);float im=floor(id/12.);float on=step(im,A*8.-.5)*step(id,95.5);vec3 c=mix(vec3(.13),.55+.4*cos(im*.8+vec3(0.,2.1,4.2)),on);return raw(mix(vec3(.05),c,g));', { h: 22, aspect: 3.4, params: { A: [0, ['#6', 1, 5, 'lin']] }, cap: L('12 readings × 8 images = 96', '12 lecturas × 8 imágenes = 96') }),
  ] },
  { id: 'average', from: '#8', items: [
    kick('An average with one texture', 'Un promedio con una textura'),
    { k: 'code', at: '#9.1', cls: 's-short', code: L(cs('', 'average = mix(average, fresh, 0.08f);'), cs('', 'promedio = mix(promedio, nueva, 0.08f);')) },
    { k: 'graph', at: '#10', h: 32, aspect: 2.2, x: [0, 60], tx: [0, 20, 40, 60], y: [0, 1], ty: [0, 0.5, 1], curves: [{ f: '1-exp(-x*0.0834)', at: '#10', color: 'mint' }, { f: 'exp(-x*0.0834)', at: '#10.1', color: 'pink' }] },
    lines(['#10', '8 % closer each time', 'Un 8 % más cerca cada vez'], ['#10.1', 'The old ones weigh less and less', 'Las antiguas pesan cada vez menos'], ['#11', 'It reads its own previous image: ping-pong', 'Lee su propia imagen anterior: ping-pong']),
  ] },
  { id: 'trails', from: '#12', items: [
    kick('The trails', 'Las estelas'),
    slot(
      plane('#13', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 c=vec3(.1,.1,.16);float m=0.;for(int i=1;i<22;i++){float t=T-float(i)*.045;m=max(m,step(length(p-vec2(sin(t*1.7)*1.1,.0)),.3)*pow(.88,float(i)));}c=mix(c,vec3(1.,.48,.7),m*.75*(1.-A));float d=length(p-vec2(sin(T*1.7)*1.1,0.));c=mix(c,vec3(1.,.55,.72),step(d,.3));return raw(c);', { out: '#15', h: 30, params: { A: 0 } }),
      plane('#15', 'vec2 k=floor(U*3.),f=fract(U*3.);float g=step(.05,f.x)*step(.05,f.y);float v=.42+.25*az(vec3(k,7.));return raw(vec3(v)*mix(.2,1.,g));', { aspect: 1, w: 30, h: 26, cap: L('the nine pixels around', 'los nueve pixeles de alrededor') })),
    need(['#14', ['What do I need?', '¿Qué necesito?'], ['is the stored color still possible here?', '¿el color guardado sigue siendo posible aquí?']], ['#15', ['How do I know?', '¿Cómo lo sé?'], ['the nine pixels of the new image', 'los nueve pixeles de la imagen nueva']], ['#15.1', ['Out of the range?', '¿Fuera del rango?'], ['limit it', 'lo limito a ese rango']]),
  ] },
  { id: 'see', from: '#19', items: [
    kick('See it', 'Míralo'),
    see('accumulate', [['#20', 'choose'], ['#21', 'plus'], ['#21.2', 'Textures'], ['#22.1', 'slide'], ['#23', 'slide@2']]),
    lines(['#22.1', 'New at 1: the grain. At 0.08: clean', 'Nuevo en 1: el grano. En 0.08: limpia'], ['#23', '0.02: the movement drags', '0.02: el movimiento se arrastra'], ['#25.1', 'The randomness has to change in each image', 'El azar tiene que cambiar en cada imagen']),
  ] },
  { id: 'random', from: '#26', items: [
    kick('Which randomness?', '¿Qué azar?'),
    { k: 'row', items: [
      plane('#27', 'vec2 k=floor(U*48.);return grey(step(.5,az(vec3(k,1.))));', { w: 38, aspect: 1, cap: L('real randomness: stains', 'azar de verdad: manchas') }),
      plane('#28', 'vec2 k=floor(U*48.);return grey(step(.5,fract(52.9829189*fract(dot(k,vec2(.06711056,.00583715))))));', { w: 38, aspect: 1, cap: 'interleaved gradient noise' }) ] },
    say('And it only costs one line', 'Y solo cuesta una línea', '#28'),
  ] },
  { id: 'camera', from: '#29', items: [
    kick('When the camera moves', 'Cuando se mueve la cámara'),
    plane('#30', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;vec3 c=vec3(.08);vec2 a=vec2(-.75,-.2),b=vec2(.6,.25);c=mix(c,vec3(.35,.3,.5),step(length(p-a),.26));c=mix(c,vec3(1.,.48,.7),step(length(p-b),.26));vec2 d=b-a,q=p-a;float l=length(d);d/=l;float al=dot(q,d),ac=dot(q,vec2(-d.y,d.x));float ar=step(abs(ac),.018)*step(.3,al)*step(al,l-.3)+step(abs(ac),(al-.26)*.6)*step(.26,al)*step(al,.4);return raw(mix(c,vec3(1.),min(ar,1.)*A));', { h: 28, params: { A: [0, ['#30.1', 1, 0.6]] }, cap: L('now, and where it was before', 'ahora, y dónde estaba antes') }),
    table('1fr 1.7fr', [['#32', 'TAA', ['moves the camera less than a pixel, and averages', 'mueve la cámara menos de un pixel, y promedia']], ['#33', 'DLSS, FSR, XeSS', ['draw smaller and complete the details', 'dibujan más pequeño y completan los detalles']], ['#34', 'Ray tracing', ['one or two rays, the rest from the past', 'uno o dos rayos, el resto del pasado']]], { lit: true }),
    lines(['#30.1', 'A motion vector per pixel', 'Un vector de movimiento por pixel'], ['#30.3', 'Where does what is here come from?', '¿De dónde viene lo que está aquí?']),
  ] },
  { id: 'try', from: '#35', items: [
    kick('When to use it, and challenges', 'Cuándo usarla, y retos'),
    table('1.3fr 1fr', [['#35', ['a grain that changes in each image', 'un grano que cambia en cada imagen'], ['yes', 'sí']], ['#35~0.5', ['things that move very fast', 'cosas que se mueven muy rápido'], ['with care', 'con cuidado']]]),
    table('2em 1fr', [['#37', '1', '⟦Frame * 0.618f⟧'], ['#38', '2', ['More New where the image changed', 'Más Nuevo donde la imagen cambió']], ['#39', '3', ['Shadows with 4 readings', 'Sombras con 4 lecturas']]], { lit: true }),
    say('<b>Explain it:</b> why does the grain disappear?', '<b>Explícalo:</b> ¿por qué desaparece el grano?', '#41'),
  ] },
];
