// Stage of "Smoke and ink": where does it come from, a current that is invented, a current that moves itself.
import { L, kick, say, slot, plane, table, flow, lines, need, mono, see } from '../../lib/stage-kit.mjs';
// ink folded by an invented current: each turn asks where the ink came from
const INK = 'vec2 cu(vec2 p,float t){float e=.02;return vec2(sn(vec3(p.x,p.y+e,t))-sn(vec3(p.x,p.y-e,t)),sn(vec3(p.x-e,p.y,t))-sn(vec3(p.x+e,p.y,t)))/(2.*e);}vec2 bk(vec2 p,float s){for(int i=0;i<10;i++)p-=cu(p*2.2,T*.1)*s*.035;return p;}';
const SMOKE = 'float sm(vec2 p,float k){float y=p.y+.55;vec2 q=p;q.x+=(sn(vec3(p.x*2.5,p.y*2.5-T*.9,T*.15))*.25+sn(vec3(p*5.5-vec2(0.,T*1.4),3.))*.13*k)*clamp(y*1.4,0.,1.);float w=.05+y*.24;float n=fb(vec3(q.x*6.,q.y*5.-T*1.6,T*.2),4)*.5+.5;return clamp(exp(-pow(q.x/w,2.))*mix(.8,n*1.7-.25,k)*step(0.,y)*exp(-y*.6),0.,1.);}';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Smoke and ink', 'Humo y tinta') },
    plane('#2', 'vec2 p=(U-.5)*vec2(1.6,1.)*1.1;float d=sm(p,1.);return mix(vec3(.004,.004,.01),mix(vec3(.5,.12,.35),vec3(.4,.55,1.),U.y)*1.3,d);', { lib: SMOKE, h: 44, res: 0.7 }),
    lines(['#2', 'It turns, curls up and falls apart', 'Gira, se enrosca y se deshace'], ['#2.1', 'With noise, nobody pushes it', 'Con ruido, nadie lo empuja'], ['#2.2', 'You want smoke that reacts', 'Quieres humo que reaccione']),
  ] },
  { id: 'move', from: '#4', items: [
    kick('Moving an image', 'Mover una imagen'),
    plane('#5', 'vec2 n=vec2(9.,5.),k=floor(U*n),f=fract(U*n);float g=step(.05,f.x)*step(.05,f.y);vec2 me=vec2(5.,2.),fr=vec2(3.,2.);float ink=exp(-length(k-vec2(mix(3.,5.,B),2.))*1.1);vec3 c=mix(vec3(.13,.14,.2),vec3(.77,.64,1.),ink);c=mix(c,vec3(1.,.48,.7),step(length(k-me),.1)*.55*A);c=c*mix(.35,1.,g);float y=U.y*5.-2.5,x=U.x*9.;float ln=step(abs(y),.05)*step(3.5,x)*step(x,5.5)*A+step(abs(y)*.8,max(0.,(x-3.5)*.6))*step(x,3.85)*step(3.5,x)*A;c=mix(c,vec3(1.),min(ln,1.));return raw(c);', { h: 32, params: { A: [0, ['#7.1', 1, 0.6]], B: [0, ['#7.3', 1, 1.2]] } }),
    slot(say('“I send my ink there”: a pixel can only write in itself', '«Envío mi tinta hacia allá»: un pixel solo escribe en sí mismo', '#6', { out: '#7' }), say('Where does the ink that is here <b>come from</b>?', '¿<b>De dónde viene</b> la tinta que hay aquí?', '#7.1')),
    table('1fr 1.6fr', [['#7.3', ['current to the right', 'corriente a la derecha'], ['it came from the left', 'vino de la izquierda']], ['#7.3~0.5', ['here - velocity × dt', 'aquí - velocidad × dt'], ['the place I read', 'el lugar que leo']], ['#8', ['its name', 'su nombre'], ['advection', 'advección']]], { lit: true }),
  ] },
  { id: 'ink', from: '#9', items: [
    kick('An invented current', 'Una corriente inventada'),
    plane('#9', 'vec2 p=(U-.5)*vec2(1.6,1.);vec2 q=bk(p,A);float a=.5+.5*sin(q.x*15.),b=.5+.5*sin(q.y*13.+1.);vec3 c=mix(vec3(.03,.03,.12),vec3(.85,.2,.5),a);c=mix(c,vec3(.25,.6,.95),b*.55);return raw(c);', { lib: INK, h: 44, res: 0.6, params: { A: [0, ['#9.1', 1, 4]] } }),
    lines(['#9.1', 'It comes from how the noise changes', 'Sale de cómo cambia el ruido'], ['#11', 'Magic, steam, the edges of a portal', 'Magia, vapor, bordes de un portal']),
  ] },
  { id: 'fluid', from: '#12', items: [
    kick('The current moves itself', 'La corriente se mueve sola'),
    { k: 'row', at: '#14', items: [['velocity X', 'velocidad X'], ['velocity Y', 'velocidad Y'], ['density', 'densidad'], ['smoke', 'humo']].map((t, i) => ({ k: 'box', text: L(...t), at: `#14~${0.15 + i * 0.2}` })) },
    slot(
      plane('#13', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float s=0.;for(int i=0;i<2;i++){float f=float(i)*2.-1.;vec2 c=vec2(f*.5+sin(T*.5)*.25,f*.12);vec2 q=p-c;float r=length(q),a=atan(q.y,q.x)*f+r*9.-T*3.;s+=(.5+.5*sin(a*2.))*exp(-r*r*5.);}return mix(vec3(.005),vec3(.45,.55,1.),s)*1.2;', { out: '#15', h: 32 }),
      plane('#15', 'vec2 p=(U-.5)*vec2(1.6,1.)*2.;float x=abs(p.x);float k=fract(T*.6);float c=0.;for(int i=0;i<16;i++){float f=float(i),t=fract(T*.35+f/16.),l=(az(vec3(f,1.,1.))-.5)*.16;vec2 q;float s=t*2.2;vec2 st=vec2(1.5-s,l);if(s<1.25)q=st;else{float u=s-1.25;q=mix(vec2(max(1.5-s,-1.),l),vec2(.25+u*.15,l*2.+sign(l)*u*.95),A);}c+=exp(-length(vec2(mix(p.x,x,1.),p.y)-q)*13.)*(1.-t*.5);if(q.x<0.)c+=0.;}return mix(vec3(.005),vec3(1.,.4,.6),min(c,1.3));', { h: 32, params: { A: [0, ['#15.2', 1, 0.6]] }, cap: [{ at: 0, text: L('without step 3: they go through each other', 'sin el paso 3: se atraviesan') }, { at: '#15.2', text: L('with step 3: they move aside', 'con el paso 3: se apartan') }] })),
    lines(['#13.1', 'A swirl moves, crashes and breaks', 'Un remolino se desplaza, choca y se parte'], ['#13.2', 'So the velocity has to be stored', 'Entonces hay que guardar la velocidad'], ['#15', 'Step 3 makes it a fluid', 'El paso 3 lo convierte en un fluido'], ['#16.1', 'Reading between two pixels erases some detail', 'Leer entre dos pixeles borra un poco el detalle'], ['#16.2', 'Measure how much it turns, and push the same way', 'Mide cuánto gira, y empuja en esa dirección']),
  ] },
  { id: 'see', from: '#19', items: [
    kick('See it', 'Míralo'),
    see('fluids', [['#20', 'choose'], ['#20.3', 'select:Half'], ['#21', 'plus'], ['#23', 'slide'], ['#24', 'slide@2']]),
    lines(['#22', 'Wait a few seconds', 'Espera unos segundos'], ['#23', 'Without swirl, the smoke is smooth', 'Sin remolino, el humo queda liso'], ['#24', 'Each color is a direction', 'Cada color es una dirección'], ['#26.1', 'Half the size: a quarter of the cost', 'La mitad del tamaño: la cuarta parte del coste']),
  ] },
  { id: 'when', from: '#27', items: [
    kick('When to use each one', 'Cuándo usar cada cosa'),
    table('1.2fr 1.3fr', [['#28', ['It only has to look alive', 'Solo tiene que parecer vivo'], ['invented current', 'corriente inventada']], ['#28~0.3', ['The player changes it', 'El jugador lo cambia'], ['simulate the fluid', 'simular el fluido']], ['#28.1', ['An explosion, always the same', 'Una explosión, siempre igual'], ['a sheet of images', 'una hoja de imágenes']]]),
    lines(['#28.2', 'Only if the player can change the result', 'Solo si el jugador puede cambiar el resultado'], ['#29', 'A simple version: density that pushes', 'Una versión sencilla: densidad que empuja']),
  ] },
  { id: 'try', from: '#30', items: [
    kick('Challenges', 'Retos'),
    plane('#31', 'vec2 p=(U-.5)*vec2(1.6,1.)*1.1;vec2 m=mix(vec2(sin(T)*.4,.05),vec2(0.,0.),A);float r=length(p-m);vec2 q=p;q.x+=(p.x-m.x)*-.35*exp(-r*r*18.);float d=sm(q,1.)*mix(1.,smoothstep(.12,.17,r),A);vec3 c=mix(vec3(.01),mix(vec3(.6,.15,.4),vec3(.4,.55,1.),U.y),d);c=mix(c,vec3(.3),step(r,.13)*A);return c;', { lib: SMOKE, h: 36, res: 0.7, params: { A: [0, ['#32', 1, 0.5]] }, cap: [{ at: 0, text: L('The mouse pushes the smoke', 'El ratón empuja el humo') }, { at: '#32', text: L('A solid circle', 'Un círculo sólido') }, { at: '#33', text: L('Your name turns into smoke', 'Tu nombre se deshace en humo') }] }),
    say('<b>Explain it:</b> why “where does it come from”?', '<b>Explícalo:</b> ¿por qué «de dónde viene»?', '#35'),
  ] },
];
