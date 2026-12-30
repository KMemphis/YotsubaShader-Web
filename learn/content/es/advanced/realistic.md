---
title: Metal y barro
summary: El modelo de luz que usan los juegos actuales, dividido en tres preguntas pequeñas.
order: 9
---

**Lo que quieres conseguir:** que el hierro parezca hierro y el barro parezca barro, con el mismo código.

**¿Qué necesitas?** Una fórmula del reflejo que use la rugosidad y el metal. Este método se llama **PBR**, y es el que usan casi todos los engines.

## Una superficie vista de cerca

Una superficie está formada por caras muy pequeñas, que no se pueden ver una a una. En un objeto pulido, casi todas miran hacia el mismo lado. En uno áspero, cada una mira a un lado distinto.

Para saber cuánta luz llega a la cámara hay que responder tres preguntas sobre esas caras. Cada pregunta es una función que da un número.

### D: ¿cuántas caras rebotan la luz hacia la cámara?

Son las que miran hacia `h`, la dirección que está en medio de la luz y la cámara. Si la superficie es lisa, muchas coinciden en un punto pequeño, y el reflejo es pequeño y fuerte. Si es áspera, coinciden pocas en cada punto, y el reflejo es ancho y débil.

### G: ¿cuántas caras no están tapadas?

En una superficie áspera, unas caras tapan a otras. `G` baja cuando la superficie se ve muy de lado y cuando es muy áspera.

### F: ¿qué parte de la luz rebota?

Depende del ángulo. De frente rebota poca luz. Muy de lado rebota casi toda. Puedes verlo en una mesa barnizada: mírala desde arriba y después con los ojos casi a la altura del tablero.

`f0` es la parte que rebota de frente. En casi todos los materiales es un `4 %`. En los metales es mucho mayor y además tiene color. Por eso el oro refleja la luz con tono amarillo.

## El código

Crea `Material.cs`:

```csharp title="Material.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public abstract class Material : Modelo
{
    protected const float Pi = 3.14159265f;

    // D: qué parte de las microcaras está orientada hacia h.
    protected static float Distribucion(float nh, float rugosidad)
    {
        float a = rugosidad * rugosidad;
        float a2 = a * a;
        float d = nh * nh * (a2 - 1f) + 1f;
        return a2 / (Pi * d * d);
    }

    // G: qué parte de las microcaras no queda tapada por otras.
    protected static float Visibilidad(float nl, float nv, float rugosidad)
    {
        float k = (rugosidad + 1f) * (rugosidad + 1f) / 8f;
        float haciaLuz = nl / (nl * (1f - k) + k);
        float haciaCamara = nv / (nv * (1f - k) + k);
        return haciaLuz * haciaCamara;
    }

    // F: qué parte de la luz rebota, según el ángulo.
    protected static vec3 Fresnel(float coseno, vec3 f0)
    {
        return f0 + (new vec3(1f) - f0) * pow(1f - coseno, 5f);
    }

    // Un entorno sencillo: suelo oscuro, horizonte claro y cielo azulado.
    protected static vec3 Entorno(vec3 direccion, float rugosidad)
    {
        float borde = mix(0.05f, 0.9f, rugosidad);
        float cielo = smoothstep(-borde, borde, direccion.Y);
        vec3 color = mix(new vec3(0.05f, 0.045f, 0.04f), new vec3(0.35f, 0.45f, 0.6f), cielo);
        float horizonte = exp(-abs(direccion.Y) * mix(9f, 2f, rugosidad));
        return color + new vec3(0.45f, 0.4f, 0.35f) * horizonte;
    }

    // Toda la luz que sale de un punto hacia la cámara, con la normal que se le pase.
    protected vec3 Iluminar(PixelIn pixel, vec3 n)
    {
        vec3 baseColor = LeerColor(pixel.Uv);
        float rugosidad = LeerRugosidad(pixel.Uv);
        float metal = LeerMetal(pixel.Uv);

        vec3 l = HaciaLaLuz();
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 h = normalize(l + v);

        float nl = max(dot(n, l), 0f);
        float nv = max(dot(n, v), 0.001f);
        float nh = max(dot(n, h), 0f);
        float hv = max(dot(h, v), 0f);

        vec3 f0 = mix(new vec3(0.04f), baseColor, metal);
        vec3 f = Fresnel(hv, f0);
        float d = Distribucion(nh, rugosidad);
        float g = Visibilidad(nl, nv, rugosidad);

        vec3 reflejo = f * (d * g / (4f * nl * nv + 0.001f));
        vec3 difusa = baseColor * (new vec3(1f) - f) * ((1f - metal) / Pi);
        vec3 directa = (difusa + reflejo) * Tres(Datos.LightColor) * (nl * 4f);

        vec3 fEntorno = Fresnel(nv, f0) * (1f - rugosidad * 0.6f);
        vec3 ambiente = baseColor * (1f - metal) * Entorno(n, 1f) * 0.5f
            + fEntorno * Entorno(reflect(-v, n), rugosidad);

        return directa + ambiente;
    }
}
```

