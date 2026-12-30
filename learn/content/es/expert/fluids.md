---
title: Humo y tinta
summary: Mover una imagen con una corriente, y después dejar que la propia corriente se mueva. Eso es un fluido.
order: 22
---

**El problema:** el humo gira, se enrosca y se deshace. Con ruido se consigue algo parecido, pero siempre se nota que nadie lo empuja. Quieres humo que reaccione.

Vamos a hacerlo en dos partes. La primera ya da un efecto útil.

## Parte 1: mover una imagen

Supón que conoces la corriente en cada punto: hacia dónde va y a qué velocidad. ¿Cómo mueves la tinta?

Lo primero que se piensa es: "este pixel tiene tinta, la envío hacia allá". Pero un pixel solo puede escribir en sí mismo.

**Dale la vuelta a la pregunta.** No preguntes a dónde va mi tinta. Pregunta **de dónde viene** la que hay aquí ahora. Si la corriente va hacia la derecha, vino de la izquierda:

```csharp
vec2 atras = pixel.Uv - corriente * dt;
color = textureLod(Antes, atras, 0f);
```

| Pixel | Corriente | Lee en |
| --- | --- | --- |
| 100 | 3 hacia la derecha | 97 |
| 100 | 2 hacia la izquierda | 102 |

A esto se le llama **advección**. Es la pieza más útil del capítulo.

Aquí la corriente es inventada: sale de cómo cambia el ruido, igual que en las partículas. Crea `Tinta.cs`:

```csharp title="Tinta.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesTinta
{
    public float Giro;      // ui: 0..4 default 1.6
    public float Olvido;    // ui: 0.9..1 default 0.985
    public float Entrada;   // ui: 0..2 default 1
}

// Lee la imagen que él mismo dejó en el fotograma anterior, la mueve un poco y añade tinta nueva.
public class Tinta : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesTinta Ajustes;
    [layout(0, 2)] protected sampler2D Antes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private vec2 Corriente(vec2 p)
    {
        float e = 0.05f;
        vec3 q = new vec3(p.X * 2.2f, p.Y * 2.2f, Datos.Time * 0.25f);
        float dy = Ruido.Capas(q + new vec3(0f, e, 0f), 3) - Ruido.Capas(q - new vec3(0f, e, 0f), 3);
        float dx = Ruido.Capas(q + new vec3(e, 0f, 0f), 3) - Ruido.Capas(q - new vec3(e, 0f, 0f), 3);
        return new vec2(dy, -dx) / (2f * e);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 p = Centrar(pixel.Uv);
        vec2 v = Corriente(p) * Ajustes.Giro;

        // La tinta que está aquí ahora estaba antes un poco atrás.
        vec2 atras = pixel.Uv - EnUv(v) * 0.007f;
        vec4 a = textureLod(Antes, atras, 0f);
        vec3 color = new vec3(a.X, a.Y, a.Z) * Ajustes.Olvido;

        for (int i = 0; i < 3; i++)
        {
            float t = Datos.Time * 0.7f + i * 2.0944f;
            vec2 fuente = new vec2(cos(t) * 0.8f, sin(t * 1.3f) * 0.5f);
            vec3 tono = 0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + i * 2.0944f + Datos.Time * 0.3f);
            color += tono * tono * (exp(-dot(p - fuente, p - fuente) * 220f) * 0.35f * Ajustes.Entrada);
        }
        return new vec4(min(color, new vec3(4f)), 1f);
    }
}
```

![Tres fuentes de tinta en una corriente inventada](../../assets/expert/tinta.jpg)

Para muchos efectos es suficiente: magia, vapor, bordes de un portal.

## Parte 2: que la corriente se mueva sola

En un fluido de verdad, la corriente **también viaja con la corriente**. Un remolino se desplaza, choca con otro y se parte. Entonces hay que guardar la velocidad y actualizarla, como se hizo con la altura del agua.

Cada pixel guarda cuatro números: la velocidad en `X` y en `Y`, la densidad y el humo. En cada paso:

| Paso | Regla en palabras | Efecto |
| --- | --- | --- |
| 1 | Todo viaja con la corriente | El humo avanza y se enrosca |
| 2 | Donde el fluido se junta, la densidad sube | Se detecta el choque |
| 3 | Lo denso empuja hacia lo vacío | El fluido se aparta en lugar de amontonarse |
| 4 | Se refuerzan los giros pequeños | El detalle no se borra |
| 5 | El humo caliente sube, y hay fuentes que empujan | Empieza el movimiento |

