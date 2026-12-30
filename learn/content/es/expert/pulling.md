---
title: Leer la geometría de un buffer
summary: El vértice decide qué dato leer y de dónde. A esto se le llama vertex pulling.
order: 19
---

**El problema:** quieres una tela que se mueve, un terreno que cambia o la estela de una espada. La forma es distinta en cada imagen. Un modelo guardado en un archivo no sirve.

## La idea

Normalmente, el juego le dice a la GPU cómo están guardados los vértices, y ella entrega cada uno al método ⟦Vertex⟧ ya leído. Tu shader **recibe**.

Aquí es al revés. ⟦Vertex⟧ solo recibe un número, calcula qué dato necesita y **va a buscarlo** a un buffer. A eso se le llama **vertex pulling**. Ya lo hiciste con las partículas: cada una leía su casilla.

¿Qué ganas?

- Un compute puede escribir ese buffer. La geometría nace y se queda en la GPU.
- Un vértice puede leer **más de un dato**, por ejemplo el punto anterior y el siguiente.
- Tú decides cómo guardar los datos, y puedes guardarlos más pequeños.

## De un número a un punto

La tela tiene `128 × 128` puntos. Entre ellos hay `127 × 127` cuadros, y cada cuadro son dos triángulos: seis vértices.

**¿Qué necesito?** Saber, con el número de vértice, qué punto de la tela me toca.

**¿Y para eso?** Tres divisiones, siempre las mismas:

| Pregunta | Cuenta | Con el vértice 1000 |
| --- | --- | --- |
| ¿En qué cuadro estoy? | `vertice / 6` | 166 |
| ¿Qué esquina soy? | Lo que sobra de esa división | 4 |
| ¿En qué fila está el cuadro? | `cuadro / 127` | 1 |
| ¿En qué columna? | Lo que sobra de esa división | 39 |

La esquina `4` está un punto a la derecha y uno más abajo, así que el vértice lee el punto `(40, 2)`. Las divisiones son entre números enteros, y por eso el resultado no tiene decimales.

Un punto interior lo leen seis vértices distintos, pero está guardado **una sola vez**.

## Guardar menos

Cada punto necesita posición y normal: seis números. Con un pequeño cálculo caben en cuatro.

**Primero, la normal.** Siempre mide 1. Si conoces `X` y `Z`, puedes calcular `Y`: es la raíz de lo que falta para llegar a 1. Solo hay que guardar dos.

**Después, dos números en uno.** Una normal no necesita mucha precisión: 4096 valores por eje son suficientes.

| | Primero | Segundo | Guardado |
| --- | --- | --- | --- |
| Valor de 0 a 1 | 0.5 | 0.25 | |
| × 4095, redondeado | 2048 | 1024 | |
| Primero × 4096 + segundo | | | 8389632 |

Para recuperarlos, se divide entre 4096: la parte entera es el primero y lo que sobra es el segundo. Funciona porque un `float` guarda exactos todos los números enteros hasta unos 16 millones.

¿Merece la pena? De 24 bytes por punto a 16 hay un tercio menos de memoria que leer. Y leer memoria es lo lento.

## El shader

Crea `Manto.cs`:

```csharp title="Manto.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// Un punto de la tela en 16 bytes. La normal cabe en un solo número.
public struct PuntoManto
{
    public vec4 Dato;    // xyz: posición, w: la normal empaquetada
}

public static class Empacar
{
    // Dos números entre 0 y 1 dentro de uno: el primero en la parte alta y el segundo en la baja.
    public static float Juntar(vec2 v)
    {
        vec2 q = floor(clamp(v, new vec2(0f), new vec2(1f)) * 4095f + 0.5f);
        return q.X * 4096f + q.Y;
    }

    public static vec2 Separar(float f)
    {
        float alto = floor(f / 4096f);
        return new vec2(alto, f - alto * 4096f) / 4095f;
    }
}

public struct AjustesTejer
{
    public float Time;
    public float Altura;    // ui: 0..1 default 0.5
}

// Escribe los 128 x 128 puntos de una tela que se mueve.
public class TejerManto
{
    [uniform, layout(0, 0)] protected AjustesTejer Ajustes;
    [buffer, layout(0, 1)] protected PuntoManto[] Puntos;

    private float Alto(float x, float z)
    {
        float t = Ajustes.Time;
        float grande = sin(x * 2.1f + t * 0.8f) * cos(z * 1.7f - t * 0.6f);
        return Ajustes.Altura * (grande * 0.5f + Ruido.Capas(new vec3(x * 1.6f, z * 1.6f - t * 0.35f, t * 0.12f), 3) - 0.5f);
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        float x = (id.X / 127f - 0.5f) * 4.4f;
        float z = (id.Y / 127f - 0.5f) * 4.4f;
        float y = Alto(x, z);

        // Cuánto sube al avanzar un poco: con eso sale la normal.
        float e = 0.03f;
        vec3 n = normalize(new vec3(y - Alto(x + e, z), e, y - Alto(x, z + e)));

        PuntoManto p;
        p.Dato = new vec4(x, y, z, Empacar.Juntar(new vec2(n.X, n.Z) * 0.5f + 0.5f));
        Puntos[(int)id.Y * 128 + (int)id.X] = p;
    }
}

// No recibe modelo. Cada vértice calcula qué punto le toca y lo lee del buffer.
public class Manto : Escena
{
    [buffer, layout(0, 1)] protected ImmutableArray<PuntoManto> Puntos;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int vertice)
    {
        int cuadro = vertice / 6;
        int esquina = vertice - cuadro * 6;
        int fila = cuadro / 127;
        int columna = cuadro - fila * 127;
        columna += esquina == 1 || esquina == 2 || esquina == 4 ? 1 : 0;
        fila += esquina == 2 || esquina == 4 || esquina == 5 ? 1 : 0;

        vec4 dato = Puntos[fila * 128 + columna].Dato;
        vec2 n = Empacar.Separar(dato.W) * 2f - 1f;

        Pixel pixel;
        pixel.Punto = new vec3(dato.X, dato.Y, dato.Z);
        pixel.Pantalla = Datos.ViewProjection * new vec4(pixel.Punto, 1f);
        pixel.Normal = new vec3(n.X, sqrt(max(1f - dot(n, n), 0f)), n.Y);
        pixel.Uv = new vec2(columna, fila) / 127f;
        pixel.Local = pixel.Punto;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        n = n * sign(dot(n, v));
        float nv = max(dot(n, v), 0f);
        float luz = max(dot(n, HaciaLaLuz()), 0f);

        // Seda: brilla más cuando se mira de lado, y su color cambia a lo ancho.
        float seda = pow(1f - nv, 3f);
        vec3 tono = mix(new vec3(0.3f, 0.012f, 0.07f), new vec3(0.05f, 0.02f, 0.32f), smoothstep(0.2f, 0.8f, pixel.Uv.X));
        vec3 color = tono * (luz * 0.9f + 0.08f) + seda * new vec3(0.6f, 0.14f, 0.3f);
        color += pow(max(dot(n, normalize(v + HaciaLaLuz())), 0f), 60f) * new vec3(1f, 0.8f, 0.6f) * 1.4f;

        // Hilos de oro cada cierta distancia, siempre del mismo grosor.
        vec2 q = pixel.Uv * 24f;
        vec2 hilo = abs(fract(q - 0.5f) - 0.5f) / fwidth(q);
        color += (1f - clamp(min(hilo.X, hilo.Y), 0f, 1f)) * new vec3(1f, 0.7f, 0.3f) * (0.08f + luz * 0.35f);
        return new vec4(Color.APantalla(color), 1f);
    }
}
```

`TejerManto` calcula la normal comparando la altura con la de dos puntos cercanos. `Manto` dibuja los hilos dorados con `fwidth`, como en el capítulo 4, y por eso miden siempre lo mismo.

![La tela: 16384 puntos calculados y dibujados sin salir de la GPU](../../assets/expert/manto.jpg)

## Míralo

1. Elige `TejerManto`. En **Buffers**, pon `16384` en `Puntos`. Pon **Compute groups** en `16`, `16` y `1`.
2. Añade `Manto` con **Vertices** en `96774`, que es `127 × 127 × 6`, y activa **Depth test**.
3. Pulsa reproducir y mueve `Altura`.
4. Baja los vértices a `30000`. Solo se dibujan las primeras filas.

![Configurar los dos pases y cambiar la altura y los vértices](../../assets/expert/es/see-pulling.mp4)

## En un juego

- **Estela de una espada:** guarda las últimas 32 posiciones del filo. Cada vértice lee dos y forma la cinta.
- **Césped, plumas y pelo:** un punto por brizna; la forma se inventa.
- **Muchos modelos en una sola llamada:** todos los vértices en un buffer enorme, y una tabla que dice dónde empieza cada uno. Es lo que hacen los motores modernos.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| La GPU produce la geometría | Un modelo normal con índices |
| Necesitas leer varios vértices a la vez | Tienes un aparato antiguo sin buffers en ⟦Vertex⟧ |

Con un modelo normal, los índices permiten a la GPU reutilizar vértices ya calculados. Sin índices, como aquí, cada esquina se calcula por separado. En el juego puedes tener las dos cosas: un buffer de índices, y ⟦Vertex⟧ leyendo los datos a mano.

## Retos

1. Convierte la tela en un cilindro. Solo cambia la posición que escribe el compute.
2. Haz una cinta que siga un camino en espiral.
3. Guarda también un color en el dato empaquetado. ¿Cuántos valores por canal te caben?

## Explícalo tú

Explica cómo se pasa del número 1000 al punto `(40, 2)`, con lápiz y papel.
