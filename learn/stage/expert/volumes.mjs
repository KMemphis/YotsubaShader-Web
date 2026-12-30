// Stage of "Clouds and volumes": a ray that goes in, what gets through each piece, the light inside, the holes, the layers.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// A steps, B random start, C coverage
const CLOUD = 'float dn(vec3 p,float co){float l=length(p*vec3(.72,1.2,1.));if(l>1.25)return 0.;return clamp((fb(p*2.1+vec3(T*.06,0.,T*.05),4)*.5+.5-co)*3.+.35-smoothstep(.2,1.2,l)*1.9,0.,1.);}vec3 cl(vec2 u,float n,float jit,float co,float li){vec3 ro=vec3(0.,0.,-2.7),rd=normalize(vec3(u*1.25,1.7));vec3 sun=normalize(vec3(.7,.65,-.35));float st=3./n,t=1.3+st*mix(.5,fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00583)))),jit),pa=1.;vec3 s=vec3(0.);for(int i=0;i<40;i++){if(float(i)>=n||pa<.02)break;vec3 p=ro+rd*t;float d=dn(p,co);if(d>.01){float sh=mix(0.,dn(p+sun*.25,co)+dn(p+sun*.55,co),li);float a=1.-exp(-d*st*4.5);vec3 c=mix(vec3(.16,.12,.35),vec3(1.,.66,.52)*1.05,exp(-sh*2.6));s+=c*a*pa;pa*=1.-a;}t+=st;}return s+pa*mix(vec3(.01,.01,.03),vec3(.04,.03,.09),u.y+.5);}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Clouds and volumes', 'Nubes y volúmenes') },
    { k: 'img', src: '/assets/expert/nebulosa.jpg', w: 88, at: '#2' },
    lines(['#2', 'A cloud has no surface', 'Una nube no tiene superficie'], ['#2.2', 'You can go in, and the light goes through it', 'Se puede entrar, y la luz la atraviesa']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('Go in and go on', 'Entrar y seguir'),
    plane('#4', 'vec2 p=(U-.5)*vec2(2.2,1.)*2.;float cd=length((p-vec2(.3,0.))*vec2(.75,1.25))+.12*sn(vec3(p*3.,1.));float in1=smoothstep(.85,.6,cd);vec3 c=mix(vec3(.05),vec3(.3,.28,.45),in1);float rx=mix(-2.,mix(-.7,1.9,B),A);c=mix(c,vec3(.95),step(abs(p.y),.012)*step(p.x,rx));float k=floor((p.x+2.)/.28+.5)*.28-2.;float dt=step(length(p-vec2(k,0.)),.055)*step(k,rx)*step(-.75,k)*B;c=mix(c,mix(vec3(.38,.94,.82),vec3(1.,.48,.7),smoothstep(.8,.5,length((vec2(k,0.)-vec2(.3,0.))*vec2(.75,1.25)))),dt);return raw(c);', { h: 28, aspect: 2.2, params: { A: [0, ['#4', 1, 1]], B: [0, ['#4.1', 1, 2.6, 'lin']] } }),
    table('2em 1fr', [['#5', '1', ['How much cloud is there here?', '¿Cuánta nube hay aquí?']], ['#6', '2', ['How much light reaches it?', '¿Cuánta luz le llega?']], ['#7', '3', ['How much does it cover?', '¿Cuánto tapa?']]], { lit: true }),
    lines(['#8.1', '<b>sum</b>: the light that already arrived', '<b>suma</b>: la luz que ya llegó'], ['#8.2', '<b>through</b>: from 1 down', '<b>pasa</b>: empieza en 1 y baja']),
  ] },
  { id: 'beer', from: '#9', items: [
    kick('What gets through', 'Lo que pasa'),
    { k: 'graph', at: '#10', h: 28, aspect: 2.2, x: [0, 1.5], tx: [0, 0.5, 1, 1.5], y: [0, 1], ty: [0, 0.5, 1], curves: [{ f: 'exp(-x)', at: '#10' }], probe: { at: '#10.1', x: [0, ['#10.1', 0.5, 0.8], ['#10.1+1', 1, 0.8], ['#10.1+2', 1.5, 0.8]] } },
    table('1fr 1fr 1fr', [['#10.1', ['piece 1', 'trozo 1'], '1 × 0.61', '0.61'], ['#10.1+1', ['piece 2', 'trozo 2'], '0.61 × 0.61', '0.37'], ['#10.1+2', ['piece 3', 'trozo 3'], '0.37 × 0.61', '0.22']], { w: 74 }),
    lines(['#11', 'Three of 0.5 = one of 1.5', 'Tres de 0.5 = uno de 1.5'], ['#11.2', '<b>Beer’s law</b>', '<b>Ley de Beer</b>'], ['#12.1', 'The back gives little: the front covers it', 'El fondo aporta poco: lo de delante lo tapa']),
  ] },
  { id: 'light', from: '#13', items: [
    kick('The light inside', 'La luz dentro'),
    plane('#14', 'vec2 u=(U-.5)*vec2(1.6,1.);return cl(u,34.,1.,.42,A);', { lib: CLOUD, h: 38, res: 0.45, params: { A: [0, ['#15', 1, 1]] }, cap: [{ at: 0, text: L('without measuring the light', 'sin medir la luz') }, { at: '#15', text: L('with two points towards the sun', 'con dos puntos hacia el sol') }] }),
    lines(['#14.1', '48 × 48: more than two thousand per pixel', '48 × 48: más de dos mil por pixel'], ['#15', 'Only two points', 'Solo dos puntos'], ['#15.1', 'One side bright, the other dark: volume', 'Un lado claro y otro oscuro: volumen']),
  ] },
  { id: 'shape', from: '#16', items: [
    kick('The holes', 'Los huecos'),
    { k: 'graph', at: '#17', h: 32, aspect: 2.2, x: [0, 6.28], y: [-0.5, 1], ty: [0, 0.5, 1], tx: [], a: [0, ['#17.1', 0.45, 2]], curves: [{ f: '0.5+0.28*sin(x*2)+0.17*sin(x*5+1)-a', at: '#17', color: 'mint' }], lines: [{ y: 0, at: '#17.2', color: 'pink' }] },
    lines(['#17', 'Noise, minus an amount', 'Un ruido, menos una cantidad'], ['#17.2', 'Below zero: empty air', 'Por debajo de cero: aire vacío']),
  ] },
  { id: 'steps', from: '#18', items: [
    kick('The layers', 'Las capas'),
    plane('#19', 'vec2 u=(U-.5)*vec2(1.6,1.);return cl(u,9.,A,.42,1.);', { lib: CLOUD, h: 42, res: 0.6, params: { A: [0, ['#19.1', 1, 1]] }, cap: [{ at: 0, text: L('all the rays, the same distances', 'todos los rayos, las mismas distancias') }, { at: '#19.1', text: L('each pixel starts in another place', 'cada pixel empieza en otro lugar') }] }),
    say('The layers become a fine grain', 'Las capas se convierten en un grano fino', '#19.2'),
  ] },
  { id: 'see', from: '#23', items: [
    kick('See it', 'Míralo'),
    see('volumes', [['#24', 'choose'], ['#25', 'slide'], ['#26', 'slide@1'], ['#27', 'slide@4']]),
    lines(['#25', '12 steps: the grain appears', '12 pasos: aparece el grano'], ['#26', 'Random at 0: the layers', 'Azar en 0: las capas'], ['#29', 'The grain is removed in the next chapter', 'El grano se quita en el capítulo siguiente']),
  ] },
  { id: 'game', from: '#30', items: [
    kick('In a game', 'En un juego'),
    slot(
      plane('#31', 'vec2 p=vec2(U.x*1.6,U.y);float h=.35+.2*sn(vec3(p.x*2.,1.,1.));vec3 c=mix(vec3(.25,.2,.35),vec3(.95,.6,.45),U.y);c=mix(c,vec3(.05,.06,.1),step(p.y,h));float ray=.5+.5*sin((p.x+p.y*.8)*18.+T*.2);float f=smoothstep(.55,.0,p.y+.12*fb(vec3(p*4.+T*.1,1.),3));c=mix(c,vec3(.9,.65,.55),f*.75);c+=vec3(.5,.3,.2)*pow(ray,4.)*smoothstep(1.,.2,p.y)*.35;return raw(c);', { out: '#32', h: 34 }),
      plane('#32', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float k=fract(T*.35);float r=length(p)+.35*fb(vec3(p*3.,T*.6),4);float R=.2+.7*sqrt(k);float m=smoothstep(R,R-.4,r);float hot=smoothstep(R*.8,0.,r)*(1.-k);vec3 c=mix(vec3(.01),vec3(.1,.08,.09),m*(1.-k*.7));c+=vec3(1.,.4,.1)*hot*2.;return c;', { out: '#33', h: 34 }),
      plane('#33', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float b=length(p*vec2(1.7,.8));float n=fb(vec3(p.x*3.,p.y*2.-T*1.4,T*.3),4)*.5+.5;float a=smoothstep(1.15,.4,b)*n*1.5;vec3 c=mix(vec3(.3,.1,.8),vec3(.3,.8,1.),n)*a*1.3;return mix(c,vec3(.01),smoothstep(.42,.38,length(p*vec2(1.9,.72))));', { h: 34 })),
    table('1fr', [['#31', ['Fog in a valley, with rays of light', 'Niebla en un valle, con rayos de luz']], ['#32', ['Explosions you can go into', 'Explosiones en las que se puede entrar']], ['#33', ['An aura with real volume', 'Un aura con volumen de verdad']]], { lit: true, w: 74 }),
    say('Half or a quarter of the size, few steps, and then clean', 'A la mitad o a un cuarto del tamaño, pocos pasos, y después limpiar', '#34'),
  ] },
  { id: 'when', from: '#35', items: [
    kick('When, and when not', 'Cuándo sí y cuándo no'),
    table('1.3fr 1fr', [['#35', ['the camera goes in, or the light changes', 'la cámara entra, o la luz cambia'], ['volume', 'volumen']], ['#35~0.5', ['it is seen from far away', 'se ve desde lejos'], ['an image is enough', 'basta una imagen']]]),
  ] },
  { id: 'try', from: '#36', items: [
    kick('Challenges', 'Retos'),
    plane('#37', 'vec2 u=(U-.5)*vec2(1.6,1.);float n=fb(vec3(u*4.+vec2(T*.1,0.),T*.1),4)*.5+.5;float lo=smoothstep(.1,-.45,u.y)*n*1.4;float cl1=smoothstep(.45,.1,length(u))*n*1.5;float fl=step(.88,fract(T*.7))*exp(-length(u-vec2(.12,.05))*7.);float ri=exp(-pow((length(u*vec2(.8,1.6))-.4)*8.,2.))*n*1.6;vec3 a=vec3(.6,.62,.75)*lo,b=vec3(.3,.25,.5)*cl1+vec3(.8,.85,1.)*fl*2.5,c=mix(vec3(1.,.4,.6),vec3(.4,.6,1.),U.x)*ri;return vec3(.01)+mix(mix(a,b,A),c,B)*.8;', { h: 36, params: { A: [0, ['#38', 1, 0.5]], B: [0, ['#39', 1, 0.5]] }, cap: [{ at: 0, text: L('Only near the floor', 'Solo cerca del suelo') }, { at: '#38', text: L('Lightning inside', 'Un relámpago dentro') }, { at: '#39', text: L('A ring', 'Un anillo') }] }),
    say('<b>Explain it:</b> why are two counts kept?', '<b>Explícalo:</b> ¿por qué se llevan dos cuentas?', '#41'),
  ] },
];
