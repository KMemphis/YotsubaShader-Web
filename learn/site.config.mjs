// Site configuration: sections, engines and interface strings. Chapter content lives in content/<lang>/.

export const SITE = {
  url: process.env.SITE_URL || 'https://learn.yotsubashader.com',
  mainSite: 'https://yotsubashader.com',
  sponsorUrl: 'https://github.com/sponsors/KMemphis', // donate button of the home page
  editUrl: null, // e.g. 'https://github.com/<org>/<repo>/edit/main/Web/learn/content' -> shows "Edit this page"
  defaultLang: 'en',
};

export const LANGS = { en: { label: 'English', html: 'en' }, es: { label: 'Español', html: 'es' } };

// Section order = order in the home page and the top bar. A section with `step` (its looping video in assets/home) is part of the learning path of the home page. `dir` is the folder under content/<lang>/.
export const SECTIONS = [
  // the learning path: five tutorials, in this order (`step`). `styles: 'code'`: only the pages with C# have a style selector
  { id: 'get-started', icon: 'spark', routes: true, step: 'plasma' },
  { id: 'advanced', icon: 'cube', styles: true, step: 'advanced' },
  { id: 'expert', icon: 'layers', styles: true, first: 0, step: 'expert' },
  { id: 'production', icon: 'layers', styles: true, first: 0, step: 'production' },
  { id: 'blender', icon: 'cube', styles: 'code', first: 0, step: 'blender' },
  { id: 'examples', icon: 'image', examples: true },
  { id: 'engines', icon: 'puzzle' },
  { id: 'custom-engine', icon: 'cpu' },
  { id: 'reference', icon: 'book' },
  { id: 'api', icon: 'code' },
  // reached from the Get Started banner: not in the top bar nor in the home cards
  { id: 'quick-setup', icon: 'spark', hidden: true },
];

// Engines are listed by name only (no logos). Graphics APIs may use their official logos.
export const ENGINES = [
  { id: 'monogame', name: 'MonoGame' },
  { id: 'kni', name: 'KNI' },
  { id: 'stride', name: 'Stride' },
  { id: 'fna', name: 'FNA' },
  { id: 'godot', name: 'Godot' },
  { id: 'unity', name: 'Unity' },
  { id: 'raylib', name: 'raylib-cs' },
  { id: 'silknet', name: 'Silk.NET' },
];

// Routes of the Get Started: the same chapters, one page per route. `prefix` is the URL folder under /<lang>/get-started/
// (the default route has none, so its URLs never change). Text per route and language: `vars` ({{name}}) and `macros`
// ({{name arg}}, with $1, $2), see lib/routes.mjs.
// `styles`: the code styles that the engine accepts in the pages with many passes (see PAGE_ROUTE). None = the five. `sampler`: the name
// that the engine asks for in the sampler of those styles.
export const ROUTES = [
  { id: 'monogame', prefix: '', default: true, groups: ['xna'], styles: ['glsl', 'spirv'], name: { en: 'MonoGame', es: 'MonoGame' }, hint: { en: 'MonoGame DesktopGL', es: 'MonoGame DesktopGL' } },
  { id: 'kni', prefix: 'kni/', groups: ['xna'], styles: ['glsl', 'spirv'], name: { en: 'KNI', es: 'KNI' }, hint: { en: 'KNI with SDL2 and OpenGL', es: 'KNI con SDL2 y OpenGL' } },
  { id: 'fna', prefix: 'fna/', groups: ['xna'], styles: ['glsl', 'spirv'], name: { en: 'FNA', es: 'FNA' }, hint: { en: 'FNA with SDL3', es: 'FNA con SDL3' } },
  { id: 'godot', prefix: 'godot/', groups: [], name: { en: 'Godot', es: 'Godot' }, hint: { en: 'Godot 4, GDScript and C#', es: 'Godot 4, GDScript y C#' } },
  { id: 'unity', prefix: 'unity/', groups: [], styles: ['hlsl', 'msl', 'wgsl'], sampler: 'linear_clamp', name: { en: 'Unity', es: 'Unity' }, hint: { en: 'Unity 6, Built-In Render Pipeline', es: 'Unity 6, Built-In Render Pipeline' } },
  { id: 'raylib', prefix: 'raylib/', groups: [], name: { en: 'raylib-cs', es: 'raylib-cs' }, hint: { en: 'raylib-cs with OpenGL 3.3', es: 'raylib-cs con OpenGL 3.3' } },
  { id: 'silknet', prefix: 'silknet/', groups: [], name: { en: 'Silk.NET', es: 'Silk.NET' }, hint: { en: 'Silk.NET with OpenGL, OpenGL ES, Vulkan or WebGPU', es: 'Silk.NET con OpenGL, OpenGL ES, Vulkan o WebGPU' } },
];

