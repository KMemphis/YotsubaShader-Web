---
title: Pasadas y resplandor
summary: Usa la imagen de un shader como entrada de otro y crea el brillo que rodea a la luz fuerte.
order: 10
---

**Lo que quieres conseguir:** que la luz fuerte se extienda alrededor. Así se nota que algo brilla mucho, aunque la pantalla no pueda dar más luz.

**¿Qué necesitas?** Cada pixel tiene que conocer la luz de sus vecinos. Pero `Fragment` solo conoce sus propios datos. La solución es hacerlo en dos tiempos: primero se dibuja la escena en una imagen, y después otro shader **lee esa imagen como una textura**.

## Qué es una pasada

Una pasada es un shader que se dibuja en una imagen. La siguiente pasada puede leer esa imagen. En el Shader Viewer las añades con el botón **+** de la lista, y se ejecutan en el orden de la fila **Passes**.

La imagen intermedia guarda números mayores que `1`. Eso es muy importante: un pixel con luz `6` y otro con luz `1` se ven igual de blancos en pantalla, pero el shader siguiente puede distinguirlos.

## La clase base de pantalla

Un shader de pantalla no dibuja un modelo. Dibuja un rectángulo que cubre toda la imagen. Crea `Pantalla.cs`:

```csharp title="Pantalla.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

// Lo que llega del rectángulo que cubre la pantalla.
public struct Esquina
{
    [location(0)] public vec3 Position;
}

public struct PixelPantalla
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;
}

public struct PixelPantallaIn
{
    [location(0)] public vec2 Uv;
}

public abstract class Pantalla
{
    [layout(0, 0)] protected sampler2D Anterior;

    protected static PixelPantalla Cubrir(Esquina esquina)
    {
        PixelPantalla pixel;
        pixel.Pantalla = new vec4(esquina.Position.X, esquina.Position.Y, 0f, 1f);
        pixel.Uv = new vec2(esquina.Position.X, esquina.Position.Y) * 0.5f + 0.5f;
        return pixel;
    }

    protected vec3 Leer(vec2 uv)
    {
        vec4 c = texture(Anterior, uv);
        return new vec3(c.X, c.Y, c.Z);
    }

    // Promedio de 33 lecturas en línea. Las lecturas del centro pesan más.
    protected static float Peso(float x)
    {
        return exp(-x * x / 18f) + 0.35f * exp(-x * x / 120f);
    }
}
```

Esta clase no deriva de `Escena`, porque no necesita ni matrices ni cámara. Es otra base, para otra familia de shaders.{{hlsl msl wgsl:  En `Cubrir`, la vertical lleva un menos porque en este estilo la primera fila de la imagen es la de arriba.}}

La posición de una esquina va de `-1` a `1`, y la UV de `0` a `1`. Ya conoces la conversión: por `0.5` y más `0.5`.

## Paso 1: guardar solo la luz fuerte y extenderla

**¿Qué parte de la luz es fuerte?** La que pasa de un umbral. Se resta el umbral y se divide entre el total, para obtener qué proporción sobra. Con luz `4` y umbral `1`, sobra `3 / 4`.

**¿Cómo se extiende?** Cada pixel calcula un promedio de sus vecinos. Los cercanos cuentan más y los lejanos cuentan menos. Ese «cuánto cuenta» es el **peso**, y la función que baja con la distancia ya la conoces: `exp`.

**¿Cuántos vecinos?** Aquí hay un truco útil. Leer un cuadrado de 33 × 33 vecinos son 1089 lecturas por pixel, que es demasiado. Pero extender primero en horizontal y después en vertical da un resultado casi igual con 33 + 33 lecturas. Por eso hay dos pasadas.

Crea `Resplandor.cs`:

```csharp title="Resplandor.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesResplandor
{
    public vec2 TexelSize;
    public float Umbral;     // ui: 0..4 default 0.9
    public float Ancho;      // ui: 0.5..6 default 2.5
}

// Penúltima pasada: guarda la luz fuerte y la extiende en horizontal.
public class Resplandor : Pantalla
{
    [uniform, layout(0, 1)]
    protected AjustesResplandor Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelPantalla Vertex(Esquina esquina)
    {
        return Cubrir(esquina);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPantallaIn pixel)
    {
        vec3 suma = new vec3(0f);
        float total = 0f;
        for (int i = -16; i <= 16; i++)
        {
            float x = i;
            vec2 lugar = pixel.Uv + new vec2(Ajustes.TexelSize.X * Ajustes.Ancho * x, 0f);
            vec3 luz = min(Leer(lugar), new vec3(20f));

            // Solo cuenta la luz que pasa del umbral.
            float maximo = max(luz.X, max(luz.Y, luz.Z));
            float parte = max(maximo - Ajustes.Umbral, 0f) / max(maximo, 0.001f);

            float peso = Peso(x);
            suma += luz * (parte * peso);
            total += peso;
        }
        return new vec4(suma / total, 1f);
    }
}
```

