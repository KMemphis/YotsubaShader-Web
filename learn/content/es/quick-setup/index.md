---
title: Configuración rápida
summary: Instala el compilador, crea un proyecto de shaders y compila un shader de prueba. No necesitas ningún engine.
order: 0
---

Esta guía te lleva desde una carpeta vacía hasta un shader compilado. No depende de ningún engine de videojuegos: al final eliges el tutorial del tuyo.

## 1. Qué necesitas

- **El SDK de .NET 10 o superior.** Escribe `dotnet --version` en una terminal. Si el número es menor que 10, descarga uno más nuevo en [dotnet.microsoft.com](https://dotnet.microsoft.com/download).
- **Un editor de código.** Rider, Visual Studio o Visual Studio Code.

## 2. Instala el compilador

El compilador es un programa de línea de comandos llamado `yotsuba`. Instálalo con .NET:

```bash
dotnet tool install --global YotsubaShader.Compiler.CLI
```

Comprueba que la terminal lo encuentra:

```bash
yotsuba --version
```

Si la terminal dice que no encuentra `yotsuba`, ciérrala y abre una nueva.

> [!TIP]
> También puedes instalarlo con el Yotsuba Shader Hub, una aplicación con instalador para macOS, Windows y Linux. Descárgalo de la [última versión publicada](https://github.com/KMemphis/YotsubaShader/releases/latest).

## 3. Crea el proyecto

Los shaders se escriben en una biblioteca de clases de C# normal:

```bash
mkdir QuickSetup
```

```bash
cd QuickSetup
```

```bash
dotnet new classlib -n MisShaders -f net8.0
```

La plantilla crea un archivo `Class1.cs` que no necesitas: bórralo. Después añade los dos paquetes:

```bash
dotnet add MisShaders package YotsubaShader.GlslSyntax
```

```bash
dotnet add MisShaders package YotsubaShader.IDE.Analyzer
```

| Paquete | Para qué sirve |
| --- | --- |
| `YotsubaShader.GlslSyntax` | Los tipos y atributos con los que escribes el shader: `vec4`, `[location]`, `[gl_Position]`. |
| `YotsubaShader.IDE.Analyzer` | Muestra los errores del shader en tu editor y en `dotnet build`. |

Esta guía usa el estilo GLSL. También existen los estilos HLSL, Metal, Vulkan y WGSL, explicados en [Otros estilos de escritura](../get-started/how-it-works.md).

## 4. Escribe un shader de prueba

Crea el archivo `MisShaders/Degradado.cs`:

```csharp title="MisShaders/Degradado.cs"
using YotsubaShader.Compiler.Metadata;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MisShaders;

public struct Vertice
{
    [location(0)] public vec2 Posicion;
    [location(1)] public vec2 Uv;
}

public struct SalidaVertex
{
    [gl_Position] public vec4 Posicion;
    [location(0)] public vec2 Uv;
}

public struct EntradaFragment
{
    [location(0)] public vec2 Uv;
}

[ShaderTargets(Target.Vulkan_13 | Target.OpenGL_33 | Target.DirectX_11 | Target.Metal_2 | Target.WebGpu)]
public class Degradado
{
    [ShaderStage(Stage.Vertex)]
    public SalidaVertex VertexShader(Vertice entrada)
    {
        SalidaVertex salida;
        salida.Posicion = new vec4(entrada.Posicion.X, entrada.Posicion.Y, 0f, 1f);
        salida.Uv = entrada.Uv;
        return salida;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 FragmentShader(EntradaFragment entrada)
    {
        return new vec4(entrada.Uv.X, entrada.Uv.Y, 0.5f, 1f);
    }
}
```

El shader tiene dos métodos, cada uno marcado con `[ShaderStage]`:

- `VertexShader` se ejecuta una vez por vértice. Devuelve la posición del vértice y entrega sus coordenadas `Uv`.
- `FragmentShader` se ejecuta una vez por píxel. Devuelve el color: el rojo crece con `Uv.X`, el verde crece con `Uv.Y` y el azul es siempre `0.5`.

[Cómo se construye un shader](../get-started/how-a-shader-is-built.md) explica cada parte con detalle.

## 5. Compila a archivos con compile

`compile` escribe uno o varios archivos por cada shader. Úsalo cuando el programa que carga los shaders no está escrito en C#, o cuando quieras leer el resultado.

Desde la carpeta `QuickSetup`:

```bash
yotsuba compile MisShaders/MisShaders.csproj --target spirv --target glsl --target hlsl --target msl --target wgsl --output out
```

La carpeta de `--output` se cuenta desde la carpeta del `.csproj`:

```text
MisShaders/out/MisShaders/
├── Degradado.Fragment.glsl
├── Degradado.Fragment.hlsl
├── Degradado.Fragment.msl
├── Degradado.Vertex.glsl
├── Degradado.Vertex.hlsl
├── Degradado.Vertex.msl
├── Degradado.spv
└── Degradado.wgsl
```

SPIR-V y WGSL guardan las dos etapas en un solo archivo. GLSL, HLSL y Metal escriben un archivo por etapa.

## 6. Compila dentro de tu programa con add

`add` escribe el resultado en un archivo de C#, `YotsubaShader.g.cs`, dentro del proyecto de shaders. Cada clase de shader recibe métodos que devuelven el shader compilado.

```bash
yotsuba add MisShaders/MisShaders.csproj --target spirv
```

Para probarlo, crea un programa de consola que use la biblioteca:

```bash
dotnet new console -n Prueba -f net8.0
```

```bash
dotnet add Prueba reference MisShaders/MisShaders.csproj
```

Sustituye el contenido de `Prueba/Program.cs`:

```csharp title="Prueba/Program.cs"
using YotsubaShader;
using YotsubaShader.Language;

var degradado = new MisShaders.Degradado();

byte[] spirv = degradado.ToSpirV();
Console.WriteLine($"SPIR-V: {spirv.Length} bytes");
Console.WriteLine(degradado.ToGlsl(Stage.Fragment));
```

```bash
dotnet run --project Prueba
```

La terminal muestra el tamaño del SPIR-V y después el GLSL del fragment shader, que empieza por `#version 450`.

| Método | Devuelve | Para |
| --- | --- | --- |
| `ToSpirV()` | `byte[]` | Vulkan |
| `ToGlsl(Stage)` | `string` | OpenGL |
| `ToGlslEs(Stage)` | `string` | OpenGL ES y WebGL |
| `ToHlsl(Stage)` | `string` | DirectX |
| `ToMSL(Stage)` | `string` | Metal |
| `ToWgsl()` | `string` | WebGPU. Solo con `--target wgsl`. |

Vuelve a ejecutar `add` cada vez que cambies un shader. [El comando add](../reference/add.md#ejecutarlo-en-cada-build) explica cómo ejecutarlo de forma automática en cada build.

## 7. Shader targets

`--target` elige el formato que se genera. Puedes repetirlo.

| `--target` | Genera |
| --- | --- |
| `spirv` | SPIR-V, para Vulkan |
| `glsl` | GLSL, para OpenGL |
| `gles` | GLSL ES, para móvil y web |
| `hlsl` | HLSL, para DirectX |
| `msl` | Metal Shading Language |
| `wgsl` | WGSL, para WebGPU |
| `cpp` | C++ |
| `monogame`, `kni`, `fna`, `godot`, `unity`, `cuda` | El formato de ese engine o plataforma. Cada uno es un plugin que `yotsuba` descarga la primera vez que lo pides. |

Para elegir la versión del lenguaje, escríbela después de dos puntos: `--target glsl:330` o `--target spirv:1.3`. La lista completa está en [el comando compile](../reference/compile.md#versiones-del-lenguaje).

## 8. Validaciones

`--target` decide qué se genera. `[ShaderTargets]`, la línea que está encima de la clase `Degradado`, decide qué se comprueba: indicas las APIs gráficas en las que tu shader debe funcionar, y recibes un error cuando usas algo que una de ellas no tiene.

Pruébalo. Cambia el `return` de `FragmentShader` por estas dos líneas:

```csharp
double rojo = entrada.Uv.X;
return new vec4((float)rojo, entrada.Uv.Y, 0.5f, 1f);
```

```bash
dotnet build MisShaders
```

El build falla con un error como este (en un sistema en español, el texto sale traducido):

```text
error YS0701: 'double' is not available in all graphics APIs: Vulkan 1.3: optional (shaderFloat64); OpenGL 3.3: needs ARB_gpu_shader_fp64 (offered by most drivers, not macOS); Direct3D 11: optional (D3D11_FEATURE_DOUBLES); Metal 2: MSL has no double; WebGPU 1.0: does not exist in WGSL. Affects: Vulkan 1.3, OpenGL 3.3, Direct3D 11, Metal 2, WebGPU 1.0.
```

`compile` y `add` informan del mismo error y terminan con el código de salida `1`. Restaura la línea original antes de seguir.

[APIs gráficas y engines](../reference/targets.md) explica cada valor de `Target`, y [Diagnósticos](../reference/diagnostics.md) recoge todos los errores y avisos.

## 9. Elige tu tutorial

Ya sabes escribir y compilar un shader. Para dibujarlo en pantalla, continúa con el tutorial de tu engine o framework:

| Tutorial | Qué usas |
| --- | --- |
| [MonoGame](/es/get-started/) | MonoGame DesktopGL |
| [KNI](/es/get-started/kni/) | KNI con SDL2 y OpenGL |
| [FNA](/es/get-started/fna/) | FNA con SDL3 |
| [Godot](/es/get-started/godot/) | Godot 4, con GDScript o C# |
| [Unity](/es/get-started/unity/) | Unity 6, Built-In Render Pipeline |
| [raylib-cs](/es/get-started/raylib/) | raylib-cs con OpenGL 3.3 |
| [Silk.NET](/es/get-started/silknet/) | OpenGL, OpenGL ES, Vulkan o WebGPU |

Si tienes tu propio motor, lee [Implementar en tu propio motor](../custom-engine/index.md).
