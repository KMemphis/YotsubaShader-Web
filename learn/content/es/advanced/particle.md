---
title: Una partícula
summary: Concéntrate en una sola partícula y diseña su forma, su color, su brillo y su vida.
order: 18
---

**Lo que quieres conseguir:** una partícula bonita. Solo una.

Muchos efectos fallan porque se añaden cientos de partículas antes de que una sola se vea bien. Cien partículas feas son cien problemas. Si una es bonita, multiplicarla es la parte fácil.

## Descarga la textura

Usaremos una textura de [Kenney](https://kenney.nl/assets/particle-pack), que publica recursos gratuitos para juegos. El paquete tiene licencia CC0: puedes usarlo en cualquier proyecto.

Descarga el paquete o solo la imagen de este capítulo, [star_06.png](/assets/advanced/textures/star_06.png). Es de la carpeta con fondo negro.

La imagen es blanca y negra. No tiene color, y eso es bueno: cada pixel es un número que dice **cuánta partícula hay ahí**. Es una máscara. El color lo pones tú.

## Dónde se dibuja

Una partícula es un rectángulo con dos triángulos. Tiene un problema: si la cámara gira, el rectángulo se ve de lado y desaparece.

**¿Qué necesito?** Que siempre mire a la cámara. **¿Y para eso?** Dos direcciones: cuál es la derecha y cuál es el arriba, vistas desde la cámara. `cross` da una flecha en ángulo recto con otras dos, así que:

1. `frente` va de la partícula a la cámara.
2. `derecha` es `cross` entre el arriba del mundo y `frente`.
3. `arriba` es `cross` entre `frente` y `derecha`.

Cada esquina se coloca con `centro + derecha * x + arriba * y`.

## Su vida

Una partícula nace, cambia y desaparece. Todo depende de un solo número, `vida`, que va de `0` a `1`. Con `fract(tiempo / duracion)` se repite sin parar.

Diseñar una partícula es responder qué le pasa a cada propiedad durante su vida:

| Propiedad | Al nacer | Al final | Cómo |
| --- | --- | --- | --- |
| Tamaño | Pequeña | Grande | `mix` con `sqrt(vida)`: crece deprisa y luego frena |
| Color | Azul claro | Violeta | `mix` con `vida` |
| Centro | Blanco | Sin blanco | `smoothstep` por `1f - vida` |
| Borde | Completo | Consumido | El límite sube con `vida` |
| Brillo | Sube muy rápido | Baja despacio | `smoothstep` por `(1f - vida)` dos veces |

La fila del brillo es la más importante. Si apareciera y desapareciera a la misma velocidad, se vería mecánica. Una chispa se enciende de golpe y se apaga despacio.

La fila del borde usa la resta con un límite: las partes débiles de la textura desaparecen antes que las fuertes. La partícula **se consume**, no solo se vuelve transparente.

## La clase base

`Particula.cs` contiene lo que comparten todas las partículas: la textura, el giro hacia la cámara y el aspecto. No tiene stages:

```csharp title="Particula.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct PixelParticula
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;
    [location(1)] public vec2 Vida;
}

public struct PixelParticulaIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public vec2 Vida;
}

public abstract class Particula : Escena
{
    [layout(0, 2)] protected sampler2D Forma;

    // Un número al azar para cada partícula. La semilla permite pedir varios.
    protected static float AzarDe(float numero, float semilla)
    {
        return Ruido.Azar(new vec3(numero, semilla, 7f) + 0.5f);
    }

    // El rectángulo siempre mira a la cámara.
    protected PixelParticula MirarCamara(vec3 centro, vec2 esquina, float tamano, float angulo, vec2 uv, vec2 vida)
    {
        vec3 frente = HaciaLaCamara(centro);
        vec3 derecha = normalize(cross(new vec3(0f, 1f, 0f), frente));
        vec3 arriba = cross(frente, derecha);

        float c = cos(angulo);
        float s = sin(angulo);
        float x = c * esquina.X - s * esquina.Y;
        float y = s * esquina.X + c * esquina.Y;

        vec3 punto = centro + (derecha * x + arriba * y) * tamano;
        PixelParticula pixel;
        pixel.Pantalla = Datos.ViewProjection * new vec4(punto, 1f);
        pixel.Uv = uv;
        pixel.Vida = vida;
        return pixel;
    }

    // El aspecto de la partícula según la parte de su vida que ya pasó.
    protected vec3 Aspecto(vec2 uv, float vida, vec3 colorJoven, vec3 colorViejo)
    {
        float forma = texture(Forma, uv).X;

        // El borde se consume: el límite sube con la vida.
        float limite = vida * 0.75f;
        float cuerpo = smoothstep(limite, limite + 0.35f, forma);

        // Blanco solo en el centro, y del color joven al color viejo con la vida.
        vec3 color = mix(colorJoven, colorViejo, vida);
        float centro = smoothstep(0.8f, 1f, forma) * (1f - vida);
        vec3 luz = color * cuerpo + new vec3(1f) * (centro * 1.5f);

        // Un halo suave: la forma multiplicada por sí misma.
        luz += color * (forma * forma * 0.8f);

        // Aparece rápido y se apaga despacio.
        float brillo = smoothstep(0f, 0.08f, vida) * (1f - vida) * (1f - vida);
        return luz * (brillo * 2f);
    }
}
```

## El shader

`UnaParticula.cs` solo escribe las stages:

```csharp title="UnaParticula.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesUna
{
    public float Tamano;         // ui: 0.1..2 default 1
    public float Duracion;       // ui: 0.3..5 default 2
    public vec4 ColorJoven;      // ui: color default 0.4, 0.8, 1, 1
    public vec4 ColorViejo;      // ui: color default 0.5, 0.1, 1, 1
}

public class UnaParticula : Particula
{
    [uniform, layout(0, 1)]
    protected AjustesUna Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelParticula Vertex(Vertice vertice)
    {
        float vida = fract(Datos.Time / Ajustes.Duracion);
        vec2 esquina = new vec2(vertice.Position.X, vertice.Position.Y);
        float tamano = Ajustes.Tamano * mix(0.6f, 1f, sqrt(vida));
        return MirarCamara(new vec3(0f), esquina, tamano, vida * 1.2f, vertice.Uv, new vec2(vida, 0f));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelParticulaIn pixel)
    {
        vec3 luz = Aspecto(pixel.Uv, pixel.Vida.X, Tres(Ajustes.ColorJoven), Tres(Ajustes.ColorViejo));
        return new vec4(luz, 1f);
    }
}
```

![La partícula al nacer, a mitad de su vida y al final](../../assets/advanced/particula.jpg)

![La vida completa de la partícula](../../assets/advanced/particula.mp4)

## Míralo

1. Elige `UnaParticula`. En **Model**, elige **Rectangle**. En **Drawing**, pon **Blending** en **Add**.
2. En **Textures**, elige **Image from a file…** en `Forma` y abre `star_06.png`.
3. Añade `Resplandor` y `Revelar`.

![Preparar la partícula y elegir la textura star_06.png](../../assets/advanced/es/see-particle.mp4)
4. Pon la velocidad en un valor bajo y mira la partícula durante un minuto. Cambia **una sola cosa cada vez**.

![Bajar la velocidad para observar la partícula](../../assets/advanced/es/see-slow.mp4)

Se usa **Add** porque la partícula es luz: se suma a lo que hay detrás. Donde la textura es negra se suma cero, y el rectángulo no se ve.

## Cómo saber si es buena

- ¿Se entiende sin explicarla? Una chispa, una gota y una hoja tienen vidas muy distintas.
- ¿Tiene una parte más clara que el resto? El ojo necesita un punto donde mirar.
- ¿Su final es suave? Si desaparece de golpe, se nota siempre.

## Retos

1. Haz una partícula de humo. ¿Crece o encoge? ¿Necesita blanco en el centro? ¿Usarías **Add** o **Transparency**?
2. Haz una partícula de curación: verde, tranquila, que no gire.
3. Prueba otra textura del paquete sin cambiar el código. ¿Qué dos valores tienes que ajustar?
