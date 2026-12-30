---
title: Shaders de producción
summary: Construye el aspecto completo de un juego, pase por pase, y llévalo a tu motor.
order: 0
---

En los tres tutoriales anteriores aprendiste a escribir un shader, a convertir una idea en una fórmula y a entender la tarjeta gráfica. Aquí vas a juntar todo para construir **la imagen completa de un juego**: el personaje, el mundo, la imagen final y un ataque especial.

![Un dragón de metal, iluminado solo por el cielo que lo rodea](../../assets/production/cielo.jpg)

## Qué cambia en este tutorial

Hasta ahora cada shader resolvía un efecto. En un juego terminado hay muchos shaders que trabajan juntos: uno guarda datos, otro calcula la luz y otro prepara la imagen para la pantalla. El resultado de uno es la entrada del siguiente.

Por eso, en cada capítulo vas a hacerte dos preguntas:

1. **¿Qué recibe este pase y qué entrega?**
2. **¿Cuántos milisegundos cuesta?** Un juego a 60 imágenes por segundo tiene 16.7 para todo.

## El camino

| Parte | Capítulos | Qué construyes |
| --- | --- | --- |
| Luz y materiales | 1 a 4 | Luz sin límite, materiales correctos, la luz del cielo y cientos de lámparas |
| El personaje | 5 a 8 | Estilo anime, rostro, piel, tela y movimiento |
| El mundo | 9 a 13 | Terreno, agua, cielo, lluvia y marcas sobre las superficies |
| La imagen final | 14 a 18 | Sombras de contacto, reflejos, resplandor, bordes limpios y color |
| El ataque especial | 19 a 22 | Del plan al final, con todos los pases juntos |
| Al juego | 23 a 26 | Los pases en tu motor, el presupuesto, los errores y tu propio ataque |

Los capítulos 1 a 22 se hacen en el Shader Viewer, donde cada cambio se ve al momento. En la última parte eliges tu motor.

## Prepara el proyecto

Necesitas Yotsuba Shader Hub, versión **1.4.2** o superior, y el SDK de .NET. En [Prepara el Hub y el proyecto](../advanced/setup.md) están los enlaces de descarga.

```bash
dotnet new classlib -f net8.0 -n ShadersProduccion
```

```bash
cd ShadersProduccion
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

Borra `Class1.cs` y añade estos cuatro archivos. Ya conoces casi todo lo que contienen.

`Datos.cs` tiene los datos del modelo y de la escena:

```csharp title="Datos.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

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
}

// Lo que recibe el método Fragment: los mismos datos, sin la posición en pantalla.
public struct PixelIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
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

`Escena.cs` es la base de los shaders que dibujan un modelo:

```csharp title="Escena.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public abstract class Escena
{
    [uniform, layout(0, 0)]
    protected DatosEscena Datos;

    // Lleva un vértice del modelo a la pantalla.
    protected Pixel Colocar(Vertice vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);

        Pixel pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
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

`Lienzo.cs` es la base de los shaders que cubren la pantalla. Cada pixel recibe su lugar de dos maneras: `Uv` sirve para leer imágenes y `Clip` sirve para hacer cuentas con la cámara.

```csharp title="Lienzo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct PixelLienzo
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct PixelLienzoIn
{
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct DatosLienzo
{
    public vec2 Resolution;
    public float Time;
}

public abstract class Lienzo
{
    [uniform, layout(0, 0)]
    protected DatosLienzo Datos;

    // Tres vértices sin ningún buffer: (-1,-1), (3,-1) y (-1,3).
    protected static PixelLienzo Cubrir(int indice)
    {
        float x = indice == 1 ? 3f : -1f;
        float y = indice == 2 ? 3f : -1f;

        PixelLienzo pixel;
        pixel.Pantalla = new vec4(x, y, 0f, 1f);
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // El centro es 0 y la altura va de -1 a 1. Un círculo sale redondo en cualquier ventana.
    protected vec2 Centrar(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Datos.Resolution.X / Datos.Resolution.Y, p.Y);
    }

    // Un desplazamiento del lienzo, escrito como desplazamiento de UV.
    protected vec2 EnUv(vec2 v)
    {
        return new vec2(v.X * Datos.Resolution.Y / Datos.Resolution.X, v.Y) * 0.5f;
    }
}
```

`Ruido.cs` da números que parecen al azar:

```csharp title="Ruido.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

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

## Los modelos y el cielo

Vas a usar los tres modelos de Shaders avanzados y un cielo:

- [dragon.glb](/assets/advanced/models/dragon.glb)
- [sword.glb](/assets/advanced/models/sword.glb)
- [jar.glb](/assets/advanced/models/jar.glb)
- [atardecer.hdr](/assets/production/atardecer.hdr)

`atardecer.hdr` es una imagen especial: guarda cantidades de luz. El sol vale 1500 y una nube vale 1. Se hizo con fórmulas, sin ninguna foto, así que puedes usarla en tus juegos.

Abre la carpeta del proyecto en el Shader Viewer. Todavía no hay ningún shader en la lista: el primero llega en el próximo capítulo.

```buttons
[Empezar](color.md)
```
