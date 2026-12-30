---
title: Transparencia
summary: Mezclar depende del orden. Aprende a ordenarlo, a evitarlo y a usar una suma donde el orden da igual.
order: 12
---

**El problema:** tienes varios cristales, uno delante de otro. Según el orden en que se dibujen, la imagen cambia. Y al girar la cámara, los colores saltan.

## Por qué importa el orden

La mezcla normal hace esta cuenta con cada cristal:

```csharp
color = cristal * alfa + color * (1f - alfa);
```

Prueba con un canal, el rojo. Fondo `0`, un cristal rojo (`1`) y uno azul (`0` de rojo), los dos con alfa `0.5`:

| Orden | Después del primero | Después del segundo |
| --- | --- | --- |
| Rojo y después azul | 0.5 | 0.25 |
| Azul y después rojo | 0 | 0.5 |

Los mismos cristales dan el doble de rojo en un caso que en el otro. El correcto es el que empieza por el **más lejano**.

La profundidad tampoco ayuda. Si un cristal guarda su distancia, los que están detrás se descartan, y a través del cristal no se ve nada. Por eso los objetos transparentes **leen** la profundidad, para que las paredes los tapen, pero **no la escriben**.

## Tres soluciones

**1. Ordenar.** El juego ordena los objetos de lejos a cerca y los dibuja en ese orden. Es lo más usado. Falla cuando dos objetos se cruzan o cuando uno rodea a otro.

**2. No mezclar.** Con opacidad `0.5`, se descarta un pixel de cada dos siguiendo un patrón. Los pixeles que quedan son opacos y la profundidad funciona. Es ideal para hojas, pelo y personajes que desaparecen cerca de la cámara. A cambio se ve grano y se pierde el early-Z.

**3. Usar una cuenta donde el orden no importe.** La suma es así: `2 + 5` y `5 + 2` dan lo mismo.

## La suma ponderada

**¿Qué necesito?** El color medio de los cristales de este pixel, y cuánto tapan entre todos.

**El color medio.** Suma cada color multiplicado por su peso, y suma también los pesos. Al final, divide. Lo cercano y lo opaco pesan más.

**Cuánto tapan.** Aquí hay una dificultad. Cada cristal deja pasar `1 - alfa` de la luz, y para juntarlos hay que **multiplicar**: dos cristales de `0.5` dejan pasar `0.5 × 0.5 = 0.25`. Pero la GPU está sumando.

El logaritmo resuelve esto, porque convierte una multiplicación en una suma:

| Cristal | Deja pasar | `-log(deja pasar)` |
| --- | --- | --- |
| Primero | 0.5 | 0.693 |
| Segundo | 0.5 | 0.693 |
| Los dos | — | Suma: 1.386 |

Y `exp(-1.386)` es `0.25`, justo la multiplicación. Recuerda este truco: **si necesitas multiplicar y solo puedes sumar, suma logaritmos.**

Esta técnica se llama *weighted blended order-independent transparency*. La verás escrita como **OIT**.

## El shader

Crea `Cristales.cs`. Tiene la forma habitual y la forma con sumas:

