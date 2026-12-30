---
title: Contar y llenar listas entre miles de hilos
summary: Cuando todos quieren escribir en la misma casilla hace falta una suma que nadie pueda interrumpir.
order: 18
---

**El problema:** quieres saber si una imagen es oscura o clara para ajustar el brillo, como hace el ojo al salir de una cueva. Hay que contar cuántos pixeles hay de cada tono. Miles de hilos van a sumar en las mismas casillas.

**Lo nuevo en este capítulo:** hasta ahora, cada hilo escribía en un lugar diferente. Ahora **todos escriben en el mismo**.

## Por qué falla una suma normal

`cuenta = cuenta + 1` parece una sola acción, pero son tres: leer, sumar y escribir. Mira lo que ocurre con dos hilos a la vez:

| Momento | Hilo A | Hilo B | En la memoria |
| --- | --- | --- | --- |
| 1 | Lee 5 | | 5 |
| 2 | | Lee 5 | 5 |
| 3 | Escribe 6 | | 6 |
| 4 | | Escribe 6 | **6** |

Dos hilos sumaron uno y el resultado subió uno. Se perdió una cuenta. Con miles de hilos se pierden miles.

## La suma atómica

Una operación **atómica** hace los tres pasos sin que nadie pueda meterse en medio:

```csharp
atomicAdd(ref Cajas[caja], 1u);
```

Si dos hilos llegan a la vez, uno espera al otro. El resultado siempre es correcto.

| Operación | Para qué sirve |
| --- | --- |
| Sumar | Contar |
| Mínimo y máximo | Encontrar el valor más pequeño o más grande |
| Intercambiar | Poner un valor y recibir el que había |

Solo funcionan con números **enteros**. Para sumar decimales, multiplícalos antes por 1000, por ejemplo, y divide al final.

## Contar los tonos de una imagen

**¿Qué necesito?** Cuántos pixeles hay de cada tono.

**¿Y para eso?** 64 casillas, una para cada grupo de tonos. A eso se le llama **histograma**.

**¿Qué hace cada hilo?** Lee un pixel, calcula su brillo y suma uno en la casilla que le toca:

| Brillo | × 64 | Casilla |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.5 | 32 | 32 |
| 0.73 | 46.7 | 46 |
| 1 | 64 | 63, porque `clamp` lo limita |

Crea `Histograma.cs`:

```csharp title="Histograma.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// Pone a cero las 64 cajas antes de contar.
public class VaciarCuenta
{
    [buffer, layout(0, 0)] protected uint[] Cajas;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        Cajas[(int)id.X] = 0u;
    }
}

// Un hilo por cada muestra de la imagen, 256 x 256 en total. Todos suman en las mismas 64 cajas.
public class Contar
{
    [buffer, layout(0, 0)] protected uint[] Cajas;
    [layout(0, 1)] protected sampler2D Foto;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        vec2 uv = new vec2(id.X + 0.5f, id.Y + 0.5f) / 256f;
        if (uv.X >= 1f || uv.Y >= 1f) { return; }
        vec4 c = textureLod(Foto, uv, 0f);
        float luz = dot(new vec3(c.X, c.Y, c.Z), new vec3(0.2126f, 0.7152f, 0.0722f));
        int caja = (int)clamp(luz * 64f, 0f, 63f);
        atomicAdd(ref Cajas[caja], 1u);
    }
}

public struct AjustesHistograma
{
    public float Ajustar;    // ui: 0..1 default 0
}

// Dibuja la foto con las 64 barras debajo. Con Ajustar en 1, reparte la luz usando la cuenta.
public class VerHistograma : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesHistograma Ajustes;
    [buffer, layout(0, 2)] protected ImmutableArray<uint> Cajas;
    [layout(0, 3)] protected sampler2D Foto;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        // El tono que deja por debajo al 2 % de los pixeles y el que deja por debajo al 98 %.
        float total = 65536f;
        float suma = 0f;
        float bajo = 0f;
        float alto = 1f;
        float mayor = 1f;
        for (int i = 0; i < 64; i++)
        {
            float cuenta = (float)Cajas[i];
            float antes = suma;
            suma += cuenta;
            mayor = max(mayor, cuenta);
            if (antes < total * 0.02f && suma >= total * 0.02f) { bajo = i / 64f; }
            if (antes < total * 0.98f && suma >= total * 0.98f) { alto = (i + 1f) / 64f; }
        }

        float y = Centrar(pixel.Uv).Y * 0.5f + 0.5f;    // 0 abajo, 1 arriba
        vec4 c = textureLod(Foto, new vec2(pixel.Uv.X, 1f - y), 0f);    // la primera fila de la foto es la de arriba
        vec3 color = new vec3(c.X, c.Y, c.Z);
        vec3 repartida = clamp((color - bajo) / max(alto - bajo, 0.05f), new vec3(0f), new vec3(1f));
        color = mix(color, repartida, Ajustes.Ajustar);

        float lugar = pixel.Uv.X * 64f;
        float barra = (float)Cajas[(int)clamp(floor(lugar), 0f, 63f)] / mayor * 0.3f;
        if (y < 0.33f)
        {
            float dentro = step(0.12f, fract(lugar)) * step(y, barra);
            color = mix(color * 0.12f, new vec3(0.35f, 1f, 0.8f), dentro);
        }
        return new vec4(color, 1f);
    }
}
```

