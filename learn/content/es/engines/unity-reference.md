---
title: Referencia de Unity
summary: "Unity: el comando de compilación, el archivo que genera, los datos de vértice, los uniforms, las texturas y cómo cargar el shader."
order: 12
---

Unity lee shaders escritos en ShaderLab, en archivos `.shader`, y compute shaders en archivos `.compute`. El plugin `unity` de Yotsuba Shader genera esos dos archivos a partir de tu shader de C#. No hay que instalar ningún paquete dentro de Unity: el archivo se escribe en `Assets/` y Unity lo importa. Para el recorrido paso a paso, usa la ruta de Unity de [Get Started](../get-started/index.md).

## Datos generales

| | |
| --- | --- |
| Plugin y destino | `unity` (`--target unity`) |
| Salida | `<Clase>.shader` (vertex y fragment) o `<Clase>.compute` (compute), en una carpeta con el nombre del namespace |
| Nombre del shader en Unity | El namespace y la clase separados por `/`, por ejemplo `MyShaders/Sweep` |
| Método generado (`add`) | `ToUnity(UnityShader)`, devuelve un `string` (`ShaderLab` o `Compute`) |
| Nombres de uniforms | `<Campo>_<Miembro>`, por ejemplo `Time_Seconds` |
| Render pipeline | Built-In |
| Probado con | Unity 6.7 LTS (6000.7.1f1) en macOS |

## Compilar

```bash
yotsuba compile MyShaders/MyShaders.csproj --target unity --output ../UnityGame/Assets/Shaders
```

La ruta de `--output` se cuenta desde la carpeta del `.csproj`. La primera vez, la CLI descarga el plugin `YotsubaShader.Extensions.Unity` desde NuGet. Repite el comando cada vez que cambies un shader; Unity vuelve a importar el archivo cuando su ventana recibe el foco.

## El shader

Los datos de vértice se declaran con `[location(n)]`. Este shader dibuja una franja de luz que cruza la pantalla según un uniform de tiempo:

```csharp
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public struct Corner
{
    [location(0)] public vec2 Position;
    [location(1)] public vec2 Uv;
}

public struct Pixel
{
    [gl_Position] public vec4 Position;
    [location(0)] public vec2 Uv;
}

public struct PixelIn
{
    [location(0)] public vec2 Uv;
}

public struct Stopwatch
{
    public float Seconds;
}

public class Sweep
{
    [uniform, layout(0, 0)]
    public Stopwatch Time;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Corner corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.Position.X, corner.Position.Y, 0f, 1f);
        pixel.Uv = corner.Uv;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float distance = pixel.Uv.X - Time.Seconds * 0.5f;
        if (distance < 0f)
        {
            distance = -distance;
        }

        float brightness = 1f - distance * 5f;
        if (brightness < 0f)
        {
            brightness = 0f;
        }

        return new vec4(brightness, brightness * 0.5f, 0.15f + 0.35f * pixel.Uv.Y, 1f);
    }
}
```

## Qué se genera

El archivo `Sweep.shader` tiene esta estructura:

```shaderlab
Shader "MyShaders/Sweep"
{
  Properties
  {
      Time_Seconds ("Seconds", Float) = 0
  }
  SubShader
  {
      Tags { "RenderType"="Opaque" "Queue"="Geometry" }
      Pass
      {
          Tags { "LightMode"="Always" }
          CGPROGRAM
          #pragma vertex Vertex
          #pragma fragment Fragment
          #pragma target 5.0
          // ... el código HLSL de tus dos métodos
          ENDCG
      }
  }
}
```

- Cada miembro de un uniform se convierte en una entrada de `Properties`, así que aparece en el Inspector del material.
- `Vertex` y `Fragment` conservan su nombre y deben llamarse de forma distinta.
- La posición que devuelves está en **clip space** (`-1` a `1`). Unity **no** le aplica las matrices de modelo, vista y proyección; pásalas como uniforms `float4` si las necesitas.
- El shader usa `CGPROGRAM` y la etiqueta `LightMode = Always`, que pertenecen al Built-In Render Pipeline. URP y HDRP no ejecutan pasadas con esa etiqueta.
- El archivo no declara `Cull Off`: una malla que se vea por detrás necesita sus triángulos en los dos sentidos.