// A section without `routes` can still have some pages with one version per engine: the ones with `routes: true` in the
// frontmatter. PAGE_ROUTE is the version without a folder in its URL: /es/production/connect/ and /es/production/kni/connect/.
export const PAGE_ROUTE = 'silknet';

// The vertex struct fields, per route, language and code style. XNA: the two fields of the tutorial, numbered slots.
// Godot: all the data Godot delivers per vertex, named exactly as Godot names it (the plugin reads the name).
const SLOT = { glsl: (n) => `[location(${n})]`, hlsl: (n) => `[TEXCOORD(${n})]`, msl: (n) => `[attribute(${n})]`, wgsl: (n) => `[location(${n})]`, spirv: (n) => `[Location(${n})]` };
const GODOT_HLSL = ['[POSITION]', '[NORMAL]', '[TANGENT]', '[BINORMAL]', '[TEXCOORD(0)]', '[TEXCOORD(1)]', '[COLOR]', '[TEXCOORD(2)]', '[TEXCOORD(3)]', '[TEXCOORD(4)]', '[TEXCOORD(5)]', '[TEXCOORD(6)]', '[TEXCOORD(7)]', '[TEXCOORD(8)]'];
const GODOT_FIELDS = [['vec3', 'VERTEX'], ['vec3', 'NORMAL'], ['vec3', 'TANGENT'], ['vec3', 'BINORMAL'], ['vec2', 'UV'], ['vec2', 'UV2'], ['vec4', 'COLOR'], ['vec4', 'CUSTOM0'], ['vec4', 'CUSTOM1'], ['vec4', 'CUSTOM2'], ['vec4', 'CUSTOM3'], ['uvec4', 'BONE_INDICES'], ['vec4', 'BONE_WEIGHTS'], ['float', 'POINT_SIZE']];
const xnaFields = (pos) => (style) => [`${SLOT[style](0)} public vec2 ${pos};`, `${SLOT[style](1)} public vec2 Uv;`].join('\n');
const xnaFieldsColor = (pos) => (style) => [`${SLOT[style](0)} public vec2 ${pos};`, `${SLOT[style](1)} public vec4 Color;`].join('\n');
const godotFields = (style) => GODOT_FIELDS.map(([t, n], i) => `${style === 'hlsl' ? GODOT_HLSL[i] : SLOT[style](i)} public ${t} ${n};`).join('\n');

// Text of an XNA-family route (MonoGame, KNI, FNA): same viewer and chapters, other plugin, method and package.
function xnaText(name, plugin, toFx, extra) {
  const mk = (lang) => {
    const es = lang === 'es';
    const shaders = es ? 'MisShaders' : 'MyShaders', viewer = es ? 'Visor' : 'Viewer';
    const loadLine = (c) => `            "${c}" => ${toFx(c)},`;
    const register = (c) => es
      ? `Pero primero, avisa al visor del nuevo shader. En \`${viewer}/Program.cs\`, agrega esta línea al \`switch\`, encima de la línea \`_ =>\`:\n\n\`\`\`csharp\n${loadLine(c)}\n\`\`\`\n\nAhora sí, ejecútalo:\n\n\`\`\`bash\nyotsuba add ${shaders}/${shaders}.csproj --target spirv --target ${plugin} && dotnet run --project ${viewer} -- ${c}\n\`\`\``
      : `But first, tell the viewer about the new shader. In \`${viewer}/Program.cs\`, add this line to the \`switch\`, above the \`_ =>\` line:\n\n\`\`\`csharp\n${loadLine(c)}\n\`\`\`\n\nNow run it:\n\n\`\`\`bash\nyotsuba add ${shaders}/${shaders}.csproj --target spirv --target ${plugin} && dotnet run --project ${viewer} -- ${c}\n\`\`\``;
    const pos = es ? 'Posicion' : 'Position';
    return {
      vars: es
        ? { engine: name, plugin, vertexType: 'Vertice', pos: 'Posicion', uv: 'Uv', color: 'Color', cornerType: 'Corner', cornerPos: 'Position', cornerColor: 'Color', enginePackage: extra.pkg, toMethod: extra.method, loadPrefix: extra.pre }
        : { engine: name, plugin, vertexType: 'Corner', pos: 'Position', uv: 'Uv', color: 'Color', cornerType: 'Corner', cornerPos: 'Position', cornerColor: 'Color', enginePackage: extra.pkg, toMethod: extra.method, loadPrefix: extra.pre },
      macros: { vertexFields: xnaFields(pos), vertexFieldsColor: xnaFieldsColor(pos), cornerFieldsColor: xnaFieldsColor('Position'), register, toFx: (c) => toFx(c) },
    };
  };
  return { en: mk('en'), es: mk('es') };
}

