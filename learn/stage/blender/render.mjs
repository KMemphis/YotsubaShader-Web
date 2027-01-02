// Stage of "Light, camera and render": the size of a light and its shadow, the four lights one by one, the lens, and the line from each point to the window.
import { L, kick, slot, table, lines, act, hub, pic, plane, code } from '../../lib/stage-kit.mjs';
// A light above, a bar in the middle, the floor below. Each pixel counts how much of the light it can see. A: size of the light.
const soft = 'vec2 p=(U-.5)*vec2(1.6,1.);float w=.012+A*.2;float yl=.4,yb=.06,h=.13;float vis=1.;if(p.y<yb){float t=(yb-p.y)/(yl-p.y);float a=(-h-p.x*(1.-t))/t,b=(h-p.x*(1.-t))/t;vis=1.-clamp(min(b,w)-max(a,-w),0.,2.*w)/(2.*w);}float fl=step(p.y,-.34);vec3 k=vec3(.05,.04,.09);vec3 c=k+vec3(.5,.34,.16)*vis*.38*step(p.y,yl);float t2=(yb+.34)/(yl+.34);float a2=(-h-p.x*(1.-t2))/t2,b2=(h-p.x*(1.-t2))/t2;float vf=1.-clamp(min(b2,w)-max(a2,-w),0.,2.*w)/(2.*w);c=mix(c,vec3(.95,.7,.42)*(.1+.9*vf),fl);c=mix(c,vec3(.33,.2,.13),step(abs(p.x),h)*step(abs(p.y-yb-.012),.014));c=mix(c,vec3(1.,.93,.75),step(abs(p.x),w)*step(abs(p.y-yl),.014));return raw(c);';
// Side view: the wall with the window on the left, the chest on the right. One line for each point. A: height of the sun. B: how many lines.
const pane = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);float wx=-.56;float m=mix(.12,.42,A);vec3 c=k;c=mix(c,vec3(.24,.16,.1),step(p.y,-.38));float gy=(p.y+.02)/.1;float inw=step(-.02,p.y)*step(p.y,.38);float bar=step(abs(fract(gy+.5)-.5),.11);float solid=max(1.-inw,bar*inw);float wall=step(abs(p.x-wx),.022);c=mix(c,mix(vec3(.35,.6,.95),vec3(.45,.36,.32),solid),wall);vec2 q=p-vec2(.45,-.18);float ch=step(abs(q.x),.24)*step(abs(q.y),.2);c=mix(c,vec3(.36,.19,.09),ch);for(int i=0;i<8;i++){float y=-.35+float(i)*.048;vec2 s=vec2(.21,y);float hy=y+m*(s.x-wx);float g=(hy+.02)/.1;float iw=step(-.02,hy)*step(hy,.38);float bl=max(1.-iw,step(abs(fract(g+.5)-.5),.11));float end=mix(-.82,wx,bl);float ly=s.y+m*(s.x-p.x);float on=step(float(i)+.5,B*8.);vec3 cl=mix(vec3(1.,.8,.4),vec3(.95,.3,.3),bl);c=mix(c,cl,smoothstep(.005,.002,abs(p.y-ly)/sqrt(1.+m*m))*step(p.x,s.x)*step(end,p.x)*on*.85);c=mix(c,cl,smoothstep(.016,.012,length(p-s))*on);}return raw(c);';
// A point light: the same light spreads over more space. A: distance of the second wall.
const far = 'vec2 p=(U-.5)*vec2(1.6,1.);vec3 k=vec3(.05,.04,.09);vec2 o=vec2(-.62,0.);vec2 d=p-o;float r=length(d);float i1=.02/(r*r+.015);float s=.3;float cone=step(abs(d.y)/max(d.x,.001),.33)*step(0.,d.x);float X=mix(.38,1.14,A);vec3 c=k+vec3(1.,.5,.16)*min(i1,1.4)*(.25+.75*cone)*step(d.x,X);float w=step(abs(d.x-X),.02)*step(abs(d.y),X*.33);c=mix(c,vec3(1.,.55,.2)*(.12+.9*(.38*.38)/(X*X)),w);c=mix(c,vec3(1.,.9,.7),step(r,.035));return raw(c);';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Light, camera and render', 'Luz, cámara y render') },
    pic('portrait-render', '#1'),
    lines(['#2.3', 'It does not need more detail', 'No le falta detalle'], ['#2.4', 'It needs light', 'Le falta luz'], ['#3.1', 'Four lights and a camera', 'Cuatro luces y una cámara']),
  ] },
  { id: 'plan', from: '#5', items: [
    kick('Where the light comes from', 'De dónde viene la luz'),
    pic('portrait-lights', '#5', { w: 96 }),
    table('1.1fr 1.7fr', [['#7', ['sun', 'sol'], ['the main one: the shape', 'la principal: la forma']], ['#7.1', ['sky', 'cielo'], ['the shadows', 'las sombras']], ['#8.1', ['lantern', 'farol'], ['warmth', 'calor']], ['#8.3', ['behind', 'detrás'], ['the edge', 'el borde']]], { lit: true }),
    lines(['#7.1', 'Every light has a reason', 'Cada luz tiene una razón'], ['#8.1', 'Only one: black shadows', 'Una sola: sombras negras'], ['#8.3', 'One leads, the others help', 'Una manda, las otras ayudan']),
  ] },
  { id: 'sun', from: '#10', items: [
    kick('The sun', 'El sol'),
    act('c15-sun', [['#11', 'rendered'], ['#12', 'sun'], ['#13', 'tab'], ['#14', 'warm'], ['#15', 'soft'], ['#15.1', 'hard']]),
    table('1.1fr 1.7fr', [['#12.1', ['Rotation', 'Rotation'], '52, 0, -60'], ['#13.1', 'Strength', '8'], ['#14', 'Temperature', '4500'], ['#15', 'Angle', ['12, then 1', '12, después 1']]], { lit: true }),
    lines(['#11', 'Z and 8: Rendered', 'Z y 8: Rendered'], ['#14.1', 'An afternoon sun', 'Un sol de tarde']),
  ] },
  { id: 'soft', from: '#17', items: [
    kick('The size of a light', 'El tamaño de una luz'),
    plane('#17', soft, { h: 36, params: { A: [.35, ['#17.2', 0, 1.4], ['#17.3', 1, 1.8], ['#18', .3, 1]] } }),
    slot(
      table('1.2fr 1.6fr', [['#17.2', ['small', 'pequeña'], ['clean edge', 'borde limpio']], ['#17.3', ['large', 'grande'], ['blurry edge', 'borde borroso']]], { lit: true, out: '#18' }),
      table('1.2fr 1.6fr', [['#18', '1900', ['a candle', 'una vela']], ['#18.1', '4500', ['afternoon sun', 'sol de tarde']], ['#18.2', '6500', ['midday', 'mediodía']]], { at: '#18', lit: true })),
    lines(['#17.4', 'It happens with every light', 'Pasa con todas las luces'], ['#18.2', 'Lower: more orange', 'Más bajo: más naranja'], ['#19', 'The sun is only a direction', 'El sol es solo una dirección']),
  ] },
  { id: 'sky', from: '#20', items: [
    kick('The sky', 'El cielo'),
    act('c15-world', [['#21', 'world'], ['#22', 'hex'], ['#23', 'less']]),
    table('1.1fr 1.7fr', [['#22', 'Color', '596F95'], ['#23', 'Strength', '0.3']], { lit: true }),
    lines(['#25.1', 'No sun here: the sky lights it', 'Sin sol: lo alumbra el cielo'], ['#25.2', 'Orange and blue: opposites', 'Naranja y azul: contrarios']),
  ] },
  { id: 'lantern', from: '#26', items: [
    kick('The lantern', 'El farol'),
    act('c15-lantern', [['#27', 'light'], ['#28', 'light+13'], ['#30', 'glass'], ['#30.2', 'shadow']]),
    table('1.1fr 1.7fr', [['#28', 'Temperature', '2200'], ['#28', 'Power', '6'], ['#28', 'Radius', '0.03'], ['#30.2', 'Ray Visibility', ['without Shadow', 'sin Shadow']]], { lit: true }),
    lines(['#27.1', 'Inside the glass', 'Dentro del cristal'], ['#29.1', 'The glass blocks the light', 'El cristal tapa la luz'], ['#30.2', 'Now it goes through', 'Ahora pasa']),
  ] },
  { id: 'far', from: '#32', items: [
    kick('Sun and lantern', 'Sol y farol'),
    plane('#32', far, { h: 36, params: { A: [0, ['#32.2', 1, 3.5]] } }),
    lines(['#32.1', 'They do not measure the same', 'No miden lo mismo'], ['#32.2', 'The lantern weakens with distance', 'El farol pierde fuerza al alejarse'], ['#32.3', 'The sun is the same everywhere', 'El sol es igual en todas partes']),
  ] },
  { id: 'rim', from: '#33', items: [
    kick('The light from behind', 'La luz de detrás'),
    act('c15-rim', [['#34', 'area'], ['#35', 'area+19'], ['#37', 'see']]),
    table('1.1fr 1.7fr', [['#34', 'Area', '0.9, 0.8, 1.2'], ['#35', 'Power', '15'], ['#35', 'Size', '0.5']], { lit: true }),
    lines(['#37', 'The rim of the lid', 'El canto de la tapa'], ['#37.2', 'The chest leaves the background', 'El cofre se separa del fondo'], ['#38', 'Spot: a cone with an edge', 'Spot: un cono con un borde']),
  ] },
  { id: 'camera', from: '#39', items: [
    kick('The camera', 'La cámara'),
    act('c15-camera', [['#40', 'camera'], ['#41', 'see'], ['#42', 'wide'], ['#42.1', 'long'], ['#43', 'focus'], ['#43.1', 'pick'], ['#44', 'pick+3']]),
    table('1.1fr 1.7fr', [['#41', ['number pad 0', 'numérico 0'], ['look through it', 'mirar por ella']], ['#42', 'Focal Length', ['24, then 70', '24, después 70']], ['#43.1', 'Focus on Object', 'Chest'], ['#44', 'F-Stop', '2']], { lit: true }),
    lines(['#41.1', 'Or F3, view camera', 'O F3, view camera'], ['#43', 'Depth of Field', 'Depth of Field']),
  ] },
  { id: 'lens', from: '#46', items: [
    kick('Lens and distance', 'Lente y distancia'),
    pic('portrait-lens', '#46', { w: 96 }),
    table('1.1fr 1.7fr', [['#46.1', '18 – 28', ['rooms', 'habitaciones']], ['#46.2', '35 – 50', ['almost everything', 'casi todo']], ['#46.2', '70 – 135', ['objects and faces', 'objetos y caras']]], { lit: true }),
    lines(['#46.2', '18: very close. 135: far away', '18: muy cerca. 135: lejos'], ['#48.1', 'Low F-Stop: a narrow strip in focus', 'F-Stop bajo: una franja enfocada'], ['#48.5', 'Too much blur: a miniature', 'Demasiado borroso: una miniatura'], ['#49', 'The padlock moves the camera', 'El candado mueve la cámara'], ['#50.2', 'Three parts, not the center', 'Tres partes, no el centro']),
  ] },
  { id: 'render', from: '#51', items: [
    kick('The final image', 'La imagen final'),
    act('c15-render', [['#53', 'engine'], ['#54', 'samples'], ['#55', 'size'], ['#56', 'render'], ['#56.1', 'done']]),
    table('1.1fr 1.7fr', [['#52', 'EEVEE', ['two seconds', 'dos segundos']], ['#53', 'Cycles', ['two minutes', 'dos minutos']], ['#54', 'Max Samples', '128'], ['#55.1', ['size', 'tamaño'], '1920 × 1080']], { lit: true }),
    lines(['#54.2', 'Denoise removes the dots', 'Denoise quita los puntos'], ['#56', 'F12', 'F12'], ['#57', 'Image, Save As', 'Image, Save As']),
  ] },
  { id: 'why', from: '#59', items: [
    kick('What the image is for', 'Para qué sirve la imagen'),
    pic('portrait-render', '#59'),
    lines(['#59.1', 'The floor lights the wall', 'El suelo alumbra la pared'], ['#60.2', 'You find mistakes', 'Encuentras fallos'], ['#60.3', 'You show your work', 'Enseñas tu trabajo'], ['#60.5', 'A goal for the shader', 'Una meta para el shader']),
  ] },
  { id: 'pane', from: '#61', items: [
    kick('A window that does not exist', 'Una ventana que no existe'),
    plane('#61', pane, { h: 36, params: { A: [.5, ['#65.4', 1, 1.6], ['#66', .3, 2]], B: [0, ['#65.1', 1, 2.4]] } }),
    lines(['#63.1', 'Direction, color and strength', 'Dirección, color y fuerza'], ['#63.2', 'The lights are added', 'Las luces se suman'], ['#64.2', 'The lantern changes at each point', 'El farol cambia en cada punto'], ['#65.1', 'From each point, toward the sun', 'Desde cada punto, hacia el sol'], ['#65.3', 'Glass: light comes in', 'Cristal: entra luz'], ['#65.4', 'Bar or wall: it does not', 'Listón o pared: no entra'], ['#66.2', 'The sky: all except the gaps', 'El cielo: todo menos los huecos']),
  ] },
  { id: 'code', from: '#67', items: [
    kick('From the point to the wall', 'Del punto a la pared'),
    code('#67', ['Portrait.cs', 'float path = (-5f - point.X) / toSun.X;\nvec3 hit = point + toSun * path;\nvec2 pane = new vec2(hit.Z - 3f, hit.Y - 4.03f)\n    / new vec2(1f, 1.08f);'], ['Retrato.cs', 'float camino = (-5f - punto.X) / haciaSol.X;\nvec3 choque = punto + haciaSol * camino;\nvec2 cristal = new vec2(choque.Z - 3f, choque.Y - 4.03f)\n    / new vec2(1f, 1.08f);']),
    table('1.2fr 1.6fr', [['#69.2', '1.5 × 3.33', '5'], ['#69.3', ['height', 'altura'], ['Z in Blender, Y here', 'Z en Blender, Y aquí']], ['#69.4', '0.9 × 3.33', '3']], { lit: true }),
    lines(['#69.1', 'The place of the window', 'El sitio de la ventana'], ['#70.1', 'The lantern, further forward', 'El farol, más adelante'], ['#70.3', 'You can lie a little', 'Puedes mentir un poco']),
  ] },
  { id: 'see', from: '#71', items: [
    kick('Look at it', 'Míralo'),
    hub('portrait', [['#72', 'drop'], ['#73', 'slide@0'], ['#74', 'sun'], ['#74.1', 'sky'], ['#75', 'hour'], ['#76', 'soft'], ['#77', 'night']]),
    lines(['#73.1', 'Without lights, black', 'Sin luces, negro'], ['#74', 'One by one', 'Una por una'], ['#75.1', 'The shadow moves', 'La sombra se mueve'], ['#76.1', 'The Angle of Blender', 'El Angle de Blender'], ['#77.1', 'Now it is night', 'Ya es de noche']),
  ] },
  { id: 'try', from: '#79', items: [
    kick('Your turn', 'Te toca a ti'),
    pic('portrait-render', '#79'),
    lines(['#81', 'The same scene at night', 'La misma escena de noche'], ['#82', 'From very low', 'Desde muy abajo'], ['#83', 'A round window', 'Una ventana redonda'], ['#84', 'The hour moves by itself', 'La hora cambia sola'], ['#90', 'How do you make a jewel scary?', '¿Cómo haces que una joya dé miedo?']),
  ] },
];
