---
title: Nubes y volúmenes
summary: Un rayo que atraviesa el humo, suma luz en cada paso y pierde transparencia.
order: 23
---

**El problema:** una nube no tiene superficie. No hay un punto donde el rayo choque. Se puede entrar en ella, y la luz la atraviesa en parte.

## La idea

En el capítulo 6, el rayo avanzaba hasta tocar algo. Aquí **entra y sigue**. En cada paso hay que responder a tres preguntas:

1. ¿Cuánta nube hay en este punto?
2. ¿Cuánta luz le llega?
3. ¿Cuánto tapa lo que hay detrás?

Se llevan dos cuentas. `suma` es la luz que ya llegó a la cámara. `pasa` es cuánto se ve todavía de lo que hay detrás: empieza en `1` y baja.

## Cuánto tapa un trozo de nube

Ya conoces la función: `exp(-cantidad)`. Con cada trozo, pasa una parte de lo que quedaba:

| Trozo | Cantidad | Deja pasar | `pasa` |
| --- | --- | --- | --- |
| 1 | 0.5 | 0.61 | 0.61 |
| 2 | 0.5 | 0.61 | 0.37 |
| 3 | 0.5 | 0.61 | 0.22 |

Tres trozos de `0.5` dan lo mismo que uno de `1.5`: `exp(-1.5)` es `0.22`. Por eso el resultado casi no cambia si usas más o menos pasos, siempre que cada paso tenga en cuenta su largo. Esta regla se llama **ley de Beer**.

La luz de cada trozo se multiplica por `pasa`. Un trozo que está al fondo aporta poco, porque lo de delante lo tapa.

## La luz dentro de la nube

Para saber cuánta luz llega a un punto habría que lanzar otro rayo hacia el sol y medir cuánta nube hay en el camino. Con 48 pasos por rayo y otros 48 por paso serían más de dos mil cálculos por pixel.

El shader mide solo **dos puntos** en dirección a la luz. Es poco, pero basta para que un lado quede claro y el otro oscuro, y eso es lo que da el volumen.

## La forma

La densidad es un ruido al que se le resta una cantidad. `Cobertura` decide cuánto. Lo que queda por debajo de cero es aire vacío, y así aparecen los huecos.

## Los escalones

Con pocos pasos se ven capas, porque todos los rayos miden a las mismas distancias. La solución ya la usaste en las sombras: **que cada pixel empiece en un lugar un poco distinto**. Las capas se convierten en un grano fino.

## El shader

Crea `Nubes.cs`:

```csharp title="Nubes.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesNubes
{
    public int Pasos;       // ui: 8..96 default 48
    public float Densidad;  // ui: 0..4 default 1.2
    public float Cobertura; // ui: 0..1 default 0.4
    public int Azar;        // ui: 0..1 default 1
}

// Una nebulosa: el rayo avanza por el volumen y en cada paso suma luz y pierde transparencia.
public class Nebulosa : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesNubes Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Densidad(vec3 p, int detalle)
    {
        float forma = 1f - length(p * new vec3(0.62f, 1.05f, 0.62f));
        float n = Ruido.Capas(p * 2.4f + new vec3(0f, -Datos.Time * 0.08f, Datos.Time * 0.05f), detalle);
        return clamp((n - 1f + Ajustes.Cobertura + forma * 0.45f) * 2.6f, 0f, 1f) * smoothstep(0f, 0.35f, forma);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel, [gl_FragCoord] vec4 lugar)
    {
        vec2 q = Centrar(pixel.Uv);
        float giro = Datos.Time * 0.12f;
        vec2 o = Formas.Girar(new vec2(0f, -3.2f), giro);
        vec2 d = Formas.Girar(new vec2(q.X * 0.62f, 1f), giro);
        vec3 origen = new vec3(o.X, 0f, o.Y);
        vec3 rayo = normalize(new vec3(d.X, q.Y * 0.62f, d.Y));

        float paso = 3.4f / Ajustes.Pasos;
        // Cada pixel empieza en un punto distinto: las capas del volumen dejan de verse como escalones.
        float inicio = fract(52.9829f * fract(dot(new vec2(lugar.X, lugar.Y), new vec2(0.06711f, 0.00584f))));
        float t = 1.5f + (Ajustes.Azar == 1 ? inicio * paso : 0f);

        vec3 luzDir = normalize(new vec3(0.7f, 0.6f, -0.4f));
        vec3 suma = new vec3(0f);
        float pasa = 1f;
        for (int i = 0; i < Ajustes.Pasos; i++)
        {
            vec3 p = origen + rayo * t;
            float c = Densidad(p, 4);
            if (c > 0.005f)
            {
                float delante = Densidad(p + luzDir * 0.18f, 2) + Densidad(p + luzDir * 0.42f, 2);
                float luz = exp(-delante * 3f);
                vec3 dentro = mix(new vec3(0.1f, 0.25f, 0.9f), new vec3(1f, 0.25f, 0.55f), smoothstep(-0.4f, 0.5f, p.Y + 0.3f * p.X));
                vec3 color = dentro * dentro * 0.3f + new vec3(1f, 0.5f, 0.22f) * luz * 0.8f + new vec3(0.15f, 0.6f, 1f) * (exp(-dot(p, p) * 7f) * 3f);

                float queda = exp(-c * Ajustes.Densidad * paso * 5f);
                suma += color * (pasa * (1f - queda));
                pasa *= queda;
                if (pasa < 0.01f) { break; }
            }
            t += paso;
        }

        float estrella = step(0.9985f, Ruido.Azar(floor(new vec3(q.X * 130f, q.Y * 130f, 3f))));
        vec3 fondo = new vec3(0.012f, 0.014f, 0.035f) + estrella * 0.7f;
        return new vec4(Color.APantalla(suma + fondo * pasa), 1f);
    }
}
```

![La nebulosa](../../assets/expert/nebulosa.jpg)

## Míralo

1. Elige `Nebulosa` y pulsa reproducir.
2. Baja `Pasos` a `12`. Aparece el grano.
3. Pon `Azar` en `0`: ahora ves las capas.
4. Mueve `Cobertura` y `Densidad`.

![Cambiar los pasos, el azar y la cobertura](../../assets/expert/es/see-volumes.mp4)

El grano que queda con pocos pasos se puede quitar casi gratis. Es el tema del capítulo siguiente.

## En un juego

- **Niebla** en un valle, con rayos de luz.
- **Humo, polvo y explosiones** en los que se puede entrar.
- **El aura de un personaje**, con volumen de verdad.

Los juegos casi siempre calculan los volúmenes a la mitad o a un cuarto del tamaño de la pantalla, con pocos pasos, y después limpian el resultado.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| La cámara puede entrar o girar alrededor | Una nube lejana que siempre se ve igual: basta una imagen |
| La luz tiene que cambiar dentro | Un humo pequeño: unas cuantas partículas cuestan menos |

## Retos

1. Haz una niebla que solo exista cerca del suelo.
2. Pon un relámpago dentro: una luz que aparece un instante en un punto al azar.
3. Convierte la nebulosa en un anillo. Solo cambia `forma`.

## Explícalo tú

Explica qué diferencia hay entre "la luz que llega" y "lo que tapa", y por qué se llevan dos cuentas.
