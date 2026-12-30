// Stage of "Textures without UV and false relief": three views mixed by the normal, a ray that goes down inside a thin layer.
import { L, kick, say, slot, plane, model, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const BR = 'float br(vec2 u){u*=vec2(3.,6.);u.x+=.5*mod(floor(u.y),2.);vec2 f=abs(fract(u)-.5);return smoothstep(.5,.44,f.x)*smoothstep(.5,.4,f.y);}vec3 bk(vec2 u){float b=br(u);vec2 k=u*vec2(3.,6.);k.x+=.5*mod(floor(k.y),2.);return mix(vec3(.16),vec3(.62,.27,.18)*(.7+.5*az(vec3(floor(k),1.))),b);}';
// the profile of the stones, seen from the side
const H = 'float hh(float x){float f=abs(fract(x*1.1+.18)-.5);return -.62*smoothstep(.3,.42,f);}float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h);}';
const SIDE = 'vec2 p=(U-vec2(.5,.62))*vec2(1.6,1.)*2.;float s=step(p.y,hh(p.x));vec3 c=mix(vec3(.07,.075,.11),vec3(.5,.42,.36),s);c=mix(c,vec3(.6),step(abs(p.y),.008)*step(.5,fract(p.x*9.)));';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Textures without UV<br>and false relief', 'Texturas sin UV<br>y relieve falso') },
    { k: 'img', src: '/assets/expert/triplanar.jpg', w: 70, at: '#1' },
    { k: 'img', src: '/assets/expert/paralaje.jpg', w: 70, at: '#1.1' },
  ] },
  { id: 'nouv', from: '#3', items: [
    kick('A texture without UV', 'Una textura sin UV'),
    model('jar', { w: 46, h: 36, spin: 0.2, lib: BR, params: { A: [0, ['#6.0', 1, 1]] }, views: [{ frag: 'return raw(bk(vec2(L.x*.4,L.y*.18)));' }, { at: '#6.2', frag: 'return raw(bk(L.xz*1.2));' }, { at: '#6.3', frag: 'return raw(bk(L.zy*1.2));' }, { at: '#6.4', frag: 'return raw(bk(L.xy*1.2));' }], cap: [{ at: 0, text: L('stretched', 'estirada') }, { at: '#6.2', text: L('from above: X, Z', 'desde arriba: X, Z') }, { at: '#6.3', text: L('from the side: Z, Y', 'de costado: Z, Y') }, { at: '#6.4', text: L('from the front: X, Y', 'de frente: X, Y') }] }),
    need(['#5', ['What do I need?', '¿Qué necesito?'], ['UV that do not depend on the model', 'UV que no dependan del modelo']], ['#6', ['What do I have?', '¿Qué tengo?'], ['the position of each point', 'la posición de cada punto']]),
  ] },
  { id: 'mix', from: '#7', items: [
    kick('All three, mixed by the normal', 'Las tres, mezcladas según la normal'),
    { k: 'row', items: [
      model('jar', { w: 42, h: 34, spin: 0.2, params: { A: [1, ['#7.2', 6, 1.6]] }, views: [{ frag: 'vec3 w=pow(abs(N),vec3(A));w/=w.x+w.y+w.z;return raw(w);' }], cap: L('the weights', 'los pesos') }),
      model('jar', { w: 42, h: 34, spin: 0.2, at: '#7.1', lib: BR, params: { A: [1, ['#7.2', 6, 1.6]] }, views: [{ frag: 'vec3 w=pow(abs(N),vec3(A));w/=w.x+w.y+w.z;vec3 c=bk(P.zy*1.2)*w.x+bk(P.xz*1.2)*w.y+bk(P.xy*1.2)*w.z;return raw(c*(.55+.6*max(dot(G,normalize(vec3(.4,.8,.5))),0.)));' }] }) ] },
    table('1fr 1fr 1fr', [['#7.2', '0.8, 0.6, 0', '⟦pow⟧ 1', '0.57, 0.43, 0'], ['#7.2~0.5', '0.8, 0.6, 0', '⟦pow⟧ 8', '0.91, 0.09, 0']], { cls: 'mono', head: ['normal', '', ['weights', 'pesos']], at: '#7.2' }),
    lines(['#7.2', 'With a power, one of them almost always wins', 'Con una potencia, casi siempre gana una'], ['#10', 'The price: <b>three</b> readings', 'El precio: <b>tres</b> lecturas']),
  ] },
  { id: 'wall', from: '#11', items: [
    kick('Relief on a flat wall', 'Relieve en una pared plana'),
    plane('#12', SIDE + 'vec2 o=vec2(-1.5,.72),d=normalize(vec2(1.,-.52));float t=0.;vec2 q=o;for(int i=0;i<90;i++){q=o+d*t;if(q.y<mix(0.,hh(q.x),A))break;t+=.03;}c=mix(c,vec3(1.,.48,.7),smoothstep(.022,.01,seg(p,o,q)));c=mix(c,vec3(1.),step(length(p-q),.045));c=mix(c,vec3(1.),step(length(p-o),.05));return raw(c);', { lib: H, h: 38, params: { A: [0, ['#14', 1, 1.6]] } }),
    slot(say('The wall is flat: no stone covers another', 'La pared es lisa: ninguna piedra tapa a otra', '#12.1', { out: '#13' }), say('Which stone would the camera see?', '¿Qué piedra vería la cámara?', '#13.1', { out: '#14' }), say('Follow the ray <b>inside</b> the surface', 'Seguir el rayo <b>por dentro</b> de la superficie', '#14.1', { out: '#14.2' }), say('Like ray marching, in a thin layer', 'Como el ray marching, en una capa fina', '#14.2')),
  ] },
  { id: 'layers', from: '#15', items: [
    kick('Down layer by layer', 'Bajar capa por capa'),
    plane('#15', SIDE + 'for(int i=1;i<=5;i++)c=mix(c,vec3(.77,.64,1.),step(abs(p.y+.124*float(i)),.005)*.8);vec2 o=vec2(-.55,0.),d=vec2(.2,-.124);vec2 q=o,pr=o;float done=0.;for(int i=0;i<6;i++){if(float(i)>A)break;c=mix(c,vec3(1.,.48,.7),step(length(p-q),.035));c=mix(c,vec3(1.,.48,.7),smoothstep(.014,.006,seg(p,pr,q)));if(q.y<hh(q.x))break;pr=q;q+=d;}vec2 m=mix(pr,q,.33);c=mix(c,vec3(.38,.94,.82),step(length(p-m),.05)*B);return raw(c);', { lib: H, h: 38, params: { A: [0, ['#15.1', 6, 4, 'lin']], B: [0, ['#16.1', 1, 0.6]] } }),
    lines(['#15.1', 'In each step: down one layer, and a little sideways', 'En cada paso: una capa abajo y un poco de lado'], ['#16', 'The point is between two steps', 'El punto está entre dos pasos'], ['#16.1', 'Before: 0.1 left. After: 0.2 too much. A third of the way', 'Antes faltaba 0.1, después sobra 0.2: a un tercio'], ['#17', 'The same towards the light: shadow', 'Lo mismo hacia la luz: sombra']),
  ] },
  { id: 'directions', from: '#18', items: [
    kick('The directions of the surface', 'Las direcciones de la superficie'),
    { k: 'vec', h: 38, aspect: 1.7, arrows: [{ ang: 0, len: 0.9, at: '#19', color: 'pink', name: 'u' }, { ang: 48, len: 0.75, at: '#19.0~0.4', color: 'mint', name: 'v' }, { ang: 90, len: 0.9, at: '#19.0~0.7', color: 'violet', name: 'normal' }] },
    lines(['#19', 'How much towards u, towards v and inwards', 'Cuánto hacia u, hacia v y hacia dentro'], ['#19.1', 'They come from the derivatives', 'Salen de las derivadas'], ['#19.3', 'It works on any model with UV', 'Funciona en cualquier modelo con UV']),
  ] },
  { id: 'see', from: '#23', items: [
    kick('See it', 'Míralo'),
    see('relief', [['#24', 'choose'], ['#24.1', 'slide'], ['#25', 'choose@1'], ['#25.2', 'turn'], ['#26', 'slide:Hondura'], ['#27', 'slide:Capas']].map(([a, m]) => [a, m.replace('slide:Hondura', 'slide@3').replace('slide:Capas', 'slide@4')])),
    lines(['#25.2', 'The stones cover one another', 'Las piedras se tapan unas a otras'], ['#26', 'Depth 0: a flat wall', 'Hondura 0: una pared lisa'], ['#27', 'Few layers: cuts appear', 'Pocas capas: aparecen cortes']),
  ] },
  { id: 'when', from: '#29', items: [
    kick('When to use each one', 'Cuándo usar cada una'),
    table('1fr 1.5fr', [['#29', 'Triplanar', ['terrain, caves, stretched rocks', 'terreno, cuevas, rocas estiradas']], ['#29+0.6', ['Parallax', 'Paralaje'], ['walls and floors seen from nearby', 'paredes y suelos vistos de cerca']], ['#30.1', ['Far away', 'De lejos'], ['fewer layers, until zero', 'menos capas, hasta cero']]]),
  ] },
  { id: 'try', from: '#31', items: [
    kick('Challenges', 'Retos'),
    model('jar', { at: '#34', w: 46, h: 32, spin: 0.2, lib: BR, views: [{ frag: 'float g=smoothstep(.35,.7,N.y+.3*(fb(P*6.,3)-.5));vec3 c=mix(bk(P.xy*1.2),vec3(.25,.55,.18)*(.6+.8*fb(P*20.,3)),g);return raw(c*(.6+.5*max(N.y,0.)));' }], cap: L('grass above, rock on the sides', 'hierba arriba, roca a los lados') }),
    table('2em 1fr', [['#32', '1', ['Layers that depend on the tilt', 'Capas según la inclinación']], ['#33', '2', ['Water between the stones', 'Agua entre las piedras']], ['#34', '3', ['Grass and rock', 'Hierba y roca']]], { lit: true }),
    say('<b>Explain it:</b> what do the ray and the parallax have in common?', '<b>Explícalo:</b> ¿qué tienen en común los rayos y el paralaje?', '#36'),
  ] },
];
