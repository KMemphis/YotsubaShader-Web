// Stage of "Expert shaders": the three tutorials, what the reader will be able to do and the order of each chapter.
import { L, kick, say, slot, model, plane, table, flow, lines } from '../../lib/stage-kit.mjs';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Expert shaders', 'Shaders expertos') },
    { k: 'img', src: '/assets/expert/santuario.jpg', w: 84 },
    table('1fr 1.5fr', [['#2', 'Get Started', ['your first shader', 'tu primer shader']], ['#2.1', ['Advanced shaders', 'Shaders avanzados'], ['from an idea to a formula', 'de una idea a una fórmula']], ['#2.2', ['Expert shaders', 'Shaders expertos'], ['how the graphics card works inside', 'cómo trabaja la tarjeta gráfica por dentro']]], { lit: true }),
  ] },
  { id: 'goal', from: '#4', items: [
    kick('What you will be able to do', 'Qué vas a poder hacer'),
    slot(
      model('dragon', { at: '#4', out: '#7', w: 56, h: 40, layers: [{ fx: 'aura', params: { A: 1 } }, { fx: 'veins', params: { A: 1 } }] }),
      { k: 'img', src: '/assets/expert/sombras.jpg', at: '#7', out: '#8', w: 84 },
      { k: 'img', src: '/assets/expert/particulas.jpg', at: '#8', out: '#9', w: 72 },
      { k: 'img', src: '/assets/expert/templo.jpg', at: '#9', w: 84 },
    ),
    table('2em 1fr', [['#6', '1', ['Explain any effect', 'Explicar cualquier efecto']], ['#7', '2', ['Choose the right technique', 'Elegir la técnica adecuada']], ['#8', '3', ['Calculate things that are not images', 'Calcular cosas que no son imágenes']], ['#9', '4', ['Find why a shader is slow', 'Encontrar por qué un shader es lento']], ['#10', '5', ['Teach it to another person', 'Enseñárselo a otra persona']]], { lit: true }),
  ] },
  { id: 'chapter', from: '#13', items: [
    kick('How each chapter is written', 'Cómo está escrito cada capítulo'),
    table('1fr 1.7fr', [['#14', ['The problem', 'El problema'], ['what you already know is not enough', 'lo que ya sabes no alcanza']], ['#15', ['The idea', 'La idea'], ['divided into small parts', 'dividida en partes pequeñas']], ['#16', ['The maths', 'Las cuentas'], ['what goes in, what comes out', 'qué entra, qué sale']], ['#17', ['The shader', 'El shader'], ['complete and tested', 'completo y probado']], ['#18', ['See it', 'Míralo'], ['with a video of the Shader Viewer', 'con un vídeo del Shader Viewer']], ['#19', ['When to use it', 'Cuándo usarla'], ['everything has a price', 'todo tiene un precio']], ['#20', ['Challenges', 'Retos'], ['and Explain it yourself', 'y Explícalo tú']]], { lit: true }),
  ] },
  { id: 'ask', from: '#21', items: [
    kick('Two questions for every technique', 'Dos preguntas para cada técnica'),
    flow([['s', 50, 82, '#21.3', ['Your shader', 'Tu shader'], { cls: 'accent' }], ['p', 25, 22, '#21.1', ['What problem does it solve?', '¿Qué problema resuelve?']], ['c', 76, 22, '#21.2', ['What does it cost?', '¿Qué cuesta?']]], [['p', 's', '#21.3'], ['c', 's', '#21.3', { dot: 'pink' }]], { aspect: 1.9, h: 40 }),
  ] },
  { id: 'before', from: '#22', items: [
    kick('What is used without explaining it again', 'Lo que se usa sin volver a explicarlo'),
    table('1fr 1.6fr', [['#23.1', 'Vertex, Fragment', ['places each vertex, colors each pixel', 'coloca cada vértice, colorea cada pixel']], ['#23.1~0.45', '⟦dot⟧, ⟦mix⟧, ⟦exp⟧', ['light, mixing, fading', 'luz, mezcla, desvanecer']], ['#23.1~0.7', ['Noise', 'Ruido'], ['shapes that look natural', 'formas que parecen naturales']], ['#23.1~0.85', ['Passes', 'Pases'], ['one image feeds the next shader', 'una imagen alimenta el shader siguiente']]]),
  ] },
];
