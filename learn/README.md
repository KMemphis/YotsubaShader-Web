# learn.yotsubashader.com

Guides, tutorials and reference for Yotsuba Shader, generated from Markdown. Static output, no dependencies (Node 18+).

```bash
cd Web/learn
npm run dev     # http://localhost:4174, rebuilds on change
npm run build   # writes dist/ ; fails on broken links or missing frontmatter
```

## Sections

Five sections, defined in `site.config.mjs` (`SECTIONS`): `custom-engine`, `engines`, `get-started`, `reference`, `api`.
Each one is a folder `content/<lang>/<section>/` with an `index.md` (the section overview) plus one `.md` per chapter.
Languages: `en` and `es`, mirrored by file name (the language menu keeps you on the same page).

## Writing a chapter

```markdown
---
title: Your first shader
summary: One sentence shown under the title and in search.
order: 2                 # position in the sidebar
status: planned          # optional: shows a "Planned" badge (use it for anything not implemented)
---
```

Supported Markdown: headings (`##`/`###` feed "On this page"), lists, tables, images (`![alt](../../assets/x.png)` with files in `content/assets/`),
links between chapters (`[text](../reference/compile.md#targets)`, validated at build time), fenced code, and callouts:

```markdown
> [!NOTE]  > [!TIP]  > [!WARNING]  > [!IMPORTANT]  > [!PLANNED]
```

**Buttons:** a `buttons` fence with one link per line becomes a row of buttons (links are validated like any other).

````markdown
```buttons
[MonoGame](../engines/monogame.md)
[Unity](../engines/unity.md)
```
````

**Style tabs:** consecutive fences with `style=hlsl|glsl|metal|vulkan|wgsl` become one tab group; the reader's choice is remembered site-wide.

````markdown
```csharp style=hlsl
...
```
```csharp style=glsl
...
```
````

## Sections written once, shown in five styles

`first: 0` in a section of `site.config.mjs` numbers its introduction 0, so the first real chapter is 1 (`expert`, whose text cites chapter numbers).

A section with `styles: true` in `site.config.mjs` (today, `advanced` and `expert`) is written only in the GLSL style. `lib/adv-styles.mjs` makes the HLSL, MSL, WGSL and SPIR-V versions at build time, and the style selector of the page changes all of them together:

- Code blocks and `` `code` `` words change by themselves.
- `⟦fract⟧` is a function name in a title or in plain text.
- `{{hlsl msl: A sentence for these styles.}}` is a text that other styles do not show. Put it at the end of a paragraph: the animations count the sentences.
- In `stage/`, the texts and the code change too. `{ style: { hlsl: 'b0', default: '0' } }` writes one by hand.

Every style has its own audio (`light.spirv.mp3`), only when it says something different. `tts.mjs` reads again only the paragraphs that change and cuts the rest out of the GLSL audio, so generate that one first.

After changing a shader, compile it in the five styles and compare the pictures.

## Routes (one Get Started per engine)

`content/<lang>/get-started/*.md` is a single source rendered once per route: MonoGame (default URLs), `/kni/`, `/fna/`, `/godot/`, `/unity/`, `/raylib/` and `/silknet/`. Routes live in `ROUTES` and `ROUTE_TEXT` in `site.config.mjs`; the engine is resolved in `lib/routes.mjs`.

- `{{var}}` and `{{macro arg}}` insert route text (for example `{{register Colors}}` or `{{vertexType}}`).
- `:::godot ... :::` and `:::xna ... :::` (MonoGame + KNI + FNA) emit a block in that route only. `:::raylib`, `:::silknet` and `:::raylib silknet` do the same for the two file-based routes (raylib-cs and Silk.NET), which read what `yotsuba compile` writes instead of calling a plugin method. Their viewers live in `tutorial-code/Viewer.<api>` (and `Visor.<api>` in Spanish); Silk.NET shows its four graphics APIs as `tab="OpenGL"`, `tab="OpenGL ES"`, `tab="Vulkan"` and `tab="WebGPU"` code tabs.
- Restart `node build.mjs --serve` after editing `site.config.mjs`: it caches modules.
- Unity screenshots go in `content/assets/get-started/unity/` (editor in English) and are shared by both languages.
- Godot screenshots go in `content/assets/get-started/godot/en/` and are shared by the English and Spanish chapters.

