// Stage of "Prepare the project": the Hub up to date, the project, four base files, three models, open it.
import { L, kick, say, slot, row, model, table, clip } from '../../lib/stage-kit.mjs';
const term = (c) => ({ title: 'Terminal', code: c, lang: 'bash' });
const cmds = (n) => term(`dotnet new classlib -f net8.0 -n ${n}\ncd ${n}\ndotnet add package YotsubaShader.GlslSyntax\ndotnet add package YotsubaShader.IDE.Analyzer`);
export default [
  { id: 'hub', from: '#0', items: [
    { k: 'title', text: L('Prepare<br>the project', 'Prepara<br>el proyecto') },
    row('#2', { k: 'box', cls: 'accent', text: 'Yotsuba Shader Hub', sub: L('1.4.2 or higher', '1.4.2 o superior'), at: '#2' }, { k: 'box', text: '.NET SDK', at: '#2~0.4' }),
    { k: 'row', at: '#2.1', items: [{ k: 'text', text: L('Hub sidebar', 'Barra lateral del Hub') }, { k: 'arrow' }, { k: 'box', cls: 'accent', text: 'Update' }] },
  ] },
  { id: 'project', from: '#3', items: [
    kick('Step 1', 'Paso 1'),
    { k: 'term', type: '#3', cps: 90, cls: 's-small', code: L(cmds('ExpertShaders'), cmds('ShadersExpertos')) },
    { k: 'word', cls: 's-mono', text: 'Class1.cs', at: '#4', strike: '#4+0.8' },
  ] },
  { id: 'files', from: '#5', items: [
    kick('Step 2: four files', 'Paso 2: cuatro archivos'),
    table('1fr 1.4fr', [['#6', ['Data', 'Datos'], ['what each stage receives', 'lo que recibe cada etapa']], ['#6.1', ['Scene', 'Escena'], ['the camera and the light', 'la cámara y la luz']], ['#6.1~0.4', 'Color', ['light and screen color', 'luz y color de pantalla']], ['#6.1~0.7', ['Noise', 'Ruido'], ['numbers that look random', 'números que parecen al azar']]]),
    say('The other files use them: <b>nothing is repeated</b>', 'Los demás los usan: <b>nada se repite</b>', '#6.2'),
  ] },
  { id: 'models', from: '#8', items: [
    kick('Step 3', 'Paso 3'),
    row(null, ...['dragon', 'sword', 'jar'].map((g) => model(g, { w: 25, views: [{ fx: 'real' }] }))),
    say('In many chapters, the shape comes from the shader', 'En muchos capítulos, la forma sale del propio shader', '#9.1'),
  ] },
  { id: 'open', from: '#10', items: [
    kick('Step 4', 'Paso 4'),
    clip('open', [['#11', 0], ['#12', 'click'], ['#12~0.5', 'file']], { out: null }),
    slot(say('The list is empty: it is correct', 'La lista está vacía: es correcto', '#14', { out: '#14.2' }), say('First: what does the graphics card do?', 'Antes: ¿qué hace la tarjeta gráfica?', '#14.2')),
  ] },
];
