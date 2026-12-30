---
title: Prepara tu proyecto
summary: Instala lo necesario y crea el proyecto donde vivirán tus shaders.
order: 3
---

> [!SCENE] intro

En este capítulo no vas a escribir ningún shader todavía. Vas a dejar lista la carpeta de trabajo, para que en los capítulos siguientes solo tengas que preocuparte por el código.

Todos los shaders del tutorial los vas a escribir en una librería de C#. Los vas a ver funcionar con {{engine}}.

Cuando termines el tutorial, vas a usar esa misma librería en tu juego de {{engine}}. El último capítulo, [¿Y ahora qué?](next-steps.md), tiene los pasos para conectarla.

> [!SCENE] need

## Lo que necesitas

- **El SDK de .NET 10 o más nuevo.** Para saber cuál tienes, abre una terminal y escribe `dotnet --version`. Si te sale un número menor que 10, descarga el nuevo desde [dotnet.microsoft.com](https://dotnet.microsoft.com/download).

  Ojo con un detalle: el SDK es el programa que compila, y no tiene por qué ser de la misma versión que tu proyecto. Por eso más abajo creamos los proyectos con `-f net8.0`: el SDK 10 sabe compilarlos igual. Si tu juego usa otra versión, no pasa nada.
- **Un editor de C#.** El que ya uses: Rider, Visual Studio o Visual Studio Code. (En la ruta de Godot puedes usar el propio Godot, mira el paso 7.)
:::godot
- **Godot 4.4 o más nuevo.** Descárgalo en [godotengine.org](https://godotengine.org/download). Sirven las dos versiones: la estándar (GDScript) y la **.NET** (C#). Lo usarás desde el paso 5 de este capítulo, y también es donde escribirás tus shaders: el addon de Yotsuba Shader le agrega un editor de C#.
:::

:::unity
- **Unity 6 o más nuevo**, instalado desde [Unity Hub](https://unity.com/download). Lo usarás desde el paso 5.
- **Rider**, el IDE de JetBrains, para escribir los shaders y los scripts de esta ruta. También sirven Visual Studio y Visual Studio Code.
:::

> [!SCENE] tree

## Cómo va a quedar la carpeta

Al terminar este capítulo tendrás esto:

```text
Tutorial/
├── MisShaders/       una librería de C# normal: aquí escribes los shaders
└── Probar/           un programa de consola para usar los shaders ya compilados
```

Mira que `MisShaders` es una librería de C# como cualquier otra. Eso es lo bueno de escribir shaders en C#: un proyecto de shaders es simplemente un proyecto de .NET. Esta es la librería que después vas a llevar a tu Game Engine.

`Probar` solo existe para ver el resultado mientras aprendes. Cuando uses los shaders en tu juego, su lugar lo ocupa el proyecto de tu juego.

> [!SCENE] install

## 1. Crea la carpeta e instala el compilador

### Con el Hub (recomendado)

El Yotsuba Shader Hub instala el compilador y el plugin de tu motor en unos clics, y comprueba que todo quede en su sitio. No necesitas escribir ningún comando.

Descarga el instalador de tu sistema y ábrelo:

| Sistema | Archivo |
| --- | --- |
| Windows (la mayoría de los equipos) | [Yotsuba-Shader-Hub-win-x64.exe](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-win-x64.exe) |
| Windows con procesador ARM | [Yotsuba-Shader-Hub-win-arm64.exe](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-win-arm64.exe) |
| macOS con Apple Silicon | [Yotsuba-Shader-Hub-osx-arm64.pkg](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-osx-arm64.pkg) |
| macOS con Intel | [Yotsuba-Shader-Hub-osx-x64.pkg](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-osx-x64.pkg) |
| Linux x64 | [Yotsuba-Shader-Hub-linux-x64.AppImage](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-linux-x64.AppImage) |
| Linux ARM | [Yotsuba-Shader-Hub-linux-arm64.AppImage](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-linux-arm64.AppImage) |

Los enlaces descargan siempre la versión más reciente. En Linux, dale permiso de ejecución al archivo antes de abrirlo.

Usa el instalador, no el zip portable. Si macOS o Windows avisan de que viene de un desarrollador no identificado, ábrelo igualmente: en macOS, clic derecho sobre la app y **Abrir**; en Windows, **Más información** y luego **Ejecutar de todas formas**.

El Hub se abre en la pantalla **Install**. Lee la primera página, que además te dice si el SDK de .NET y el compilador ya están en tu equipo, pulsa **Continue**, acepta la licencia y vuelve a pulsar **Continue**.

![Primera página del Hub: el SDK de .NET está encontrado y el compilador aún no está instalado](../../assets/get-started/hub/welcome.jpg)

En **Components**, el compilador siempre está marcado. Debajo, elige el plugin de tu motor:

:::monogame
Marca **MonoGame**.

![Components con solo MonoGame marcado en Engine plugins](../../assets/get-started/hub/components-monogame.jpg)
:::

:::kni
Marca **KNI**.

![Components con solo KNI marcado en Engine plugins](../../assets/get-started/hub/components-kni.jpg)
:::

:::fna
Marca **FNA**.

![Components con solo FNA marcado en Engine plugins](../../assets/get-started/hub/components-fna.jpg)
:::

:::godot
Marca **Godot**.

![Components con solo Godot marcado en Engine plugins](../../assets/get-started/hub/components-godot.jpg)
:::

:::unity
No marques ningún plugin: en esta ruta, `yotsuba` descarga el plugin de Unity la primera vez que compilas con `--target unity`.

![Components con solo el compilador y ningún plugin de motor marcado](../../assets/get-started/hub/components-compiler.jpg)
:::

:::raylib silknet
{{engine}} no necesita plugin: deja sin marcar todas las casillas de **Engine plugins** y quédate solo con el compilador.

![Components con solo el compilador y ningún plugin de motor marcado](../../assets/get-started/hub/components-compiler.jpg)
:::

Pulsa **Continue** dos veces (la página Location solo dice dónde se guardan los plugins), revisa la lista de **Ready to install** y pulsa **Install**. El Hub ejecuta `dotnet tool update` para el compilador y `yotsuba plugin install` para el plugin, y va mostrando la salida. Las capturas de abajo instalan MonoGame; con otro motor verás su nombre en su lugar.

![La página Installing: el compilador ya está listo y el plugin se está descargando de NuGet](../../assets/get-started/hub/installing.jpg)

Cuando la página diga **All set**, pulsa **Done**. La página **Plugins** del Hub muestra lo que está instalado y si está al día.

![La página Plugins del Hub con MonoGame instalado y al día](../../assets/get-started/hub/plugins.jpg)

Desde ahora, desde cualquier carpeta, al compilador se le llama con `yotsuba`. Si el Hub falla en algún paso, lo marca en el registro y puedes volver a intentarlo; si sigue fallando, usa la CLI de abajo.
### Crea la carpeta

```bash
mkdir Tutorial
```

```bash
cd Tutorial
```

### Si no puedes usar el Hub: instala la CLI

```bash
dotnet tool install --global YotsubaShader.Compiler.CLI
```

El comando descarga el compilador de Yotsuba Shader desde NuGet y lo instala como herramienta de todo tu equipo, no solo de esta carpeta. Desde ahora, desde cualquier carpeta, al compilador se le llama con `yotsuba`.

> [!NOTE]
> Si la terminal dice que no encuentra `yotsuba` justo después de instalar, ciérrala y abre una nueva. La terminal lee la lista de herramientas cuando arranca.

> [!SCENE] project

## 2. Crea el proyecto de shaders

Desde la carpeta `Tutorial`:

```bash
dotnet new classlib -n MisShaders -f net8.0
```

La plantilla crea un archivo `Class1.cs` que no vas a usar. Bórralo.

Ahora dile al proyecto que va a usar Yotsuba Shader. Es esta referencia:

```bash
dotnet add MisShaders package YotsubaShader.GlslSyntax
```

Con esa línea te llegan dos cosas:

| Paquete | Qué te da |
| --- | --- |
| `YotsubaShader.GlslSyntax` | Los nombres con los que vas a escribir: `vec4`, `[location]`, `sin`, `texture`... |
| `YotsubaShader.Language` | Lo básico: `[ShaderStage]`, con lo que marcas qué método es un shader. |

`YotsubaShader.Language` no la añades tú. `GlslSyntax` ya la usa por dentro, y cuando un paquete usa otro, NuGet te trae los dos.

Añade también el analizador, que muestra los errores del shader en tu editor y en `dotnet build`:

```bash
dotnet add MisShaders package YotsubaShader.IDE.Analyzer
```

> [!SCENE] styles

> [!NOTE]
> `GlslSyntax` es uno de los cinco "estilos" que trae Yotsuba Shader. Usa los mismos nombres que GLSL, el lenguaje de shaders que más vas a encontrar en tutoriales de internet. Si vienes de HLSL, Metal, Vulkan o WGSL, hay un estilo para cada uno, y el resultado es el mismo. Lo verás en [Otros estilos de escritura](how-it-works.md). En este tutorial usamos GLSL de principio a fin.

> [!SCENE] tryit

## 3. Crea el programa para probar

```bash
dotnet new console -n Probar -f net8.0
```

```bash
dotnet add Probar reference MisShaders/MisShaders.csproj
```

`Probar` es un programa de consola cualquiera. Representa a "tu juego" o "tu aplicación": el programa que va a pedir los shaders ya compilados. Lo usaremos para ver lo que produce el compilador.

> [!SCENE] build

## 4. Comprueba que todo compila

```bash
dotnet build Probar
```

Si al final ves `Build succeeded`, ya está todo listo. Aún no hay ningún shader, pero las referencias están bien puestas.

:::godot
> [!SCENE] g_project

## 5. Crea el proyecto de Godot

> [!NOTE]
> Usa Godot **en inglés** (es el idioma por defecto) y así los nombres de los menús coinciden con las capturas y con la documentación oficial. En las capturas los nodos se llaman `Viewer` y `Screen`; en el texto los llamamos `Visor` y `Pantalla`, y tú puedes ponerles los nombres que prefieras mientras el script los use igual.

Crea una carpeta vacía llamada `GodotGame` **dentro** de tu carpeta `Tutorial`. Abre Godot, pulsa **Create** y rellena la ventana así:

![La ventana Create New Project de Godot: nombre GodotGame, ruta terminada en Tutorial/GodotGame, el mensaje "The project folder exists and is empty" y el renderizador Forward+](../../assets/get-started/godot/en/crear-proyecto.jpg)

- **Project Name:** `GodotGame`.
- **Project Path:** la ruta completa de esa carpeta vacía. Godot lo confirma con "The project folder exists and is empty". Deja **Create Folder** apagado, porque la carpeta ya existe.
- **Renderer:** Forward+ está bien.

Pulsa **Create**. El editor se abre con un proyecto vacío:

![El editor de Godot recién creado el proyecto: sin escena y con el panel FileSystem que solo tiene icon.svg](../../assets/get-started/godot/en/editor-nuevo.jpg)

```text
Tutorial/
├── MisShaders/       tus shaders
├── Probar/           la consola que creaste en el paso 3
└── GodotGame/        nuevo: el proyecto de Godot
```

Va **dentro** de `Tutorial` a propósito, para que todo quede junto y funcionen las rutas relativas que usarás más adelante (`../GodotGame/...`).

> [!NOTE]
> Las dos versiones de Godot sirven: la estándar (GDScript) y la **.NET** (C#). Todos los scripts de esta ruta aparecen en los dos lenguajes, en pestañas. El C# que escribes en `MisShaders` es solo el shader, y Godot nunca lo ejecuta.

> [!SCENE] g_addon

## 6. Instala el addon

Yotsuba Shader tiene un addon para el editor de Godot. Cada vez que pulsas **Play**, le pide a `yotsuba` que traduzca tus shaders a archivos de Godot, así que nunca tienes que ejecutar el comando a mano. El addon viene dentro del paquete NuGet del plugin de Godot. Desde la carpeta `Tutorial`:

```bash tab="macOS / Linux"
curl -L -o godot-addon.zip https://www.nuget.org/api/v2/package/YotsubaShader.Extensions.Godot/1.1.0
unzip -q godot-addon.zip "content/addon/addons/*" -d godot-addon
cp -R godot-addon/content/addon/addons GodotGame/
```

```powershell tab="Windows (PowerShell)"
curl.exe -L -o godot-addon.zip https://www.nuget.org/api/v2/package/YotsubaShader.Extensions.Godot/1.1.0
Expand-Archive godot-addon.zip -DestinationPath godot-addon -Force
Copy-Item -Recurse -Force godot-addon/content/addon/addons GodotGame/
```

`1.1.0` es la versión con la que se escribió este tutorial; instala la misma que tu herramienta `yotsuba` (`dotnet tool list --global` te la muestra). La pestaña Yotsuba, que vas a usar enseguida, viene en el addon desde la versión 0.9.1. En PowerShell hay que escribir `curl.exe`, porque `curl` a secas es otro comando allí.

Godot solo mira sus archivos al arrancar, así que recarga el proyecto (**Project → Reload Current Project**). La carpeta nueva `addons` aparece en el panel FileSystem.

Ahora enciende el addon. Abre **Project → Project Settings → Plugins**. **YotsubaShader** está en la lista, apagado:

![La pestaña Plugins de Project Settings con YotsubaShader en la lista y su casilla Enabled sin marcar](../../assets/get-started/godot/en/plugin-off.jpg)

Marca la casilla **Enabled**:

![La pestaña Plugins con YotsubaShader activado](../../assets/get-started/godot/en/plugin-on.jpg)

Luego abre la pestaña **General**, activa **Advanced Settings** (arriba a la derecha), escribe `yotsuba` en el filtro y elige la sección **Yotsuba Shader**. El campo **Project** está vacío:

![La sección Yotsuba Shader de la pestaña General: Project vacío, Output Dir res://yotsuba_shaders, Shader Type spatial, Command dotnet yotsuba y Regenerate on Run activado](../../assets/get-started/godot/en/ajustes-vacio.jpg)

Rellena `project` con:

```text
../MisShaders/MisShaders.csproj
```

![La misma sección con el campo Project puesto en ../MisShaders/MisShaders.csproj](../../assets/get-started/godot/es/ajustes-lleno.jpg)

La ruta se cuenta desde el proyecto de Godot. Deja el resto como está: `Lsp Command` y `Editor Theme` son para la pestaña Yotsuba que verás a continuación, `Output Dir` es donde van los shaders traducidos, `Shader Type` es `spatial` (para objetos 3D), `Command` es la herramienta y `Regenerate on Run` hace que el addon traduzca cada vez que pulsas Play. Si Godot dice que no encuentra `dotnet` (en macOS, cuando lo abres desde el Dock), escribe la ruta completa de la herramienta en `Command`.

## 7. Escribe tus shaders en la pestaña Yotsuba

Con el addon encendido, Godot tiene una pestaña más junto a **2D**, **3D** y **Script**: **Yotsuba**. Es un editor para el C# de `MisShaders`, dentro del propio Godot, así que no necesitas otro programa para escribir shaders.

![La barra superior del editor de Godot con las pestañas 2D, 3D, Script, Game, Asset Store y Yotsuba](../../assets/get-started/godot/en/pestana-yotsuba.jpg)

Ábrela. Arriba están los botones **Project**, **New file**, **New folder** y **Delete**, el nombre del archivo abierto y el botón **Save**. Debajo, a la izquierda, los archivos de `MisShaders` (el proyecto que pusiste en `project`); a la derecha, el editor con sus números de línea y, debajo, la lista de problemas. Empieza vacío:

![La pestaña Yotsuba sin ningún archivo abierto](../../assets/get-started/godot/es/yotsuba-vacia.jpg)

Para crear un archivo, pulsa **New file**. La pestaña te pide un nombre y pone el archivo en la carpeta del proyecto.

![La pestaña Yotsuba pidiendo el nombre de un archivo nuevo](../../assets/get-started/godot/es/yotsuba-nuevo-archivo.jpg)

En el próximo capítulo vas a crear `Pantalla.cs` y `Degradado.cs` así.

Tres cosas que conviene saber:

- **Save** (el botón, o `Cmd/Ctrl+S`) escribe el archivo en disco. Hasta que guardes, el cambio solo existe en la pestaña.
- **Los errores salen mientras escribes.** La línea con el problema se marca en rojo y cada error aparece en la lista de abajo con su código: `CS...` si es de C# y `YS...` si es una regla de Yotsuba Shader. El contador junto a **Save** los suma.
- **Autocompletado y arreglos rápidos.** Después de un punto, la pestaña sugiere lo que puedes escribir. Si a un tipo le falta su `using`, pon el cursor sobre él y pulsa `Alt+Enter`; la pestaña ofrece el `using` que hay que añadir.

![La pestaña Yotsuba con un error CS0246 en la lista de abajo y el arreglo rápido "using System.Diagnostics;" sobre el código](../../assets/get-started/godot/es/yotsuba-using.jpg)

> [!NOTE]
> La pestaña Yotsuba necesita Godot 4.4 o más nuevo y una herramienta `yotsuba` que tenga el comando `lsp` (la que instalaste en el paso 1 lo tiene). Si el estado dice que no pudo iniciar el servidor de lenguaje, escribe la ruta completa de `yotsuba` en **Lsp Command**, en la misma sección de Project Settings. Es un editor joven: si prefieres, cualquier otro editor de C# (Rider, Visual Studio, VS Code) puede abrir `MisShaders/MisShaders.csproj` y todo lo demás del tutorial funciona igual.
:::

:::unity
> [!SCENE] u_project

## 5. Crea el proyecto de Unity

> [!NOTE]
> Usa el editor de Unity **en inglés** (es el idioma por defecto): así los menús coinciden con este texto, con las capturas y con la documentación oficial.

Abre Unity Hub, entra en **Projects** y pulsa **New project**. Elige la plantilla **3D (Built-In Render Pipeline)**:

![La pantalla New project de Unity Hub con la plantilla 3D (Built-In Render Pipeline) seleccionada](../../assets/get-started/unity/crear-proyecto.jpg)

- **Project name:** `UnityGame`.
- **Location:** tu carpeta `Tutorial`.

La plantilla importa: el plugin genera shaders para el Built-In Render Pipeline, y un proyecto URP o HDRP no los dibuja. Pulsa **Create project**. El editor se abre con una escena vacía:

![El editor de Unity recién creado el proyecto, con Main Camera y Directional Light](../../assets/get-started/unity/editor-nuevo.jpg)

```text
Tutorial/
├── MisShaders/       tus shaders
├── Probar/           la consola que creaste en el paso 3
└── UnityGame/        nuevo: el proyecto de Unity
```

## 6. Configura Rider

En Unity abre **Unity → Settings… → External Tools** (en Windows y Linux, **Edit → Preferences → External Tools**) y elige **Rider** en **External Script Editor**. Desde ese momento, al hacer doble clic en un script de Unity se abre en Rider.

Para los shaders, abre `MisShaders/MisShaders.csproj` en Rider. Es un proyecto de .NET independiente del proyecto de Unity.

> [!SCENE] u_compile

## 7. Cómo llegan los shaders a Unity

En esta ruta no se instala nada dentro de Unity. El compilador escribe los archivos `.shader` en la carpeta `Assets` y Unity los importa:

```bash
yotsuba compile MisShaders/MisShaders.csproj --target unity --output ../UnityGame/Assets/Shaders
```

La ruta de `--output` se cuenta desde la carpeta del `.csproj`. No lo ejecutes todavía: el primer shader se escribe en el capítulo siguiente.
:::

> [!SCENE] cli

## Un atajo para llamar al compilador

El compilador de Yotsuba Shader es un programa de terminal (una CLI). Lo vas a ejecutar así, desde la carpeta `Tutorial`:

```bash
yotsuba add MisShaders/MisShaders.csproj --target spirv
```

No lo ejecutes todavía. Solo fíjate en sus partes:

| Parte | Qué significa |
| --- | --- |
| `yotsuba` | "Ejecuta el compilador". Es el nombre de la herramienta que acabas de instalar. Todo lo que va después son las órdenes para él. |
| `add` | El comando. `add` significa: "compila mis shaders y **añade** el resultado a mi proyecto". |
| `MisShaders/MisShaders.csproj` | El proyecto donde están los shaders. |
| `--target spirv` | Un formato de salida. La CLI pide al menos uno. `spirv` viene dentro de la CLI; los motores (MonoGame, KNI, FNA, Godot) son plugins que añades más adelante como un `--target` más. |

:::raylib silknet
En esta ruta no añadirás ningún plugin: raylib-cs y Silk.NET leen archivos, y los formatos que pides con `--target` (`glsl:330`, `gles:300`, `spirv` y `wgsl`) vienen dentro de la CLI. Los capítulos siguientes muestran el comando de cada uno.
:::

En el siguiente capítulo lo vas a usar de verdad.

Siguiente: [Shader 1: un atardecer](first-shader.md).
