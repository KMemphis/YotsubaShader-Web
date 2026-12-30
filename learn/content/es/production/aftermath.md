---
title: "Lo que queda: el ataque completo"
summary: El suelo se rompe y se enfría, suben chispas y el patio vuelve a la calma. Después revisas el ataque entero.
order: 22
---

**El problema:** el golpe ha terminado y el patio está igual que antes. Un ataque tan fuerte que no deja ninguna señal no parece real, y el jugador no sabe si todavía hay peligro.

![El suelo se rompe, se enfría y se cierra](../../assets/production/huella.jpg)

La última parte responde a dos preguntas del jugador: *¿qué ha pasado aquí?* y *¿puedo pisar ya?* El suelo contesta a las dos. Está roto, y su color dice cuánto calor le queda.

## Las grietas

**¿Qué necesito?** Líneas que se cruzan y dividen el suelo en trozos con formas distintas. **¿Y para eso?** No dibujes las líneas: reparte los trozos, y las líneas aparecen entre ellos.

Pon un punto al azar en cada cuadro del suelo. Cada lugar del suelo pertenece al punto que tiene más cerca. Una grieta es un lugar que está igual de cerca de **dos** puntos.

| Al punto más cercano | Al segundo | Diferencia | Qué es |
| --- | --- | --- | --- |
| 0.2 | 0.6 | 0.4 | El interior de un trozo |
| 0.4 | 0.5 | 0.1 | Cerca del borde |
| 0.48 | 0.49 | 0.01 | Una grieta |

La diferencia entre las dos distancias da la línea. Con un límite pequeño, la grieta es fina. El límite es mayor cerca del centro: ahí el golpe fue más fuerte.

Las líneas así salen muy rectas. Un poco de ruido, sumado al lugar antes de buscar los puntos, las tuerce.

### El suelo no siempre es plano

El patio tiene escalones. Si solo usas X y Z, en el lado de un escalón la grieta se convierte en rayas verticales, porque todos esos puntos tienen casi la misma X y la misma Z.

Por eso el código mira primero hacia dónde está la superficie. En lo que mira hacia arriba usa X y Z. En los lados usa la altura como una de las dos medidas.

### Un color que se enfría

Un material muy caliente cambia de color al enfriarse. No es un color que elijas: siempre sigue el mismo orden.

| Calor | Color |
| --- | --- |
| 1.3 | Casi blanco |
| 0.95 | Amarillo |
| 0.45 | Rojo anaranjado |
| 0.1 | Rojo muy oscuro |
| 0 | Nada: la grieta es negra |

`Caliente` recibe un número y devuelve ese color. El rojo sube primero, después el verde y al final el azul.

El borde se enfría antes que el centro, porque al calor le restas la distancia. Verás cómo la luz se retira hacia el dragón.

### El orden importa

Las grietas aparecen cuando la onda llega a ellas, no antes. `step(length(p), Plan.Onda(t) * 9)` compara la distancia de cada punto con el radio de la onda. Primero pasa la onda y después se rompe el suelo. Así se entiende que una cosa causa la otra.

Crea `HuellaDelAtaque.cs`:

```csharp title="HuellaDelAtaque.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesHuella
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Radio;        // ui: 0.5..5 default 2.7
    public float Grietas;      // ui: 0.5..6 default 2.1
    public float Brillo;       // ui: 0..30 default 9
}

// Lo que queda en el suelo: grietas calientes que se enfrían y una mancha oscura.
public class HuellaDelAtaque : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesHuella Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Divide el suelo en trozos. Devuelve 0 en la línea que separa dos trozos y crece hacia dentro.
    private static float Grieta(vec2 p)
    {
        vec2 celda = floor(p);
        float cerca = 9f;
        float otra = 9f;
        for (int i = 0; i < 9; i++)
        {
            vec2 c = celda + new vec2((float)(i % 3) - 1f, (float)(i / 3) - 1f);
            float x = Ruido.Azar(new vec3(c.X, c.Y, 1f));
            float y = Ruido.Azar(new vec3(c.X, c.Y, 5f));
            float d = distance(p, c + new vec2(x, y));
            otra = min(otra, max(cerca, d));
            cerca = min(cerca, d);
        }
        return otra - cerca;
    }

    // El color de algo caliente: rojo oscuro, naranja, amarillo y casi blanco.
    private static vec3 Caliente(float calor)
    {
        return new vec3(smoothstep(0f, 0.45f, calor), 0.1f * calor + smoothstep(0.2f, 0.95f, calor) * 0.55f, 0.02f + smoothstep(0.6f, 1.3f, calor) * 0.5f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, AlCentro(pixel.Uv), 0f);
        float t = Plan.Reloj(Datos.Time);
        vec3 punto = PuntoEn(pixel.Uv, escena.W, Ajustes.InverseViewProjection, Tres(Ajustes.CameraPosition));
        vec2 p = new vec2(punto.X, punto.Z);

        // Las derivadas van antes del if: todos los pixeles tienen que calcularlas.
        vec3 n = abs(cross(dFdx(punto), dFdy(punto)));
        float r = length(p) / Ajustes.Radio;
        if (t < 3.3f || escena.W > 500f || punto.Y > -0.85f || r > 1.2f) { return new vec4(Tres(escena), escena.W); }

        // En los lados de los escalones el suelo está de pie: ahí la altura es una de las dos medidas.
        vec2 plano = n.Y > max(n.X, n.Z) * 0.7f ? p : new vec2(punto.X + punto.Z, punto.Y);

        // Un poco de ruido tuerce las líneas. Las grietas son más anchas cerca del centro.
        float tuerce = Ruido.Capas(new vec3(plano.X * 3f, 2f, plano.Y * 3f), 3) - 0.5f;
        float linea = Grieta(plano * Ajustes.Grietas + tuerce * 0.7f);
        float ancho = 0.11f * Saturar(1.05f - r + tuerce * 0.3f);
        float hueco = 1f - smoothstep(ancho * 0.4f, ancho + 0.001f, linea);

        // Aparecen cuando pasa la onda. El borde se enfría antes que el centro.
        float llega = step(length(p), Plan.Onda(t) * 9f);
        float calor = Plan.Calor(t) * 1.5f - r * 0.35f;
        float dura = 1f - Plan.Calma(t);

        float mancha = Saturar(1.1f - r + tuerce) * 0.6f * dura * llega;
        vec3 color = Tres(escena) * (1f - mancha);
        color = color * (1f - hueco * 0.8f * dura * llega);
        color += Caliente(Saturar(calor) * 1.2f) * (hueco * Saturar(calor) * llega * Ajustes.Brillo);
        return new vec4(color, escena.W);
    }

    private static float Saturar(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

Va antes de `LuzDelAtaque`, para que la luz del dragón también ilumine el suelo roto.

## Las chispas

![Las chispas salen del suelo, suben y se apagan](../../assets/production/chispas.jpg)

El aire caliente sube y se lleva trozos pequeños de material ardiendo. Es una partícula, y ya conoces su método: con el tiempo sabes su edad, y con la edad sabes todo lo demás.

| Edad | Color | Tamaño |
| --- | --- | --- |
| 0, recién nacida | Amarillo | 100 % |
| 0.5 | Naranja | 75 % |
| 0.9 | Rojo oscuro | 19 % |
| 1 | — | 0, no se dibuja |

**¿Cuándo nace cada una?** Entre 0 y 2 segundos después del impacto. El código multiplica dos veces el mismo número al azar. El resultado casi siempre es pequeño, así que nacen muchas al principio y pocas al final.

El aire no sube recto. Dos senos de distinto tamaño mueven la chispa hacia los lados, y el viento la empuja siempre en la misma dirección.

Crea `Cenizas.cs`:

```csharp title="Cenizas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesCenizas
{
    public mat4 PreviousViewProjection;
    public float Brillo;       // ui: 0..60 default 14
    public float Medida;       // ui: 0.002..0.05 default 0.014
    public float Viento;       // ui: 0..2 default 0.35
}