## Engines

The engine row on the home page comes from `ENGINES` in `site.config.mjs` and shows names only (no logos). Each engine needs `content/<lang>/engines/<id>.md`.
`engines/<id>.md` for MonoGame, KNI, FNA, Godot, Unity, raylib-cs and Silk.NET are stubs with `redirect: <routeId>`: the sidebar links straight to the Get Started of that engine. The real engine documentation lives in `engines/<id>-reference.md`. The other engine (Stride) is a placeholder marked `status: planned`.

## Documentation (`reference/`)

The Documentation section has exactly eight pages, in English and Spanish: the five syntaxes (`hlsl`, `glsl`, `msl`, `spirv`, `wgsl`), and the three commands of the compiler (`compile`, `add`, `plugins`), plus the `index` hub, plus `targets`, which documents `[ShaderTargets]` and `[ShaderEngines]` (hand-written; its diagnostics output comes from the analyzer, so rerun the sample shaders when messages change). The hub `index` does not link `targets` because its text is voiced; the sidebar does. The main site (`Web/`) has no documentation of its own: it links here with `__LEARN__/reference/...`.

- The five syntax pages are generated: `node tools/gen-syntax-reference.mjs` reads the `YotsubaShader.*Syntax` projects of the compiler repository (the folder that contains `Web/`) and rewrites `content/<lang>/reference/{hlsl,glsl,msl,spirv,wgsl}.md`. Run it when the attributes change and commit the result; building `learn` never needs the compiler repository.
- `compile`, `add` and `plugins` describe the CLI of `Core/YotsubaShader.Compiler.CLI`. Check them against `Program.cs`, `Args.cs` and `PluginCommand.cs` when the CLI changes.

## API Reference (`api/`)

The API Reference section has eight pages, in English and Spanish: `index`, the five syntax APIs (`hlsl`, `glsl`, `msl`, `spirv`, `wgsl`), `cli` (every command of the CLI and what it does) and `compiler` (the `YotsubaShader.Compiler.Library` API), plus `metadata` (`ShaderTargetsAttribute`, `ShaderEnginesAttribute`, `Target` and `GameEngine`).

- The five syntax pages are generated: `node tools/gen-api-reference.mjs` reads `Core/Syntax/YotsubaShader.*Syntax` and rewrites `content/<lang>/api/{hlsl,glsl,msl,spirv,wgsl}.md` with each attribute's declaration, concept, equivalents in the other syntaxes and an example. Run it when the attributes change and commit the result.
- `cli` follows `Program.cs`, `Args.cs` and `PluginCommand.cs`; `compiler` follows `CSharpToSpirvCompiler.cs` and `Plugins/YotsubaShader.Extensions` (`CompiledCode`, `ShaderReflection`, `IShaderTargetBackend`). Check them when those files change.

## Deploy

Published with GitHub Pages at `https://learn.yotsubashader.com`. Pages gives one site per repository and the main site already uses the one of this repo, so `learn` is published from the compiler repo (`KMemphis/YotsubaShader`, workflow `.github/workflows/learn.yml`), which checks out this repo, builds `learn/` and deploys `learn/dist`.

- Setup, once: in the compiler repo, Settings → Pages → Source "GitHub Actions", custom domain `learn.yotsubashader.com`, Enforce HTTPS. In the DNS add a `CNAME` record `learn` → `kmemphis.github.io`.
- If this repo is private, add the secret `WEB_REPO_TOKEN` (read access to this repo) to the compiler repo.
- A push that changes `learn/**` runs `.github/workflows/learn-notify.yml` here, which sends `repository_dispatch` (`learn-updated`) to the compiler repo. It needs the secret `LEARN_DISPATCH_TOKEN` (a token with write access to the compiler repo). Without it, run the workflow by hand (`workflow_dispatch`).
- Manual build: `SITE_URL=https://learn.yotsubashader.com npm run build` (adds absolute `canonical`/`hreflang`, `sitemap.xml`, `robots.txt`).
- Optionally 301 `docs.yotsubashader.com` to `learn.`. Set `SITE.editUrl` in `site.config.mjs` to show an "Edit this page" link.

Paths are root-absolute (`/en/...`), so the site must be served from the root of its own (sub)domain.

## Chapter videos

