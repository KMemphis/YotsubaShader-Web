---
title: Formas en 3D con rayos
summary: Lanza un rayo por cada pixel y avanza sin chocar. Obtienes forma, luz, sombras suaves y rincones oscuros, sin modelo.
order: 6
---

**El problema:** la función de distancia del capítulo anterior también funciona en 3D: `length(p) - radio` es una esfera. Pero en la pantalla no hay puntos en 3D, solo pixeles. ¿Cómo sabes qué parte de la esfera ve cada pixel?

## La idea

**¿Qué necesito?** El punto de la escena que se ve en este pixel.

**¿Y para eso?** Salir de la cámara, avanzar en la dirección de ese pixel y parar al tocar algo.

**¿Cuánto avanzo en cada paso?** Si avanzas poco, tardas mucho. Si avanzas demasiado, atraviesas la superficie. Y aquí la distancia da la respuesta perfecta: si lo más cercano está a `2`, puedes avanzar `2` en **cualquier** dirección sin chocar.

Entonces:

1. Mide la distancia a lo más cercano.
2. Avanza exactamente eso.
3. Repite hasta que la distancia sea casi cero.

Esto se llama **ray marching**. Un ejemplo con una esfera de radio 1, situada a 5 unidades y vista de frente:

| Paso | Recorrido | Distancia que queda | Avanza |
| --- | --- | --- | --- |
| 1 | 0 | 4 | 4 |
| 2 | 4 | 0 | Para: ya tocó |

De frente bastan dos pasos. Los rayos que pasan **rozando** la esfera necesitan muchos más, porque cerca de la superficie la distancia es pequeña y cada paso avanza poco. Recuérdalo para el capítulo de rendimiento.

## La normal

La distancia crece cuando te alejas de la superficie. La dirección en la que **más** crece es la que sale recta: la normal.

Para encontrarla, se mide la distancia en puntos muy cercanos alrededor y se comparan. Con cuatro puntos es suficiente.

## La sombra

Para saber si a un punto le llega la luz, lanza otro rayo desde ese punto hacia la luz. Si toca algo, hay sombra.

Y la distancia regala algo más. Si el rayo **pasa cerca** de un objeto sin tocarlo, sabes cuánto faltó. Una distancia pequeña comparada con lo recorrido, `d / t`, significa que el punto está en el borde de la sombra. Con eso el borde queda suave, sin ninguna lectura extra.

## Los rincones

En un rincón llega menos luz, porque hay paredes cerca. Avanza `0.3` en la dirección de la normal y mide la distancia:

| Lo que mide a 0.3 de la superficie | Significa |
| --- | --- |
| 0.3 | No hay nada alrededor: zona abierta |
| 0.1 | Hay otra superficie cerca: rincón |

## El shader

Crea `Estatua.cs`:

```csharp title="Estatua.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesEstatua
{
    public float Union;     // ui: 0.01..0.8 default 0.35
    public float Giro;      // ui: 0..3 default 1
    public int Vista;       // ui: 0..3 default 0
}

// Tres esferas y un anillo unidos con suavidad, sobre un suelo. Vista 1: distancia. Vista 2: normales. Vista 3: sombra y huecos.
public class Estatua : Lienzo
{
    [uniform, layout(0, 1)]
    protected AjustesEstatua Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Mundo(vec3 p)
    {
        float a = Datos.Time * 0.5f * Ajustes.Giro;
        float cuerpo = length(p) - 0.55f;
        for (int i = 0; i < 3; i++)
        {
            float g = a + i * 2.0944f;
            vec3 centro = new vec3(cos(g) * 0.75f, 0.35f * sin(g * 1.7f), sin(g) * 0.75f);
            cuerpo = Formas.UnirSuave(cuerpo, length(p - centro) - 0.26f, Ajustes.Union);
        }

        // Un anillo: primero la distancia al círculo, después al grosor.
        vec2 q = new vec2(length(new vec2(p.X, p.Z)) - 1.35f, p.Y);
        float anillo = Formas.Caja(q, new vec2(0.05f, 0.12f), 0.02f);
        float suelo = p.Y + 0.95f;
        return min(min(cuerpo, anillo), suelo);
    }

    // Avanza por el rayo hasta tocar algo. Devuelve la distancia recorrida, o "lejos" si no tocó nada.
    private float Marchar(vec3 origen, vec3 rayo, int pasos, float lejos)
    {
        float t = 0f;
        for (int i = 0; i < pasos; i++)
        {
            float d = Mundo(origen + rayo * t);
            if (d < 0.0005f + 0.001f * t) { return t; }
            t += d;
            if (t > lejos) { return lejos; }
        }
        return t;
    }

    // Hacia dónde crece la distancia: esa es la dirección que sale de la superficie.
    private vec3 Normal(vec3 p)
    {
        vec2 e = new vec2(0.002f, -0.002f);
        vec3 a = new vec3(e.X, e.Y, e.Y);
        vec3 b = new vec3(e.Y, e.Y, e.X);
        vec3 c = new vec3(e.Y, e.X, e.Y);
        vec3 d = new vec3(e.X, e.X, e.X);
        return normalize(a * Mundo(p + a) + b * Mundo(p + b) + c * Mundo(p + c) + d * Mundo(p + d));
    }

    // Cuánta luz llega: 1 si el camino está libre, 0 si algo lo tapa, y un valor medio si pasa cerca de algo.
    private float SombraSuave(vec3 p, vec3 luz, float dureza)
    {
        float s = 1f;
        float t = 0.04f;
        for (int i = 0; i < 32; i++)
        {
            float d = Mundo(p + luz * t);
            s = min(s, dureza * d / t);
            t += clamp(d, 0.03f, 0.6f);
            if (s < 0.01f || t > 9f) { break; }
        }
        return clamp(s, 0f, 1f);
    }

    // Cuánto espacio libre hay delante de la superficie. En un rincón hay poco.
    private float Hueco(vec3 p, vec3 n)
    {
        return clamp(0.3f + 0.7f * Mundo(p + n * 0.3f) / 0.3f, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 q = Centrar(pixel.Uv);
        vec3 origen = new vec3(0f, 1.3f, -4f);
        vec3 rayo = normalize(new vec3(q.X * 0.55f, q.Y * 0.55f - 0.32f, 1f));

        float t = Marchar(origen, rayo, 90, 20f);
        vec3 fondo = mix(new vec3(0.02f, 0.02f, 0.05f), new vec3(0.05f, 0.04f, 0.1f), clamp(rayo.Y + 0.5f, 0f, 1f));
        if (t >= 20f) { return new vec4(Color.APantalla(fondo), 1f); }

        vec3 p = origen + rayo * t;
        vec3 n = Normal(p);
        vec3 luz = normalize(new vec3(-0.6f, 0.8f, -0.5f));
        float difusa = max(dot(n, luz), 0f);
        float sombra = SombraSuave(p + n * 0.01f, luz, 12f);
        float hueco = Hueco(p, n);
        if (Ajustes.Vista == 1) { return new vec4(new vec3(t / 8f), 1f); }
        if (Ajustes.Vista == 2) { return new vec4(n * 0.5f + 0.5f, 1f); }
        if (Ajustes.Vista == 3) { return new vec4(new vec3(sombra, hueco, 0.2f), 1f); }

        bool enSuelo = p.Y < -0.9f;
        vec3 material = enSuelo ? new vec3(0.1f, 0.1f, 0.16f) : new vec3(0.8f, 0.13f, 0.05f);
        float borde = pow(1f - max(dot(n, -rayo), 0f), 4f);
        float reflejo = pow(max(dot(reflect(rayo, n), luz), 0f), enSuelo ? 20f : 90f);
        vec3 color = material * (new vec3(2.2f, 1.8f, 1.4f) * (difusa * sombra) + new vec3(0.18f, 0.22f, 0.45f) * hueco);
        color += (reflejo * sombra * 1.2f + borde * 0.35f * hueco) * new vec3(0.7f, 0.8f, 1f);
        color = mix(fondo, color, exp(-max(t - 4f, 0f) * 0.28f));
        return new vec4(Color.APantalla(color), 1f);
    }
}
```

Lo más importante es que `Marchar`, `Normal`, `SombraSuave` y `Hueco` llaman siempre a la misma función, `Mundo`. Cambia `Mundo` y tienes otra escena, con su luz y sus sombras ya resueltas.

> **¿Por qué esas funciones no están en una clase base?** Porque la base tendría que llamar al `Mundo` de cada shader, y eso en C# es un método `virtual`. Una GPU no puede elegir a qué método llamar mientras ejecuta: necesita saberlo al compilar. Por eso el compilador da el error `YS0405`, y cada shader lleva su propia copia.

![La estatua terminada, sus normales, y la sombra con los rincones](../../assets/expert/estatua.jpg)

## Míralo

1. Elige `Estatua` y pulsa el botón de reproducir.
2. Mueve `Union`. Las esferas se funden y la sombra cambia con ellas.
3. Cambia `Vista`: `1` muestra la distancia recorrida, `2` las normales, y `3` la sombra en rojo y los rincones en verde.

![Cambiar Union y Vista en la estatua](../../assets/expert/es/see-rays.mp4)

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| Formas que se funden, se cortan o cambian | Un personaje: un modelo es más rápido y más detallado |
| Fondos y escenas hechas con fórmulas | Escenas con cientos de objetos distintos: cada paso los mide todos |
| Nubes, humo y niebla, con una variación que verás en el capítulo 23 | Aparatos con una GPU muy débil |

Muchos motores mezclan las dos cosas: dibujan modelos normales y usan distancias guardadas en una textura 3D para las sombras suaves y los rincones.

## Retos

1. Añade un cubo. Pista: es la caja del capítulo anterior con tres números.
2. Quita una esfera del cuerpo para hacer un hueco.
3. Haz que el suelo refleje: cuando el rayo toque el suelo, lanza otro con `reflect`.

## Explícalo tú

Explica por qué se puede avanzar la distancia completa sin miedo a atravesar nada. Haz un dibujo con un círculo alrededor de cada punto.