// Text of the routes that read the compiled files from disk (raylib-cs, Silk.NET): no plugin and no generated method, the viewer
// loads `<Shader>.Vertex.glsl`, `<Shader>.spv`... that `yotsuba compile` writes. `targets` is the list of `--target` of the route
// ({ label, target } per graphics API): several labels make the commands appear as tabs.
function fileText(name, targets) {
  const mk = (lang) => {
    const es = lang === 'es';
    const shaders = es ? 'MisShaders' : 'MyShaders', viewer = es ? 'Visor' : 'Viewer';
    const compile = (flags) => `yotsuba compile ${shaders}/${shaders}.csproj ${flags} --output out`;
    const lines = (c) => targets.map((t) => `\`\`\`bash${targets.length > 1 ? ` tab="${t.label}"` : ''}\n${compile(`--target ${t.target}`)} && dotnet run --project ${viewer} -- ${c}\n\`\`\``).join('\n');
    const register = (c) => lines(c);
    const plugin = targets.filter((t) => t.target !== 'spirv').map((t) => t.target).join(' --target ');
    const pos = es ? 'Posicion' : 'Position';
    return {
      vars: es
        ? { engine: name, plugin, vertexType: 'Vertice', pos: 'Posicion', uv: 'Uv', color: 'Color', cornerType: 'Corner', cornerPos: 'Position', cornerColor: 'Color', enginePackage: '', toMethod: '', loadPrefix: '' }
        : { engine: name, plugin, vertexType: 'Corner', pos: 'Position', uv: 'Uv', color: 'Color', cornerType: 'Corner', cornerPos: 'Position', cornerColor: 'Color', enginePackage: '', toMethod: '', loadPrefix: '' },
      macros: { vertexFields: xnaFields(pos), vertexFieldsColor: xnaFieldsColor(pos), cornerFieldsColor: xnaFieldsColor('Position'), register },
    };
  };
  return { en: mk('en'), es: mk('es') };
}

// Unity reads the `.shader` files that `yotsuba compile` writes inside `Assets/`, and a `Viewer` component loads them by name.
function unityText() {
  const mk = (lang) => {
    const es = lang === 'es';
    const shaders = es ? 'MisShaders' : 'MyShaders';
    const compile = `yotsuba compile ${shaders}/${shaders}.csproj --target unity --output ../UnityGame/Assets/Shaders`;
    const register = (c) => es
      ? `Ahora ejecútalo. Desde la carpeta \`Tutorial\`, compila:\n\n\`\`\`bash\n${compile}\n\`\`\`\n\nVuelve a Unity, que importa los archivos nuevos al recibir el foco. Selecciona el objeto \`Visor\`, escribe \`${c}\` en el campo **Nombre Shader** del Inspector y pulsa **Play**.`
      : `Now run it. From the \`Tutorial\` folder, compile:\n\n\`\`\`bash\n${compile}\n\`\`\`\n\nGo back to Unity, which imports the new files when it gets the focus. Select the \`Viewer\` object, write \`${c}\` in the **Shader Name** field of the Inspector and press **Play**.`;
    const pos = es ? 'Posicion' : 'Position';
    return {
      vars: { engine: 'Unity', plugin: 'unity', enginePackage: '', toMethod: 'ToUnity', loadPrefix: '', vertexType: es ? 'Vertice' : 'Corner', pos, uv: 'Uv', color: 'Color', cornerType: 'Corner', cornerPos: 'Position', cornerColor: 'Color' },
      macros: { vertexFields: xnaFields(pos), vertexFieldsColor: xnaFieldsColor(pos), cornerFieldsColor: xnaFieldsColor('Position'), register },
    };
  };
  return { en: mk('en'), es: mk('es') };
}

