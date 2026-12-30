---
title: Mirar dentro de un objeto
summary: Avanza por el interior de un modelo para dibujar niebla, luz y estrellas donde no hay triángulos.
order: 16
---

**Lo que quieres conseguir:** que la vasija de barro se agriete y deje ver una galaxia en su interior.

**Para qué sirve:** cofres y recipientes con una recompensa especial, cristales mágicos y portales. El valor `Abertura` muestra cuánto falta para que se abra.

## Un interior que no existe

El modelo es solo una superficie. Dentro no hay nada: ni triángulos ni texturas. **¿De dónde sale entonces lo que se ve?** De una función. Le das un punto del espacio y responde cuánta niebla hay ahí.

Ya sabes escribir esa función: es ruido.

**¿Qué más necesito?** Saber qué puntos del interior quedan detrás de cada pixel. Es una línea recta que empieza en la superficie y sigue en la dirección en la que mira la cámara.

## Avanzar por la línea

No se puede calcular toda la línea de una vez, pero sí se pueden mirar muchos puntos, uno tras otro:

1. Empieza en la superficie.
2. Avanza un paso.
3. Pregunta cuánta niebla hay ahí.
4. Suma la luz de ese punto.
5. Repite.

Esta técnica se llama **raymarching**. Un punto de la línea es `inicio + direccion * distancia`. Con `40` pasos de `0.045` se recorren `1.8` unidades, que es casi todo el modelo.

## La niebla tapa lo que hay detrás

Si solo sumas luz, no hay sensación de profundidad. La niebla cercana debe tapar a la lejana.

Para eso, `pasa` guarda **qué parte de la luz todavía puede llegar a la cámara**. Empieza en `1`. En cada paso, la niebla la reduce, y la luz de los puntos siguientes se multiplica por lo que queda.

`exp(-niebla * paso)` dice qué parte atraviesa un tramo. Sin niebla da `1`, y pasa todo. Cuanta más niebla, más cerca de `0`.

## Todo en las medidas del modelo

El modelo puede moverse y girar. Para que la galaxia gire con él, los cálculos se hacen en las coordenadas del propio modelo, `pixel.Local`. La cámara está en el mundo, así que hay que llevarla a esas mismas coordenadas. `InverseWorld` hace lo contrario que `World`:

```csharp
vec3 camara = Tres(Datos.InverseWorld * Datos.CameraPosition);
```

**Regla:** antes de restar dos puntos, comprueba que los dos están en las mismas coordenadas.

## El shader

Crea `Galaxia.cs`:

```csharp title="Galaxia.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesGalaxia
{
    public float Densidad;       // ui: 0..12 default 2.2
    public float Giro;           // ui: 0..6 default 2.6
    public float Abertura;       // ui: 0..1 default 0.62
    public vec4 ColorCentro;     // ui: color default 1, 0.4, 0.15, 1
    public vec4 ColorBorde;      // ui: color default 0.16, 0.12, 0.9, 1
}

public class Galaxia : Material
{
    [uniform, layout(0, 1)]
    protected AjustesGalaxia Ajustes;

    protected static vec3 GirarY(vec3 v, float angulo)
    {
        float c = cos(angulo);
        float s = sin(angulo);
        return new vec3(c * v.X + s * v.Z, v.Y, c * v.Z - s * v.X);
    }

    // Cuánta niebla hay en un punto del interior.
    protected float Niebla(vec3 p)
    {
        float radio = length(new vec2(p.X, p.Z));
        vec3 girado = GirarY(p, Ajustes.Giro * (1f - radio) + Datos.Time * 0.25f);
        float ruido = Ruido.Capas(girado * new vec3(3.2f, 4.5f, 3.2f), 4);
        float forma = exp(-dot(p, p) * 1.6f);
        return max(ruido - 0.45f, 0f) * 3f * forma;
    }

    // Puntos de luz: una estrella en algunas celdas del espacio.
    protected float Estrellas(vec3 p, float escala)
    {
        vec3 celda = floor(p * escala);
        vec3 dentro = fract(p * escala) - 0.5f;
        float azar = Ruido.Azar(celda + 0.5f);
        float parpadeo = 0.6f + 0.4f * sin(Datos.Time * 3f + azar * 60f);
        float hay = step(0.93f, azar);
        return hay * parpadeo * (1f - smoothstep(0f, 0.28f, length(dentro)));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 camara = Tres(Datos.InverseWorld * Datos.CameraPosition);
        vec3 direccion = normalize(pixel.Local - camara);

        // Avanza por dentro del modelo y va sumando la luz que encuentra.
        vec3 dentro = new vec3(0f);
        float pasa = 1f;
        float paso = 0.045f;
        for (int i = 0; i < 40; i++)
        {
            vec3 p = pixel.Local + direccion * (paso * (i + 0.5f));
            float niebla = Niebla(p) * Ajustes.Densidad;
            float cerca = exp(-dot(p, p) * 5f);

            vec3 color = mix(Tres(Ajustes.ColorBorde), Tres(Ajustes.ColorCentro), cerca);
            vec3 luzPunto = color * (niebla * (0.5f + cerca * 2.6f));
            luzPunto += new vec3(0.9f, 0.95f, 1f) * (Estrellas(p, 13f) * 7f);

            dentro += luzPunto * (pasa * paso);
            pasa *= exp(-niebla * paso * 1.4f);
        }

        // Las grietas dejan ver el interior. Lo demás conserva su material.
        vec3 n = LeerNormal(pixel, 1f);
        float ruido = Ruido.Capas(pixel.Local * 2.4f, 4);
        float limite = mix(0.2f, 0.8f, Ajustes.Abertura);
        float abierto = 1f - smoothstep(limite - 0.015f, limite + 0.015f, ruido);
        float filo = exp(-abs(ruido - limite) * 95f);

        float borde = pow(1f - Saturar(dot(n, HaciaLaCamara(pixel.Punto))), 4f);
        vec3 cristal = dentro * 1.5f + Tres(Ajustes.ColorBorde) * (borde * 1.5f);

        vec3 luz = mix(Iluminar(pixel, n) * 0.7f, cristal, abierto);
        luz += Tres(Ajustes.ColorCentro) * (filo * 3f);
        return new vec4(luz, 1f);
    }
}
```

Cada función responde una pregunta:

- `Niebla` gira el punto antes de leer el ruido. Gira más cerca del centro que lejos, y de esa diferencia salen los brazos de la espiral.
- `Estrellas` divide el espacio en celdas. En cada una pide un número al azar, y solo hay estrella si pasa de `0.93`. El mismo número sirve para que cada una parpadee a su ritmo.
- La parte final decide dónde está abierta la vasija. Es la resta con un límite del capítulo de disolver, esta vez para mezclar dos materiales en lugar de borrar pixeles.

## Míralo en el Shader Viewer

1. Elige `Galaxia` en la lista y pon la vasija en **Shape**.
2. Añade `Resplandor` y `Revelar` con **+**.
3. Pulsa `Galaxia` en la fila **Passes**.
4. En **Uniforms**, lleva `Abertura` de `0` a `1`. Después gira la vasija: el interior cambia según desde dónde miras.

![Abrir la vasija moviendo Abertura y girarla](../../assets/advanced/es/see-galaxy.mp4)

![La vasija cerrada, a medio abrir y abierta del todo](../../assets/advanced/galaxia.jpg)

## El coste

Este shader lee el ruido unas 40 veces por pixel, y cada lectura tiene cuatro capas. Es el más caro del tutorial. Para un juego:

- Reduce los pasos a `16` y aumenta el tamaño de cada uno.
- Usa tres capas de ruido en lugar de cuatro.
- Resérvalo para objetos especiales y no para todos los de la escena.

## Retos

1. Convierte la galaxia en fuego. ¿Qué colores cambias? ¿Hacia dónde se mueve el ruido?
2. Añade una esfera sólida en el centro. Pista: si `length(p) < 0.2f`, suma mucha luz y pon `pasa` en `0`.
3. Haz un frasco de poción: la niebla solo existe si `p.Y` está por debajo de un nivel, y el nivel se mueve con `sin`.