## Datos de vértice

El número de `[location(n)]` se convierte en la semántica `TEXCOORDn` de HLSL. En Unity, `TEXCOORD0` es el canal UV 0 de la malla, `TEXCOORD1` el canal UV 1, y así sucesivamente. Por eso el struct de arriba recibe la posición con `mesh.SetUVs(0, ...)` y la `Uv` con `mesh.SetUVs(1, ...)`.

Si escribes el shader con la sintaxis HLSL, las semánticas que declares (`[POSITION]`, `[TEXCOORD(0)]`) se conservan, y `[POSITION]` recibe los vértices de la malla.

## Uniforms

Un struct `[uniform]` produce una propiedad por miembro, con el nombre `<Campo>_<Miembro>`: `public Stopwatch Time;` con `Seconds` es `Time_Seconds`. Se asigna con `material.SetFloat("Time_Seconds", valor)`.

| Tipo en C# | Propiedad de Unity | Se asigna con |
| --- | --- | --- |
| `float` | `Float` | `SetFloat` |
| `int` | `Integer` | `SetInteger` |
| `vec2`, `vec3`, `vec4` | `Vector` (`Color` si el nombre contiene `Color`) | `SetVector` o `SetColor` |

Las matrices y los arreglos no se pueden declarar como propiedades: el compilador termina con un error. Para una matriz, declara cuatro miembros `vec4` y multiplica en el shader.

## Texturas

El plugin necesita que la textura y el sampler se declaren por separado, con los tipos de la sintaxis HLSL. Un `sampler2D` de GLSL produce el error `IR/HLSL texture mismatch`.

```csharp
using YotsubaShader.HlslSyntax.Resources.Types;
using YotsubaShader.HlslSyntax.Types;
using static YotsubaShader.HlslSyntax.Methods.Intrinsic;

[layout(0, 1)]
public Texture2D Photo;

[layout(0, 2)]
public SamplerState sampler_Photo;

// dentro del fragment
float4 color = Photo.Sample(sampler_Photo, new float2(u, v));
```

El nombre `sampler_` seguido del nombre de la textura es obligatorio: así Unity aplica al sampler el filtrado y la repetición configurados en la imagen. Asigna la textura con `material.SetTexture("Photo", imagen)`. Unity numera las filas de una textura desde abajo; si tu shader cuenta `Uv.Y` desde arriba, invierte la imagen como hace el visor del tutorial.

## Compute shaders

Un método `[ShaderStage(Stage.Compute)]` produce `<Clase>.compute`, con `#pragma kernel <método>` y `#pragma target 5.0`. Cárgalo como `ComputeShader` y obtén el kernel con `FindKernel`.

## Cargarlo en Unity

```csharp
var material = new Material(Shader.Find("MyShaders/Sweep"));
GetComponent<MeshRenderer>().sharedMaterial = material;
// en cada fotograma
material.SetFloat("Time_Seconds", Time.time);
```

`Shader.Find` encuentra cualquier shader del proyecto dentro del editor. En una versión publicada, Unity solo incluye los shaders que algún material o escena usa: crea un material con el shader, o añádelo en **Project Settings → Graphics → Always Included Shaders**.

El visor completo está en el [capítulo del visor](../get-started/visor.md) de la ruta de Unity.

## Si algo falla

| Qué ves | Qué significa | Qué hacer |
| --- | --- | --- |
| El objeto se ve de color magenta | Unity no pudo compilar el shader. | Selecciona el archivo `.shader` y lee el error en el Inspector o en la Console. |
| No se dibuja nada | El proyecto usa URP o HDRP, o la malla no lleva los canales UV. | Usa un proyecto Built-In y revisa los `SetUVs`. |
| `IR/HLSL texture mismatch` | El shader declara un `sampler2D` de GLSL. | Declara `Texture2D` y `SamplerState`. |
| La imagen se ve invertida en vertical | Unity cuenta las filas de la textura desde abajo. | Invierte la textura antes de entregarla al material. |