A chapter shows a video at the top when its frontmatter has `video: <id>` (e.g. `video: ep01`). Each language page only loads the file of its own language,
`videos/<lang>/<id>.mp4` with its `.vtt` subtitles, `.jpg` poster and `.json` (title, minutes). If the file for a language is missing, the page is built without a video.

Publish a rendered episode (from `Web/promo-video`, after rendering `Ep0N-en` and `Ep0N-es` and exporting subtitles with `automation/ep01-export.mjs`):

```bash
node automation/publish-video.mjs ep01 "What is a shader?" en
node automation/publish-video.mjs ep01 "¿Qué es un shader?" es
```

Then add `video: ep01` to the first chapter that video covers, in both languages. The `.mp4` files are git-ignored (too big); deploy them with the site.

## Big files

GitHub Pages gives 1 GB per site, and the videos and the narration are more than that. `lib/media.mjs` says which site serves each file:

- The videos of `advanced`, `expert` and `production`, and the narration of the engine pages of `production`, are in the repo `KMemphis/YotsubaShader.Resources`, not in this one.
- The narration of the other sections, except `get-started`, is published by the main site in `/learn-audio/`.
- `get-started`, and the other code styles of `production`, stay in learn. Pages with the same narration share one file.
- `npm run dev` uses the local files.

After a new video or new narration of those pages, copy them and push that repo first, and this one after:

```bash
node tools/publish-media.mjs <folder of the Resources checkout>
```

## Listen stage (motion graphics while a page is read aloud)

On a wide screen (1100px or more), pressing **Listen** on a page that has a stage folds the chapter list into a three-dot button, hides "On this page",
moves the text to the left half and shows motion graphics on the right half. The stage has no audio or subtitles of its own: everything on it follows
the page's narration (`audio.currentTime`), so pause, a click on a word or a click on the stage's progress bar always shows the right frame.
Below 1100px, or on a page without a stage, Listen works as before.

A stage has two parts:

1. **Cues in the chapter**: one line per scene, placed before the paragraph (or heading) where the scene starts. They only add lines: the text of the
   chapter, and so its audio, does not change.

   ```markdown
   > [!SCENE] cores

   A MacBook Air M5 usually has 10 cores in its CPU. ...
   ```

