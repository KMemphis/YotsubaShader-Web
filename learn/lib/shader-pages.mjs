// The pages of the "Shader examples" section: a gallery and one step-by-step tutorial per shader.
// The code comes from shaders/effects, the explanations from shaders/notes, and the images and videos from the main site (src/static/shaders).
import { esc, highlight } from './highlight.mjs';
import { STYLES, slugify } from './markdown.mjs';
import { STYLE_ORDER, TOOLS, VERTEX, VERTEX_STILL, FRAGMENT, PARAMS, slugs, readEffect, functionsOf, layerText, toolsOf, toStyle, usings, params, resources, vertexInput, vertexOutput, fragmentInput, vertexOf, fullShader } from './shader-code.mjs';
import { explain, readNotes, rowsOf, sharedNotes } from './shader-notes.mjs';

/** Images and videos live in the main site (src/static/shaders): learn is close to the 1 GB limit of GitHub Pages because of its audio.
    MEDIA_URL=http://localhost:4173/shaders to try both sites locally. */
export const MEDIA = process.env.MEDIA_URL ?? 'https://yotsubashader.com/shaders';

/** Order and filter of the gallery: `model` of each effect file -> group. */
export const GROUPS = [
  { id: 'creatures', en: 'Creatures', es: 'Criaturas', models: ['tiger', 'tiger-spectral', 'wolf', 'fox', 'kraken', 'beast', 'treant'] },
  { id: 'characters', en: 'Characters', es: 'Personajes', models: ['dancer', 'warrior', 'runner', 'santa', 'santa-summer'] },
  { id: 'fans', en: 'Fans', es: 'Abanicos', models: ['fan', 'fan-fire'] },
  { id: 'weapons', en: 'Bows and staffs', es: 'Arcos y bastones', models: ['bow', 'staff'] },
  { id: 'worlds', en: 'Vehicles and places', es: 'Vehículos y lugares', models: ['car', 'orrery', 'fortress', 'mushrooms'] },
];

