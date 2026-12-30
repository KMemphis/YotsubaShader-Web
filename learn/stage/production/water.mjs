// Stage of "Water": the narrow crest, five waves, how much bounces, the bent ray, the tries to find the floor, the color that remains and the foam.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Water', 'Agua') },
    { k: 'img', src: PIC + 'agua.jpg', w: 92, at: '#1' },
    lines(['#2.2', 'The sea is missing', 'Falta el mar'], ['#3.1', 'No model, no new image', 'Sin modelo ni imagen nueva'], ['#6', 'What shape does it have?', '¿Qué forma tiene?'], ['#7', 'What part of the light bounces?', '¿Qué parte de la luz rebota?'], ['#8', 'And the part that goes in?', '¿Y la parte que entra?'], ['#9', 'Where does it break?', '¿Dónde se rompe?']),
  ] },
  { id: 'wave', from: '#11', items: [
    kick('A narrow crest', 'Una cresta estrecha'),
    plane('#12', 'vec2 p=vec2(U.x*1.6,U.y);float k=9.,am=.085;float x=p.x;for(int i=0;i<6;i++)x=p.x-A*am*cos(k*x-T*1.6);float h=.45+am*sin(k*x-T*1.6);vec3 c=mix(vec3(.2,.13,.3),vec3(.95,.55,.45),U.y);float d=h-p.y;c=mix(c,mix(vec3(.02,.2,.27),vec3(.1,.55,.55),smoothstep(.3,0.,d)),smoothstep(0.,.006,d));for(int i=0;i<17;i++){float x0=float(i)*.1;vec2 q=vec2(x0+A*am*cos(k*x0-T*1.6),.45+am*sin(k*x0-T*1.6));c=mix(c,vec3(1.),smoothstep(.013,.009,length(p-q)));}return raw(c);', { h: 32, params: { A: [0, ['#13.1', 1, 1.6]] } }),
    table('1.4fr 1fr 1.4fr', [['#13.2', ['the crest', 'la cresta'], '1', ['does not move', 'no se mueve']], ['#13.2~0.5', ['on the sides', 'a los lados'], '0', ['toward the crest', 'hacia la cresta']]], { lit: true, head: [['place', 'lugar'], ['rises', 'sube'], ['sideways', 'de lado']] }),
    lines(['#12.1', 'A surface that goes up and down', 'Una superficie que suba y baje'], ['#12.4', 'Crest and valley, equally round', 'Cresta y valle, iguales de redondos'], ['#13.1', 'The points move toward the crest', 'Los puntos van hacia la cresta'], ['#14.1', 'Gerstner wave', 'Ola de Gerstner']),
  ] },
  { id: 'five', from: '#15', items: [
    kick('Five waves', 'Cinco olas'),
    plane('#16', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.2;vec2 d=vec2(.8,-.6);float L=1.,a=.5,h=0.;vec2 g=vec2(0.);for(int i=0;i<5;i++){float on=sat(1.+A-float(i));float k=6.2832/L,f=k*dot(d,p)-sqrt(k*2.)*T;h+=a*sin(f)*on;g+=d*cos(f)*a*k*on;d=vec2(d.x*.36-d.y*.93,d.x*.93+d.y*.36);L*=.63;a*=.6;}float s=sat(.45+dot(g,vec2(.7,.6))*.09);vec3 c=mix(vec3(.02,.16,.25),vec3(.12,.55,.58),s);c=mix(c,vec3(1.,.75,.62),smoothstep(.72,1.,s)*.8);return raw(c);', { h: 34, params: { A: [0, ['#16.1', 4, 2.4]] } }),
    table('1fr 1fr 1fr', [['#16.2', '1', '0.62', '0.0090'], ['#16.2~0.3', '2', '0.39', '0.0054'], ['#16.2~0.6', '3', '0.25', '0.0032']], { head: [['wave', 'ola'], ['length', 'largo'], ['height', 'alto']] }),
    lines(['#16', 'A single one repeats', 'Una sola se repite'], ['#16.1', 'Add five', 'Suma cinco'], ['#17.1', 'The long one moves faster', 'La larga avanza más rápido'], ['#17.2', 'Time by the root of k', 'Tiempo por la raíz de k'], ['#19.1', 'Each wave tilts the normal', 'Cada ola inclina la normal'], ['#20.1', 'The small ones: only the normal', 'Las pequeñas: solo la normal']),
  ] },
  { id: 'fresnel', from: '#21', items: [
    kick('How much light bounces', 'Cuánta luz rebota'),
    plane('#22', 'vec2 p=vec2(U.x*1.6,U.y);vec2 o=vec2(.8,.42);float an=mix(1.45,.12,A);vec2 v=vec2(-cos(an),sin(an));float nv=sin(an),f=.02+.98*pow(1.-nv,5.);vec3 c=p.y<.42?vec3(.03,.2,.25):vec3(.12,.1,.18);vec2 q=p-o;float t=dot(q,v);c=mix(c,vec3(1.),smoothstep(.008,.004,length(q-v*max(t,0.))));vec2 r=vec2(-v.x,v.y);t=dot(q,r);c=mix(c,vec3(1.,.55,.7),smoothstep(.008,.004,length(q-r*max(t,0.)))*(.12+.88*f));vec2 w=vec2(-v.x*.75,-sqrt(1.-v.x*v.x*.5625));t=dot(q,w);c=mix(c,vec3(.35,.9,.85),smoothstep(.008,.004,length(q-w*max(t,0.)))*(1.-f*.95));return raw(c);', { h: 32, params: { A: [0, ['#22.2', 1, 2.2]] } }),
    table('1.4fr 1fr 1fr', [['#23.1', ['down', 'hacia abajo'], '1', '2 %'], ['#23.1~0.3', ['halfway', 'a media altura'], '0.5', '5 %'], ['#23.1~0.6', ['far away', 'lejos'], '0.2', '34 %'], ['#24', ['the horizon', 'el horizonte'], '0.05', '78 %']], { lit: true, head: ['', 'nv', ['bounces', 'rebota']] }),
    lines(['#22.1', 'At your feet, the sand', 'A tus pies, la arena'], ['#22.3', 'At the horizon, the sky', 'En el horizonte, el cielo'], ['#23', 'The Fresnel rule', 'La regla de Fresnel'], ['#24.1', 'The two parts add up to 1', 'Las dos partes suman 1']),
  ] },
  { id: 'reflect', from: '#25', items: [
    kick('What bounces', 'Lo que rebota'),
    plane('#26', 'vec2 p=vec2(U.x*1.6,U.y);vec2 a=vec2(.3,.2),l=normalize(vec2(1.,.42+.1*sin(T)));vec3 c=mix(vec3(.95,.55,.45),vec3(.3,.2,.45),U.y);float h=.2*step(p.x,.0)+.72*exp(-pow((p.x-1.18)/.24,2.));c=mix(c,mix(vec3(.45,.4,.38),vec3(.95),smoothstep(.55,.62,p.y)),smoothstep(0.,.006,h-p.y));c=mix(c,vec3(.03,.25,.3),smoothstep(.006,0.,p.y-.2));vec2 v=vec2(-l.x,l.y),q=p-a;c=mix(c,vec3(1.),smoothstep(.008,.004,length(q-v*max(dot(q,v),0.))));float t=.03,go=1.;for(int i=0;i<16;i++){vec2 s=a+l*t;float hs=.72*exp(-pow((s.x-1.18)/.24,2.));float hit=step(s.y,hs);c=mix(c,hit>.5?vec3(1.,.4,.45):vec3(1.,.95,.6),smoothstep(.014,.009,length(p-s))*go*step(float(i),A*16.));go*=1.-hit;t+=.03+t*.09;}return raw(c);', { h: 34, params: { A: [0, ['#27.4', 1, 2.4]] } }),
    lines(['#26.2', 'Almost always, the sky', 'Casi siempre, el cielo'], ['#27', 'The mountain should be seen too', 'La montaña también debe verse'], ['#27.4', 'The path of the shadow, in another direction', 'El camino de la sombra, en otra dirección'], ['#27.6', 'Greater height: there is mountain', 'Más altura: hay montaña'], ['#28', 'Four colors are enough', 'Bastan cuatro colores']),
  ] },
  { id: 'bend', from: '#29', items: [
    kick('The ray bends', 'El rayo se dobla'),
    plane('#30', 'vec2 p=vec2(U.x*1.6,U.y);vec2 o=vec2(.8,.52);float an=.75+.6*sin(T*.7);vec2 v=vec2(-sin(an),cos(an));vec3 c=p.y<o.y?vec3(.03,.24,.29):vec3(.13,.11,.2);vec2 q=p-o;c=mix(c,vec3(.6),smoothstep(.004,.002,abs(q.x))*.35);c=mix(c,vec3(1.),smoothstep(.009,.005,length(q-v*max(dot(q,v),0.))));vec2 s=-v;c=mix(c,vec3(.55),smoothstep(.006,.003,length(q-s*max(dot(q,s),0.)))*step(.5,fract(length(q)*18.))*.8);vec2 w=vec2(sin(an)*.75,-sqrt(1.-sin(an)*sin(an)*.5625));c=mix(c,vec3(1.,.5,.7),smoothstep(.009,.005,length(q-w*max(dot(q,w),0.)))*A);return raw(c);', { h: 34, params: { A: [0, ['#30.1', 1, 0.8]] } }),
    table('1fr 1fr', [['#30.1~0.7', '0°', '0°'], ['#31', '45°', '32°'], ['#31~0.4', '60°', '41°'], ['#31.1', '80°', '48°']], { head: [['outside', 'fuera'], ['inside', 'dentro']] }),
    lines(['#30.1', 'Sideways, only three quarters', 'De lado, solo tres cuartos'], ['#31.1', 'And the length is still 1', 'Y el largo sigue siendo 1']),
  ] },
  { id: 'floor', from: '#32', items: [
    kick('Try and correct', 'Prueba y corrige'),
    plane('#33', 'vec2 p=vec2(U.x*1.6,U.y);vec2 o=vec2(.45,.8);vec2 w=normalize(vec2(.62,-.78));vec3 c=p.y<o.y?vec3(.03,.24,.29):vec3(.13,.11,.2);float fl=.62-.36*p.x;c=mix(c,vec3(.78,.62,.42),smoothstep(0.,.006,fl-p.y));vec2 q=p-o;float cam=(o.y-(.62-.36*o.x))/.78;for(int i=0;i<5;i++){vec2 e=o+w*cam;float on=step(float(i),A);float last=on*step(A-1.,float(i));c=mix(c,vec3(1.,.5,.7),smoothstep(.007,.004,length(q-w*clamp(dot(q,w),0.,cam)))*last);c=mix(c,vec3(1.),smoothstep(.017,.012,length(p-e))*on);float ne=(o.y-(.62-.36*e.x))/.78;cam=mix(cam,ne,.6);}return raw(c);', { h: 34, params: { A: [-1, ['#34.1', 0, 0.3], ['#34.1~0.5', 1, 0.3], ['#34.2', 4, 1.8]] } }),
    need(['#33', ['What do I need?', '¿Qué necesito?'], ['the place on the sand', 'el lugar de la arena']], ['#33.2', ['And for that?', '¿Y para eso?'], ['how long the path is', 'cuánto mide el camino']]),
    lines(['#33.4', 'Each one depends on the other', 'Cada uno depende del otro'], ['#34.1', 'Start with the depth here', 'Empieza con la profundidad de aquí'], ['#34.2', 'Four tries', 'Cuatro intentos'], ['#35', '60% toward the new value', 'Un 60 % hacia el valor nuevo']),
  ] },
  { id: 'color', from: '#36', items: [
    kick('What remains of each color', 'Qué queda de cada color'),
    plane('#37', 'float d=U.x*.36;vec3 k=vec3(-19.8,-5.28,-3.3);vec3 e=exp(k*d);vec3 c=vec3(.07);float y=U.y;for(int i=0;i<3;i++){float v=i==0?e.x:i==1?e.y:e.z;vec3 q=i==0?vec3(1.,.36,.4):i==1?vec3(.4,.9,.5):vec3(.4,.62,1.);c=mix(c,q,smoothstep(.012,.006,abs(y-.3-v*.62))*step(U.x,A));}c=mix(c,vec3(.95,.8,.6)*e+vec3(.01,.12,.15)*(1.-e),step(y,.24));return raw(c);', { h: 32, params: { A: [0, ['#37.1', 1, 2]] }, cap: L('from the shore to the deep part', 'de la orilla a lo hondo') }),
    table('1fr 1fr 1fr 1fr', [['#38', '0.02', '67 %', '90 %', '94 %'], ['#38.1', '0.1', '14 %', '59 %', '72 %'], ['#38.2', '0.3', '0 %', '21 %', '37 %']], { lit: true, head: [['path', 'camino'], ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul']] }),
    lines(['#37.1', 'Each color, at its own rate', 'Cada color, a su ritmo'], ['#38', 'At the shore, the sand', 'En la orilla, la arena'], ['#38.1', 'No red left: turquoise', 'Ya no queda rojo: turquesa'], ['#38.2', 'Deep: the color of the sea', 'Lo hondo: el color del mar']),
  ] },
  { id: 'caustics', from: '#40', items: [
    kick('Lines of light', 'Líneas de luz'),
    { k: 'img', src: PIC + 'turbia.jpg', w: 92, at: '#40' },
    lines(['#40', 'The waves gather the light', 'Las olas juntan la luz'], ['#40.1', 'For real, it is expensive', 'De verdad, es caro'], ['#40.2', 'Two noises, and the smaller one', 'Dos ruidos, y el menor']),
  ] },
  { id: 'foam', from: '#41', items: [
    kick('The foam', 'La espuma'),
    plane('#42', 'vec2 p=vec2(U.x*1.6,U.y);float sh=.62+.07*sin(p.x*4.)+.03*sin(p.x*9.+1.);float d=sh-p.y;vec3 sea=mix(vec3(.25,.75,.68),vec3(.02,.3,.38),sat(d*2.));vec3 c=d<0.?vec3(.82,.68,.48):sea;float n1=sin(p.x*21.+1.9*sin(p.y*17.+T*.2)+T*.15)*sin(p.y*23.+2.1*sin(p.x*15.-T*.2)),n2=sin(p.x*47.+2.*sin(p.y*37.-T*.3))*sin(p.y*51.+2.*sin(p.x*33.)+T*.2);float n=max(pow(1.-abs(n1),2.),.8*pow(1.-abs(n2),2.));float o=(1.-smoothstep(0.,.07,d))*A;float w=smoothstep(.6,1.,.5+.5*sin(d*34.+T*1.1))*(1.-smoothstep(.08,.45,d))*.85*B;float m=max(o,w);float f=mix(smoothstep(.2,.5,m),smoothstep(1.-m,1.35-m,n)*sat(m*2.),C)*step(0.,d);c=mix(c,vec3(1.,.96,.94),f);return raw(c);', { h: 36, params: { A: [0, ['#43', 1, 0.6]], B: [0, ['#44', 1, 0.8]], C: [0, ['#46.1', 1, 1.2]] } }),
    table('2em 1fr', [['#43', '1', ['the shore', 'la orilla']], ['#44', '2', ['the waves that arrive', 'las olas que llegan']], ['#45', '3', ['the highest crests', 'las crestas más altas']]], { lit: true }),
    lines(['#44.2', 'They follow the shape of the coast', 'Siguen la forma de la costa'], ['#46', 'A smooth strip is not foam', 'Una franja lisa no es espuma'], ['#46.1', 'Foam has holes', 'La espuma tiene huecos'], ['#46.4', 'With a lot, the holes close', 'Con mucha, los huecos se cierran']),
  ] },
  { id: 'shader', from: '#47', items: [
    kick('Up to the horizon', 'Hasta el horizonte'),
    plane('#49', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float r=max(abs(p.x),abs(p.y));vec2 q=p;float s=r;for(int i=0;i<14;i++)s=s-(s*(.35+1.5*s*s*s*s)-r)/(.35+7.5*s*s*s*s);q=mix(p,p*s/max(r,.001),A);vec2 g=abs(fract(q*11.)-.5);vec2 w=fwidth(q*11.)*1.2;float l=max(smoothstep(.5-w.x,.5,g.x),smoothstep(.5-w.y,.5,g.y));return raw(mix(vec3(.05,.12,.15),vec3(.35,.85,.85),l*.85));', { h: 34, params: { A: [0, ['#49.1', 1, 1.6]] }, cap: L('the island is in the center', 'la isla está en el centro') }),
    lines(['#48', 'It inherits the sand from Ground', 'Hereda la arena de Suelo'], ['#49', 'The cells are not equal', 'Los cuadros no son iguales'], ['#49.1', 'Small near, large far away', 'Pequeños cerca, grandes lejos'], ['#50', 'Near the shore, lower waves', 'Cerca de la orilla, olas más bajas']),
  ] },
  { id: 'ready', from: '#51', items: [
    kick('The stored island', 'La isla guardada'),
    watch('stored', [['#52', 'choose'], ['#52.1', 'plus'], ['#52.1~0.6', 'plus@1']]),
    lines(['#52', 'From chapter 9', 'Del capítulo 9']),
  ] },
  { id: 'see', from: '#53', items: [
    kick('See it', 'Míralo'),
    watch('water', [['#53', 'plus'], ['#53.1', 'type:393216'], ['#54', 'image'], ['#55', 'type:0.75'], ['#55~0.7', 'plus@1'], ['#56', 'slide'], ['#56~0.7', 'slide@1'], ['#56.1', 'slide@2'], ['#57', 'slide@6'], ['#57.1', 'slide@7'], ['#58', 'slide@9'], ['#58.1', 'slide@10'], ['#59', 'slide@12']]),
    lines(['#53.1', '<b>Vertices: 393216</b>', '<b>Vertices: 393216</b>'], ['#54', 'The sand and the stored height', 'La arena y la altura guardada'], ['#55', 'The same sun for both', 'El mismo sol en los dos'], ['#56', 'Each part on its own', 'Cada parte por separado'], ['#57', 'How much light the water takes', 'Con cuánta luz se queda el agua'], ['#58.1', 'The crests become narrow', 'Las crestas se estrechan'], ['#59.1', 'The shore moves with the sea', 'La orilla se mueve con el mar']),
  ] },
  { id: 'cost', from: '#61', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#62.2', ['mountain reflection', 'reflejo de la montaña'], '28'], ['#62.2~0.5', ['floor', 'fondo'], '5'], ['#62.2~0.8', ['height readings', 'lecturas de altura'], '33']], { lit: true }),
    lines(['#62.1', 'The height was already stored', 'La altura ya estaba guardada'], ['#63', 'On a phone: without the mountain', 'En un móvil: sin la montaña'], ['#63.1', 'And three waves', 'Y tres olas']),
  ] },
  { id: 'try', from: '#64', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#66', '1', ['A lake at night', 'Un lago de noche']], ['#67', '2', ['The tide goes up and down', 'La marea sube y baja']], ['#68', '3', ['Lava', 'Lava']]], { lit: true }),
    say('<b>Explain it:</b> why do you see the sky at the horizon?', '<b>Explícalo:</b> ¿por qué se ve el cielo en el horizonte?', '#70'),
  ] },
];
