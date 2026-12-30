---
title: Materiales que no pierden luz
summary: Comprueba un material con una prueba matemática, encuentra la luz que falta y añade una capa de barniz.
order: 2
---

**El problema:** en [Metal y barro](../advanced/realistic.md) escribiste un material PBR. Funciona, pero en un juego aparecen tres fallos. El metal rugoso sale demasiado oscuro. Los relieves lejanos parpadean. Y hay materiales, como la cerámica esmaltada o la pintura de un coche, que tienen **dos capas** y no se pueden hacer con una.

Vas a arreglar los tres. Y antes, vas a aprender a **demostrar** que un material está mal.

## Una prueba que no engaña

¿Cómo sabes si un material pierde luz? Mirándolo no basta: tal vez solo es oscuro.

**¿Qué necesito?** Una escena en la que ya sepa la respuesta correcta.

**¿Y para eso?** Un metal blanco perfecto, que refleja toda la luz, y la misma luz en todas las direcciones. Si llega 0.6 por todas partes y todo se refleja, la esfera tiene que verse de 0.6. El fondo también es 0.6. Entonces la esfera correcta es **invisible**.

Si la ves, la fórmula está mal. Y si la ves más oscura que el fondo, falta luz. Esta prueba se llama *white furnace test* y la usan los equipos que hacen motores.

![Abajo, el material normal: cuanto más rugoso, más oscuro. Arriba, corregido](../../assets/production/horno.jpg)

La rugosidad crece de izquierda a derecha. En la fila de abajo, las esferas rugosas se ven oscuras. Estos son los números, mirando la esfera de frente:

| Rugosidad | Luz que sale |
| --- | --- |
| 0.1 | 100 % |
| 0.5 | 92 % |
| 0.8 | 56 % |
| 1 | **31 %** |

Un metal muy rugoso pierde más de dos tercios de su luz.

## Dónde está la luz que falta

Una superficie rugosa está hecha de caras pequeñas. La luz llega a una cara, rebota y a veces **choca con otra cara** en vez de salir.

La fórmula normal cuenta el primer rebote. Si la luz choca con otra cara, la da por perdida. En la realidad vuelve a rebotar y acaba saliendo, un poco después y en otra dirección.

**¿Qué necesito?** Devolver esa luz. **¿Y para eso?** Saber cuánta sale con un solo rebote. Si sale una parte `E`, multiplicar por `1 / E` da el total correcto:

| Rugosidad | E | 1 / E | Resultado |
| --- | --- | --- | --- |
| 0.5 | 0.92 | 1.09 | 1 |
| 0.8 | 0.56 | 1.79 | 1 |
| 1 | 0.31 | 3.23 | 1 |

En cada rebote el metal también se queda con parte del color. Por eso un oro rugoso no solo es más claro: también es más amarillo. La fórmula lo consigue con `1 + f0 * (1 / E - 1)`, donde `f0` es el color del metal.

### Cómo se consigue E

`E` no tiene una fórmula sencilla: hay que sumar la luz de muchas direcciones. Eso es caro para hacerlo en cada pixel.

La solución se usa mucho en producción: calcular el valor exacto **una vez**, fuera del juego, y buscar una fórmula corta que dé casi lo mismo. `UnRebote` es esa fórmula. Se obtuvo comparándola con 88 valores exactos, y su error medio es de 0.02. Muchos motores guardan los valores en una textura pequeña. El método es distinto y la idea es la misma.

## El código de la superficie

`Superficie.cs` reúne lo que hay que saber de un punto. Los próximos capítulos también la usan:

```csharp title="Superficie.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Todo lo que hay que saber de un punto para calcular su luz.
public struct Superficie
{
    public vec3 Color;
    public vec3 Normal;
    public float Rugosidad;
    public float Metal;
}
```

`Pbr.cs` contiene las fórmulas:

