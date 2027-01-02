---
title: Un cielo que cambia de hora
summary: Haz una bóveda vista desde dentro, tres filas de montañas y nubes con volumen. Después, un solo número, la hora, mueve el sol y cambia el cielo, la luz, las sombras y el aire.
order: 32
part: Entornos
---

**El problema:** tu valle tiene árboles, agua y caminos, pero detrás hay un color gris. Pones una foto de un cielo y mejora. Después quieres que amanezca, y la foto siempre tiene el sol en el mismo sitio.

¿Qué tiene que cambiar cuando amanece? No solo el cielo. También cambian la luz, las sombras, las montañas y las ventanas. Si cada cosa cambia por su lado, algo queda mal.

Por eso todo va a salir de **un solo número: la hora**.

![Amanece detrás del observatorio](../../assets/blender/sky-view.jpg)

## De atrás hacia delante

Un paisaje lejano se hace por capas. Cada una tapa un poco la de detrás.

| Capa | A qué distancia | Qué forma necesita |
| --- | --- | --- |
| Cielo | 60 m | Media esfera |
| Montañas | De 33 a 52 m | Tres paredes con el borde irregular |
| Nubes | De 28 a 46 m | Bultos con la base plana |
| Tu escenario | De 0 a 30 m | El que ya sabes hacer |

**¿Solo 60 metros?** Una montaña de verdad está a kilómetros. Pero el jugador no llega hasta ella, así que puedes hacerla pequeña y cerca. Se ve igual.

Lo que no puedes hacer es dejar que el jugador se acerque. Un río, un muro o un bosque cerrado lo detienen mucho antes.

## La bóveda

1. Añade un `mesh uv sphere` con `72` segmentos, `48` anillos y `60` de radio. Llámala `Sky`.
2. Entra en edición. Mírala de frente con `Numpad 1` y activa la vista a través con `Alt + Z`.
3. Pulsa `B`, rodea la mitad de abajo y bórrala con `X`, **Vertices**.
4. Selecciona todo y pulsa `Ctrl + Shift + N`. Las caras miran hacia dentro.

![Media esfera, con las caras hacia dentro](../../assets/blender/clips/c32-dome.mp4)

**¿Por qué hacia dentro?** Porque el jugador está dentro. En el vídeo está activada la opción **Backface Culling**, que esconde las caras vistas por detrás. Al darles la vuelta, la bóveda deja de tapar el observatorio y se ve su interior.

En `sky.blend`, la bóveda baja un poco más allá del suelo. Así no queda una rendija en el horizonte.

## Montañas que son una pared

Del lado de atrás de una montaña lejana no ves nada. Entonces no lo hagas: basta una pared con el borde de arriba irregular.

1. Añade un `mesh circle` de `220` vértices y `33` de radio.
2. En edición, bájalo con `G`, `Z`, `-3` y levanta la pared con `E`, `Z`, `7`.
3. Añade **Displace**. Crea una textura y cambia **Direction** a **Z**, para que solo suba y baje.
4. En la pestaña de textura, elige **Clouds**, con **Size** `8` y **Depth** `4`.
5. Vuelve al modificador: **Strength** `20` y **Midlevel** `0.35`.
6. Duplica con `Shift + D`, `Esc`. Agranda con `S`, `1.27` y gira con `R`, `Z`, `70`. Repítelo otra vez.

![Un círculo, una pared y tres filas](../../assets/blender/clips/c32-hills.mp4)

**¿Por qué giro cada fila?** Son la misma. Si no la giras, los picos quedan unos detrás de otros y se nota la copia.

**¿Por qué tres?** Con una, la montaña parece un papel pegado. Con tres, el aire puede pintar cada una más clara que la anterior, y eso es lo que da distancia.

## Nubes con volumen

1. Añade una esfera y haz cinco copias de distinto tamaño, unas encima de otras.
2. Selecciónalas todas y únelas con `Ctrl + J`.
3. En edición, elige la parte de abajo con `B` y aplástala con `S`, `Z`, `0`.
4. Añade **Remesh** con `0.12` y **Smooth Shading**.
5. Añade **Smooth** con `0.5` y `6` repeticiones.