```csharp title="Cristales.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesCristales
{
    public float Time;
    public float Opacidad;  // ui: 0.05..0.95 default 0.6
    public int Cuantos;     // ui: 1..32 default 9
    public int Orden;       // ui: 0..1 default 0
}

// Coloca los cristales y calcula su color. Orden 1 dibuja los mismos cristales, pero empezando por el último.
public abstract class Vidrios : Escena
{
    [uniform, layout(0, 1)] protected AjustesCristales Ajustes;

    protected Pixel Poner(Vertice vertice, int copia)
    {
        int cual = Ajustes.Orden == 0 ? copia : Ajustes.Cuantos - 1 - copia;
        float a = cual * 2.39996f + Ajustes.Time * 0.4f;
        float r = 0.2f + 0.09f * cual;
        vec3 p = vertice.Position * 0.4f + new vec3(cos(a) * r, sin(a * 1.7f + cual) * 0.35f, sin(a) * r);
        Pixel pixel = Colocar(p, vertice.Normal, vertice);
        pixel.Uv = new vec2(cual, 0f);
        return pixel;
    }

    // xyz: el color. w: la opacidad.
    protected vec4 Vidrio(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        float borde = 1f - abs(dot(n, HaciaLaCamara(pixel.Punto)));
        vec3 tono = 0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + pixel.Uv.X * 1.3f);
        vec3 color = tono * (0.6f + 0.6f * max(dot(n, HaciaLaLuz()), 0f)) + pow(borde, 4f) * 0.5f;
        return new vec4(color, clamp(Ajustes.Opacidad * (0.5f + borde), 0f, 0.95f));
    }
}

// La forma habitual: cada cristal se mezcla con lo que ya hay. El resultado depende del orden.
public class Cristales : Vidrios
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice, [gl_InstanceIndex] int copia)
    {
        return Poner(vertice, copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return Vidrio(pixel);
    }
}

public struct SalidaCristal
{
    [location(0)] public vec4 Tapado;    // cuánto se tapa el fondo
    [location(1)] public vec4 Suma;      // xyz: colores sumados, w: pesos sumados
}

// Solo sumas. Sumar en otro orden da lo mismo.
public class SumarCristales : Vidrios
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice, [gl_InstanceIndex] int copia)
    {
        return Poner(vertice, copia);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaCristal Fragment(PixelIn pixel)
    {
        vec4 vidrio = Vidrio(pixel);
        // Lo cercano pesa más que lo lejano.
        float d = distance(pixel.Punto, Tres(Datos.CameraPosition));
        float peso = clamp(80f / (d * d * d * d), 0.01f, 40f);

        SalidaCristal salida;
        salida.Suma = new vec4(vidrio.X, vidrio.Y, vidrio.Z, vidrio.W * peso);
        salida.Tapado = new vec4(new vec3(-log(1f - vidrio.W)), 1f);
        return salida;
    }
}

// El último paso: divide entre los pesos y deja ver el fondo.
public class JuntarCristales : Lienzo
{
    [layout(0, 1)] protected sampler2D Suma;
    [layout(0, 2)] protected sampler2D Tapado;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 s = textureLod(Suma, pixel.Uv, 0f);
        float pasa = exp(-textureLod(Tapado, pixel.Uv, 0f).X);
        vec3 medio = new vec3(s.X, s.Y, s.Z) / max(s.W, 0.0001f);

        vec2 p = Centrar(pixel.Uv);
        vec3 fondo = mix(new vec3(0.1f, 0.1f, 0.14f), new vec3(0.2f, 0.19f, 0.26f), step(0.5f, fract(floor(p.X * 5f) * 0.5f + floor(p.Y * 5f) * 0.5f)));
        if (s.W < 0.0001f) { return new vec4(fondo, 1f); }    // aquí no hay ningún cristal
        return new vec4(mix(medio, fondo, pasa), 1f);
    }
}
```

`SumarCristales` devuelve dos imágenes, como en el capítulo 10, y las dos se dibujan con mezcla **Add**. Esa mezcla multiplica el color por el alfa antes de sumarlo. Por eso el peso va en el alfa de `Suma`: el color llega ya multiplicado y los pesos se suman solos.

![Arriba, los dos órdenes con la mezcla habitual; abajo, los dos órdenes con sumas](../../assets/expert/cristales.jpg)

## Míralo

1. Elige `Cristales`. En **Model** elige **Cube**. En **Drawing**, pon **Instances** en `9`, **Blending** en **Transparency** y quita **Depth test**.
2. Cambia `Orden` de `0` a `1`. La imagen cambia, aunque los cristales están en el mismo lugar.
3. Cambia a `SumarCristales`, con **Blending** en **Add**. Añade `JuntarCristales`. En `Tapado`, elige `1. SumarCristales`, y en `Suma`, `1. SumarCristales, output 2`.
4. Cambia `Orden` otra vez. Ahora la imagen no cambia.

![Cambiar el orden con las dos técnicas](../../assets/expert/es/see-transparency.mp4)

En tu motor, estas dos imágenes tienen que empezar en `0`, y necesitan un formato que guarde números mayores que `1`, como `RGBA16F`.

## Cuándo usar cada una

| Técnica | Buena para | Mala para |
| --- | --- | --- |
| Ordenar | Pocos objetos: ventanas, agua | Objetos que se cruzan |
| Descartar con un patrón | Vegetación, pelo, desvanecer personajes | Cristal limpio |
| Suma ponderada | Humo, partículas, muchos cristales | Una superficie muy opaca delante de otras: el color de atrás se nota de más |
| Solo sumar (**Add**) | Fuego, chispas, magia | Todo lo que tenga que oscurecer |

Fíjate en la última fila. Las partículas de fuego se dibujan con **Add** porque son luz, y además así nunca hay que ordenarlas.

## Retos

1. Escribe la segunda solución: descarta pixeles con `Ruido.Azar` según el alfa.
2. Cambia la potencia del peso, `d * d * d * d`, por `d`. ¿Qué cristales se notan más ahora?
3. Pon un modelo opaco en medio de los cristales. ¿Qué pase tiene que ir primero?

## Explícalo tú

Explica a alguien que no sabe programar por qué el orden importa al mezclar cristales y no importa al sumar luces.
