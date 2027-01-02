---
title: Exporta y dale vida
summary: Lleva el farol a Yotsuba Shader Hub y enciéndelo con un shader que sabe qué parte es vidrio.
order: 5
part: Fundamentos
---

**El problema:** el farol está terminado, pero vive dentro de Blender. Y aunque lo lleves al visor, para el shader es una lista de triángulos. No sabe cuáles son de metal y cuáles de vidrio.

En este capítulo vas a hacer el camino completo por primera vez: marcar las partes, exportar, escribir el shader y verlo. Lo vas a repetir al final de cada pieza del tutorial.

![El farol en el visor: apagado, a la mitad y encendido](../../assets/blender/lantern-shader.jpg)

## Qué necesita saber el shader

Empieza siempre por el efecto y ve hacia atrás:

- **¿Qué quiero ver?** El vidrio se enciende y el metal no.
- **¿Qué tiene que saber cada pixel?** Si es vidrio o metal. Basta con un número: 1 o 0.
- **¿Dónde guardo ese número?** En cada vértice del modelo.
- **¿Y cómo lo escribo desde Blender?** Pintándolo.

Un modelo puede llevar un color en cada vértice, llamado **Color Attribute** (atributo de color). El shader lo recibe como cuatro números. Nadie te obliga a usarlos como color: aquí, blanco significa «vidrio» y negro significa «metal».

| Pintado | Número que recibe el shader | Significa |
| --- | --- | --- |
| Negro | 0 | Metal |
| Blanco | 1 | Vidrio |

## Marca las partes

Abre `lantern.blend`. Tiene dos objetos: el metal y los vidrios que separaste en el capítulo 3.

1. Elige los vidrios, pulsa `F2` y llámalos `Glass`. Elige el resto y llámalo `Metal`.
2. Con `Metal` elegido, abre el menú que dice **Object Mode**, arriba a la izquierda, y elige **Vertex Paint** (pintar vértices).
3. Arriba aparecen dos colores, negro y blanco. Se usa el primero. Pulsa `Ctrl + X`: todo el objeto queda negro.
4. Vuelve a **Object Mode**, elige `Glass` y entra otra vez en **Vertex Paint**.
5. Pulsa `X` para cambiar un color por el otro, y `Ctrl + X` para llenar los vidrios de blanco.
6. Vuelve a **Object Mode**.

![Pintar el metal de negro y el vidrio de blanco](../../assets/blender/clips/c05-color.mp4)

## Exporta el modelo

El visor abre archivos `.glb`. Un `.glb` guarda en un solo archivo la forma, los colores, las texturas y las animaciones.

1. Abre **File** (archivo), **Export** (exportar) y **glTF 2.0**.
2. A la derecha están las opciones. Marca **Remember Export Settings**: Blender las guarda dentro de tu `.blend` y no tendrás que repetirlas.
3. Abre **Data** y después **Mesh**. Marca **Apply Modifiers**, que vas a necesitar desde el próximo capítulo.
4. Abre **Vertex Colors**. En **Use Vertex Color**, elige **Active**.
5. Escribe `lantern.glb` y pulsa **Export glTF 2.0**.

![Las opciones para exportar](../../assets/blender/clips/c05-export.mp4)

**¿Por qué Active?** Por defecto, Blender exporta el color solo si un material lo usa. El farol todavía no tiene materiales, así que el color se perdería. **Active** lo exporta siempre.

## Prepara el proyecto

El proyecto de shaders sirve para todo el tutorial:

```bash
dotnet new classlib -f net8.0 -n ShadersBlender
```

```bash
cd ShadersBlender
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

Borra `Class1.cs` y añade dos archivos. Son como los de los tutoriales anteriores, con un dato más: `Color`.

`Datos.cs` tiene los datos del modelo y de la escena:

```csharp title="Datos.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

// Lo que llega del modelo, una vez por vértice.
public struct Vertice
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;    // lo que pintaste en Vertex Paint
}

// Lo que sale del método Vertex.
public struct Pixel
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
}

// Lo que recibe el método Fragment: los mismos datos, sin la posición en pantalla.
public struct PixelIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
}

