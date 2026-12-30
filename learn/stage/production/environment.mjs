// Stage of "The light that comes from everywhere": the sum done before, two cubes, the part of the material.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
const SKY = 'vec3 sky(vec2 d){float y=d.y;vec3 c=mix(vec3(1.,.5,.25),vec3(.3,.25,.55),sat(y*1.4));return mix(c,vec3(.12,.18,.3),step(y,0.));}';
const S = (d) => `(${d}.y<0.?vec3(.1,.16,.27):mix(vec3(1.,.5,.25),vec3(.3,.25,.55),sat(${d}.y*1.4)))+vec3(1.,.8,.5)*pow(max(dot(${d},normalize(vec2(.8,.35))),0.),mix(300.,6.,B))*mix(2.,.7,B)`;
// a point with a circle of sky around it; A = how many directions it looks at, B = blur
const LOOK = (at, params, x) => plane(at, `vec2 p=(U-.5)*vec2(1.6,1.);float r=length(p);vec2 d=normalize(p+1e-5);vec3 c=vec3(.05);c=mix(c,${S('d')},step(.38,r)*step(r,.47));float a=atan(d.x,d.y);float f=abs(a-.7)/max(A,.001);float ray=A<.05?smoothstep(.02,.008,abs(a-.7)*r):step(f,1.)*step(.75,cos(a*90.))*.8;c=mix(c,vec3(1.,.95,.7),ray*step(r,.38)*step(.05,r));c=mix(c,vec3(.9),smoothstep(.05,.044,r));return raw(c);`, { h: 38, params, ...x });
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('The light that comes<br>from everywhere', 'La luz que llega<br>de todas partes') },
    { k: 'img', src: '/assets/production/cielo.jpg', w: 90, at: '#1' },
    lines(['#2', 'Three lamps, and black between them', 'Tres lámparas, y negro entre ellas'], ['#2.2', 'A metal reflects everything around it', 'Un metal refleja todo lo que tiene alrededor']),
  ] },
  { id: 'idea', from: '#4', items: [
    kick('The idea', 'La idea'),
    LOOK('#5', { A: [0.02, ['#6.1', 1.5, 2.5]], B: 0 }),
    lines(['#5.1', 'The light from any direction', 'La luz desde cualquier dirección'], ['#5.2', 'An image of everything around', 'Una imagen de todo el entorno'], ['#6.1', 'Hundreds of directions…', 'Cientos de direcciones…'], ['#6.2', '…in every pixel, in every image', '…en cada pixel, en cada imagen'], ['#6.4', 'Impossible', 'Imposible']),
  ] },
  { id: 'split', from: '#7', items: [
    kick('Do the sum before', 'Hacer la suma antes'),
    table('1.3fr 1fr', [['#7.2', ['the light, already mixed', 'la luz, ya mezclada'], ['once', 'una vez']], ['#7.2+1.2', ['how much is reflected', 'cuánta se refleja'], ['in every pixel', 'en cada pixel']]], { lit: true }),
    lines(['#8', '<i>Split sum</i>: the divided sum', '<i>Split sum</i>: la suma dividida'], ['#8.1', 'Almost every engine uses it', 'Lo usan casi todos los motores']),
  ] },
  { id: 'reflection', from: '#9', items: [
    kick('The reflection', 'El reflejo'),
    LOOK('#11', { A: [0.02, ['#11.1', 0.55, 1.2]], B: [0, ['#12', 1, 2.5]] }),
    table('1fr 1fr 1.4fr', [['#12.1', '0', '0', ['sharp', 'nítido']], ['#12.1+0.7', '0.5', '3', ['patches', 'manchas']], ['#12.1+1.4', '1', '6', ['a soft color', 'un color suave']]], { head: [['roughness', 'rugosidad'], ['level', 'nivel'], ''], w: 74, lit: true }),
    lines(['#11', 'Smooth: one direction', 'Lisa: una dirección'], ['#11.1', 'Rough: many, and blurry', 'Rugosa: muchas, y borroso'], ['#12', 'Each level, blurrier', 'Cada nivel, más borroso'], ['#13', 'One read replaces hundreds', 'Una lectura sustituye a cientos']),
  ] },
  { id: 'cube', from: '#14', items: [
    kick('A cube: six images', 'Un cubo: seis imágenes'),
    plane('#14', 'vec2 p=(U-.5)*vec2(1.6,1.)*1.5;float a=T*.5;vec3 ro=vec3(sin(a),.45,cos(a))*3.,f=normalize(-ro),r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f);vec3 rd=normalize(f*2.4+r*p.x+u*p.y);vec3 m=1./rd,n=m*ro,k=abs(m)*.8;vec3 t1=-n-k;float tn=max(max(t1.x,t1.y),t1.z),tf=min(min((-n+k).x,(-n+k).y),(-n+k).z);if(tn>tf)return raw(vec3(.05));vec3 h=ro+rd*tn,d=normalize(h);vec3 c=d.y<0.?vec3(.1,.16,.27):mix(vec3(1.,.5,.25),vec3(.3,.25,.55),sat(d.y*1.4));vec3 q=abs(h)/.8;float e=max(min(max(q.x,q.y),max(q.y,q.z)),min(max(q.x,q.y),q.z));float ed=max(min(q.x,q.y),max(min(q.y,q.z),min(q.x,q.z)));c=mix(c,vec3(1.),smoothstep(.95,.98,ed)*.7);return raw(c);', { h: 38 }),
    lines(['#14.1', 'Not with a UV…', 'No con una UV…'], ['#14.2', '…with a direction', '…con una dirección'], ['#14.3', '<b>samplerCube</b>', '<b>samplerCube</b>']),
  ] },
  { id: 'soft', from: '#15', items: [
    kick('The soft light', 'La luz suave'),
    LOOK('#16', { A: 1.5, B: 1 }),
    lines(['#16', 'Clay receives half of the sky', 'El barro recibe la mitad del cielo'], ['#16.1', 'Another cube: 32 pixels per side', 'Otro cubo: 32 pixeles por lado'], ['#16.2', 'It is read with the normal', 'Se lee con la normal'], ['#17', 'The Shader Viewer prepares both', 'El Shader Viewer prepara los dos'], ['#17.1', '<b>Irradiance</b>: the soft light', '<b>Irradiancia</b>: la luz suave']),
  ] },
  { id: 'part', from: '#18', items: [
    kick('How much is reflected', 'Cuánta se refleja'),
    plane('#19', 'vec2 p=(U-.5)*vec2(1.6,1.);vec2 q=vec2(abs(p.x)-.38,p.y);float r=length(q)/.33;if(r>1.)return raw(vec3(.05));float z=sqrt(1.-r*r);float f=pow(1.-z,5.);vec3 b=p.x<0.?vec3(.04):vec3(1.,.78,.45);vec3 v=mix(b*A,vec3(1.),f*B);return raw(pow(v,vec3(.6)));', { h: 34, params: { A: [0, ['#20', 1, 1]], B: [0, ['#21', 1, 1]] }, cap: L('clay · gold', 'barro · oro') }),
    mono('#22', 'f0 * A + B'),
    lines(['#20', 'From the front: the color, f0', 'De frente: el color, f0'], ['#21', 'From the side: almost everything', 'De lado: casi todo'], ['#23', 'Diffuse light: the rest, 1 - part', 'Luz difusa: el resto, 1 - parte']),
  ] },
  { id: 'code', from: '#24', items: [
    kick('The code', 'El código'),
    table('1fr 1.6fr', [['#25', ['Sky', 'Cielo'], ['each pixel looks in its direction', 'cada pixel mira en su dirección']], ['#26', 'InverseViewProjection', ['from the screen to the world', 'de la pantalla al mundo']], ['#27', ['Ambient', 'Ambiente'], ['derives from Material', 'deriva de Material']]], { lit: true }),
    plane('#28.1', 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 c=mix(vec3(.05),vec3(.4,.34,.28),step(p.y,-.12));vec2 o=vec2(0.,-.12),d=normalize(vec2(.8,mix(-.35,-.35,A)));vec2 q=p-o;float h=clamp(dot(q,d),0.,.6);float l=length(q-d*h);c=mix(c,mix(vec3(1.,.4,.4),vec3(.3),A),smoothstep(.014,.006,l));d=normalize(vec2(-.7,.8));h=clamp(dot(q,d),0.,.7);c=mix(c,vec3(1.,.95,.7),smoothstep(.014,.006,length(q-d*h)));return raw(c);', { h: 24, w: 60, params: { A: [0, ['#28.3', 1, 0.8]] } }),
    lines(['#28.1', 'It points into the model', 'Apunta hacia dentro del modelo'], ['#28.2', 'No light comes from there', 'De ahí no llega luz'], ['#28.3', '<b>open</b> turns it off', '<b>libre</b> lo apaga']),
  ] },
  { id: 'see', from: '#29', items: [
    kick('See it', 'Míralo'),
    watch('environment', [['#30', 'choose'], ['#30.1', 'sky'], ['#30.2', 'click@2'], ['#31', 'plus'], ['#31.1', 'Drawing'], ['#32', 'plus@1'], ['#33', 'spin'], ['#34', 'slide'], ['#35', 'slide@3']]),
    lines(['#30.1', 'The sun menu, <b>atardecer.hdr</b>', 'El menú del sol, <b>atardecer.hdr</b>'], ['#33.1', 'The light changes with the sky', 'La luz cambia con el cielo'], ['#34.1', 'From sharp to blurry', 'De nítido a borroso'], ['#35', 'Reflection, soft light, part, arriving', 'Reflejo, luz suave, parte, la que llega']),
  ] },
  { id: 'fresnel', from: '#38', items: [
    kick('Inside the scene', 'Dentro de la escena'),
    { k: 'img', src: '/assets/production/entorno.jpg', w: 92, at: '#38' },
    lines(['#38.1', 'Only the outline lights up', 'Solo se ilumina el contorno'], ['#38.2', 'It is Fresnel', 'Es Fresnel']),
    table('1.5fr 1fr', [['#40', ['the sky, 1348 × 684', 'el cielo, 1348 × 684'], '1.4 ms'], ['#40.1', ['three lamps with varnish', 'tres lámparas con barniz'], '1.2 ms']], { lit: true }),
  ] },
  { id: 'try', from: '#41', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#42', '1', ['Varnish that reflects the sky', 'Un barniz que refleja el cielo']], ['#43', '2', ['The lamp, where the sun is', 'La lámpara, donde está el sol']], ['#44', '3', ['A glass, with refract', 'Un cristal, con refract']]], { lit: true }),
    say('<b>Explain it:</b> why is one read enough?', '<b>Explícalo:</b> ¿por qué basta una lectura?', '#46'),
  ] },
];
