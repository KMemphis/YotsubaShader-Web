---
title: Dibujar solo lo que se ve
summary: Un compute elige los objetos visibles y escribe cuántos hay que dibujar. La GPU lee ese número y dibuja.
order: 20
---

**El problema:** un campo tiene 16384 briznas de hierba, pero la cámara ve una parte. Las demás también se calculan, y después la GPU las descarta porque quedan fuera de la pantalla. Es trabajo perdido.

Este capítulo une lo que ya sabes: compute, contadores atómicos y vertex pulling.

## La idea

**¿Qué necesito?** Dibujar solo las briznas visibles.

**¿Y para eso?** Una lista con ellas. Ya sabes hacerla: cada hilo comprueba una brizna y, si se ve, pide una casilla con `atomicAdd`.

**¿Y cuántas dibujo?** Aquí está la dificultad. El número lo sabe la **GPU**, porque está en el contador. Pero quien ordena dibujar es el **procesador**. Traer el número de vuelta tarda varias imágenes, y llegaría viejo.

**La solución:** que el procesador no diga el número. Le dice a la GPU: "dibuja, y el número está escrito en este buffer". Eso es un **draw indirecto**.

## El buffer de argumentos

Una llamada de dibujo normal tiene cuatro números. En el draw indirecto son los mismos, guardados en un buffer y en este orden:

| Casilla | Significado | Quién la escribe |
| --- | --- | --- |
| 0 | Vértices por copia | Fijo: 6 |
| 1 | **Cuántas copias** | El compute, con `atomicAdd` |
| 2 | Primer vértice | 0 |
| 3 | Primera copia | 0 |

El contador de la lista **es** la casilla 1. Cuando el compute termina, la llamada ya está preparada.

## ¿Se ve esta brizna?

Multiplica su centro por la matriz de la cámara. El resultado tiene cuatro números, y un punto está dentro de la pantalla si `X` e `Y` están entre `-W` y `W`:

| X | W | ¿Entre -W y W? |
| --- | --- | --- |
| 2 | 5 | Sí: se ve |
| 7 | 5 | No: está a la derecha de la pantalla |

Se añade un **margen**. El centro puede estar fuera mientras la punta de la brizna todavía se ve. Sin margen, la hierba aparecería y desaparecería en los bordes.

La segunda prueba es la distancia: lo que está muy lejos no se dibuja.

## El shader

Son tres pasos. Crea `Culling.cs`:

```csharp title="Culling.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct Copia
{
    public vec4 Lugar;      // xyz: centro, w: tamaño
}

public struct DatosCulling
{
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public float Time;
    public float Alcance;   // ui: 2..40 default 26
    public int Filtrar;     // ui: 0..1 default 1
}

// Primer paso: pone a cero el contador. Es otro compute para que termine antes de que empiece el siguiente.
public class VaciarLista
{
    [buffer, layout(0, 0)] protected uint[] Argumentos;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(1)]
    public void Compute()
    {
        Argumentos[0] = 6u;    // vértices de cada copia
        Argumentos[1] = 0u;    // cuántas copias: lo cuenta el paso siguiente
        Argumentos[2] = 0u;    // primer vértice
        Argumentos[3] = 0u;    // primera copia
    }
}

// Segundo paso: 16384 candidatas. Solo las que la cámara puede ver pasan a la lista.
public class ElegirVisibles
{
    [uniform, layout(0, 0)] protected DatosCulling Datos;
    [buffer, layout(0, 1)] protected uint[] Argumentos;
    [buffer, layout(0, 2)] protected Copia[] Visibles;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        float x = (float)id.X - 64f;
        float z = (float)id.Y - 64f;
        float azar = Ruido.Azar(new vec3(x, 5f, z));
        float alto = 0.25f + 0.9f * azar * azar;
        vec3 centro = new vec3((x + azar * 0.7f) * 0.4f, -1f + alto * 0.5f, (z + fract(azar * 7f) * 0.7f) * 0.4f);

        if (Datos.Filtrar == 1)
        {
            vec4 c = Datos.ViewProjection * new vec4(centro, 1f);
            float margen = alto * 2f;
            bool dentro = c.W > -margen && abs(c.X) < c.W + margen && abs(c.Y) < c.W + margen;
            vec3 camara = new vec3(Datos.CameraPosition.X, Datos.CameraPosition.Y, Datos.CameraPosition.Z);
            if (!dentro || distance(camara, centro) > Datos.Alcance) { return; }
        }

        // atomicAdd devuelve el número que había: cada hilo recibe una casilla distinta.
        uint casilla = atomicAdd(ref Argumentos[1], 1u);
        Copia copia;
        copia.Lugar = new vec4(centro, alto);
        Visibles[(int)casilla] = copia;
    }
}

public struct AjustesHierba
{
    public float Time;
    public float Viento;    // ui: 0..1 default 0.35
}

public struct PixelHierba
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Color;
}

public struct PixelHierbaIn
{
    [location(0)] public vec3 Color;
}

// Tercer paso: dibuja la lista. La forma de cada brizna se inventa con el número de vértice.
public class DibujarVisibles : Escena
{
    [uniform, layout(0, 1)] protected AjustesHierba Ajustes;
    [buffer, layout(0, 2)] protected ImmutableArray<Copia> Visibles;

    [ShaderStage(Stage.Vertex)]
    public PixelHierba Vertex([gl_VertexIndex] int vertice, [gl_InstanceIndex] int cual)
    {
        vec4 l = Visibles[cual].Lugar;

        float x = vertice == 1 || vertice == 2 || vertice == 4 ? 1f : -1f;
        float y = vertice == 2 || vertice == 4 || vertice == 5 ? 1f : 0f;
        float giro = Ruido.Azar(new vec3(l.X * 9f, 2f, l.Z * 9f)) * 6.2832f;
        float viento = sin(Ajustes.Time * 1.6f + l.X * 0.8f + l.Z * 0.5f) * Ajustes.Viento;

        vec3 punto = new vec3(l.X, -1f, l.Z);
        punto += new vec3(cos(giro), 0f, sin(giro)) * (x * 0.035f * (1f - y * 0.85f));
        punto += new vec3(viento * l.W * y * 0.6f, l.W * y, 0.25f * l.W * y * cos(giro));

        PixelHierba o;
        o.Pantalla = Datos.ViewProjection * new vec4(punto, 1f);
        vec3 punta = mix(new vec3(0.15f, 0.75f, 0.55f), new vec3(0.95f, 0.8f, 0.35f), Ruido.Suave(new vec3(l.X * 0.5f, 0f, l.Z * 0.5f)));
        o.Color = mix(new vec3(0.01f, 0.05f, 0.06f), punta, y);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelHierbaIn pixel)
    {
        return new vec4(pow(pixel.Color, new vec3(1f / 2.2f)), 1f);
    }
}
```

