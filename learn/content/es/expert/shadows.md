---
title: Sombras
summary: Dibuja la escena desde la luz, guarda lo que ve, y pregunta en cada punto si la luz lo alcanza.
order: 11
---

**El problema:** en el capítulo 6 lanzaste un rayo hacia la luz. Funcionó porque la escena era una función de distancia. Un modelo de un juego son miles de triángulos, y un pixel no puede recorrerlos todos.

## La idea

**¿Qué necesito?** Saber si hay algo entre este punto y la luz.

**Dicho de otra forma:** si me pongo en el lugar de la luz y miro hacia el punto, ¿lo veo?

**¿Y qué ve la luz?** Eso ya sabes calcularlo: se dibuja la escena con la cámara puesta en la luz. No hace falta el color. Solo la distancia de lo primero que encuentra en cada dirección.

Esa imagen es el **mapa de sombras**. Después, en cada pixel de la escena normal:

1. Calcula en qué lugar del mapa cae este punto.
2. Lee la distancia guardada ahí.
3. Compárala con la distancia de este punto a la luz.

| Distancia guardada | Distancia de mi punto | Resultado |
| --- | --- | --- |
| 5 | 5 | La luz me ve a mí: iluminado |
| 3 | 5 | Hay algo antes que yo: sombra |

## Los tres problemas de siempre

**Manchas en las superficies iluminadas.** El mapa tiene pocos pixeles, y cada uno guarda una sola distancia para una zona de la superficie. Por un error pequeño, un punto cree que se tapa a sí mismo. Remedio: un **margen** en la comparación, y mover el punto un poco en la dirección de su normal.

**La sombra se despega del objeto.** Es lo que pasa si el margen es demasiado grande. Hay que buscar el más pequeño que quite las manchas.

**Bordes con escalones.** Cada comparación da sí o no. Remedio: hacer **varias** en puntos cercanos y usar la media.

| Comparaciones con luz | De un total de | Luz |
| --- | --- | --- |
| 16 | 16 | 1 |
| 4 | 16 | 0.25 |
| 0 | 16 | 0 |

Cuidado: hay que promediar los **resultados** de comparar, no las distancias. La media de una distancia cercana y otra lejana es un lugar donde no hay nada.

## Dónde poner las lecturas

Si todos los pixeles leen los mismos 16 puntos, se ven 16 sombras superpuestas. Por eso los puntos se reparten en espiral y cada pixel **gira** la espiral un ángulo diferente. El error se convierte en un grano muy fino, que el ojo casi no nota.

`2.39996` es el ángulo en radianes que reparte mejor los puntos en un círculo. Aparece en muchos shaders. `sqrt` evita que se amontonen en el centro, porque los anillos de fuera son más grandes y necesitan más puntos.

## El shader

Crea `Sombras.cs`:

```csharp title="Sombras.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// La cámara de la luz: mira al centro de la escena desde la dirección de la luz.
public abstract class ConSombra : Escena
{
    // xy: lugar en el mapa de sombras, de -1 a 1. z: distancia desde la luz, de 0 a 1 (0 es lo más cercano).
    protected vec3 DesdeLaLuz(vec3 punto)
    {
        vec3 l = HaciaLaLuz();
        vec3 derecha = normalize(cross(new vec3(0f, 1f, 0f), l));
        vec3 arriba = cross(l, derecha);
        return new vec3(dot(punto, derecha) / 1.9f, dot(punto, arriba) / 1.9f, 0.5f - dot(punto, l) / 8f);
    }
}

// Primer pase: dibuja el modelo visto desde la luz y guarda lo cerca que está cada punto. El fondo queda en 0: lejos.
public class MapaDeSombras : ConSombra
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        Pixel pixel = Colocar(vertice.Position, vertice.Normal, vertice);
        vec3 l = DesdeLaLuz(pixel.Punto);
        pixel.Pantalla = new vec4(l, 1f);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return new vec4(new vec3(1f - DesdeLaLuz(pixel.Punto).Z), 1f);
    }
}

public struct AjustesSombra
{
    public float Margen;    // ui: 0..0.05 default 0.004
    public float Radio;     // ui: 0..12 default 5
    public int Lecturas;    // ui: 1..32 default 16
}

public abstract class RecibeSombra : ConSombra
{
    [uniform, layout(0, 1)] protected AjustesSombra Ajustes;
    [layout(0, 2)] protected sampler2D Mapa;

    // Cuánta luz llega, entre 0 y 1: el promedio de varias comparaciones alrededor del punto.
    protected float Luz(vec3 punto, vec3 normal, vec2 pantalla)
    {
        vec3 l = DesdeLaLuz(punto + normal * Ajustes.Margen * 3f);
        if (max(abs(l.X), abs(l.Y)) > 0.98f || l.Z > 0.94f) { return 1f; }    // fuera del mapa no hay nada que tape la luz
        vec2 uv = new vec2(l.X, l.Y) * 0.5f + 0.5f;
        float giro = fract(52.9829f * fract(dot(pantalla, new vec2(0.06711f, 0.00584f)))) * 6.2832f;
        float suma = 0f;
        for (int i = 0; i < Ajustes.Lecturas; i++)
        {
            float r = sqrt((i + 0.5f) / Ajustes.Lecturas) * Ajustes.Radio / 1000f;
            float a = i * 2.39996f + giro;
            float cercania = textureLod(Mapa, uv + new vec2(cos(a), sin(a)) * r, 0f).X;
            suma += cercania > 1f - l.Z + Ajustes.Margen ? 0f : 1f;
        }
        return suma / Ajustes.Lecturas;
    }
}

public class ModeloConSombra : RecibeSombra
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel, [gl_FragCoord] vec4 lugar)
    {
        vec3 n = normalize(pixel.Normal);
        float luz = max(dot(n, HaciaLaLuz()), 0f);
        if (luz > 0f) { luz *= Luz(pixel.Punto, n, new vec2(lugar.X, lugar.Y)); }
        vec3 v = HaciaLaCamara(pixel.Punto);
        float brillo = pow(max(dot(n, normalize(v + HaciaLaLuz())), 0f), 40f) * luz;
        vec3 color = new vec3(0.75f, 0.32f, 0.2f) * (luz * new vec3(1.9f, 1.6f, 1.3f) + new vec3(0.12f, 0.16f, 0.3f) * (0.7f + 0.3f * n.Y)) + brillo;
        return new vec4(Color.APantalla(color), 1f);
    }
}

// El suelo no tiene modelo: seis vértices inventados en el plano y = -1.
public class SueloConSombra : RecibeSombra
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int indice)
    {
        float x = indice == 1 || indice == 2 || indice == 4 ? 7f : -7f;
        float z = indice == 2 || indice == 4 || indice == 5 ? 7f : -7f;
        Pixel pixel;
        pixel.Punto = new vec3(x, -1f, z);
        pixel.Pantalla = Datos.ViewProjection * new vec4(pixel.Punto, 1f);
        pixel.Normal = new vec3(0f, 1f, 0f);
        pixel.Uv = new vec2(x, z);
        pixel.Local = pixel.Punto;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel, [gl_FragCoord] vec4 lugar)
    {
        float luz = max(HaciaLaLuz().Y, 0f) * Luz(pixel.Punto, new vec3(0f, 1f, 0f), new vec2(lugar.X, lugar.Y));
        vec3 color = new vec3(0.34f, 0.36f, 0.42f) * (luz * new vec3(1.9f, 1.6f, 1.3f) + new vec3(0.12f, 0.16f, 0.3f));
        float lejos = smoothstep(2.5f, 6.5f, length(pixel.Uv));
        return new vec4(mix(Color.APantalla(color), new vec3(0.045f, 0.05f, 0.07f), lejos), 1f);
    }
}
```

La herencia ordena el trabajo. `ConSombra` sabe mirar desde la luz. `RecibeSombra` añade la comparación. El modelo y el suelo solo escriben su color. Si mañana añades agua, hereda de `RecibeSombra` y ya recibe sombras.

El mapa guarda `1 - distancia`. Así el fondo vacío, que vale casi `0`, significa "muy lejos", y no tapa nada.

El suelo no tiene modelo: son seis vértices inventados, con la idea del capítulo 3.

![El mapa visto desde la luz y la escena con sombra](../../assets/expert/sombras.jpg)

## Míralo

1. Elige `MapaDeSombras` con el dragón. Eso es lo que ve la luz.
2. Añade `SueloConSombra` con **Vertices** en `6`, y elige el primer pase en `Mapa`.
3. Añade `ModeloConSombra` con el dragón, y elige el mismo pase en `Mapa`. En **Draws on**, elige **The previous image**.
4. Acércate al dragón con la rueda. Pon `Margen` en `0`: la piel se llena de manchas oscuras. Súbelo a `0.05`: las manchas se van, pero las sombras pequeñas, como la del cuello, se separan o desaparecen.
5. Pon `Lecturas` en `1` y después en `32`.

![Montar los tres pases y ajustar el margen y las lecturas](../../assets/expert/es/see-shadows.mp4)

## Escenas grandes

Un solo mapa para un mundo entero tendría muy pocos pixeles por metro. Los juegos usan **varios mapas**: uno muy detallado para lo cercano, otro para más lejos, y otro para el horizonte. Se llaman **cascadas**. El shader elige el mapa según la distancia y el resto es igual a lo que has escrito.

## Cuándo usarla y cuándo no

| Usa un mapa de sombras | Usa otra cosa |
| --- | --- |
| Objetos y luces que se mueven | Edificios y luces fijas: calcula la sombra una vez y guárdala en una textura |
| El sol, o una linterna | Muchas luces pequeñas: casi ninguna necesita sombra |

## Retos

1. Haz que la sombra sea más borrosa cuanto más lejos esté del objeto que la produce. Pista: compara las dos distancias.
2. Tiñe la sombra con el color de la vasija si fuera de cristal. ¿Qué más tendría que guardar el mapa?
3. Actualiza el mapa solo cada dos imágenes. ¿Cuándo se notaría?

## Explícalo tú

Explica por qué no se puede desenfocar el mapa de sombras y leerlo una sola vez.
