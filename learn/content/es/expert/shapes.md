---
title: Formas con distancias
summary: Una sola función de distancia da la forma, el borde, la sombra y el brillo. A esto se le llama SDF.
order: 5
---

**El problema:** quieres un icono, un marco o un símbolo que se vea perfecto a cualquier tamaño, con borde, sombra y brillo. Con una imagen necesitas varias texturas, y al acercarte se ven los pixeles.

## La idea

En lugar de guardar los pixeles de la forma, usa una función que responde a una sola pregunta: **¿a qué distancia está este punto del borde?**

- Si el resultado es negativo, el punto está dentro.
- Si es cero, está justo en el borde.
- Si es positivo, está fuera.

Esa función se llama **distancia con signo**. En inglés, *signed distance function*, y por eso la verás escrita como **SDF**.

El color de la forma es lo de menos. Lo valioso es que el número dice **cuánto falta**, y con eso se construye todo lo demás:

| Quieres | Cuenta con `d` |
| --- | --- |
| Rellenar la forma | `d < 0` |
| Un borde | `abs(d) - grosor` |
| Hacerla más grande y redonda | `d - cantidad` |
| Un brillo alrededor | `exp(-d * fuerza)` |
| Una sombra | La misma función, en un punto desplazado |

## Las cuentas de un círculo

La distancia de un punto al centro es `length(p)`. Si le restas el radio, queda la distancia al borde. Con radio `0.3`:

| Punto | `length(p)` | `length(p) - 0.3` | Dónde está |
| --- | --- | --- | --- |
| 0, 0 | 0 | -0.3 | En el centro |
| 0.3, 0 | 0.3 | 0 | En el borde |
| 0, 0.5 | 0.5 | 0.2 | Fuera, a 0.2 del borde |

## Las cuentas de una caja

**¿Qué necesito?** La distancia a un rectángulo.

1. La caja es igual en sus cuatro esquinas. `abs(p)` lleva cualquier punto a la esquina de arriba a la derecha, y así solo hay que resolver una.
2. Resta la mitad del tamaño. `q` dice cuánto te pasas del lado en cada dirección.
3. Fuera de la caja, la distancia es el largo de lo que te pasas: `length(max(q, 0))`.
4. Dentro, los dos números son negativos. El lado más cercano es el mayor: `max(q.X, q.Y)`.

Para redondear las esquinas, se hace la caja un poco más pequeña y al final se le resta esa misma cantidad.

## Unir formas

`min(a, b)` se queda con la distancia más corta, y eso **une** las dos formas. Otras operaciones salen igual de fácil:

| Operación | Cuenta |
| --- | --- |
| Unir | `min(a, b)` |
| Quedarse con lo común | `max(a, b)` |
| Quitar `b` de `a` | `max(a, -b)` |
| Unir con suavidad | `UnirSuave(a, b, k)` |

`UnirSuave` hace lo mismo que `min`, pero cuando las dos distancias se parecen, baja un poco más el resultado. Al bajar la distancia, la forma crece justo en la zona donde se tocan. `k` dice cuánto se tienen que parecer para que ocurra.

Crea `Formas.cs`. Lo vas a usar en muchos capítulos:

```csharp title="Formas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public static class Formas
{
    public static float Circulo(vec2 p, float radio)
    {
        return length(p) - radio;
    }

    public static float Caja(vec2 p, vec2 mitad, float esquina)
    {
        vec2 q = abs(p) - mitad + esquina;
        return length(max(q, new vec2(0f))) + min(max(q.X, q.Y), 0f) - esquina;
    }

    // Une dos formas y redondea la zona donde se tocan.
    public static float UnirSuave(float a, float b, float k)
    {
        float h = max(k - abs(a - b), 0f) / k;
        return min(a, b) - h * h * k * 0.25f;
    }

    // Cuánto cubre la forma este pixel, entre 0 y 1.
    public static float Cubre(float d)
    {
        return clamp(0.5f - d / fwidth(d), 0f, 1f);
    }

    public static vec2 Girar(vec2 p, float angulo)
    {
        float c = cos(angulo);
        float s = sin(angulo);
        return new vec2(p.X * c - p.Y * s, p.X * s + p.Y * c);
    }
}
```

