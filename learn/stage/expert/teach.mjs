// Stage of "Now it is your turn to teach": a map, six questions for any effect, the five ideas, how to teach.
import { L, kick, say, slot, plane, model, table, flow, lines, need, mono } from '../../lib/stage-kit.mjs';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Now it is your<br>turn to teach', 'Ahora te toca<br>enseñar') },
    table('2em 1fr', [['#1', '1', ['A map to choose', 'Un mapa para elegir']], ['#1~0.35', '2', ['A way of analyzing any effect', 'Una forma de analizar cualquier efecto']], ['#1~0.7', '3', ['The five ideas underneath', 'Las cinco ideas de fondo']]]),
    say('No new technique: <b>tools to use all of them</b>', 'Ninguna técnica nueva: <b>herramientas para usarlas todas</b>', '#2.1'),
  ] },
  { id: 'map', from: '#3', items: [
    kick('Start with what you want', 'Empieza por lo que quieres'),
    table('1.4fr 1fr', [['#4', ['sharp at any size', 'nítido a cualquier tamaño'], ['distances', 'distancias']], ['#4+0.5', ['an object that blocks the light', 'un objeto que tapa la luz'], ['shadow map', 'mapa de sombras']], ['#4+1', ['thousands of things that move', 'miles de cosas que se mueven'], 'compute'], ['#4+1.5', ['it depends on its neighbors and time', 'depende de sus vecinos y del tiempo'], 'ping-pong'], ['#4+2', ['somewhere you can go into', 'algo donde se puede entrar'], ['volumes', 'volúmenes']]]),
  ] },
  { id: 'analyze', from: '#5', items: [
    kick('An effect you do not know', 'Un efecto que no conoces'),
    table('2em 1.4fr 1fr', [['#7', '1', ['What moves?', '¿Qué se mueve?'], ['shape, color, UV', 'forma, color, UV']], ['#8', '2', ['Does it have memory?', '¿Tiene memoria?'], ['texture or buffer', 'textura o buffer']], ['#9', '3', ['Does it react?', '¿Reacciona a algo?'], ['distance, angle, hit', 'distancia, ángulo, golpe']], ['#10', '4', ['Where is it calculated?', '¿Dónde se calcula?'], ['look at the edges', 'mira los bordes']], ['#11', '5', ['How is it mixed?', '¿Cómo se mezcla?'], ['sum or mix', 'suma o mezcla']], ['#12', '6', ['Which number goes from 0 to 1?', '¿Qué número va de 0 a 1?'], ['somebody moves it', 'alguien lo mueve']]], { lit: true }),
  ] },
  { id: 'ash', from: '#13', items: [
    kick('Try it with one', 'Prueba con uno'),
    model('dragon', { at: '#13', w: 66, h: 40, views: [{ frag: 'float n=fb(L*3.,4)*.5+.5,h=n*.6+(1.-(L.x/2.6+.5))*.4;float e=h-A;if(e<0.)discard;vec3 c=mix(vec3(.12,.12,.15),vec3(.35,.33,.36),n)*(.35+.8*max(dot(N,normalize(vec3(.4,.8,.5))),0.));return c+vec3(1.,.4,.12)*exp(-e*26.)*2.2;' }], params: { A: [0.12, ['#13.1', 0.72, 5]] } }),
    lines(['#13.1', 'It turns into ash that flies away', 'Se deshace en ceniza que vuela'], ['#13.1~0.5', 'Cut with noise, a list, particles, a field', 'Recorte con ruido, una lista, partículas, un campo'], ['#14', 'You have never written it', 'Nunca lo has escrito'], ['#14.1', 'And yet you have just designed it', 'Y aun así acabas de diseñarlo']),
  ] },
  { id: 'ideas', from: '#15', items: [
    kick('The five ideas, again', 'Las cinco ideas, otra vez'),
    table('2em 1fr', [['#17', '1', ['Many threads do the same at once', 'Muchos hilos hacen lo mismo a la vez']], ['#18', '2', ['Only what is finished can be read', 'Solo se lee lo que ya está terminado']], ['#19', '3', ['Blocks of 2 × 2: derivatives', 'Bloques de 2 × 2: derivadas']], ['#20', '4', ['The GPU discards work if you let it', 'La GPU descarta trabajo si la dejas']], ['#21', '5', ['Calculating is fast, reading is slow', 'Calcular es rápido, leer es lento']]], { lit: true }),
    say('A new technique? <b>Look for which of the five it uses</b>', '¿Una técnica nueva? <b>Busca cuál de las cinco aprovecha</b>', '#22'),
  ] },
  { id: 'check', from: '#23', items: [
    kick('Check that you master it', 'Comprueba que lo dominas'),
    table('1.5fr 1fr', [['#24', ['Why two buffers for the neighbors?', '¿Por qué dos buffers para los vecinos?'], '?'], ['#24~0.4', ['Why does a sum need no order?', '¿Por qué la suma no necesita orden?'], '?'], ['#24~0.7', ['Why can ⟦discard()⟧ be expensive?', '¿Por qué ⟦discard()⟧ puede ser caro?'], '?']]),
    say('Is one of them hard? Go back to that chapter', '¿Alguna te cuesta? Vuelve a ese capítulo', '#25'),
  ] },
  { id: 'teach', from: '#26', items: [
    kick('How to teach it', 'Cómo enseñarlo'),
    slot(
      { k: 'img', src: '/assets/expert/sombras.jpg', at: '#27', out: '#30', w: 74 },
      { k: 'img', src: '/assets/expert/santuario.jpg', at: '#30', w: 74 }),
    table('2em 1fr', [['#27', '1', ['Start with the problem', 'Empieza por el problema']], ['#28', '2', ['Use numbers', 'Pon números']], ['#29', '3', ['Show what fails', 'Enseña lo que falla']], ['#30', '4', ['Ask before answering', 'Pregunta antes de contestar']], ['#31', '5', ['Say when not to use it', 'Di cuándo no usarla']]], { lit: true }),
  ] },
  { id: 'last', from: '#32', items: [
    kick('The last challenge', 'El último reto'),
    table('2em 1fr', [['#34', '1', ['The problem', 'El problema']], ['#35', '2', ['The idea, in questions', 'La idea, en preguntas']], ['#36', '3', ['A table of sums', 'Una tabla de cuentas']], ['#37', '4', ['The shader', 'El shader']], ['#38', '5', ['What it costs, and when not', 'Cuánto cuesta y cuándo no']]], { lit: true }),
    lines(['#33', 'An effect that is in none of the three tutorials', 'Un efecto que no esté en ninguno de los tres tutoriales'], ['#39', 'Give it to somebody who knows less than you', 'Dásela a alguien que sepa menos que tú'], ['#39.1', 'If they make something of their own, <b>you have finished</b>', 'Si consigue hacer algo suyo, <b>habrás terminado</b>']),
  ] },
];