export const ROUTE_TEXT = {
  monogame: xnaText('MonoGame', 'monogame', (c) => `new ${c}().ToMGFX(gl)`, { method: 'ToMGFX', pkg: 'MonoGame.Framework.DesktopGL --version 3.8.6.1', pre: '        MonoGamePlatform gl = MonoGamePlatform.DesktopGL;\n' }),
  kni: xnaText('KNI', 'kni', (c) => `new ${c}().ToKNIWebGL_FX()`, { method: 'ToKNIWebGL_FX', pkg: 'nkast.Kni.Platform.SDL2.GL', pre: '' }),
  fna: xnaText('FNA', 'fna', (c) => `new ${c}().ToFNA_FX()`, { method: 'ToFNA_FX', pkg: 'FNA.SDL3', pre: '' }),
  godot: {
    en: {
      vars: { engine: 'Godot', plugin: 'godot', enginePackage: '', toMethod: 'ToGodotShader', loadPrefix: '', vertexType: 'GodotVertex', pos: 'VERTEX', uv: 'UV', color: 'COLOR' },
      macros: {
        vertexFields: godotFields,
        vertexFieldsColor: godotFields,
        cornerFieldsColor: godotFields,
        register: 'Now run it. In Godot, select the `Viewer` node, write `$1` in the **Shader Name** field of the Inspector and press **Play** (`F5`). The addon translates `MyShaders` first, and then the window opens.',
      },
    },
    es: {
      vars: { engine: 'Godot', plugin: 'godot', enginePackage: '', toMethod: 'ToGodotShader', loadPrefix: '', vertexType: 'VerticeGodot', pos: 'VERTEX', uv: 'UV', color: 'COLOR', cornerType: 'GodotVertex', cornerPos: 'VERTEX', cornerColor: 'COLOR' },
      macros: {
        vertexFields: godotFields,
        vertexFieldsColor: godotFields,
        cornerFieldsColor: godotFields,
        register: 'Ahora ejecútalo. En Godot, selecciona el nodo `Visor`, escribe `$1` en el campo **Nombre Shader** del Inspector y pulsa **Play** (`F5`). El addon traduce primero `MisShaders` y después se abre la ventana.',
      },
    },
  },
  unity: unityText(),
  raylib: fileText('raylib-cs', [{ label: 'raylib-cs', target: 'glsl:330' }]),
  silknet: fileText('Silk.NET', [
    { label: 'OpenGL', target: 'glsl:330' },
    { label: 'OpenGL ES', target: 'gles:300' },
    { label: 'Vulkan', target: 'spirv' },
    { label: 'WebGPU', target: 'wgsl' },
  ]),
};

// `{{shaderAttrs}}`: the attribute lines above the shader class, per route. [ShaderTargets] does not choose what the compiler writes:
// it tells the analyzer which graphics APIs the engine really runs the shader on, so it reports what one of them lacks.
const SHADER_ATTRS = {
  monogame: '[ShaderTargets(Target.DirectX_90c | Target.OpenGL_20)]',
  kni: '[ShaderTargets(Target.DirectX_90c | Target.OpenGL_20 | Target.OpenGLES_20)]',
  fna: '[ShaderTargets(Target.DirectX_90c)]',
  godot: '[ShaderTargets(Target.Vulkan_13 | Target.OpenGL_33)]\n[ShaderEngines(GameEngine.Godot)]',
  unity: '[ShaderTargets(Target.DirectX_11 | Target.Metal_2 | Target.Vulkan_13)]',
  raylib: '[ShaderTargets(Target.OpenGL_33)]',
  silknet: '[ShaderTargets(Target.OpenGL_33 | Target.OpenGLES_30 | Target.Vulkan_13 | Target.WebGpu)]',
};
for (const [id, attrs] of Object.entries(SHADER_ATTRS)) for (const lang of ['en', 'es']) Object.assign(ROUTE_TEXT[id][lang].vars, { shaderAttrs: attrs, route: id });

