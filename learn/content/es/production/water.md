---
title: Agua
summary: Un mar con olas que rodea la isla, refleja la montaña, deja ver el fondo y rompe con espuma en la orilla.
order: 10
---

**El problema:** la isla del capítulo anterior está sola en el vacío. Le falta el mar. Un plano azul no basta, porque el agua cambia de aspecto según dónde estés y hacia dónde mires.

En este capítulo vas a hacer un mar que se mueve, refleja, se vuelve transparente en la orilla y hace espuma. No necesita ningún modelo ni ninguna imagen nueva.

![El mar rodea la isla y deja ver el fondo](../../assets/production/agua.jpg)

Mira el agua de cerca y escribe lo que ves. Cada cosa que ves es una pregunta:

- **¿Qué forma tiene?** Las olas.
- **¿Qué parte de la luz rebota?** De ahí sale el reflejo.
- **¿Qué pasa con la parte que entra?** De ahí sale el color y el fondo.
- **¿Dónde se rompe?** De ahí sale la espuma.

![La parte que rebota, el reflejo, lo que entra y las dos partes juntas](../../assets/production/partes.jpg)

## La forma de una ola

**¿Qué necesito?** Una superficie que suba y baje. **¿Y para eso?** Un seno que avance con el tiempo. Pero un seno tiene la cresta y el valle iguales de redondos. En el mar, la cresta es estrecha y el valle es ancho.

**¿Y cómo estrecho la cresta?** Mueve los puntos también hacia los lados, siempre hacia la cresta más cercana. Los puntos se juntan arriba y se separan abajo:

| Lugar en la ola | `s`, cuánto sube | `c`, cuánto se mueve de lado |
| --- | --- | --- |
| Antes de la cresta | 0 | 1, hacia la cresta |
| La cresta | 1 | 0, no se mueve |
| Después de la cresta | 0 | -1, hacia la cresta |
| El valle | -1 | 0, no se mueve |

El seno dice cuánto sube, y el coseno dice cuánto se mueve de lado. Esta ola se llama *ola de Gerstner*.

### Varias olas a la vez

Una sola ola se ve falsa, porque se repite igual hasta el horizonte. Suma cinco. Cada una mide menos que la anterior, sube menos y va en otra dirección:

| Ola | Largo | Alto |
| --- | --- | --- |
| 1 | 0.62 | 0.0090 |
| 2 | 0.39 | 0.0054 |
| 3 | 0.25 | 0.0032 |
| 4 | 0.16 | 0.0019 |
| 5 | 0.10 | 0.0012 |

Falta la velocidad. En el mar, una ola larga avanza más rápido que una corta. Por eso el tiempo se multiplica por la raíz de `k`, y no por `k`. Si todas avanzaran igual, el dibujo entero se movería sin cambiar nunca.

Crea `Olas.cs`:

```csharp title="Olas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Un punto de la superficie del mar: dónde queda y hacia dónde mira.
public struct PuntoDeOla
{
    public vec3 Lugar;
    public vec3 Normal;
}

public static class Olas
{
    // Suma cinco olas. Cada una es más corta y más baja que la anterior, y va en otra dirección.
    public static PuntoDeOla Mover(vec2 lugar, float tiempo, float alto, float pico)
    {
        vec3 punto = new vec3(lugar.X, 0f, lugar.Y);
        vec3 normal = new vec3(0f, 1f, 0f);
        vec2 hacia = new vec2(0.8f, -0.6f);
        float largo = 0.62f;
        float a = alto;
        for (int i = 0; i < 5; i++)
        {
            float k = 6.2832f / largo;
            // Una ola larga avanza más rápido que una corta.
            float fase = k * dot(hacia, lugar) - sqrt(k * 0.35f) * tiempo;
            float s = sin(fase);
            float c = cos(fase);

            // El punto sube, y además se acerca a la cresta: así la cresta queda estrecha.
            punto = punto + new vec3(hacia.X * c * pico, s, hacia.Y * c * pico) * a;
            normal = normal - new vec3(hacia.X * c, s * pico, hacia.Y * c) * (k * a);

            hacia = new vec2(hacia.X * 0.36f - hacia.Y * 0.93f, hacia.X * 0.93f + hacia.Y * 0.36f);
            largo *= 0.63f;
            a *= 0.6f;
        }

        PuntoDeOla o;
        o.Lugar = punto;
        o.Normal = normalize(normal);
        return o;
    }

    // Las ondas pequeñas que hace el viento: tres ruidos que avanzan en sentidos distintos.
    public static float Rizos(vec2 p, float tiempo)
    {
        float a = Relieve.Valor(p * 26f + new vec2(tiempo * 0.9f, tiempo * 0.5f));
        float b = Relieve.Valor(new vec2(p.X * 34f + p.Y * 21f, p.Y * 34f - p.X * 21f) - new vec2(tiempo * 0.7f, -tiempo * 0.8f));
        float c = Relieve.Valor(new vec2(p.X * 60f - p.Y * 48f, p.Y * 60f + p.X * 48f) + tiempo * 1.3f);
        return a * 0.5f + b * 0.32f + c * 0.18f;
    }

    // Las líneas de luz del fondo. Donde coinciden las crestas de dos ruidos, la luz se junta.
    public static float LineasDeLuz(vec2 p, float tiempo)
    {
        float a = Relieve.Cresta(Relieve.Valor(p * 17f + new vec2(tiempo * 0.5f, tiempo * 0.3f)));
        float b = Relieve.Cresta(Relieve.Valor(new vec2(p.X * 15f + p.Y * 12f, p.Y * 15f - p.X * 12f) - tiempo * 0.4f));
        float junta = min(a, b);
        return junta * junta * junta;
    }
}
```

La normal sale de la misma cuenta: cada ola la inclina un poco. Así no hay que medir la altura a los lados, como hiciste en el terreno.

`Rizos` hace las ondas pequeñas del viento. Son demasiado pequeñas para la malla, así que solo cambian la normal.

## Cuánta luz rebota

Ponte en la orilla y mira hacia tus pies: ves la arena. Mira hacia el horizonte: ves el cielo reflejado. Es la misma agua, y solo cambió el ángulo.

Es la regla de Fresnel, la misma del capítulo 2. `nv` dice si miras de frente o de lado:

| Hacia dónde miras | `nv` | Parte que rebota |
| --- | --- | --- |
| Hacia abajo | 1 | 2 % |
| A media altura | 0.5 | 5 % |
| Lejos | 0.2 | 34 % |
| Cerca del horizonte | 0.05 | 78 % |

El resto de la luz entra en el agua. Las dos partes suman siempre 1: `mix(refraccion, reflejo, f)`.

## Lo que rebota

**¿Qué necesito?** Saber qué hay en la dirección del reflejo. Casi siempre es el cielo, y el cielo ya está en `Reflejos`.

Pero la montaña también debería verse. **¿Y para eso?** Hace falta saber si el reflejo choca con ella. Ya resolviste ese problema: es el camino paso a paso de la sombra. Antes ibas hacia el sol, y ahora vas en la dirección del reflejo. En cada paso, si la altura guardada es mayor que la altura del camino, hay montaña.

El color de la montaña sale de su altura, con cuatro colores. No hace falta más detalle, porque las olas lo deforman todo.

## Lo que entra

Un rayo de luz se dobla al entrar en el agua. La parte que va de lado se queda en tres cuartos, y el rayo baja más recto:

| Ángulo fuera del agua | Ángulo dentro del agua |
| --- | --- |
| 0° | 0° |
| 45° | 32° |
| 60° | 41° |
| 80° | 48° |

`Doblar` hace esa cuenta. Separa la dirección en dos partes, reduce la que va de lado y calcula la otra para que el largo siga siendo 1.

### Encontrar el fondo

