// Stage of "Mipmaps": many texels in one pixel, the pyramid of copies, the level that comes from the derivative, uses.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
const FLOOR = 'float y=max(.62-U.y,.002),d=.25/y;vec2 q=vec2((U.x-.5)*1.6*d*2.,d*3.+T*.25);float far=clamp((d-.5)*.55,0.,1.);float k=mod(floor(q.x*2.)+floor(q.y*2.),2.);float sky=step(.62,U.y);';
const LV = 'vec3 lc(float i){return .55+.45*cos(i*1.05+vec3(0.,2.1,4.2));}';
const TEX = 'float tx(vec2 u,float n){vec2 k=floor(u*n);float s=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 z=(k+(vec2(float(i),float(j))+.5)/4.)/n;s+=smoothstep(.02,-.02,abs(length(z-.5)-.27)-.09)*.8+.15+.25*az(vec3(floor(z*32.),1.));}return s/16.;}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: 'Mipmaps' },
    plane('#2', FLOOR + 'return raw(mix(vec3(k*.8+.1),vec3(.05),sky));', { h: 40, res: 0.5, cap: L('without mipmaps', 'sin mipmaps') }),
    lines(['#2', 'Close: fine', 'De cerca: bien'], ['#2.1', 'Far away: dots that flicker', 'De lejos: puntos que parpadean'], ['#2.2', 'And the game is slower', 'Y el juego va más lento']),
  ] },
  { id: 'why', from: '#3', items: [
    kick('Why it happens', 'Por qué ocurre'),
    plane('#4', 'vec2 n=vec2(24.),k=floor(U*n),f=fract(U*n);float v=az(vec3(k,7.));vec3 c=vec3(v)*mix(.35,1.,step(.06,f.x)*step(.06,f.y));float m=max(abs(U.x-.5),abs(U.y-.5));float r=mix(.02,.36,A);c=mix(c*.45,c,step(m,r));c=mix(c,vec3(1.,.48,.7),smoothstep(.008,.003,abs(m-r)));float o=floor(T*1.5);vec2 s=floor((vec2(az(vec3(o,1.,1.)),az(vec3(o,2.,1.)))*.6+.2)*n);c=mix(c,vec3(.38,.94,.82),step(length(k-s),1.)*B);c=mix(c,vec3(.5),step(m,r)*C);return raw(c);', { aspect: 1, w: 50, h: 44, params: { A: [0, ['#4.1', 1, 1.4]], B: [0, ['#4.2', 1, 0.5], ['#5', 0, 0.5]], C: [0, ['#5.1', 1, 1]] } }),
    lines(['#4', 'Each point of a texture: a texel', 'Cada punto de una textura: un texel'], ['#4.1', 'In pink: one pixel of the screen, far away', 'En rosa: un pixel de la pantalla, a lo lejos'], ['#4.2', 'The GPU reads only a few', 'La GPU lee solo unos pocos'], ['#4.3', 'The camera moves: it reads others', 'La cámara se mueve: lee otros'], ['#5.1', 'I need the <b>average color</b>', 'Necesito el <b>color medio</b>']),
  ] },
  { id: 'pyramid', from: '#7', items: [
    kick('Calculated before, only once', 'Calculadas antes, una sola vez'),
    plane('#7.1', 'vec2 p=(U-vec2(0.,.12))*vec2(2.05,1.28);vec3 c=vec3(.04);float x=.03,s=1.;for(int i=0;i<6;i++){vec2 q=(p-vec2(x,0.))/s;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&A>float(i))c=vec3(tx(q,32.*s))*mix(vec3(1.),lc(float(i)),B*.7);x+=s+.02;s*=.5;}return raw(c);', { lib: TEX + LV, h: 40, params: { A: [1, ['#7.2', 2, 0.4], ['#7.2~0.4', 6, 2.2, 'lin']], B: [0, ['#7.4', 1, 0.8]] } }),
    lines(['#7.2', 'Half the width and half the height', 'La mitad de ancho y de alto'], ['#7.3', 'One texel: the average of four', 'Un texel: la media de cuatro'], ['#8', 'Together: only a third more memory', 'Todas juntas: solo un tercio más de memoria']),
  ] },
  { id: 'level', from: '#9', items: [
    kick('Which level?', '¿Qué nivel?'),
    need(['#10', ['What do I need?', '¿Qué necesito?'], ['a texel as big as a pixel', 'un texel tan grande como un pixel']], ['#11', ['And for that?', '¿Y para eso?'], ['texels per pixel: a derivative', 'texels por pixel: una derivada']]),
    { k: 'graph', at: '#12', h: 34, aspect: 1.9, x: [1, 16], y: [0, 4], tx: [1, 4, 8, 16], ty: [0, 1, 2, 3, 4], curves: [{ f: 'Math.log2(x)', at: '#12' }], probe: { at: '#12.2', x: [1, ['#12.2', 4, 1.2], ['#12.2+1.6', 8, 1], ['#13', 16, 1.4]] } },
    lines(['#12.1', 'How many times do I divide by 2?', '¿Cuántas veces divido entre 2?'], ['#13', 'texture() does it alone, in Fragment', 'texture() lo hace sola, en Fragment']),
  ] },
  { id: 'read', from: '#14', items: [
    kick('Three ways to read', 'Tres formas de leer'),
    table('1.5fr 1fr', [['#16', '⟦texture(t, uv)⟧', ['the GPU chooses', 'elige la GPU']], ['#16+0.8', '⟦textureLod(t, uv, 2f)⟧', ['you choose', 'eliges tú']], ['#16+1.6', '⟦textureGrad(t, uv, dx, dy)⟧', ['you give the derivatives', 'tú das las derivadas']]], { cls: 'mono' }),
    plane('#17.1', 'vec2 q=fract(U*vec2(4.8,3.)),z=min(q,1.-q);float l=step(min(z.x,z.y),.018);vec3 t=vec3(.45,.3,.24)*(.7+.5*sn(vec3(q*9.,2.)));return raw(mix(t,vec3(.62),l*A));', { h: 32, params: { A: [1, ['#17.3', 0, 1]] }, cap: [{ at: 0, text: L('⟦fract(uv)⟧: a grey line in the jump', '⟦fract(uv)⟧: una línea gris en el salto') }, { at: '#17.3', text: L('with the derivatives of uv', 'con las derivadas de uv') }] }),
  ] },
  { id: 'see', from: '#19', items: [
    kick('See it', 'Míralo'),
    see('mipmaps', [['#20', 'choose'], ['#20.1', 'Textures'], ['#21', 'slide'], ['#22', 'slide@2'], ['#23', 'slide@4']]),
    lines(['#21', 'Without mipmaps: look at the horizon', 'Sin mipmaps: mira el horizonte'], ['#22', 'A high level: blurry', 'Un nivel alto: borroso'], ['#23.1', 'Each color, a level', 'Cada color, un nivel']),
  ] },
  { id: 'uses', from: '#25', items: [
    kick('Other uses', 'Otros usos'),
    plane('#26', 'float s=pow(2.,5.-floor(A));vec3 c=vec3(tx(vec2(U.x*1.6-.3,U.y),s))*vec3(1.,.7,.5);return raw(c);', { lib: TEX, h: 38, params: { A: [0, ['#26.1', 3, 2.4, 'lin'], ['#27', 5, 2, 'lin']] } }),
    lines(['#26', 'A blur with a single read', 'Un desenfoque con una sola lectura'], ['#26.2', 'Reflections and menu backgrounds', 'Reflejos y fondos de menú'], ['#27.1', 'The last level: the average of the image', 'El último nivel: la media de la imagen'], ['#27.2', 'With it, the exposure is adjusted', 'Con él se ajusta la exposición']),
  ] },
  { id: 'when', from: '#28', items: [
    kick('In your engine', 'En tu motor'),
    table('2em 1fr', [['#29.1', '1', ['turn on Generate mipmaps', 'activa Generate mipmaps']], ['#29.2', '2', ['for the floor, anisotropic filter', 'para el suelo, filtro anisotrópico']]], { lit: true }),
    plane('#29.2', FLOOR + 'float lines=k*.8+.1;vec2 g=abs(fract(q*2.)-.5);float an=mix(lines,.5,smoothstep(1.6,3.4,d)),bl=mix(lines,.5,smoothstep(.45,1.2,d));return raw(mix(vec3(mix(bl,an,A)),vec3(.05),sky));', { h: 32, params: { A: [0, ['#29.2~0.4', 1, 1.4]] } }),
  ] },
  { id: 'try', from: '#30', items: [
    kick('Challenges', 'Retos'),
    plane('#31', 'float r=length((U-.5)*vec2(1.6,1.))*1.3;float s=pow(2.,5.-floor(mix(1.,r*5.,A)));return raw(vec3(tx(vec2(U.x*1.6-.3,U.y),s))*vec3(1.,.75,.6));', { lib: TEX, h: 38, params: { A: [1, ['#32', 0, 0.8]] }, cap: [{ at: 0, text: L('Sharp in the center, blurry at the edges', 'Nítido en el centro, borroso en los bordes') }, { at: '#32', text: L('One level more in everything', 'Un nivel más en todo') }] }),
    lines(['#33', 'And in the grid of chapter 4?', '¿Y en la rejilla del capítulo 4?'], ['#35', '<b>Explain it:</b> why does a smaller texture look better?', '<b>Explícalo:</b> ¿por qué se ve mejor una textura más pequeña?']),
  ] },
];
