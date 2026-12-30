---
title: Azar y acumulación
summary: Calcula poco en cada imagen, cambia el azar y promedia con las anteriores. Es la base de la imagen moderna.
order: 24
---

**El problema:** las sombras suaves, los volúmenes y los reflejos necesitan muchas lecturas por pixel. No hay tiempo para todas en una sola imagen.

## La idea

**¿Qué necesito?** 100 lecturas por pixel.

**¿Tienen que ser ahora?** No. La imagen siguiente será casi igual a esta.

**Entonces:** haz unas pocas en cada imagen, en lugares **distintos** cada vez, y promedia con las anteriores.

| Imagen | Lecturas en esta imagen | Lecturas acumuladas |
| --- | --- | --- |
| 1 | 12 | 12 |
| 2 | 12 | 24 |
| 8 | 12 | 96 |

En ocho imágenes, menos de una séptima de segundo, ya casi llegas a 100.

## Un promedio sin guardar todas las imágenes

No hace falta guardar las cien últimas. Con una es suficiente:

```csharp
promedio = mix(promedio, ahora, 0.08f);
```

El promedio se acerca un 8 % a la imagen nueva cada vez. Las antiguas pesan cada vez menos y desaparecen solas.

| `Nuevo` | Se parece a promediar | Resultado |
| --- | --- | --- |
| 1 | 1 imagen | Todo el grano |
| 0.2 | unas 9 | Poco grano |
| 0.08 | unas 24 | Casi limpio |
| 0.02 | unas 99 | Limpio, pero tarda en cambiar |

La textura del promedio usa el ping-pong del capítulo 21: el shader lee su propia imagen anterior.

## Las estelas

Si algo se mueve, el promedio mezcla el lugar donde estaba con el lugar donde está. Queda una estela.

**¿Qué necesito?** Saber si el color guardado sigue siendo posible aquí.

**¿Y cómo lo sé?** Miro los nueve pixeles de alrededor en la imagen nueva. Si el color guardado es más oscuro que todos o más claro que todos, ya no pertenece a este lugar. Entonces lo **limito** a ese rango.

| Colores de alrededor | Guardado | Se usa |
| --- | --- | --- |
| Entre 0.2 y 0.5 | 0.4 | 0.4 |
| Entre 0.2 y 0.5 | 0.9 | 0.5: era una estela |

## El shader

Crea `Acumular.cs`:

```csharp title="Acumular.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesAcumular
{
    public float Nuevo;     // ui: 0.02..1 default 0.08
    public int Frame;
}

// Mezcla el fotograma nuevo con el promedio de los anteriores. El ruido se va; lo que no cambia se queda.
public class Acumular : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesAcumular Ajustes;
    [layout(0, 2)] protected sampler2D Escena;
    [layout(0, 3)] protected sampler2D Promedio;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private vec3 Leer(vec2 uv)
    {
        vec4 c = textureLod(Escena, uv, 0f);
        return new vec3(c.X, c.Y, c.Z);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 t = 1f / Datos.Resolution;
        vec3 ahora = Leer(pixel.Uv);
        vec3 menor = ahora;
        vec3 mayor = ahora;
        for (int y = -1; y <= 1; y++)
        {
            for (int x = -1; x <= 1; x++)
            {
                vec3 v = Leer(pixel.Uv + new vec2(x, y) * t);
                menor = min(menor, v);
                mayor = max(mayor, v);
            }
        }

        // El promedio no puede salirse de los colores que hay alrededor: así no deja estelas.
        vec4 p = textureLod(Promedio, pixel.Uv, 0f);
        vec3 antes = clamp(new vec3(p.X, p.Y, p.Z), menor, mayor);
        float parte = Ajustes.Frame < 2 ? 1f : Ajustes.Nuevo;
        return new vec4(mix(antes, ahora, parte), 1f);
    }
}
```

![La nebulosa con 12 pasos: una sola imagen y el promedio](../../assets/expert/acumular.jpg)

## Míralo

1. Elige `Nebulosa` y pon `Pasos` en `12`.
2. Añade `Acumular`. En `Escena`, elige el primer pase. En `Promedio`, elige `2. Acumular (previous frame)`.
3. Pulsa reproducir. Pon `Nuevo` en `1` y después en `0.08`.
4. Pon `Nuevo` en `0.02`: la imagen queda limpia, pero el movimiento se arrastra.

![Conectar el promedio y mover Nuevo](../../assets/expert/es/see-accumulate.mp4)

El grano de `Nebulosa` depende solo del lugar del pixel. Para que el promedio funcione mejor, el azar tiene que cambiar en cada imagen. Es el primer reto.

## Qué azar usar

No todo el azar es igual. Con números al azar de verdad, unos pixeles salen juntos y otros separados, y se ven manchas.

| Azar | Dónde aparece | Aspecto |
| --- | --- | --- |
| `Ruido.Azar` | Elegir el color de una casilla | Manchas irregulares |
| `52.9829 * fract(...)` | Sombras y volúmenes de este tutorial | Los vecinos siempre son distintos: grano muy fino |
| Textura de **ruido azul** | Muchos juegos | El grano que menos se nota |

El segundo se llama *interleaved gradient noise*, y solo cuesta una línea.

## Cuando se mueve la cámara

En un juego la cámara casi nunca está quieta, y el promedio leería un lugar equivocado. Se resuelve guardando un **vector de movimiento** por pixel: dónde estaba este punto en la imagen anterior. Después se lee el promedio **ahí**. Es la misma pregunta de los fluidos: ¿de dónde viene lo que está aquí?

Con esto entiendes varias siglas famosas:

- **TAA** suaviza los bordes: mueve la cámara menos de un pixel en cada imagen y promedia.
- **DLSS, FSR y XeSS** dibujan a menor tamaño y completan los detalles con las imágenes anteriores.
- **Ray tracing en tiempo real**: uno o dos rayos por pixel, y el resto sale del pasado.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| El efecto necesita muchas muestras | La imagen cambia por completo cada vez |
| El resultado cambia despacio | Texto e interfaz: tienen que ser nítidos desde el primer momento |

## Retos

1. Añade `Frame` a `Nebulosa` y haz que el inicio de cada rayo cambie. Pista: suma `Frame * 0.618f` dentro de `fract`.
2. Haz que `Nuevo` sea mayor donde la imagen cambió mucho.
3. Aplica `Acumular` a las sombras con `4` lecturas.

## Explícalo tú

Explica por qué el grano desaparece al promediar, y por qué el azar tiene que cambiar en cada imagen.