// Source languages shown as banners on the home page, stacked in this order. Each has its own colours (c1 bright, c2 mid,
// c3 deep) and an `example`: the shader drawn on the left side. The left side has two panes, chosen with the squares:
// the first shows only the language name, the second only the example. `links`: for each section the chapter (slug)
// written for this language; a section with no entry opens the section index. The copy lives in UI.<lang>.banners.<id>.
export const SOURCE_LANGUAGES = [
  /* The C# panel is hidden: the engines are now buttons of the Get Started card, and Quick setup is at the top of the home page.
     To show it again, remove this comment.
  {
    id: 'csharp', name: 'C#', c1: '#b98cff', c2: '#6b3fc4', c3: '#1e0f47', links: {},
    // button inside the card, under the text: the guide that does not depend on an engine
    quick: ['quick-setup'],
    example: `public class BasicColorShader
{
    [ShaderStage(Stage.Vertex)]
    public VertexOutput Vertex(VertexInput input)
    {
        var output = new VertexOutput();
        output.Position = new Vector4(
            input.Position.X, input.Position.Y, 0f, 1f);
        output.Color = input.Color;
        return output;
    }

    [ShaderStage(Stage.Fragment)]
    public Vector4 Fragment(VertexOutput input)
        => input.Color;
}`,
  },
  */
  {
    id: 'custom', name: 'Engine', c1: '#5eead4', c2: '#0f766e', c3: '#042f2e', links: {},
    // buttons of this banner (instead of the engines): graphics APIs, each opening its own chapter of the Custom engine section
    buttons: [
      { name: 'OpenGL', logo: 'opengl.svg', wide: true, page: ['custom-engine', 'opengl'] },
      { name: 'Direct3D', logo: 'directx.svg', wide: true, page: ['custom-engine', 'direct3d'] },
      { name: 'Vulkan', logo: 'vulkan.svg', wide: true, page: ['custom-engine', 'vulkan'] },
      { name: 'Metal', logo: 'metal.svg', page: ['custom-engine', 'metal'] },
      { name: 'WebGL', logo: 'webgl.svg', wide: true, page: ['custom-engine', 'webgl'] },
      { name: 'WebGPU', logo: 'webgpu.svg', page: ['custom-engine', 'webgpu'] },
      { name: 'CUDA', logo: 'cuda.svg', wide: true, page: ['custom-engine', 'cuda'] },
    ],
    example: `yotsuba compile Game.Shaders.csproj \\
  --target spirv --target glsl \\
  --target hlsl --target msl \\
  --output shaders

byte[] spirv = File.ReadAllBytes(
    "shaders/Game/Sweep.spv");`,
  },
];

