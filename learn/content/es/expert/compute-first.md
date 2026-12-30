---
title: Tu primer compute shader
summary: Un shader que no dibuja nada. Recibe un número de hilo, calcula y escribe el resultado donde tú digas.
order: 14
---

**El problema:** hasta ahora, un shader solo podía responder a una pregunta: ¿de qué color es este pixel? Pero a veces quieres calcular otra cosa: dónde está cada partícula, qué objetos se ven o cuánta luz tiene la imagen. Eso no son pixeles.

Este capítulo y los cuatro siguientes forman una sola lección. Léelos en orden: cada uno añade una idea.

## Qué cambia

Compara los dos tipos de shader:

| | ⟦Fragment⟧ | Compute |
| --- | --- | --- |
| ¿Quién decide cuántas veces se ejecuta? | Los triángulos: una vez por cada pixel que cubren | **Tú**, con un número |
| ¿Qué recibe? | Las UV, la normal… del vértice | Solo un número: qué hilo es |
| ¿Dónde escribe? | En su pixel, y en ningún otro lugar | **Donde quiera**, en un buffer o en una textura |
| ¿Qué devuelve? | Un color | Nada |

Las dos filas importantes son la primera y la tercera. Tú decides cuántos hilos hay y cada hilo decide dónde escribe.

## Las tres piezas

**1. Un lugar donde escribir.** Un **buffer** es una lista de casillas numeradas: la 0, la 1, la 2… Vive en la memoria de la GPU. En C# se escribe como un arreglo:

```csharp
[buffer, layout(0, 0)] protected float[] Alturas;
```

Este buffer guarda un número decimal en cada casilla. Pero también puede guardar un `vec4` o una estructura tuya.

**2. Un número para cada hilo.** La GPU ejecuta el mismo método muchas veces. Lo único que diferencia una ejecución de otra es su número, `id`. El hilo 0 recibe `0`, el hilo 1 recibe `1`, y así hasta el último.

**3. Una regla que une las dos cosas.** La más sencilla: **el hilo `i` se ocupa de la casilla `i`**.

```csharp
Alturas[(int)id.X] = /* lo que quieras calcular */;
```

Con esas tres piezas ya tienes un compute completo.

## El mismo trabajo, con un `for` y sin él

En C# normal escribirías esto para rellenar 64 casillas:

```csharp
for (int i = 0; i < 64; i++)
{
    alturas[i] = 0.5f + 0.3f * MathF.Sin(i * 0.1f);
}
```

En un compute **el `for` desaparece**. Queda solo lo de dentro. El trabajo de contar lo hace la GPU, que reparte los números entre los hilos y los ejecuta a la vez:

| Hilo | `id.X` | Escribe en | Valor |
| --- | --- | --- | --- |
| 0 | 0 | `Alturas[0]` | 0.5 |
| 1 | 1 | `Alturas[1]` | 0.53 |
| 2 | 2 | `Alturas[2]` | 0.56 |
| 10 | 10 | `Alturas[10]` | 0.75 |

Recuerda esta frase, porque te sirve para reconocer cuándo usar un compute: **si puedes escribirlo como un `for` donde cada vuelta no necesita a las demás, puede ser un compute shader.**

## El shader

Este compute escribe 64 alturas que se mueven con el tiempo. Un segundo shader las dibuja como barras. Crea `PrimerCompute.cs`:

```csharp title="Grupo.cs" for="msl spirv"
// Tu estilo no tiene un atributo para el tamaño del grupo.
// Lo declaras una vez, en este archivo. WorkgroupSizeMethod dice
// qué significa: cuántos hilos trabajan juntos en X, Y y Z.
using System;
using YotsubaShader.Concepts;
using YotsubaShader.Concepts.Compute;

namespace ShadersExpertos;

[AttributeUsage(AttributeTargets.Method)]
[WorkgroupSizeMethod]
public class tamano_grupo(uint x, uint y = 1, uint z = 1) : YotsubaShaderConcept;
```

```csharp title="PrimerCompute.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// El compute más pequeño: escribe un número en cada casilla de un buffer.
public class PrimerCompute
{
    [buffer, layout(0, 0)] protected float[] Alturas;
    [uniform, layout(0, 1)] protected AjustesPrimer Ajustes;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        float i = id.X;
        Alturas[(int)id.X] = 0.5f + 0.3f * sin(i * 0.1f + Ajustes.Time * 2f) + 0.12f * sin(i * 0.31f - Ajustes.Time * 3f);
    }
}

public struct AjustesPrimer
{
    public float Time;
}

public struct AjustesBarras
{
    public int Cuantas;     // ui: 8..256 default 64
}

// Dibuja las alturas del buffer como barras.
public class Barras : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesBarras Ajustes;
    [buffer, layout(0, 2)] protected ImmutableArray<float> Alturas;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        float lugar = pixel.Uv.X * Ajustes.Cuantas;
        int casilla = (int)floor(lugar);
        float altura = Alturas[casilla];
        float y = Centrar(pixel.Uv).Y * 0.5f + 0.5f;    // 0 abajo, 1 arriba
        float dentro = step(0.12f, fract(lugar)) * step(y, altura);
        vec3 tono = mix(new vec3(0.15f, 0.3f, 0.9f), new vec3(0.3f, 1f, 0.8f), y);
        return new vec4(mix(new vec3(0.02f, 0.025f, 0.05f), tono, dentro), 1f);
    }
}
```

En `Barras` el mismo buffer aparece como `ImmutableArray<float>`. Eso significa **solo lectura**. El primero escribe y el segundo solo lee, y decirlo ayuda a la GPU.

Fíjate en que `Barras` no recibe las alturas de ningún otro lado. No pasan por el procesador ni por C#. El compute las dejó en la memoria de la GPU, y el dibujo las lee de ahí. Esa es una de las grandes ventajas: **los datos no viajan**.

![Las 64 alturas que calculó el compute, dibujadas como barras](../../assets/expert/primer-compute.jpg)

## Míralo

1. Elige `PrimerCompute`. La imagen está vacía, y es correcto: un compute no dibuja.
2. En **Drawing** aparece **Compute groups**. Escribe `1`, `1` y `1`. En el capítulo siguiente sabrás qué significa. En **Buffers**, pon `64` en `Alturas`.
3. Añade `Barras`. El buffer `Alturas` se conecta solo, porque se llama igual en los dos.
4. Pulsa reproducir.
5. En `Barras`, cambia `Cuantas` a `128`. Las 64 barras de la derecha leen casillas que no existen. Aquí repiten la última; en otra tarjeta gráfica puede salir otro número. **No leas nunca fuera del buffer.**

![Añadir Barras al compute y cambiar cuántas se dibujan](../../assets/expert/es/see-compute-first.mp4)

## Cuándo usar un compute y cuándo no

| Usa compute | Usa ⟦Fragment⟧ |
| --- | --- |
| El resultado no es una imagen | Pintas la superficie de un modelo |
| Un hilo tiene que escribir en un lugar que no es "su pixel" | Cada pixel calcula solo su propio color |
| Calculas algo una vez y lo lees muchas | Necesitas profundidad, mezcla o derivadas |

## Retos

1. Haz que las barras formen un triángulo: altas en el centro y bajas en los lados.
2. Escribe en cada casilla la distancia hasta la casilla `32`. ¿Qué fórmula necesitas?
3. Cambia el buffer a `vec4[]` y guarda también un color por barra.

## Explícalo tú

Explica qué hace un compute shader a alguien que solo conoce los bucles `for`.
