// Stage of "Shadows": the scene seen from the light, comparing two distances, stains and steps, points in a spiral.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// a side view: the light above on the left, a ball and the floor
const V = 'float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h);}const vec2 LP=vec2(-1.25,.82),BC=vec2(-.1,.02);const float BR=.3;float hitd(vec2 q){vec2 d=q-LP;float l=length(d);d/=l;float b=dot(BC-LP,d),k=dot(BC-LP,BC-LP)-b*b;return k<BR*BR?min(b-sqrt(BR*BR-k),l):l;}';
const S = 'vec2 p=(U-.5)*vec2(1.6,1.)*2.1;float fl=step(p.y,-.6);vec3 c=mix(vec3(.07,.075,.11),vec3(.3,.31,.38),fl);c=mix(c,vec3(.34,.27,.55),step(length(p-BC),BR));c+=vec3(1.,.8,.4)*exp(-length(p-LP)*9.);c=mix(c,vec3(1.,.83,.47),step(length(p-LP),.06));';
const Q = 'vec2 q=vec2(mix(-.95,.75,A),-.6);float h=hitd(q),l=length(q-LP);vec2 e=LP+(q-LP)/l*h;';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Shadows', 'Sombras') },
    { k: 'img', src: '/assets/expert/sombras.jpg', w: 84, at: '#1' },
    lines(['#1', 'What the light sees, and the scene with shadows', 'Lo que ve la luz, y la escena con sombras'], ['#2.2', 'A pixel cannot go through thousands of triangles', 'Un pixel no puede recorrer miles de triángulos']),
  ] },
  { id: 'idea', from: '#3', items: [
    kick('Can the light see this point?', '¿La luz ve este punto?'),
    plane('#4', S + Q + 'float ok=step(l-.02,h);c=mix(c,vec3(1.,.83,.47),smoothstep(.016,.006,seg(p,LP,e)));c=mix(c,vec3(1.,.35,.35),smoothstep(.012,.004,seg(p,e,q))*(1.-ok)*step(.5,fract(length(p-LP)*12.)));c=mix(c,mix(vec3(1.,.35,.35),vec3(.38,.94,.82),ok),step(length(p-q),.05));return raw(c);', { lib: V, h: 44, params: { A: [0, ['#5', 1, 2.4], ['#5.0~0.8', 0, 1.4], ['#6', 0.8, 2.4]] } }),
    lines(['#5', 'I stand where the light is: do I see it?', 'Me pongo en el lugar de la luz: ¿lo veo?'], ['#6.1', 'The scene is drawn from the light', 'Se dibuja la escena desde la luz'], ['#6.3', 'Only the <b>distance</b> of the first thing', 'Solo la <b>distancia</b> de lo primero']),
  ] },
  { id: 'compare', from: '#7', items: [
    kick('The shadow map', 'El mapa de sombras'),
    plane('#7', S + Q + 'for(int i=0;i<16;i++){vec2 z=vec2(mix(-1.05,1.1,float(i)/15.),-.6);float a=hitd(z);vec2 w=LP+(z-LP)/length(z-LP)*a;c=mix(c,vec3(.77,.64,1.),step(length(p-w),.028));}c=mix(c,vec3(1.,.83,.47),smoothstep(.016,.006,seg(p,LP,e))*B);c=mix(c,vec3(1.,.48,.7),smoothstep(.016,.006,seg(p,e,q))*C);c=mix(c,vec3(1.),step(length(p-q),.045));return raw(c);', { lib: V, h: 38, params: { A: 0.68, B: [0, ['#9', 1, 0.8]], C: [0, ['#10', 1, 0.8]] } }),
    table('2em 1fr', [['#8', '1', ['Where does it fall on the map?', '¿En qué lugar del mapa cae?']], ['#9', '2', ['Read the stored distance: 1.3', 'Lee la distancia guardada: 1.3']], ['#10', '3', ['Mine is 2.1: something covers me', 'La mía es 2.1: algo me tapa']]], { lit: true }),
  ] },
  { id: 'stains', from: '#11', items: [
    kick('Three usual problems', 'Tres problemas de siempre'),
    plane('#12', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float lit=.75,st=step(.5,fract((p.x*3.+p.y*7.)*2.2));float sh=step(abs(p.x-.35-B*.35),.42)*step(abs(p.y+.35),.32);float obj=step(length(p-vec2(-.0,.18)),.36);vec3 fl=vec3(.8,.75,.7);vec3 c=fl*(1.-.55*st*A);float px=mix(26.,200.,D);vec2 w=(floor(p*px*.5)+.5)/(px*.5);float s=smoothstep(.02+.1*D,-.02-.1*D,length((w-vec2(.45+B*.4,-.32))*vec2(.75,1.5))-.36);c=mix(c,fl*.25,s);c=mix(c,vec3(1.,.42,.22)*(.6+.5*p.y+.3),obj);return raw(c);', { h: 40, params: { A: [1, ['#12.3', 0, 1]], B: [0, ['#13', 1, 1], ['#13.2', 0, 1]], D: [0, ['#14.2', 1, 1]] } }),
    slot(say('<b>Stains:</b> a point believes it covers itself', '<b>Manchas:</b> un punto cree que se tapa a sí mismo', '#12', { out: '#12.3' }), say('A margin removes them', 'Un margen las quita', '#12.3', { out: '#13' }), say('<b>Too much margin:</b> the shadow separates', '<b>Demasiado margen:</b> la sombra se despega', '#13', { out: '#14' }), say('<b>Steps:</b> each comparison is yes or no', '<b>Escalones:</b> cada comparación es sí o no', '#14', { out: '#14.2' }), say('Several comparisons, and their average', 'Varias comparaciones, y su media', '#14.2', { out: '#15' }), say('Average the <b>results</b>, not the distances', 'Promedia los <b>resultados</b>, no las distancias', '#15')),
  ] },
  { id: 'spiral', from: '#16', items: [
    kick('Where to read', 'Dónde leer'),
    { k: 'row', items: [
      plane('#17', 'vec2 p=(U-.5)*2.3;float m=9.;for(int i=0;i<32;i++){float f=float(i),a=f*2.39996+A*T*1.4,r=mix(f/32.,sqrt((f+.5)/32.),B);if(f<C*32.)m=min(m,length(p-vec2(cos(a),sin(a))*r));}vec3 c=vec3(.06)+vec3(.08)*step(abs(length(p)-1.),.012);return raw(c+vec3(1.,.48,.7)*smoothstep(.05,.035,m));', { w: 40, aspect: 1, params: { A: [0, ['#17.1', 1, 0.6]], B: [0, ['#18.2', 1, 1.2]], C: [0, ['#17', 1, 1.6]] } }),
      plane('#17', 'vec2 p=(U-.5)*2.;float s=0.,z=az(vec3(floor(U*150.),1.))*6.28*A;for(int i=0;i<16;i++){float f=float(i),a=f*2.39996+z,r=sqrt((f+.5)/16.)*.42;vec2 q=p+vec2(cos(a),sin(a))*r;s+=step(.1,q.x+q.y*.4);}return raw(vec3(.15+.75*s/16.));', { w: 40, aspect: 1, params: { A: [0, ['#17.1', 1, 0.6]] } }) ] },
    lines(['#17', 'The same points: overlapping shadows', 'Los mismos puntos: sombras superpuestas'], ['#17.1', 'Each pixel turns the spiral', 'Cada pixel gira la espiral'], ['#17.2', 'The error becomes a very fine grain', 'El error se convierte en un grano muy fino'], ['#18', '2.39996: the best angle to spread them', '2.39996: el ángulo que mejor los reparte'], ['#18.2', '⟦sqrt⟧: they do not pile up in the center', '⟦sqrt⟧: no se amontonan en el centro']),
  ] },
  { id: 'classes', from: '#19', items: [
    kick('Inheritance orders the work', 'La herencia ordena el trabajo'),
    flow([['a', 50, 12, '#21.1', ['WithShadow', 'ConSombra'], { sub: ['looks from the light', 'mira desde la luz'] }], ['b', 50, 47, '#21.2', ['ReceivesShadow', 'RecibeSombra'], { sub: ['compares', 'compara'], cls: 'accent' }], ['c', 18, 86, '#21.3', ['Model', 'Modelo']], ['d', 50, 86, '#21.3', ['Floor', 'Suelo']], ['e', 82, 86, '#21.4', ['Water', 'Agua'], { sub: ['tomorrow', 'mañana'] }]], [['a', 'b', '#21.2'], ['b', 'c', '#21.3'], ['b', 'd', '#21.3'], ['b', 'e', '#21.4', { dot: 'pink' }]], { aspect: 1.45, h: 52 }),
    lines(['#22', 'The map stores 1 - distance: empty is “very far”', 'El mapa guarda 1 - distancia: lo vacío es «muy lejos»'], ['#23', 'The floor: six invented vertices', 'El suelo: seis vértices inventados']),
  ] },
  { id: 'see', from: '#25', items: [
    kick('See it', 'Míralo'),
    see('shadows', [['#26', 'choose'], ['#27', 'plus'], ['#28', 'plus@1'], ['#29', 'wheel'], ['#29.1', 'slide:Marg'], ['#29.2', 'slide:Marg@1'], ['#30', 'slide:Lect']].map(([a, m]) => [a, m.replace('slide:Marg@1', 'slide@1').replace('slide:Marg', 'slide').replace('slide:Lect', 'slide@3')])),
    lines(['#26.1', 'What the light sees', 'Lo que ve la luz'], ['#27', 'The floor reads that map', 'El suelo lee ese mapa'], ['#28', 'The model, over the previous image', 'El modelo, sobre la imagen anterior'], ['#29.1', 'Margin 0: dark spots', 'Margen 0: manchas oscuras'], ['#30', '1 reading, 32 readings', '1 lectura, 32 lecturas']),
  ] },
  { id: 'big', from: '#32', items: [
    kick('Big scenes: cascades', 'Escenas grandes: cascadas'),
    plane('#33', 'vec2 p=vec2(U.x*1.6-.8,U.y);float w=.12+p.y*.75,inn=step(abs(p.x),w);float k=p.y<.22?0.:p.y<.52?1.:2.;vec3 c=k<.5?vec3(.38,.94,.82):k<1.5?vec3(.77,.64,1.):vec3(1.,.48,.7);float n=k<.5?46.:k<1.5?20.:9.;vec2 f=fract(p*n);c*=.45+.5*step(.12,f.x)*step(.12,f.y);float on=step(k,A*3.-.01);return raw(mix(vec3(.06),c,inn*mix(.12,1.,on)));', { h: 40, params: { A: [0, ['#33.1', 1, 2]] } }),
    lines(['#33.1', 'Detailed nearby, coarse far away', 'Detallado cerca, grueso lejos'], ['#33.3', 'The shader chooses the map by distance', 'El shader elige el mapa según la distancia']),
  ] },
  { id: 'try', from: '#35', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#36', '1', ['Blurrier the farther the object is', 'Más borrosa cuanto más lejos el objeto']], ['#37', '2', ['A shadow with the color of the glass', 'Una sombra con el color del cristal']], ['#38', '3', ['The map, only every two images', 'El mapa, solo cada dos imágenes']]], { lit: true }),
    say('<b>Explain it:</b> why can the map not be blurred?', '<b>Explícalo:</b> ¿por qué no se puede desenfocar el mapa?', '#40'),
  ] },
];
