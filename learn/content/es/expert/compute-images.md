---
title: Compute con imágenes
summary: Cada hilo lee a sus vecinos y escribe el resultado en otro lugar. Con una regla muy simple crecen formas vivas.
order: 17
---

**El problema:** quieres que una mancha crezca sola sobre un escudo o una pared: coral, musgo, corrupción, escarcha. Cada punto tiene que mirar a sus vecinos y decidir qué hacer.

**Lo nuevo en este capítulo:** ahora un hilo sí lee casillas **de otros**. Y eso trae un peligro.

## El peligro

Supón que hay un solo buffer. Cada hilo lee sus vecinos y escribe su resultado en el mismo buffer:

| | Casilla 4 | Casilla 5 |
| --- | --- | --- |
| Antes | 10 | 20 |
| El hilo 4 escribe la media de las dos | **15** | 20 |
| El hilo 5 lee la casilla 4 | ¿10 o 15? | |

El hilo 5 puede leer el número viejo o el nuevo. Depende de quién llegó antes, y ya sabes que no hay orden. El resultado cambia de una imagen a otra.

**La solución: dos buffers.** Uno solo se lee y el otro solo se escribe. Así todos los hilos leen los números viejos, y nadie ve un resultado a medias. Después se copia el nuevo sobre el viejo, o se intercambian los dos.

Este intercambio se llama **ping-pong**. En el capítulo 21 lo harás con texturas. Con buffers es la misma idea.

## Las cuentas de los vecinos

Una casilla tiene ocho vecinas. Los cuatro lados están más cerca que las cuatro puntas, y por eso pesan más: `0.2` cada lado y `0.05` cada punta. En total suman `1`, así que el resultado es una **media**.

Si a la media le restas el valor propio, sabes si los vecinos tienen más que tú o menos:

| Yo | Media de los vecinos | Resta | Qué ocurre |
| --- | --- | --- | --- |
| 0.2 | 0.6 | 0.4 | Me llega de fuera |
| 0.5 | 0.5 | 0 | Nada |
| 0.9 | 0.3 | -0.6 | Se me escapa |

Esa resta es la **difusión**: todo tiende a repartirse. La usarás también para el calor, el humo y las ondas del agua.

## Dos sustancias

La forma sale de dos sustancias, A y B, y cuatro reglas:

1. A y B se reparten entre los vecinos. A se extiende el doble de rápido.
2. Donde hay A y mucho B, el A se convierte en B.
3. Se añade A poco a poco en todas partes.
4. El B desaparece poco a poco.

Ninguna regla dice "dibuja un anillo". Los anillos, las manchas y los laberintos aparecen solos. Se llama **reacción y difusión**, y cambiar dos números, `Alimento` y `Muerte`, cambia la forma por completo.

## El shader

Son tres partes: calcular, copiar y mostrar. Crea `Coral.cs`:

