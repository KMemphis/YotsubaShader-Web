import { icon, code, styleTabs, cardLink } from '../components.mjs';
import { STYLE_TRIANGLE } from '../snippets.mjs';
import { SITE } from '../site.mjs';
import { flowDiagram } from '../diagram.mjs';
import { releasesSection } from '../releases.mjs';
import { heroLive } from '../hero-live.mjs';

const home = {
  path: '/',
  section: 'home',
  title: 'Yotsuba Shader',
  fullTitle: 'Yotsuba Shader - Write shaders in C#',
  description:
    'Yotsuba Shader is a shader framework and compiler for C#. Write shaders with the types from your own project and external libraries, and compile for the backend you choose.',
  scripts: ['/js/live-hero.js'],
  body: `
<section class="hero hero--film">
  <div class="container">
    <div class="hero-intro">
      <div class="hero-copy">
        <p class="eyebrow">C# AS A SHADER LANGUAGE</p>
        <h1 class="h-xl">Write Shaders in C#.</h1>
        <p class="lead"><span class="lead-u">Yotsuba Shader is an SDK for writing shaders in C#.</span> It covers Vertex, Fragment and Compute declarations, and the connected compiler emits SPIR-V plus backend source for the supported shader subset. Geometry, Hull, Domain and Ray Tracing are planned.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/playground/">Try Playground ${icon('arrow-right')}</a>
          <a class="btn btn-secondary" href="__LEARN__/">Write your first shader</a>
        </div>
      </div>
      ${heroLive()}
    </div>
  </div>
  <hr class="hero-rule">
</section>

<section class="studio-cta" aria-labelledby="studio-cta-title">
  <div class="container">
    <div class="studio-cta-card">
      <div class="studio-cta-copy">
        <h2 class="h-lg" id="studio-cta-title">Still too complicated? <span class="studio-cta-grad">Try YotsubaShader AI Studio.</span></h2>
        <p>Upload your model, describe the effect you want and let the AI write the shader for you.</p>
        <a class="btn btn-primary" href="https://studio.yotsubashader.com">Open AI Studio ${icon('arrow-right')}</a>
      </div>
      <div class="studio-cta-art" aria-hidden="true">
        ${['tigre-espectral', 'pulpo', 'esfera-armilar'].map((name) => `<img src="/img/studio/${name}.webp" alt="" width="360" height="480" loading="lazy">`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="section engines-home" id="engines" aria-labelledby="engines-home-title">
  <div class="container">
    <div class="center">
      <p class="eyebrow">ENGINES AND FRAMEWORKS</p>
      <h2 class="h-lg" id="engines-home-title">Write the shader once. Use it in your engine.</h2>
      <p class="lead">Guides and reference for MonoGame, KNI, FNA, Godot, Unity, raylib-cs and Silk.NET. Unreal and Stride are planned.</p>
    </div>
    <ul class="engine-strip">
      ${[['monogame', 'MonoGame', 'png'], ['kni', 'KNI', 'png'], ['fna', 'FNA', 'png'], ['godot', 'Godot', 'svg'], ['unity', 'Unity', 'svg'], ['raylib', 'raylib-cs', 'png'], ['silknet', 'Silk.NET', 'svg'], ['unreal', 'Unreal', 'svg', true], ['stride', 'Stride', 'png', true]].map(([id, name, ext, planned]) => planned
        ? `<li class="engine-planned"><div><img src="/img/engines/${id}.${ext}" alt="" width="48" height="48"><span>${name}</span></div></li>`
        : `<li><a href="__LEARN__/engines/${id}-reference/">${ext ? `<img src="/img/engines/${id}.${ext}" alt="" width="48" height="48">` : ''}<span>${name}</span></a></li>`).join('')}
    </ul>
    <p class="lead center mt-24">Or compile it for your own engine, for the graphics API you use.</p>
    <ul class="engine-strip engine-strip--apis">
      ${[['opengl', 'OpenGL'], ['direct3d', 'Direct3D'], ['vulkan', 'Vulkan'], ['metal', 'Metal'], ['webgl', 'WebGL'], ['webgpu', 'WebGPU'], ['cuda', 'CUDA']].map(([page, name]) => `<li><a href="__LEARN__/custom-engine/${page}/"><img src="/img/apis/${{ direct3d: 'directx' }[page] ?? page}.svg" alt="" height="32"><span>${name}</span></a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="section stages-home" id="shader-stages" aria-labelledby="stages-home-title">
  <div class="container">
    <div class="center stages-home-header">
      <p class="eyebrow">SHADER STAGES</p>
      <h2 class="h-lg" id="stages-home-title">The pipeline today. The stages coming next.</h2>
      <p class="lead">Yotsuba Shader is an SDK for authoring shaders in C#. Vertex, Fragment and Compute are declared and compile through the supported frontend and SPIR-V path. Geometry, Hull and Domain are planned for March 2027.</p>
    </div>
    <div class="stages-timeline">
      <article class="stages-timeline-item stages-timeline-item--now">
        <div class="stages-timeline-copy">
          <p class="stages-timeline-date">Now · Supported path</p>
          <h3><span lang="en">Vertex</span>, <span lang="en">Fragment</span>, <span lang="en">Compute</span></h3>
          <p>These entry points can compile through the supported C# shader subset and emit the available backend formats.</p>
        </div>
        <figure class="stages-timeline-media">
          <img src="/img/stages/rasterization.svg" alt="A triangle being rasterized into a grid of pixels" width="450" height="450" loading="lazy">
          <figcaption>Rasterization diagram by Wojciech Mula, via <a href="https://commons.wikimedia.org/wiki/File:Rasterisation-triangle_example.svg" target="_blank" rel="noopener">Wikimedia Commons</a> · Public domain</figcaption>
        </figure>
      </article>
      <article class="stages-timeline-item stages-timeline-item--roadmap">
        <div class="stages-timeline-copy">
          <p class="stages-timeline-date">March 2027</p>
          <h3><span lang="en">Geometry</span>, <span lang="en">Hull</span>, <span lang="en">Domain</span></h3>
          <p>Planned support for geometry processing and GPU tessellation.</p>
        </div>
        <figure class="stages-timeline-media">
          <img src="/img/stages/tessellation.svg" alt="A tessellation pipeline turning a cube into a smooth shaded sphere" width="351" height="214" loading="lazy">
          <figcaption>Tessellation diagram by Romainbehar and Mark Viking, via <a href="https://commons.wikimedia.org/wiki/File:Tesselation_pipeline.svg" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></figcaption>
        </figure>
      </article>
      <article class="stages-timeline-item stages-timeline-item--ray">
        <div class="stages-timeline-copy">
          <p class="stages-timeline-date">October 2027</p>
          <h3>4. Ray tracing pipeline</h3>
          <p>Planned support for the programmable stages that make ray tracing extensible.</p>
          <ul class="stages-timeline-stage-list">
            <li>Ray Generation</li>
            <li>Intersection</li>
            <li>Any-Hit</li>
            <li>Closest-Hit</li>
            <li>Miss</li>
            <li>Callable</li>
          </ul>
        </div>
        <figure class="stages-timeline-media">
          <img src="/img/stages/ray-tracing.svg" alt="Rays traveling from a camera to a scene object and a light source" width="875" height="582" loading="lazy">
          <figcaption>Ray-tracing diagram by Henrik, via <a href="https://commons.wikimedia.org/wiki/File:Ray_trace_diagram.svg" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></figcaption>
        </figure>
      </article>
    </div>
  </div>
</section>

<section class="section section--rule" id="shader-vocabularies">
  <div class="container">
    <div class="center" style="margin-bottom:36px">
      <p class="eyebrow">FIVE C# SYNTAX LIBRARIES</p>
      <h2 class="h-lg">Use the shader-language vocabulary you already know.</h2>
      <p class="lead">Yotsuba Shader includes five C# libraries that reproduce the vocabulary of HLSL, GLSL, MSL, SPIR-V and WGSL. Use the familiar names for attributes, types and resources; the compiler resolves them to the same semantic model and lowers supported declarations to the available outputs. WGSL is also one of the output formats.</p>
    </div>
    ${styleTabs(STYLE_TRIANGLE)}
    <p class="center"><a class="link-more" href="__LEARN__/reference/">Choosing a syntax ${icon('chevron-right')}</a></p>
  </div>
</section>

<section class="section section--rule" id="shared-types">
  <div class="container feature feature--rev">
    <div>
      <p class="eyebrow">CPU + GPU</p>
      <h2 class="h-lg">Use your own types. Bring your own libraries.</h2>
      <p>Your shaders are part of your C# project, so they share its types. Mark the vectors, matrices and textures you already have with an attribute and they become native GPU types, with no parallel set of shader-only structs to keep in sync.</p>
      <ul class="checks">
        <li>${icon('check')}<span>Map your project's CPU types to native GPU types with attributes</span></li>
        <li>${icon('check')}<span>Build shaders on external libraries and NuGet packages</span></li>
        <li>${icon('check')}<span>One codebase for CPU and GPU: the same types on both sides</span></li>
      </ul>
      <p class="mt-24"><a class="link-more" href="__LEARN__/get-started/">Reusing your types and libraries ${icon('chevron-right')}</a></p>
    </div>
    <div>${code('csharp', `// Your own type, as a GPU vector
[Vector]
public struct Vector3
{
    [VectorComponent(0)] public float X;
    [VectorComponent(1)] public float Y;
    [VectorComponent(2)] public float Z;
}

// ...and used directly by a shader
[ShaderStage(Stage.Vertex)]
public VertexOutput Vertex(
    Vector3 position) { /* ... */ }`, 'Types.cs')}</div>
  </div>
</section>

<section class="section section--rule" id="compile-formats">
  <div class="container">
    <div class="center">
      <h2 class="h-lg">Write shaders once. Compile to multiple formats.</h2>
      <p class="lead">The current CLI turns one supported C# shader into SPIR-V, HLSL, GLSL, GLSL ES, MSL, WGSL and C++. The <code>compile</code> command writes target files to an output directory, while <code>add</code> writes a readable <code>YotsubaShader.g.cs</code> accessor file beside the project. Add a language version after the name, like <code>--target glsl:430</code>, when a driver needs it.</p>
    </div>
    ${flowDiagram()}
    <p class="center mt-24"><a class="link-more" href="__LEARN__/reference/compile/">Explore the current compilation status ${icon('chevron-right')}</a></p>
  </div>
</section>

<section class="section section--rule" id="project-targets">
  <div class="container feature">
    <div>
      <h2 class="h-lg">Generate accessors from the <code>.csproj</code>.</h2>
      <p>A project build can invoke the CLI <code>add</code> command and generate <code>YotsubaShader.g.cs</code> beside the project. The file contains the compiled SPIR-V bytes and readable HLSL, GLSL, GLSL ES, MSL and, if you ask for it with <code>--target wgsl</code>, WGSL accessors for each discovered shader stage.</p>
      <p class="mt-24"><a class="link-more" href="__LEARN__/reference/compile/">Read the current build workflow ${icon('chevron-right')}</a></p>
    </div>
    <div>${code('xml', `<Target Name="GenerateYotsubaShaderAccessors"
        AfterTargets="Build">
  <Exec Command="dotnet run --project Core/YotsubaShader.Compiler.CLI/YotsubaShader.Compiler.CLI.csproj -- add $(MSBuildProjectFullPath) --target spirv" />
</Target>`, 'YourProject.csproj')}</div>
  </div>
</section>

<section class="section section--rule" id="ide-diagnostics">
  <div class="container feature feature--stack">
    <div>
      <h2 class="h-lg">Catch shader errors while you code.</h2>
      <p>The playground exposes C# diagnostics and shader discovery today. Shader-specific IDE diagnostics and per-backend compatibility analysis are planned.</p>
      <p>Inputs, outputs, resources, locations, bindings and stages are already declared explicitly with attributes. Those declarations are the foundation for reporting incompatible functions and interface mistakes before a shader reaches the GPU.</p>
      <ul class="checks">
        <li>${icon('check')}<span>Locations and built-in values on every stage boundary</span></li>
        <li>${icon('check')}<span>Uniforms, storage buffers, textures and samplers with explicit bindings</span></li>
        <li>${icon('check')}<span>Planned compatibility checks for each selected backend</span></li>
      </ul>
      <p class="mt-24"><a class="link-more" href="__LEARN__/reference/compile/">Read the current validation status ${icon('chevron-right')}</a></p>
    </div>
    <div class="feature-shots">
      <figure class="feature-shot feature-shot--code"><img src="/img/diagnostics-code.webp" alt="A C# shader struct with a built-in declared twice: SV_Position and SV_POSITION, with the second one underlined as an error" width="466" height="352" loading="lazy"></figure>
      <figure class="feature-shot"><img src="/img/diagnostics-errors.webp" alt="Two YS0204 errors in the IDE: Position appears more than once as output of Vs, and FragCoord appears more than once as input of Fs. Each built-in is declared only once per stage." width="1452" height="312" loading="lazy"></figure>
    </div>
  </div>
</section>

<section class="section section--rule" id="shader-targets">
  <div class="container feature feature--stack">
    <div>
      <h2 class="h-lg">Choose the graphics APIs your shader must run on.</h2>
      <p>List the APIs you ship to with <code>[ShaderTargets]</code>. The IDE and the build check the shader against all of them and report what one of them is missing.</p>
      <p class="mt-24"><a class="link-more" href="__LEARN__/reference/targets/">Read how [ShaderTargets] works ${icon('chevron-right')}</a></p>
    </div>
    <div class="feature-shots">
      <figure class="feature-shot feature-shot--tall"><img src="/img/targets-code.webp" alt="A shader class with ShaderTargets for Vulkan 1.1 to 1.4, OpenGL 4.3, OpenGL ES 3.1, Direct3D 11 and 12, Metal and WebGPU, and a double variable underlined as an error" width="1096" height="810" loading="lazy"></figure>
      <figure class="feature-shot"><img src="/img/targets-error.webp" alt="YS0701: 'double' is not available in all graphics APIs. Optional in Vulkan 1.1 to 1.4 and Direct3D 11 and 12; missing in OpenGL ES 3.1, Metal 1 to 4 and WebGPU 1.0." width="1908" height="146" loading="lazy"></figure>
    </div>
  </div>
</section>

<section class="section section--rule">
  <div class="container">
    <div class="center" style="margin-bottom:36px">
      <h2 class="h-lg">Everything a shader needs, in C#.</h2>
    </div>
    <div class="grid grid-4">
      ${cardLink({ href: '__LEARN__/get-started/', icon: 'layers', title: 'Stages', body: 'Vertex, fragment and compute entry points with [ShaderStage].' })}
      ${cardLink({ href: '__LEARN__/get-started/', icon: 'list', title: 'Interfaces', body: 'Locations and built-in values across stage boundaries.' })}
      ${cardLink({ href: '__LEARN__/get-started/', icon: 'box', title: 'Resources', body: 'Uniforms, storage buffers, textures and samplers.' })}
      ${cardLink({ href: '__LEARN__/get-started/', icon: 'code', title: 'Native types', body: 'Scalars, vectors, matrices, arrays and structs.' })}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="banner">
      <h2>A portable shader library ecosystem for your framework or engine.</h2>
      <p>Shaders are ordinary C#, so a shader library is just a .NET library. Reuse your own types, use libraries from others, and share yours as a package on <a href="https://www.nuget.org/" rel="noopener">NuGet</a>, like any other C# code.</p>
      <code class="banner-code"><span class="tok-k">dotnet</span> add package Acme.Shaders.Lighting</code>
      <a class="link-more" href="__LEARN__/">Get started ${icon('chevron-right')}</a>
    </div>
  </div>
</section>

<section class="section sponsors-home section--rule" aria-labelledby="sponsors-home-title">
  <div class="container">
    <div class="center sponsors-home-header">
      <p class="eyebrow"><span lang="en">SPONSORS</span></p>
      <h2 class="h-lg" id="sponsors-home-title">Sponsors help decide what comes next.</h2>
      <p class="lead">Yotsuba Shader is free for everyone. Sponsorship pays for the time that keeps it maintained, and gives you a say in where that time goes.</p>
    </div>
    <div class="grid grid-4 sponsors-home-grid">
      <article class="card sponsor-home-card">
        <div class="sponsor-home-media"><img src="/img/sponsors/roadmap.webp" alt="" width="960" height="540" loading="lazy"></div>
        <div class="sponsor-home-copy">
          <h3 class="card-title">Shape the roadmap</h3>
          <p class="card-body">Vote on which backend or integration comes next, and send feature ideas to <a href="mailto:sponsor-roadmap@yotsubashader.com">sponsor-roadmap@yotsubashader.com</a>. Every $50/month gives you 1 request per year.</p>
        </div>
      </article>
      <article class="card sponsor-home-card">
        <div class="sponsor-home-media"><img src="/img/sponsors/devlog.webp" alt="" width="960" height="540" loading="lazy"></div>
        <div class="sponsor-home-copy">
          <h3 class="card-title">Follow the work</h3>
          <p class="card-body">Get the sponsors-only devlog and a private channel to talk to me directly.</p>
        </div>
      </article>
      <article class="card sponsor-home-card">
        <div class="sponsor-home-media"><img src="/img/sponsors/visibility.webp" alt="" width="960" height="540" loading="lazy"></div>
        <div class="sponsor-home-copy">
          <h3 class="card-title">Get visibility</h3>
          <p class="card-body">Your name, link or logo on the Sponsors page, the README and the website, plus a mention in major release announcements.</p>
        </div>
      </article>
      <article class="card sponsor-home-card">
        <div class="sponsor-home-media"><img src="/img/sponsors/engine-integration.webp" alt="" width="960" height="540" loading="lazy"></div>
        <div class="sponsor-home-copy">
          <h3 class="card-title">Build it into your engine</h3>
          <p class="card-body">Partners get a dedicated integration session to bring Yotsuba Shader into their environment.</p>
        </div>
      </article>
    </div>
    <p class="sponsors-home-note">Sponsoring never unlocks features or changes the license. Everyone gets the same code.</p>
    <div class="sponsors-home-actions">
      <a class="btn btn-primary" href="https://github.com/sponsors/KMemphis" target="_blank" rel="noopener">Become a sponsor ${icon('external')}</a>
      <a class="btn btn-secondary" href="/donations/">See all tiers</a>
    </div>
  </div>
</section>

<section class="cta">
  <div class="container">
    <h2 class="h-lg">Ready to write your first shader?</h2>
    <p class="lead" style="margin:16px auto 0">Build the repository, read the walkthrough, and see how a C# class becomes a shader stage.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="__LEARN__/">Your first shader ${icon('arrow-right')}</a>
      <a class="btn btn-secondary" href="${SITE.repo}" rel="noopener">${icon('github')} View on GitHub</a>
    </div>
  </div>
</section>`,
};

/* ------------------------------------------------------------ What's New */
const whatsNew = {
  path: '/whats-new/',
  section: 'home',
  title: "What's New",
  description: 'The latest updates to the Yotsuba Shader framework, compiler and related technologies.',
  body: `
<section class="hero hero--compact">
  <div class="container">
    <h1 class="h-xl">What’s new in Yotsuba Shader</h1>
    <p class="lead">Explore the latest updates in the language, the compiler and related technologies.</p>
  </div>
  <hr class="hero-rule">
</section>

${releasesSection(`<div class="panel">
      <h2 class="h-md" style="margin-bottom:10px">Get every change</h2>
      <p class="card-body" style="margin:0 0 20px">Leave your email and you will get a note when there is a new release or a notable change. Nothing else. The emails are sent by follow.it, your address is used only for these updates, and you can unsubscribe at any time.</p>
      <form class="sub-form" id="sub-form" action="${SITE.subscribeAction}" method="post" target="_blank">
        <label class="sub-label" for="sub-email">Email</label>
        <input id="sub-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com">
        <button class="btn btn-primary" type="submit">Subscribe</button>
      </form>
      <p class="don-note">No email? Follow the changes with a feed reader: <a href="${SITE.feedReleases}" rel="noopener">releases (Atom)</a> · <a href="${SITE.feedCommits}" rel="noopener">every change (Atom)</a>. On GitHub you can also choose Watch → Custom → Releases.</p>
    </div>`)}
`,
};

/* ------------------------------------------------------------ Showcases */
const showcases = {
  path: '/showcases/',
  section: 'home',
  title: 'Showcases',
  description: 'Projects built with Yotsuba Shader.',
  scripts: ['/js/showcases.js'],
  body: `
<section class="hero hero--compact">
  <div class="container">
    <h1 class="h-xl">Showcases</h1>
    <p class="lead">Projects built with Yotsuba Shader.</p>
  </div>
  <hr class="hero-rule">
</section>
<section class="section">
  <div class="container">
    <div class="grid grid-3">
      <div class="panel">
        <div class="thumb">
          <iframe src="https://karinyrachell13-jpg.github.io/Battleship/" title="Battleship" width="1280" height="800" loading="lazy" tabindex="-1" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer"></iframe>
          <a class="thumb-link" href="https://karinyrachell13-jpg.github.io/Battleship/" target="_blank" rel="noopener" aria-label="Battleship"></a>
        </div>
        <h2 class="h-md" style="font-size:20px;margin-bottom:10px">Battleship</h2>
        <p class="card-body">A complete game that runs on 76 shaders written in C# with Yotsuba Shader.</p>
        <p class="mt-24"><a class="link-more" href="https://karinyrachell13-jpg.github.io/Battleship/" target="_blank" rel="noopener">Play Battleship ${icon('chevron-right')}</a></p>
      </div>
    </div>
    <p class="mt-24">Want to add yours? Send the request to <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
  </div>
</section>`,
};

export default [home, whatsNew, showcases];
