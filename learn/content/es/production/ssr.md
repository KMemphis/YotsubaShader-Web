---
title: "SSR: la escena reflejada en el suelo"
summary: Un suelo mojado que refleja el dragón y las columnas, siguiendo cada rayo por la imagen que ya tienes.
order: 15
---

**El problema:** ha llovido en el patio. Los charcos brillan, pero solo reflejan el cielo. El dragón está delante del agua y no aparece en ella.

Un charco lee su reflejo de `atardecer.hdr`. En esa imagen está el cielo, pero no están tus columnas ni tu dragón. Hay que buscarlos en otro sitio.

![El patio seco, el agua que solo refleja el cielo y el agua que refleja la escena](../../assets/production/reflejo.jpg)

**¿Dónde está el color del dragón?** Ya lo has dibujado. Está en la imagen. **SSR** significa reflejos en el espacio de la pantalla: el reflejo se lee de la propia imagen.

Divide el problema en cuatro preguntas:

- **¿Hacia dónde rebota la mirada?** Lo dice la normal del agua.
- **¿Con qué choca?** Se sigue el rayo paso a paso y se compara con la distancia guardada.
- **¿Qué pasa si no choca con nada?** Se queda el reflejo del cielo.
- **¿Cómo se pone en la escena?** Se quita el reflejo del cielo y se suma el nuevo.

## El patio mojado

La piedra ya existe: es `PiedraDelPatio`, del capítulo anterior. `PatioMojado` hereda de ella y solo escribe lo que cambia el agua. Son las tres reglas del capítulo 12: más oscuro, más liso y, en el charco, una normal plana.

Además escribe una imagen más:

| Imagen | Los tres primeros números | El cuarto número |
| --- | --- | --- |
| `Luz` | La luz completa | La distancia a la cámara |
| `Ambiente` | Solo la luz ambiente | La rugosidad |
| `Normal` | Hacia dónde mira el suelo | 1 si mira hacia arriba |

### ¿Por qué guardar la normal?

En el capítulo anterior la calculaste con los pixeles vecinos. Era suficiente para contar lugares tapados. Para un espejo no lo es.

La distancia se guarda con pocos decimales. A 5 metros, el error puede llegar a 2 milímetros. La normal calculada tiembla un poco, y ese pequeño giro mueve mucho el final de un rayo largo:

| Error de la normal | El rayo gira | Error a 5 metros |
| --- | --- | --- |
| 0.1° | 0.2° | 2 centímetros |
| 1° | 2° | 17 centímetros |
| 5° | 10° | 88 centímetros |

El rayo gira el doble que la normal, porque el ángulo cambia al llegar y al salir. Con la normal guardada, el reflejo queda limpio.

`Estatua` no escribe esta tercera imagen. En sus pixeles queda un 0, y el pase del reflejo no trabaja ahí. Por eso el orden es primero la estatua y después el patio.

Crea `PatioMojado.cs`:

```csharp title="PatioMojado.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Las dos imágenes de siempre y una tercera: hacia dónde mira la superficie.
public struct SalidaMojada
{
    [location(0)] public vec4 Luz;         // el color y la distancia a la cámara
    [location(1)] public vec4 Ambiente;    // la luz ambiente y la rugosidad
    [location(2)] public vec4 Normal;      // la normal; 0 donde no hay suelo mojado
}

public struct AjustesMojado
{
    public float Sol;          // ui: 0..10 default 0.6
    public float Tono;         // ui: 0..1 default 0.75
    public float Mojado;       // ui: 0..1 default 1
    public float Agua;         // ui: 0..1 default 0.62
}

// El mismo patio después de la lluvia: hereda la piedra y le añade el agua.
public class PatioMojado : PiedraDelPatio
{
    [uniform, layout(0, 1)] protected AjustesMojado Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelPiedra Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        return ColocarBloque(indice, cual);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaMojada Fragment(PixelPiedraIn pixel)
    {
        Superficie s = LeerPiedra(pixel, Ajustes.Tono);
        float arriba = smoothstep(0.9f, 0.99f, normalize(pixel.Normal).Y);

        // La piedra mojada es más oscura y más lisa.
        vec3 oscuro = pow(s.Color, new vec3(1.25f)) * 0.8f;
        s.Color = mix(s.Color, oscuro, Ajustes.Mojado);
        s.Rugosidad = s.Rugosidad * mix(1f, 0.62f, Ajustes.Mojado);

        // El agua llena los lugares bajos. Las piedras altas asoman en la orilla.
        float alto = Ruido.Capas(pixel.Punto * 1.5f + 3.7f, 3) * 0.8f + s.Rugosidad * 0.3f;
        float charco = smoothstep(-0.02f, 0.03f, Ajustes.Agua * 0.95f - alto) * arriba * Ajustes.Mojado;
        s.Color = s.Color * mix(1f, 0.55f, charco);
        s.Rugosidad = mix(s.Rugosidad, 0.04f, charco);
        s.Normal = normalize(mix(s.Normal, new vec3(0f, 1f, 0f), charco));

        SalidaEscena escena = Iluminar(s, pixel.Punto, Ajustes.Sol);
        SalidaMojada o;
        o.Luz = escena.Luz;
        // Un charco casi no tiene luz propia: lo que se ve es su reflejo, y la oclusión no lo oscurece.
        o.Ambiente = new vec4(Tres(escena.Ambiente) * (1f - charco), s.Rugosidad);
        o.Normal = new vec4(s.Normal, arriba);
        return o;
    }
}
```