El paso 3 es el que lo convierte en un fluido. Sin él, dos chorros que chocan se atravesarían. Con él, se apartan hacia los lados y nacen los remolinos.

El paso 4 corrige un defecto del paso 1. Leer entre dos pixeles mezcla sus valores, y eso borra un poco el detalle en cada imagen. La solución mide cuánto gira el fluido en cada punto y empuja en esa misma dirección.

Crea `Humo.cs`:

```csharp title="Humo.cs"
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesHumo
{
    public float Fuerza;     // ui: 0..2 default 0.3
    public float Remolino;   // ui: 0..0.5 default 0.08
    public float Olvido;     // ui: 0.97..1 default 0.9985
}

// Un fluido en un solo pase. xy: velocidad, z: densidad, w: humo.
public class Humo : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesHumo Ajustes;
    [layout(0, 2)] protected sampler2D Antes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Giro(vec2 uv, vec2 h, vec2 v)
    {
        return textureLod(Antes, uv + h, 0f).Y - textureLod(Antes, uv - h, 0f).Y - textureLod(Antes, uv + v, 0f).X + textureLod(Antes, uv - v, 0f).X;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        // Un pixel a la derecha y un pixel hacia arriba, medidos en UV.
        float lado = 2f / Datos.Resolution.Y;
        vec2 h = EnUv(new vec2(lado, 0f));
        vec2 v = EnUv(new vec2(0f, lado));
        float dt = 0.25f;

        vec4 c = textureLod(Antes, pixel.Uv, 0f);
        vec4 der = textureLod(Antes, pixel.Uv + h, 0f);
        vec4 izq = textureLod(Antes, pixel.Uv - h, 0f);
        vec4 arr = textureLod(Antes, pixel.Uv + v, 0f);
        vec4 aba = textureLod(Antes, pixel.Uv - v, 0f);
        // Al empezar, la densidad vale 1 en todas partes.
        if (Datos.Time < 0.05f || c.Z < 0.1f) { return new vec4(0f, 0f, 1f, 0f); }

        // 1. Lo que hay aquí ahora venía de atrás: velocidad, densidad y humo viajan juntos.
        vec4 viene = textureLod(Antes, pixel.Uv - (h * c.X + v * c.Y) * dt, 0f);
        vec2 velocidad = new vec2(viene.X, viene.Y);
        float humo = viene.W * Ajustes.Olvido;

        // 2. La densidad baja donde el fluido se separa y sube donde se junta.
        float separa = (der.X - izq.X + arr.Y - aba.Y) * 0.5f;
        float densidad = clamp(viene.Z - dt * separa * c.Z, 0.5f, 3f);
        densidad = mix(densidad, 1f, 0.004f);
        vec2 cambio = new vec2(der.Z - izq.Z, arr.Z - aba.Z) * 0.5f;

        // 3. Los vecinos arrastran un poco, y la presión empuja desde lo denso hacia lo vacío.
        vec2 arrastre = new vec2(der.X + izq.X + arr.X + aba.X - 4f * c.X, der.Y + izq.Y + arr.Y + aba.Y - 4f * c.Y);
        velocidad += arrastre * 0.1f - cambio * 0.9f;

        // 4. Refuerza los remolinos pequeños, que el cálculo tiende a borrar.
        float giro = Giro(pixel.Uv, h, v);
        vec2 haciaElGiro = new vec2(abs(Giro(pixel.Uv + v, h, v)) - abs(Giro(pixel.Uv - v, h, v)), abs(Giro(pixel.Uv - h, h, v)) - abs(Giro(pixel.Uv + h, h, v)));
        velocidad += haciaElGiro / (length(haciaElGiro) + 0.0001f) * (giro * Ajustes.Remolino);

        // 5. El humo sube, y dos fuentes lo empujan.
        velocidad += new vec2(0f, humo * 0.006f);
        vec2 p = Centrar(pixel.Uv);
        for (int i = 0; i < 2; i++)
        {
            float signo = i * 2f - 1f;
            vec2 fuente = new vec2(signo * 0.75f, -0.55f + 0.15f * sin(Datos.Time * 1.3f + i * 2f));
            float cerca = exp(-dot(p - fuente, p - fuente) * 220f);
            vec2 empuje = new vec2(-signo, 0.75f + 0.5f * sin(Datos.Time * 0.9f + i));
            velocidad += empuje * (cerca * Ajustes.Fuerza * 0.5f);
            humo += cerca * 0.07f;
        }

        // En los bordes no hay salida.
        vec2 borde = 0.5f - abs(pixel.Uv - 0.5f);
        velocidad = velocidad * smoothstep(0f, 0.02f, min(borde.X, borde.Y));
        return new vec4(clamp(velocidad, new vec2(-12f), new vec2(12f)), densidad, min(humo, 4f));
    }
}

public struct AjustesVerHumo
{
    public int Vista;       // ui: 0..2 default 0
}

public class VerHumo : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesVerHumo Ajustes;
    [layout(0, 2)] protected sampler2D Fluido;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 f = textureLod(Fluido, pixel.Uv, 0f);
        if (Ajustes.Vista == 1) { return new vec4(f.X * 0.12f + 0.5f, f.Y * 0.12f + 0.5f, 0.5f, 1f); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3((f.Z - 0.5f) * 0.6f), 1f); }

        // El humo es la altura: su cambio da la luz. La velocidad lo calienta.
        vec2 h = EnUv(new vec2(0.006f, 0f));
        vec2 v = EnUv(new vec2(0f, 0.006f));
        float dx = textureLod(Fluido, pixel.Uv + h, 0f).W - textureLod(Fluido, pixel.Uv - h, 0f).W;
        float dy = textureLod(Fluido, pixel.Uv + v, 0f).W - textureLod(Fluido, pixel.Uv - v, 0f).W;
        float luz = clamp(0.6f + dx * 0.7f - dy * 0.7f, 0.15f, 1.6f);
        float rapido = length(new vec2(f.X, f.Y));

        float lado = smoothstep(-0.7f, 0.7f, Centrar(pixel.Uv).X);
        vec3 tono = mix(new vec3(1f, 0.22f, 0.1f), new vec3(0.12f, 0.4f, 1f), lado);
        float cubre = 1f - exp(-f.W * 1.3f);
        vec3 color = mix(new vec3(0.008f, 0.01f, 0.025f), tono * luz * 0.7f, cubre);
        color += tono * (cubre * rapido * 0.12f) + new vec3(cubre * rapido * rapido * 0.004f);
        return new vec4(Color.APantalla(color), 1f);
    }
}
```