**¿Qué necesito?** El lugar donde el rayo toca la arena. **¿Y para eso?** Saber cuánto camino hace dentro del agua. Pero el camino depende de la profundidad que hay en ese lugar, y todavía no sabes cuál es el lugar.

Cuando dos datos dependen uno del otro, prueba y corrige. Empieza con la profundidad de aquí, mira a dónde llegas, lee la profundidad de allí y repite. Con cuatro intentos basta.

Cada intento avanza solo un 60 % hacia el valor nuevo. Si avanzara el 100 %, en un fondo inclinado saltaría de un lado a otro sin acercarse.

### El color del agua

El agua no tiene un color pintado. Se queda con una parte de la luz, y con cada color se queda a un ritmo distinto. Es la función `exp` que usaste en el humo, una vez por color:

| Camino | Rojo que queda | Verde que queda | Azul que queda |
| --- | --- | --- | --- |
| 0.02, la orilla | 67 % | 90 % | 94 % |
| 0.1 | 14 % | 59 % | 72 % |
| 0.3, hondo | 0 % | 21 % | 37 % |

En la orilla se ve la arena. Un poco más adentro ya no queda rojo, y el agua es turquesa. En lo hondo no vuelve casi nada del fondo, y se ve el color propio del mar.

![El mismo mar con `Turbia` en 0, 2.2 y 5](../../assets/production/turbia.jpg)

Las líneas de luz del fondo aparecen porque las olas juntan la luz en unos lugares y la separan en otros. Calcularlo de verdad es caro. `LineasDeLuz` usa dos ruidos con crestas y se queda con el menor: solo brilla donde las dos crestas coinciden.

## La espuma

La espuma aparece donde el agua se rompe. Son tres lugares, y los tres se conocen:

- **La orilla:** donde `hondo` es casi 0.
- **Las olas que llegan:** un seno de `hondo`. Como la profundidad es igual a lo largo de la playa, las líneas siguen la forma de la costa.
- **Las crestas más altas:** donde el punto subió más que el alto de una ola.

Una franja blanca y lisa no parece espuma. La espuma tiene huecos. Por eso `cuanta` no es el color: es la parte de la red de ruido que se llena. Con poca, solo se ven líneas finas. Con mucha, los huecos se cierran.

## El shader completo

`Agua` hereda de `Suelo`, así que ya sabe leer la arena de `ground-color.jpg`. Crea `Agua.cs`:

```csharp title="Agua.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesAgua
{
    public float Nivel;        // ui: -0.05..0.3 default 0.008
    public float Oleaje;       // ui: 0..0.03 default 0.009
    public float Pico;         // ui: 0..1 default 0.75
    public float Rizo;         // ui: 0..1 default 0.35
    public float Hondura;      // ui: 1..6 default 3
    public float Turbia;       // ui: 0..6 default 2.2
    public float Luces;        // ui: 0..3 default 1
    public float Espuma;       // ui: 0..2 default 1
    public float Sol;          // ui: 0..10 default 5
    public int Vista;          // ui: 0..5 default 0
}

// El mar que rodea la isla. Refleja el cielo y la montaña, y deja ver el fondo.
public class Agua : Suelo
{
    [uniform, layout(0, 1)] protected AjustesAgua Ajustes;
    [layout(0, 6)] protected sampler2D MapaAltura;
    [layout(0, 7)] protected samplerCube Reflejos;

    private float AlturaEn(vec2 lugar)
    {
        vec4 datos = textureLod(MapaAltura, clamp(lugar / 3f + 0.5f, new vec2(0.001f), new vec2(0.999f)), 0f);
        return datos.X;
    }

    // El fondo baja más rápido que la playa, para que el mar sea hondo.
    private float Fondo(vec2 lugar)
    {
        float h = AlturaEn(lugar) - Ajustes.Nivel;
        return Ajustes.Nivel + (h < 0f ? h * Ajustes.Hondura : h);
    }

    // Una malla de 256 x 256 cuadros: pequeños en el centro y grandes hacia el horizonte.
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int indice)
    {
        int cuadro = indice / 6;
        int esquina = indice % 6;
        float x = (float)(cuadro % 256);
        float z = (float)(cuadro / 256);
        if (esquina == 2 || esquina == 3 || esquina == 5) { x += 1f; }
        if (esquina == 1 || esquina == 4 || esquina == 5) { z += 1f; }

        vec2 q = new vec2(x, z) / 128f - 1f;
        float r = max(abs(q.X), abs(q.Y));
        vec2 lugar = q * (2f + 38f * r * r * r * r * r);

        // Cerca de la orilla el fondo frena la ola. Lejos, los cuadros son demasiado grandes para dibujarla.
        float hondo = Ajustes.Nivel - Fondo(lugar);
        float fuerza = smoothstep(0f, 0.12f, hondo) * (1f - smoothstep(2f, 5f, length(lugar)));
        PuntoDeOla ola = Olas.Mover(lugar, Datos.Time, Ajustes.Oleaje * fuerza, Ajustes.Pico);

        Vertice vertice;
        vertice.Position = ola.Lugar + new vec3(0f, Ajustes.Nivel, 0f);
        vertice.Normal = new vec3(0f, 1f, 0f);
        vertice.Uv = lugar;
        return Colocar(vertice);
    }

    // La normal de la ola, más la de las ondas pequeñas.
    private vec3 NormalDelAgua(vec2 lugar, float hondo, float lejos)
    {
        float fuerza = smoothstep(0f, 0.12f, hondo);
        PuntoDeOla ola = Olas.Mover(lugar, Datos.Time, Ajustes.Oleaje * fuerza / (1f + lejos * 0.12f), Ajustes.Pico);

        float e = 0.004f;
        float aqui = Olas.Rizos(lugar, Datos.Time);
        float x = aqui - Olas.Rizos(lugar + new vec2(e, 0f), Datos.Time);
        float z = aqui - Olas.Rizos(lugar + new vec2(0f, e), Datos.Time);
        float rizo = Ajustes.Rizo * 1.4f / (1f + lejos * 0.6f);
        vec3 n = normalize(ola.Normal + new vec3(x, 0f, z) * rizo);

        // Muy lejos, una ola ocupa menos de un pixel: la normal vuelve poco a poco hacia arriba.
        return normalize(mix(n, new vec3(0f, 1f, 0f), smoothstep(3f, 14f, lejos) * 0.9f));
    }

    // Dobla el rayo al entrar en el agua. Lo que va de lado se queda en tres cuartos, y el resto va hacia abajo.
    private static vec3 Doblar(vec3 v, vec3 n)
    {
        vec3 lado = (n * dot(n, v) - v) * 0.75f;
        return lado - n * sqrt(max(1f - dot(lado, lado), 0f));
    }

    // Un color aproximado de la isla según su altura: arena, hierba, roca y nieve.
    private static vec3 ColorDeIsla(float h)
    {
        vec3 color = mix(new vec3(0.5f, 0.38f, 0.24f), new vec3(0.1f, 0.13f, 0.03f), smoothstep(0.02f, 0.05f, h));
        color = mix(color, new vec3(0.25f, 0.21f, 0.19f), smoothstep(0.1f, 0.18f, h));
        return mix(color, new vec3(0.75f, 0.78f, 0.85f), smoothstep(0.32f, 0.4f, h));
    }

    // Sigue el reflejo paso a paso. Si choca con la montaña, devuelve su color y un 1.
    private vec4 ReflejoDeIsla(vec3 punto, vec3 r)
    {
        float t = 0.02f;
        for (int i = 0; i < 28; i++)
        {
            vec3 q = punto + r * t;
            float h = AlturaEn(new vec2(q.X, q.Z));
            if (h > q.Y && h > 0f) { return new vec4(ColorDeIsla(q.Y), 1f); }
            t += 0.015f + t * 0.1f;
        }
        return new vec4(0f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 punto = pixel.Punto;
        vec2 lugar = new vec2(punto.X, punto.Z);
        float nivelImagen = Nivel(lugar * 8f);
        float hondo = Ajustes.Nivel - Fondo(lugar);
        float lejos = distance(punto, Tres(Datos.CameraPosition));

        vec3 v = HaciaLaCamara(punto);
        vec3 l = HaciaLaLuz();
        vec3 n = NormalDelAgua(pixel.Uv, hondo, lejos);
        float nv = clamp(dot(n, v), 0.02f, 1f);

        // Qué parte rebota. De frente, un 2 %. De lado, casi toda.
        float f = 0.02f + 0.98f * pow(1f - nv, 5f);

        // Parte 1: lo que rebota. El cielo, y la montaña si está en el camino.
        vec3 r = reflect(-v, n);
        r = normalize(new vec3(r.X, abs(r.Y) + 0.01f, r.Z));
        vec3 cielo = Tres(textureLod(Reflejos, r, 0.6f));
        vec3 ambiente = Tres(textureLod(Reflejos, new vec3(0f, 1f, 0f), 6f));
        vec4 isla = ReflejoDeIsla(punto, r);
        vec3 colorIsla = Tres(isla) * (ambiente + LuzDelSol() * (Ajustes.Sol * 0.12f));
        vec3 reflejo = mix(cielo, colorIsla, isla.W);

        // Parte 2: lo que entra. El rayo se dobla y busca el fondo en cuatro intentos.
        vec3 dentro = Doblar(v, n);
        float camino = hondo / max(-dentro.Y, 0.2f);
        for (int i = 0; i < 4; i++)
        {
            vec2 q = lugar + new vec2(dentro.X, dentro.Z) * camino;
            float nuevo = max(punto.Y - Fondo(q), 0f) / max(-dentro.Y, 0.2f);
            camino = mix(camino, nuevo, 0.6f);
        }
        vec2 donde = lugar + new vec2(dentro.X, dentro.Z) * camino;

        Capa arena = LeerCapa(2, donde * 8f, nivelImagen);
        float lineas = Olas.LineasDeLuz(donde, Datos.Time) * Ajustes.Luces * smoothstep(0f, 0.05f, camino) * exp(camino * -2.5f);
        vec3 sol = LuzDelSol() * (Ajustes.Sol * max(l.Y, 0f) / 3.14159265f);
        vec3 fondo = arena.Color * 1.7f * (ambiente + sol * (0.75f + lineas * 5f));

        // El agua se queda primero con el rojo y al final con el azul.
        vec3 pasa = exp(new vec3(-9f, -2.4f, -1.5f) * (camino * Ajustes.Turbia));
        vec3 propio = new vec3(0.01f, 0.09f, 0.11f) * (ambiente + sol);
        vec3 refraccion = fondo * pasa + propio * (new vec3(1f) - pasa);

        // El brillo del sol, con la fórmula de los materiales.
        vec3 h = normalize(l + v);
        float nl = max(dot(n, l), 0f);
        float brillo = Pbr.Distribucion(max(dot(n, h), 0f), 0.12f) * Pbr.Visibilidad(nl, nv, 0.12f) * nl * f;
        vec3 color = mix(refraccion, reflejo, f) + LuzDelSol() * (min(brillo, 1.5f) * Ajustes.Sol);

        // La espuma tiene huecos: es la red de líneas que dejan las crestas de dos ruidos.
        vec2 deriva = new vec2(Datos.Time * 0.02f, Datos.Time * -0.013f);
        float red = max(Relieve.Cresta(Relieve.Valor((lugar + deriva) * 48f)), Relieve.Cresta(Relieve.Valor((lugar - deriva) * 97f)) * 0.8f);
        float orilla = 1f - smoothstep(0f, 0.03f, hondo);
        float llega = sin(hondo * 110f + Datos.Time * 1.1f + Relieve.Valor(lugar * 6f) * 6f) * 0.5f + 0.5f;
        float lineasOrilla = smoothstep(0.6f, 1f, llega) * (1f - smoothstep(0.03f, 0.13f, hondo)) * 0.85f;
        float cresta = smoothstep(0.9f, 1.9f, (punto.Y - Ajustes.Nivel) / max(Ajustes.Oleaje, 0.0001f)) * 0.42f;
        float cuanta = max(orilla, max(lineasOrilla, cresta)) * Ajustes.Espuma;
        float espuma = smoothstep(1f - cuanta, 1.35f - cuanta, red) * Saturar(cuanta * 2f);
        color = mix(color, new vec3(0.85f) * (ambiente + sol), espuma * 0.9f);

        if (Ajustes.Vista == 1) { return new vec4(n * 0.5f + 0.5f, 1f); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3(f), 1f); }
        if (Ajustes.Vista == 3) { return new vec4(reflejo, 1f); }
        if (Ajustes.Vista == 4) { return new vec4(refraccion, 1f); }
        if (Ajustes.Vista == 5) { return new vec4(new vec3(espuma), 1f); }
        // El cuarto número está libre: guarda la distancia a la cámara.
        return new vec4(color, lejos);
    }
}
```

