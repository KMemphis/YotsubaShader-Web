// Stage of "TAA": one question per pixel and many, the places of the jitter, the memory, the point in the previous image, the ghost of a light, the allowed colors and the strong lights.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
// 16 x 10 pixels and a diagonal: below it is the dragon, above it is the sky. q: 1 for the dragon at a place.
const EDGE = 'vec2 g=vec2(16.,10.);vec2 id=floor(U*g),f=fract(U*g);vec3 sky=vec3(.86,.55,.5),dra=vec3(.27,.16,.5);';
const IN = '\n#define in_(p) step((p).y*10.,2.2+(p).x*16.*.36)\n';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('TAA', 'TAA') },
    { k: 'img', src: PIC + 'bordes.jpg', w: 94, at: '#1' },
    lines(['#2.2', 'The edge is a staircase', 'El borde es una escalera'], ['#2.3', 'When the camera turns, it flickers', 'Cuando la cámara gira, parpadea']),
  ] },
  { id: 'steps', from: '#4', items: [
    kick('One question per pixel', 'Una pregunta por pixel'),
    plane('#4', IN + EDGE + 'float one=in_((id+.5)/g);float all=0.;for(int i=0;i<16;i++){vec2 s=(vec2(mod(float(i),4.),floor(float(i)/4.))+.5)/4.;all+=in_((id+s)/g)/16.;}vec3 c=mix(sky,dra,mix(one,all,A));c*=1.-.14*step(min(f.x,f.y),.05);float d=length((f-.5)*vec2(1.,1.));c=mix(c,vec3(1.),smoothstep(.12,.07,d)*(1.-A)*B);return raw(c);', { h: 32, params: { A: [0, ['#5.1', 1, 1]], B: [0, ['#4.1', 1, 0.5]] } }),
    need(['#5', ['What do I need?', '¿Qué necesito?'], ['to ask in many places', 'preguntar en muchos lugares']], ['#5.2', ['And for that?', '¿Y para eso?'], ['one place in each frame', 'un lugar en cada fotograma']]),
    lines(['#4.1', 'Dragon or sky?', '¿Dragón o cielo?'], ['#4.3', '60 % dragon, 40 % sky', '60 % dragón, 40 % cielo'], ['#6', 'With the help of time', 'Con ayuda del tiempo']),
  ] },
  { id: 'jitter', from: '#7', items: [
    kick('Less than a pixel', 'Menos de un pixel'),
    plane('#8', 'vec2 p=vec2(U.x*1.6,U.y);vec3 c=vec3(.1,.1,.18);vec2 q=(p-vec2(.4,.1))/.8;float inside=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);c=mix(c,vec3(.24,.2,.4),inside);for(int i=0;i<16;i++){vec2 o=vec2(0.);float a=float(i)+1.,b=a,e=1.,f=1.;for(int k=0;k<5;k++){e/=2.;o.x+=e*mod(a,2.);a=floor(a/2.);f/=3.;o.y+=f*mod(b,3.);b=floor(b/3.);}float last=step(abs(float(i)+.5-A),.5);c=mix(c,mix(vec3(.62,.5,1.),vec3(1.,.8,.4),last),smoothstep(.026,.02,length(p-vec2(.4,.1)-o*.8))*step(float(i),A));}c=mix(c,vec3(1.),smoothstep(.012,.008,length(p-vec2(.8,.5))));return raw(c);', { h: 34, params: { A: [-1, ['#9', 4, 2.4], ['#10', 16, 5]] } }),
    lines(['#8', 'Always the same place, the same answer', 'El mismo lugar, la misma respuesta'], ['#8.1', 'Move the whole image a little', 'Mueve un poco toda la imagen'], ['#9', '<b>Jitter</b>', '<b>Temblor</b>'], ['#10.1', 'Each one in a free gap', 'Cada uno en un hueco libre'], ['#11', 'The Shader Viewer does it', 'El Shader Viewer lo hace']),
  ] },
  { id: 'memory', from: '#12', items: [
    kick('Remember', 'Recordar'),
    { k: 'img', src: PIC + 'memoria.jpg', w: 94, at: '#13' },
    table('1fr 1fr', [['#15', '10', '43 %'], ['#15.1', '30', '8 %'], ['#16', '60', '< 1 %']], { lit: true, head: [['frames', 'fotogramas'], ['weight', 'peso']] }),
    lines(['#13.1', 'The image that it drew before', 'La imagen que dibujó antes'], ['#14', '<b>mix(now, old, 0.92)</b>', '<b>mix(ahora, viejo, 0.92)</b>'], ['#16.1', 'Like 24 questions', 'Como 24 preguntas']),
  ] },
  { id: 'point', from: '#18', items: [
    kick('Find the same point', 'Buscar el mismo punto'),
    table('1fr 1.4fr', [['#20', ['It moves', 'Se mueve'], ['the stored velocity', 'la velocidad guardada']], ['#21', ['It is still', 'Está quieto'], ['distance + previous matrix', 'distancia + matriz anterior']], ['#24', ['An edge', 'Un borde'], ['the closest of nine', 'el más cercano de nueve']]], { lit: true }),
    plane('#26', 'vec2 g=vec2(8.,5.);vec2 id=floor(U*g),f=fract(U*g);vec3 c=vec3(.16,.14,.27)*(1.-.35*step(min(f.x,f.y),.04));vec2 o=vec2(4.3,2.6);vec2 q=id+.5-o;float near=step(max(abs(q.x),abs(q.y)),1.);float wide=step(max(abs(q.x),abs(q.y)),2.);c=mix(c,vec3(.75,.3,.42)*.55,wide*A*(1.-near));c=mix(c,vec3(.45,.36,.85),near);c*=1.-.3*step(min(f.x,f.y),.04);c=mix(c,vec3(1.,.8,.4),smoothstep(.16,.11,length(U*g-o)));return raw(c);', { h: 26, params: { A: [0, ['#27', 1, 0.8]] } }),
    lines(['#19', 'Where was this point before?', '¿Dónde estaba antes este punto?'], ['#22', 'The jitter counts too', 'El temblor también cuenta'], ['#26.1', 'A normal read: four neighbors', 'Una lectura normal: cuatro vecinos'], ['#26.4', 'After 30 frames, blurry', 'Tras 30 fotogramas, borroso'], ['#27', '16 pixels, the far ones subtract', '16 pixeles, los lejanos restan'], ['#27.1', 'The detail comes back', 'El detalle vuelve']),
  ] },
  { id: 'ghost', from: '#28', items: [
    kick('The ghosts', 'Los fantasmas'),
    plane('#29', 'vec2 p=vec2(U.x*1.6,U.y);vec2 b=vec2(p.x*4.+.5*mod(floor(p.y*6.),2.),p.y*6.);vec2 f=fract(b);vec3 c=vec3(.26,.24,.3)*(1.-.4*step(min(f.x*.6,f.y),.05));float x=mod(T*.45,2.2)-.3;for(int i=12;i>=0;i--){float k=float(i);float w=i==0?1.:pow(.8,k)*A;c=mix(c,vec3(.62,.5,1.),w*smoothstep(.075,.065,length(p-vec2(x-k*.085,.52))));}return raw(c);', { h: 26, params: { A: [1, ['#35', 0, 1]] } }),
    { k: 'img', src: PIC + 'fantasmas.jpg', w: 84, at: '#31', out: '#33' },
    table('1fr 1fr 1fr', [['#35', '0.90', '0.20 ± 0.02', '0.22'], ['#36', '0.70', '0.50 ± 0.40', '0.70']], { lit: true, head: [['old', 'viejo'], ['neighbors', 'vecinos'], ['result', 'resultado']] }),
    lines(['#29.2', 'Half a second to disappear', 'Medio segundo en desaparecer'], ['#31.1', 'Around it there is only stone', 'Alrededor solo hay piedra'], ['#33', 'The average', 'La media'], ['#34', 'The variation', 'La variación'], ['#36', 'The ghost disappears', 'El fantasma desaparece'], ['#36.1', 'The edge stays smooth', 'El borde sigue liso']),
  ] },
  { id: 'strong', from: '#37', items: [
    kick('The strong lights', 'Las luces fuertes'),
    table('1.4fr 1fr 1fr', [['#38.2', ['real numbers', 'números reales'], '4.6', ['white', 'blanco']], ['#39', ['compressed', 'comprimidos'], '0.53', ['halfway', 'a medio camino']]], { lit: true, head: ['', ['average', 'media'], ''] }),
    lines(['#38', 'Light: 9. Stone: 0.2', 'Luz: 9. Piedra: 0.2'], ['#39', '<b>color / (1 + max)</b>', '<b>color / (1 + max)</b>'], ['#39.2', 'After the mix, the opposite', 'Después de mezclar, lo contrario'], ['#40', '<b>SmoothEdges.cs</b>', '<b>SuavizarBordes.cs</b>']),
  ] },
  { id: 'order', from: '#41', items: [
    kick('The order', 'El orden'),
    table('2em 1fr', [['#42', '1', ['Reflection', 'Reflejo']], ['#42~0.5', '2', 'TAA'], ['#43', '3', ['Trail, focus, glow', 'Estela, enfoque, resplandor']]], { lit: true }),
    lines(['#43.1', 'First smooth, then spread', 'Primero alisar, después extender'], ['#44', 'The noise also goes down', 'El ruido también baja']),
  ] },
  { id: 'see', from: '#45', items: [
    kick('See it', 'Míralo'),
    watch('taa', [['#46', 'lens'], ['#47', 'add'], ['#48', 'links'], ['#50', 'smooth'], ['#51', 'memory'], ['#52', 'limit'], ['#52.2', 'limit2'], ['#53', 'margin']]),
    lines(['#46.1', '<b>Magnifier</b>', '<b>Magnifier</b>'], ['#47', 'After the reflection', 'Después del reflejo'], ['#48', '<b>output 4</b>', '<b>output 4</b>'], ['#48.1', '<b>(previous frame)</b>', '<b>(previous frame)</b>'], ['#50.1', 'The edge is smooth', 'El borde es liso'], ['#51', 'Without memory: the jitter', 'Sin memoria: el temblor'], ['#52', 'Without a limit: ghosts', 'Sin límite: fantasmas'], ['#53', 'The margin', 'El margen']),
  ] },
  { id: 'cost', from: '#55', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#56', 'TAA', '0.14 ms'], ['#57', ['Memory', 'Memoria'], ['one image', 'una imagen']]], { lit: true }),
    lines(['#59', 'The camera jumps: memory 0', 'La cámara salta: memoria 0'], ['#60', 'What moves writes its velocity', 'Lo que se mueve escribe su velocidad']),
  ] },
  { id: 'try', from: '#61', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#62', '1', ['Fast: less memory', 'Rápido: menos memoria']], ['#63', '2', ['A noise that changes', 'Un ruido que cambia']], ['#64', '3', ['Half the size, all the detail', 'La mitad de tamaño, todo el detalle']]], { lit: true }),
    say('<b>Explain it:</b> why does the light disappear and the edge stay smooth?', '<b>Explícalo:</b> ¿por qué la luz desaparece y el borde sigue liso?', '#66'),
  ] },
];