![Seis esferas se convierten en una nube](../../assets/blender/clips/c32-cloud.mp4)

**¿Por qué la base plana?** El aire sube y se enfría. A cierta altura, el agua que lleva se convierte en gotas, y allí empieza la nube. Esa altura es casi la misma para todas, por eso las bases son planas y están alineadas.

Las nubes finas y altas no se modelan. Las pinta el shader sobre la bóveda.

## Con shaders: la hora lo cambia todo

Blender prepara poco, pero justo lo que hace falta:

| Entero de la `U` | Qué es | Dato que lleva |
| --- | --- | --- |
| 10 | Bóveda | Nada más: basta su posición |
| 11 | Montañas | En la parte decimal, la fila |
| 12 | Nubes | Un número distinto en el azul |
| 13 y 14 | Piedra y cúpula | Sombra en el verde |
| 15 | Ventanas | Un número distinto en el azul |

Los demás son las plantas y el suelo de siempre. Exporta como `sky.glb` y crea `Cielo.cs`:

```csharp title="Cielo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesCielo
{
    public float Hora;          // ui: 0..24 default 6.6
    public float Nubes;         // ui: 0..1 default 0.45
    public float Estrellas;     // ui: 0..1 default 0.8
    public float Aire;          // ui: 0..1 default 0.6
    public float Viento;        // ui: 0..1 default 0.3
    public vec4 ColorAlba;      // ui: color default 1,0.45,0.16
}

public class Cielo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesCielo Ajustes;

    // Un metro en el visor: 2 / 120.000.
    protected const float Metro = 0.01667f;

    protected static float Azar(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Manchas suaves en el espacio.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    protected static float Capas(vec3 p)
    {
        return Manchas(p) * 0.5f + Manchas(p * 2.3f) * 0.3f + Manchas(p * 5.1f) * 0.2f;
    }

    // Una dirección del visor en los ejes de Blender.
    protected static vec3 Ejes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // Una ramita con ocho hojas, como en el capítulo de los árboles.
    protected static float Ramita(vec2 uv)
    {
        float x = uv.X * 2f - 1f;
        float y = uv.Y * 2f - 1f;
        float mejor = 0.018f - abs(y) - max(x - 0.5f, 0f);
        for (int i = 0; i < 8; i++)
        {
            float lado = (i % 2 == 0) ? 1f : -1f;
            float giro = (i == 7) ? 0f : lado * (1.05f - i * 0.06f);
            float desdeX = x + 0.86f - i * 0.2f;
            float a = (desdeX * cos(giro) + y * sin(giro)) / 0.6f;
            float b = abs(y * cos(giro) - desdeX * sin(giro));
            float hoja = (a > 0f && a < 1f) ? 0.2f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            mejor = max(mejor, hoja);
        }
        return mejor;
    }

    // Dientes a los dos lados de un nervio: sirve para el pino y para el helecho.
    protected static float Dientes(vec2 uv, float veces)
    {
        float y = abs(uv.Y * 2f - 1f);
        float raya = abs(fract(uv.X * veces - y * 2f) - 0.5f) * 2f;
        float borde = (0.97f - 0.7f * uv.X) * (0.5f + 0.5f * raya);
        return min(borde - y, 1f - uv.X - 0.1f * raya);
    }

    // 1. Hacia dónde está el sol. Sale a las 6, está arriba a las 12 y se pone a las 18.
    protected vec3 Sol()
    {
        float giro = (Ajustes.Hora - 6f) / 24f * 6.28318f;
        return normalize(new vec3(cos(giro) * 0.55f, cos(giro) * 0.83f, sin(giro) * 0.9f + 0.02f));
    }

    // 2. El color del cielo en una dirección. Lo usan la bóveda, las montañas, las nubes y la luz.
    protected vec3 ColorCielo(vec3 mira)
    {
        vec3 sol = Sol();
        float dia = smoothstep(-0.12f, 0.3f, sol.Z);
        float alba = smoothstep(-0.28f, 0f, sol.Z) * smoothstep(0.42f, 0.05f, sol.Z);
        float alto = Saturar(mira.Z);
        float cerca = max(dot(mira, sol), 0f);

        vec3 arriba = mix(new vec3(0.01f, 0.018f, 0.06f), new vec3(0.09f, 0.26f, 0.62f), dia);
        vec3 abajo = mix(new vec3(0.045f, 0.075f, 0.17f), new vec3(0.5f, 0.68f, 0.85f), dia);
        vec3 color = mix(abajo, arriba, pow(alto, 0.5f));

        // Al amanecer, una franja de color junto al horizonte, más fuerte hacia el sol.
        vec3 tinte = Tres(Ajustes.ColorAlba);
        float franja = pow(1f - alto, 5f) * (0.35f + 0.65f * cerca);
        color = mix(color, tinte * 0.95f, alba * franja * 0.9f);
        color = color + tinte * (alba * pow(cerca, 6f) * 0.35f);
        color = color + new vec3(1f, 0.9f, 0.7f) * (dia * pow(cerca, 40f) * 0.3f);
        return color;
    }

    // 3. La luz directa: naranja cuando el sol está bajo, casi blanca arriba, azul y débil de noche.
    protected vec3 LuzDirecta()
    {
        float alto = Sol().Z;
        vec3 deDia = mix(Tres(Ajustes.ColorAlba) * 1.7f, new vec3(1.75f, 1.6f, 1.35f), smoothstep(0.02f, 0.4f, alto));
        return mix(new vec3(0.24f, 0.34f, 0.58f), deDia, smoothstep(-0.06f, 0.08f, alto));
    }

    // Estrellas: el cielo se divide en celdas y algunas tienen una.
    protected float PintarEstrellas(vec3 mira)
    {
        vec3 p = mira * 42f;
        vec3 celda = floor(p);
        vec3 f = fract(p) - new vec3(0.5f, 0.5f, 0.5f);
        float suerte = Azar(celda);
        vec3 donde = new vec3(Azar(celda + new vec3(5f, 0f, 0f)), Azar(celda + new vec3(0f, 5f, 0f)), Azar(celda + new vec3(0f, 0f, 5f))) * 0.5f - new vec3(0.25f, 0.25f, 0.25f);
        float cerca = length(f - donde);
        float brilla = 0.65f + 0.35f * sin(Datos.Time * (1.5f + 3f * suerte) + suerte * 90f);
        return smoothstep(0.17f, 0.02f, cerca) * step(0.86f, suerte) * brilla * (suerte - 0.8f) * 6f;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        float tipo = floor(vertice.Uv.X);
        vec3 q = Ejes(vertice.Position) / Metro;
        float t = Datos.Time;

        // 4. El viento mueve las plantas y lleva las nubes alrededor de la escena.
        float flexible = (tipo < 7.5f) ? vertice.Color.X : 0f;
        float racha = Manchas(new vec3(q.X * 0.16f - t * 0.7f, q.Y * 0.16f, t * 0.1f));
        float fuerza = Ajustes.Viento * (0.2f + racha * racha * 1.6f);
        float fase = q.X * 0.8f + q.Y * 0.6f;
        float dobla = flexible * fuerza * (0.22f + 0.16f * sin(t * 2.4f + fase));
        q = q + new vec3(dobla, dobla * 0.3f, 0f);
        if (tipo > 11.5f && tipo < 12.5f)
        {
            float a = t * 0.012f * (0.3f + Ajustes.Viento);
            q = new vec3(q.X * cos(a) - q.Y * sin(a), q.X * sin(a) + q.Y * cos(a), q.Z);
        }

        Vertice copia = vertice;
        copia.Position = new vec3(q.X, q.Z, -q.Y) * Metro;
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float tipo = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float numero = pixel.Color.Z;
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(0.000f, 0.000f, 25.814f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 sol = Sol();
        float noche = smoothstep(0.08f, -0.12f, sol.Z);

        // 5. Desde fuera se ve el interior: no se dibujan las caras que hay entre la cámara y el centro.
        bool lejos = tipo > 9.5f && tipo < 11.5f;
        vec3 afuera = (tipo < 10.5f) ? normalize(q) : normalize(new vec3(q.X, q.Y, 0f));
        if (lejos && dot(afuera, ojo) > 0f) { discard(); }

        if (tipo > 9.5f && tipo < 10.5f)
        {
            // 6. La bóveda. La dirección se mide desde el centro de la escena.
            vec3 mira = normalize(q);
            vec3 cielo = ColorCielo(mira);

            float estrella = PintarEstrellas(mira) * noche * Ajustes.Estrellas * smoothstep(0.02f, 0.25f, mira.Z);
            cielo = cielo + new vec3(0.85f, 0.9f, 1f) * estrella;

            // 7. El sol y, al otro lado, la luna, con sus manchas.
            float disco = smoothstep(0.9982f, 0.9988f, dot(mira, sol));
            cielo = mix(cielo, new vec3(2.2f, 1.9f, 1.3f), disco * smoothstep(-0.1f, 0f, mira.Z));
            vec3 luna = new vec3(-sol.X, -sol.Y, -sol.Z * 0.75f);
            luna = normalize(luna);
            float enLuna = dot(mira, luna);
            float cara = smoothstep(0.9975f, 0.9981f, enLuna);
            float mancha = 0.75f + 0.35f * Manchas(mira * 60f);
            cielo = mix(cielo, new vec3(0.95f, 0.97f, 1f) * mancha, cara * noche);
            cielo = cielo + new vec3(0.1f, 0.13f, 0.2f) * (pow(max(enLuna, 0f), 90f) * noche);

            // 8. Las nubes altas: ruido sobre un techo plano. Lejos del centro se juntan, como en la realidad.
            vec2 techo = new vec2(mira.X, mira.Y) / max(mira.Z + 0.12f, 0.05f);
            vec3 p = new vec3(techo.X * 1.1f + Datos.Time * 0.02f * Ajustes.Viento, techo.Y * 1.7f, 4f);
            float h = Capas(p) * 0.7f + Manchas(p * 9f) * 0.12f + 0.06f;
            float corte = mix(0.75f, 0.36f, Ajustes.Nubes);
            float nube = smoothstep(corte, corte + 0.22f, h) * smoothstep(0.02f, 0.3f, mira.Z);
            vec3 colorNube = LuzDirecta() * 0.42f + ColorCielo(new vec3(0f, 0f, 1f)) * 0.7f;
            cielo = mix(cielo, colorNube, nube * 0.75f);
            return new vec4(pow(cielo, new vec3(0.62f, 0.62f, 0.62f)), 1f);
        }

        vec3 color = new vec3(0f, 0f, 0f);
        vec3 propia = new vec3(0f, 0f, 0f);
        float pasa = 0f;
        float abierto = pixel.Color.Y;
        float mancha2 = Capas(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grano = Manchas(q * 3.5f);
        vec3 prado = mix(new vec3(0.1f, 0.2f, 0.05f), new vec3(0.24f, 0.36f, 0.07f), smoothstep(0.3f, 0.7f, mancha2));

        // 9. Lo que hay debajo del cielo.
        if (tipo < 0.5f)
        {
            float hoja = Ramita(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (hoja < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * (0.8f + 0.4f * numero);
            pasa = 0.5f;
        }
        else if (tipo < 1.5f)
        {
            color = prado * (0.45f + 0.8f * pixel.Color.X);
            pasa = 0.4f * pixel.Color.X;
        }
        else if (tipo < 3.5f)
        {
            float aguja = Dientes(uv, 9f);
            if (aguja < 0f && numero > 0f) { discard(); }
            color = (numero > 0f) ? new vec3(0.04f, 0.13f, 0.065f) * (0.8f + 0.5f * numero) : new vec3(0.2f, 0.12f, 0.07f) * (0.7f + 0.5f * grano);
        }
        else if (tipo < 5.5f)
        {
            float surco = Manchas(new vec3(uv.X * 14f, uv.Y * 2f, 1f));
            color = (tipo < 4.5f) ? mix(new vec3(0.07f, 0.05f, 0.04f), new vec3(0.28f, 0.2f, 0.15f), surco) : new vec3(0.55f, 0.53f, 0.5f) * (0.5f + 0.5f * surco);
        }
        else if (tipo < 6.5f)
        {
            color = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), Capas(q * 1.2f));
        }
        else if (tipo < 8.5f)
        {
            vec3 senda = mix(new vec3(0.25f, 0.18f, 0.11f), new vec3(0.45f, 0.36f, 0.24f), grano);
            vec3 pasto = prado * (0.6f + 0.3f * grano);
            color = mix(pasto, senda, smoothstep(0.35f, 0.65f, uv.X + (grano - 0.5f) * 0.4f));
        }
        else if (tipo < 11.5f)
        {
            // Roca, y nieve donde la montaña es alta.
            float roca = Capas(new vec3(q.X * 0.35f, q.Y * 0.35f, q.Z * 0.9f));
            color = mix(new vec3(0.09f, 0.11f, 0.11f), new vec3(0.26f, 0.25f, 0.25f), roca);
            color = mix(color, new vec3(0.85f, 0.88f, 0.92f), smoothstep(5f, 7.5f, q.Z + (roca - 0.5f) * 5f) * 0.8f);
        }
        else if (tipo < 12.5f)
        {
            color = new vec3(0.9f, 0.9f, 0.92f) * (0.9f + 0.1f * grano);
            pasa = 0.7f;
        }
        else if (tipo < 13.5f)
        {
            float giro = atan(q.Y, q.X) * 9f;
            float fila = floor(q.Z * 2.1f);
            float junta = min(abs(fract(q.Z * 2.1f) - 0.5f), abs(fract(giro / 3.1416f * 1.9f + fract(fila * 0.5f)) - 0.5f));
            color = mix(new vec3(0.42f, 0.38f, 0.33f), new vec3(0.66f, 0.6f, 0.52f), Capas(q * 1.6f)) * (0.72f + 0.28f * smoothstep(0.02f, 0.07f, 0.5f - abs(junta - 0.5f)));
        }
        else if (tipo < 14.5f)
        {
            color = mix(new vec3(0.13f, 0.3f, 0.27f), new vec3(0.3f, 0.5f, 0.43f), Capas(q * 1.3f));
        }
        else
        {
            // Una ventana se enciende de noche, cada una a su hora.
            float enciende = smoothstep(0.02f, -0.06f, sol.Z + (numero - 0.5f) * 0.12f);
            color = new vec3(0.05f, 0.07f, 0.1f);
            propia = new vec3(1.5f, 0.85f, 0.32f) * (enciende * (0.9f + 0.1f * sin(Datos.Time * 3f + numero * 40f)));
        }

        // 10. La luz sale del cielo: el sol o la luna, y el color que viene de arriba.
        vec3 luz = (sol.Z > -0.03f) ? sol : normalize(new vec3(-sol.X, -sol.Y, -sol.Z * 0.75f));
        float directa = Saturar(dot(n, luz) * (1f - pasa * 0.5f) + pasa * 0.5f);
        vec3 ambiente = ColorCielo(new vec3(0f, 0f, 1f)) * 0.9f + ColorCielo(normalize(new vec3(n.X, n.Y, 0.25f))) * 0.5f;
        float detras = pow(max(dot(-luz, ojo), 0f), 3f) * pasa;
        vec3 salida = color * (LuzDirecta() * (directa * abierto + detras) + ambiente * (0.25f + 0.5f * abierto)) + propia;

        // 11. El aire: cuanto más lejos, más se parece al cielo que tiene detrás.
        float delCentro = length(new vec2(q.X, q.Y));
        float hastaMi = length(Tres(Datos.CameraPosition) - P) / Metro;
        float distancia = min(delCentro, hastaMi);
        float aire = 1f - exp(-max(distancia - 14f, 0f) * 0.045f * Ajustes.Aire * 1.6f);
        aire = aire * smoothstep(26f, 4f, q.Z * ((tipo > 11.5f) ? 0.6f : 1f));
        salida = mix(salida, ColorCielo(normalize(new vec3(q.X, q.Y, 3f))), aire);
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

### Una función para todos

`ColorCielo` recibe una dirección y devuelve un color. La usan cuatro cosas:

| Quién la llama | Con qué dirección | Para qué |
| --- | --- | --- |
| La bóveda | Hacia el punto que pinta | Dibujar el cielo |
| Las montañas | Hacia ellas | Mezclarse con lo que tienen detrás |
| La luz | Hacia arriba | Saber de qué color es la sombra |
| Las nubes | Hacia arriba | Aclarar su parte oscura |

Por eso nada desentona. Si cambias `ColorAlba` a rosa, el rosa aparece en el horizonte, en la niebla y en las paredes de piedra.

### Dónde está el sol

Un día tiene 24 horas y una vuelta completa mide 6.28. Entonces `(hora - 6) / 24 * 6.28` dice cuánto ha girado:

| Hora | Vuelta | `sin`: altura | Qué se ve |
| --- | --- | --- | --- |
| 6 | 0 | 0 | Sale |
| 9 | Un octavo | 0.71 | Media mañana |
| 12 | Un cuarto | 1 | Arriba |
| 18 | Media | 0 | Se pone |
| 24 | Tres cuartos | −1 | Está debajo: noche |

Restas 6 para que la altura empiece en 0 a las seis de la mañana.

### Cuándo es alba

El alba es un rato corto. No basta con preguntar si el sol está bajo: tiene que estar cerca del horizonte. Se consigue multiplicando dos transiciones:

| Altura del sol | Ya empieza | Aún no acaba | Alba |
| --- | --- | --- | --- |
| −0.3 | 0 | 1 | 0 |
| −0.1 | 0.71 | 1 | 0.71 |
| 0 | 1 | 1 | 1 |
| 0.2 | 1 | 0.64 | 0.64 |
| 0.5 | 1 | 0 | 0 |

Usa esta idea siempre que quieras que algo aparezca y desaparezca.

### El aire

Entre tú y una montaña hay mucho aire, y ese aire tiene el color del cielo. La cuenta es la misma del agua, `1f - exp(-distancia * ...)`, y mezcla la montaña con el cielo que tiene justo detrás.

![Sin aire, y con aire](../../assets/blender/sky-air.jpg)

### Míralo

1. Elige **Cielo** y arrastra `sky.glb`. Verás la bóveda desde fuera.
2. Acércate con la rueda hasta entrar.
3. Mueve `Hora` despacio, de 4 a 8. Las estrellas se apagan y sale el sol.
4. Sigue hasta 12 y luego hasta 23. Las ventanas se encienden, cada una en su momento.
5. Baja `Aire` a 0 y vuelve a subirlo.
6. Cambia `ColorAlba` a rosa.

![Un día entero en el visor](../../assets/blender/es/see-sky.mp4)

![Las 5:24, las 6:36, las 12 y las 23](../../assets/blender/sky-hours.jpg)

**¿Por qué desde fuera veo el interior?** El shader no dibuja las caras que quedan entre la cámara y el centro. Es útil mientras trabajas. En un juego no hace falta, porque nunca sales.

![La escena entera, desde fuera](../../assets/blender/sky-out.jpg)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La bóveda desaparece al entrar | Las caras miran hacia fuera | `Ctrl + Shift + N` en edición |
| Hay una rendija en el horizonte | La bóveda acaba a la altura del suelo | Hazla bajar un poco más |
| Las montañas parecen recortadas | No hay aire entre ellas | Sube `Aire`, o separa más las filas |
| La noche es toda negra | Falta la luz de la luna | Deja siempre un azul débil |
| El sol se ve, pero la pared clara es otra | El cielo y la luz usan soles distintos | Usa `Sol()` en los dos |
| El escenario queda pequeño en el visor | El visor ajusta el tamaño a la bóveda | Acércate con la rueda |

## Retos

1. Haz una tormenta: un número que oscurece el cielo, apaga el sol y acerca la niebla.
2. Haz que pase una estrella fugaz de vez en cuando.
3. Pon una segunda luna. ¿Qué tienes que cambiar para que también dé luz?
4. Cambia las montañas por los tejados de una ciudad. ¿Qué harías con sus ventanas de noche?

## Archivos

- [sky.blend](/assets/blender/files/sky.blend): la bóveda, las montañas, las nubes y el observatorio en su colina.
- [sky.glb](/assets/blender/files/sky.glb): para el visor.

## Explícalo tú

Te piden que a las ocho de la tarde se enciendan los faroles y salgan luciérnagas. Di de qué número salen las dos cosas y cómo haces que no empiecen todas a la vez.