// Los valores que el Shader Viewer rellena en cada fotograma.
public struct DatosEscena
{
    public mat4 World;
    public mat4 InverseWorld;
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public vec4 LightColor;      // ui: color
    public float Time;
}
```

El visor busca cada dato por su nombre. Como el campo se llama `Color`, recibe el color que pintaste.

`Escena.cs` es la base de los shaders que dibujan un modelo:

```csharp title="Escena.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public abstract class Escena
{
    [uniform, layout(0, 0)]
    protected DatosEscena Datos;

    // Lleva un vértice del modelo a la pantalla.
    protected Pixel Colocar(Vertice vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);

        Pixel pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Color = vertice.Color;
        return pixel;
    }

    // Dirección desde un punto hacia la cámara.
    protected vec3 HaciaLaCamara(vec3 punto)
    {
        return normalize(Tres(Datos.CameraPosition) - punto);
    }

    // Dirección desde el modelo hacia la luz.
    protected vec3 HaciaLaLuz()
    {
        return normalize(Tres(Datos.LightDirection));
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // Un número entre 0 y 1.
    protected static float Saturar(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

## Con shaders: enciende el farol

Calcula las dos partes por separado y elige al final. Así cada una se puede pensar sola:

| Parte | Qué se ve | Con qué se calcula |
| --- | --- | --- |
| Metal | Color oscuro, un brillo y un borde azul | La normal, la luz y la cámara |
| Vidrio apagado | Casi negro, con el borde azul | La normal y la cámara |
| Vidrio encendido | Más luz abajo, donde está la llama | La altura del punto y el tiempo |

**¿Cómo hago que tiemble la llama?** Una sola onda se repite y se nota. Suma dos con distinta rapidez: la repetición tarda mucho más en verse.

**¿Y la altura?** El visor centra cada modelo y lo escala para que su lado más largo mida 2. Por eso la altura del farol va de -1 a 1, aunque en Blender mida 34 centímetros. La llama está en -0.4.

Crea `Farol.cs`:

```csharp title="Farol.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesFarol
{
    public float Encendido;    // ui: 0..1 default 1
    public float Temblor;      // ui: 0..1 default 0.35
    public float Borde;        // ui: 0..2 default 0.7
    public vec4 Fuego;         // ui: color default 1,0.52,0.16
}

public class Farol : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesFarol Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 l = HaciaLaLuz();

        // 1. El metal: poca luz de ambiente, la luz de la escena y un brillo.
        float luz = max(dot(n, l), 0f);
        float brillo = pow(max(dot(n, normalize(l + v)), 0f), 40f);
        vec3 bronce = new vec3(0.30f, 0.21f, 0.12f);
        vec3 metal = bronce * (0.18f + luz) + new vec3(1f, 0.85f, 0.6f) * (brillo * 0.5f);

        // 2. El borde: donde la superficie queda de lado, se ve la luz de la noche.
        float borde = pow(1f - max(dot(n, v), 0f), 3f);
        metal += new vec3(0.25f, 0.4f, 0.8f) * (borde * Ajustes.Borde);

        // 3. El vidrio: la llama está abajo, así que la luz baja con la altura.
        float llama = 1f + (sin(Datos.Time * 9f) * 0.6f + sin(Datos.Time * 23f) * 0.4f) * Ajustes.Temblor * 0.3f;
        float altura = pixel.Punto.Y + 0.4f;
        float cerca = exp(altura * altura * -3.5f);
        vec3 apagado = new vec3(0.05f, 0.07f, 0.09f) + new vec3(0.25f, 0.4f, 0.8f) * (borde * 0.6f);
        vec3 vidrio = apagado + Tres(Ajustes.Fuego) * (cerca * llama * Ajustes.Encendido * 1.7f);

        // 4. Lo que pintaste en Blender elige: 0 es metal y 1 es vidrio.
        return new vec4(mix(metal, vidrio, pixel.Color.X), 1f);
    }
}
```

La línea importante es la última. `mix` recibe el metal, el vidrio y el número que pintaste. Con 0 da el metal, y con 1 da el vidrio.

## Míralo

1. Abre la carpeta `ShadersBlender` en el Shader Viewer y elige **Farol**.
2. Arrastra `lantern.glb` encima de la imagen.
3. Mueve `Encendido` de 0 a 1. El vidrio se apaga y se enciende, y el metal no cambia.
4. Sube `Temblor`. Mira la parte de abajo del vidrio.
5. Pon `Borde` en 0. El techo se confunde con el fondo. Súbelo otra vez.
6. Cambia el color de `Fuego` a verde o azul.

![El farol en el Shader Viewer](../../assets/blender/es/see-lantern.mp4)

Si el farol entero brilla, el color no llegó. Vuelve a exportar y revisa **Use Vertex Color**.

## Qué has conseguido

El mismo farol sirve ahora para muchas cosas sin volver a Blender. Un juego puede encenderlo cuando se hace de noche, apagarlo con el viento o cambiar su color si hay magia cerca. Son solo números.

Esa es la razón para aprender las dos cosas: **la forma se hace una vez, y el shader la usa de mil maneras**. Pero solo si el modelo trae los datos.

## Retos

1. Pinta también de blanco la pieza de arriba del techo. ¿Qué pasa si la pintas de gris?
2. El color tiene cuatro números y has usado uno. Usa el verde para marcar la base, y haz que el shader la cubra de nieve.
3. Haz que el farol se encienda poco a poco cada tres segundos usando `Time`.

## Archivos

- [lantern-colors.blend](/assets/blender/files/lantern-colors.blend): el farol con las partes pintadas.
- [lantern.glb](/assets/blender/files/lantern.glb): el modelo exportado.

## Explícalo tú

Quieres una puerta con runas que brillan. Di qué pintarías en Blender y qué haría el shader con ese número.