```csharp title="Pbr.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Las tres preguntas de la superficie, en versión de producción.
public static class Pbr
{
    // D: cuántas caras rebotan la luz hacia la cámara.
    public static float Distribucion(float nh, float rugosidad)
    {
        float a = rugosidad * rugosidad;
        float a2 = a * a;
        float d = nh * nh * (a2 - 1f) + 1f;
        return a2 / (3.14159265f * d * d);
    }

    // G: cuántas caras quedan libres a la vez para la luz y para la cámara. Ya incluye el divisor 4 * nl * nv.
    public static float Visibilidad(float nl, float nv, float rugosidad)
    {
        float a = rugosidad * rugosidad;
        float a2 = a * a;
        float luz = nv * sqrt(nl * nl * (1f - a2) + a2);
        float camara = nl * sqrt(nv * nv * (1f - a2) + a2);
        return 0.5f / (luz + camara + 0.0001f);
    }

    // F: qué parte rebota según el ángulo.
    public static vec3 Fresnel(float coseno, vec3 f0)
    {
        return f0 + (new vec3(1f) - f0) * pow(1f - coseno, 5f);
    }

    // De toda la luz que llega, qué parte sale después de un solo rebote. 1 es toda.
    public static float UnRebote(float nv, float rugosidad)
    {
        return 1f - rugosidad * (0.2f - 0.56f * nv * nv + rugosidad * (1.18f * nv - 0.09f));
    }

    // La luz de los rebotes siguientes, que la fórmula normal pierde.
    public static vec3 Recuperar(float nv, float rugosidad, vec3 f0)
    {
        return new vec3(1f) + f0 * (1f / UnRebote(nv, rugosidad) - 1f);
    }

    // La parte del reflejo que no depende del color: crece en los bordes y en lo liso.
    public static float Borde(float nv, float rugosidad)
    {
        float liso = 1.16f - rugosidad * (2.49f - 1.39f * rugosidad);
        return exp2(-7.5f * nv) * liso;
    }
}
```

`D` y `F` ya las conoces. Hay dos cambios:

- `Visibilidad` mira a la vez la luz y la cámara. La versión anterior las trataba por separado y tapaba caras de más. Además ya incluye el divisor `4 * nl * nv`, y ese divisor deja de dar problemas cuando `nl` es casi cero.
- `UnRebote` y `Recuperar` son la corrección que acabas de razonar. `Borde` la usarás en el próximo capítulo.

Esta es la prueba:

```csharp title="Horno.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesHorno
{
    public float Luz;    // ui: 0.1..1 default 0.6
}

// La prueba: esferas de metal blanco con la misma luz por todos lados. Una fórmula sin errores las hace invisibles.
public class Horno : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesHorno Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Suma la luz de 128 direcciones, elegidas donde el reflejo es fuerte.
    private static float Medir(float nv, float rugosidad)
    {
        float a = rugosidad * rugosidad;
        vec3 v = new vec3(sqrt(1f - nv * nv), 0f, nv);
        float suma = 0f;
        for (int i = 0; i < 128; i++)
        {
            float u = ((float)i + 0.5f) / 128f;
            float giro = fract((float)i * 0.61803399f) * 6.2831853f;
            float c = sqrt((1f - u) / (1f + (a * a - 1f) * u));
            float s = sqrt(1f - c * c);
            vec3 h = new vec3(cos(giro) * s, sin(giro) * s, c);
            float vh = max(dot(v, h), 0f);
            float nl = 2f * vh * c - nv;
            if (nl > 0f) { suma += Pbr.Visibilidad(nl, nv, rugosidad) * nl * 4f * vh / c; }
        }
        return suma / 128f;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        // Dos filas de seis esferas. La rugosidad crece de izquierda a derecha.
        float alto = Centrar(pixel.Uv).Y * 0.5f + 0.5f;
        vec2 rejilla = new vec2(pixel.Uv.X * 6f, alto * 2f);
        vec2 casilla = floor(rejilla);
        vec2 p = (fract(rejilla) - 0.5f) * new vec2(Datos.Resolution.X / 6f, Datos.Resolution.Y / 2f) / min(Datos.Resolution.X / 6f, Datos.Resolution.Y / 2f) * 2.3f;

        float luz = Ajustes.Luz;
        float r2 = dot(p, p);
        if (r2 < 1f)
        {
            float nv = max(sqrt(1f - r2), 0.02f);
            float rugosidad = 0.1f + casilla.X * 0.18f;
            luz *= Medir(nv, rugosidad);
            if (casilla.Y > 0.5f) { luz *= Pbr.Recuperar(nv, rugosidad, new vec3(1f)).X; }
        }
        return new vec4(Color.APantalla(new vec3(luz)), 1f);
    }
}
```

## El parpadeo de los relieves

De cerca, cada pixel ve un trozo pequeño del mapa de normales. De lejos, un solo pixel cubre muchos relieves con normales distintas, pero lee una sola. Al mover la cámara lee otra, y el brillo aparece y desaparece.

**¿Qué necesito?** Que ese pixel represente a todos sus relieves.

Muchas normales distintas en un espacio pequeño: eso es exactamente **una superficie rugosa**. Así que la respuesta es subir la rugosidad donde las normales cambian mucho.

**¿Cómo sé si cambian mucho?** Con ⟦dFdx⟧ y ⟦dFdy⟧, que dicen cuánto cambia un valor entre pixeles vecinos:

| Lugar | Cambio de la normal | Rugosidad |
| --- | --- | --- |
| Zona lisa | 0 | Se queda igual |
| Relieve visto de cerca | Pequeño | Sube un poco |
| Relieve visto de lejos | Grande | Sube mucho, y el brillo se calma |

La función se llama `Calmar`. Tiene un límite de `0.18` para que nada se vuelva completamente mate.

```csharp title="Material.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public abstract class Material : Escena
{
    [layout(0, 2)] protected sampler2D MapaColor;
    [layout(0, 3)] protected sampler2D MapaNormal;
    [layout(0, 4)] protected sampler2D MapaRugosidadMetal;

    // La normal del modelo, corregida con el mapa de normales.
    protected vec3 LeerNormal(PixelIn pixel, float fuerza)
    {
        vec3 mapa = Tres(texture(MapaNormal, pixel.Uv)) * 2f - 1f;

        vec3 n = normalize(pixel.Normal);

        // Cuánto cambian el punto y la coordenada UV de un pixel al siguiente.
        vec3 puntoX = dFdx(pixel.Punto);
        vec3 puntoY = dFdy(pixel.Punto);
        vec2 uvX = dFdx(pixel.Uv);
        vec2 uvY = dFdy(pixel.Uv);

        // Con esos cambios salen las dos direcciones de la imagen sobre el modelo.
        vec3 ladoY = cross(puntoY, n);
        vec3 ladoX = cross(n, puntoX);
        vec3 t = ladoY * uvX.X + ladoX * uvY.X;
        vec3 b = ladoY * uvX.Y + ladoX * uvY.Y;
        float largo = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));

        // Este signo hace que el relieve sea el mismo en todas las APIs gráficas.
        float signo = sign(dot(puntoX, ladoY));
        vec3 inclinada = (t * mapa.X - b * mapa.Y) * (signo * fuerza / largo);
        return normalize(inclinada + n * mapa.Z);
    }

    // Si la normal cambia mucho entre pixeles vecinos, la superficie se trata como más rugosa.
    protected static float Calmar(vec3 n, float rugosidad)
    {
        vec3 dx = dFdx(n);
        vec3 dy = dFdy(n);
        float cambio = min(0.5f * (dot(dx, dx) + dot(dy, dy)), 0.18f);
        float a = rugosidad * rugosidad;
        return sqrt(sqrt(min(a * a + cambio, 1f)));
    }

    protected Superficie LeerSuperficie(PixelIn pixel)
    {
        vec4 datos = texture(MapaRugosidadMetal, pixel.Uv);

        Superficie s;
        s.Color = Color.ALuz(Tres(texture(MapaColor, pixel.Uv)));
        s.Normal = LeerNormal(pixel, 1f);
        s.Rugosidad = clamp(datos.Y, 0.06f, 1f);
        s.Metal = datos.Z;
        return s;
    }

    // La luz de una lámpara que sale de la superficie hacia la cámara.
    protected static vec3 Directa(Superficie s, vec3 l, vec3 v, vec3 luz, float recuperar)
    {
        vec3 h = normalize(l + v);
        float nl = Saturar(dot(s.Normal, l));
        float nv = max(dot(s.Normal, v), 0.02f);
        float nh = Saturar(dot(s.Normal, h));
        float vh = Saturar(dot(v, h));

        vec3 f0 = mix(new vec3(0.04f), s.Color, s.Metal);
        vec3 f = Pbr.Fresnel(vh, f0);
        vec3 reflejo = f * (Pbr.Distribucion(nh, s.Rugosidad) * Pbr.Visibilidad(nl, nv, s.Rugosidad));
        reflejo *= mix(new vec3(1f), Pbr.Recuperar(nv, s.Rugosidad, f0), recuperar);
        vec3 difusa = s.Color * (new vec3(1f) - f) * ((1f - s.Metal) / 3.14159265f);
        return (difusa + reflejo) * luz * nl;
    }
}
```

`LeerSuperficie` convierte a luz solo el color. La rugosidad y el metal se leen tal como están, porque son datos.

## Dos capas

El barniz es una capa transparente y lisa encima del material. **¿Qué le pasa a la luz?**

1. Llega primero al barniz. Una parte se refleja ahí: un 4 % de frente y mucho más en los bordes. Lo dice Fresnel.
2. El resto pasa y llega al material de abajo.

Por lo tanto, lo que refleja el barniz **se resta** de lo que recibe el material: `abajo * (1 - parte) + barniz`. Si solo sumaras, saldría más luz de la que entra, y la prueba de las esferas te lo mostraría.

El barniz usa la normal lisa del modelo, no la del relieve. Es líquido y tapa los huecos pequeños.

