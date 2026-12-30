---
title: Un modelo en pantalla
summary: Qué datos trae un modelo 3D, cómo llega cada vértice a la pantalla y cómo mirar un dato con colores.
order: 2
---

**Lo que quieres conseguir:** ver el dragón en pantalla, dibujado por un shader tuyo.

**¿Qué necesitas?** Dos cosas: saber qué datos trae el modelo y saber cómo se lleva cada punto del modelo a la pantalla.

## Qué datos trae un modelo

Un modelo 3D es una lista de puntos unidos en triángulos. Cada punto se llama **vértice**, y de cada vértice vamos a leer tres datos:

- **Position**: el lugar del vértice, con tres números: `X`, `Y` y `Z`.
- **Normal**: la dirección hacia la que mira la superficie en ese lugar. Es una flecha de largo 1 que sale recta hacia fuera.
- **Uv**: el lugar de la textura que le toca a ese vértice.

Crea `Datos.cs`. Este archivo guarda las estructuras que van a usar todos los shaders del tutorial:

```csharp title="Datos.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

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

`Vertice` es lo que entra. `Pixel` es lo que sale de `Vertex`. `PixelIn` es lo que recibe `Fragment`: tiene los mismos campos que `Pixel`, menos la posición en pantalla, {{glsl spirv: porque un shader de este estilo no puede volver a leer `[gl_Position]` como entrada}}{{hlsl msl wgsl: porque `Fragment` no la necesita en este tutorial}}.{{hlsl:  `[POSITION]`, `[NORMAL]` y `[TEXCOORD(0)]` indican qué dato del modelo entra en cada campo.}}

`DatosEscena` guarda valores que son iguales para todo el modelo. El Shader Viewer reconoce esos nombres y los rellena solo: `World`, `InverseWorld`, `ViewProjection`, `CameraPosition` y `Time`. Por eso están en inglés. El comentario `// ui: color` indica al Shader Viewer que muestre un selector de color.

## Cómo llega un vértice a la pantalla

El modelo guarda sus posiciones medidas desde su propio centro. La pantalla necesita otra cosa: saber en qué lugar de la imagen cae cada vértice. Para pasar de una a otra hacen falta dos matrices.

Una **matriz** es una tabla de números que transforma un punto en otro punto. Al multiplicar una matriz por un punto, el punto cambia de lugar.{{hlsl:  En HLSL esa multiplicación se escribe con una función: `mul(matriz, punto)`.}}

1. `World` coloca el modelo en la escena: lo mueve y lo gira. El resultado es la **posición en el mundo**.
2. `ViewProjection` pasa del mundo a la pantalla, según dónde está la cámara y hacia dónde mira.

Ese cambio se hace con un `vec4`, que tiene un cuarto número. Ese número decide si la matriz puede mover el valor:

- Con `1f`, el valor es un **lugar**, y la matriz lo mueve y lo gira.
- Con `0f`, el valor es una **dirección**, y la matriz solo lo gira. Una dirección no está en ningún sitio, así que no tiene sentido moverla.

Por eso la posición lleva `1f` y la normal lleva `0f`.

## El shader

Crea `Normales.cs`:

```csharp title="Normales.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public class Normales
{
    [uniform, layout(0, 0)]
    protected DatosEscena Datos;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        vec3 p = vertice.Position;
        vec3 n = vertice.Normal;
        vec4 mundo = Datos.World * new vec4(p, 1f);
        vec4 normal = Datos.World * new vec4(n, 0f);

        Pixel pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = new vec3(mundo.X, mundo.Y, mundo.Z);
        pixel.Normal = new vec3(normal.X, normal.Y, normal.Z);
        pixel.Uv = vertice.Uv;
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        return new vec4(n * 0.5f + 0.5f, 1f);
    }
}
```

## Mirar un dato con colores

La última línea contiene una técnica que vas a usar siempre: **convertir un número en color para poder verlo**.

Cada parte de la normal va de `-1` a `1`. Un color va de `0` a `1`. Hay que pasar de un rango al otro, y se hace en dos pasos:

| Valor de la normal | Por 0.5 | Más 0.5 |
| --- | --- | --- |
| -1 | -0.5 | 0 |
| 0 | 0 | 0.5 |
| 1 | 0.5 | 1 |

`X` se ve en el rojo, `Y` en el verde y `Z` en el azul. Si una zona es muy verde, su normal apunta hacia arriba.

## Míralo en el Shader Viewer

1. Guarda los archivos y elige **Normales** en la lista de shaders.
2. Arrastra `dragon.glb` encima de la imagen.
3. Arrastra con el ratón para girar, y usa la rueda para acercarte.

![Elegir Normales, arrastrar el dragón a la imagen, girarlo y acercarlo](../../assets/advanced/es/see-model.mp4)

![El dragón, la espada y la vasija pintados con el color de sus normales](../../assets/advanced/normales.jpg)

Con los botones **Mesh**, **Normals** y **UV** puedes ver los triángulos, las normales y las coordenadas UV del modelo sin escribir código. Úsalos cuando un modelo se vea raro: así sabrás si el problema está en el modelo o en tu shader.

![Pulsar Mesh, Normals y UV](../../assets/advanced/es/see-views.mp4)

## Retos

1. Muestra la posición en lugar de la normal: usa `pixel.Local * 0.5f + 0.5f`. ¿Qué parte del modelo es más verde? ¿Por qué?
2. Muestra las UV con `new vec4(pixel.Uv.X, pixel.Uv.Y, 0f, 1f)`. ¿Por qué el color salta de golpe en algunos sitios? Pista: mira el botón **UV**.
3. Multiplica la posición por `1.5f` dentro de `Vertex`, antes de usar `World`. Antes de guardar, di en voz alta qué va a pasar.