![El humo, su velocidad y su densidad](../../assets/expert/humo.jpg)

## Míralo

1. Elige `Humo`. En `Antes`, elige `1. Humo (previous frame)`. En **Drawing**, pon **Resolution** en **Half**.
2. Añade `VerHumo` y elige el primer pase en `Fluido`.
3. Pulsa reproducir y espera unos segundos.
4. Pon `Remolino` en `0`: el humo queda liso. Súbelo a `0.3`.
5. En `VerHumo`, pon `Vista` en `1`: cada color es una dirección.

![Conectar el humo consigo mismo y cambiar Remolino y Vista](../../assets/expert/es/see-fluids.mp4)

El fluido se calcula a la mitad del tamaño. Cuesta la cuarta parte y casi no se nota, porque el humo es suave.

## Cuándo usar cada cosa

| Quieres | Usa |
| --- | --- |
| Humo de fondo que nadie toca | Ruido que se mueve |
| Bordes y magia con mucho movimiento | Advección con una corriente inventada |
| Humo que se aparta cuando pasa el jugador | El fluido completo |
| Una explosión que se repite cien veces | Una animación grabada en una textura |

La última fila importa. Muchas explosiones de juegos se calculan una sola vez con un programa y se guardan como una hoja de imágenes. Simular en directo solo compensa si el jugador puede cambiar el resultado.

> Este método es una versión sencilla: guarda la densidad y deja que empuje. Los programas de animación calculan la presión con muchos pases por imagen, y el resultado es más exacto y más lento.

## Retos

1. Haz que el ratón empuje el humo. `Datos` puede tener un campo `Mouse`.
2. Pon un círculo sólido en medio. La velocidad dentro es `0`.
3. Usa la advección para que el nombre de tu juego se deshaga en humo.

## Explícalo tú

Explica por qué se pregunta "de dónde viene" y no "a dónde va".