## Seguir el rayo

**¿Qué necesito?** Saber dónde choca el rayo. **¿Y para eso?** Avanzar por él y preguntar en cada paso: ¿ya estoy detrás de algo?

Es la misma pregunta de SSAO, con la misma cuenta. Se compara la distancia del punto con la distancia guardada en ese lugar de la imagen:

| Paso | Distancia del punto | Distancia guardada | Diferencia | Qué significa |
| --- | --- | --- | --- | --- |
| 8 | 4.6 | 6.1 | -1.5 | En el aire |
| 9 | 4.8 | 6.0 | -1.2 | En el aire |
| 10 | 5.0 | 4.9 | 0.1 | Ha chocado |

### Pasos cortos y pasos largos

Cerca del suelo hacen falta pasos pequeños: ahí se ve el contacto. Lejos bastan pasos grandes. La cuenta es `Largo * k * k`, con `k` de 0 a 1. Con `Largo` en 9 y 40 pasos:

| Paso | `k` | Distancia recorrida |
| --- | --- | --- |
| 4 | 0.1 | 0.09 |
| 20 | 0.5 | 2.25 |
| 40 | 1 | 9 |

### Afinar el choque

El choque está entre el paso 9 y el paso 10, pero no sabes dónde. **¿Cómo lo encuentras sin dar más pasos?** Mira el punto del medio. Si está detrás de algo, el choque está antes. Si está en el aire, está después. Te quedas con esa mitad y repites.

Cada vez el hueco mide la mitad. Con 6 veces, un hueco de 40 centímetros baja a 6 milímetros.

![Diez pasos sin afinar, diez pasos afinados y cuarenta pasos](../../assets/production/pasos.jpg)

### El grosor

La imagen solo guarda la parte de delante de cada cosa. No sabe si detrás hay un muro de un metro o una hoja fina. **¿Cómo decides si el rayo choca o pasa por detrás?** Con una suposición: `Grosor`.

| Grosor | Qué ocurre |
| --- | --- |
| Muy pequeño | El rayo atraviesa objetos: aparecen huecos |
| Muy grande | El rayo choca con cosas que no toca: aparecen rayas |

![Grosor muy pequeño, medio y muy grande](../../assets/production/grosor.jpg)

Elige un valor parecido al de tus objetos más finos.

## Cuando no hay respuesta

El rayo puede salir de la imagen, llegar al final sin chocar o acabar en el cielo. En los tres casos, el pase escribe 0 en el cuarto número. Significa: usa el reflejo del cielo.

Un corte de 1 a 0 se vería como una línea. Por eso el número baja poco a poco cerca del borde de la imagen, al final del rayo y en las superficies ásperas.

## Poner el reflejo

La piedra ya sumó un reflejo del cielo. Si sumas otro encima, el charco brilla el doble. **¿Qué necesito?** Cambiar uno por otro:

1. Vuelve a leer el cielo en la misma dirección. Sale el mismo número que sumó la piedra.
2. Resta el del cielo y suma el de la escena.
3. Multiplica el cambio por la parte de luz que refleja el agua.

Esa parte la da `Entorno.Parte`, la función que ya usó la piedra. Vale poco si miras el charco desde arriba, y casi 1 si lo miras de lado. Por eso los reflejos se ven mejor con la cámara baja.

### Lo áspero refleja borroso

Un charco es liso: el reflejo es nítido. La piedra mojada es más áspera: cada cara pequeña mira a un lado distinto. El pase lee 12 pixeles vecinos, más separados cuanto mayor es la rugosidad.

![Sin mezclar, con la mezcla normal y con mucha mezcla](../../assets/production/difuso.jpg)

Crea `Reflejo.cs`:

```csharp title="Reflejo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesReflejo
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Largo;        // ui: 0.5..20 default 9
    public int Pasos;          // ui: 4..96 default 40
    public float Grosor;       // ui: 0.02..2 default 0.35
    public int Afinar;         // ui: 0..8 default 6
}

// Sigue el rayo del reflejo por la escena y lee el color del lugar donde choca.
public class ReflejoEnPantalla : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesReflejo Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected sampler2D LuzAmbiente;
    [layout(0, 4)] protected sampler2D Normales;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Cuánto ha entrado el punto por detrás de lo que se ve. Negativo: todavía está en el aire.
    private float Detras(vec3 punto)
    {
        vec4 donde = Ajustes.ViewProjection * new vec4(punto, 1f);
        vec4 datos = textureLod(Imagen, AlCentro(EnLaImagen(donde)), 0f);
        return distance(punto, Tres(Ajustes.CameraPosition)) - datos.W;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 uv = AlCentro(pixel.Uv);
        vec4 escena = textureLod(Imagen, uv, 0f);
        vec4 normal = textureLod(Normales, uv, 0f);
        vec4 ambiente = textureLod(LuzAmbiente, uv, 0f);
        if (normal.W < 0.5f || ambiente.W > 0.6f) { return new vec4(0f); }

        // El rayo sale del punto y rebota como en un espejo.
        vec3 camara = Tres(Ajustes.CameraPosition);
        vec3 punto = PuntoEn(uv, escena.W, Ajustes.InverseViewProjection, camara);
        vec3 n = normalize(Tres(normal));
        vec3 d = reflect(normalize(punto - camara), n);
        vec3 origen = punto + n * (escena.W * 0.004f);

        float antes = 0f;
        float choque = -1f;
        for (int i = 0; i < Ajustes.Pasos; i++)
        {
            // Pasos cortos al principio y largos al final.
            float k = ((float)i + 1f) / (float)Ajustes.Pasos;
            float t = Ajustes.Largo * k * k;
            vec3 aqui = origen + d * t;
            vec4 donde = Ajustes.ViewProjection * new vec4(aqui, 1f);
            vec2 lugar = EnLaImagen(donde);
            // Fuera de la imagen no hay nada que leer.
            if (donde.W < 0.01f || min(lugar.X, lugar.Y) < 0f || max(lugar.X, lugar.Y) > 1f) { break; }

            float detras = Detras(aqui);
            if (detras > 0f && detras < Ajustes.Grosor + t - antes)
            {
                // El choque está entre el paso anterior y este: se parte por la mitad varias veces.
                float a = antes;
                float b = t;
                for (int j = 0; j < Ajustes.Afinar; j++)
                {
                    float medio = (a + b) * 0.5f;
                    if (Detras(origen + d * medio) > 0f) { b = medio; } else { a = medio; }
                }
                // Si sigue muy por detrás, el rayo pasó por detrás de un objeto sin tocarlo.
                if (Detras(origen + d * b) < Ajustes.Grosor) { choque = b; break; }
            }
            antes = t;
        }
        if (choque < 0f) { return new vec4(0f); }

        vec2 final = EnLaImagen(Ajustes.ViewProjection * new vec4(origen + d * choque, 1f));
        vec4 color = textureLod(Imagen, AlCentro(final), 0f);
        if (color.W > 500f) { return new vec4(0f); }

        // El reflejo se apaga cerca del borde de la imagen, al final del rayo y en lo áspero.
        vec2 margen = min(final, new vec2(1f) - final);
        float cuanto = smoothstep(0f, 0.1f, min(margen.X, margen.Y));
        cuanto = cuanto * (1f - smoothstep(0.7f, 1f, choque / Ajustes.Largo));
        cuanto = cuanto * (1f - smoothstep(0.3f, 0.6f, ambiente.W));
        return new vec4(Tres(color) * cuanto, cuanto);
    }
}

public struct AjustesPoner
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Fuerza;       // ui: 0..1 default 1
    public float Difuso;       // ui: 0..1 default 0.35
    public int Vista;          // ui: 0..2 default 0
}

// Quita el reflejo del cielo y pone en su lugar el de la escena.
public class PonerReflejo : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesPoner Ajustes;
    [layout(0, 2)] protected sampler2D Reflejo;
    [layout(0, 3)] protected sampler2D Imagen;
    [layout(0, 4)] protected sampler2D LuzAmbiente;
    [layout(0, 5)] protected sampler2D Normales;
    [layout(0, 6)] protected samplerCube Cielo;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 uv = AlCentro(pixel.Uv);
        vec4 escena = textureLod(Imagen, uv, 0f);
        vec4 normal = textureLod(Normales, uv, 0f);
        if (normal.W < 0.5f) { return new vec4(Tres(escena) * (Ajustes.Vista == 0 ? 1f : 0f), escena.W); }
        vec4 ambiente = textureLod(LuzAmbiente, uv, 0f);

        // Cuanto más áspera es la superficie, más pixeles vecinos se mezclan.
        vec3 reflejo = new vec3(0f);
        float cuanto = 0f;
        for (int i = 0; i < 12; i++)
        {
            float r = sqrt(((float)i + 0.5f) / 12f) * ambiente.W * Ajustes.Difuso;
            float a = (float)i * 2.39996f;
            vec4 vecino = textureLod(Reflejo, uv + EnUv(new vec2(cos(a), sin(a)) * r), 0f);
            reflejo += Tres(vecino) * (Ajustes.Fuerza / 12f);
            cuanto += vecino.W * (Ajustes.Fuerza / 12f);
        }

        // El mismo reflejo del cielo que sumó la piedra.
        vec3 camara = Tres(Ajustes.CameraPosition);
        vec3 punto = PuntoEn(uv, escena.W, Ajustes.InverseViewProjection, camara);
        vec3 n = normalize(Tres(normal));
        vec3 v = normalize(camara - punto);
        vec3 cielo = Tres(textureLod(Cielo, reflect(-v, n), ambiente.W * 6f));
        vec3 parte = Entorno.Parte(new vec3(0.04f), clamp(dot(n, v), 0.02f, 1f), ambiente.W);

        if (Ajustes.Vista == 1) { return new vec4(reflejo, escena.W); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3(cuanto), escena.W); }
        vec3 cambio = (reflejo - cielo * cuanto) * parte;
        return new vec4(max(Tres(escena) + cambio, new vec3(0f)), escena.W);
    }
}
```