1. `VaciarLista` pone el contador a cero. Es un compute aparte para que termine antes.
2. `ElegirVisibles` prueba las 16384 candidatas y llena la lista.
3. `DibujarVisibles` lee la lista con vertex pulling.

![La hierba visible desde la cámara](../../assets/expert/culling.jpg)

## Míralo

En el Shader Viewer también puedes usar el draw indirecto. En **Drawing**, la lista **Indirect draw** dice de qué buffer salen los cuatro números.

1. Elige `VaciarLista`.
2. Añade `ElegirVisibles`, con **Compute groups** en `16`, `16` y `1`, y `16384` en el buffer `Visibles`.
3. Añade `DibujarVisibles`. En **Indirect draw**, elige **Argumentos of VaciarLista**. Los campos **Vertices** e **Instances** desaparecen, porque ahora esos números están en el buffer. Activa también **Depth test**, para que la hierba cercana tape a la lejana.
4. Baja `Alcance`. La hierba lejana desaparece.
5. Pon `Filtrar` en `0` y vuelve a `1`. La imagen es casi igual: lo que cambia es el trabajo.

![Montar los tres pasos y cambiar el alcance](../../assets/expert/es/see-culling.mp4)

Desde la cámara del vídeo, la GPU dibuja estas copias:

| Ajustes | Copias que dibuja |
| --- | --- |
| `Filtrar` en `0` | 16384 |
| `Filtrar` en `1`, `Alcance` en `26` | 3081 |
| `Filtrar` en `1`, `Alcance` en `7` | 240 |

El procesador da siempre la misma orden. Quien cambia el número es el compute. Aquí cada brizna tiene solo 6 vértices y se gana poco tiempo. Con plantas de cientos de triángulos, quitar cuatro de cada cinco copias se nota mucho.

## En tu juego

El orden en C# es este. Los nombres cambian según el motor, pero los pasos son los mismos:

```csharp
Dispatch(vaciarLista, 1, 1, 1);
Barrera(argumentos);
Dispatch(elegirVisibles, 16, 16, 1);
Barrera(argumentos, visibles);
DrawIndirect(dibujarVisibles, argumentos);
```

Al crear el buffer de argumentos hay que indicar que se usará para dibujar. En Vulkan es `IndirectBuffer`, en WebGPU `Indirect` y en Direct3D 12 un estado llamado `IndirectArgument`. Si se te olvida, la llamada da error.

| API | Llamada |
| --- | --- |
| Vulkan | `vkCmdDrawIndirect` |
| Direct3D 11 | `DrawInstancedIndirect` |
| Direct3D 12 | `ExecuteIndirect` |
| Metal | `drawPrimitives` con `indirectBuffer` |
| WebGPU | `drawIndirect` |

Fíjate en que `DibujarVisibles` no sabe cuántas briznas hay. No lo necesita: la GPU ya recibe el número exacto.

También existe el **dispatch indirecto**: un compute decide cuántos grupos lanza el siguiente. Sirve para trabajar solo con las partículas que están vivas.

## Un paso más

- **Objetos tapados.** Guarda la profundidad de la imagen anterior con mipmaps que conserven el valor más lejano. Un objeto que está detrás de ese valor no se ve. Con una sola lectura descartas un edificio entero.
- **Nivel de detalle.** El compute puede repartir los objetos en varias listas: cerca con muchos triángulos, lejos con pocos.

Juntas, estas ideas se llaman **GPU-driven rendering**. Así dibujan los juegos actuales ciudades y bosques enteros.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| Miles de copias de lo mismo | Cincuenta objetos: el procesador los filtra en un momento |
| La GPU es la que sabe cuántos hay | El trabajo está en los pixeles, no en los vértices |

## Retos

1. Haz dos listas: hierba cercana con 6 vértices y lejana con 3.
2. Descarta las briznas dentro de un círculo que se mueve, como si alguien las pisara.
3. Cuenta cuántas pasan y dibújalo como una barra.

## Explícalo tú

Explica por qué el procesador no puede preguntar cuántas briznas se ven y luego dibujarlas.
