---
title: Mipmaps
summary: Copias cada vez más pequeñas de una textura. La GPU elige la adecuada usando las derivadas.
order: 8
---

**El problema:** una textura de 512 × 512 sobre un suelo se ve bien de cerca. De lejos, se llena de puntos que parpadean al moverse. Además, el juego va más lento.

## Por qué ocurre

Los puntos de una textura se llaman **texels**. De lejos, un solo pixel de la pantalla cubre muchos texels. Pero la GPU lee solo unos pocos y descarta los demás. Al mover la cámara un poco, lee otros, y el color salta.

**¿Qué necesito?** El color **medio** de todos los texels que caben en el pixel.

**¿Y para eso?** Sumarlos. Pero a lo lejos pueden ser miles, y hacerlo en cada pixel sería lentísimo.

**¿Entonces?** Se calculan antes, una sola vez. Se guardan copias de la textura, cada una con la mitad de ancho y de alto que la anterior. Cada texel de una copia es la media de cuatro texels de la anterior. Esas copias son los **mipmaps**.

| Nivel | Tamaño | Un texel resume |
| --- | --- | --- |
| 0 | 512 × 512 | 1 texel |
| 1 | 256 × 256 | 4 |
| 2 | 128 × 128 | 16 |
| 3 | 64 × 64 | 64 |
| 9 | 1 × 1 | La imagen entera |

Todas las copias juntas ocupan solo un tercio más de memoria.

## Qué nivel usa cada pixel

**¿Qué necesito?** El nivel donde un texel mide lo mismo que un pixel.

**¿Y para eso?** Saber cuántos texels recorre un pixel. Eso ya lo sabes calcular: es una **derivada**, la de las UV multiplicada por el tamaño de la textura.

Cada nivel reduce el tamaño a la mitad. Entonces la pregunta es: ¿cuántas veces tengo que dividir entre 2 para llegar a 1? Eso es `log2`:

| Texels por pixel | `log2` | Nivel |
| --- | --- | --- |
| 1 | 0 | 0 |
| 2 | 1 | 1 |
| 8 | 3 | 3 |
| 6 | 2.58 | Entre 2 y 3: mezcla los dos |

Cuando escribes `texture(Suelo, uv)`, la GPU hace esta cuenta sola. Por eso esa función solo elige el nivel en ⟦Fragment⟧: necesita las derivadas.

## El shader

Este suelo te deja ver el nivel que elige cada pixel. Crea `Mipmaps.cs`:

```csharp title="Mipmaps.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesMipmaps
{
    public int Modo;        // ui: 0..2 default 0
    public float Nivel;     // ui: 0..9 default 0
}

// Un suelo con textura. 0: la GPU elige el nivel, 1: siempre el nivel que digas, 2: colores según el nivel elegido.
public class Mipmaps : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesMipmaps Ajustes;
    [layout(0, 2)] protected sampler2D Suelo;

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
        float bajada = max(0.35f - p.Y, 0.001f);
        vec2 uv = new vec2(p.X, 1f) / bajada * 1.4f + new vec2(0f, Datos.Time * 0.15f);

        // El mismo cálculo que hace la GPU: cuántos texels recorre un pixel, y su logaritmo.
        vec2 dx = dFdx(uv) * 512f;
        vec2 dy = dFdy(uv) * 512f;
        float nivel = max(0.5f * log2(max(dot(dx, dx), dot(dy, dy))), 0f);

        vec4 c = textureGrad(Suelo, fract(uv), dFdx(uv), dFdy(uv));
        vec3 color = new vec3(c.X, c.Y, c.Z);
        if (Ajustes.Modo == 1)
        {
            vec4 fijo = textureLod(Suelo, fract(uv), Ajustes.Nivel);
            color = new vec3(fijo.X, fijo.Y, fijo.Z);
        }
        if (Ajustes.Modo == 2)
        {
            vec3 tono = 0.5f + 0.5f * cos(6.2832f * (floor(nivel) * 0.13f + new vec3(0f, 0.33f, 0.67f)));
            color = color * tono * 1.6f;
        }
        return new vec4(p.Y > 0.349f ? new vec3(0.03f, 0.04f, 0.07f) : color, 1f);
    }
}
```

Hay tres formas de leer una textura, y conviene conocerlas:

| Lectura | Quién elige el nivel | Dónde se usa |
| --- | --- | --- |
| `texture(t, uv)` | La GPU | Lo normal en ⟦Fragment⟧ |
| `textureLod(t, uv, nivel)` | Tú | En ⟦Vertex⟧, en compute, o para desenfocar |
| `textureGrad(t, uv, dx, dy)` | La GPU, con las derivadas que tú le das | Cuando las UV tienen saltos |

La última resuelve un problema concreto. `fract(uv)` salta de 1 a 0 en cada baldosa. En ese salto la derivada es enorme, la GPU elige el nivel más pequeño y aparece una línea gris. `textureGrad` recibe las derivadas de `uv`, sin el salto, y la línea desaparece.

![El suelo con niveles automáticos, con un nivel fijo y con un color por nivel](../../assets/expert/mipmaps.jpg)

## Míralo

1. Elige `Mipmaps`. En **Textures**, elige una imagen de **Included** para `Suelo`.
2. Pon `Modo` en `1` y `Nivel` en `0`: así se vería sin mipmaps. Pulsa reproducir y mira el horizonte.
3. Sube `Nivel` a `5`: todo queda borroso.
4. Pon `Modo` en `2`. Cada color es un nivel.

![Comparar el nivel automático, el nivel fijo y los colores por nivel](../../assets/expert/es/see-mipmaps.mp4)

## Usos que quizá no esperas

- **Desenfocar casi gratis.** Leer un nivel alto da una imagen borrosa con una sola lectura. Sirve para reflejos en materiales ásperos y para fondos de menú.
- **Brillo medio de la pantalla.** El último nivel es un solo texel con la media de toda la imagen. Con él, un juego ajusta la exposición.

## Cuándo usarlos y cuándo no

| Úsalos | No los uses |
| --- | --- |
| Texturas sobre modelos y suelos | Iconos de interfaz que siempre se ven a su tamaño |
| Imágenes que quieres leer borrosas | Texturas que guardan datos exactos: la media de dos datos puede no tener sentido |

En tu motor, los mipmaps se activan al importar la textura. Suele haber una casilla llamada *Generate mipmaps*. Para el suelo, activa también el **filtro anisotrópico**: lee varios puntos a lo largo de la dirección en que la textura se aplasta, y se ve nítido visto de lado.

## Retos

1. Haz que el nivel dependa de la distancia al centro de la pantalla: nítido en el centro y borroso en los bordes.
2. Suma `1` al nivel automático. ¿Qué ganas y qué pierdes?
3. Aplica la misma idea a la rejilla del capítulo 4. ¿Qué parte de aquel shader hacía el papel del último nivel?

## Explícalo tú

Explica por qué una textura **más pequeña** hace que un objeto lejano se vea **mejor**.
