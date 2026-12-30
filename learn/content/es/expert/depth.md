---
title: Profundidad y early-Z
summary: La GPU puede saltarse los pixeles que nadie va a ver. Aprende a no impedírselo.
order: 9
---

**El problema:** en una escena, unos objetos tapan a otros. Si primero dibujas una montaña y después una pared delante, la GPU calculó la montaña para nada.

## La idea

Junto a la imagen hay otra del mismo tamaño que guarda un número por pixel: **a qué distancia está lo que se ve ahí**. Es el **buffer de profundidad**. Antes de escribir un color, la GPU compara:

- si el nuevo punto está más cerca, lo escribe y guarda su distancia;
- si está más lejos, lo descarta.

Lo importante es **cuándo** compara. Puede hacerlo después de ⟦Fragment⟧ o antes. Si lo hace antes, no ejecuta tu shader en los pixeles tapados. Eso se llama **early-Z**, y la GPU lo hace sola siempre que puede.

## Cuándo no puede

La GPU solo puede comparar antes si tu shader no va a cambiar el resultado de la comparación. Dos cosas lo impiden:

| En ⟦Fragment⟧ | Por qué lo impide |
| --- | --- |
| `discard()` | El pixel podría desaparecer. Hasta el final no se sabe si hay que guardar su distancia |
| Escribir la profundidad a mano | La distancia no se conoce hasta que el shader termina |

Fíjate en que basta con que el `discard()` **esté escrito**. Aunque nunca se cumpla, la GPU no puede saberlo.

## Compruébalo

Este shader dibuja 24 capas que cubren toda la pantalla, una detrás de otra. Solo se ve la primera. Crea `Capas.cs`:

```csharp title="Capas.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesCapas
{
    public int Cuantas;     // ui: 1..64 default 24
    public int Orden;       // ui: 0..1 default 0
    public int Trabajo;     // ui: 1..12 default 6
}

public struct PixelCapa
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;
    [location(1)] public float Cual;
}

public struct PixelCapaIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public float Cual;
}

// Muchas capas opacas, una detrás de otra. Orden 0: primero la más cercana. Orden 1: primero la más lejana.
public abstract class PilaDeCapas
{
    [uniform, layout(0, 0)] protected AjustesCapas Ajustes;

    protected PixelCapa Poner(int vertice, int cual)
    {
        float x = vertice == 1 || vertice == 2 || vertice == 4 ? 1f : -1f;
        float y = vertice == 2 || vertice == 4 || vertice == 5 ? 1f : -1f;
        int puesto = Ajustes.Orden == 0 ? cual : Ajustes.Cuantas - 1 - cual;
        float fondo = (puesto + 1f) / (Ajustes.Cuantas + 1f);

        PixelCapa o;
        o.Pantalla = new vec4(x, y, fondo, 1f);
        if (cual >= Ajustes.Cuantas) { o.Pantalla = new vec4(0f, 0f, 0f, 0f); }
        o.Uv = new vec2(x, y);
        o.Cual = puesto;
        return o;
    }

    // Un cálculo caro a propósito.
    protected vec4 Pintar(PixelCapaIn pixel)
    {
        float n = Ruido.Capas(new vec3(pixel.Uv.X * 4f, pixel.Uv.Y * 4f, pixel.Cual), Ajustes.Trabajo);
        vec3 tono = 0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + pixel.Cual * 0.7f);
        return new vec4(tono * n, 1f);
    }
}

public class Capas : PilaDeCapas
{
    [ShaderStage(Stage.Vertex)]
    public PixelCapa Vertex([gl_VertexIndex] int vertice, [gl_InstanceIndex] int cual)
    {
        return Poner(vertice, cual);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelCapaIn pixel)
    {
        return Pintar(pixel);
    }
}

// Lo mismo, con un discard que nunca se cumple. La GPU no puede saberlo antes de ejecutar el shader.
public class CapasConDescarte : PilaDeCapas
{
    [ShaderStage(Stage.Vertex)]
    public PixelCapa Vertex([gl_VertexIndex] int vertice, [gl_InstanceIndex] int cual)
    {
        return Poner(vertice, cual);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelCapaIn pixel)
    {
        vec4 color = Pintar(pixel);
        if (color.X > 100f) { discard(); }
        return color;
    }
}
```

`Capas` y `CapasConDescarte` dan **exactamente la misma imagen**. La única diferencia es una línea que nunca se cumple.

Estos son los milisegundos medidos en un Mac con el Shader Viewer, a 1348 × 684:

| Shader | Tiempo |
| --- | --- |
| Una sola capa | 1.3 ms |
| 24 capas, sin `discard()` | 1.4 ms |
| 24 capas con `discard()`, primero la más cercana | 9.8 ms |
| 24 capas con `discard()`, primero la más lejana | 12.4 ms |

Sin `discard()`, dibujar 24 capas cuesta casi lo mismo que dibujar una. Con `discard()`, cuesta siete veces más. Tus números serán otros, pero la proporción será parecida.

## Míralo

1. Elige `Capas`. En **Drawing**, pon **Vertices** en `6`, **Instances** en `24` y activa **Depth test**.
2. Mira el tiempo de GPU junto al nombre del pase.
3. Cambia a `CapasConDescarte` con los mismos ajustes. La imagen es igual y el tiempo sube.
4. Pon `Orden` en `1`: ahora se dibuja primero lo más lejano.

![Comparar el tiempo de Capas y CapasConDescarte](../../assets/expert/es/see-depth.mp4)

> En algunas tarjetas gráficas, el orden también importa sin `discard()`: si dibujas primero lo lejano, cada capa nueva está más cerca que la anterior y no se descarta nada. Las GPU de Apple y las de los teléfonos resuelven eso antes de pintar, y por eso aquí no se nota.

## Qué hacer en un juego

1. **Dibuja los objetos opacos de cerca a lejos.** Así lo cercano tapa lo demás desde el principio.
2. **Deja para el final los objetos con `discard()`**: hojas, vallas, el efecto de disolver.
3. **No escribas `discard()` en un shader que casi nunca lo usa.** Haz dos versiones: una normal y otra con recorte, y usa la segunda solo mientras dura el efecto.
4. **Si el shader es muy caro, haz una pasada previa.** Dibuja primero toda la escena guardando solo la profundidad, sin color. Después dibújala otra vez con el shader caro: cada pixel se calcula una sola vez.

## Los números de la profundidad no están repartidos por igual

Con una cámara en perspectiva, el valor guardado cambia mucho cerca y muy poco lejos. Por eso, a lo lejos, dos superficies muy juntas pueden parpadear: sus distancias se redondean al mismo número.

Dos remedios: no pongas el plano cercano de la cámara demasiado cerca, y usa **profundidad invertida**, con `1` cerca y `0` lejos. Los números decimales tienen más precisión cerca de cero, y así compensa.

## Retos

1. Sube `Trabajo` a `12`. ¿Cuál de los dos shaders empeora más? ¿Por qué?
2. Busca en un shader tuyo un `discard()`. ¿Podrías hacer dos versiones?
3. Una pasada previa dibuja todos los triángulos dos veces. ¿En qué escena no compensa?

## Explícalo tú

Explica por qué una línea que **nunca** se ejecuta puede hacer un shader siete veces más lento.
