// Stage of "Jewels, metal and glass": a ray inside a cut gem, edges that catch a light, and a glass ball that turns the background over.
import { L, kick, table, lines, act, hub, pic, plane } from '../../lib/stage-kit.mjs';
// A ray that goes into a gem from above. A: index. B: how many bounces are drawn (0..6). C: how deep the pavilion is (1 = 41 degrees).
const ray = 'vec2 p=(U-.5)*vec2(3.2,2.)+vec2(0.,-.18);float pa=.7156*C;vec2 N[5];float D[5];N[0]=vec2(0.,1.);D[0]=.2444;N[1]=vec2(.5592,.829);D[1]=.4133+.0249;N[2]=vec2(-.5592,.829);D[2]=.4382;N[3]=vec2(sin(pa),-cos(pa));D[3]=.7391*sin(pa)+.03*cos(pa);N[4]=vec2(-sin(pa),-cos(pa));D[4]=D[3];float s=-9.;for(int i=0;i<5;i++)s=max(s,dot(p,N[i])-D[i]);vec3 c=vec3(.05,.045,.09);c=mix(c,vec3(.1,.2,.42),step(s,0.));c=mix(c,vec3(.45,.65,1.),smoothstep(.014,.006,abs(s)));vec2 o=vec2(.2,.2444),d0=normalize(vec2(.1,-1.)),d=refract(d0,vec2(0.,1.),1./A);vec2 v=p-o;float t=clamp(dot(v,-d0),0.,1.2);float li=smoothstep(.022,.006,length(v+d0*t));vec3 col=vec3(1.,.85,.5);float w=1.;c+=col*li;for(int k=0;k<5;k++){float on=clamp(B-float(k),0.,1.);float m=9.;vec2 n=vec2(0.,1.);for(int i=0;i<5;i++){float a=dot(d,N[i]);if(a>.001){float h=(D[i]-dot(o,N[i]))/a;if(h>.0005&&h<m){m=h;n=N[i];}}}v=p-o;t=clamp(dot(v,d),0.,m*on);c+=col*w*smoothstep(.022,.006,length(v-d*t))*step(.001,on);o+=d*m;vec2 f=refract(d,-n,A);if(dot(f,f)>.5){float far=step(.99,on);v=p-o;t=clamp(dot(v,f),0.,1.5);c+=mix(vec3(1.,.35,.3),vec3(.5,1.,.7),step(.05,f.y))*w*far*smoothstep(.022,.006,length(v-f*t));w*=.12;}d=reflect(d,n);}return raw(c);';
// Two blocks of metal seen from the side. A: how round the edge is. B: how the view turns.
const edge = 'vec2 p=(U-.5)*vec2(8.,5.);vec3 c=vec3(.05,.045,.09);float l=p.x<0.?0.:1.;vec2 q=vec2(p.x+(l>.5?-1.95:1.95),p.y);float r=mix(.02,.02+A*.5,l);vec2 b=vec2(1.3,1.1);vec2 a=abs(q)-b+r;float s=length(max(a,0.))+min(max(a.x,a.y),0.)-r;vec2 e=vec2(.01,0.);vec3 n=vec3(0.,0.,1.);float rim=smoothstep(-r*.95,0.,s);vec2 g=a.x>0.&&a.y>0.?normalize(a):(a.x>a.y?vec2(1.,0.):vec2(0.,1.));g*=sign(q);n=normalize(vec3(g*rim*1.2,1.));vec3 R=reflect(vec3(sin(B)*.3,0.,-1.),n);float li=pow(max(dot(R,normalize(vec3(-.75,.55,.45))),0.),26.)+.9*pow(max(dot(R,normalize(vec3(.6,.75,.3))),0.),30.);vec3 k=vec3(.55,.36,.14)*(.55+.35*R.z+.25*q.y*.4)+vec3(1.,.88,.6)*li*1.3;c=mix(c,k,smoothstep(.02,-.01,s));return raw(c);';
// A glass ball in front of a window. A: how much the light bends (index).
const ball = 'vec2 p=(U-.5)*vec2(8.,5.);float d=length(p);float R=1.85;vec2 q=p;float in_=step(d,R);if(d<R){float z=sqrt(R*R-d*d);vec3 n=vec3(p,z)/R;vec3 v=refract(vec3(0.,0.,-1.),n,1./A);vec3 h=vec3(p,z);float t=-2.*dot(h,v);vec3 e=h+v*t;vec3 f=refract(v,-e/R,A);if(dot(f,f)<.5)f=reflect(v,-e/R);q=e.xy+f.xy/max(-f.z,.15)*(e.z+4.2);}vec3 sky=mix(vec3(.95,.6,.35),vec3(.25,.4,.8),clamp(q.y*.3+.2,0.,1.));vec3 gr=vec3(.12,.3,.14);vec3 c=mix(gr,sky,smoothstep(-.04,.04,q.y+.3));float tr=step(length((q-vec2(1.3,.75))*vec2(1.,.85)),.6);c=mix(c,vec3(.1,.22,.12),tr);c=mix(c,vec3(.2,.12,.07),step(abs(q.x-1.3),.08)*step(-.4,q.y)*step(q.y,.4));c=mix(c,vec3(1.,.95,.8),step(length(q-vec2(-1.5,1.1)),.32));float fr=pow(clamp(d/R,0.,1.),14.);c=mix(c,vec3(.8,.9,1.),in_*fr*.6);return raw(c*mix(.75,1.,in_));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Jewels, metal and glass', 'Joyas, metal y vidrio') },
    pic('jewels-tray', '#1'),
    lines(['#2.1', 'The right color, and it looks like plastic', 'El color correcto, y parece plástico'], ['#3.2', 'You see what is around them', 'Ves lo que tienen alrededor'], ['#3.3', 'Give them something to reflect', 'Dales algo que reflejar']),
  ] },
  { id: 'light', from: '#5', items: [
    kick('What light does', 'Qué hace la luz'),
    table('1.1fr 1.6fr', [['#5', ['wood', 'madera'], ['it spreads', 'se reparte']], ['#5', 'metal', ['it bounces', 'rebota']], ['#5', ['glass', 'vidrio'], ['it goes through', 'pasa']], ['#5', ['gem', 'gema'], ['it bounces inside', 'rebota dentro']]], { lit: true }),
    pic('jewels-wide', '#5'),
    lines(['#6.2', 'On metal: the edges', 'En el metal: los bordes'], ['#7.3', 'The silhouette and the edges', 'La silueta y los bordes']),
  ] },
  { id: 'units', from: '#8', items: [
    kick('In centimeters', 'En centímetros'),
    act('c24-units', [['#10', 'scene'], ['#10~0.6', 'length'], ['#11', 'clip'], ['#11~0.9', 'look']]),
    table('1.3fr 1.5fr', [['#10', 'Length', 'Centimeters'], ['#11.1', 'Clip Start', '0.01']], { lit: true }),
    lines(['#13.1', 'Where the view starts drawing', 'Desde dónde dibuja la vista'], ['#14.2', 'The sizes keep their meaning', 'Las medidas conservan el sentido']),
  ] },
  { id: 'gem', from: '#15', items: [
    kick('The gem', 'La gema'),
    act('c24-gem', [['#17', 'disc'], ['#18', 'crown'], ['#19', 'under'], ['#19.1', 'point'], ['#20', 'turn']]),
    table('1.3fr 1.5fr', [['#17.1', 'Gem', '8, 0.8, 0.06'], ['#18.1', 'E, S', '0.214, 0.57'], ['#19.1', 'E, M', '0.643'], ['#20', 'R, Z', '22.5']], { lit: true }),
  ] },
  { id: 'angle', from: '#22', items: [
    kick('Two angles', 'Dos ángulos'),
    plane('#22', ray, { h: 42, params: { A: [2.4], B: [0, ['#22.2', 5, 3.5], ['#22.4~0.7', 5, .3]], C: [1, ['#22.4~0.7', .5, 1], ['#23.1', 1, .8]] } }),
    lines(['#22.1', 'Crown 34°, pavilion 41°', 'Corona 34°, pabellón 41°'], ['#22.4', 'It comes out from above again', 'Vuelve a salir por arriba'], ['#22.5', 'Flatter: it escapes below', 'Más plano: se escapa por debajo'], ['#23.1', 'Each face is a flat mirror', 'Cada cara es un espejo plano']),
  ] },
  { id: 'ring', from: '#24', items: [
    kick('The ring', 'La sortija'),
    act('c24-ring', [['#25', 'claw'], ['#26', 'hook'], ['#27', 'circle'], ['#28', 'band'], ['#29', 'wide']]),
    table('1.3fr 1.5fr', [['#25', 'Claw', '6, 0.065, 0.92'], ['#27', 'Array', 'Circle, 8'], ['#28.1', 'Torus', '0.97, 0.1'], ['#29', 'S, Y', '2']], { lit: true }),
    lines(['#31.1', 'The claw presses the edge', 'La garra aprieta el borde'], ['#32.1', 'Wire looks like a toy', 'El alambre parece un juguete']),
  ] },
  { id: 'edge', from: '#33', items: [
    kick('The edge that shines', 'El borde que brilla'),
    plane('#33', edge, { h: 42, params: { A: [0, ['#34.2', 1, 2]], B: [-1, ['#34.2', 1, 3]] } }),
    lines(['#34', 'No corner is perfect', 'Ninguna esquina es perfecta'], ['#34.2', 'On metal it changes everything', 'En el metal lo cambia todo']),
  ] },
  { id: 'bevel', from: '#35', items: [
    kick('With a bevel', 'Con bisel'),
    act('c24-edge', [['#35', 'plain'], ['#36', 'bevel'], ['#37', 'turn']]),
    table('1.3fr 1.5fr', [['#36', 'Amount', '0.04'], ['#36', 'Segments', '3']], { lit: true }),
    lines(['#39.1', 'Flat: one point of the room', 'Plano: un punto de la habitación'], ['#39.2', 'Round: many at once', 'Redondo: muchos a la vez'], ['#40.2', 'Places to catch light', 'Sitios donde atrapar luz']),
  ] },
  { id: 'flask', from: '#41', items: [
    kick('The bottle', 'El frasco'),
    act('c24-flask', [['#42', 'ball'], ['#43', 'open'], ['#43.2', 'more'], ['#44', 'loop'], ['#45', 'neck'], ['#47', 'out']]),
    table('1.3fr 1.5fr', [['#42', 'Flask', '1.45'], ['#45', ['neck', 'cuello'], 'E, Z, 0.7'], ['#46', ['mouth', 'boca'], 'E, S']], { lit: true }),
    lines(['#49.1', 'So that you see the thickness', 'Para que se vea el grosor'], ['#50.1', 'Select, More/Less, More', 'Select, More/Less, More']),
  ] },
  { id: 'glass', from: '#51', items: [
    kick('Follow the light', 'Seguir la luz'),
    plane('#51', ball, { h: 42, params: { A: [1.001, ['#52.2', 1.5, 3]] } }),
    lines(['#52.2', 'One ray for each pixel', 'Un rayo por cada píxel'], ['#53.2', 'Invent a room', 'Inventa una habitación'], ['#53.5', 'If I look there, what do I see?', 'Si miro hacia allí, ¿qué veo?']),
  ] },
  { id: 'index', from: '#54', items: [
    kick('How much it bends', 'Cuánto se dobla'),
    plane('#54', ray, { h: 42, params: { A: [1.05, ['#54.2', 1.5, 1.2], ['#54.3', 2.4, 1.5]], B: [1, ['#54.3', 5, 3]], C: [1] } }),
    table('1.3fr 1.5fr', [['#54.2', ['air', 'aire'], '1'], ['#54.2', ['glass', 'vidrio'], '1.5'], ['#54.2', ['diamond', 'diamante'], '2.4']], { lit: true }),
    lines(['#54.4', 'It bounces inside', 'Rebota dentro']),
  ] },
  { id: 'planes', from: '#56', items: [
    kick('Seventeen planes', 'Diecisiete planos'),
    pic('jewels-index', '#56'),
    lines(['#56.1', 'It does not see the mesh', 'No ve la malla'], ['#56.3', 'Which one does it touch first?', '¿Cuál toca antes?'], ['#56.5', 'That is why you turned it', 'Por eso la giraste']),
  ] },
  { id: 'paint', from: '#57', items: [
    kick('Two things in one color', 'Dos cosas en un color'),
    table('1.3fr 1.5fr', [['#58', ['gem', 'gema'], 'FF0000'], ['#58', ['bottle', 'frasco'], 'FF00FF'], ['#58', ['gold', 'oro'], 'FFFF00'], ['#59.1', 'Map Range', '0.4 – 1']], { lit: true }),
    pic('jewels-wide', '#57'),
    lines(['#61.2', 'Weaker in the corners', 'Más débil en los rincones'], ['#61.3', 'Which one, and how much', 'Cuál es, y cuánto vale']),
  ] },
  { id: 'fire', from: '#62', items: [
    kick('Three rays', 'Tres rayos'),
    plane('#62', ray, { h: 42, params: { A: [2.3, ['#64.1', 2.45, 2], ['#64.2', 2.15, 2], ['#65', 2.4, 1]], B: [5], C: [1] } }),
    lines(['#64.1', 'Each color bends differently', 'Cada color se dobla distinto'], ['#64.2', 'It is called fire', 'Se llama fuego'], ['#65.2', 'From the side: a mirror', 'De lado: un espejo'], ['#66.1', 'Longer path, less light', 'Más camino, menos luz']),
  ] },
  { id: 'see', from: '#67', items: [
    kick('Look at it', 'Míralo'),
    hub('jewels', [['#68', 'drop'], ['#69', 'close'], ['#70', 'index'], ['#71', 'fire'], ['#72', 'room'], ['#73', 'dust']]),
    lines(['#69.1', 'The faces inside change', 'Las caras de dentro cambian'], ['#70.1', 'When does it stop being glass?', '¿Cuándo deja de ser vidrio?'], ['#72.1', 'The gold tells you', 'El oro lo cuenta']),
  ] },
  { id: 'try', from: '#76', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('jewels-tray', '#76'),
    lines(['#77', 'An emerald', 'Una esmeralda'], ['#78', 'Silver instead of gold', 'Plata en lugar de oro'], ['#80', 'A sunset for a room', 'Un atardecer como sala'], ['#85', 'A better yellow?', '¿Un amarillo mejor?']),
  ] },
];