/* ------------------------------------------------------------------ text of the pages */
const TEXT = {
  en: {
    indexTitle: 'Shader examples',
    indexSummary: 'One hundred effects for 3D models. Each one has a tutorial that builds the shader step by step and explains every line, in the five syntaxes.',
    indexIntro: 'Choose the effect you want to learn. Each tutorial starts with the plain model and ends with the complete shader, ready to copy.',
    all: 'All',
    kicker: 'Step-by-step tutorial',
    before: 'Without the shader', after: 'With the shader',
    choose: 'Write it in',
    video: (t) => `${t}: the finished effect in motion`,
    beforeAlt: (t) => `The model of ${t} without the shader`,
    ideaTitle: 'The idea',
    paletteLabel: 'Palette, from position 0 to position 1',
    layersIntro: (n) => `The effect is drawn in ${n} layers, one after another. Each layer is a small shader of its own:`,
    oneLayer: 'The effect has a single layer: one shader that paints the model.',
    surface: 'It draws the model itself, with its new color and its new shape.',
    shell: { add: 'It draws the model again, slightly larger, on top of the previous layer. Its light is added to what is already on the screen.', normal: 'It draws the model again, slightly larger, on top of the previous layer. It covers what is behind it according to its opacity.' },
    howToRead: 'In the following steps, each block shows some lines of code and, right below, what they calculate and why they are needed. The code is shown in the syntax that you choose in the bar at the top of the page.',
    step: (n, t) => `Step ${n}. ${t}`,
    s: {
      file: 'Prepare the file', travel: 'Decide what travels between the stages', open: 'Open the class and connect the texture', tools: 'Write the tools', move: 'Move the surface',
      vertex: 'Write the vertex stage', paint: 'Paint the surface', fragment: 'Write the fragment stage', layer: (l) => `Add the layer “${l}”`, draw: 'Draw the layers', full: 'The complete shader', compile: 'Compile it', change: 'Try other values',
    },
    fileIntro: 'Create a C# file in your shader project. It starts with the imports and with the list of values that your program sends to the shader.',
    usings: 'These lines import the syntax that you chose: its types, its attributes and its functions. `using static` is what lets you write `sin(x)` directly, without the name of a class in front.',
    paramsIntro: '`EffectParams` groups everything that your program sends. These values are the same for all the vertices and all the pixels of one drawing.',
    control: (c, uses) => `The **${c.label}** control, from 0 to 1. The example uses ${c.value}.${uses}`,
    usedIn: (f) => ` It is read in ${f}.`,
    travelIntro: 'A shader has two stages. The vertex stage runs once for each vertex of the model and places it on the screen. The fragment stage runs once for each pixel and decides its color. Three structures describe the data that enters and leaves them. The number in each attribute connects a field with the field that has the same number in the next stage.',
    input: 'What the vertex stage receives from the model:',
    output: 'What the vertex stage delivers:',
    fragIn: 'What the fragment stage receives:',
    openIntro: 'The shader is a class. Everything that follows, up to the complete shader, is written inside it. The first fields are the data that comes from outside.',
    classRow: 'The class of the shader. Its name is the name that the compiled files will have.',
    toolsIntro: 'The effect repeats some calculations. Each one is written once, as a function, and the rest of the code calls it by its name.',
    ownTools: 'These are specific to this effect:',
    sharedTools: 'These are general and you can reuse them in other shaders. Open each one to read its code line by line:',
    moveIntro: 'A shader can also change the shape of the model. `Displace` receives a point of the surface and returns how much it moves. It receives `p`, the position of the point in the model; `n`, its normal, which is the direction that the surface faces; and `uv`, the texture coordinates.',
    still: 'This effect does not change the shape of the model, so the vertex stage only places each vertex on the screen.',
    vertexIntro: 'The vertex stage calls `Displace` and sends the result to the screen. It is the same in all the effects that change the shape of the model.',
    paintIntro: '`Surface` is the most important function: it returns the color of a point. It receives the same data as `Displace`: the position `p`, the normal `n` and the texture coordinates `uv`. It is built in this order:',
    paintIntroStill: '`Surface` is the most important function: it returns the color of a point. It receives `p`, the position of the point in the model; `n`, its normal, which is the direction that the surface faces; and `uv`, the texture coordinates. It is built in this order:',
    startRow: 'First',
    fragmentIntro: 'The only thing left is to call `Surface` for each pixel.',
    layerIntro: { add: 'This layer is another class, in its own file. Your program draws the same model again with it, after the previous layer, and adds its light to the image.', normal: 'This layer is another class, in its own file. Your program draws the same model again with it, after the previous layer, and blends it according to its opacity.' },
    layerSame: 'The structures, the vertex stage and the fragment stage are the ones that you already wrote. These are the differences: its controls, its palette and its functions.',
    layerStill: 'The structures and the fragment stage are the ones that you already wrote. These are the differences: its controls, its palette, its functions and a vertex stage that does not move the surface.',
    layerTools: (l) => `It also uses ${l}, which are already explained.`,
    layerTool: (l) => `It also uses ${l}, which is already explained.`,
    and: ' and ',
    drawIntro: 'Your program draws the same model once per layer, in this order. The states of each layer are configured in your engine:',
    drawOne: 'Your program draws the model once with this shader, with depth testing and depth writing on, as with any solid object.',
    th: ['Layer', 'Class', 'Blending', 'Faces that are drawn', 'Writes depth'],
    blend: { surface: 'None', add: 'Additive: source alpha, one', normal: 'Normal: source alpha, one minus source alpha' },
    faces: { all: 'All', front: 'Only the front ones', back: 'Only the back ones' },
    yes: 'Yes', no: 'No',
    drawAfter: 'The layers after the first one do not write depth because they are partly transparent: if they did, they would hide each other. They do read it, so the parts of the model that are in front still cover them.',
    loop: (s) => `In every frame, raise \`Phase\` from 0 to 1 in ${s} seconds and start again. The first frame and the last one are the same, so the jump is not visible.`,
    fullIntro: 'All the previous steps together. The first file draws the model; the others add their layer.',
    fullOne: 'All the previous steps together, in one file.',
    download: 'Download the file',
    compileIntro: 'Compile the project with the Yotsuba Shader tool. This example produces GLSL and SPIR-V; you can ask for any other format in the same command:',
    compileAfter: (a, b) => `If you do not have a shader project yet, start with the ${a}. To load the compiled files, follow ${b}.`,
    compileA: 'quick setup', compileB: 'the guide for your engine',
    changeIntro: 'Change one value at a time and look at the result. These are the starting values of the example:',
    thc: ['Control', 'Field', 'Value', 'Palette'],
    changeAfter: 'To recolor the effect, change the five colors of the palette and keep the order from dark to bright: the code asks for positions, not for specific colors.',
    more: 'More examples',
    // values
    v: {
      ramp: (a) => `position ${a} of the palette`, rampTo: (a, b) => `from position ${a} to ${b} of the palette`,
      up: (x, a, b) => `${x}: 0 up to ${a}, 1 from ${b}`, down: (x, a, b) => `${x}: 1 up to ${a}, 0 from ${b}`, value: 'value',
      step: (a, x) => `1 when ${x} is ${a} or more; otherwise 0`,
      width: (w) => `falls to about a third every ${w} units`,
      pow: (n, r) => `power ${n}: 0.5 becomes ${r}, so only the values close to 1 remain`,
      wave: '6.2831853 is 2π: one complete wave',
      waves: (n) => `${n} waves per loop; it is a whole number, so the end joins the beginning`,
      cycle: (n) => `it advances ${n} units per loop and the noise repeats every ${n}, so the end joins the beginning`,
      still: 'the 64 is a period larger than the model, so no repetition is visible',
      lerp: (c, a, b, d, r) => `with ${c} at 0 it gives ${a}; at 1, ${b}; at ${d}, ${r}`,
    },
  },
  es: {
    indexTitle: 'Ejemplos de shaders',
    indexSummary: 'Cien efectos para modelos 3D. Cada uno tiene un tutorial que construye el shader paso a paso y explica cada línea, en las cinco sintaxis.',
    indexIntro: 'Elige el efecto que quieres aprender. Cada tutorial empieza con el modelo sin efecto y termina con el shader completo, listo para copiar.',
    all: 'Todos',
    kicker: 'Tutorial paso a paso',
    before: 'Sin el shader', after: 'Con el shader',
    choose: 'Escribirlo en',
    video: (t) => `${t}: el efecto terminado en movimiento`,
    beforeAlt: (t) => `El modelo de ${t} sin el shader`,
    ideaTitle: 'La idea',
    paletteLabel: 'Paleta, de la posición 0 a la posición 1',
    layersIntro: (n) => `El efecto se dibuja en ${n} capas, una después de otra. Cada capa es un shader pequeño:`,
    oneLayer: 'El efecto tiene una sola capa: un shader que pinta el modelo.',
    surface: 'Dibuja el propio modelo, con su color nuevo y su forma nueva.',
    shell: { add: 'Dibuja otra vez el modelo, un poco más grande, encima de la capa anterior. Su luz se suma a lo que ya hay en la pantalla.', normal: 'Dibuja otra vez el modelo, un poco más grande, encima de la capa anterior. Tapa lo que hay detrás según su opacidad.' },
    howToRead: 'En los pasos siguientes, cada bloque muestra unas líneas de código y, justo debajo, qué calculan y por qué hacen falta. El código se muestra en la sintaxis que elijas en la barra de arriba de la página.',
    step: (n, t) => `Paso ${n}. ${t}`,
    s: {
      file: 'Preparar el archivo', travel: 'Decidir qué viaja entre las etapas', open: 'Abrir la clase y conectar la textura', tools: 'Escribir las herramientas', move: 'Mover la superficie',
      vertex: 'Escribir la etapa de vértices', paint: 'Pintar la superficie', fragment: 'Escribir la etapa de píxeles', layer: (l) => `Añadir la capa «${l}»`, draw: 'Dibujar las capas', full: 'El shader completo', compile: 'Compilarlo', change: 'Probar otros valores',
    },
    fileIntro: 'Crea un archivo de C# en tu proyecto de shaders. Empieza con las importaciones y con la lista de valores que tu programa envía al shader.',
    usings: 'Estas líneas importan la sintaxis que elegiste: sus tipos, sus atributos y sus funciones. `using static` es lo que permite escribir `sin(x)` directamente, sin el nombre de una clase delante.',
    paramsIntro: '`EffectParams` reúne todo lo que envía tu programa. Estos valores son los mismos para todos los vértices y todos los píxeles de un dibujado.',
    control: (c, uses) => `El control **${c.label}**, de 0 a 1. El ejemplo usa ${c.value}.${uses}`,
    usedIn: (f) => ` Se lee en ${f}.`,
    travelIntro: 'Un shader tiene dos etapas. La etapa de vértices se ejecuta una vez por cada vértice del modelo y lo coloca en la pantalla. La etapa de píxeles se ejecuta una vez por cada píxel y decide su color. Tres estructuras describen los datos que entran y salen de ellas. El número de cada atributo conecta un campo con el campo que tiene el mismo número en la etapa siguiente.',
    input: 'Lo que la etapa de vértices recibe del modelo:',
    output: 'Lo que entrega la etapa de vértices:',
    fragIn: 'Lo que recibe la etapa de píxeles:',
    openIntro: 'El shader es una clase. Todo lo que sigue, hasta el shader completo, se escribe dentro de ella. Los primeros campos son los datos que vienen de fuera.',
    classRow: 'La clase del shader. Su nombre es el que tendrán los archivos compilados.',
    toolsIntro: 'El efecto repite algunos cálculos. Cada uno se escribe una sola vez, en una función, y el resto del código la llama por su nombre.',
    ownTools: 'Estas son propias de este efecto:',
    sharedTools: 'Estas son generales y puedes reutilizarlas en otros shaders. Abre cada una para leer su código línea por línea:',
    moveIntro: 'Un shader también puede cambiar la forma del modelo. `Displace` recibe un punto de la superficie y devuelve cuánto se mueve. Recibe `p`, la posición del punto en el modelo; `n`, su normal, que es la dirección hacia la que mira la superficie; y `uv`, las coordenadas de textura.',
    still: 'Este efecto no cambia la forma del modelo, así que la etapa de vértices solo coloca cada vértice en la pantalla.',
    vertexIntro: 'La etapa de vértices llama a `Displace` y envía el resultado a la pantalla. Es la misma en todos los efectos que cambian la forma del modelo.',
    paintIntro: '`Surface` es la función más importante: devuelve el color de un punto. Recibe los mismos datos que `Displace`: la posición `p`, la normal `n` y las coordenadas de textura `uv`. Se construye en este orden:',
    paintIntroStill: '`Surface` es la función más importante: devuelve el color de un punto. Recibe `p`, la posición del punto en el modelo; `n`, su normal, que es la dirección hacia la que mira la superficie; y `uv`, las coordenadas de textura. Se construye en este orden:',
    startRow: 'Primero',
    fragmentIntro: 'Solo falta llamar a `Surface` para cada píxel.',
    layerIntro: { add: 'Esta capa es otra clase, en su propio archivo. Tu programa dibuja con ella otra vez el mismo modelo, después de la capa anterior, y suma su luz a la imagen.', normal: 'Esta capa es otra clase, en su propio archivo. Tu programa dibuja con ella otra vez el mismo modelo, después de la capa anterior, y la mezcla según su opacidad.' },
    layerSame: 'Las estructuras, la etapa de vértices y la de píxeles son las que ya escribiste. Estas son las diferencias: sus controles, su paleta y sus funciones.',
    layerStill: 'Las estructuras y la etapa de píxeles son las que ya escribiste. Estas son las diferencias: sus controles, su paleta, sus funciones y una etapa de vértices que no mueve la superficie.',
    layerTools: (l) => `También usa ${l}, que ya están explicadas.`,
    layerTool: (l) => `También usa ${l}, que ya está explicada.`,
    and: ' y ',
    drawIntro: 'Tu programa dibuja el mismo modelo una vez por capa, en este orden. Los estados de cada capa se configuran en tu engine:',
    drawOne: 'Tu programa dibuja el modelo una vez con este shader, con la prueba y la escritura de profundidad activadas, que es lo normal en un objeto sólido.',
    th: ['Capa', 'Clase', 'Mezcla', 'Caras que se dibujan', 'Escribe profundidad'],
    blend: { surface: 'Ninguna', add: 'Aditiva: alfa de origen, uno', normal: 'Normal: alfa de origen, uno menos alfa de origen' },
    faces: { all: 'Todas', front: 'Solo las delanteras', back: 'Solo las traseras' },
    yes: 'Sí', no: 'No',
    drawAfter: 'Las capas que van después de la primera no escriben profundidad porque son en parte transparentes: si lo hicieran, se taparían entre sí. Sí la leen, así que las partes del modelo que están delante las siguen tapando.',
    loop: (s) => `En cada fotograma, sube \`Phase\` de 0 a 1 en ${s} segundos y vuelve a empezar. El primer fotograma y el último son iguales, así que el salto no se ve.`,
    fullIntro: 'Todos los pasos anteriores juntos. El primer archivo dibuja el modelo; los demás añaden su capa.',
    fullOne: 'Todos los pasos anteriores juntos, en un archivo.',
    download: 'Descargar el archivo',
    compileIntro: 'Compila el proyecto con la herramienta de Yotsuba Shader. Este ejemplo produce GLSL y SPIR-V; puedes pedir cualquier otro formato en el mismo comando:',
    compileAfter: (a, b) => `Si todavía no tienes un proyecto de shaders, empieza por la ${a}. Para cargar los archivos compilados, sigue ${b}.`,
    compileA: 'configuración rápida', compileB: 'la guía de tu engine',
    changeIntro: 'Cambia un valor cada vez y mira el resultado. Estos son los valores iniciales del ejemplo:',
    thc: ['Control', 'Campo', 'Valor', 'Paleta'],
    changeAfter: 'Para cambiar los colores del efecto, cambia los cinco colores de la paleta y conserva el orden de oscuro a claro: el código pide posiciones, no colores concretos.',
    more: 'Más ejemplos',
    v: {
      ramp: (a) => `posición ${a} de la paleta`, rampTo: (a, b) => `de la posición ${a} a la ${b} de la paleta`,
      up: (x, a, b) => `${x}: 0 hasta ${a}, 1 desde ${b}`, down: (x, a, b) => `${x}: 1 hasta ${a}, 0 desde ${b}`, value: 'valor',
      step: (a, x) => `1 cuando ${x} es ${a} o más; si no, 0`,
      width: (w) => `baja a un tercio, más o menos, cada ${w} unidades`,
      pow: (n, r) => `potencia ${n}: 0.5 pasa a ser ${r}, así que solo quedan los valores cercanos a 1`,
      wave: '6.2831853 es 2π: una onda completa',
      waves: (n) => `${n} ondas por bucle; es un número entero, así que el final coincide con el principio`,
      cycle: (n) => `avanza ${n} unidades por bucle y el ruido se repite cada ${n}, así que el final coincide con el principio`,
      still: 'el 64 es un periodo mayor que el modelo, así que no se ve ninguna repetición',
      lerp: (c, a, b, d, r) => `con ${c} en 0 da ${a}; en 1, ${b}; en ${d}, ${r}`,
    },
  },
};