`VaciarCuenta` está separado por la razón del capítulo 15. Si cada hilo de `Contar` pusiera su casilla a cero antes de sumar, borraría lo que otros ya sumaron. Primero se vacía **todo**, después se espera, y después se cuenta.

`VerHistograma` busca dos tonos: el que deja por debajo al 2 % de los pixeles y el que deja por debajo al 98 %. Después estira la imagen para que el primero sea negro y el segundo blanco.

**¿Por qué no usa el más oscuro y el más claro?** Porque un solo pixel blanco, un reflejo por ejemplo, ya estropearía el resultado. El 2 % ignora los casos raros.

![La imagen con su histograma, sin ajustar y con la luz repartida](../../assets/expert/histograma.jpg)

{{wgsl msl: En este estilo, el código usa la función de ⟦GLSL⟧ con el nombre `Atomico`. Añade su paquete con `dotnet add package YotsubaShader.GlslSyntax`. El resultado es el mismo.}}

## Míralo

1. Elige `VaciarCuenta` y pon `64` en el buffer `Cajas`.
2. Añade `Contar`. Pon **Compute groups** en `32`, `32` y `1`, y elige una imagen en `Foto`.
3. Añade `VerHistograma` con la misma imagen. En `Cajas`, elige **Shared with VaciarCuenta**.
4. Sube `Ajustar` hasta `1`.
5. Cambia la imagen en los dos pases y mira cómo cambian las barras.

![Contar los tonos de una imagen y repartir su luz](../../assets/expert/es/see-lists.mp4)

## De contar a llenar una lista

`atomicAdd` hace algo más: **devuelve el número que había antes de sumar**. Parece un detalle, pero es la base de una técnica muy importante.

{{hlsl: En HLSL, ese número llega por el último parámetro, el que lleva `out`.}}

Supón que muchos hilos quieren añadir algo a una lista. Cada uno pregunta: "¿qué casilla me toca?".

```csharp
uint casilla = atomicAdd(ref Cuantos[0], 1u);
Lista[(int)casilla] = lo_mio;
```

| Hilo | El contador valía | Recibe | El contador queda en |
| --- | --- | --- | --- |
| 80 | 0 | casilla 0 | 1 |
| 12 | 1 | casilla 1 | 2 |
| 45 | 2 | casilla 2 | 3 |

Cada hilo recibe un número diferente, así que nunca escriben en el mismo sitio. Al terminar, el contador dice cuántos elementos hay, y la lista no tiene huecos.

El **orden** de la lista no se conoce, y cambia en cada imagen. Si te importa, tienes que guardar también de dónde vino cada elemento.

En el capítulo 20 usarás exactamente esto para dibujar solo la hierba que se ve.

## Lo que cuesta

Una operación atómica hace esperar a los hilos que quieren la misma casilla. Tres consejos:

1. **No la uses si cada hilo tiene su propia casilla.** Una escritura normal es más rápida.
2. **Reparte.** 64 casillas producen menos esperas que una sola.
3. **Cuenta menos.** `Contar` no lee todos los pixeles de la pantalla: con 65536 muestras ya se conoce el brillo.

## Repaso de compute

Has terminado los cinco capítulos. Estas son las preguntas que debes hacerte al escribir uno:

| Pregunta | Decide |
| --- | --- |
| ¿Qué hace un hilo? | El cuerpo del método |
| ¿Cuántos necesito? | El tamaño del grupo y `Dispatch` |
| ¿Dónde escribe cada uno? | Si es siempre un lugar distinto, no hay peligro |
| ¿Lee casillas de otros? | Necesitas dos buffers |
| ¿Varios escriben en la misma? | Necesitas una operación atómica |
| ¿Otro pase usa el resultado? | Necesitas una barrera |

## Retos

1. Encuentra el pixel más brillante con un máximo atómico.
2. Llena una lista con las posiciones de los pixeles muy brillantes y dibuja un destello en cada una.
3. Haz que `Ajustar` cambie poco a poco, para que la luz no salte. ¿Dónde guardas el valor de la imagen anterior?

## Explícalo tú

Explica por qué `cuenta = cuenta + 1` pierde cuentas. Usa la tabla de los dos hilos, pero con tus propios números.