## Míralo

1. Elige `FondoDelPatio` con `atardecer.hdr` y añade `Estatua` con `dragon.glb`, como en el capítulo anterior.
2. Añade `PatioMojado`. Escribe 36 en `Vertices` y 90 en `Instances`, y elige `The same scene, with its depth` en `Draws on`.
3. En `Textures`, pon `ground-color.jpg` en `MapaColor` y `ground-relief.jpg` en `MapaNormal`.
4. Añade `Oclusion`, `SuavizarOclusion` y `AplicarOclusion`. En la última, elige `PatioMojado` en `Imagen` y `PatioMojado, output 2` en `LuzAmbiente`.
5. Añade `ReflejoEnPantalla`. Elige `PatioMojado, output 2` en `LuzAmbiente` y `PatioMojado, output 3` en `Normales`.
6. Añade `PonerReflejo`. Elige `AplicarOclusion` en `Imagen`, y las mismas dos imágenes de `PatioMojado`. Después añade `ImagenFinal`.
7. En `PonerReflejo`, baja `Fuerza` a 0 y súbela a 1. El dragón aparece en el agua.
8. Pon `Vista` en 1 para ver el reflejo solo.
9. En `ReflejoEnPantalla`, mueve `Pasos` y `Grosor`.
10. En `PonerReflejo`, vuelve `Vista` a 0 y mueve `Difuso`.
11. En `PatioMojado`, mueve `Agua`. Los charcos crecen.

![El patio se moja y el dragón aparece en el agua](../../assets/production/es/see-ssr.mp4)

## Cuánto cuesta

En el equipo donde se hizo este tutorial, con una ventana de 1376 × 768:

| Cómo | `ReflejoEnPantalla` |
| --- | --- |
| 40 pasos | **0.13** ms |
| 96 pasos | **0.24** ms |

Es poco porque solo trabajan los pixeles del suelo. Si todo el patio fuera de metal, costaría varias veces más. Para gastar menos, elige `Half` en `Resolution`.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| SSR | Suelos mojados, mármol, agua tranquila | Un espejo de frente: necesita ver lo que está detrás de la cámara |
| Dibujar la escena otra vez, al revés | Un lago o un espejo plano y grande | Con muchos planos distintos: cada uno dibuja toda la escena |
| Una imagen del entorno | Objetos curvos y ásperos | Para ver el contacto con el suelo |

SSR solo refleja lo que se ve. Si el dragón sale de la imagen, su reflejo también desaparece. Con la rugosidad y los bordes suaves, casi nadie lo nota.

## Retos

1. Haz que el agua se mueva: inclina un poco la normal del charco con un ruido y `Time`.
2. Da color al agua: multiplica el reflejo por un tono verde o azul.
3. Usa los círculos de las gotas del capítulo 12 en la normal del charco.

## Explícalo tú

Explica por qué el reflejo del dragón muestra lo que ve la cámara y no lo que vería el charco desde abajo.
