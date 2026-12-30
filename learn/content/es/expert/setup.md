---
title: Prepara el proyecto
summary: Crea el proyecto, añade cuatro archivos que ya conoces y ábrelo en el Shader Viewer.
order: 1
---

Vas a usar Yotsuba Shader Hub y el SDK de .NET, igual que en Shaders avanzados. Si el Hub muestra el botón **Update** en la barra lateral, púlsalo: necesitas la versión **1.4.2** o superior. Si todavía no lo tienes, en [Prepara el Hub y el proyecto](../advanced/setup.md) están los enlaces de descarga para cada sistema.

## Paso 1: crea el proyecto

```bash
dotnet new classlib -f net8.0 -n ShadersExpertos
```

```bash
cd ShadersExpertos
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

Borra `Class1.cs`.

## Paso 2: añade los archivos de base

Son cuatro archivos que ya conoces del tutorial anterior. Contienen lo que casi todos los shaders comparten: los datos, la cámara, el color y el ruido. Los demás archivos los usan, y así no se repite nada.

```csharp title="Datos.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// Lo que llega del modelo, una vez por vértice.
public struct Vertice
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
}

// Lo que sale del método Vertex.
public struct Pixel
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec3 Local;
}

// Lo que recibe el método Fragment: los mismos datos, sin la posición en pantalla.
public struct PixelIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec3 Local;
}

// Los valores que el Shader Viewer rellena en cada fotograma.
public struct DatosEscena
{
    public mat4 World;
    public mat4 InverseWorld;
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public vec4 LightColor;      // ui: color
    public float Time;
}
```

```csharp title="Escena.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public abstract class Escena
{
    [uniform, layout(0, 0)]
    protected DatosEscena Datos;

    // Lleva un vértice del modelo a la pantalla.
    protected Pixel Colocar(vec3 posicion, vec3 normal, Vertice vertice)
    {
        vec4 mundo = Datos.World * new vec4(posicion, 1f);

        Pixel pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Local = posicion;
        return pixel;
    }

    // Dirección desde un punto hacia la cámara.
    protected vec3 HaciaLaCamara(vec3 punto)
    {
        return normalize(Tres(Datos.CameraPosition) - punto);
    }

    // Dirección desde el modelo hacia la luz.
    protected vec3 HaciaLaLuz()
    {
        return normalize(Tres(Datos.LightDirection));
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // Un número entre 0 y 1.
    protected static float Saturar(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

```csharp title="Color.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public static class Color
{
    // El color de una imagen pasa a cantidad de luz, para poder calcular con él.
    public static vec3 ALuz(vec3 color)
    {
        return pow(color, new vec3(2.2f));
    }

    // La cantidad de luz pasa a ser un color de pantalla, entre 0 y 1.
    public static vec3 APantalla(vec3 luz)
    {
        vec3 x = luz * 0.8f;
        vec3 curva = x * (x * 2.51f + 0.03f) / (x * (x * 2.43f + 0.59f) + 0.14f);
        return pow(clamp(curva, new vec3(0f), new vec3(1f)), new vec3(1f / 2.2f));
    }
}
```

```csharp title="Ruido.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public static class Ruido
{
    // Un número entre 0 y 1 que parece al azar. La misma celda da siempre el mismo número.
    public static float Azar(vec3 celda)
    {
        vec3 p = fract(celda * 0.1031f);
        p = p + dot(p, new vec3(p.Y, p.Z, p.X) + 33.33f);
        return fract((p.X + p.Y) * p.Z);
    }

    // Mezcla los números de las ocho esquinas de la celda.
    public static float Suave(vec3 p)
    {
        vec3 celda = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3f - 2f * f);

        float a = mix(Azar(celda), Azar(celda + new vec3(1f, 0f, 0f)), u.X);
        float b = mix(Azar(celda + new vec3(0f, 1f, 0f)), Azar(celda + new vec3(1f, 1f, 0f)), u.X);
        float c = mix(Azar(celda + new vec3(0f, 0f, 1f)), Azar(celda + new vec3(1f, 0f, 1f)), u.X);
        float d = mix(Azar(celda + new vec3(0f, 1f, 1f)), Azar(celda + new vec3(1f, 1f, 1f)), u.X);

        return mix(mix(a, b, u.Y), mix(c, d, u.Y), u.Z);
    }

    // Suma varias capas de ruido, cada una más pequeña y más débil que la anterior.
    public static float Capas(vec3 p, int cantidad)
    {
        float suma = 0f;
        float fuerza = 0.5f;
        float total = 0f;
        for (int i = 0; i < cantidad; i++)
        {
            suma += Suave(p) * fuerza;
            total += fuerza;
            p = p * 2.03f + 17.1f;
            fuerza *= 0.5f;
        }
        return suma / total;
    }
}
```

Un repaso rápido de lo que hace cada uno:

| Archivo | Para qué sirve |
| --- | --- |
| `Datos.cs` | Dice qué llega del modelo, qué pasa de una etapa a otra y qué valores rellena el Shader Viewer |
| `Escena.cs` | Coloca un modelo en la pantalla y calcula las direcciones hacia la cámara y hacia la luz |
| `Color.cs` | Convierte entre cantidad de luz y color de pantalla |
| `Ruido.cs` | Da números que parecen al azar y cambian con suavidad |


## Paso 3: descarga los modelos

Son los mismos tres modelos del tutorial anterior: el [dragón](/assets/advanced/models/dragon.glb), la [espada](/assets/advanced/models/sword.glb) y la [vasija](/assets/advanced/models/jar.glb). Muchos capítulos de este tutorial no usan ningún modelo, porque la forma sale del propio shader.

## Paso 4: abre el proyecto

1. Abre Yotsuba Shader Hub y entra en **Shader Viewer**.
2. Pulsa **Open project** y elige `ShadersExpertos.csproj`.

![Abrir el proyecto en el Shader Viewer](../../assets/advanced/es/see-open.mp4)

La lista de shaders está vacía. Esos cuatro archivos no dibujan nada por sí solos: el primer shader llega en el capítulo 3. Antes conviene saber qué hace la tarjeta gráfica con él.
