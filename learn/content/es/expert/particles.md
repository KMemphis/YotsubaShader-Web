---
title: Veinte mil partículas
summary: Un buffer que recuerda. Cada hilo mueve una partícula, y la imagen siguiente empieza donde terminó esta.
order: 16
---

**El problema:** quieres un remolino de energía con veinte mil partículas que giran, se frenan y nacen de nuevo. Mover veinte mil objetos en el procesador y enviarlos a la GPU en cada imagen es demasiado.

**Lo nuevo en este capítulo:** hasta ahora, cada compute empezaba de cero. Aquí el buffer **conserva** sus números de una imagen a la siguiente.

## La idea

**¿Qué necesito?** Mover cada partícula un poco en cada imagen.

**¿Y para eso?** Saber dónde estaba y a qué velocidad iba.

**¿Y dónde lo guardo?** En un buffer que nadie borra. Cada hilo hace siempre lo mismo:

1. **Lee** su partícula.
2. **Cambia** sus números.
3. **Escribe** la partícula en la misma casilla.

La GPU puede hacerlo sin conflictos, porque cada hilo toca **solo su casilla**. Nadie lee la de otro.

## Qué guarda una partícula

```csharp title="Particula.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// Una partícula ocupa 32 bytes: dos vec4, sin huecos.
public struct Particula
{
    public vec4 Lugar;       // xyz: posición, w: vida que le queda (de 1 a 0)
    public vec4 Velocidad;   // xyz: velocidad, w: número al azar que no cambia
}
```

**¿Por qué dos `vec4` y no cuatro campos con nombre?** Porque la GPU coloca los datos con reglas. Un `vec3` seguido de un `float` puede dejar huecos vacíos según el lenguaje, y entonces tu C# y tu shader leerían lugares distintos. Con grupos de cuatro números no hay huecos en ningún caso. El cuarto número se aprovecha para otra cosa: aquí, la vida.

## Mover una partícula

La cuenta básica solo tiene dos líneas:

```csharp
velocidad = velocidad + fuerza * dt;
lugar = lugar + velocidad * dt;
```

`dt` es el tiempo que pasó desde la imagen anterior. Sin él, las partículas irían el doble de rápido en un monitor de 120 imágenes por segundo que en uno de 60.

| Imágenes por segundo | `dt` | Avance por imagen a velocidad 1 | Avance en un segundo |
| --- | --- | --- | --- |
| 60 | 0.0167 | 0.0167 | 1 |
| 120 | 0.0083 | 0.0083 | 1 |

## Dar forma al movimiento

Empujar partículas con fuerzas es difícil de controlar. Hay una forma más cómoda: decide **a qué velocidad debería ir** una partícula en cada lugar, y haz que se acerque a ella.

Para un remolino, la velocidad buscada es la suma de tres partes:

| Parte | Dirección | Efecto |
| --- | --- | --- |
| Girar | De lado, alrededor del centro | Más rápido cuanto más cerca |
| Mantener la forma | Hacia el radio que toca a esa altura | Estrecho en medio y abierto arriba |
| Subir | Hacia arriba | Cada una a su ritmo |

El freno usa `exp(-Freno * dt)`. Ya conoces esta curva: el resultado es el mismo con 60 y con 120 imágenes por segundo.

A eso se le suma un **campo de remolinos**. Si empujas las partículas con ruido normal, se amontonan en algunos puntos y dejan vacíos otros. El truco es usar cómo **cambia** el ruido en lugar del propio ruido. Así, todo lo que entra en un lugar también sale. Se llama *curl noise*.

## Nacer y morir

Cuando la vida llega a cero, la partícula no se borra. Se vuelve a colocar al principio con vida `1`. Así el buffer siempre tiene el mismo tamaño y no hace falta crear ni destruir nada.

La primera imagen necesita cuidado: el buffer empieza lleno de ceros, y todas las partículas nacerían a la vez, en una sola ola. Por eso, la primera vez, cada una recibe una vida al azar.

