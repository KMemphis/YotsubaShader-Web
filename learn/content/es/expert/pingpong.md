---
title: Imágenes que recuerdan
summary: Dos texturas que se turnan. Una guarda el pasado y en la otra se escribe el presente. Con eso, el agua se mueve sola.
order: 21
---

**El problema:** una gota cae en un estanque y las ondas se extienden, chocan y se apagan. ¿Qué altura tiene el agua en un punto? No hay una fórmula directa: depende de lo que pasó antes.

## La idea

**¿Qué necesito?** La altura del agua ahora.

**¿Y para eso?** La altura que tenía hace un instante, aquí y en los puntos vecinos.

**¿Y dónde está?** En la imagen que este mismo shader dibujó la vez anterior.

Pero un shader no puede leer la textura en la que está escribiendo. Entonces se usan **dos**, y en cada imagen se cambian los papeles:

| Imagen | Lee de | Escribe en |
| --- | --- | --- |
| 1 | A | B |
| 2 | B | A |
| 3 | A | B |

Eso es el **ping-pong**. Es la misma solución de los dos buffers del capítulo 17.

## Las cuentas de una onda

Cada punto del agua sigue dos reglas:

1. **Sigue como venía.** Si estaba subiendo, sigue subiendo. La velocidad es la altura de ahora menos la de antes.
2. **Los vecinos tiran de él.** Si están más altos, sube. Si están más bajos, baja.

```csharp
altura = ahora + (ahora - antes) + (media_de_vecinos - ahora);
```

Después se multiplica por un número un poco menor que 1. Sin ese freno, las ondas no se apagarían nunca.

| ahora | antes | media de vecinos | altura nueva |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0: agua quieta |
| 0 | 0 | 0.4 | 0.4: llega una onda |
| 0.4 | 0 | 0.4 | 0.8: sigue subiendo |
| 0.4 | 0.6 | 0 | -0.2: baja y se pasa del centro |

La última fila es importante. El agua **se pasa** del centro, y por eso oscila. Si solo se acercara a la media, tendrías la difusión del capítulo 17: una mancha que se borra.

La velocidad necesita dos momentos, ahora y antes. Por eso la textura guarda **dos números** por pixel.

## El shader

Crea `Ondas.cs`:

```csharp title="Ondas.cs"
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesOndas
{
    public float Freno;     // ui: 0.9..1 default 0.99
    public float Paso;      // ui: 1..6 default 2.5
    public float Lluvia;    // ui: 0..1 default 0.45
}

// Guarda dos números por pixel. x: la altura del agua ahora. y: la altura que tenía en la imagen anterior.
public class Ondas : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesOndas Ajustes;
    [layout(0, 2)] protected sampler2D Antes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 t = Ajustes.Paso / Datos.Resolution;
        vec4 centro = textureLod(Antes, pixel.Uv, 0f);
        float vecinos = textureLod(Antes, pixel.Uv + new vec2(t.X, 0f), 0f).X + textureLod(Antes, pixel.Uv - new vec2(t.X, 0f), 0f).X
            + textureLod(Antes, pixel.Uv + new vec2(0f, t.Y), 0f).X + textureLod(Antes, pixel.Uv - new vec2(0f, t.Y), 0f).X;

        // Sigue moviéndose como venía, y además los vecinos tiran de él.
        float velocidad = centro.X - centro.Y;
        float altura = centro.X + velocidad + (vecinos * 0.25f - centro.X);
        altura = altura * Ajustes.Freno;
        if (Datos.Time < 0.05f) { return new vec4(0f, 0f, 0f, 1f); }

        // Gotas: cada una cae en un momento y en un lugar distintos.
        vec2 p = Centrar(pixel.Uv);
        for (int i = 0; i < 3; i++)
        {
            float reloj = Datos.Time * 1.1f + i * 0.37f;
            float cual = floor(reloj);
            vec2 lugar = new vec2(Ruido.Azar(new vec3(cual, i, 1f)) * 3f - 1.5f, Ruido.Azar(new vec3(cual, i, 2f)) * 1.8f - 0.9f);
            float d = length(p - lugar);
            altura -= step(fract(reloj), 0.06f) * exp(-d * d * 350f) * Ajustes.Lluvia;
        }
        return new vec4(altura, centro.X, 0f, 1f);
    }
}

// Mira el fondo a través del agua: la pendiente desvía la vista y la curva concentra la luz.
public class VerOndas : Lienzo
{
    [layout(0, 1)] protected sampler2D Agua;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private static vec3 Fondo(vec2 p)
    {
        vec2 q = p * 3.2f;
        vec2 casilla = floor(q);
        float d = Formas.Caja(q - casilla - 0.5f, new vec2(0.46f, 0.46f), 0.08f);
        float azar = Ruido.Azar(new vec3(casilla.X, casilla.Y, 4f));
        vec3 losa = mix(new vec3(0.012f, 0.12f, 0.17f), new vec3(0.02f, 0.24f, 0.27f), azar) * (0.75f + 0.5f * Ruido.Capas(new vec3(q * 3f, azar * 7f), 3));
        return mix(losa, new vec3(0.004f, 0.035f, 0.06f), smoothstep(-0.04f, 0f, d));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 derecha = EnUv(new vec2(0.02f, 0f));
        vec2 arriba = EnUv(new vec2(0f, 0.02f));
        float c = textureLod(Agua, pixel.Uv, 0f).X;
        float r = textureLod(Agua, pixel.Uv + derecha, 0f).X;
        float l = textureLod(Agua, pixel.Uv - derecha, 0f).X;
        float a = textureLod(Agua, pixel.Uv + arriba, 0f).X;
        float b = textureLod(Agua, pixel.Uv - arriba, 0f).X;

        vec2 pendiente = new vec2(r - l, a - b);
        float curva = r + l + a + b - 4f * c;
        vec3 color = Fondo(Centrar(pixel.Uv) - pendiente * 0.22f);

        // Donde el agua se curva hacia arriba, la luz se junta. Donde se curva hacia abajo, se separa.
        color = color * clamp(1f - curva * 3f, 0.55f, 3f);
        vec3 n = normalize(new vec3(-pendiente.X * 3f, -pendiente.Y * 3f, 1f));
        float brillo = pow(max(dot(n, normalize(new vec3(-0.35f, 0.5f, 1f))), 0f), 90f);
        color += brillo * new vec3(0.7f, 0.95f, 1f) * 0.9f;
        return new vec4(Color.APantalla(color), 1f);
    }
}
```