```csharp title="Acabado.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesAcabado
{
    public vec4 TinteMetal;     // ui: color default 1,0.72,0.35
    public float Metal;         // ui: 0..1 default 0
    public float Rugosidad;     // ui: 0..1 default 0.5
    public float Barniz;        // ui: 0..1 default 0
    public float Recuperar;     // ui: 0..1 default 1
    public float Calma;         // ui: 0..1 default 1
    public int Vista;           // ui: 0..3 default 0
}

// Un material con dos capas: la superficie y un barniz transparente encima.
public class Acabado : Material
{
    [uniform, layout(0, 1)] protected AjustesAcabado Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        Superficie s = LeerSuperficie(pixel);
        s.Color = mix(s.Color, Tres(Ajustes.TinteMetal), Ajustes.Metal);
        s.Metal = mix(s.Metal, 1f, Ajustes.Metal);
        s.Rugosidad = clamp(s.Rugosidad + Ajustes.Rugosidad - 0.5f, 0.06f, 1f);
        float antes = s.Rugosidad;
        s.Rugosidad = mix(antes, Calmar(s.Normal, antes), Ajustes.Calma);

        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 lisa = normalize(pixel.Normal);

        // Tres lámparas: la principal, una fría detrás y una de relleno.
        vec3 total = new vec3(0f);
        for (int i = 0; i < 3; i++)
        {
            vec3 l = i == 0 ? HaciaLaLuz() : (i == 1 ? normalize(new vec3(-0.8f, 0.35f, -0.7f)) : normalize(new vec3(-0.5f, -0.2f, 0.9f)));
            vec3 luz = i == 0 ? Tres(Datos.LightColor) * 4f : (i == 1 ? new vec3(1.2f, 2.4f, 6f) : new vec3(0.9f, 0.6f, 0.75f));

            vec3 abajo = Directa(s, l, v, luz, Ajustes.Recuperar);

            // El barniz refleja primero. Lo que refleja ya no llega a la capa de abajo.
            vec3 h = normalize(l + v);
            float nl = Saturar(dot(lisa, l));
            float nv = max(dot(lisa, v), 0.02f);
            float parte = Pbr.Fresnel(Saturar(dot(v, h)), new vec3(0.04f)).X * Ajustes.Barniz;
            float brillo = Pbr.Distribucion(Saturar(dot(lisa, h)), 0.12f) * Pbr.Visibilidad(nl, nv, 0.12f);
            total += abajo * (1f - parte) + luz * (parte * brillo * nl);
        }

        if (Ajustes.Vista == 1) { return new vec4(new vec3(s.Rugosidad), 1f); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3((s.Rugosidad - antes) * 4f), 1f); }
        if (Ajustes.Vista == 3) { return new vec4(s.Normal * 0.5f + 0.5f, 1f); }
        return new vec4(total, 1f);
    }
}
```

## Míralo

1. Elige `Horno`. La fila de arriba casi no se ve: esa es la corregida. La última esfera se ve un poco clara, y ese es el error de usar una fórmula corta.
2. Elige `Acabado`, arrastra `jar.glb` y añade `ImagenFinal` con **+**. Sube `Barniz` a 1. El barro se convierte en cerámica esmaltada.
3. Cambia a `dragon.glb`. Pon `Metal` en 1 y `Rugosidad` en 0.95. Mueve `Recuperar` entre 0 y 1.
4. Baja `Rugosidad` a 0.1, aleja la cámara y gira el modelo. Compara `Calma` en 0 y en 1.
5. Pon `Vista` en 2: lo claro son los lugares donde `Calmar` ha subido la rugosidad.

![La prueba de las esferas, el barniz sobre la vasija y la luz que recupera el oro](../../assets/production/es/see-materials.mp4)

![El dragón con sus materiales y la vasija con barniz](../../assets/production/acabados.jpg)

![Oro muy rugoso: a la izquierda pierde luz, a la derecha la recupera](../../assets/production/recuperar.jpg)

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Recuperar la luz | Metales con rugosidad mayor que 0.4 | En barro, tela o piel apenas se nota |
| Calmar | Siempre que haya mapa de normales | En una superficie lisa: no cambia nada |
| Barniz | Cerámica, madera pulida, coches, uñas, insectos | En todo: calcula un reflejo más por cada lámpara |

## Retos

1. Pon un color al barniz: la luz que pasa y vuelve queda teñida. ¿Dónde lo multiplicas?
2. Añade a `Horno` una tercera fila con la fórmula de visibilidad de Shaders avanzados. ¿Pierde más o menos luz?
3. Haz que el barniz esté gastado: usa `Ruido.Capas` para quitarlo en algunas zonas.

## Explícalo tú

Explica por qué una esfera invisible demuestra que un material es correcto.
