---
title: "Un ataque especial: de la idea al plan"
summary: Diseña un ataque de ocho segundos antes de dibujarlo. Reparte el tiempo, escribe cada curva y pruébalo con formas simples.
order: 19
---

**El problema:** quieres hacer un ataque especial como los de los juegos que te gustan. Tiene luces, piedras, una onda, grietas y chispas. Si empiezas por el primer shader que se te ocurre, acabas con diez efectos que no parecen el mismo ataque.

![Cuatro momentos del ataque: la carga, el silencio, el impacto y lo que queda](../../assets/production/ataque.jpg)

Esto es lo que vas a construir en cuatro capítulos. En este no vas a dibujar ningún efecto. Vas a **decidir**, y a comprobar que la decisión funciona.

## Empieza con una frase

Escribe el ataque en una sola frase, sin hablar de shaders:

> El dragón reúne la energía del patio en su pecho y la suelta de golpe.

**¿Para qué sirve?** Para decidir qué entra y qué no. Las luces del patio van hacia el dragón: entra, porque *reúne la energía*. Un rayo que cae del cielo no entra: la frase dice que la energía sale de su pecho.

Ahora saca de la frase tres respuestas:

| Pregunta | Respuesta |
| --- | --- |
| ¿De dónde sale todo? | Del pecho del dragón, un solo punto |
| ¿De qué color es? | Violeta. Al enfriarse, naranja |
| ¿Qué cambia en el mundo? | La luz del patio, el suelo y las piedras |

Todos los pases van a usar el mismo punto y los mismos colores. Eso hace que diez efectos parezcan uno.

## Qué debe entender el jugador

Un ataque no solo tiene que ser bonito. El jugador tiene que entender qué ocurre, y en qué momento. Divide el ataque en partes y escribe qué comunica cada una:

| Parte | Segundos | Qué entiende el jugador |
| --- | --- | --- |
| Carga | 0 a 3 | "Viene algo fuerte, tengo tiempo de moverme" |
| Silencio | 3 a 3.2 | "Es ahora" |
| Impacto | 3.2 a 3.3 | "Ha golpeado" |
| Onda | 3.3 a 4.8 | "Ha llegado hasta aquí" |
| Calor | 3.3 a 7 | "Este suelo todavía quema" |
| Calma | 5.6 a 8 | "Ya terminó" |

La carga es la parte más larga y el impacto la más corta. **¿Por qué?** Porque un golpe se nota por la diferencia con lo que había antes. Tres segundos que crecen poco a poco hacen que una décima de segundo parezca enorme.

El silencio usa la misma idea. Antes del impacto la escena se queda casi negra durante dos décimas. La pantalla blanca que viene después parece más clara, aunque tenga la misma luz.

## De una parte a una curva

Cada parte tiene una duración. Falta decidir **cómo** cambia dentro de ese tiempo. Para eso necesitas un número que diga cuánto ha avanzado la parte:

```text
avance = (tiempo - inicio) / (fin - inicio), limitado entre 0 y 1
```

Con una parte que va del segundo 0 al 3:

| Tiempo | Avance |
| --- | --- |
| 0 | 0 |
| 1.5 | 0.5 |
| 3 | 1 |
| 5 | 1, ya terminó |

El avance sube siempre igual de rápido. Las cosas del mundo casi nunca se mueven así. Con tres formas puedes escribir casi todo:

### Empieza despacio y acelera

Multiplica el avance por sí mismo. Sirve para la **carga**: la tensión crece cada vez más.

| Avance | Avance × avance |
| --- | --- |
| 0.25 | 0.06 |
| 0.5 | 0.25 |
| 0.75 | 0.56 |
| 1 | 1 |

A la mitad del tiempo solo hay un cuarto de la energía. Las otras tres partes llegan en la segunda mitad.

### Empieza rápido y frena

Haz la cuenta al revés. Calcula lo que **falta**, multiplícalo por sí mismo tres veces y réstalo de 1. Sirve para la **onda**: sale con mucha fuerza y el aire la frena.

