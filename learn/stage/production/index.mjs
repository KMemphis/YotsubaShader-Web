// Stage of "Production shaders": passes that feed one another, the two questions, the path and what to prepare.
import { L, kick, say, slot, model, plane, table, flow, lines, chain } from '../../lib/stage-kit.mjs';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Production<br>shaders', 'Shaders<br>de producción') },
    { k: 'img', src: '/assets/production/cielo.jpg', w: 90, at: '#1' },
    lines(['#2', 'You can already write a shader', 'Ya sabes escribir un shader'], ['#2.1', 'Now, the complete image of a game', 'Ahora, la imagen completa de un juego']),
  ] },
  { id: 'passes', from: '#4', items: [
    kick('Many shaders, one image', 'Muchos shaders, una imagen'),
    chain('#5.1', ['#5.1~0.35', 'data', 'datos'], ['#5.1~0.55', 'light', 'luz'], ['#5.1~0.75', 'screen', 'pantalla']),
    { k: 'img', src: '/assets/production/guardado.jpg', w: 84, at: '#5.1~0.35' },
    say('The result of one is the input of the next', 'El resultado de uno es la entrada del siguiente', '#5.2'),
  ] },
  { id: 'ask', from: '#6', items: [
    kick('Two questions in every chapter', 'Dos preguntas en cada capítulo'),
    table('2em 1fr', [['#7', '1', ['What does this pass receive, and deliver?', '¿Qué recibe este pase y qué entrega?']], ['#8', '2', ['How many milliseconds does it cost?', '¿Cuántos milisegundos cuesta?']]], { lit: true }),
    plane('#8.1', 'float x=U.x*20.;float w=step(.25,U.y)*step(U.y,.75);vec3 c=mix(vec3(.05),vec3(.14,.14,.2),w);c=mix(c,vec3(.38,.94,.82),w*step(x,A));c=mix(c,vec3(1.),step(abs(x-16.6),.06));return raw(c);', { h: 10, aspect: 8, params: { A: [0, ['#8.1', 16.6, 2]] }, cap: L('16.6 ms for everything', '16.6 ms para todo') }),
  ] },
  { id: 'path', from: '#9', items: [
    kick('The path', 'El camino'),
    table('2.4em 1fr', [['#9', '1', ['Light and materials', 'Luz y materiales']], ['#9+0.3', '5', ['The character', 'El personaje']], ['#9+0.6', '9', ['The world', 'El mundo']], ['#9+0.9', '14', ['The final image', 'La imagen final']], ['#9+1.2', '19', ['The special attack', 'El ataque especial']], ['#9+1.5', '23', ['Into the game', 'Al juego']]]),
    lines(['#10', 'Up to chapter 22, in the Shader Viewer', 'Hasta el capítulo 22, en el Shader Viewer'], ['#10.1', 'Then, in your engine', 'Después, en tu motor']),
  ] },
  { id: 'project', from: '#11', items: [
    kick('Prepare the project', 'Prepara el proyecto'),
    say('Yotsuba Shader Hub <b>1.4.2</b> or higher', 'Yotsuba Shader Hub <b>1.4.2</b> o superior', '#12'),
    table('1fr 1.5fr', [['#14', ['Data.cs', 'Datos.cs'], ['the model and the scene', 'el modelo y la escena']], ['#15', ['Scene.cs', 'Escena.cs'], ['draws a model', 'dibuja un modelo']], ['#16', ['Canvas.cs', 'Lienzo.cs'], ['covers the screen', 'cubre la pantalla']], ['#17', ['Noise.cs', 'Ruido.cs'], ['numbers that look random', 'números que parecen al azar']]], { lit: true }),
    slot(
      plane('#16.1', 'vec2 g=abs(fract(U*4.)-.5);float l=smoothstep(.46,.49,max(g.x,g.y));vec2 q=U*2.-1.;vec3 c=vec3(U*.8,.35);vec3 d=vec3(max(q,0.)*.8,max(-q.x,-q.y)*.5+.1);return raw(mix(c,d,A)*(1.-l*.5));', { out: '#17', w: 50, h: 30, params: { A: [0, ['#16.1~0.65', 1, 0.8]] }, cap: L('Uv: 0 to 1 · Clip: -1 to 1', 'Uv: 0 a 1 · Clip: -1 a 1') }),
      plane('#17', 'return grey(fb(vec3(U*vec2(1.6,1.)*5.,T*.2),5));', { w: 50, h: 30 })),
  ] },
  { id: 'models', from: '#18', items: [
    kick('The models and the sky', 'Los modelos y el cielo'),
    slot(
      model('dragon', { at: '#20', out: '#21', w: 60, h: 46, spin: 0.3, views: [{ fx: 'real' }] }), model('sword', { at: '#21', out: '#22', w: 60, h: 46, spin: 0.3, views: [{ fx: 'real' }] }), model('jar', { at: '#22', out: '#23', w: 60, h: 46, spin: 0.3, views: [{ fx: 'real' }] }),
      { k: 'img', src: '/assets/production/cielo.jpg', w: 86, at: '#23' }),
    lines(['#24', 'It stores amounts of light', 'Guarda cantidades de luz'], ['#24.1', 'A cloud: 1 · The sun: 1500', 'Una nube: 1 · El sol: 1500'], ['#24.2', 'Made with formulas: you can use it', 'Hecho con fórmulas: puedes usarlo'], ['#25', 'Open the folder in the Shader Viewer', 'Abre la carpeta en el Shader Viewer']),
  ] },
];
