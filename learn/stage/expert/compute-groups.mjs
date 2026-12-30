// Stage of "Groups of threads and order": two numbers, rounding up, two dimensions, who am I, no order, the barrier, the size.
import { L, cs, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const G = 'vec2 n=vec2(32.,20.),k=floor(U*n);k.y=19.-k.y;vec2 f=fract(U*n),gr=floor(k/8.),in8=mod(k,8.);float g=step(.08,f.x)*step(.08,f.y);float id=gr.x+gr.y*4.;';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Groups of threads<br>and order', 'Grupos de hilos<br>y orden') },
    { k: 'row', items: [{ k: 'box', cls: 'accent', text: '64', sub: L('in the shader', 'en el shader'), at: '#2' }, { k: 'box', text: '1, 1, 1', sub: 'Compute groups', at: '#2~0.6' }] },
    say('If they are wrong, part of the work is not done', 'Si te equivocas, una parte del trabajo no se hace', '#2.1'),
  ] },
  { id: 'two', from: '#3', items: [
    kick('Threads go in groups', 'Los hilos van en grupos'),
    plane('#4', 'float n=4.;float gi=floor(U.x*n);vec2 q=vec2(fract(U.x*n),U.y);vec2 w=(q-vec2(.08,.1))/vec2(.84,.8);vec2 k=floor(w*8.),f=fract(w*8.);float in1=step(0.,w.x)*step(w.x,1.)*step(0.,w.y)*step(w.y,1.);float dt=smoothstep(.4,.32,length(f-.5));vec3 c=mix(vec3(.05),vec3(.12,.12,.18),in1);c=mix(c,.55+.4*cos(gi*1.6+vec3(0.,2.1,4.2)),in1*dt*step(gi,A*4.-.5));return raw(c);', { h: 30, aspect: 2.6, params: { A: [0.3, ['#5', 1, 1.8]] } }),
    table('1fr 1fr 1fr', [['#4.2', ['threads per group', 'hilos por grupo'], ['in the shader', 'en el shader'], '64'], ['#4.2~0.6', ['how many groups', 'cuántos grupos'], ['when you launch it', 'al lanzarlo'], '4'], ['#5', ['in total', 'en total'], '64 × 4', '256']], { lit: true }),
  ] },
  { id: 'round', from: '#7', items: [
    kick('Divide and round up', 'Divide y redondea hacia arriba'),
    { k: 'text', cls: 's-mono', text: '1000 / 64 = 15.6 → 16', at: '#8.1' },
    plane('#8.1', 'float n=16.;float k=floor(U.x*n),x=U.x*n*64.;float g=step(.06,fract(U.x*n));vec3 c=mix(vec3(.38,.75,.9),vec3(1.,.38,.38),step(1000.,x));float on=step(k,mix(14.5,15.5,A));vec3 miss=mix(vec3(.05),vec3(1.,.38,.38)*(.4+.3*sin(T*5.)),step(x,1000.));return raw(mix(vec3(.05),mix(miss,c*.85,on),g));', { h: 14, aspect: 5.4, params: { A: [0, ['#9.2', 1, 0.8]] } }),
    table('1fr 1fr 1.4fr', [['#9.1', ['15 groups', '15 grupos'], '960', ['40 cells missing', 'faltan 40 casillas']], ['#9.2', ['16 groups', '16 grupos'], '1024', ['24 left over', 'sobran 24']]], { lit: true }),
    { k: 'code', at: '#9.3', cls: 's-short', code: cs('', 'if (id.X >= 1000u) { return; }') },
  ] },
  { id: 'dims', from: '#10', items: [
    kick('An image: width and height', 'Una imagen: ancho y alto'),
    plane('#11', G + 'vec3 c=.5+.4*cos(id*1.9+vec3(0.,2.1,4.2));return raw(mix(vec3(.2),c,A)*mix(.35,1.,g));', { h: 32, params: { A: [0, ['#11.2', 1, 1]] } }),
    table('1fr 1fr 1fr', [['#12', '512', '512 / 8', '64'], ['#12~0.6', '320', '320 / 8', '40']], { cls: 'mono', w: 60, head: [['size', 'tamaño'], '', ['groups', 'grupos']], at: '#12' }),
    lines(['#13', '⟦Dispatch(64, 40, 1)⟧', '⟦Dispatch(64, 40, 1)⟧'], ['#13.1', '163840 threads, one per pixel', '163840 hilos, uno por pixel'], ['#14.2', 'The third one is never 0', 'El tercero nunca es 0']),
  ] },
  { id: 'who', from: '#15', items: [
    kick('Three ways of knowing who I am', 'Tres formas de saber quién soy'),
    plane('#16', G + 'vec2 me=vec2(19.,10.);float m=step(length(k-me),.1),mg=step(length(gr-vec2(2.,1.)),.1);vec3 c=vec3(.13,.14,.2);c=mix(c,vec3(.45,.35,.65),mg*A);c=mix(c,vec3(1.,.48,.7),m);return raw(c*mix(.35,1.,g));', { h: 32, params: { A: [0, ['#16~0.5', 1, 0.8]] } }),
    table('1.2fr 1fr', [['#16', ['global number', 'número global'], '19, 10'], ['#16+0.7', ['number of the group', 'número del grupo'], '2, 1'], ['#16+1.4', ['place inside the group', 'lugar dentro del grupo'], '3, 2']], { w: 66 }),
    lines(['#17.1', '2 × 8 + 3 = <b>19</b>', '2 × 8 + 3 = <b>19</b>'], ['#17.1~0.6', '1 × 8 + 2 = <b>10</b>', '1 × 8 + 2 = <b>10</b>'], ['#18', 'Almost always, only the global one', 'Casi siempre, solo el global']),
  ] },
  { id: 'list', from: '#19', items: [
    kick('Memory is a list', 'La memoria es una lista'),
    plane('#21', 'vec2 n=vec2(8.,5.);float x=U.x*8.,y=(1.-U.y)*5.;vec2 k=vec2(floor(x),floor(y));vec2 f=vec2(fract(x),fract(y));float g=step(.06,f.x)*step(.06,f.y),i=k.y*8.+k.x;float me=step(abs(i-19.),.1);float past=step(i,A*19.);vec3 c=mix(vec3(.13,.14,.2),vec3(.3,.45,.62),past);c=mix(c,vec3(1.,.48,.7),me*step(.98,A));return raw(c*mix(.35,1.,g));', { h: 32, params: { A: [0, ['#21.1', 1, 3, 'lin']] } }),
    mono('#21.1', ['y * width + x', 'y * ancho + x']),
    lines(['#21.1', 'Jump over the complete rows, then the column', 'Saltar las filas completas, y después la columna'], ['#21.2', 'Pixel (3, 2): 2 × 512 + 3 = <b>1027</b>', 'Pixel (3, 2): 2 × 512 + 3 = <b>1027</b>']),
  ] },
  { id: 'views', from: '#24', items: [
    kick('Each cell paints its number', 'Cada casilla pinta su número'),
    plane('#24', G + 'vec3 a=.5+.4*cos(id*1.9+vec3(0.,2.1,4.2));a=mix(a,vec3(1.),step(in8.x+in8.y,.1));vec3 b=vec3(in8/7.,.25);float z=az(vec3(gr,3.));vec3 c=vec3(.38,.94,.82)*step(z,fract(T*.3)*1.2);return raw(mix(mix(a,b,A),c,B)*mix(.35,1.,g));', { h: 36, params: { A: [0, ['#25', 1, 0.6]], B: [0, ['#26', 1, 0.6]] } }),
    lines(['#24.1', 'Each color, a group of 8 × 8', 'Cada color, un grupo de 8 × 8'], ['#24.2', 'White: the first thread of the group', 'Blanco: el primer hilo del grupo'], ['#25', 'The place inside the group, always the same', 'El lugar dentro del grupo, siempre igual'], ['#26.1', 'They light up in any order', 'Se encienden en un orden cualquiera']),
  ] },
  { id: 'see', from: '#27', items: [
    kick('See it', 'Míralo'),
    see('compute-groups', [['#28', 'choose'], ['#28.1', 'Buffers'], ['#28.2', 'plus'], ['#29', 'type:32'], ['#30', 'slide@1']]),
    lines(['#29.1', 'With 32, half is left uncalculated', 'Con 32, la mitad queda sin calcular'], ['#30', 'View and zoom', 'Vista y aumento']),
  ] },
  { id: 'order', from: '#32', items: [
    kick('There is no order', 'No hay orden'),
    plane('#33', 'float n=10.,y=1.-U.y,k=floor(y*n),f=fract(y*n);float o=floor(T/3.4),s=az(vec3(k,o,1.))*.5,l=.2+az(vec3(k,o,2.))*.5;float t=mod(T,3.4)/2.6;float w=step(.15,f)*step(f,.85);float in1=step(s,U.x)*step(U.x,min(s+l,max(t,s)));return raw(vec3(.05)+(.55+.4*cos(k*.7+vec3(0.,2.1,4.2)))*in1*w);', { h: 32, cap: L('ten threads: they start and finish when they can', 'diez hilos: empiezan y terminan cuando pueden') }),
    slot({ k: 'code', at: '#35', out: '#37', cls: 's-short', code: L(cs('', 'Sum[i] = Sum[i - 1] + Values[i];   // wrong'), cs('', 'Suma[i] = Suma[i - 1] + Valores[i];   // mal')) }, say('A thread only reads what was written <b>before this Dispatch</b>', 'Un hilo solo lee lo que ya estaba escrito <b>antes de este Dispatch</b>', '#37')),
    lines(['#33.2', 'Thread 500 may finish before thread 3', 'El hilo 500 puede terminar antes que el 3'], ['#36', 'Thread i - 1 may not have started', 'El hilo i - 1 quizá no ha empezado'], ['#36.2', 'Here nobody waits', 'Aquí nadie espera']),
  ] },
  { id: 'barrier', from: '#38', items: [
    kick('How to wait', 'Cómo esperar'),
    flow([['a', 14, 50, '#40', ['First: writes', 'Primero: escribe']], ['b', 50, 50, '#42', ['Barrier', 'Barrera'], { cls: 'accent' }], ['c', 86, 50, '#41', ['Second: reads', 'Segundo: lee']]], [['a', 'b', '#42'], ['b', 'c', '#42~0.6', { dot: 'pink' }]], { aspect: 2.8, h: 26 }),
    table('1.6fr 1fr', [['#43', 'Vulkan, Direct3D 12, Metal', ['you put it', 'la pones tú']], ['#44', ['WebGPU, Direct3D 11, most engines', 'WebGPU, Direct3D 11, casi todos los motores'], ['on its own', 'se pone sola']], ['#45', 'Shader Viewer', ['each pass waits', 'cada pase espera']]], { lit: true }),
    say('A flicker you cannot explain? <b>Look for a missing barrier</b>', '¿Un parpadeo que no te explicas? <b>Busca una barrera que falta</b>', '#46.2'),
  ] },
  { id: 'size', from: '#47', items: [
    kick('Which size?', '¿Qué tamaño?'),
    { k: 'row', items: [
      plane('#48.1', 'vec2 k=floor(U*8.),f=fract(U*8.);float d=smoothstep(.42,.34,length(f-.5));return raw(mix(vec3(.06),mix(vec3(.18,.18,.24),vec3(1.,.38,.38),step(k.x+(7.-k.y),.1)),d));', { w: 30, aspect: 1, cap: L('group of 1: almost all is wasted', 'grupo de 1: se desperdicia casi todo') }),
      plane('#48', 'vec2 f=fract(U*8.);float d=smoothstep(.42,.34,length(f-.5));return raw(mix(vec3(.06),vec3(.38,.94,.82)*.85,d));', { w: 30, aspect: 1, cap: L('group of 64', 'grupo de 64') }) ] },
    say('In an image, 8 × 8: neighbors that are together in memory', 'En una imagen, 8 × 8: vecinos que están juntos en la memoria', '#49'),
  ] },
  { id: 'reason', from: '#50', items: [
    kick('Reason before going on', 'Razona antes de seguir'),
    table('1.5fr 1fr', [['#51', ['5000 enemies, groups of 64', '5000 enemigos, grupos de 64'], { t: L('79 groups, 56 left over', '79 grupos, sobran 56'), at: '#54' }], ['#52', ['1920 × 1080, groups of 8 × 8', '1920 × 1080, grupos de 8 × 8'], { t: '240, 135, 1', at: '#54.0~0.5' }], ['#53', ['Can i read i + 1?', '¿Puede i leer i + 1?'], { t: L('no: who goes first?', 'no: ¿quién va primero?'), at: '#54.0~0.8' }]]),
    plane('#56', G + 'float ch=mod(gr.x+gr.y,2.),ci=step(length((k-vec2(15.5,9.5))),8.5);return raw(vec3(.08)+vec3(.85)*mix(ch,ci,A)*mix(.5,1.,g));', { h: 24, params: { A: [0, ['#57', 1, 0.6]] }, cap: [{ at: 0, text: L('A chessboard', 'Un tablero de ajedrez') }, { at: '#57', text: L('A circle', 'Un círculo') }] }),
    say('<b>Explain it:</b> why two numbers and not one?', '<b>Explícalo:</b> ¿por qué dos números y no uno?', '#59'),
  ] },
];
