---
title: Un modelo con varias texturas
summary: Qué guarda cada textura de un modelo, por qué hacen falta varias y cómo leerlas desde una clase base.
order: 7
---

**Lo que quieres conseguir:** que cada parte del modelo tenga su propio color y su propio material.

**¿Qué necesitas?** Un dato distinto para cada pixel del modelo. Eso es justo lo que da una textura.

## Una textura es una tabla de números

Solemos pensar que una textura es una foto. Para un shader es una tabla: le das una coordenada UV y te devuelve cuatro números, `X`, `Y`, `Z` y `W`. Esos números pueden ser un color, y también pueden ser cualquier otra cosa.

Los modelos de este tutorial traen tres texturas:

| Textura | Qué guarda | Dónde está el dato |
| --- | --- | --- |
| Color | El color de la superficie | `X`, `Y`, `Z` |
| Normal | Hacia dónde mira cada detalle pequeño | `X`, `Y`, `Z` |
| Rugosidad y metal | Si es áspero o liso, y si es metal | `Y` es la rugosidad, `Z` es el metal |

La **rugosidad** va de `0`, muy pulido, a `1`, muy áspero. El **metal** suele valer `0` o `1`: algo es metal o no lo es.

## Primero, dos conversiones de color

En el capítulo anterior viste que hay que calcular con cantidades de luz. Las imágenes de color se guardan listas para la pantalla, así que hay que convertirlas al leerlas. Crea `Color.cs`:

```csharp title="Color.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public static class Color
{
    // El color de una imagen pasa a cantidad de luz, para poder calcular con él.
    public static vec3 ALuz(vec3 color)
    {
        return pow(color, new vec3(2.2f));
    }

    // La cantidad de luz pasa a ser un color de pantalla, entre 0 y 1.
    public static vec3 APantalla(vec3 luz)
    {
        vec3 x = luz * 0.8f;
        vec3 curva = x * (x * 2.51f + 0.03f) / (x * (x * 2.43f + 0.59f) + 0.14f);
        return pow(clamp(curva, new vec3(0f), new vec3(1f)), new vec3(1f / 2.2f));
    }
}
```

`ALuz` deshace la conversión de la imagen. `APantalla` hace el camino contrario, y además resuelve otro problema: un efecto puede producir mucha más luz que `1`, y la pantalla no puede mostrarla. La curva deja casi iguales los valores pequeños y comprime los grandes, para que las zonas muy claras no se conviertan en una mancha blanca.

Las normales, la rugosidad y el metal **no se convierten**. No son colores: son medidas.

## La clase base de los modelos

Crea `Modelo.cs`. Deriva de `Escena`, así que ya tiene los datos de la escena y las funciones de dirección:

```csharp title="Modelo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public abstract class Modelo : Escena
{
    [layout(0, 2)] protected sampler2D MapaColor;
    [layout(0, 3)] protected sampler2D MapaNormal;
    [layout(0, 4)] protected sampler2D MapaRugosidadMetal;

    protected vec3 LeerColor(vec2 uv)
    {
        return Color.ALuz(Tres(texture(MapaColor, uv)));
    }

    protected float LeerRugosidad(vec2 uv)
    {
        return max(texture(MapaRugosidadMetal, uv).Y, 0.05f);
    }

    protected float LeerMetal(vec2 uv)
    {
        return texture(MapaRugosidadMetal, uv).Z;
    }
}
```

{{glsl msl wgsl spirv: Las texturas usan los números `2`, `3` y `4`, porque `0` es `Datos` y `1` queda libre para los ajustes de cada shader.}}{{hlsl: Las texturas usan `t0`, `t1` y `t2`, porque en HLSL tienen su propia cuenta: los datos van aparte, con `b0` para `Datos` y `b1` para los ajustes de cada shader.}}{{hlsl msl wgsl:  `Filtro` es un sampler: indica cómo se lee una textura cuando el punto cae entre dos pixeles de la imagen. Las tres texturas usan el mismo.}}{{msl:  En Metal, leer una textura da un `vec4<float>`, así que la clase añade otra versión de `Tres` que lo acepta.}}

`max(..., 0.05f)` evita una rugosidad de cero. Con cero, la fórmula del reflejo que verás más adelante dividiría entre cero.

## Mira las texturas

Crea `VerTexturas.cs`:

```csharp title="VerTexturas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesVer
{
    public int Mapa;     // ui: 0..3 default 0
}

public class VerTexturas : Modelo
{
    [uniform, layout(0, 1)]
    protected AjustesVer Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 color = Tres(texture(MapaColor, pixel.Uv));

        if (Ajustes.Mapa == 1)
        {
            color = Tres(texture(MapaNormal, pixel.Uv));
        }
        if (Ajustes.Mapa == 2)
        {
            color = new vec3(LeerRugosidad(pixel.Uv));
        }
        if (Ajustes.Mapa == 3)
        {
            color = new vec3(LeerMetal(pixel.Uv));
        }

        return new vec4(color, 1f);
    }
}
```

Elígelo, pon el dragón en **Shape** y mueve **Mapa**:

![Elegir VerTexturas con el dragón, mover Mapa y mirar la columna Textures](../../assets/advanced/es/see-textures.mp4)

![El dragón con su textura de color, su textura de normales y su rugosidad](../../assets/advanced/texturas.jpg)

En la columna **Textures** verás que el Shader Viewer ha conectado cada textura por su nombre. `MapaNormal` recibe la textura de normales porque contiene «Norm», y `MapaRugosidadMetal` contiene «Metal». Si usas otro nombre y no acierta, elige la textura en el grupo **From the model**.

## Razona antes de seguir

Una textura es un dato que puedes usar **para cualquier cosa**. Que se llame rugosidad no te obliga a usarla para la luz:

- `LeerMetal(uv)` es una máscara de las partes metálicas. Multiplica un efecto por ella y solo brillará el metal.
- El azul de la textura de color, menos el rojo, es una máscara de las partes azules.

Así consigues que un efecto respete los detalles del modelo.

## Retos

1. Muestra solo las partes azules del dragón: `Saturar(color.Z - color.X)`.
2. Pinta de rojo las zonas ásperas y de azul las lisas con `mix`.
3. Cambia el color de las partes doradas sin tocar el resto. ¿Qué dos canales son altos en el dorado?
