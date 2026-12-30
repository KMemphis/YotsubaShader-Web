// Stage of "The impact": a stone without a model, its two forces, the ring that bends the image, the front, the column, the shake, the split colors and the two-tone frame.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
const NIGHT = 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.07,.06,.13);vec3 gold=vec3(1.,.72,.36),violet=vec3(.56,.4,1.);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('The impact', 'El impacto') },
    { k: 'img', src: PIC + 'impacto.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'A white light is not enough', 'Una luz blanca no basta'], ['#2.3', 'Many places at once', 'Muchos sitios a la vez']),
    table('1fr 1.5fr', [['#4.1', ['Objects', 'Objetos'], ['the stones fly away', 'las piedras salen despedidas']], ['#4.1~0.5', ['Space', 'Espacio'], ['a wave bends the image', 'una onda dobla la imagen']], ['#4.1~1', ['Camera', 'Cámara'], ['it shakes', 'tiembla']], ['#5', ['Image', 'Imagen'], ['two tones', 'dos tonos']]], { lit: true }),
  ] },
  { id: 'faces', from: '#6', items: [
    kick('Eight faces without a model', 'Ocho caras sin modelo'),
    // An octahedron with uneven axes, turned by the time. A: how many faces are drawn.
    plane('#9', NIGHT + 'vec2 q=(p-vec2(.8,.5));float a=T*.5,b=.45;float z=-9.;for(int i=0;i<8;i++){if(float(i)+.5>A)break;vec3 s=vec3(mod(float(i),2.)<.5?1.:-1.,mod(floor(float(i)/2.),2.)<.5?1.:-1.,i<4?1.:-1.);vec3 v[3];v[0]=vec3(s.x*.3,0.,0.);v[1]=vec3(0.,s.y*.42,0.);v[2]=vec3(0.,0.,s.z*.24);for(int k=0;k<3;k++){vec3 w=v[k];w=vec3(w.x*cos(a)+w.z*sin(a),w.y,-w.x*sin(a)+w.z*cos(a));v[k]=vec3(w.x,w.y*cos(b)-w.z*sin(b),w.y*sin(b)+w.z*cos(b));}vec2 e=v[1].xy-v[0].xy,f=v[2].xy-v[0].xy,g=q-v[0].xy;float d=e.x*f.y-e.y*f.x;float m=(g.x*f.y-g.y*f.x)/d,n=(e.x*g.y-e.y*g.x)/d;if(m>=0.&&n>=0.&&m+n<=1.){float h=v[0].z+m*(v[1].z-v[0].z)+n*(v[2].z-v[0].z);if(h>z){z=h;vec3 r=normalize(cross(v[1]-v[0],v[2]-v[0]));r*=sign(r.z);float l=max(dot(r,normalize(vec3(-.5,.7,.5))),0.);c=mix(vec3(.13,.1,.24),vec3(.72,.62,1.),l);float o=min(min(m,n),1.-m-n);c=mix(vec3(1.),c,smoothstep(.0,.03,o)*.75+.25);}}}return raw(c);', { h: 34, params: { A: [0, ['#10.4', 8, 3]] } }),
    table('1fr 1fr 1fr 1fr', [['#11', '0', '0', '0', 'X'], ['#11~0.4', '1', '0', '1', 'Y'], ['#11~0.8', '5', '1', '2', 'Z'], ['#12', '23', '7', '2', 'Z']], { lit: true, head: [['vertex', 'vértice'], '/ 3', '% 3', ['tip', 'punta']] }),
    lines(['#8', 'Many small stones', 'Muchas piedras pequeñas'], ['#8.4', 'Without a model', 'Sin modelo'], ['#10.3', 'Three axes, six tips', 'Tres ejes, seis puntas'], ['#10.5', '2 × 2 × 2 = 8 faces', '2 × 2 × 2 = 8 caras'], ['#12.1', '<b>24 vertices</b>', '<b>24 vértices</b>'], ['#12.3', 'None is equal to another', 'Ninguna es igual a otra']),
  ] },
  { id: 'fly', from: '#13', items: [
    kick('Two moments, two formulas', 'Dos momentos, dos fórmulas'),
    // One stone and its path: outwards 2.2(1-exp(-1.6t)), upwards v t - g t t.
    plane('#14', NIGHT + 'c=mix(c,vec3(.16,.14,.25),step(p.y,.16));for(int k=0;k<7;k++){float d=float(k)-3.;float o=.16+.2*fract(float(k)*.618+.3);float h=clamp(A,0.,1.);float t=max(A-1.,0.);vec2 s=vec2(.8+d*.055,.19+o*h*h);s.x+=sin(T*50.+float(k)*2.)*.004*h*step(t,0.);s.x+=sign(d+.1)*(.25+abs(d)*.09)*(1.-exp(-1.6*t*1.4));s.y=max(s.y+(.85+o)*t-1.15*t*t,.18);vec2 q=abs(p-s);c=mix(c,mix(violet,vec3(.85,.8,1.),fract(float(k)*.37)),step(q.x*1.1+q.y*.8,.026));}return raw(c);', { h: 32, params: { A: [0, ['#14', 1, 3], ['#15', 1.35, 0.9], ['#17', 2.6, 2.6]] } }),
    table('1fr 1fr 1fr', [['#16.3', '0.25', '0.74', '0.43'], ['#17', '0.5', '1.24', '0.59'], ['#17.1', '1', '1.8', '0.05'], ['#17.2', '2', '2.16', ['floor', 'suelo']]], { lit: true, head: [['seconds', 'segundos'], ['outward', 'hacia fuera'], ['height', 'altura']] }),
    lines(['#14', 'It goes up and trembles', 'Sube y tiembla'], ['#16', 'Outward: the air slows it down', 'Hacia fuera: el aire la frena'], ['#17', 'Upward: the weight pulls', 'Hacia arriba: el peso tira'], ['#18', '<b>max:</b> it does not cross the floor', '<b>max:</b> no atraviesa el suelo'], ['#19', 'Nothing is stored: only the time', 'No guarda nada: solo el tiempo'], ['#20', '<b>Shards.cs</b>', '<b>Fragmentos.cs</b>']),
  ] },
  { id: 'bend', from: '#22', items: [
    kick('A ring that bends the image', 'Un anillo que dobla la imagen'),
    { k: 'img', src: PIC + 'onda.jpg', w: 94, at: '#24', out: '#26' },
    plane('#26', NIGHT + 'vec2 o=vec2(.8,.5);vec2 q=p-o;float r=length(q);float x=(r-A)/.07;vec2 s=p-normalize(q+1e-4)*x*exp(-x*x)*.085*B;vec2 f=abs(fract(s*8.)-.5);c=mix(vec3(.13,.11,.22),vec3(.6,.5,.95),smoothstep(.44,.47,max(f.x,f.y)));c+=violet*exp(-x*x)*.25*B;return raw(c);', { h: 32, params: { A: [0.05, ['#26.3', 0.34, 1.6], ['#27', 0.34, 0.1], ['#28', 0.72, 2]], B: [0, ['#26.1', 1, 0.6]] } }),
    table('1fr 1fr 1fr 1fr 1fr', [['#27', '-2', '-0.5', '0', '0.5', '2'], ['#27.2', '-0.04', '-0.39', '0', '0.39', '0.04']], { lit: true }),
    lines(['#24', 'One radius for the three parts', 'Un radio para las tres partes'], ['#26', 'Air deflects the light', 'El aire desvía la luz'], ['#26.3', 'Read from another place', 'Leer desde otro lugar'], ['#28', '<b>x * exp(-x * x)</b>', '<b>x * exp(-x * x)</b>'], ['#28.1', 'The edges end at 0', 'Los bordes terminan en 0'], ['#29.2', '<b>radius / distance × 2.41</b>', '<b>radio / distancia × 2.41</b>']),
  ] },
  { id: 'front', from: '#30', items: [
    kick('A front that touches things', 'Un frente que toca las cosas'),
    // The courtyard from above: blocks, and the front lights the points at its distance.
    plane('#31', NIGHT + 'vec2 q=p-vec2(.8,.5);vec2 g=abs(fract(p*3.75)-.5);vec2 id=floor(p*3.75);float b=step(max(g.x,g.y),.2)*step(.4,fract(sin(dot(id,vec2(12.9,78.2)))*437.5));c=mix(vec3(.13,.11,.2),vec3(.27,.24,.4),b);float d=abs(length(q)-A);c+=mix(violet,vec3(1.),.4)*exp(-d*26.)*(.35+b)*step(.01,A);c=mix(c,vec3(1.),smoothstep(.024,.018,length(q)));return raw(c);', { h: 32, params: { A: [0, ['#31.3', 0.4, 2], ['#32', 0.95, 2.4]] } }),
    lines(['#31', 'The ring is flat', 'El anillo es plano'], ['#31.2', 'The distance gives each point', 'La distancia da cada punto'], ['#31.3', '<b>exp(-abs(missing) * 9)</b>', '<b>exp(-abs(falta) * 9)</b>'], ['#32', 'First the near stones, then the wall', 'Primero lo cercano, después la pared']),
  ] },
  { id: 'column', from: '#33', items: [
    kick('A column of light', 'Una columna de luz'),
    plane('#34', NIGHT + 'float d=abs(p.x-.8);float n=sn(vec3(p.x*26.,2.,T))*.6+sn(vec3(p.x*60.,p.y*1.5-T*6.,5.))*.4;float l=exp(-d*d*60.)*(.45+.75*n);float body=min(1.,step(length((p-vec2(.8,.36))/vec2(.13,.27)),1.)+step(length((p-vec2(.86,.67))/vec2(.09,.08)),1.)+step(abs(p.x-.8)*.9+abs(p.y-.45)*2.2,.3));vec3 k=mix(violet,vec3(1.),.45)*l*1.25*A;vec3 dr=vec3(.09,.07,.17);c=mix(c+k,dr+k*B,body);return raw(c);', { h: 34, params: { A: [0, ['#34', 1, 0.8]], B: [0, ['#35.1', 1, 0.7], ['#35.2', 0, 0.7]] } }),
    lines(['#34.2', 'The closer, the more light', 'Cuanto más cerca, más luz'], ['#34.3', 'A stretched noise: the streaks', 'Un ruido estirado: las vetas'], ['#35.1', 'In front: it covers the dragon', 'Delante: tapa al dragón'], ['#35.2', 'Behind: its silhouette', 'Detrás: su silueta'], ['#36', '<b>ShockWave.cs</b>', '<b>OndaDeChoque.cs</b>']),
  ] },
  { id: 'shake', from: '#37', items: [
    kick('The image that gets hit', 'La imagen que recibe el golpe'),
    // A: the shake. B: the split colors. C: the picture becomes larger.
    plane('#40', NIGHT + 'float w=A*exp(-1.4*mod(T,1.6));vec2 m=vec2(sin(T*71.),sin(T*53.+1.))*w*.03;vec2 s=(U-.5)*(1.-.09*C)+.5+m;vec2 o=(s-.5)*.05*B;for(int k=0;k<3;k++){vec2 u=s+o*(1.-float(k));vec2 e=abs(u-.5);float in_=step(max(e.x,e.y),.5);vec2 v=vec2(u.x*1.6,u.y);float g=mix(.32,.16,u.y);g=mix(g,.95,smoothstep(.012,.004,abs(length(v-vec2(.8,.5))-.24)));g=mix(g,.06,step(abs(abs(v.x-.8)-.6),.06)*step(v.y,.8));g=mix(g,.8,smoothstep(.09,.082,length(v-vec2(.8,.5))));float t=g*in_*(k==0?.95:k==1?.8:1.15);if(k==0)c.x=t;else if(k==1)c.y=t;else c.z=t;}return raw(c);', { h: 32, params: { A: [0, ['#40', 1, 0.1]], B: [0, ['#43', 1, 0.6]], C: [0, ['#41.1', 1, 0.8]] } }),
    lines(['#40.1', 'Two sines: across and up', 'Dos senos: a lo ancho y a lo alto'], ['#40.2', '71 and 53: the path does not repeat', '71 y 53: el camino no se repite'], ['#41', 'An empty edge would appear', 'Aparecería un borde vacío'], ['#41.1', 'The image grows a little', 'La imagen crece un poco'], ['#43', 'Red farther, blue closer', 'Rojo más lejos, azul más cerca'], ['#43.2', 'Only a tenth of a second', 'Solo una décima de segundo']),
  ] },
  { id: 'tones', from: '#44', items: [
    kick('The two-tone frame', 'El cuadro de dos tonos'),
    { k: 'img', src: PIC + 'golpe.jpg', w: 94, at: '#45' },
    table('1.4fr 1fr', [['#46.3', ['0.02, the courtyard', '0.02, el patio'], ['paper', 'papel']], ['#47.2', ['0.6, the body', '0.6, el cuerpo'], ['ink', 'tinta']], ['#47.3', ['0.9, the veins', '0.9, las venas'], ['paper', 'papel']]], { lit: true }),
    lines(['#45.1', 'You notice that everything changed', 'Se nota que todo ha cambiado'], ['#46.1', 'Compare the brightness with a limit', 'Compara el brillo con un límite'], ['#47.1', 'The whole body has light', 'Todo el cuerpo tiene luz'], ['#48.1', '0.1 seconds: six frames', '0.1 segundos: seis fotogramas']),
  ] },
  { id: 'care', from: '#49', items: [
    kick('Take care of the player', 'Cuida a quien juega'),
    table('2em 1fr', [['#51', '1', ['At most three flashes in one second', 'Como mucho tres destellos en un segundo']], ['#52', '2', ['An option to reduce them', 'Una opción para reducirlos']], ['#53', '3', ['No red that fills the screen', 'Ningún rojo que llene la pantalla']]], { lit: true }),
    lines(['#50', 'They can harm some people', 'Pueden hacer daño a algunas personas'], ['#52.1', '<b>Flash = 0</b>', '<b>Destello = 0</b>'], ['#55.1', 'The Plan changes the color table', 'El Plan cambia la tabla de color'], ['#56', '<b>AttackImage : GradedImage</b>', '<b>ImagenDelAtaque : ImagenGraduada</b>'], ['#56.2', 'It only writes what is new', 'Solo escribe lo nuevo']),
  ] },
  { id: 'see', from: '#58', items: [
    kick('See it', 'Míralo'),
    watch('impact', [['#59', 'stones'], ['#61', 'wave'], ['#62', 'table'], ['#63', 'image'], ['#64', 'whole'], ['#65', 'slow'], ['#66', 'flash']]),
    lines(['#59.1', '<b>24 vertices, 140 instances</b>', '<b>24 vértices, 140 copias</b>'], ['#60', '<b>Start again</b>', '<b>Start again</b>'], ['#61', 'After the smooth edges', 'Después de los bordes suaves'], ['#62.2', 'Violet shadows', 'Sombras violetas'], ['#63.1', 'The two tables', 'Las dos tablas'], ['#64', 'The whole attack', 'El ataque entero'], ['#65', '<b>0.25×</b>', '<b>0.25×</b>'], ['#66', 'Without the flash', 'Sin el destello']),
  ] },
  { id: 'cost', from: '#68', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#69', ['140 stones', '140 piedras'], '0.01 ms'], ['#69~0.5', ['The wave', 'La onda'], '0.03 ms'], ['#69.1', ['The image', 'La imagen'], '0.08 ms']], { lit: true }),
    lines(['#69.1', 'Read the same image in another way', 'Leer la misma imagen de otra forma'], ['#71', 'Two tones: a single attack', 'Dos tonos: un solo ataque'], ['#72', 'Far away, it shakes less', 'Lejos, tiembla menos'], ['#73.1', 'Behind the camera, no ring', 'Detrás de la cámara, sin anillo']),
  ] },
  { id: 'try', from: '#74', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#75', '1', ['The stones go back to the center', 'Las piedras vuelven al centro']], ['#76', '2', ['A shield', 'Un escudo']], ['#77', '3', ['A second frame, reversed', 'Un segundo cuadro, al revés']]], { lit: true }),
    say('<b>Explain it:</b> why does the column pass behind the dragon?', '<b>Explícalo:</b> ¿por qué la columna pasa por detrás del dragón?', '#79'),
  ] },
];
