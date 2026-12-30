---
title: Pantalla completa sin buffers
summary: Tres vértices inventados con el número de vértice cubren toda la imagen. Sin modelo y sin datos.
order: 3
---

**El problema:** muchos efectos no dibujan un modelo. Dibujan la pantalla entera: un desenfoque, un cielo, un mapa, un fondo. Hasta ahora hacía falta un rectángulo guardado en un buffer solo para cubrir los pixeles.

## La idea

**¿Qué necesito?** Que cada pixel de la pantalla ejecute ⟦Fragment⟧.

**¿Y para eso?** Un triángulo que cubra toda la pantalla.

**¿Y de dónde salen sus vértices?** Aquí está lo nuevo: **de ninguna parte**. El método ⟦Vertex⟧ no está obligado a recibir datos. Puede pedir solo el número del vértice que está calculando, `gl_VertexIndex`, y con él inventar la posición.

En la pantalla, `X` va de `-1` (izquierda) a `1` (derecha), y lo mismo pasa con la vertical. Con tres vértices alcanza:

| Número de vértice | x | y |
| --- | --- | --- |
| 0 | -1 | -1 |
| 1 | 3 | -1 |
| 2 | -1 | 3 |

El triángulo es más grande que la pantalla. La GPU recorta lo que sobra, y lo que queda es el rectángulo completo.

**¿Por qué un triángulo y no dos?** Con dos triángulos hay una línea diagonal donde se juntan. Los bloques de 2 × 2 pixeles que caen encima de esa línea se calculan dos veces, una por cada triángulo. Con uno solo no hay línea.

## El lienzo

Esta clase va a ser la base de todos los shaders de pantalla completa. Crea `Lienzo.cs`:

```csharp title="Lienzo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct PixelLienzo
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;
}

public struct PixelLienzoIn
{
    [location(0)] public vec2 Uv;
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
        return pixel;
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

`Cubrir` escribe la tabla anterior con dos preguntas: el vértice 1 es el único con `x = 3`, y el vértice 2 es el único con `y = 3`.

`Centrar` cambia las UV por unas coordenadas más cómodas para dibujar:

| Lugar de la pantalla (1600 × 900) | UV | Después de `Centrar` |
| --- | --- | --- |
| Centro | 0.5, 0.5 | 0, 0 |
| Borde de arriba | 0.5, 1 | 0, 1 |
| Borde derecho | 1, 0.5 | 1.78, 0 |

La división por la altura evita que las formas se estiren. Sin ella, un círculo se vería ovalado en una ventana ancha.

## Pruébalo

Para comprobar el lienzo, crea un shader mínimo que pinta sus propias coordenadas:

```csharp title="VerLienzo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// Pinta las coordenadas del lienzo: rojo a la derecha, verde arriba, y un círculo cada 0.25.
public class VerLienzo : Lienzo
{
    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 p = Centrar(pixel.Uv);
        vec3 color = new vec3(p.X * 0.5f + 0.5f, p.Y * 0.5f + 0.5f, 0.35f) * 0.7f;

        // Distancia al círculo más cercano, medida desde el centro.
        float circulo = abs(fract(length(p) * 4f - 0.5f) - 0.5f);
        color += (1f - smoothstep(0.02f, 0.05f, circulo)) * 0.5f;
        return new vec4(color, 1f);
    }
}
```

![El resultado: líneas a una distancia fija, y círculos que son redondos](../../assets/expert/lienzo.jpg)

## Míralo

1. Elige `VerLienzo` en la lista.
2. No aparece la sección **Model**: el shader no pide ningún modelo.
3. En **Drawing**, **Vertices** vale `3`. Cámbialo a `2`: no se dibuja nada, porque falta un vértice para formar el triángulo.
4. Cambia el tamaño de la ventana. Los círculos siguen siendo redondos.

![Elegir VerLienzo y cambiar el número de vértices](../../assets/expert/es/see-screen.mp4)

## Lo que acabas de aprender es más grande de lo que parece

El número de vértice es un dato que la GPU regala. Con él se puede calcular **cualquier** posición: un círculo, una cinta, una rejilla, una brizna de hierba. En los capítulos 16 y 19 vas a dibujar miles de objetos con esta misma idea.

## Cuándo usarla

| Úsala | No la uses |
| --- | --- |
| Efectos de pantalla completa | Modelos hechos por un artista |
| Formas que se calculan con una fórmula | Formas donde cada vértice tiene datos propios que no salen de una cuenta |

En tu motor, la llamada es la de dibujar sin buffer de vértices, con 3 vértices. Suele llamarse `Draw(3)` o `DrawProcedural`.

## Retos

1. Dibuja un cuadrado en el centro con 6 vértices. Pista: escribe primero la tabla con los seis pares de números.
2. Dibuja un círculo con 32 triángulos. ¿Qué vértices de cada triángulo están en el centro? Pista: el resto de dividir el número entre 3 dice qué esquina es.
3. Haz que `Centrar` ponga el `0, 0` en la esquina de abajo a la izquierda. ¿Para qué te serviría?

## Explícalo tú

Explica por qué el triángulo llega hasta `3` y no hasta `1`. Haz un dibujo.