| Avance | Lo que falta | Resultado |
| --- | --- | --- |
| 0.1 | 0.9 | 0.27 |
| 0.25 | 0.75 | 0.58 |
| 0.5 | 0.5 | 0.88 |
| 1 | 0 | 1 |

En la primera décima parte del tiempo, la onda ya ha recorrido más de la cuarta parte del camino.

### Aparece de golpe y se apaga

`exp(-3.5 × segundos)` vale 1 en el momento del impacto. Cada 0.2 segundos queda la mitad. Sirve para el **golpe** y, con un número más pequeño, para el **calor**.

| Segundos después | Golpe, con 3.5 | Calor, con 0.75 |
| --- | --- | --- |
| 0 | 1 | 1 |
| 0.2 | 0.5 | 0.86 |
| 0.5 | 0.17 | 0.69 |
| 1 | 0.03 | 0.47 |

Al cabo de un segundo el golpe ya no se ve, y las piedras siguen calientes.

## Un solo reloj

**¿Dónde escribes estas curvas?** Si cada shader tiene sus propios tiempos, cambiar el momento del impacto obliga a corregir diez archivos. Y si te olvidas de uno, la onda sale antes que el golpe.

Escríbelas una vez, en una clase estática. Todos los pases le preguntan: *¿cuánta carga hay ahora?*

Crea `Plan.cs`:

```csharp title="Plan.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// El plan del ataque, escrito como cuentas. Todos los pases le preguntan qué pasa en cada momento.
public static class Plan
{
    // El ataque dura 8 segundos y se repite.
    public static float Reloj(float segundos)
    {
        return segundos - floor(segundos / 8f) * 8f;
    }

    // Cuánto ha avanzado una parte: 0 antes de empezar, 1 al terminar.
    public static float Avance(float t, float inicio, float fin)
    {
        return clamp((t - inicio) / (fin - inicio), 0f, 1f);
    }

    // La energía sube despacio y acelera. Se gasta de golpe en el impacto.
    public static float Carga(float t)
    {
        float a = Avance(t, 0f, 3f);
        return a * a * (1f - Avance(t, 3.3f, 3.4f));
    }

    // La escena se oscurece mientras carga. Justo antes del impacto queda casi negra.
    public static float Sombra(float t)
    {
        float a = Avance(t, 0f, 2.8f);
        float silencio = Avance(t, 2.95f, 3.1f);
        return (a * 0.65f + silencio * 0.3f) * (1f - Avance(t, 3.3f, 3.33f));
    }

    // El cuadro del impacto: durante 0.1 segundos la imagen se queda en dos tonos.
    public static float Cuadro(float t)
    {
        return step(3.2f, t) * step(t, 3.3f);
    }

    // El golpe: sube en un instante y baja cada vez más despacio.
    public static float Golpe(float t)
    {
        float x = t - 3.3f;
        return x < 0f ? 0f : exp(-3.5f * x);
    }

    // La onda sale muy rápida y frena: 0 en el centro, 1 en el borde.
    public static float Onda(float t)
    {
        float falta = 1f - Avance(t, 3.3f, 4.8f);
        return 1f - falta * falta * falta;
    }

    // El calor que queda en las piedras y en el dragón.
    public static float Calor(float t)
    {
        float x = t - 3.3f;
        return x < 0f ? 0f : exp(-0.75f * x) * (1f - Calma(t));
    }

    // Todo vuelve a su sitio antes de repetirse.
    public static float Calma(float t)
    {
        return smoothstep(5.6f, 7.8f, t);
    }

    // El punto de donde sale todo: el pecho del dragón.
    public static vec3 Centro()
    {
        return new vec3(0.05f, 0.12f, 0.3f);
    }
}
```

`Reloj` hace que el tiempo vuelva a 0 cada ocho segundos. Así puedes mirar el ataque una y otra vez mientras lo construyes. En un juego, el reloj empieza cuando el jugador pulsa el botón.

![Las seis curvas, de arriba abajo: carga, sombra, golpe, onda, calor y calma](../../assets/production/plan.jpg)

