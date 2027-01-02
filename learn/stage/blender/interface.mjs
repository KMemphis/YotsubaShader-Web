// Stage of "Get to know Blender": the window, the three movements of the view, how to come back and the views from the front, the side and the top.
import { L, kick, say, slot, table, lines, mesh, act, mono } from '../../lib/stage-kit.mjs';
export default [
  { id: 'title', from: '#0', items: [
    { k: 'title', text: L('Get to know<br>Blender', 'Conoce<br>Blender') },
    mesh('desk', [['#0', 'leg4']], { h: 44, w: 84, at: '#2.1', spin: 0, show: { grid: 1 }, cam: { dist: 4.6, z: 0.4, yaw: [0, ['#2.2', 210, 4.5]], pitch: [0, ['#2.2', 26, 2]] } }),
    lines(['#2.1', 'On the screen, a flat image', 'En la pantalla, una imagen plana'], ['#2.2', 'Turn around it to know the shape', 'Gira a su alrededor para saber la forma'], ['#3.1', 'What you do most is look', 'Lo que más se hace es mirar']),
  ] },
  { id: 'window', from: '#4', items: [
    kick('The parts of the window', 'Las partes de la ventana'),
    act('c01-panels', [['#4', 0], ['#9', 'click'], ['#10', 'list'], ['#11', 'props'], ['#11~0.6', 'change'], ['#12', 'undo'], ['#12.1', 'search']]),
    table('1.1fr 1.5fr', [['#5', '3D Viewport', ['the models', 'los modelos']], ['#6', 'Outliner', ['the list of the scene', 'la lista de la escena']], ['#6.1~0.6', 'Properties', ['the numbers of the selected one', 'los números del elegido']]]),
    lines(['#6', 'The same thing, shown in three ways', 'Lo mismo, de tres maneras'], ['#9', 'Orange border: selected', 'Borde naranja: elegido'], ['#10', 'You can also select in the list', 'También se elige en la lista'], ['#11', 'Its numbers can be written', 'Sus números se pueden escribir'], ['#12', 'Ctrl + Z undoes', 'Ctrl + Z deshace']),
  ] },
  { id: 'move', from: '#13', items: [
    kick('Three movements', 'Tres movimientos'),
    act('c01-nav', [['#14', 'orbit'], ['#14~0.5', 'pan'], ['#14~0.9', 'zoom']]),
    table('1fr 1.6fr', [['#14', ['Turn', 'Girar'], ['middle button', 'botón central']], ['#14~0.4', ['Slide', 'Desplazar'], ['Shift + middle button', 'Shift + botón central']], ['#14~0.8', ['Zoom', 'Acercar'], ['wheel', 'rueda']]], { lit: true }),
    lines(['#16', 'The cube does not move', 'El cubo no se mueve'], ['#16.1', 'Your point of view moves', 'Se mueve tu punto de vista'], ['#16.2', 'Location is still 0', 'Location sigue en 0']),
  ] },
  { id: 'lost', from: '#17', items: [
    kick('If you get lost', 'Si te pierdes'),
    act('c01-views', [['#17', 5.9], ['#18.2', 'frame']]),
    table('1fr 1.8fr', [['#18.2', ['numpad period', 'punto numérico'], ['goes to the selected object', 'va al objeto elegido']], ['#19', 'F3', ['frame selected', 'frame selected']]], { lit: true }),
    lines(['#18.1', 'Too close: everything is gray', 'Demasiado cerca: todo gris'], ['#18.2', 'Select it in the list', 'Elígelo en la lista'], ['#20', 'F3 finds any action by its name', 'F3 busca cualquier acción por su nombre'], ['#20.2', 'And tells you its key', 'Y te dice su tecla']),
  ] },
  { id: 'why', from: '#21', items: [
    kick('Why look from the front', 'Por qué mirar de frente'),
    slot(
    mesh([], [['#21', 'a']], { states: { a: { v: [-1.1,-1.6,0,-.5,-1.6,0,-.5,-1,0,-1.1,-1,0,-1.1,-1.6,1.4,-.5,-1.6,1.4,-.5,-1,1.4,-1.1,-1,1.4, .5,1.4,0,1.1,1.4,0,1.1,2,0,.5,2,0,.5,1.4,1.4,1.1,1.4,1.4,1.1,2,1.4,.5,2,1.4], f: [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[8,11,10,9],[12,13,14,15],[8,9,13,12],[9,10,14,13],[10,11,15,14],[11,8,12,15]], c: [0,0,0,0,0,0,1,1,1,1,1,1] } }, pal: ['#ff8fb6', '#7ee6d2'], h: 44, w: 84, spin: 0, gridSize: 3, show: { grid: 1 }, cam: { dist: [6.5, ['#22.3', 60, 0.01]], z: 0.7, yaw: [32, ['#22.3', 0, 0.01]], pitch: [24, ['#22.3', 0, 0.01]] }, out: '#22.3' }),
    mesh([], [['#21', 'a']], { states: { a: { v: [-1.1,0,0,-.5,0,0,-.5,0,1.4,-1.1,0,1.4,.5,0,0,1.1,0,0,1.1,0,1.4,.5,0,1.4], f: [[0,1,2,3],[4,5,6,7]], c: [0, 1] } }, pal: ['#ff8fb6', '#7ee6d2'], unlit: true, flat: true, h: 44, w: 84, spin: 0, at: '#22.3', cam: { dist: 4, z: 0.7, yaw: 0, pitch: 0 } })),
    lines(['#22', 'Which box is taller?', '¿Qué caja es más alta?'], ['#22.2', 'The near one looks bigger', 'La cercana se ve más grande'], ['#22.3', 'They measure the same', 'Miden lo mismo']),
  ] },
  { id: 'views', from: '#23', items: [
    kick('The three axes', 'Los tres ejes'),
    slot(
      mesh('cube', [['#23', 'cube']], { h: 40, w: 80, out: '#24', show: { axes: 1, grid: 1 }, axis: 1.9, gridSize: 2, cam: { dist: 6.4 } }),
      act('c01-views', [['#24', 'top'], ['#24.1', 'front'], ['#24.1~0.6', 'persp'], ['#26', 5.6]], { at: '#24' })),
    table('1fr 1.4fr', [['#24', ['Numpad 7', '7 numérico'], ['from the top', 'desde arriba']], ['#24.1', ['Numpad 1', '1 numérico'], ['from the front', 'de frente']], ['#24.1~0.5', ['Numpad 3', '3 numérico'], ['from the right', 'desde la derecha']], ['#26', ['Numpad 5', '5 numérico'], ['with or without distance', 'con o sin distancia']]], { lit: true }),
    lines(['#23.1', 'X to the right, Y to the back, Z up', 'X a la derecha, Y al fondo, Z arriba'], ['#26.1', 'Perspective: to see how it looks', 'Perspective: para ver cómo queda'], ['#26.2', 'Orthographic: to measure', 'Orthographic: para medir']),
  ] },
  { id: 'save', from: '#27', items: [
    kick('Save your work', 'Guarda tu trabajo'),
    mono('#28', 'Ctrl + S'),
    table('1.3fr 1fr', [['#29', 'desk.blend', ['chapter 2', 'capítulo 2']], ['#29~0.5', 'lantern.blend', ['chapter 3', 'capítulo 3']], ['#29.1', 'telescope.blend', ['chapter 4', 'capítulo 4']]]),
    lines(['#28.1', 'Everything in one .blend file', 'Todo en un archivo .blend'], ['#29', 'One folder for the tutorial', 'Una carpeta para el tutorial'], ['#29.1', 'You will use each piece again', 'Volverás a usar cada pieza']),
  ] },
  { id: 'try', from: '#31', items: [
    kick('Your turn', 'Te toca a ti'),
    lines(['#32', 'From below, and back to the front', 'Desde abajo, y vuelta al frente'], ['#33', 'Go to the light', 'Ve hacia la luz'], ['#34', 'Which axis disappears from the top?', '¿Qué eje desaparece desde arriba?'], ['#35', 'Move the object, or move the view?', '¿Mover el objeto o mover la vista?']),
    mesh('cube', [['#31', 'cube']], { h: 44, w: 84, spin: 0, show: { axes: 1, grid: 1 }, axis: 1.9, gridSize: 2, cam: { dist: 6.4, yaw: [35, ['#32', 0, 2.5], ['#34', 0, 1.2]], pitch: [22, ['#32', -40, 1.2], ['#32~0.5', 0, 1.2], ['#33', 24, 1], ['#34', 90, 1.4], ['#35', 24, 1.2]] } }),
  ] },
];