La malla no usa cuadros iguales. `r * r * r * r * r` los deja pequeños cerca de la isla y muy grandes lejos, así que la misma cantidad de vértices llega hasta el horizonte.

`fuerza` baja las olas cerca de la orilla, donde el fondo las frena. Sin ella, el mar se metería dentro de la montaña.

## Míralo

1. Prepara la isla guardada del capítulo 9: `GuardarAltura`, `Cielo` con `atardecer.hdr` y `TerrenoGuardado`, con sus dos imágenes y su `MapaAltura`.
2. Añade `Agua` con **+** y ábrela en la lista de pases. En `Drawing`, escribe `393216` en `Vertices` y pon `Draws on` en **The same scene, with its depth**.
3. En `Textures`, elige `ground-color.jpg` en `MapaColor`, y en `MapaAltura` elige el pase `GuardarAltura`. Añade `ImagenFinal`.
4. Escribe 0.75, 0.32 y 0.3 en `LightDirection`, en `TerrenoGuardado` y en `Agua`.
5. Cambia `Vista`: 1 es la normal, 2 la parte que rebota, 3 el reflejo, 4 lo que entra y 5 la espuma.
6. Mueve `Turbia` de 0 a 6. Con 0 el agua no se queda con nada, y se ve toda la arena.
7. Sube `Oleaje` y después `Pico`. Mira cómo se estrechan las crestas.
8. Sube `Nivel` poco a poco. El mar cubre la playa, y la orilla y la espuma se mueven con él.