export const UI = {
  en: {
    siteName: 'Yotsuba Shader',
    siteTag: 'Learn',
    homeTitle: 'Learn Yotsuba Shader',
    homeLead: 'Write shaders in C#, from your first color to the complete image of a game.',
    homePath: 'See the five tutorials',
    pathTitle: 'Your learning path',
    pathLead: 'Five tutorials, in order. Each one uses what you learned in the previous one.',
    pathCan: 'At the end you will be able to',
    pathStart: 'Start',
    pathGo: 'Continue',
    pathPick: 'Choose your engine',
    donate: 'Donate',
    donateWhy: 'Help improve the tutorials and the development of Yotsuba Shader.',
    pathDone: (a, b) => `${a} of ${b} chapters read`,
    path: {
      'get-started': { can: 'Write a shader from scratch, move it with time and see it in your engine.' },
      advanced: { can: 'Turn an idea of yours into a formula and apply it to a 3D model.' },
      expert: { can: 'Explain how any effect is made, choose the right technique and make it fast.' },
      production: { can: 'Join all the passes of a game: materials, light, final image and a special attack.' },
      blender: { can: 'Model and paint your own objects, places and characters, and bring them to life with your shaders.' },
    },
    homeProject: 'Take it to your project',
    homeProjectLead: 'Choose your graphics API.',
    homeLookup: 'Look things up',
    wallAll: 'See the hundred examples',
    loopsPause: 'Pause the videos',
    loopsPlay: 'Play the videos',
    bannerLabel: 'Source languages',
    bannerKicker: 'Tutorial',
    bannerDots: 'Choose a source language',
    quickSetup: 'Quick setup',
    bannerStart: (n) => `Start with ${n}`,
    examplesLabel: (n) => `${n}: what to show`,
    paneLogo: 'Language',
    paneExample: 'Example shader',
    bannerSlide: (i, n) => `${i} of ${n}`,
    banners: {
      custom: { title: 'Implement in your own engine', text: 'Compile the shaders in your build and load them in your renderer. The same C# shader comes out as SPIR-V, GLSL, HLSL, Metal, WGSL and CUDA, with the locations and bindings you write. Pick your graphics API:' },
      csharp: { title: 'Get Started', text: 'Learn from scratch how to write shaders in C# and see them run. The tutorial has one guide for each engine: MonoGame, KNI, FNA, Godot, Unity, raylib-cs and Silk.NET. The chapters and the shaders are the same; only the window, the project and the commands change. Pick your engine:' },
    },
    sections: {
      'custom-engine': { title: 'Implement in your own engine', short: 'Custom engine', blurb: 'Embed the compiler and the runtime contract in an engine you control.' },
      engines: { title: 'Use it in existing engines', short: 'Engines', blurb: 'Step-by-step integration for the engines your team already uses.' },
      examples: { title: 'Shader examples', short: 'Examples', blurb: 'One hundred effects for 3D models, each with a tutorial that explains the shader line by line.' },
      'get-started': { title: 'Get Started', short: 'Get Started', blurb: 'Learn from scratch how to create shaders with Yotsuba Shader.' },
      advanced: { title: 'Advanced shaders', short: 'Advanced', blurb: '3D models, several textures and mathematics: learn to reason and to create your own effects.' },
      expert: { title: 'Expert shaders', short: 'Expert', blurb: 'Distances, compute shaders, shadows, fluids and optimization: understand any effect and make it fast.' },
      production: { title: 'Production shaders', short: 'Production', blurb: 'Light, characters, worlds and final image: build the complete look of a game and take it to your engine.' },
      blender: { title: 'Blender and Shaders', short: 'Blender', blurb: 'From the first cube to characters and creatures: make your own models and unlock them with your own shaders.' },
      reference: { title: 'Documentation', short: 'Documentation', blurb: 'Language, attributes, compiler and backends, in detail.' },
      'quick-setup': { title: 'Quick setup', short: 'Quick setup', blurb: 'Install the compiler and compile a test shader.' },
      api: { title: 'API Reference', short: 'API', blurb: 'Every attribute of the five syntaxes, the CLI commands and the compiler library.' },
    },
    route: 'Route',
    routeNotice: (n) => `Last time you chose the ${n} route. See this page in that route`,
    routePick: 'Choose your route',
    chapters: (n) => `${n} ${n === 1 ? 'chapter' : 'chapters'}`,
    minutes: (n) => `${n} min`,
    minRead: (n) => `${n} min read`,
    open: 'Open',
    enginesRowLabel: 'Supported engines',
    onThisPage: 'On this page',
    chaptersLabel: 'Chapters',
    prev: 'Previous',
    next: 'Next',
    search: 'Search',
    searchPlaceholder: 'Search the documentation',
    noResults: 'No results for',
    language: 'Language',
    theme: 'Theme',
    themes: { auto: 'Auto', light: 'Light', dark: 'Dark' },
    codeStyle: 'Code style',
    copy: 'Copy',
    copied: 'Copied',
    video: 'Video', videoSubtitles: 'English', videoMin: (n) => `${n} min`,
    listen: 'Play', listenPause: 'Pause', listenResume: 'Resume', listenLoading: 'Loading…', listenTitle: 'Play this page', listenError: 'Audio unavailable',
    stageLabel: 'Visual guide for the narration', stageClose: 'Close the visual guide', stageMenu: 'Chapters', stageSeek: 'Jump to this part',
    linkHere: 'Link to this section',
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    planned: 'Planned',
    planNote: 'This chapter describes planned behavior that is not implemented yet.',
    edit: 'Edit this page',
    progress: 'Viewed',
    notFound: 'Page not found',
    notFoundText: 'The page you are looking for does not exist or has moved.',
    backHome: 'Back to home',
    mcp: 'MCP',
    mcpTitle: 'MCP server for AI assistants',
    mainSite: 'Main site',
    footer: 'Yotsuba Shader. Documentation is written in Markdown.',
    trademarks: 'Engine and graphics API names belong to their respective owners.',
    callouts: { NOTE: 'Note', TIP: 'Tip', WARNING: 'Warning', IMPORTANT: 'Important', PLANNED: 'Planned' },
  },
  es: {
    siteName: 'Yotsuba Shader',
    siteTag: 'Aprende',
    homeTitle: 'Aprende Yotsuba Shader',
    homeLead: 'Escribe shaders en C#, desde tu primer color hasta la imagen completa de un juego.',
    homePath: 'Ver los cinco tutoriales',
    pathTitle: 'Tu ruta de aprendizaje',
    pathLead: 'Cinco tutoriales, en orden. Cada uno usa lo que aprendiste en el anterior.',
    pathCan: 'Al terminar vas a poder',
    pathStart: 'Empezar',
    pathGo: 'Continuar',
    pathPick: 'Elige tu engine',
    donate: 'Donar',
    donateWhy: 'Ayuda a mejorar los tutoriales y el desarrollo de Yotsuba Shader.',
    pathDone: (a, b) => `${a} de ${b} capítulos leídos`,
    path: {
      'get-started': { can: 'Escribir un shader desde cero, moverlo con el tiempo y verlo en tu engine.' },
      advanced: { can: 'Convertir una idea tuya en una fórmula y aplicarla a un modelo 3D.' },
      expert: { can: 'Explicar cómo está hecho cualquier efecto, elegir la técnica adecuada y hacer que sea rápido.' },
      production: { can: 'Unir todos los pases de un juego: materiales, luz, imagen final y un ataque especial.' },
      blender: { can: 'Modelar y pintar tus propios objetos, lugares y personajes, y darles vida con tus shaders.' },
    },
    homeProject: 'Llévalo a tu proyecto',
    homeProjectLead: 'Elige tu API gráfica.',
    homeLookup: 'Guías y referencia',
    wallAll: 'Ver los cien ejemplos',
    loopsPause: 'Pausar los vídeos',
    loopsPlay: 'Reproducir los vídeos',
    bannerLabel: 'Lenguajes de origen',
    bannerKicker: 'Tutorial',
    bannerDots: 'Elige un lenguaje de origen',
    quickSetup: 'Configuración rápida',
    bannerStart: (n) => `Empezar con ${n}`,
    examplesLabel: (n) => `${n}: qué mostrar`,
    paneLogo: 'Lenguaje',
    paneExample: 'Shader de ejemplo',
    bannerSlide: (i, n) => `${i} de ${n}`,
    banners: {
      custom: { title: 'Implementar en tu propio motor', text: 'Compila los shaders en tu build y cárgalos en tu renderer. El mismo shader de C# sale como SPIR-V, GLSL, HLSL, Metal, WGSL y CUDA, con las ubicaciones y los bindings que escribes. Elige tu API gráfica:' },
      csharp: { title: 'Get Started', text: 'Aprende desde cero a escribir shaders en C# y verlos funcionar. El tutorial tiene una guía para cada engine: MonoGame, KNI, FNA, Godot, Unity, raylib-cs y Silk.NET. Los capítulos y los shaders son los mismos; solo cambian la ventana, el proyecto y los comandos. Elige tu engine:' },
    },
    sections: {
      'custom-engine': { title: 'Implementar en tu propio motor', short: 'Motor propio', blurb: 'Integra el compilador y el contrato de ejecución en un motor que controlas.' },
      engines: { title: 'Usar en engines existentes', short: 'Engines', blurb: 'Integración paso a paso para los engines que tu equipo ya usa.' },
      examples: { title: 'Ejemplos de shaders', short: 'Ejemplos', blurb: 'Cien efectos para modelos 3D, cada uno con un tutorial que explica el shader línea por línea.' },
      'get-started': { title: 'Get Started', short: 'Get Started', blurb: 'Aprende desde cero a crear shaders con Yotsuba Shader.' },
      advanced: { title: 'Shaders avanzados', short: 'Avanzado', blurb: 'Modelos 3D, varias texturas y matemáticas: aprende a razonar y a crear tus propios efectos.' },
      expert: { title: 'Shaders expertos', short: 'Experto', blurb: 'Distancias, compute shaders, sombras, fluidos y optimización: entiende cualquier efecto y hazlo rápido.' },
      production: { title: 'Shaders de producción', short: 'Producción', blurb: 'Luz, personajes, mundos e imagen final: construye el aspecto completo de un juego y llévalo a tu motor.' },
      blender: { title: 'Blender y Shaders', short: 'Blender', blurb: 'Desde el primer cubo hasta personajes y criaturas: haz tus propios modelos y desbloquéalos con tus propios shaders.' },
      reference: { title: 'Documentación', short: 'Documentación', blurb: 'Lenguaje, atributos, compilador y backends, en detalle.' },
      'quick-setup': { title: 'Configuración rápida', short: 'Configuración rápida', blurb: 'Instala el compilador y compila un shader de prueba.' },
      api: { title: 'Referencia de la API', short: 'API', blurb: 'Cada atributo de las cinco sintaxis, los comandos de la CLI y la librería del compilador.' },
    },
    route: 'Ruta',
    routeNotice: (n) => `La última vez elegiste la ruta ${n}. Ver esta página en esa ruta`,
    routePick: 'Elige tu ruta',
    chapters: (n) => `${n} ${n === 1 ? 'capítulo' : 'capítulos'}`,
    minutes: (n) => `${n} min`,
    minRead: (n) => `${n} min de lectura`,
    open: 'Abrir',
    enginesRowLabel: 'Engines compatibles',
    onThisPage: 'En esta página',
    chaptersLabel: 'Capítulos',
    prev: 'Anterior',
    next: 'Siguiente',
    search: 'Buscar',
    searchPlaceholder: 'Buscar en la documentación',
    noResults: 'Sin resultados para',
    language: 'Idioma',
    theme: 'Tema',
    themes: { auto: 'Automático', light: 'Claro', dark: 'Oscuro' },
    codeStyle: 'Estilo de código',
    copy: 'Copiar',
    copied: 'Copiado',
    video: 'Video', videoSubtitles: 'Español', videoMin: (n) => `${n} min`,
    listen: 'Reproducir', listenPause: 'Pausar', listenResume: 'Continuar', listenLoading: 'Cargando…', listenTitle: 'Reproducir esta página', listenError: 'Audio no disponible',
    stageLabel: 'Guía visual de la narración', stageClose: 'Cerrar la guía visual', stageMenu: 'Capítulos', stageSeek: 'Ir a esta parte',
    linkHere: 'Enlace a esta sección',
    skip: 'Saltar al contenido',
    menu: 'Menú',
    close: 'Cerrar',
    planned: 'Planificado',
    planNote: 'Este capítulo describe comportamiento planificado que todavía no está implementado.',
    edit: 'Editar esta página',
    progress: 'Vistos',
    notFound: 'Página no encontrada',
    notFoundText: 'La página que buscas no existe o se ha movido.',
    backHome: 'Volver al inicio',
    mcp: 'MCP',
    mcpTitle: 'Servidor MCP para asistentes de IA',
    mainSite: 'Web principal',
    footer: 'Yotsuba Shader. La documentación está escrita en Markdown.',
    trademarks: 'Los nombres de engines y APIs gráficas pertenecen a sus respectivos propietarios.',
    callouts: { NOTE: 'Nota', TIP: 'Consejo', WARNING: 'Aviso', IMPORTANT: 'Importante', PLANNED: 'Planificado' },
  },
};