```csharp title="Coral.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesReaccion
{
    public float Time;
    public float Alimento;   // ui: 0.01..0.09 default 0.037
    public float Muerte;     // ui: 0.04..0.07 default 0.06
}

// Reacción y difusión: dos sustancias que se extienden y se transforman. A y B se leen de un buffer y se escriben en el otro.
public class Reaccion
{
    [buffer, layout(0, 0)] protected vec2[] Celdas;
    [buffer, layout(0, 1)] protected vec2[] Nuevas;
    [uniform, layout(0, 2)] protected AjustesReaccion Ajustes;

    private vec2 Vecinas(int x, int y)
    {
        vec2 cruz = Celdas[Rejilla.Casilla(x - 1, y)] + Celdas[Rejilla.Casilla(x + 1, y)] + Celdas[Rejilla.Casilla(x, y - 1)] + Celdas[Rejilla.Casilla(x, y + 1)];
        vec2 puntas = Celdas[Rejilla.Casilla(x - 1, y - 1)] + Celdas[Rejilla.Casilla(x + 1, y - 1)] + Celdas[Rejilla.Casilla(x - 1, y + 1)] + Celdas[Rejilla.Casilla(x + 1, y + 1)];
        return cruz * 0.2f + puntas * 0.05f;
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        int x = (int)id.X;
        int y = (int)id.Y;
        vec2 c = Celdas[Rejilla.Casilla(x, y)];
        vec2 v = Vecinas(x, y);

        // Al empezar, el buffer está lleno de ceros: aquí nacen las primeras manchas de B.
        if (Ajustes.Time < 0.1f || c.X + c.Y < 0.00001f)
        {
            float semilla = step(0.985f, Ruido.Azar(new vec3(floor(x / 6f), floor(y / 6f), 1f)));
            Nuevas[Rejilla.Casilla(x, y)] = new vec2(1f, semilla);
            return;
        }

        float a = 1f - c.X;
        float reaccion = c.X * c.Y * c.Y;
        float nx = c.X + (v.X - c.X) - reaccion + Ajustes.Alimento * a;
        float ny = c.Y + 0.5f * (v.Y - c.Y) + reaccion - (Ajustes.Alimento + Ajustes.Muerte) * c.Y;
        Nuevas[Rejilla.Casilla(x, y)] = clamp(new vec2(nx, ny), new vec2(0f), new vec2(1f));
    }
}

// Copia el resultado al buffer de lectura. Así el próximo paso lee números terminados.
public class PasarReaccion
{
    [buffer, layout(0, 0)] protected vec2[] Celdas;
    [buffer, layout(0, 1)] protected ImmutableArray<vec2> Nuevas;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        int c = Rejilla.Casilla((int)id.X, (int)id.Y);
        Celdas[c] = Nuevas[c];
    }
}

public class VerReaccion : Lienzo
{
    [buffer, layout(0, 1)] protected ImmutableArray<vec2> Nuevas;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Mezcla las cuatro casillas más cercanas, igual que hace un sampler con una textura.
    private float Leer(vec2 uv)
    {
        vec2 p = uv * new vec2(Rejilla.Ancho, Rejilla.Alto) - 0.5f;
        vec2 f = fract(p);
        int x = (int)floor(p.X);
        int y = (int)floor(p.Y);
        float abajo = mix(Nuevas[Rejilla.Casilla(x, y)].Y, Nuevas[Rejilla.Casilla(x + 1, y)].Y, f.X);
        float arriba = mix(Nuevas[Rejilla.Casilla(x, y + 1)].Y, Nuevas[Rejilla.Casilla(x + 1, y + 1)].Y, f.X);
        return mix(abajo, arriba, f.Y);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 t = 1.2f / new vec2(Rejilla.Ancho, Rejilla.Alto);
        vec2 uv = new vec2(pixel.Uv.X, Centrar(pixel.Uv).Y * 0.5f + 0.5f);    // la fila 0 queda abajo
        float h = Leer(uv);
        float dx = Leer(uv + new vec2(t.X, 0f)) - Leer(uv - new vec2(t.X, 0f));
        float dy = Leer(uv + new vec2(0f, t.Y)) - Leer(uv - new vec2(0f, t.Y));

        // La cantidad de sustancia es la altura: su cambio da la normal y con ella la luz.
        vec3 n = normalize(new vec3(-dx * 3f, -dy * 3f, 0.35f));
        vec3 l = normalize(new vec3(-0.5f, 0.7f, 0.6f));
        float luz = max(dot(n, l), 0f);
        float brillo = pow(max(dot(n, normalize(l + new vec3(0f, 0f, 1f))), 0f), 50f);
        vec3 coral = mix(new vec3(0.9f, 0.2f, 0.35f), new vec3(1f, 0.75f, 0.45f), smoothstep(0.2f, 0.4f, h));
        vec3 tono = mix(new vec3(0.02f, 0.05f, 0.12f), coral, smoothstep(0.08f, 0.25f, h));
        return new vec4(pow(tono * (0.25f + luz) + brillo * 0.7f * smoothstep(0.1f, 0.3f, h), new vec3(1f / 2.2f)), 1f);
    }
}
```

`Rejilla.Casilla` limita las coordenadas con `clamp`. Sin eso, un hilo del borde leería fuera del buffer. El número que sale depende de la tarjeta gráfica. **Comprueba siempre los bordes.**

`VerReaccion` usa la cantidad de B como **altura**. Al restar las alturas vecinas sale una pendiente, y con la pendiente se calcula la luz. Es la misma idea que las normales del capítulo 13.

![La reacción después de unos segundos](../../assets/expert/coral.jpg)

## Míralo

1. Elige `Reaccion`. Pon **Compute groups** en `64`, `40` y `1`. En **Buffers**, pon `163840` en `Celdas` y en `Nuevas`.
2. Añade `PasarReaccion` con los mismos **Compute groups**. En los dos buffers, elige **Shared with Reaccion**.
3. Añade `VerReaccion`. En `Nuevas`, elige también **Shared with Reaccion**.
4. Pulsa reproducir y espera unos segundos.
5. Cambia `Muerte` a `0.063` y después `Alimento` a `0.055`.

![Conectar los tres pases y cambiar Alimento y Muerte](../../assets/expert/es/see-compute-images.mp4)

| Alimento | Muerte | Qué aparece |
| --- | --- | --- |
| 0.037 | 0.06 | Anillos que se dividen |
| 0.055 | 0.062 | Laberinto |
| 0.03 | 0.062 | Puntos |

## Buffer o textura

En este capítulo la imagen está en un buffer. También puedes escribir en una **textura** desde un compute. Se llama textura de almacenamiento.

| | Buffer | Textura |
| --- | --- | --- |
| Leer entre dos pixeles | Lo calculas tú | El sampler lo hace gratis |
| Leer vecinos | Bien en horizontal, peor en vertical | Bien en las dos direcciones |
| Guardar estructuras | Sí | No: hasta cuatro números |

Para efectos de imagen en tu juego, usa una textura. Aquí usamos un buffer porque funciona igual en todas las tarjetas gráficas y se ve bien qué casilla toca cada hilo.

## Cuándo usarlo y cuándo no

| Usa compute para una imagen | Usa un pase de pantalla completa |
| --- | --- |
| Hay que hacer muchos pasos por imagen | Es un solo paso |
| La simulación tiene un tamaño propio | El resultado tiene el tamaño de la pantalla |
| Un hilo escribe en varios lugares | Cada pixel escribe solo el suyo |

## Retos

1. Haz crecer el coral solo dentro de un círculo. Usa `Formas.Circulo`.
2. Escribe el **juego de la vida**: cada casilla vive o muere según cuántas vecinas vivas tiene.
3. Usa la reacción como máscara para el efecto de corrupción de un modelo.

## Explícalo tú

Explica por qué con un solo buffer el resultado puede ser distinto cada vez, aunque el código sea el mismo.