![Cada parte del agua por separado, y después el nivel del mar](../../assets/production/es/see-water.mp4)

## Cuánto cuesta

En el mismo equipo del capítulo anterior, `Agua` tarda entre **2 y 3** milisegundos. Es poco porque la altura ya estaba guardada. Un pixel la lee 33 veces: 28 para el reflejo de la montaña y 5 para el fondo.

En un móvil, quita primero el reflejo de la montaña. Después baja de cinco olas a tres.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Olas de Gerstner | Mar, lagos grandes, viento | En un río: ahí el agua sigue un camino |
| Reflejo con el mapa de alturas | Montañas e islas | Para personajes y barcos: no están en el mapa. Usa el capítulo 15 |
| Fondo con cuatro intentos | Fondos suaves | Con rocas verticales bajo el agua |
| Espuma por profundidad | Playas y orillas | En alta mar: ahí solo cuentan las crestas |

## Retos

1. Haz un lago de noche: baja `Oleaje`, cambia el color propio y deja casi solo el reflejo.
2. Haz que la marea suba y baje con `Time`. ¿Qué número tienes que mover?
3. Convierte el agua en lava. ¿Qué parte ya no hace falta, y qué parte tiene que dar luz?

## Explícalo tú

Explica por qué el agua se ve transparente en tus pies y refleja el cielo en el horizonte, usando solo `nv` y la tabla.
