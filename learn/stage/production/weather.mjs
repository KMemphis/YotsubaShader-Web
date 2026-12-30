// Stage of "Rain, snow and wet surfaces": the light without sun, the wet material, the level of the puddles, the rings, the snow by slope, and the layers of drops around the camera.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, watch, chain } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Rain and snow', 'Lluvia y nieve') },
    { k: 'img', src: PIC + 'clima.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'The ground is still dry', 'El suelo sigue seco'], ['#3.1', 'The whole scene changes', 'Cambia toda la escena'], ['#6', 'What light is there?', '¿Qué luz hay?'], ['#7', 'What changes on wet ground?', '¿Qué cambia en el suelo mojado?'], ['#8', 'Where does the snow stay?', '¿Dónde se queda la nieve?'], ['#9', 'How do they fall?', '¿Cómo caen?']),
  ] },
  { id: 'light', from: '#10', items: [
    kick('The light of a rainy day', 'La luz de un día de lluvia'),
    plane('#11', 'vec2 p=vec2(U.x*1.6,U.y);vec3 sky=mix(mix(vec3(.75,.82,.95),vec3(.25,.45,.85),U.y),vec3(.55,.59,.64)-.08*U.y,A);vec3 c=sky;vec3 g=mix(vec3(.62,.55,.42),vec3(.33,.34,.34),A);c=p.y<.3?g:c;vec2 b=abs(p-vec2(.7,.44))-vec2(.1,.15);float box=max(b.x,b.y);float sh=smoothstep(.0,-.01,abs(p.y-.24)-.05)*smoothstep(.62,.64,p.x+(p.y-.24))*smoothstep(1.24,1.2,p.x-(p.y-.24));c=mix(c,c*mix(.45,.9,A),sh);vec3 bc=mix(p.x<.62?vec3(1.,.92,.8):vec3(.62,.54,.5),vec3(.5,.51,.53),A);c=mix(c,bc,step(box,0.));vec2 s=p-vec2(.2,.83);c=mix(c,vec3(1.,.95,.75),smoothstep(.06,.05,length(s))*(1.-A));return raw(c);', { h: 34, params: { A: [0, ['#11.1', 1, 2]] } }),
    lines(['#11', 'With sun, from a single side', 'Con sol, de un solo lado'], ['#11.2', 'From everywhere, and gray', 'De todas partes, y gris'], ['#11.3', 'Almost without shadows', 'Casi sin sombras'], ['#12.1', '<b>Gray: 1</b>', '<b>Gris: 1</b>'], ['#13.2', '<b>Sun: 0.15</b>', '<b>Sol: 0.15</b>']),
  ] },
  { id: 'wet', from: '#14', items: [
    kick('Wet ground', 'El suelo mojado'),
    { k: 'img', src: PIC + 'mojado.jpg', w: 94, at: '#15' },
    table('1.5fr 1fr', [['#15.2', ['it is darker', 'es más oscuro'], ['color', 'color']], ['#15.2~0.4', ['it shines more', 'brilla más'], ['roughness', 'rugosidad']], ['#15.2~0.8', ['less relief', 'menos relieve'], ['normal', 'normal']]], { lit: true }),
  ] },
  { id: 'dark', from: '#17', items: [
    kick('Darker, but not all the same', 'Más oscuro, pero no todo igual'),
    plane('#18', 'float v=U.x<.333?.8:U.x<.666?.4:.1;float w=pow(v,1.25)*.8;float o=mix(v,w,A);vec3 c=vec3(sqrt(o))*vec3(1.,.93,.82);float f=fract(U.x*3.);if(U.y<.42)c=vec3(sqrt(v))*vec3(1.,.93,.82);c=mix(c,vec3(.07,.07,.1),step(.94,f)+step(f,.06)+smoothstep(.03,.02,abs(U.y-.45)));return raw(c);', { h: 28, params: { A: [0, ['#18.3', 1, 1.4]] }, cap: L('below, dry; above, wet', 'abajo, seco; arriba, mojado') }),
    table('1fr 1fr 1fr', [['#18.3', '0.8', '0.61', '76 %'], ['#18.5', '0.4', '0.25', '64 %'], ['#18.5~0.5', '0.1', '0.04', '45 %']], { lit: true, head: [['dry', 'seco'], ['wet', 'mojado'], ['remains', 'queda']] }),
    lines(['#18', 'A light one loses little', 'Uno claro pierde poca'], ['#18.1', 'A dark one, a lot', 'Uno oscuro, mucha'], ['#18.5', 'A power of 1.25', 'Una potencia de 1.25'], ['#19.1', 'Wet grass is greener', 'La hierba mojada es más verde']),
  ] },
  { id: 'puddle', from: '#20', items: [
    kick('The puddles', 'Los charcos'),
    plane('#21', 'vec2 p=vec2(U.x*1.6,U.y);float g=.4+.13*sin(p.x*5.2+.6)+.05*sin(p.x*13.)+.02*sin(p.x*31.);vec3 c=mix(vec3(.62,.66,.72),vec3(.42,.47,.55),U.y);float lv=.18+A*.3+.002*sin(p.x*40.+T*3.);c=p.y<lv?mix(vec3(.1,.35,.45),vec3(.35,.62,.72),sat((p.y-.1)*2.5)):c;c=mix(c,vec3(.9,.97,1.),smoothstep(.007,.003,abs(p.y-lv)));c=p.y<g?mix(vec3(.2,.15,.11),vec3(.4,.32,.22),smoothstep(.12,0.,g-p.y)*(1.-.4*step(g,lv+.03))):c;return raw(c);', { h: 32, params: { A: [0, ['#21.5', .55, 1.5], ['#23', 1, 1.6]] } }),
    need(['#21.1', ['What do I need?', '¿Qué necesito?'], ['what is below the water', 'qué está bajo el agua']], ['#21.3', ['And for that?', '¿Y para eso?'], ['the height and the level', 'la altura y el nivel']]),
    table('1fr 1fr 1.3fr', [['#22.1', '0.80', '-0.25', ['wet ground', 'suelo mojado']], ['#22.1~0.4', '0.53', '0.02', ['the shore', 'la orilla']], ['#22.1~0.8', '0.30', '0.25', ['water', 'agua']]]),
    lines(['#23', 'The level rises and they join', 'El nivel sube y se juntan'], ['#23.1', 'Not on a slope', 'En una cuesta, no'], ['#24.1', 'Flat water reflects the sky', 'El agua plana refleja el cielo']),
  ] },
  { id: 'rings', from: '#25', items: [
    kick('The rings', 'Los círculos'),
    plane('#26', 'vec2 p=vec2(U.x*1.6,U.y)*3.2;vec2 i=floor(p),f=fract(p);float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);float t=T*.55+h*7.*B;float l=fract(t),n=floor(t);vec2 o=.35+.3*vec2(fract(sin(dot(i+n,vec2(41.3,17.7)))*9137.3),fract(sin(dot(i-n,vec2(23.1,61.9)))*7351.7));float d=length(f-o)-l*.33;float r=sin(d*70.)*smoothstep(.09,0.,abs(d))*(1.-l);vec3 c=mix(vec3(.2,.34,.42),vec3(.42,.56,.64),U.y)+r*.45*A;c=mix(c,vec3(1.),(step(.985,f.x)+step(.98,f.y))*.25);return raw(c);', { h: 34, params: { A: [0, ['#26.1', 1, 0.6]], B: [0, ['#27.1', 1, 0.6]] } }),
    lines(['#26', 'Cells on the ground', 'Celdas en el suelo'], ['#26.1', 'A drop in each cell', 'Una gota en cada celda'], ['#26.2', 'It grows and loses strength', 'Crece y pierde fuerza'], ['#26.3', 'Then, another place', 'Después, otro lugar'], ['#27.1', 'Each cell, at its own moment', 'Cada celda, a su momento']),
  ] },
  { id: 'snow', from: '#28', items: [
    kick('The snow', 'La nieve'),
    plane('#29', 'vec2 p=vec2(U.x*1.6,U.y);float x=p.x;float g=.2+.5*exp(-pow((x-.95)/.2,2.))+.12*smoothstep(.1,.5,x)*smoothstep(.75,.5,x)+.012*sin(x*37.);float x2=x+.01;float g2=.2+.5*exp(-pow((x2-.95)/.2,2.))+.12*smoothstep(.1,.5,x2)*smoothstep(.75,.5,x2)+.012*sin(x2*37.);float ny=1./sqrt(1.+pow((g2-g)/.01,2.));float cov=smoothstep(0.,.25,smoothstep(.35,.95,ny)-1.05+A*1.15);float th=.05*cov*sqrt(A);vec3 c=mix(vec3(.62,.67,.75),vec3(.42,.48,.6),U.y);vec2 q=vec2(p.x*9.+sin(T+floor(p.y*9.+T*.5))*.2,p.y*9.+T*.5);vec2 f=fract(q)-.5;c=mix(c,vec3(1.),smoothstep(.12,.05,length(f))*step(.6,fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5))*step(.01,A));c=p.y<g+th?vec3(.95,.97,1.):c;c=p.y<g?mix(vec3(.24,.21,.2),vec3(.42,.38,.35),p.y):c;return raw(c);', { h: 32, params: { A: [0, ['#29.2', .45, 1.6], ['#31.1', 1, 2]] } }),
    table('1fr 1fr 1.4fr', [['#29.2', '0°', '1.00', ['all', 'toda']], ['#29.2~0.25', '45°', '0.71', ['two thirds', 'dos tercios']], ['#29.2~0.5', '60°', '0.50', ['very little', 'muy poca']], ['#29.2~0.75', '75°', '0.26', ['none', 'nada']]], { head: [['slope', 'inclinación'], 'n.Y', ['stays', 'se queda']] }),
    lines(['#29', 'It stays where it can rest', 'Se queda donde puede apoyarse'], ['#30', 'A noise changes the edge', 'Un ruido cambia el borde'], ['#30.1', 'First, between the stones', 'Primero, entre las piedras'], ['#31.1', 'The limit goes down: more snow', 'El límite baja: más nieve'], ['#33', 'It also has thickness', 'También tiene grosor']),
  ] },
  { id: 'code', from: '#34', items: [
    kick('The material you already have', 'El material que ya tienes'),
    table('1fr 1.5fr', [['#35.2', ['Choose', 'Elegir'], ['the dry material', 'el material seco']], ['#37', ['Soak', 'Mojar'], ['color, roughness, normal', 'color, rugosidad, normal']], ['#38', ['CoverWithSnow', 'Nevar'], ['the snow on top', 'la nieve encima']], ['#39', ['LightUp', 'Iluminar'], ['the light', 'la luz']]], { lit: true }),
    lines(['#35', 'You do not write another terrain', 'No escribes otro terreno'], ['#35.3', 'The weather goes in the middle', 'El clima va en medio'], ['#40', 'It inherits the height and the shadow', 'Hereda la altura y la sombra'], ['#40.2', 'And it adds the reflection of the sky', 'Y suma el reflejo del cielo'], ['#41', '<b>WeatherTerrain.cs</b>', '<b>TerrenoConClima.cs</b>']),
  ] },
  { id: 'drop', from: '#42', items: [
    kick('What falls', 'Lo que cae'),
    plane('#43', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=mix(vec3(.2,.24,.32),vec3(.32,.38,.48),U.y);float y=.78-.5*A;vec2 a=vec2(.45,.78),q=p-a;float t=clamp(-q.y,0.,.5*A);c=mix(c,vec3(.85,.93,1.),smoothstep(.02,.014,length(q+vec2(0.,t)))*mix(1.,.35+.65*sat(t/.5),A));vec2 s=p-vec2(1.15+.05*sin(T*1.4),.72-.055*B);c=mix(c,vec3(1.),smoothstep(.034,.026,length(s))*step(.01,B));return raw(c);', { h: 32, params: { A: [0, ['#43.1', 1, 1.3]], B: [0, ['#44', 1, 1.2]] }, cap: L('1/60 of a second', '1/60 de segundo') }),
    lines(['#43', '9 meters per second', '9 metros por segundo'], ['#43.1', '15 centimeters in one image', '15 centímetros en una imagen'], ['#43.3', 'You see a line', 'Ves una línea'], ['#44', 'The flake: 1 meter per second', 'El copo: 1 metro por segundo'], ['#45.1', 'Thousands of drops', 'Miles de gotas'], ['#45.4', 'Is there a drop in this pixel?', '¿Hay una gota en este pixel?']),
  ] },
  { id: 'layers', from: '#46', items: [
    kick('Layers and gaps', 'Capas y huecos'),
    plane('#47', 'vec2 p=vec2(U.x*1.6,U.y);p.x+=(p.y-.5)*.35*C;float n=14.;vec2 q=vec2(p.x*n/1.6,p.y*4.);float co=floor(q.x);float h=fract(sin(co*91.7)*4375.5);q.y+=T*(1.1+.5*h)*B+h*7.;vec2 i=vec2(co,floor(q.y)),f=fract(q)-.5;float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec3 c=mix(vec3(.17,.2,.28),vec3(.26,.31,.41),U.y);c=mix(c,vec3(.55,.62,.8),smoothstep(.45,.48,abs(f.x))*.55*A);c=mix(c,vec3(.55,.62,.8),smoothstep(.47,.49,abs(f.y))*.4*A);float d=smoothstep(.09,.03,abs(f.x+(r-.5)*.5))*smoothstep(.4,.36,abs(f.y))*step(r,.6)*D;c=mix(c,vec3(.88,.95,1.),d*(.4+.6*sat(.5-f.y)));return raw(c);', { h: 34, params: { A: [0, ['#47~0.3', 1, 0.8]], B: [0, ['#47.2', 1, 0.6]], D: [0, ['#50.1', 1, 0.6]], C: [0, ['#53', 1, 1.4]] } }),
    table('2em 1fr', [['#48', '1', ['The direction: which column', 'La dirección: qué columna']], ['#49', '2', ['The height: which gap', 'La altura: qué hueco']], ['#50', '3', ['The number: is there a drop?', 'El número: ¿hay gota?']]], { lit: true }),
    lines(['#47', 'Walls around the camera', 'Paredes alrededor de la cámara'], ['#51', 'A line for rain, a circle for snow', 'Una línea para la lluvia, un círculo para la nieve'], ['#53', 'The wind: also sideways', 'El viento: también de lado']),
  ] },
  { id: 'behind', from: '#54', items: [
    kick('In front or behind', 'Delante o detrás'),
    plane('#55', 'vec2 p=vec2(U.x*1.6,U.y);vec2 o=vec2(.3,.5);float r=length(p-o);vec3 c=vec3(.12,.14,.2);vec2 m=p-vec2(1.02,.52);float mt=length(m)+.018*sin(atan(m.y,m.x)*3.+1.)+.009*sin(atan(m.y,m.x)*7.)-.2;float a=atan(p.y-o.y,p.x-o.x);float bl=smoothstep(.3,.28,abs(a-.02))*step(.72,r);float R=.09;for(int i=0;i<7;i++){float w=smoothstep(.006,.003,abs(r-R));float dash=step(.45,fract(a*R*22.+T*.0+float(i)*.3));float hid=bl*A;c=mix(c,mix(vec3(.6,.85,1.),vec3(.75,.3,.4),hid),w*dash*(1.-.55*hid));R*=1.46;}c=mix(c,vec3(.45,.4,.37),smoothstep(.006,0.,mt));c=mix(c,vec3(1.,.5,.65),smoothstep(.03,.024,r));return raw(c);', { h: 34, params: { A: [0, ['#55.3', 1, 1.2]] }, cap: L('seen from above', 'visto desde arriba') }),
    table('1fr 1fr', [['#55.4', '0.68', ['visible', 'se ve']], ['#55.4~0.3', '1.52', ['visible', 'se ve']], ['#55.4~0.6', '2.28', ['not visible', 'no se ve']]], { lit: true, head: [['wall', 'pared'], ['mountain at 1.8', 'montaña a 1.8']] }),
    lines(['#55.2', 'The distance of the scene', 'La distancia de la escena'], ['#55.4', 'The fourth number', 'El cuarto número'], ['#56', 'The rain surrounds the island', 'La lluvia rodea la isla'], ['#58.1', 'The drop shows the sky', 'La gota muestra el cielo'], ['#59', '<b>Falling.cs</b>', '<b>Caida.cs</b>']),
  ] },
  { id: 'see', from: '#60', items: [
    kick('See it', 'Míralo'),
    watch('weather', [['#61', 'slide'], ['#62.1', 'plus'], ['#63', 'type:393216'], ['#64', 'image'], ['#65', 'type:0.15'], ['#66', 'plus@1'], ['#67', 'slide@1'], ['#67~0.6', 'slide@2'], ['#68', 'slide@3'], ['#68.1', 'slide@4'], ['#69', 'slide@8']]),
    lines(['#61.1', '<b>Gray: 1</b>', '<b>Gris: 1</b>'], ['#62.1', 'The terrain with weather', 'El terreno con clima'], ['#63', '<b>Vertices: 393216</b>', '<b>Vertices: 393216</b>'], ['#65', 'Almost without sun', 'Casi sin sol'], ['#66', 'The rain, before the final image', 'La lluvia, antes de la imagen final'], ['#67', 'How many, and the wind', 'Cuántas, y el viento'], ['#68', 'The ground gets wet', 'El suelo se moja'], ['#68.1', 'The puddles grow', 'Los charcos crecen'], ['#69', 'And now, the snow', 'Y ahora, la nieve']),
  ] },
  { id: 'flat', from: '#71', items: [
    kick('A flatter island', 'Una isla más llana'),
    { k: 'img', src: PIC + 'mojado.jpg', w: 94, at: '#71' },
    lines(['#71', '<b>Height: 0.22</b>', '<b>Altura: 0.22</b>'], ['#71.1', 'The water has more room', 'El agua tiene más sitio']),
  ] },
  { id: 'cost', from: '#72', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#73', ['the terrain with weather', 'el terreno con clima'], '3 ms'], ['#73.1', ['the rain', 'la lluvia'], '4 ms']], { lit: true }),
    lines(['#73.1', 'Eight walls per pixel', 'Ocho paredes por pixel'], ['#74', 'Fewer walls, less cost', 'Menos paredes, menos coste']),
  ] },
  { id: 'try', from: '#75', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#77', '1', ['It starts to rain', 'Empieza a llover']], ['#78', '2', ['Rings on the sea', 'Círculos en el mar']], ['#79', '3', ['A rain of ash', 'Una lluvia de ceniza']]], { lit: true }),
    say('<b>Explain it:</b> why is wet ground darker and shinier?', '<b>Explícalo:</b> ¿por qué el suelo mojado es más oscuro y brilla más?', '#81'),
  ] },
];