2. **The scenes**, in `stage/<section>/<page>.mjs` (e.g. `stage/get-started/what-is-a-shader.mjs`), one array for both languages:

   ```js
   export default [
     {
       id: 'cores',
       // phrases of the narration, one per language; items appear when the voice says them
       beats: { ten: { en: '10 cores', es: '10 núcleos' }, gpu: { en: 'A GPU, on the other hand', es: 'Una GPU, en cambio' } },
       items: [
         { k: 'kicker', text: { en: 'Threads at the same time', es: 'Hilos a la vez' } },
         { k: 'cores', cpu: 'ten', gpu: 'gpu' },
         { k: 'text', at: 'gpu+1.5', text: { en: '<b>thousands</b>', es: '<b>miles</b>' } },
       ],
     },
   ];
   ```

   - A scene starts at the first spoken word after its cue and ends where the next scene starts.
   - `at` / `out` / `strike` take a beat name, `'beat+0.5'` (seconds after it) or a number of seconds from the start of the scene.
   - `{ en, es }` becomes the page's language, `{{engine}}` and the other route vars are replaced, and `{ title, code, lang: 'csharp' }` is highlighted
     like the article's code.
   - Item kinds (`k`): `kicker`, `title`, `text`, `word`, `big` (with `count`), `box`, `arrow`, `img`, `logo`, `code` / `term` (types itself from
     `type` at `cps` characters per second, with `hl` line highlights, `marks`, `tags`), `row` (items side by side), `slot` (items on top of each
     other, shown by `at` / `out`) and `morph` (a code block that turns into another: `from`, `to`, `morph` beat, `dur`, `fresh`, `hl`).
   - `gl` is the workhorse: live WebGL2 shaders, written as the GLSL body of `vec4 shade(vec2 uv, float t)` (`uRes` is the tile size, `uTex` the
     texture when the block has `tex: '/path.jpg'` and the tile `tex: true`). `uv.y` grows upwards here, the opposite of the tutorial's `Uv`.
     A block has `tiles: [{ frag, aspect, cap, at, modes: [{ at, frag }], marks }]`, `cols`, `gap`, `radius` and `cls`: `cls: 'window w50'` draws
     an engine window (`title`, `logo`) and `w40` … `w86` set its width. Beware: a local variable called `t` clashes with the `t` parameter.
   - Other kinds: `shader` (older single canvas), `file`, `bytes`, `keys`, `rule`, `list`, `race`, `trip` (the journey of a drawing), the
     diagrams `stack`, `cores`, `array`, `grid`, `pixels`, `fragment`, `stages`, `pipeline`, `tri`, `shapes`, `coords`, `calls`, `transform`, `rgba`,
     `uv`, and `world` scenes (every item has a place, a `cam` moves over them). Their options are in `static/js/stage.js` (`KINDS`).
   - Any item also takes `fx` (`up`, `pop`, `left`, `right`, `fade`), `mark: { at, kind: 'check' | 'x' }` and `strike`.
   - `{ route: { godot: …, default: … } }` picks a value per Get Started route (e.g. Godot's door A). `dense: true` on a scene packs many lines
     (summaries) so they fit.
   - Cues outside `:::xna` / `:::godot` blocks give every route the scene. A chapter whose text differs per route (`visor`, `next-steps`) puts
     route-specific cues inside the blocks (`x_…`, `g_…`): the build keeps only the scenes whose cue is on that route's page.
   - Phrases are matched as whole words, so write them the way they are spoken (inline code is spoken, tables and code blocks are not).

   - **Scenes without cue lines** (sections `advanced` and `expert`): a scene has `from: '#12'` and its beats are `'#12.1'`: block 12 of the narration (the page's
     `data-b`), second sentence. `'#12.1~0.5'` is half way through that sentence and `'#12+0.6'` is 0.6 s after it starts. The numbers belong to the
     narration, so **a change in the text of a chapter means new audio (`node tts.mjs --batch`) and a look at the numbers of its stage**.
   - The kinds in `static/js/stage-3d.js` (loaded only by these pages): `model` (dragon, sword or jar with stacked shaders), `plane`, `graph` (curves
     with a point that reads input and output), `vec` (arrows on a surface), `flow` (boxes and arrows), `rows` (a table that fills in), `dial` and
     `clip` (a Shader Viewer recording). `lib/stage-kit.mjs` has the short helpers: `kick`, `say`, `slot`, `row`, `model`, `chain`, `clip`.
   - `clip('light', [['#19', 'choose'], …])` ties a sentence to an action of the recording. The seconds of every action are in `lib/clips.json` (`lib/clips-expert.json` for `expert`, where the helper is `see('particles', …)`), so
     a new recording needs its new times there. An item's `dur` is the length of its fade in; a recording's length is `len`.

The build fails if a cue has no scene. A beat phrase that is not in the narration is reported in the browser console when Listen starts.
The stage only appears on pages whose audio is up to date (the same rule as the Listen button).

## Quick setup (`content/<lang>/quick-setup/index.md`)

The guide that does not depend on an engine. Its section is `hidden` in `SECTIONS`: it is not in the top bar nor in the home cards, and it is reached from the button of the Get Started banner (`quick` in `SOURCE_LANGUAGES`).

## Diagnostics (`reference/diagnostics*.md`, `reference/validate-*.md`)

Every error and warning of the analyzer is documented in English and Spanish, separated by validation target: `validate-vulkan`, `validate-opengl`, `validate-opengles`, `validate-direct3d`, `validate-metal` and `validate-webgpu` (what each version of that graphics API has, its limits, and the exact message each diagnostic gives), plus `diagnostics` (index) and one `diagnostics-<area>` page per rule area (types, entry points, interface, resources, methods, C# without a translation, use per stage, portability).

Nothing in them is written by hand. They are generated from the analyzer itself, so rerun both steps whenever a rule, a message or an API profile changes, and commit the result:

```bash
YOTSUBA_DOCS_JSON=/some/folder dotnet test Core/Analyzers/YotsubaShader.IDE.Analyzer.Tests --filter Export_the_documentation_data   # in the compiler repository
node tools/gen-diagnostics-reference.mjs /some/folder
```

The examples come from `RuleTests.Cases` (one shader per rule) and `DocsExportTests.Examples` (one per portability case). A rule that has no case in `RuleTests` is listed without an example.