Mira la gráfica de izquierda a derecha. La carga y la sombra crecen juntas. En el impacto se apagan y empiezan el golpe, la onda y el calor. Al final, la calma lo devuelve todo a su sitio, y el segundo 8 es igual que el segundo 0.

## Pruébalo con formas simples

Todavía no sabes si los tiempos son buenos. **¿Cómo lo compruebas sin escribir los efectos?** Con un boceto: un círculo es el dragón, unos puntos son las luces y un anillo es la onda.

![El boceto en los mismos cuatro momentos](../../assets/production/boceto.jpg)

El boceto cuesta unos minutos. Si la carga se hace larga o el golpe no se nota, lo arreglas aquí cambiando un número. Cuando ya hay diez pases, cada prueba es mucho más lenta.

Crea `Boceto.cs`:

```csharp title="Boceto.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesBoceto
{
    public int Vista;      // ui: 0..1 default 0
}

// El ataque con formas simples: sirve para probar los tiempos antes de escribir ningún efecto.
public class Boceto : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesBoceto Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Disco(vec2 p, vec2 centro, float radio)
    {
        return clamp((radio - distance(p, centro)) * Datos.Resolution.Y * 0.5f + 0.5f, 0f, 1f);
    }

    // Las seis cuentas del plan, de arriba abajo.
    private static float Cuenta(int fila, float t)
    {
        if (fila == 0) { return Plan.Carga(t); }
        if (fila == 1) { return Plan.Sombra(t); }
        if (fila == 2) { return Plan.Golpe(t); }
        if (fila == 3) { return Plan.Onda(t); }
        if (fila == 4) { return Plan.Calor(t); }
        return Plan.Calma(t);
    }

    private static vec3 Tono(int fila)
    {
        float a = (float)fila * 0.9f;
        return new vec3(0.62f) + new vec3(0.36f) * cos(new vec3(a + 4.4f, a + 2.2f, a + 0.4f));
    }

    // El tiempo va de izquierda a derecha. Cada fila es una cuenta y la línea blanca es el momento de ahora.
    private vec3 Grafica(vec2 uv, vec2 p, float t)
    {
        float y = (1f - p.Y) * 0.5f * 6f;
        int fila = (int)clamp(floor(y), 0f, 5f);
        float dentro = 1f - (y - (float)fila);
        float momento = uv.X * 8f;
        float valor = Cuenta(fila, momento) * 0.82f + 0.04f;
        vec3 tono = Tono(fila);

        vec3 color = new vec3(0.02f, 0.02f, 0.035f);
        if (dentro < valor) { color = tono * mix(0.25f, 0.9f, dentro / valor); }
        color = color * (momento < t ? 1f : 0.45f);
        if (dentro < 0.03f) { color = new vec3(0.1f); }
        return abs(momento - t) < 0.015f ? new vec3(1f) : color;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        float t = Plan.Reloj(Datos.Time);
        vec2 p = Centrar(pixel.Uv);
        if (Ajustes.Vista == 1) { return new vec4(Grafica(pixel.Uv, p, t), 1f); }

        // El fondo y el suelo se oscurecen con la carga.
        vec3 color = p.Y < -0.5f ? new vec3(0.2f, 0.19f, 0.24f) : new vec3(0.42f, 0.36f, 0.42f);
        color = color * (1f - Plan.Sombra(t));

        // Doce luces van hacia el centro y vuelven en la calma.
        vec3 violeta = new vec3(0.55f, 0.4f, 1f);
        float junto = Plan.Avance(t, 0.2f, 2.9f);
        junto = junto * junto * junto * (1f - Plan.Calma(t));
        for (int i = 0; i < 12; i++)
        {
            float a = (float)i * 0.5236f + Datos.Time * 0.6f + junto * 4f;
            vec2 lugar = new vec2(cos(a), sin(a) * 0.55f) * (0.95f * (1f - junto));
            color = mix(color, violeta, Disco(p, lugar, 0.035f));
        }

        // El personaje es un círculo que se llena de energía.
        float cuerpo = Disco(p, new vec2(0f), 0.2f);
        vec3 gris = new vec3(0.12f, 0.11f, 0.16f);
        vec3 lleno = mix(gris, violeta, max(Plan.Carga(t), Plan.Calor(t)));
        color = mix(color, lleno, cuerpo);

        // La onda es un anillo y el impacto es blanco.
        float onda = Plan.Onda(t);
        float anillo = Disco(p, new vec2(0f), onda * 2.2f) - Disco(p, new vec2(0f), onda * 2.2f - 0.09f);
        color = mix(color, new vec3(1f), anillo * (1f - onda));
        color = mix(color, new vec3(1f), clamp(Plan.Golpe(t) * 1.4f - 0.4f, 0f, 1f));

        // El cuadro del impacto tiene dos tonos.
        vec3 papel = new vec3(0.93f, 0.9f, 1f);
        vec3 tinta = new vec3(0.03f, 0.01f, 0.08f);
        vec3 plana = mix(papel, tinta, cuerpo);
        color = mix(color, plana, Plan.Cuadro(t));
        return new vec4(color, 1f);
    }
}
```