Hay tres funciones pequeñas y una que las junta. En `Iluminar`:

- `mix(new vec3(0.04f), baseColor, metal)` responde qué valor tiene `f0`: `0.04` si no es metal, y el color de la textura si lo es.
- `reflejo` multiplica las tres respuestas, `D`, `G` y `F`. El divisor viene de la fórmula original, y el `0.001f` evita dividir entre cero.
- `difusa` usa `1 - f`: la luz que ya rebotó no puede entrar en el objeto. Multiplicar por `1 - metal` la elimina en los metales, porque un metal no tiene luz difusa.
- `Entorno` devuelve la luz que llega de una dirección cualquiera. Los metales necesitan algo que reflejar: sin entorno se verían casi negros.

> [!TIP]
> No hace falta memorizar estas fórmulas. Lo que tienes que recordar es la división: cuántas caras, cuántas visibles y cuánta luz rebota. Cuando algo se vea mal, devuelve cada número por separado y míralo en gris.

## El shader

`Material` es abstracta. El shader que la usa es `Realista.cs`:

```csharp title="Realista.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesRealista
{
    public float ParaPantalla;   // ui: 0..1 step 1 default 1
}

public class Realista : Material
{
    [uniform, layout(0, 1)]
    protected AjustesRealista Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 luz = Iluminar(pixel, LeerNormal(pixel, 1f));

        // 1: color listo para la pantalla. 0: luz sin convertir, para otra pasada.
        return new vec4(mix(luz, Color.APantalla(luz), Ajustes.ParaPantalla), 1f);
    }
}
```

## Míralo en el Shader Viewer

1. Elige `Realista` en la lista.
2. En **Shape**, elige `dragon.glb` y gíralo con el ratón. Mira cómo se mueve el brillo.
3. Arrastra `sword.glb` encima de la imagen y haz lo mismo. Después, elige `jar.glb`.

![Realista con los tres modelos, uno detrás de otro](../../assets/advanced/es/see-realistic.mp4)

![El dragón, la espada y la vasija con sus materiales](../../assets/advanced/realista.jpg)

Este es el punto de partida de los tres modelos. A partir de aquí, los efectos sobre el modelo derivan de `Material`: llaman a `Iluminar` y añaden lo suyo. `Iluminar` recibe la normal como parámetro para que un efecto pueda cambiarla antes de calcular la luz.

## Retos

1. Ignora la textura y pon `metal = 1f` y `rugosidad = 0.15f` en la vasija. ¿Qué material parece?
2. Muestra solo `f` como color. ¿Dónde es más clara? ¿Por qué?
3. Haz un shader `Mojado` con las respuestas del ejemplo de [Cómo pensar un efecto](reasoning.md). Necesitarás una versión de `Iluminar` que reciba la rugosidad como parámetro. ¿En qué clase la pondrías?