`Ondas` calcula. `VerOndas` mira el fondo a través del agua, con dos resultados de las alturas vecinas:

- **La pendiente** desvía la vista. Las baldosas se ven dobladas.
- **La curva** concentra la luz. Donde el agua forma una cresta, los rayos se juntan y el fondo brilla. Son las líneas de luz que se ven en el suelo de una piscina.

![El agua, unos segundos después de empezar](../../assets/expert/ondas.jpg)

## Míralo

1. Elige `Ondas`. En `Antes`, elige `1. Ondas (previous frame)`, que es **este mismo pase**: el Shader Viewer guarda las dos texturas y las cambia por ti.
2. Añade `VerOndas` y elige el primer pase en `Agua`.
3. Pulsa reproducir.
4. Pon `Freno` en `1`: las ondas no se apagan. Bájalo a `0.95`: duran un momento.
5. Sube `Paso`: las ondas van más rápido.

![Conectar el pase con su propia imagen y mover el freno](../../assets/expert/es/see-pingpong.mp4)

## Tres cuidados

1. **El formato.** Las alturas son negativas y pequeñas. Una textura normal de 8 bits guarda solo de `0` a `1`, en 256 pasos. Usa `RG16F`: dos números con decimales y con signo.
2. **La primera imagen.** La textura empieza con lo que haya en la memoria. Bórrala, o escribe un valor inicial como hace este shader.
3. **La velocidad.** Hay un paso por imagen, así que a 120 imágenes por segundo el agua va el doble de rápido. En tu juego, da un número fijo de pasos por segundo.

## En un juego

- **Agua que responde.** Cambia las gotas por las posiciones de los personajes.
- **Huellas** en la nieve o el barro: guarda la profundidad del suelo pisado y rellénala muy despacio.
- **Hierba que se aparta** y vuelve a levantarse.
- **Estelas** en la pantalla: mezcla la imagen anterior con la nueva.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| El resultado depende de lo que pasó antes | Hay una fórmula que solo usa el tiempo |

Lo segundo es mejor cuando se puede. Una fórmula no necesita memoria, y puedes saltar a cualquier momento. Las olas del mar visto de lejos, por ejemplo, se hacen sumando `sin`.

## Retos

1. Pon un muro: un lugar donde la altura siempre sea `0`. Las ondas rebotan.
2. Haz huellas en la nieve con una sola textura de un número.
3. Junta esta agua con el dragón del tutorial anterior reflejado en ella.

## Explícalo tú

Explica por qué la textura guarda dos alturas y no una.
