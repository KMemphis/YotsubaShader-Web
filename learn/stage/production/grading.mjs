// Stage of "Color grading": the four moods, contrast around the middle gray, the zones, one hue, the table of colors, stops, moods that change and the final touches.
import { L, kick, say, plane, table, lines, need, watch } from '../../lib/stage-kit.mjs';
const PIC = '/assets/production/';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Color grading', 'Corrección de color') },
    { k: 'img', src: PIC + 'animos.jpg', w: 94, at: '#1' },
    lines(['#2.1', 'Well lit, but it always feels the same', 'Bien iluminada, pero siempre igual'], ['#2.2', 'Calm, sad or dangerous', 'Tranquilo, triste o peligroso'], ['#4', 'The same light, the same models', 'La misma luz, los mismos modelos'], ['#4.1', 'Only the last pass changes', 'Solo cambia el último pase']),
  ] },
  { id: 'word', from: '#5', items: [
    kick('From a word to a calculation', 'De una palabra a una cuenta'),
    need(['#5', ['What do I need?', '¿Qué necesito?'], ['a rule: color in, color out', 'una regla: entra un color, sale otro']], ['#5.2', ['And for that?', '¿Y para eso?'], ['a calculation for each thing', 'una cuenta para cada cosa']]),
    table('1.4fr 1fr', [['#7.3', ['more blue', 'más azul'], ['temperature', 'temperatura']], ['#7.3~0.3', ['grayer', 'más gris'], ['saturation', 'saturación']], ['#7.3~0.7', ['blue shadows', 'sombras azules'], ['zones', 'zonas']]]),
    lines(['#7.1', '<b>Cold</b>', '<b>Frío</b>'], ['#8', 'Always with light, before the curve', 'Siempre con luz, antes de la curva']),
  ] },
  { id: 'temperature', from: '#9', items: [
    kick('Temperature', 'Temperatura'),
    plane('#10', 'vec3 c=mix(vec3(.05,.05,.09),vec3(.75),U.x);vec3 b=exp2(vec3(A,0.,-A));c*=b/dot(b,vec3(.21,.72,.07));return raw(pow(clamp(c,0.,1.),vec3(.4545)));', { h: 28, params: { A: [0, ['#10.1', 0.5, 1.2], ['#10.3', -0.5, 1.2], ['#11.2', 0.3, 1]] } }),
    table('1fr 1fr 1fr', [['#10.1', '0.5', '× 1.41', '÷ 1.41'], ['#10.3', '-0.5', '÷ 1.41', '× 1.41']], { lit: true, head: ['', ['red', 'rojo'], ['blue', 'azul']] }),
    lines(['#10.2', 'Warmer', 'Más cálida'], ['#10.3', 'Colder', 'Más fría'], ['#11.2', 'The light is kept', 'La luz se conserva']),
  ] },
  { id: 'contrast', from: '#12', items: [
    kick('Contrast', 'Contraste'),
    plane('#13', 'float l=exp2(mix(-7.,2.5,U.x)+log2(.18)+1.5);float o=.18*pow(l/.18,A);vec3 c=vec3(pow(clamp(U.y>.5?o:l,0.,1.),.4545));c=mix(c,vec3(1.,.7,.3),smoothstep(.006,.003,abs(U.x-.58))*B);c*=smoothstep(.0,.008,abs(U.y-.5));return raw(c);', { h: 26, params: { A: [1, ['#13.2', 1.5, 1.6]], B: [0, ['#13.1', 1, 0.5]] } }),
    table('1fr 1fr 1fr', [['#13.3', '0.045', '0.25', '0.0225'], ['#13.3~0.4', '0.18', '1', '0.18'], ['#13.3~0.8', '0.72', '4', '1.44']], { head: [['light', 'luz'], '÷ 0.18', ['result', 'resultado']] }),
    lines(['#13.1', '0.18, the middle gray', '0.18, el gris medio'], ['#13.2', '<b>pow(light / 0.18, 1.5) * 0.18</b>', '<b>pow(luz / 0.18, 1.5) * 0.18</b>'], ['#14', 'The center stays in its place', 'El centro se queda en su sitio']),
  ] },
  { id: 'zones', from: '#15', items: [
    kick('Three zones', 'Tres zonas'),
    { k: 'img', src: PIC + 'zonas.jpg', w: 60, at: '#16' },
    table('1fr 1fr 1fr 1fr', [['#16.4', '0.02', '0.96', '0.04', '0'], ['#16.4~0.5', '0.18', '0', '1', '0'], ['#16.5', '1', '0', '0.11', '0.89']], { lit: true, head: [['light', 'luz'], ['shadow', 'sombra'], ['mid', 'medio'], ['high', 'alta']] }),
    lines(['#16', 'Blue shadows, orange lights', 'Sombras azules, luces naranjas'], ['#16.4', 'How many stops from the gray?', '¿A cuántos pasos del gris?'], ['#17', 'They add up to 1: no jumps', 'Suman 1: no hay saltos']),
  ] },
  { id: 'saturation', from: '#19', items: [
    kick('Saturation', 'Saturación'),
    plane('#20', 'float a=U.x*6.2832;vec3 c=.5+.5*cos(a-vec3(0.,2.09,4.19));c=c*.8+.05;vec3 g=vec3(dot(c,vec3(.21,.72,.07)));vec3 v=normalize(vec3(.4,.2,1.)-.533);float s=smoothstep(.6,.95,dot(normalize(c-(c.x+c.y+c.z)/3.),v));vec3 o=mix(g,c,mix(A,mix(.08,1.3,s),B));return raw(pow(clamp(o,0.,1.),vec3(.4545)));', { h: 30, params: { A: [1, ['#20', 0, 1], ['#20.1~0.4', 1, 0.6], ['#20.1~0.7', 2, 0.8]], B: [0, ['#21.3', 1, 1]] } }),
    lines(['#20', 'Gray: the brightness, three times', 'Gris: el brillo, tres veces'], ['#20.1', '<b>mix(gray, light, 2)</b>', '<b>mix(gris, luz, 2)</b>'], ['#21', 'One color: compare directions', 'Un color: compara direcciones'], ['#21.2', 'Where does it leave the gray?', '¿Hacia dónde sale del gris?'], ['#21.4', 'Only the violet', 'Solo el violeta']),
  ] },
  { id: 'table', from: '#22', items: [
    kick('Store everything in a table', 'Guardarlo todo en una tabla'),
    plane('#23', 'vec2 p=floor(vec2(U.x,1.-U.y)*vec2(256.,128.));vec2 q=floor(p/32.);vec2 d=(p-q*32.)/31.;float b=(q.y*8.+q.x)/31.;vec3 c=vec3(d.x,d.y,b);float n=q.y*8.+q.x;c*=step(n+.5,A);vec2 f=fract(vec2(U.x*8.,U.y*4.));c=mix(c,vec3(.05),step(min(f.x,f.y),.03));return raw(c);', { aspect: 2, h: 34, params: { A: [1, ['#26.1', 32, 2.4]] } }),
    lines(['#23.2', 'The same color, the same answer', 'El mismo color, la misma respuesta'], ['#24', 'Calculate the answers once', 'Calcula las respuestas una vez'], ['#24.3', '<b>LUT</b>', '<b>LUT</b>'], ['#25.1', '32 × 32 × 32 = 32768', '32 × 32 × 32 = 32768'], ['#26.2', 'Red across, green up', 'Rojo a lo ancho, verde a lo alto'], ['#26.3', 'The square is the blue', 'El cuadro es el azul'], ['#26.4', '256 × 128', '256 × 128']),
  ] },
  { id: 'stops', from: '#28', items: [
    kick('Light does not end at 1', 'La luz no termina en 1'),
    plane('#29.1', 'float i=floor(U.x*32.);vec2 f=fract(vec2(U.x*32.,U.y));float l=mix(i/31.*65.,(exp2(i/31.*15.)-1.)*.002,A);float z=log2(l/.18+.0001);vec3 k=z<-1.?vec3(.3,.38,.95):z<1.5?vec3(.6,.6,.66):vec3(1.,.76,.3);vec3 c=mix(vec3(.08,.07,.13),k,step(.12,f.x)*step(abs(U.y-.5),.3));return raw(c);', { h: 20, aspect: 2.6, params: { A: [0, ['#30.1', 1, 1.6]] } }),
    table('1fr 1fr', [['#30.2', '0.002', '2.1'], ['#30.2~0.4', '0.18', '13.5'], ['#31', '1', '18.5'], ['#31~0.5', '65', '31']], { lit: true, head: [['light', 'luz'], ['place', 'lugar']] }),
    lines(['#29.2', 'All the shadows in one place', 'Todas las sombras en un sitio'], ['#30.1', 'Count the stops', 'Contar los pasos'], ['#31', '<b>ToTable, FromTable</b>', '<b>HaciaTabla, DesdeTabla</b>'], ['#32', '<b>Grade.cs</b>', '<b>Grado.cs</b>'], ['#33', '<b>ColorTable.cs</b>', '<b>TablaDeColor.cs</b>']),
  ] },
  { id: 'read', from: '#34', items: [
    kick('Read the table', 'Leer la tabla'),
    table('1fr 1fr 1.4fr', [['#35.1', '13.5', '13 + 14', ['half and half', 'mitad y mitad']], ['#35.2', '18.25', '18 + 19', ['75 % and 25 %', '75 % y 25 %']]], { lit: true, head: [['blue', 'azul'], ['squares', 'cuadros'], ['mix', 'mezcla']] }),
    { k: 'img', src: PIC + 'animos.jpg', w: 94, at: '#37' },
    lines(['#35', 'The card mixes red and green', 'La tarjeta mezcla rojo y verde'], ['#37', 'Two tables, one number', 'Dos tablas, un número'], ['#37.3', 'Health, the hour, an attack', 'La vida, la hora, un ataque']),
  ] },
  { id: 'touches', from: '#38', items: [
    kick('The final touches', 'Los toques finales'),
    plane('#39', 'float b=mix(.1,.32,U.x);float n=fract(sin(dot(floor(U*vec2(320.,200.)),vec2(12.99,78.23)))*43758.5);float q=floor(b*40.+mix(.5,n,A))/40.;vec3 c=vec3(q*.8,q*.75,q*1.5);return raw(c);', { h: 24, aspect: 2, params: { A: [0, ['#43.3', 1, 0.8]] } }),
    table('1fr 1.5fr', [['#40', ['Sharpness', 'Nitidez'], ['away from its neighbors', 'se aleja de los vecinos']], ['#41', ['Corners', 'Esquinas'], ['less light', 'menos luz']], ['#42', ['Grain', 'Grano'], ['a weak noise', 'un ruido débil']], ['#43', ['Bands', 'Bandas'], ['a noise of one level', 'un ruido de un nivel']]], { lit: true }),
  ] },
  { id: 'see', from: '#45', items: [
    kick('See it', 'Míralo'),
    watch('grading', [['#46', 'remove'], ['#47', 'table'], ['#48', 'table2'], ['#49', 'image'], ['#50', 'zones'], ['#51', 'mood'], ['#52', 'change'], ['#53', 'compare'], ['#54', 'violet']]),
    lines(['#47.1', '<b>256 × 128</b>', '<b>256 × 128</b>'], ['#48.1', 'The second mood', 'El segundo ánimo'], ['#49.1', 'The two tables', 'Las dos tablas'], ['#50', 'The zones', 'Las zonas'], ['#51.1', 'Cold', 'Frío'], ['#52.1', 'From warm to cold', 'De cálido a frío'], ['#53.1', 'Left: without grading', 'Izquierda: sin corregir'], ['#54.1', 'Only the violet', 'Solo el violeta']),
  ] },
  { id: 'cost', from: '#56', items: [
    kick('How much it costs', 'Cuánto cuesta'),
    table('1.6fr 1fr', [['#57', ['One table', 'Una tabla'], '0.01 ms'], ['#57.1', ['Final image', 'Imagen final'], '0.08 ms']], { lit: true }),
    lines(['#57', 'More operations, the same time', 'Más operaciones, el mismo tiempo'], ['#57.2', 'In a game, only once', 'En un juego, una sola vez'], ['#59', 'One thing at a time', 'Una cosa cada vez'], ['#60', 'Protect the important colors', 'Protege los colores importantes'], ['#61', 'Can the dark enemy be seen?', '¿Se ve el enemigo oscuro?'], ['#62', 'Look at it in gray', 'Mírala en gris']),
  ] },
  { id: 'try', from: '#63', items: [
    kick('Challenges', 'Retos'),
    table('2em 1fr', [['#64', '1', ['Little health', 'Poca vida']], ['#65', '2', ['One mood in the center', 'Un ánimo en el centro']], ['#66', '3', ['A gray view', 'Una vista en gris']]], { lit: true }),
    say('<b>Explain it:</b> why does the table count stops?', '<b>Explícalo:</b> ¿por qué la tabla cuenta pasos?', '#68'),
  ] },
];
