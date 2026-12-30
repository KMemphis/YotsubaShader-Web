---
title: Grupos de hilos y orden
summary: Por qué los hilos van en grupos, cómo se calcula cuántos lanzar, y cómo asegurarte de que un resultado está listo.
order: 15
---

**El problema:** en el capítulo anterior aparecieron dos números sin explicación: `64` en el shader y `1, 1, 1` en **Compute groups**. Si te equivocas con ellos, una parte del trabajo no se hace, o se hace de más. Vamos a entenderlos.

## Los hilos se lanzan en grupos

La GPU no lanza hilos sueltos. Los lanza en **grupos**, porque su hardware ejecuta muchos a la vez. Por eso hay **dos** números, y cada uno se escribe en un lugar diferente:

| Número | Dónde se escribe | Quién lo cambia |
| --- | --- | --- |
| Cuántos hilos hay en cada grupo | En el shader, encima del método | Queda fijo al compilar |
| Cuántos grupos se lanzan | En tu juego, al llamar a `Dispatch` | Puede cambiar en cada imagen |

El total es la multiplicación:

```text
hilos = hilos por grupo × grupos
```

En el capítulo anterior: `64 × 1 = 64` hilos, uno por barra.

## Cuántos grupos necesito

Es la cuenta que harás siempre. Divide el trabajo entre el tamaño del grupo y **redondea hacia arriba**:

| Trabajo | Hilos por grupo | División | Grupos |
| --- | --- | --- | --- |
| 64 casillas | 64 | 1 | 1 |
| 1000 casillas | 64 | 15.6 | 16 |
| 20000 partículas | 64 | 312.5 | 313 |

¿Por qué hacia arriba? Con 15 grupos tendrías 960 hilos y 40 casillas quedarían sin calcular. Con 16 tienes 1024, y sobran 24. Un hilo que sobra tiene que salir sin hacer nada:

```csharp
if (id.X >= 1000u) { return; }
```

## Tres dimensiones

Una imagen tiene ancho y alto. Sería incómodo tratarla como una lista larga. Por eso los dos números pueden tener dos o tres partes.

Para una imagen de 512 × 320 con grupos de 8 × 8:

| | X | Y |
| --- | --- | --- |
| Tamaño de la imagen | 512 | 320 |
| Hilos por grupo | 8 | 8 |
| Grupos | 64 | 40 |

La llamada es `Dispatch(64, 40, 1)`. Se lanzan 2560 grupos de 64 hilos: 163840 hilos, uno por pixel.

El tercer número sirve para volúmenes. Si no lo usas, vale `1`. Nunca `0`: cero grupos significa no hacer nada.

## Los números de un hilo

Cada hilo puede saber quién es de tres formas:

| Número | Responde a | Ejemplo: hilo del pixel (19, 10) |
| --- | --- | --- |
| Número de grupo | ¿En qué grupo estoy? | 2, 1 |
| Número dentro del grupo | ¿Qué lugar tengo en mi grupo? | 3, 2 |
| Número global | ¿Quién soy entre todos? | 19, 10 |

Los tres están unidos por una cuenta: `global = grupo × tamaño + dentro`. Compruébalo: `2 × 8 + 3 = 19` y `1 × 8 + 2 = 10`.

**Casi siempre usarás solo el global.** Los otros dos sirven para casos especiales, pero conviene verlos una vez.

## Míralos con tus ojos

Este compute pinta en cada casilla su propio número. Usa un buffer de `512 × 320` casillas como si fuera una imagen. Crea primero `Rejilla.cs`:

```csharp title="Rejilla.cs"
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// Un buffer usado como imagen de 512 x 320: una casilla por pixel.
public static class Rejilla
{
    public const int Ancho = 512;
    public const int Alto = 320;

    // Fila a fila: primero toda la fila 0, después toda la fila 1...
    public static int Casilla(int x, int y)
    {
        int cx = clamp(x, 0, Ancho - 1);
        int cy = clamp(y, 0, Alto - 1);
        return cy * Ancho + cx;
    }
}
```

La memoria es una lista, no un cuadro. Para encontrar un pixel hay que saltar las filas completas que tiene encima: `y * ancho + x`. El pixel `(3, 2)` está en la casilla `2 × 512 + 3 = 1027`.

Ahora crea `VerGrupos.cs`:

```csharp title="VerGrupos.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesGrupos
{
    public float Time;
    public int Vista;       // ui: 0..2 default 0
}

// Cada hilo pinta su casilla con sus propios números. Vista 0: el grupo. Vista 1: el lugar dentro del grupo. Vista 2: el orden inventado.
public class VerGrupos
{
    [uniform, layout(0, 0)] protected AjustesGrupos Ajustes;
    [buffer, layout(0, 1)] protected vec4[] Imagen;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_WorkGroupID] uvec3 grupo, [gl_LocalInvocationID] uvec3 dentro, [gl_GlobalInvocationID] uvec3 id)
    {
        float azar = Ruido.Azar(new vec3(grupo.X, grupo.Y, 1f));
        vec3 color = (0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + azar * 6.2832f)) * 0.8f;

        // El primer hilo de cada grupo queda en blanco.
        if (dentro.X == 0u && dentro.Y == 0u) { color = new vec3(1f); }
        if (Ajustes.Vista == 1) { color = new vec3(dentro.X / 7f, dentro.Y / 7f, 0.3f); }
        if (Ajustes.Vista == 2) { color = color * step(fract(azar - Ajustes.Time * 0.4f), 0.35f); }

        Imagen[Rejilla.Casilla((int)id.X, (int)id.Y)] = new vec4(color, 1f);
    }
}

public struct AjustesLupa
{
    public float Aumento;    // ui: 1..12 default 6
}

// Muestra un buffer de colores como imagen, ampliado para distinguir las casillas.
public class VerRejilla : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesLupa Ajustes;
    [buffer, layout(0, 2)] protected ImmutableArray<vec4> Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 p = (Centrar(pixel.Uv) * 0.5f / Ajustes.Aumento + new vec2(0.8f, 0.5f)) * Rejilla.Alto;
        vec4 c = Imagen[Rejilla.Casilla((int)floor(p.X), (int)floor(p.Y))];

        // Fuera de la imagen no hay casillas.
        if (p.X < 0f || p.X >= Rejilla.Ancho) { return new vec4(0f, 0f, 0f, 1f); }

        // Una línea fina entre casillas, cuando son lo bastante grandes.
        vec2 junta = abs(fract(p) - 0.5f);
        float linea = step(max(junta.X, junta.Y), 0.46f + 0.04f * step(Ajustes.Aumento, 3f));
        return new vec4(new vec3(c.X, c.Y, c.Z) * (0.35f + 0.65f * linea), 1f);
    }
}
```

![Un color por grupo, el lugar dentro del grupo, y una ejecución en orden desconocido](../../assets/expert/grupos.jpg)

- **Vista 0.** Cada color es un grupo de 8 × 8 hilos. El blanco es el primer hilo de cada grupo.
- **Vista 1.** El color es el lugar dentro del grupo. Se repite igual en todos, porque cada grupo cuenta desde cero.
- **Vista 2.** Los grupos se encienden en un orden cualquiera.

## Míralo

1. Elige `VerGrupos` y pon **Compute groups** en `64`, `40` y `1`. En **Buffers**, pon `163840` en `Imagen`. Añade `VerRejilla`.
2. Cambia el primer número a `32`. La mitad derecha queda sin calcular.
3. Cambia `Vista` y `Aumento`.

![Cambiar los grupos y las tres vistas](../../assets/expert/es/see-compute-groups.mp4)

## No hay orden

Esta es la idea que más errores evita. **Los hilos no se ejecutan en orden.** El hilo 500 puede terminar antes que el hilo 3. El orden puede cambiar en cada imagen y en cada tarjeta gráfica.

La vista 2 es una simulación para que lo imagines: la GPU real tampoco promete ningún orden.

Por eso este código está mal:

```csharp
Suma[i] = Suma[i - 1] + Valores[i];
```

El hilo `i` necesita el resultado del hilo `i - 1`, que quizá no ha empezado. En un `for` normal funciona, porque una vuelta espera a la anterior. Aquí nadie espera.

La regla: **un hilo solo puede leer lo que ya estaba escrito antes de empezar este `Dispatch`.**

## Cómo esperar

A veces necesitas el resultado de otros hilos. La solución es dividir el trabajo en **dos computes**:

1. El primero escribe todos los resultados.
2. El segundo los lee.

Entre los dos hay que decirle a la GPU: "no empieces el segundo hasta que el primero termine de escribir". Eso es una **barrera**.

- En Vulkan, Direct3D 12 y Metal con recursos sin seguimiento, la barrera la pones tú, entre las dos llamadas.
- En WebGPU, Direct3D 11 y la mayoría de los motores, se pone sola cuando un pase lee lo que otro escribió.
- En el Shader Viewer, cada pase espera al anterior.

Si olvidas una barrera, lo peor es que **a veces funciona**. Falla en otra tarjeta gráfica, o una imagen de cada cien. Si ves un parpadeo que no puedes explicar, busca primero una barrera que falta.

## Qué tamaño de grupo elegir

| Trabajo | Tamaño |
| --- | --- |
| Una lista | `64` |
| Una imagen | `8, 8` |
| Una sola cuenta | `1` |

`64` hilos por grupo funciona bien en casi todas las tarjetas gráficas. Con `1`, la GPU reserva sitio para muchos hilos y usa uno solo: desperdicia casi todo. Úsalo solo cuando de verdad hay una única cuenta que hacer.

En una imagen, `8 × 8` también suma 64, y además los hilos de un grupo leen pixeles vecinos. Esos datos están juntos en la memoria, y ya sabes que eso es rápido.

## Razona antes de seguir

1. Tienes 5000 enemigos y grupos de 64. ¿Cuántos grupos lanzas y cuántos hilos sobran?
2. Una imagen de 1920 × 1080 con grupos de 8 × 8. ¿Qué escribes en `Dispatch`?
3. ¿Por qué el hilo `i` no puede leer lo que está escribiendo el hilo `i + 1`?

Respuestas: 79 grupos y sobran 56 hilos; `240, 135, 1`; porque no se sabe cuál de los dos va primero.

## Retos

1. Pinta un tablero de ajedrez donde cada cuadro sea un grupo.
2. Haz que `VerGrupos` pinte un círculo. Los hilos de fuera deben salir con `return`.

## Explícalo tú

Explica por qué hay dos números, el del shader y el de `Dispatch`, y no uno solo.