```csharp title="MoverParticulas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesMover
{
    public float DeltaTime;
    public float Time;
    public float Fuerza;     // ui: 0..3 default 1
    public float Remolino;   // ui: 0..1 default 0.25
    public float Freno;      // ui: 0.5..12 default 4
}

public class MoverParticulas
{
    [uniform, layout(0, 0)] protected AjustesMover Ajustes;
    [buffer, layout(0, 1)] protected Particula[] Particulas;

    private static vec3 Nacer(int i, float vuelta)
    {
        float a = Ruido.Azar(new vec3(i, 1f, vuelta)) * 6.2832f;
        float r = 0.55f + 0.5f * Ruido.Azar(new vec3(i, 2f, vuelta));
        return new vec3(cos(a) * r, -0.95f + 0.15f * Ruido.Azar(new vec3(i, 3f, vuelta)), sin(a) * r);
    }

    // Un campo sin entradas ni salidas: el aire gira, pero nunca se acumula en un punto.
    private vec3 Campo(vec3 p)
    {
        vec3 q = p * 1.7f + new vec3(0f, -Ajustes.Time * 0.25f, 0f);
        float e = 0.12f;
        float a1 = Ruido.Suave(q + new vec3(0f, e, 0f)) - Ruido.Suave(q - new vec3(0f, e, 0f));
        float a2 = Ruido.Suave(q + new vec3(0f, 0f, e)) - Ruido.Suave(q - new vec3(0f, 0f, e));
        float a3 = Ruido.Suave(q + new vec3(e, 0f, 0f)) - Ruido.Suave(q - new vec3(e, 0f, 0f));
        return new vec3(a1 - a2, a2 - a3, a3 - a1) / (2f * e);
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        int i = (int)id.X;
        Particula p = Particulas[i];
        vec3 lugar = new vec3(p.Lugar.X, p.Lugar.Y, p.Lugar.Z);
        vec3 velocidad = new vec3(p.Velocidad.X, p.Velocidad.Y, p.Velocidad.Z);
        float vida = p.Lugar.W;
        float azar = Ruido.Azar(new vec3(i, 7f, 3f));
        float dt = min(Ajustes.DeltaTime, 0.033f);

        if (vida <= 0f)
        {
            // Terminó su vida: vuelve a nacer en otro lugar del anillo.
            float vuelta = floor(Ajustes.Time * 10f);
            lugar = Nacer(i, vuelta);
            velocidad = new vec3(0f);
            vida = 1f;
            if (p.Velocidad.W == 0f)
            {
                // El buffer empieza a cero. La primera vez se reparten por toda la altura, cada una con su vida.
                vida = Ruido.Azar(new vec3(i, 9f, 5f));
                lugar = lugar + new vec3(0f, (1f - vida) * 1.8f, 0f);
            }
        }

        // Cada altura tiene su radio: ancho abajo, estrecho en el centro y abierto arriba.
        float radio = length(new vec2(lugar.X, lugar.Z)) + 0.0001f;
        float buscado = 0.28f + 0.75f * lugar.Y * lugar.Y + 0.22f * azar;
        vec3 fuera = new vec3(lugar.X, 0f, lugar.Z) / radio;
        vec3 lado = new vec3(-fuera.Z, 0f, fuera.X);

        vec3 buscada = lado * (0.55f / (radio + 0.2f)) + fuera * ((buscado - radio) * 3f) + new vec3(0f, 0.55f + azar * 0.5f, 0f);
        buscada = buscada * Ajustes.Fuerza + Campo(lugar) * Ajustes.Remolino;

        // Se acerca a la velocidad buscada. Con exp, el resultado no depende de los fotogramas por segundo.
        velocidad = mix(buscada, velocidad, exp(-Ajustes.Freno * dt));
        lugar += velocidad * dt;
        vida -= dt * (0.3f + 0.35f * Ruido.Azar(new vec3(i, 4f, 8f)));

        p.Lugar = new vec4(lugar, vida);
        p.Velocidad = new vec4(velocidad, azar + 0.001f);
        Particulas[i] = p;
    }
}
```

## Dibujarlas sin modelo

Cada partícula es un rectángulo de seis vértices. No hay ningún buffer de vértices. El método ⟦Vertex⟧ recibe dos números: qué vértice es y **qué copia**. Con el número de copia lee su partícula, y con el de vértice sabe qué esquina es.