/* ------------------------------------------------------------------ code in five styles */
/** [html per style] -> one <span> per different version. learn.css shows only the versions of the chosen style (data-s). */
function versions(perStyle, tag = 'span', cls = '') {
  const groups = new Map();
  STYLE_ORDER.forEach((style, i) => { if (perStyle[i] !== null) groups.set(perStyle[i], [...(groups.get(perStyle[i]) ?? []), style]); });
  if (groups.size === 1 && [...groups.values()][0].length === STYLE_ORDER.length) return cls ? `<${tag} class="${cls}">${perStyle[0]}</${tag}>` : perStyle[0];
  return [...groups].map(([html, styles]) => `<${tag}${cls ? ` class="${cls}"` : ''} data-s="${styles.join(' ')}">${html}</${tag}>`).join('');
}
/** The same colors with shorter tags (examples.css): a tutorial has its code in five syntaxes, and this makes the page a quarter lighter. */
const cs = (text) => highlight('csharp', text).replace(/<span class="tok-(\w+)">([^<]*)<\/span>/g, '<i class=$1>$2</i>');

/** Text of an explanation: `code`, **bold**. The code of each word changes with the chosen style (frac / fract). */
function prose(text) {
  return esc(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, (_, escaped) => {
    const code = escaped.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    return versions(STYLE_ORDER.map((style) => {
      const word = /^[a-z]\w*$/.test(code) && !/^(p|n|uv|t)$/.test(code);
      return esc(word ? toStyle(/^float\d$/.test(code) ? code : code + '(x)', style).replace(/\(.*$/, '') : toStyle(code, style));
    }), 'code', 'c');
  });
}
const P = (text) => `<p>${prose(text)}</p>`;

/* ------------------------------------------------------------------ values that can be read from the code */
const num = (n) => String(Number(Number(n).toFixed(3)));
const mixHex = (palette, at) => {
  const s = Math.min(Math.max(at, 0), 1) * 4, i = Math.min(Math.floor(s), 3), f = s - i;
  const c = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  const [a, b] = [c(palette[i]), c(palette[i + 1])];
  return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, '0')).join('');
};
const strip = (palette, a, b) => `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map((k) => mixHex(palette, a + (b - a) * k)).join(', ')})`;