`Cubre` es la cuenta del capítulo anterior: convierte la distancia en la parte del pixel que está cubierta.

## Un emblema

Vas a dibujar un marco girado, un círculo y tres gemas que giran y se funden con él. Todo sale de **una** función, `Distancia`. Crea `Emblema.cs`:

```csharp title="Emblema.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesEmblema
{
    public float Union;     // ui: 0.01..0.6 default 0.25
    public float Borde;     // ui: 0..0.06 default 0.02
    public float Brillo;    // ui: 0..2 default 1
    public float Sombra;    // ui: 0..1 default 0.6
}

public class Emblema : Lienzo
{
    [uniform, layout(0, 1)]
    protected AjustesEmblema Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Toda la imagen sale de esta función: un marco girado, un círculo y tres gemas unidas con suavidad.
    private float Distancia(vec2 p)
    {
        float marco = abs(Formas.Caja(Formas.Girar(p, 0.7854f), new vec2(0.52f), 0.1f)) - 0.03f;
        float centro = Formas.Circulo(p, 0.22f);
        float angulo = Datos.Time * 0.6f;
        for (int i = 0; i < 3; i++)
        {
            float a = angulo + i * 2.0944f;
            centro = Formas.UnirSuave(centro, Formas.Circulo(p - new vec2(cos(a), sin(a)) * 0.34f, 0.09f), Ajustes.Union);
        }
        return min(marco, centro);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 p = Centrar(pixel.Uv);
        float d = Distancia(p);
        float sombra = Distancia(p - new vec2(0.03f, -0.05f));

        vec3 color = new vec3(0.05f, 0.06f, 0.1f) * (1.2f - 0.4f * length(p));
        color *= 1f - Ajustes.Sombra * (1f - smoothstep(-0.02f, 0.12f, sombra));
        color += new vec3(1f, 0.35f, 0.12f) * (exp(-max(d, 0f) * 9f) * 0.55f * Ajustes.Brillo);

        vec3 relleno = mix(new vec3(0.75f, 0.12f, 0.1f), new vec3(1f, 0.72f, 0.3f), clamp(-d * 7f, 0f, 1f));
        color = mix(color, relleno, Formas.Cubre(d));
        color = mix(color, new vec3(1f, 0.92f, 0.75f), Formas.Cubre(abs(d) - Ajustes.Borde * 0.5f) * step(0.001f, Ajustes.Borde));
        return new vec4(color, 1f);
    }
}
```

El orden de las capas es el orden en que las pintarías a mano: fondo, sombra, brillo, relleno y borde. Fíjate en que `Distancia` se llama solo dos veces, una para la forma y otra para la sombra. El relleno, el borde y el brillo usan el mismo número `d`.

![El emblema: una sola distancia, cinco capas](../../assets/expert/emblema.jpg)

## Míralo

1. Elige `Emblema` y pulsa el botón de reproducir.
2. Baja `Union` a `0.01`: las gemas se separan. Súbelo a `0.6`: se funden.
3. Mueve `Borde`, `Brillo` y `Sombra`.

![Mover Union, Borde, Brillo y Sombra en el emblema](../../assets/expert/es/see-shapes.mp4)

## En un juego

- **Interfaz:** botones, marcos, barras de vida y círculos de recarga, nítidos en cualquier resolución.
- **Texto:** muchos motores guardan en una textura la distancia al borde de cada letra. Así una textura pequeña da letras grandes y limpias.
- **Marcas en el suelo:** áreas de ataque y zonas de peligro que cambian de tamaño.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| Formas simples que cambian o se animan | Un dibujo con muchos detalles hechos a mano |
| Bordes, brillos y sombras que dependen de la forma | Una imagen que siempre se ve al mismo tamaño |

## Retos

1. Dibuja una luna: un círculo al que le quitas otro.
2. Haz una barra de recarga circular. ¿Qué parte del anillo se ve según el tiempo? Pista: `atan` da el ángulo.
3. Convierte el borde en una línea de puntos.

## Explícalo tú

Explica por qué una imagen que solo dice "dentro" o "fuera" no permite hacer un brillo, y una distancia sí.