public struct PixelCeniza
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec2 Lado;
    [location(2)] public float Edad;
    [location(3)] public vec4 Ahora;
    [location(4)] public vec4 Antes;
}

public struct PixelCenizaIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec2 Lado;
    [location(2)] public float Edad;
    [location(3)] public vec4 Ahora;
    [location(4)] public vec4 Antes;
}

// Chispas que salen de las grietas, suben con el aire caliente y se apagan.
public class Cenizas : Escena
{
    [uniform, layout(0, 1)] protected AjustesCenizas Ajustes;

    private static float Suerte(int cual, float uso)
    {
        return Ruido.Azar(new vec3((float)cual, uso, 8f));
    }

    // 0 al nacer y 1 al apagarse. Cada chispa nace en un momento distinto.
    private static float Edad(int cual, float t)
    {
        float nace = 3.35f + 2f * Suerte(cual, 1f) * Suerte(cual, 1f);
        float dura = 1.2f + 1.3f * Suerte(cual, 2f);
        return (t - nace) / dura;
    }

    private vec3 Lugar(int cual, float t)
    {
        float x = max(Edad(cual, t), 0f) * (1.2f + 1.3f * Suerte(cual, 2f));
        float angulo = Suerte(cual, 3f) * 6.2831853f + x * 0.5f;
        float lejos = 0.25f + 2f * sqrt(Suerte(cual, 4f));

        // Sube, y el aire la mueve hacia los lados con dos ondas de distinto tamaño.
        float alto = -1.25f + x * (0.5f + 0.7f * Suerte(cual, 5f));
        float vaiven = sin(x * 3.1f + angulo * 5f) + 0.5f * sin(x * 7.3f + angulo * 11f);
        vec3 lugar = new vec3(cos(angulo) * lejos, alto, sin(angulo) * lejos);
        return lugar + new vec3(vaiven * 0.09f + x * Ajustes.Viento, 0f, vaiven * 0.05f);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelCeniza Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        float x = indice == 1 || indice == 2 || indice == 4 ? 1f : -1f;
        float y = indice == 2 || indice == 4 || indice == 5 ? 1f : -1f;
        float t = Plan.Reloj(Datos.Time);
        float edad = Edad(cual, t);
        vec3 centro = Lugar(cual, t);
        vec3 v = HaciaLaCamara(centro);
        vec3 lado = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 alto = cross(v, lado);

        // Antes de nacer y después de apagarse mide 0: no se dibuja.
        float vive = edad > 0f && edad < 1f ? 1f - edad * edad : 0f;
        float medida = Ajustes.Medida * (0.35f + Suerte(cual, 6f)) * vive;

        PixelCeniza o;
        o.Punto = centro + (lado * x + alto * y) * medida;
        o.Pantalla = Datos.ViewProjection * new vec4(o.Punto, 1f);
        o.Lado = new vec2(x, y);
        o.Edad = clamp(edad, 0f, 1f);
        o.Ahora = Datos.ViewProjection * new vec4(centro, 1f);
        vec3 anterior = Lugar(cual, max(t - 1f / 60f, 0f));
        o.Antes = Ajustes.PreviousViewProjection * new vec4(anterior, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaMovil Fragment(PixelCenizaIn pixel)
    {
        if (length(pixel.Lado) > 1f) { discard(); }

        // Nace amarilla, pasa a naranja y termina en rojo oscuro.
        vec3 joven = new vec3(1f, 0.68f, 0.25f);
        vec3 vieja = new vec3(0.8f, 0.1f, 0.02f);
        vec3 color = mix(joven, vieja, pixel.Edad) * (Ajustes.Brillo * (1f - pixel.Edad * 0.8f));

        SalidaMovil o;
        o.Luz = new vec4(color, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        o.Ambiente = new vec4(0f, 0f, 0f, 1f);
        o.Normal = new vec4(0f);
        vec2 ahora = new vec2(pixel.Ahora.X, pixel.Ahora.Y) / pixel.Ahora.W;
        vec2 antes = new vec2(pixel.Antes.X, pixel.Antes.Y) / pixel.Antes.W;
        o.Velocidad = new vec4(ahora - antes, 0f, 1f);
        return o;
    }
}
```

## Volver a la calma

El segundo 8 tiene que ser igual que el segundo 0. Todo lo que cambió tiene que volver, y sin que se note un salto:

- Las grietas se cierran con `Plan.Calma`.
- Las piedras se hacen pequeñas y desaparecen.
- Las luces salen del pecho y vuelven a su sitio.
- La tabla de color vuelve a la primera.

En un juego puedes dejar la huella mucho más tiempo. Basta con que dependa de su propio reloj, y no del reloj del ataque.

## Míralo

1. Abre la escena del capítulo anterior y añade `HuellaDelAtaque`. Muévelo hasta que quede después de `PonerReflejo` y antes de `LuzDelAtaque`.
2. Mueve `Grietas` y `Radio` en el segundo 4. Mira los lados de los escalones: las líneas siguen por ahí.
3. Añade `Cenizas`. Pon **Vertices** 6, **Instances** 160 y `Draws on` en **The same scene, with its depth**. Muévelo hasta que quede antes de `LucesDeCarga`.
4. Pulsa `Start again` y mira el ataque completo tres veces seguidas. La primera vez mira al dragón. La segunda, el suelo. La tercera, los bordes de la imagen.
5. Abre el modo de pantalla completa y gira la cámara mientras ocurre.

![Se añaden la huella y las chispas, y el ataque completo se ve de principio a fin](../../assets/production/es/see-aftermath.mp4)

## Revisa el ataque entero

Diez efectos buenos pueden dar un ataque confuso. Haz estas cinco pruebas:

1. **Páralo en cualquier momento.** ¿Se entiende qué está pasando? En cada parte debe haber un solo protagonista: el dragón en la carga, la onda en el impacto y el suelo después.
2. **Míralo en gris.** Si pierde fuerza, dependía del color y no de la luz.
3. **Míralo en pequeño**, en una esquina de la pantalla. En un juego, el jugador está mirando otra cosa.
4. **Quita un pase cada vez** con el botón del ojo. Si no notas la diferencia, bórralo.
5. **Míralo diez veces.** Un ataque que se repite mucho y cansa necesita ser más corto.

### El presupuesto

En el capítulo 19 pusiste un límite de 0.5 ms. Suma lo que cuesta cada pase:

| Pase | Tiempo |
| --- | --- |
| `EnergiaDelDragon` | 0.1 ms |
| `HuellaDelAtaque` | 0.1 ms |
| `LuzDelAtaque` | 0.09 ms |
| `OndaDeChoque` | 0.03 ms |
| `Fragmentos` | 0.01 ms |
| `Cenizas` | 0.01 ms |
| `LucesDeCarga` e `ImagenDelAtaque` | 0: sustituyen a dos pases que ya estaban |
| **Total** | **0.34 ms** |

Lo has cumplido, y todavía queda espacio. No tienes que usarlo.

## Haz el tuyo

Con el mismo método puedes diseñar otro ataque. Cambia primero la frase, después el `Plan`, y solo al final los shaders:

| | Este ataque | Un ataque de hielo |
| --- | --- | --- |
| Frase | Reúne la energía y la suelta | El aire se congela y se rompe |
| Carga | Las luces entran | La escarcha crece por el suelo |
| Impacto | Una onda hacia fuera | Todo se para, y se rompe a la vez |
| Lo que queda | Grietas calientes | Trozos de hielo y vapor |
| Curva principal | Acelera | Crece a saltos |

Muchos shaders te sirven sin cambios. `Fragmentos` es hielo si le das otro color y menos peso. `OndaDeChoque` puede ir hacia dentro si le das la vuelta a la curva.

## Retos

1. Haz el ataque de hielo completo. Empieza por el boceto.
2. Añade un reloj propio a la huella, para que siga en el suelo 20 segundos después del ataque.
3. Haz una versión de dos segundos para un golpe normal. ¿Qué pases quitas primero?

## Explícalo tú

Explica cómo sabe el jugador, sin leer ningún texto, que el suelo ya no quema.