`TexelSize` es el tamaño de un pixel en coordenadas UV, y el Shader Viewer lo rellena. Sumarlo a la UV te lleva al pixel de al lado.

## Paso 2: terminar y juntar

La última pasada extiende en vertical, suma la escena original y convierte la luz en color de pantalla. Crea `Revelar.cs`:

```csharp title="Revelar.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesRevelar
{
    public vec2 TexelSize;
    public float Ancho;      // ui: 0.5..6 default 2.5
    public float Fuerza;     // ui: 0..3 default 0.6
    public float Separar;    // ui: 0..0.02 default 0.002
    public float Onda;       // ui: 0..1 default 0
}

// Última pasada: junta la escena con su resplandor y la pasa a color de pantalla.
public class Revelar : Pantalla
{
    [uniform, layout(0, 1)]
    protected AjustesRevelar Ajustes;

    [layout(0, 2)] protected sampler2D Escena;

    // Lee la escena con el rojo y el azul un poco separados hacia los bordes.
    protected vec3 LeerSeparado(vec2 uv, vec2 desvio)
    {
        float rojo = texture(Escena, uv + desvio).X;
        float verde = texture(Escena, uv).Y;
        float azul = texture(Escena, uv - desvio).Z;
        return new vec3(rojo, verde, azul);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelPantalla Vertex(Esquina esquina)
    {
        return Cubrir(esquina);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPantallaIn pixel)
    {
        float aspecto = Ajustes.TexelSize.Y / Ajustes.TexelSize.X;
        vec2 centro = pixel.Uv - 0.5f;
        float distancia = length(new vec2(centro.X * aspecto, centro.Y));

        // Una onda que empuja la imagen hacia fuera mientras avanza.
        float frente = (distancia - Ajustes.Onda * 1.3f) * 14f;
        float empuje = exp(-frente * frente) * sin(Ajustes.Onda * 3.1415927f) * 0.06f;
        vec2 uv = pixel.Uv - centro * empuje;

        vec3 escena = LeerSeparado(uv, centro * (Ajustes.Separar + empuje * 0.4f));

        // Extiende el resplandor en vertical.
        vec3 suma = new vec3(0f);
        float total = 0f;
        for (int i = -16; i <= 16; i++)
        {
            float x = i;
            float peso = Peso(x);
            suma += Leer(uv + new vec2(0f, Ajustes.TexelSize.Y * Ajustes.Ancho * x)) * peso;
            total += peso;
        }

        vec3 luz = escena + suma / total * Ajustes.Fuerza;
        luz = luz * (1f - dot(centro, centro) * 0.7f);
        return new vec4(Color.APantalla(luz), 1f);
    }
}
```

Además añade tres detalles, y cada uno es una operación pequeña:

- **Separar** lee el rojo un poco hacia fuera y el azul un poco hacia dentro. Los bordes de la imagen ganan una línea de color.
- **Onda** empuja la imagen desde el centro. El juego lleva ese valor de `0` a `1` cuando se lanza una habilidad muy fuerte.
- La línea de `dot(centro, centro)` oscurece las esquinas, para llevar la mirada al centro.

## Míralo en el Shader Viewer

1. Elige **Realista** y pon `ParaPantalla` en `0`. Ahora el shader entrega la luz sin convertir, y de la conversión se encarga `Revelar`.
2. Pulsa **+** en `Resplandor` y después en `Revelar`.
3. En **Background**, elige un color casi negro. El fondo también cuenta como luz.

![Poner ParaPantalla en 0, añadir Resplandor y Revelar, y oscurecer el fondo](../../assets/advanced/es/see-passes.mp4)

`Revelar` lee dos imágenes. El Shader Viewer conecta la primera con la pasada anterior, y la segunda con la escena antes de los efectos.

![La espada sin convertir, solo su luz fuerte extendida y la imagen final](../../assets/advanced/pasadas.jpg)

La imagen usa el shader de energía de un capítulo posterior, porque un objeto sin luz fuerte no tiene resplandor. Si `Realista` se ve casi igual con las pasadas, es correcto.

> [!IMPORTANT]
> A partir de aquí, todos los efectos entregan luz sin convertir. Para verlos bien, añade siempre `Resplandor` y `Revelar` al final de la lista. El Shader Viewer recuerda las pasadas de cada shader.

## En un juego

Estas dos pasadas se aplican una vez a toda la imagen, no a cada objeto. Muchos engines ya traen un resplandor propio. Si usas el del engine, no necesitas `Resplandor`, pero ahora sabes qué hace cada uno de sus ajustes.

## Retos

1. Sube `Umbral` hasta que solo brille lo más fuerte. ¿Qué pasa si lo pones en `0`?
2. Convierte la imagen en blanco y negro cuando la vida del jugador sea baja. Pista: `dot(color, new vec3(0.2f, 0.7f, 0.1f))` da la claridad de un color, y `mix` hace el cambio gradual.
3. Pinta de rojo solo los bordes de la pantalla. ¿Qué dato te dice si un pixel está cerca del borde?