/** Splits the arguments of a call; `at` is the index of its opening parenthesis. */
function argsAt(code, at) {
  const out = []; let depth = 0, from = at + 1;
  for (let i = at; i < code.length; i++) {
    if (code[i] === '(') depth++;
    if (code[i] === ')' && --depth === 0) { out.push(code.slice(from, i).trim()); return out; }
    if (code[i] === ',' && depth === 1) { out.push(code.slice(from, i).trim()); from = i + 1; }
  }
  return out;
}
const calls = (code, name) => [...code.matchAll(new RegExp(`\\b${name}\\(`, 'g'))].map((m) => argsAt(code, m.index + name.length));
const constant = (s) => (/^-?\d*\.?\d+f?$/.test(s) ? parseFloat(s) : null);

function values(code, layer, v, seen) {
  const out = [];
  const add = (html, once) => { if (once) { if (seen.has(once)) return; seen.add(once); } if (!out.includes(html)) out.push(html); };
  const short = (s) => (/^[\w.]+$/.test(s) ? `<code>${esc(s)}</code>` : v.value);
  for (const [a] of calls(code, 'Ramp')) {
    if (a === undefined) continue;
    const at = constant(a);
    if (at !== null) { add(`<i class="sw" style="background:${mixHex(layer.palette, at)}"></i>${v.ramp(num(at))}`); continue; }
    const m = /^(\d*\.?\d+)f \+ (?:\w+|(\w+) \* (\d*\.?\d+)f)$/.exec(a);
    if (m) { const from = parseFloat(m[1]), to = Math.min(from + (m[3] ? parseFloat(m[3]) : 1), 1); if (to > from) add(`<i class="sw wide" style="background:${strip(layer.palette, from, to)}"></i>${v.rampTo(num(from), num(to))}`); }
  }
  for (const [a, b, x] of calls(code, 'smoothstep')) {
    const [f, g] = [constant(a), constant(b)];
    if (f === null || g === null || f === g) continue;
    add(f < g ? v.up(short(x), num(f), num(g)) : v.down(short(x), num(g), num(f)));
  }
  for (const [a, x] of calls(code, 'step')) { const f = constant(a); if (f !== null && /^[\w.]+$/.test(x)) add(v.step(num(f), `<code>${esc(x)}</code>`)); }
  for (const [a] of calls(code, 'exp')) { const m = a.startsWith('-') && /\* (\d+\.?\d*)f$/.exec(a); if (m && !/^-frac/.test(a)) add(v.width(num(1 / parseFloat(m[1])))); }
  for (const [, n] of calls(code, 'pow')) { const e = constant(n ?? ''); if (e !== null && e >= 3) add(v.pow(num(e), num(0.5 ** e) === '0' ? '0.001' : num(0.5 ** e)), 'pow'); }
  if (code.includes('6.2831853')) {
    add(v.wave, 'wave');
    const m = /\bt \* (\d+)f\b/.exec(code);
    if (m && /\b(sin|cos)\(/.test(code)) add(v.waves(m[1]), 'waves');
  }
  for (const name of ['Noise3', 'Fbm3']) for (const args of calls(code, name)) {
    const period = constant(args.at(-1) ?? '');
    if (period === 64) add(v.still, 'still');
    else if (period && new RegExp(`\\bt \\* ${period}f\\b`).test(args[0])) add(v.cycle(num(period)), 'cycle');
  }
  for (const [a, b, x] of calls(code, 'lerp')) {
    const [f, g] = [constant(a), constant(b)], c = /^P\.(\w+)$/.exec(x ?? '');
    const control = c && layer.controls.find((k) => k.id === c[1]);
    if (f !== null && g !== null && control) add(v.lerp(`<code>${control.id}</code>`, num(f), num(g), num(control.value), num(f + (g - f) * control.value)));
  }
  return out.length ? `<ul class="vals">${out.map((x) => `<li>${x}</li>`).join('')}</ul>` : '';
}

/* ------------------------------------------------------------------ pieces of a page */
/** Rows of { code (text in the HLSL style, or { style: text }), text, note } */
function walk(rows) {
  return `<div class="walk">${rows.map((r) => {
    const perStyle = STYLE_ORDER.map((s) => (typeof r.code === 'string' ? toStyle(r.code, s) : r.code[s] ?? null));
    const only = STYLE_ORDER.filter((s, i) => perStyle[i] !== null);
    const byLine = perStyle.every((t) => t !== null && t.split('\n').length === perStyle[0].split('\n').length);
    const code = byLine
      ? perStyle[0].split('\n').map((_, n) => versions(perStyle.map((t) => cs(t.split('\n')[n])))).join('\n')
      : versions(perStyle.map((t) => t && cs(t)));
    return `<div class="walk-row"${only.length < STYLE_ORDER.length ? ` data-s="${only.join(' ')}"` : ''}><pre><code>${code}</code></pre><div class="walk-text">${P(r.text)}${r.note ?? ''}</div></div>`;
  }).join('')}</div>`;
}

const head = (code) => `<pre class="fn-head"><code>${versions(STYLE_ORDER.map((s) => cs(toStyle(code, s))))}</code></pre>`;
const codeOf = (rows) => {
  const list = rows.filter((r) => !r.gap);
  return list.map((r) => r.text).join('\n');
};

function structRows(name, lines, notes, where) {
  const queue = [...lines];
  const rows = notes.steps.flatMap((s) => s.items).map((item) => {
    const part = queue.splice(0, item.count);
    return { code: Object.fromEntries(STYLE_ORDER.map((s, i) => [s, part.map((l) => (typeof l === 'string' ? toStyle(l, s) : l[i])).join('\n')])), text: item };
  });
  if (queue.length) throw new Error(`${where}: ${name} has lines without explanation`);
  return rows;
}

/** the name of one example, for the home page */
export const effectTitle = (slug, lang) => readEffect(slug).title[lang];

export function examplePages(lang, ui) {
  const t = TEXT[lang];
  const all = slugs().map((slug) => { const e = readEffect(slug); return { ...e, group: GROUPS.find((g) => g.models.includes(e.model)).id, notes: readNotes(slug) }; });
  all.sort((a, b) => GROUPS.findIndex((g) => g.id === a.group) - GROUPS.findIndex((g) => g.id === b.group) || a.title[lang].localeCompare(b.title[lang], lang));
  const card = (e, eager) => `<a class="fx-card" href="/${lang}/examples/${e.slug}/" data-group="${e.group}"><img src="${MEDIA}/${e.slug}.webp" alt="" width="600" height="800"${eager ? '' : ' loading="lazy"'}><span>${esc(e.title[lang])}</span></a>`;
  const index = {
    slug: 'index', title: t.indexTitle, summary: t.indexSummary, order: -1,
    render() {
      const filter = `<div class="fx-filter" role="group" aria-label="${t.indexTitle}"><button type="button" data-filter="" aria-pressed="true">${t.all} <small>${all.length}</small></button>${GROUPS.map((g) => `<button type="button" data-filter="${g.id}" aria-pressed="false">${esc(g[lang])} <small>${all.filter((e) => e.group === g.id).length}</small></button>`).join('')}</div>`;
      return { html: `${P(t.indexIntro)}${filter}<div class="fx-grid">${all.map((e, n) => card(e, n < 8)).join('')}</div>`, headings: [], text: all.map((e) => e.title[lang]).join(' '), usesStyles: false };
    },
  };
  return [index, ...all.map((e, n) => ({ slug: e.slug, title: e.title[lang], summary: e.notes.summary[0][lang], order: n, group: e.group, render: () => tutorial(e, lang, t, ui, all, card) }))];
}

function tutorial(e, lang, t, ui, all, card) {
  const headings = [], used = new Set(), seen = new Set(), told = new Map(), words = [];
  const title = e.title[lang];
  let step = 0;
  const h = (level, text) => {
    const base = slugify(text) || 'step'; let id = base;
    for (let k = 2; used.has(id); k++) id = `${base}-${k}`;
    used.add(id); headings.push({ id, text: text.replace(/`/g, ''), level }); words.push(text);
    return `<h${level} id="${id}">${prose(text)}<a class="anchor" href="#${id}" aria-label="${ui.linkHere}">#</a></h${level}>`;
  };
  const next = (text) => h(2, t.step(++step, text));
  const palette = (layer) => `<div class="fx-palette" role="img" aria-label="${t.paletteLabel}: ${layer.palette.join(', ')}">${layer.palette.map((c, i) => `<span style="background:${c}"><b>${c}</b><small>${i / 4}</small></span>`).join('')}</div>`;

  /** All the steps of a function: { why, html } */
  const body = (fn, k, notes, level) => {
    const layer = e.layers[k];
    const steps = explain(fn, notes, `${e.slug} ${k + 1} ${fn.name}`);
    return steps.map((s) => {
      const rows = s.rows.map((r) => { const code = codeOf(r.code); words.push(r[lang]); return { code, text: r[lang], note: values(code, layer, t.v, seen) }; });
      return `${s.heading && level ? h(level, s.heading[lang]) : s.heading ? `<h4>${prose(s.heading[lang])}</h4>` : ''}${s.why.map((w) => P(w[lang])).join('')}${walk(rows)}`;
    }).join('');
  };
  const notesFor = (fn, k) => {
    const own = e.notes.functions.find((x) => x.name === fn.name && x.layer === k + 1);
    const notes = own ?? sharedNotes(fn.name, fn.text);
    if (!notes) throw new Error(`${e.slug}: ${fn.name} (layer ${k + 1}) has no explanation`);
    return notes;
  };
  const why = (notes) => notes.steps[0]?.why?.[0]?.[lang] ?? '';
  /** A tool: the general ones are folded, the ones of this effect are open. */
  const tool = (fn, k, notes) => {
    told.set(fn.name, fn.text);
    if (!notes.shared) return `<section class="fn">${head(fn.head)}${body(fn, k, notes)}</section>`;
    const rest = { ...notes, steps: notes.steps.map((s, i) => (i ? s : { ...s, why: s.why?.slice(1) })) };
    return `<details class="fn"><summary><code>${fn.name}</code><span>${prose(why(notes))}</span></summary>${head(fn.head)}${body(fn, k, rest)}</details>`;
  };
  const toolList = (layer) => {
    const own = layer.functions.filter((f) => !/^(Surface|Displace)$/.test(f.name));
    const shared = toolsOf(layerText(layer) + (layer.functions.some((f) => f.name === 'Displace') ? VERTEX : VERTEX_STILL)).map((name) => functionsOf(TOOLS[name])[0]);
    return [...shared, ...own];
  };
  const tools = (k) => {
    const layer = e.layers[k], list = toolList(layer);
    const fresh = list.filter((f) => told.get(f.name) !== f.text), known = list.filter((f) => told.get(f.name) === f.text);
    const withNotes = fresh.map((f) => [f, notesFor(f, k)]);
    const general = withNotes.filter(([, n]) => n.shared), own = withNotes.filter(([, n]) => !n.shared);
    let html = '';
    if (general.length) html += `<p>${t.sharedTools}</p>${general.map(([f, n]) => tool(f, k, n)).join('')}`;
    if (own.length) html += `<p>${t.ownTools}</p>${own.map(([f, n]) => tool(f, k, n)).join('')}`;
    if (k && known.length) {
      const names = known.map((f) => `\`${f.name}\``);
      const joined = names.length > 1 ? names.slice(0, -1).join(', ') + t.and + names.at(-1) : names[0];
      html += P(names.length > 1 ? t.layerTools(joined) : t.layerTool(joined));
    }
    return html;
  };
  const controls = (layer) => layer.controls.map((c) => {
    const where = layer.functions.filter((f) => new RegExp(`\\bP\\.${c.id}\\b`).test(f.text)).map((f) => `\`${f.name}\``);
    const joined = where.length > 1 ? where.slice(0, -1).join(', ') + t.and + where.at(-1) : where[0];
    return { code: `public float ${c.id};`, text: t.control({ ...c, label: c.label[lang] }, where.length ? t.usedIn(joined) : '') };
  });
  const struct = (name, fn, note, k = 0) => {
    const per = STYLE_ORDER.map((s) => fn(s));
    const lines = per[0].map((_, i) => STYLE_ORDER.map((_s, j) => per[j][i]));
    return `${head(`public struct ${name}`)}${walk(structRows(name, lines, sharedNotes(note), e.slug).map((r) => ({ ...r, text: r.text[lang] })))}`;
  };

  const main = e.layers[0], shells = e.layers.slice(1), moves = main.functions.some((f) => f.name === 'Displace');
  const out = [];
  out.push(`<figure class="fx-hero"><div class="fx-after"><video autoplay muted loop playsinline preload="auto" poster="${MEDIA}/hd/${e.slug}.webp" width="960" height="1280" aria-label="${esc(t.video(title))}"><source src="${MEDIA}/hd/${e.slug}.mp4" type="video/mp4"></video><figcaption>${t.after}</figcaption></div><div class="fx-before"><img src="${MEDIA}/before/${e.model}.webp" alt="${esc(t.beforeAlt(title))}" width="600" height="800"><figcaption>${t.before}</figcaption></div></figure>`);
  out.push(`<div class="fx-styles" role="group" aria-label="${ui.codeStyle}"><span>${t.choose}</span>${STYLE_ORDER.map((s) => `<button type="button" data-pick-style="${s}" aria-pressed="${s === 'glsl'}">${STYLES[s]}</button>`).join('')}</div>`);

  out.push(h(2, t.ideaTitle), ...e.notes.idea.map((i) => { words.push(i[lang]); return P(i[lang]); }));
  out.push(shells.length
    ? `<p>${t.layersIntro(e.layers.length)}</p><ol class="fx-layers">${e.layers.map((l) => `<li><strong>${esc(l.label[lang])}</strong> ${l.kind === 'surface' ? t.surface : t.shell[l.blend]}</li>`).join('')}</ol>`
    : `<p>${t.oneLayer}</p>`);
  out.push(palette(main), `<p>${t.howToRead}</p>`);

  out.push(next(t.s.file), `<p>${t.fileIntro}</p>`, walk([{ code: Object.fromEntries(STYLE_ORDER.map((s) => [s, usings(s).join('\n')])), text: t.usings }]), P(t.paramsIntro));
  out.push(head('public struct EffectParams'), walk([
    ...structRows('EffectParams', params({ controls: [] }), sharedNotes('params'), e.slug).map((r) => ({ ...r, text: r.text[lang] })), ...controls(main)]));

  out.push(next(t.s.travel), `<p>${t.travelIntro}</p>`, `<p>${t.input}</p>`, struct('VertexInput', vertexInput, 'vertexInput'), `<p>${t.output}</p>`, struct('VertexOutput', vertexOutput, 'vertexOutput'), `<p>${t.fragIn}</p>`, struct('FragmentInput', fragmentInput, 'fragmentInput'));

  out.push(next(t.s.open), `<p>${t.openIntro}</p>`);
  const res = Object.fromEntries(STYLE_ORDER.map((s) => [s, resources(main, s)]));
  const resNotes = sharedNotes('resources').steps.flatMap((s) => s.items), texture = res.hlsl.length > 1;
  const resRow = (tag, pick) => ({ code: Object.fromEntries(STYLE_ORDER.map((s) => [s, pick(res[s])]).filter(([, l]) => l)), text: resNotes.find((x) => x.tag === tag)[lang] });
  out.push(walk([{ code: `public class ${main.name}\n{`, text: t.classRow }, ...(texture ? [resRow('texture', (l) => l[0]), resRow('sampler', (l) => (l.length === 3 ? l[1] : null))] : []), resRow('params', (l) => l.at(-1))]));

  const first = tools(0);
  if (first) out.push(next(t.s.tools), `<p>${t.toolsIntro}</p>`, first);
  const displace = main.functions.find((f) => f.name === 'Displace');
  if (displace) { told.set('Displace', displace.text); out.push(next(t.s.move), P(t.moveIntro), head(displace.head), body(displace, 0, notesFor(displace, 0))); }

  const vertex = (code, k) => { const fn = stage(code); return `${head(fn.head)}${body(fn, k, sharedNotes('Vertex', code.includes('Displace') ? 'Displace' : 'VertexOutput'))}`; };
  out.push(next(t.s.vertex), moves ? P(t.vertexIntro) : `<p>${t.still}</p>`, vertex(vertexOf(main), 0));

  const surface = main.functions.find((f) => f.name === 'Surface');
  out.push(next(t.s.paint), P(moves ? t.paintIntro : t.paintIntroStill), head(surface.head), body(surface, 0, notesFor(surface, 0), 3));
  const frag = stage(FRAGMENT);
  out.push(next(t.s.fragment), P(t.fragmentIntro), head(frag.head), body(frag, 0, sharedNotes('Fragment')));

  shells.forEach((layer, i) => {
    const k = i + 1, still = vertexOf(layer) === VERTEX_STILL && moves;
    out.push(next(t.s.layer(layer.label[lang])), `<p>${t.layerIntro[layer.blend]}</p>`, `<p>${still ? t.layerStill : t.layerSame}</p>`, palette(layer), walk(controls(layer)), tools(k));
    for (const fn of [...layer.functions.filter((f) => f.name === 'Displace'), ...layer.functions.filter((f) => f.name === 'Surface')]) out.push(head(fn.head), body(fn, k, notesFor(fn, k), notesFor(fn, k).shared ? undefined : 3));
    if (still) out.push(vertex(VERTEX_STILL, k));
  });

  out.push(next(t.s.draw));
  if (shells.length) out.push(`<p>${t.drawIntro}</p><div class="table-wrap"><table><thead><tr>${t.th.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${e.layers.map((l) => `<tr><td>${esc(l.label[lang])}</td><td><code>${l.name}</code></td><td>${l.kind === 'surface' ? t.blend.surface : t.blend[l.blend]}</td><td>${t.faces[l.faces]}</td><td>${l.kind === 'surface' ? t.yes : t.no}</td></tr>`).join('')}</tbody></table></div><p>${t.drawAfter}</p>`);
  else out.push(`<p>${t.drawOne}</p>`);
  out.push(P(t.loop(e.loop)));

  out.push(next(t.s.full), `<p>${shells.length ? t.fullIntro : t.fullOne}</p>`);
  for (const l of e.layers) {
    const file = (s) => `/shaders/code/${e.slug}/${s}/${l.name}.cs`;
    out.push(`<div class="code fx-full" data-file="${file('{style}')}"><div class="code-title">${l.name}.cs</div><button class="copy" type="button" aria-label="${ui.copy}">${ui.copy}</button><pre><code data-lang="csharp">${cs(fullShader(l, 'glsl'))}</code></pre></div><p class="fx-get">${STYLE_ORDER.map((s) => `<a href="${file(s)}" download data-s="${s}">${t.download} (${STYLES[s]})</a>`).join('')}</p>`);
  }

  const link = (href, text) => `<a href="/${lang}/${href}">${text}</a>`;
  out.push(next(t.s.compile), `<p>${t.compileIntro}</p><div class="code"><button class="copy" type="button" aria-label="${ui.copy}">${ui.copy}</button><pre><code data-lang="bash">${highlight('bash', 'yotsuba compile MyShaders/MyShaders.csproj --target glsl --target spirv --output out')}</code></pre></div><p>${t.compileAfter(link('quick-setup/', t.compileA), link('engines/', t.compileB))}</p>`);

  out.push(next(t.s.change), `<p>${t.changeIntro}</p><div class="table-wrap"><table><thead><tr>${[t.th[0], ...t.thc.slice(0, 3)].map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${e.layers.map((l) => l.controls.map((c, i) => `<tr>${i ? '' : `<td rowspan="${l.controls.length}">${esc(l.label[lang])}</td>`}<td>${esc(c.label[lang])}</td><td><code>P.${c.id}</code></td><td>${c.value}</td></tr>`).join('')).join('')}</tbody></table></div><p>${t.changeAfter}</p>`);

  const same = all.filter((x) => x.group === e.group && x !== e), at = same.findIndex((x) => x.title[lang].localeCompare(title, lang) > 0);
  const near = Array.from({ length: Math.min(4, same.length) }, (_, i) => same[((at < 0 ? 0 : at) + i) % same.length]);
  out.push(h(2, t.more), `<div class="fx-grid small">${near.map((x) => card(x)).join('')}</div>`);
  return { html: out.join('\n'), headings: headings.filter((x) => x.level === 2 || x.level === 3), text: words.join(' ').replace(/[`*]/g, ''), usesStyles: true };
}

/** VERTEX and FRAGMENT are written with their attributes: the head is everything before the opening brace. */
function stage(code) {
  const at = code.indexOf('\n{\n');
  const lines = code.slice(at + 3).split('\n').slice(0, -1).map((l) => l.replace(/^ {4}/, ''));
  return { name: /(\w+)\(\w+ input\)/.exec(code)[1], head: code.slice(0, at), lines, text: code };
}

/** The complete files, served at /shaders/code/<slug>/<style>/<Class>.cs */
export function* exampleFiles() {
  for (const slug of slugs()) for (const layer of readEffect(slug).layers) for (const style of STYLE_ORDER) yield [`shaders/code/${slug}/${style}/${layer.name}.cs`, fullShader(layer, style)];
}
