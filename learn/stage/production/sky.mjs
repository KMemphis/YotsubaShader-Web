// Stage of "Sky, atmosphere and fog": what the air removes, the sum along the ray, the sky in one image, the clouds, the fog by height and the steps in the low layer.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Sky, atmosphere and fog', 'Cielo, atmósfera y niebla') },
    { k: 'img', src: PIC + 'horas.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'A photo has a single hour', 'Una foto tiene una sola hora'], ['#3.1', 'One number: from noon to night', 'Un número: del mediodía a la noche'], ['#6', 'Why does the sky have color?', '¿Por qué el cielo tiene color?'], ['#7', 'Why does it change with the hour?', '¿Por qué cambia con la hora?'], ['#8', 'How does the light reach the island?', '¿Cómo llega la luz a la isla?'], ['#9', 'What is fog?', '¿Qué es la niebla?']),
  ] },
  { id: 'blue', from: '#10', items: [
    kick('The air scatters the light', 'El aire desvía la luz'),
    plane('#11', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.05,.06,.12);float air=smoothstep(.22,.26,p.x)*smoothstep(1.38,1.34,p.x);c+=vec3(.05,.09,.17)*air;for(int i=0;i<3;i++){float y=.72-float(i)*.22;vec3 q=i==0?vec3(1.,.36,.4):i==1?vec3(.4,.9,.5):vec3(.42,.64,1.);float k=i==0?.27:i==1?.62:1.52;float left=exp(-k*max(p.x-.24,0.)*A);c=mix(c,q,smoothstep(.022,.016,abs(p.y-y))*left);for(int j=0;j<7;j++){float x=.34+float(j)*.15;float a=float(j)*2.4+float(i);vec2 d=vec2(cos(a),sin(a)),s=vec2(p.x-x,p.y-y);float t=dot(s,d),m=.03+.05*fract(T*.5+float(j)*.3);c=mix(c,q,smoothstep(.005,.003,length(s-d*clamp(t,0.,m)))*min(1.,k*.62)*A);}}return raw(c);', { h: 34, params: { A: [0, ['#11.1', 1, 1.8]] }, cap: L('light crosses the air from left to right', 'la luz cruza el aire de izquierda a derecha') }),
    lines(['#11.2', 'You see the scattered light', 'Ves la luz desviada'], ['#12', 'Blue: almost six times more', 'Azul: casi seis veces más'], ['#12.1', 'That is why the sky is blue', 'Por eso el cielo es azul']),
  ] },
  { id: 'sunset', from: '#13', items: [
    kick('And the sunset?', '¿Y el atardecer?'),
    table('1.5fr 1fr 1fr 1fr 1fr', [['#13.1', ['high', 'arriba'], '8 km', '95 %', '90 %', '77 %'], ['#13.2', ['low', 'bajo'], '45 km', '77 %', '54 %', '23 %'], ['#13.3', ['at the horizon', 'en el horizonte'], '300 km', '18 %', '2 %', '0 %']], { lit: true, head: [['sun', 'sol'], ['air', 'aire'], ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul']] }),
    plane('#13.3', 'float km=U.x*300.;vec3 e=exp(-vec3(.0058,.0136,.0331)*km);float y=U.y;vec3 c=y<.3?e:vec3(.07);for(int i=0;i<3;i++){float v=i==0?e.x:i==1?e.y:e.z;vec3 q=i==0?vec3(1.,.36,.4):i==1?vec3(.4,.9,.5):vec3(.42,.64,1.);c=mix(c,q,smoothstep(.012,.006,abs(y-.36-v*.56))*step(U.x,A));}return raw(c);', { h: 26, params: { A: [0, ['#13.3~0.3', 1, 2]] }, cap: L('light that remains, from 0 to 300 km of air', 'luz que queda, de 0 a 300 km de aire') }),
    lines(['#14', 'The same answer for both', 'La misma respuesta para las dos'], ['#15', 'You already used it in the sun', 'Ya la usaste en el sol']),
  ] },
  { id: 'sum', from: '#16', items: [
    kick('Add the light along the path', 'Suma la luz del camino'),
    plane('#17', 'vec2 p=vec2(U.x*1.6,U.y);vec2 e=vec2(.8,-2.2);float r=length(p-e)-2.42;vec3 c=mix(vec3(.05,.05,.12),vec3(.2,.38,.75),exp(-max(r,0.)*5.)*step(r,.62));c=r<0.?vec3(.13,.11,.1):c;vec2 o=vec2(.3,.171),d=normalize(vec2(1.,.62)),l=normalize(vec2(-.5,1.));for(int i=0;i<10;i++){float t=.03+float(i)*float(i)*.0092+float(i)*.012;vec2 s=o+d*t;float on=step(float(i),A);vec2 q=p-s;float rs=length(s-e)-2.42;if(rs>.6)break;c=mix(c,vec3(1.,.85,.5),smoothstep(.005,.002,length(q-l*clamp(dot(q,l),0.,.62-rs)))*on*B*.8);c=mix(c,vec3(1.),smoothstep(.014,.009,length(q))*on);}vec2 q=p-o;c=mix(c,vec3(.6,.8,1.),smoothstep(.005,.002,length(q-d*clamp(dot(q,d),0.,.85)))*.7);c=mix(c,vec3(1.,.45,.6),smoothstep(.022,.016,length(q)));return raw(c);', { h: 34, params: { A: [-1, ['#17.3', 9, 1.6]], B: [0, ['#19', 1, 0.8]] } }),
    need(['#17', ['What do I need?', '¿Qué necesito?'], ['the color of one direction', 'el color de una dirección']], ['#17.2', ['And for that?', '¿Y para eso?'], ['add the scattered light', 'sumar la luz desviada']]),
    table('2em 1fr', [['#19', '1', ['How much sun reaches the point', 'Cuánto sol llega al punto']], ['#20', '2', ['How much it scatters', 'Cuánta luz desvía']], ['#21', '3', ['How much reaches me', 'Cuánta llega hasta mí']]], { lit: true }),
    lines(['#22', 'Multiply, and add 16 points', 'Multiplica y suma 16 puntos']),
  ] },
  { id: 'dust', from: '#23', items: [
    kick('The dust', 'El polvo'),
    plane('#23', 'vec2 p=(U-vec2(.5,.4))*vec2(1.6,1.);float r=length(p);vec3 c=mix(vec3(.85,.6,.45),vec3(.2,.36,.7),sat(U.y*1.1));c+=vec3(1.,.9,.78)*(.09/(.06+r*r*9.))*A;c=mix(c,vec3(1.,.97,.9),smoothstep(.05,.044,r));return raw(min(c,vec3(1.)));', { h: 32, params: { A: [0, ['#23.1', 1, 1.8]] } }),
    lines(['#23.1', 'All colors equally, and forward', 'Todos los colores igual, y hacia adelante'], ['#23.2', 'The white area around the sun', 'La zona blanca alrededor del sol'], ['#24', '<b>Atmosphere.cs</b>', '<b>Atmosfera.cs</b>'], ['#25.1', 'Where a ray touches a sphere', 'Dónde toca un rayo una esfera'], ['#26', 'The sun is gone, but light arrives higher up', 'Ya no hay sol, pero arriba llega luz']),
  ] },
  { id: 'map', from: '#27', items: [
    kick('The whole sky, in one image', 'El cielo entero, en una imagen'),
    { k: 'img', src: PIC + 'mapacielo.jpg', w: 92, at: '#29.1' },
    need(['#29', ['What do I need?', '¿Qué necesito?'], ['the sky, ready to read', 'el cielo, listo para leer']], ['#29.2', ['And for that?', '¿Y para eso?'], ['each pixel, a direction', 'cada pixel, una dirección']]),
    lines(['#28.2', '96 steps per pixel', '96 pasos por pixel'], ['#31', 'The same shape as the photo', 'La misma forma que la foto'], ['#31.1', 'The viewer gives its light to the island and the sea', 'El visor da su luz a la isla y al mar']),
  ] },
  { id: 'clouds', from: '#32', items: [
    kick('The clouds', 'Las nubes'),
    plane('#33', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.75,.55,.5),vec3(.2,.32,.62),U.y);c=p.y<.12?vec3(.1,.1,.12):c;float n=.5+.5*sin(p.x*9.+T*.3)*sin(p.x*23.-T*.2);c=mix(c,vec3(1.,.92,.88),smoothstep(.03+.03*n,.02,abs(p.y-.72))*smoothstep(.25,.45,n));vec2 o=vec2(.1,.12);float an=mix(1.35,.38,A);vec2 d=vec2(cos(an),sin(an));vec2 q=p-o;float m=.6/d.y;c=mix(c,vec3(1.,.5,.65),smoothstep(.008,.004,length(q-d*clamp(dot(q,d),0.,m))));c=mix(c,vec3(1.),smoothstep(.024,.018,length(p-o-d*m)));return raw(c);', { h: 32, params: { A: [0, ['#33.3', 1, 2]] } }),
    lines(['#33', 'A flat layer', 'Una capa plana'], ['#33.2', 'Up: it touches it close by', 'Arriba: la toca cerca'], ['#33.3', 'At the horizon: very far away', 'Al horizonte: muy lejos'], ['#34', 'A noise decides where', 'Un ruido decide dónde'], ['#34.1', 'Another reading toward the sun', 'Otra lectura hacia el sol']),
  ] },
  { id: 'stars', from: '#35', items: [
    kick('The sun and the stars', 'El sol y las estrellas'),
    plane('#36', 'vec2 p=vec2(U.x*1.6,U.y);float day=1.-A;vec3 c=mix(vec3(.04,.06,.14),mix(vec3(.65,.78,.95),vec3(.2,.42,.85),U.y),day);vec2 g=p*13.,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 o=(vec2(fract(h*57.),fract(h*131.))-.5)*.6;float s=smoothstep(.09,.02,length(f-o))*step(.55,h)*(.7+.3*sin(T*3.+h*90.));c+=vec3(.9,.95,1.)*s*exp(-day*9.);return raw(c);', { h: 32, params: { A: [0, ['#37.1', 1, 2.2]] } }),
    lines(['#36', 'Too small for the image', 'Demasiado pequeños para la imagen'], ['#36.1', 'They are added on the screen', 'Se añaden en la pantalla'], ['#37.1', 'The stars are always there', 'Las estrellas siempre están ahí'], ['#37.2', 'The more the sky shines, the less you see them', 'Cuanto más brilla el cielo, menos se ven'], ['#38', '<b>DaySky.cs</b>', '<b>CieloDelDia.cs</b>']),
  ] },
  { id: 'fog', from: '#39', items: [
    kick('The fog', 'La niebla'),
    { k: 'img', src: PIC + 'niebla.jpg', w: 92, at: '#40' },
    need(['#41', ['What do I need?', '¿Qué necesito?'], ['how much fog is in between', 'cuánta niebla hay en medio']], ['#41.2', ['And for that?', '¿Y para eso?'], ['the distance of each pixel', 'la distancia de cada pixel']]),
    table('1fr 1fr 1fr 1fr', [['#42.1', ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul'], ['distance', 'distancia']]], { lit: true }),
    lines(['#40.1', 'It covers, and it gives light', 'Tapa, y da luz'], ['#42.2', 'The island and the sea write it', 'La isla y el mar la escriben'], ['#42.3', 'The sky writes 1000', 'El cielo escribe 1000']),
  ] },
  { id: 'height', from: '#43', items: [
    kick('More fog below', 'Más niebla abajo'),
    plane('#44', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.95,.68,.5),vec3(.35,.4,.62),U.y);float m=.12+.62*exp(-pow((p.x-.95)/.28,2.))+.02*sin(p.x*30.);c=p.y<m?mix(vec3(.2,.17,.16),vec3(.42,.36,.34),p.y):c;c=p.y<.1?vec3(.08,.2,.26):c;float n=.5+.5*sin(p.x*5.-T*.5+2.*sin(p.y*9.+T*.2))*sin(p.x*11.-T*.3+p.y*7.);float f=exp(-max(p.y-.08,0.)*5.5)*mix(1.,smoothstep(.2,.8,n)*1.5,B);c=mix(c,vec3(.95,.8,.7),sat(1.-exp(-f*2.4))*A);return raw(c);', { h: 32, params: { A: [0, ['#44.1', 1, 1.6]], B: [0, ['#45', 1, 1.4]] } }),
    table('1fr 1fr', [['#44.2', '0', '100 %'], ['#44.2~0.3', '0.09', '37 %'], ['#44.2~0.6', '0.18', '14 %'], ['#44.2~0.9', '0.45', '1 %']], { head: [['height', 'altura'], ['fog', 'niebla']] }),
    lines(['#45', 'A noise separates it into banks', 'Un ruido la separa en bancos']),
  ] },
  { id: 'steps', from: '#46', items: [
    kick('The steps, where they are needed', 'Los pasos, donde hacen falta'),
    plane('#47', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.13,.12,.2);c=mix(c,vec3(.75,.62,.58),exp(-max(p.y-.08,0.)*9.)*.85);c=mix(c,vec3(1.),smoothstep(.004,.002,abs(p.y-.42))*.6*B);vec2 o=vec2(.12,.92),e=vec2(1.5,.08);vec2 d=e-o,q=p-o;c=mix(c,vec3(.6,.7,1.),smoothstep(.006,.003,length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))));float a=(o.y-.42)/(o.y-e.y)*B;for(int i=0;i<12;i++){float t=mix(a,1.,(float(i)+.5)/12.);c=mix(c,vec3(1.,.5,.65),smoothstep(.02,.014,length(p-o-d*t)));}return raw(c);', { h: 34, params: { B: [0, ['#48.2', 1, 1.8]] } }),
    need(['#48', ['What do I need?', '¿Qué necesito?'], ['where the ray enters and leaves', 'dónde entra y sale el rayo']]),
    lines(['#47.1', 'Almost all fall where there is no fog', 'Casi todos caen donde no hay niebla'], ['#48.2', 'The layer ends at five times the height', 'La capa termina en cinco veces la altura'], ['#48.4', 'The same 20 steps, much cleaner', 'Los mismos 20 pasos, mucho más limpia'], ['#49', '<b>Fog.cs</b>', '<b>Niebla.cs</b>']),
  ] },
  { id: 'see', from: '#50', items: [
    kick('See it', 'Míralo'),
    watch('sky', [['#51', 'pick'], ['#52', 'plus'], ['#52.1', 'type'], ['#53', 'plus@1'], ['#53.1', 'select'], ['#54', 'select@1'], ['#54.1', 'select@2'], ['#56', 'slide@1'], ['#57', 'plus@2'], ['#57.1', 'select@3'], ['#58', 'slide@3'], ['#58~0.4', 'slide@4'], ['#58.1', 'slide@5']]),
    lines(['#52', 'The sky, in the second place', 'El cielo, en el segundo lugar'], ['#53.1', 'The stored sky', 'El cielo guardado'], ['#54', 'Its light, for the island and the sea', 'Su luz, para la isla y el mar'], ['#55.1', 'A single sun for all', 'Un solo sol para todos'], ['#56', 'From 0.8 to -0.3: a whole day', 'De 0.8 a -0.3: un día entero'], ['#57', 'The fog, before the final image', 'La niebla, antes de la imagen final'], ['#58.1', '1: amount. 2: distance', '1: cantidad. 2: distancia']),
  ] },
  { id: 'cost', from: '#61', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.4fr 1fr', [['#62', ['the stored sky', 'el cielo guardado'], '3 ms'], ['#62~0.6', ['the fog', 'la niebla'], '6 ms']], { lit: true }),
    lines(['#63', 'The sky changes slowly', 'El cielo cambia despacio'], ['#63.1', 'A part each time, or at half resolution', 'Una parte cada vez, o a la mitad de resolución']),
  ] },
  { id: 'try', from: '#64', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#66', '1', ['24 hours in one minute', '24 horas en un minuto']], ['#67', '2', ['The sky of another planet', 'El cielo de otro planeta']], ['#68', '3', ['Fog at dawn', 'Niebla al amanecer']]], { lit: true }),
    say('<b>Explain it:</b> what happens to blue when the light crosses the air?', '<b>Explícalo:</b> ¿qué pasa con el azul cuando la luz cruza el aire?', '#70'),
  ] },
];