```csharp title="DibujarParticulas.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesDibujar
{
    public float Tamano;     // ui: 0.002..0.06 default 0.0065
    public float Estela;     // ui: 0..0.2 default 0.035
}

public struct PixelParticula
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Lado;
    [location(1)] public vec3 Tono;
}

public struct PixelParticulaIn
{
    [location(0)] public vec2 Lado;
    [location(1)] public vec3 Tono;
}

// Sin modelo: seis vértices por partícula. La posición se lee del buffer que escribió el compute.
public class DibujarParticulas : Escena
{
    [uniform, layout(0, 1)] protected AjustesDibujar Ajustes;
    [buffer, layout(0, 2)] protected ImmutableArray<Particula> Particulas;

    [ShaderStage(Stage.Vertex)]
    public PixelParticula Vertex([gl_VertexIndex] int vertice, [gl_InstanceIndex] int cual)
    {
        Particula p = Particulas[cual];
        float x = vertice == 1 || vertice == 2 || vertice == 4 ? 1f : -1f;
        float y = vertice == 2 || vertice == 4 || vertice == 5 ? 1f : -1f;

        vec3 lugar = new vec3(p.Lugar.X, p.Lugar.Y, p.Lugar.Z);
        vec3 velocidad = new vec3(p.Velocidad.X, p.Velocidad.Y, p.Velocidad.Z);
        float vida = p.Lugar.W;
        float tamano = Ajustes.Tamano * smoothstep(0f, 0.25f, vida) * (1f - smoothstep(0.9f, 1f, vida)) * (0.5f + p.Velocidad.W);

        // El rectángulo se alarga en la dirección en la que se mueve la partícula y siempre mira a la cámara.
        vec3 avance = normalize(velocidad + new vec3(0f, 0.0001f, 0f));
        vec3 ancho = normalize(cross(avance, HaciaLaCamara(lugar)));
        vec3 punto = lugar + ancho * (x * tamano) + avance * (y * (tamano + length(velocidad) * Ajustes.Estela));

        PixelParticula o;
        o.Pantalla = Datos.ViewProjection * new vec4(punto, 1f);
        o.Lado = new vec2(x, y);
        o.Tono = mix(new vec3(1f, 0.16f, 0.35f), new vec3(0.25f, 0.65f, 1f), smoothstep(-0.7f, 0.9f, lugar.Y)) * (0.4f + 0.8f * p.Velocidad.W);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelParticulaIn pixel)
    {
        float r = clamp(1f - dot(pixel.Lado, pixel.Lado), 0f, 1f);
        return new vec4(pixel.Tono * (r * r * 0.4f) + new vec3(r * r * r * r * 0.12f), 1f);
    }
}
```

El rectángulo se alarga en la dirección del movimiento. Por eso las partículas rápidas se ven como líneas y las lentas como puntos. El ancho se calcula con `cross` entre el movimiento y la dirección de la cámara, para que siempre se vea de frente.

![El remolino: veinte mil partículas, dos shaders y ningún dato enviado desde el procesador](../../assets/expert/particulas.jpg)

## Míralo

1. Elige `MoverParticulas`. En **Buffers**, pon `20000` en `Particulas`. En **Drawing**, pon **Compute groups** en `313`, `1` y `1`, la cuenta del capítulo anterior.
2. Añade `DibujarParticulas` con **Vertices** en `6`, **Instances** en `20000`, **Blending** en **Add** y sin **Depth test**.
3. Pulsa reproducir y mueve `Fuerza`, `Remolino` y `Freno`.
4. Cambia `313` por `100`. Solo se mueven las primeras 6400.

![Configurar el buffer, las instancias y mover los valores](../../assets/expert/es/see-particles.mp4)

## En un juego

- **Ataques:** cambia la velocidad buscada y tienes una explosión, un anillo o un rayo. El resto del código es igual.
- **Lluvia y nieve:** la partícula que sale de la vista de la cámara vuelve a entrar por el otro lado.
- **Golpes contra el suelo:** compara la altura de la partícula con la profundidad de la escena.

Un límite que conviene conocer: los datos están en la GPU. Si tu juego necesita saber en C# dónde está cada partícula, traerlos de vuelta tarda varias imágenes. Para algo que hace daño al jugador, calcula esa parte en el procesador.

## Retos

1. Haz que las partículas huyan de un punto que se mueve.
2. Convierte el remolino en una esfera. ¿Qué parte de la velocidad buscada cambias?
3. Haz que nazcan sobre la superficie de un modelo. ¿Qué buffer necesitarías leer?

## Explícalo tú

Explica por qué dos hilos nunca se molestan en este compute, y qué pasaría si cada partícula necesitara mirar a las demás.
