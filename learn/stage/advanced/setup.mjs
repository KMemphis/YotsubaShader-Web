// Stage of "Prepare the Hub and the project": update the Hub, create the project, get the models, open them.
import { L, kick, say, slot, row, model, clip, chain } from '../../lib/stage-kit.mjs';
const term = (c) => ({ title: 'Terminal', code: c, lang: 'bash' });
export default [
  { id: 'two', from: '#0', items: [
    { k: 'title', text: L('Prepare the Hub<br>and the project', 'Prepara el Hub<br>y el proyecto') },
    row('#2', { k: 'box', cls: 'accent', text: 'Yotsuba Shader Hub', sub: L('to see the shaders', 'para ver los shaders'), at: '#2.1' }, { k: 'box', text: L('A project', 'Un proyecto'), sub: L('with the files', 'con los archivos'), at: '#2.1~0.6' }),
  ] },
  { id: 'update', from: '#3', items: [
    kick('Step 1', 'Paso 1'),
    { k: 'img', cls: 'full', src: L('/assets/advanced/en/viewer.jpg', '/assets/advanced/es/viewer.jpg'), at: '#4', fx: 'pop' },
    slot(
      { k: 'word', text: L('<em class="s-accent">Shader Viewer</em>: new in the latest version', '<em class="s-accent">Shader Viewer</em>: nuevo en la última versión'), at: '#4', out: '#4.1' },
      { k: 'row', at: '#4.1', out: '#5', items: [{ k: 'text', text: L('Hub sidebar', 'Barra lateral del Hub') }, { k: 'arrow' }, { k: 'box', cls: 'accent', text: 'Update' }] },
      { k: 'row', at: '#5', out: '#7', items: [{ k: 'box', text: 'Windows', sub: '.exe', at: '#5' }, { k: 'box', text: 'macOS', sub: '.pkg', at: '#5~0.3' }, { k: 'box', text: 'Linux', at: '#5~0.6' }] },
      { k: 'rows', at: '#7', cols: '1.3fr 1fr', w: 76, rows: [{ at: '#7', c: [L('Yotsuba Shader compiler', 'Compilador de Yotsuba Shader'), L('comes with the Hub', 'ya viene en el Hub')] }, { at: '#7.1', c: ['.NET SDK', L('install it yourself', 'lo instalas tú')], hl: [['#7.1']] }] },
    ),
  ] },
  { id: 'project', from: '#8', items: [
    kick('Step 2', 'Paso 2'),
    { k: 'term', type: '#8', cps: 60, cls: 's-small', code: L(term('dotnet new classlib -f net8.0 -n AdvancedShaders\ncd AdvancedShaders\ndotnet add package YotsubaShader.GlslSyntax\ndotnet add package YotsubaShader.IDE.Analyzer'), term('dotnet new classlib -f net8.0 -n ShadersAvanzados\ncd ShadersAvanzados\ndotnet add package YotsubaShader.GlslSyntax\ndotnet add package YotsubaShader.IDE.Analyzer')), hl: [{ at: '#9', until: '#9.1', lines: [2] }, { at: '#9.1', until: '#9.2', lines: [3] }] },
    { k: 'rows', cols: '1fr 1.3fr', w: 82, rows: [{ at: '#9', c: ['⟦GlslSyntax⟧', L('write shaders in C#', 'escribir shaders en C#')] }, { at: '#9.1', c: ['IDE.Analyzer', L('shows errors while you write', 'avisa de los errores mientras escribes')] }] },
    { k: 'word', cls: 's-mono', text: 'Class1.cs', at: '#9.2', strike: '#9.2+0.8' },
  ] },
  { id: 'models', from: '#10', items: [
    kick('Step 3', 'Paso 3'),
    row(null, model('dragon', { w: 25, views: [{ frag: 'float d=max(dot(G,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' }, { at: '#11~0.6', fx: 'real' }] }), model('sword', { w: 25, views: [{ frag: 'float d=max(dot(G,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' }, { at: '#11~0.6', fx: 'real' }] }), model('jar', { w: 25, views: [{ frag: 'float d=max(dot(G,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' }, { at: '#11~0.6', fx: 'real' }] })),
    { k: 'word', cls: 's-mono', text: '.glb', at: '#11' },
    slot({ k: 'row', at: '#11~0.3', out: '#11.2', items: [{ k: 'box', text: L('The shape', 'La forma'), at: '#11~0.3' }, { k: 'word', text: '+', at: '#11~0.6' }, { k: 'box', text: L('Its textures', 'Sus texturas'), at: '#11~0.6' }] }, { k: 'row', at: '#11.2', items: [{ k: 'text', text: L('Your own model also works:', 'También sirve un modelo tuyo:') }, { k: 'word', text: 'GLB, glTF, OBJ', at: '#11.2~0.4' }] }),
  ] },
  { id: 'open', from: '#12', items: [
    kick('Step 4', 'Paso 4'),
    clip('open', [['#13', 0], ['#14', 'click'], ['#14~0.5', 'file']], { out: null }),
    slot(say('The <b>pink frame</b> shows where to click', 'El <b>recuadro rosa</b> marca dónde pulsar', '#16', { out: '#17' }), say('The list is empty: there are no shaders yet', 'La lista está vacía: todavía no hay shaders', '#17', { out: '#18' }), chain('#18.1', ['#18.1', 'You save the .cs', 'Guardas el .cs'], ['#18.1~0.5', 'It compiles', 'Compila'], ['#18.1~0.75', 'New image', 'Imagen nueva'])),
  ] },
];