## Míralo

1. En la lista, elige `Boceto`. Se dibuja solo, sin modelo. Pulsa `Start again`, la flecha circular, para empezar desde cero. Mira el ataque dos o tres veces.
2. Pon `Vista` en 1. La línea blanca recorre las seis curvas. Vuelve a ponerlo en 0.
3. Abre `Plan.cs` en tu editor. En `Golpe`, cambia `3.5f` por `1f` y guarda. El destello dura demasiado y el golpe pierde fuerza.
4. Prueba ahora con `10f`. Es tan corto que casi no se ve. Vuelve a `3.5f`.
5. Mira el ataque otra vez y comprueba que el golpe se siente bien.

![El boceto del ataque, sus curvas y el efecto de cambiar un solo número](../../assets/production/es/see-plan.mp4)

## Reparte el trabajo

Ahora sí puedes hacer la lista de shaders. Cada fila responde a una pregunta: *¿qué tiene que verse, y qué pase lo dibuja?*

| Qué se ve | Pase | Cómo dibuja | Capítulo |
| --- | --- | --- | --- |
| Las luces van hacia el dragón | `LucesDeCarga` | Partículas | 20 |
| El dragón se llena de energía | `EnergiaDelDragon` | El modelo otra vez, sumando luz | 20 |
| La luz cambia todo el patio | `LuzDelAtaque` | Toda la pantalla | 20 |
| Las piedras flotan y salen despedidas | `Fragmentos` | Muchas copias | 21 |
| La onda dobla la imagen | `OndaDeChoque` | Toda la pantalla | 21 |
| El golpe sacude la cámara | `ImagenDelAtaque` | Toda la pantalla | 21 |
| El suelo se rompe y se enfría | `HuellaDelAtaque` | Toda la pantalla | 22 |
| Suben chispas | `Cenizas` | Partículas | 22 |

Fíjate en la tercera columna. Casi todo usa técnicas que ya conoces. La novedad está en **cuándo** aparece cada una.

### Pon un límite antes de empezar

La escena ya usa unos 2 ms en la imagen final. Decide ahora cuánto puede costar el ataque: **0.5 ms**. Con un límite escrito, cada efecto tiene que ganarse su sitio. En el capítulo 22 vas a comprobar si lo has cumplido.

## Retos

1. Escribe en una frase un ataque de hielo. Después haz su tabla de partes con segundos. ¿El impacto también es la parte más corta?
2. Cambia el `Plan` para que haya dos golpes seguidos: uno pequeño y otro grande. ¿Cuánto tiempo necesitas entre los dos para que se distingan?
3. Mira un ataque de un juego que te guste, fotograma a fotograma. Apunta cuánto duran la carga, el impacto y lo que queda.

## Explícalo tú

Explica por qué la escena se oscurece justo antes del impacto, y qué pasaría si quitaras esas dos décimas.
