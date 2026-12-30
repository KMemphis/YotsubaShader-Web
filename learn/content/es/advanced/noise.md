---
title: Ruido
summary: Crea números que parecen al azar y cambian con suavidad, para que tus efectos dejen de verse perfectos.
order: 12
---

**Lo que quieres conseguir:** formas irregulares. El fuego, el humo, el óxido y las grietas no tienen bordes rectos.

**¿Qué necesitas?** Un número que cambie de un lugar a otro sin seguir un patrón visible, y que lo haga **sin saltos**. A eso se le llama ruido.

**¿Qué necesito para eso?** Dos piezas: números que parezcan al azar y una forma de unirlos con suavidad.

## Pieza 1: un número que parece al azar

La GPU no tiene azar de verdad, y es una suerte. Si el número cambiara en cada fotograma, la imagen parpadearía. Necesitamos una función que dé **siempre el mismo número para el mismo lugar**, pero que no se parezca al del lugar vecino.

Se consigue multiplicando por números raros y quedándose con los decimales. Es lo que hace `Azar`. Los valores `0.1031` y `33.33` no significan nada: se eligieron porque dan buen resultado.

## Pieza 2: unir los números con suavidad

Divide el espacio en cubos de lado 1, que llamaremos celdas. `floor(p)` dice en qué celda estás, y `fract(p)` dice en qué parte de ella.

Cada esquina de la celda tiene su número al azar. Un cubo tiene ocho esquinas, así que hay ocho números. El valor de tu punto es una mezcla de los ocho, y cuentan más las esquinas cercanas.

Mezclar es `mix`. Se hace en tres pasos: cuatro mezclas en `X`, dos en `Y` y una en `Z`. La línea `f * f * (3f - 2f * f)` suaviza la mezcla para que no se vean los bordes de las celdas. Es la misma cuenta que hace `smoothstep` por dentro.

## Pieza 3: varias capas

Una sola capa produce manchas del mismo tamaño. En la naturaleza hay formas grandes con detalles medianos y detalles pequeños. Se consigue sumando capas:

| Capa | Tamaño de las manchas | Fuerza |
| --- | --- | --- |
| 1 | Grande | 0.5 |
| 2 | La mitad | 0.25 |
| 3 | La cuarta parte | 0.125 |

Al final se divide entre la suma de las fuerzas, para que el resultado siga entre `0` y `1`.

## El código

Crea `Ruido.cs`. Es una clase estática, sin recursos y sin stages. Cualquier shader puede llamarla:

```csharp title="Ruido.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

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

Y `VerRuido.cs` para mirarlo:

```csharp title="VerRuido.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesRuido
{
    public float Tamano;     // ui: 1..20 default 4
    public int Capas;        // ui: 1..6 default 1
}

public class VerRuido : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesRuido Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float ruido = Ruido.Capas(pixel.Local * Ajustes.Tamano, Ajustes.Capas);
        return new vec4(new vec3(ruido), 1f);
    }
}
```

## Míralo en el Shader Viewer

1. Elige `VerRuido` en la lista y pon la vasija en **Shape**.
2. En **Uniforms**, sube `Capas` de una en una. Cada capa añade detalles más pequeños.
3. Mueve `Tamano`. Con un valor alto, las manchas son más pequeñas y hay más.

![Subir las capas del ruido y cambiar su tamaño](../../assets/advanced/es/see-noise.mp4)

![La vasija con una, tres y seis capas de ruido](../../assets/advanced/ruido.jpg)

El ruido usa la posición en 3D y no la UV. Por eso no se notan cortes: dos puntos que están juntos en el modelo tienen valores parecidos, aunque en la textura estén lejos.

Ahora puedes completar el taller. Añade esta línea en `Taller.cs`, después de la prueba `8`:

```csharp title="Taller.cs"
        if (Ajustes.Prueba == 9) { numero = Ruido.Capas(p / ancho, 4); }
```

## Cuatro formas de usar el ruido

Aprende estas cuatro. Las vas a combinar en todos los capítulos que quedan:

1. **Como máscara.** `smoothstep(0.5f, 0.6f, ruido)` crea manchas con borde.
2. **Para romper un borde.** `p.Y + (ruido - 0.5f) * 0.3f` convierte una altura recta en una línea irregular.
3. **Como líneas finas.** `1f - abs(ruido * 2f - 1f)` vale `1` justo donde el ruido vale `0.5`. Con `pow` quedan venas.
4. **En movimiento.** `Ruido.Capas(p - new vec3(0f, Datos.Time, 0f), 4)` hace subir el dibujo.

La segunda usa `ruido - 0.5f` para que el borde se mueva por igual hacia arriba y hacia abajo.

## Retos

1. Estira el ruido: multiplica `p` por `new vec3(6f, 1f, 6f)`. ¿A qué material se parece?
2. Haz óxido: mezcla el color de la espada con un marrón, usando la primera forma.
3. Lee el ruido en un punto que otro ruido ha movido: `Ruido.Capas(p + Ruido.Capas(p, 3), 4)`. Compáralo con el normal. Volverás a verlo en el capítulo de la energía.
