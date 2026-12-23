---
title: "Shader 5: una foto bajo el agua"
summary: Cómo leer una imagen desde el shader y modificarla.
order: 16
---

> [!SCENE] intro

Los cuatro shaders anteriores inventaban el color de cada píxel con cuentas. En este último, el color sale de una imagen: una foto. Y como el color pasa por tu función antes de llegar a la pantalla, puedes hacerle lo que quieras.

Vas a tomar esta foto:

![Un pez payaso naranja y blanco entre los tentáculos de una anémona](../../assets/get-started/pez.jpg)

y vas a hacer que se vea así, ondulando como si la miraras a través del agua:

![La misma foto con tono azulado, los bordes oscurecidos y las formas ligeramente onduladas](../../assets/get-started/agua-1.png)

En este shader se junta todo lo que ya sabes: `Uv`, funciones propias, `sin`, `mix` y el uniform del tiempo. Lo único nuevo es leer la imagen.

> [!SCENE] texture

## Una imagen dentro de un shader: la textura

A una imagen que usa un shader se le llama **textura**. Se declara igual que el uniform del capítulo anterior, como un campo de la clase con su dirección:

```csharp
[layout(0, 1)]
public sampler2D Foto;
```

- `sampler2D` es el tipo. Significa "una imagen en 2D que puedo leer". Está en `YotsubaShader.GlslSyntax.Resources.Types`.
- `layout(0, 1)` es su dirección: grupo 0, número 1. El número 0 ya lo ocupa el reloj, y dos datos no pueden tener la misma dirección.

Tu programa es quien carga la foto y la deja en esa dirección, igual que hacía con el reloj.

> [!SCENE] read

## Leer un color de la foto

Para leer la textura se usa la función `texture`. Le das la textura y un punto, y te devuelve el color que hay en ese punto:

```csharp
vec4 foto = texture(Foto, new vec2(u, v));
```

El punto se da con dos números de `0` a `1`. `(0, 0)` es la esquina de arriba a la izquierda de la foto y `(1, 1)` la de abajo a la derecha. Son las mismas coordenadas que usa `Uv`.

Por eso, si a cada píxel le das el color de la foto en su propio `Uv`, la foto aparece en pantalla tal cual, sin cambios:

```csharp
vec4 foto = texture(Foto, new vec2(pixel.Uv.X, pixel.Uv.Y));
```

`texture` no está en la clase `Math`, sino en otra llamada `Intrinsic`, donde están las funciones que hablan con el hardware. Se usa con otro `using static`:

```csharp
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
```

> [!SCENE] trick

## Leer desde un punto desplazado

Todo el efecto se basa en que no estás obligado a leer la foto justo en el `Uv` del píxel. Puedes leerla **un poco al lado**.

Si todos los píxeles leyeran un poco a la derecha, la foto entera se vería desplazada. Pero si cada píxel se desvía una cantidad distinta, la foto se deforma. Y si esa cantidad sigue una ola, la foto se ondula:

```csharp
float u = pixel.Uv.X + sin(pixel.Uv.Y * 25f + t * 2f) * 0.012f;
float v = pixel.Uv.Y + sin(pixel.Uv.X * 20f + t * 1.5f) * 0.012f;

vec4 foto = texture(Foto, new vec2(u, v));
```

Mira la primera línea por partes:

- `pixel.Uv.X` es el punto donde le tocaría leer al píxel.
- `sin(pixel.Uv.Y * 25f + t * 2f)` es una ola que depende de la altura del píxel. Cada fila de píxeles recibe un valor distinto, entre `-1` y `1`.
- `* 0.012f` hace la ola muy pequeña. El desvío máximo es un 1,2 % del ancho de la foto. Con más, la imagen se rompe; con menos, no se nota.
- `+ t * 2f` es lo mismo que en el capítulo anterior: al sumar el tiempo, la ola avanza.

La segunda línea hace lo mismo para la altura, con otros números para que las dos olas no vayan a la par.

![La foto del pez con los contornos ondulados, sin cambio de color](../../assets/get-started/agua-ondas.png)

La foto no se movió. Lo que cambió es de qué punto lee cada píxel.

> [!SCENE] tint

## Teñir de azul

Debajo del agua todo se ve azulado, porque el agua apaga el rojo. Vamos a hacer lo mismo: bajar mucho el rojo, un poco el verde, y dejar el azul.

```csharp
vec3 original = new vec3(foto.X, foto.Y, foto.Z);
vec3 azulMar = new vec3(foto.X * 0.2f, foto.Y * 0.7f, foto.Z * 1f + 0.1f);
vec3 color = mix(original, azulMar, 0.6f);
```

`foto.X`, `foto.Y` y `foto.Z` son el rojo, el verde y el azul del color que leíste. `azulMar` es ese mismo color con el rojo al 20 % y el verde al 70 %.

El `mix` final se queda con un 60 % de la versión azul y un 40 % de la original. Así el pez sigue siendo naranja, pero apagado. Si quieres el agua más profunda, sube el `0.6f`.

> [!SCENE] vignette

## Oscurecer los bordes

El último toque es oscurecer las esquinas, como en una foto antigua. A eso se le llama viñeta, y es otra vez la distancia al centro:

```csharp
public static float Vineta(float u, float v)
{
    float x = u * 2f - 1f;
    float y = v * 2f - 1f;
    float distancia = sqrt(x * x + y * y);
    return 1f - smoothstep(0.5f, 1.4f, distancia);
}
```

Aquí aparece una función nueva, `smoothstep(inicio, fin, valor)`. Devuelve `0` si el valor está por debajo de `inicio`, `1` si está por encima de `fin`, y entre medias sube de `0` a `1` con suavidad. Sirve para hacer transiciones sin cortes bruscos.

En este caso: hasta una distancia de `0.5` del centro devuelve `0`, y de ahí hasta `1.4` va subiendo. Como queremos lo contrario (luz en el centro, sombra en los bordes), le damos la vuelta con `1f - ...`.

![Un círculo blanco en el centro que se oscurece hacia las esquinas](../../assets/get-started/vineta.png)

Esa imagen es la viñeta sola: blanco es `1` y negro es `0`. Al multiplicar el color de la foto por ese número, el centro se queda igual y los bordes se oscurecen:

```csharp
float sombra = Vineta(pixel.Uv.X, pixel.Uv.Y);

return new vec4(color.X * sombra, color.Y * sombra, color.Z * sombra, 1f);
```

Multiplicar un color por un número entre `0` y `1` es la forma de oscurecerlo.

## El shader completo

```csharp title="MisShaders/BajoElAgua.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace MisShaders;

public class BajoElAgua
{
    [uniform, layout(0, 0)]
    public Reloj Tiempo;

    [layout(0, 1)]
    public sampler2D Foto;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{vertexType}} vertice)
    {
        Pixel pixel;
        pixel.Posicion = new vec4(vertice.{{pos}}.X, vertice.{{pos}}.Y, 0f, 1f);
        pixel.Uv = vertice.{{uv}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float t = Tiempo.Segundos;

        float u = pixel.Uv.X + sin(pixel.Uv.Y * 25f + t * 2f) * 0.012f;
        float v = pixel.Uv.Y + sin(pixel.Uv.X * 20f + t * 1.5f) * 0.012f;

        vec4 foto = texture(Foto, new vec2(u, v));

        vec3 original = new vec3(foto.X, foto.Y, foto.Z);
        vec3 azulMar = new vec3(foto.X * 0.2f, foto.Y * 0.7f, foto.Z * 1f + 0.1f);
        vec3 color = mix(original, azulMar, 0.6f);

        float sombra = Vineta(pixel.Uv.X, pixel.Uv.Y);

        return new vec4(color.X * sombra, color.Y * sombra, color.Z * sombra, 1f);
    }

    public static float Vineta(float u, float v)
    {
        float x = u * 2f - 1f;
        float y = v * 2f - 1f;
        float distancia = sqrt(x * x + y * y);
        return 1f - smoothstep(0.5f, 1.4f, distancia);
    }
}
```

> [!SCENE] shared

El `struct Reloj` no se vuelve a declarar: es el de `Plasma.cs`. Dos shaders pueden compartir el mismo `struct` de datos, y tu programa puede mandarles el mismo reloj a los dos.

:::godot
## Darle la foto a Godot

Un shader no puede abrir archivos por sí solo: tu escena le entrega la imagen. El script del visor ya tiene un espacio para eso, la propiedad `foto` (en C#, `Foto`). Envía la imagen a la textura `Foto` del shader justo después de cargarlo.

1. Copia `pez.jpg` en `GodotGame/` y deja que Godot lo importe.
2. Abre `visor.tscn`, selecciona la raíz `Visor` y escribe `BajoElAgua` en **Nombre Shader**.
3. Arrastra `pez.jpg` desde el panel FileSystem a la propiedad **Foto** del Inspector.

Pulsa **Play Scene** (`Cmd/Ctrl+R`): aparece el pez payaso ondulando, con tono azul y bordes oscuros, igual que en las demás rutas.

:::godot
![Godot al pulsar Play: la ventana del juego muestra el pez con ondas, tono azul y bordes oscuros](../../assets/get-started/godot/es/pez.gif)
:::

## Un extra para Godot: toda la escena 3D bajo el agua

Al shader le da igual de dónde viene la imagen. En Godot una imagen también puede ser **lo que ve una cámara**. Vas a dibujar un fondo marino en 3D y a usar ese dibujo como `Foto`, de modo que el efecto de agua cubra una escena completa.

> [!NOTE]
> Esta escena es **temporal**, solo para lucirte. Cuando termines le vuelves a dar el pez payaso a `BajoElAgua` y el tutorial sigue como en las demás rutas.

Los modelos son del [Pirate Kit de Kenney](https://kenney.nl/assets/pirate-kit), licencia CC0 (dominio público). Descárgalo y copia estos archivos de `Models/GLB format/` a `GodotGame/kenney/`: `ship-wreck.glb`, `patch-sand.glb`, `rocks-sand-a.glb`, `rocks-sand-b.glb`, `chest.glb`, `barrel.glb`, `crate-bottles.glb`, `cannon.glb`. Copia también `Textures/colormap.png`, junto a ellos, porque los modelos lo usan para sus colores. Después usa **Project → Reload Current Project** para que Godot los importe.

Abre `visor.tscn`, guárdala como `bajo_el_agua.tscn` (**Scene → Save Scene As…**) y añade estos nodos como hijos de `Visor`:

- **`SubViewport`**: una pantalla pequeña e invisible donde se dibuja la escena 3D. En el Inspector pon **Size** en `1152 × 648`, **Render Target → Update Mode** en `Always` y activa **Own World 3D**. Esto último es importante: le da su propio mundo al SubViewport, así la cámara de `Visor` no ve sus objetos.

Todo lo siguiente va dentro de `SubViewport`:

| Nodo | Tipo | Qué configuras |
| --- | --- | --- |
| `Camera3D` | `Camera3D` | Position `(0, 7.5, 15)`, Rotation X `-25°`, **FOV** `65` |
| `Sol` | `DirectionalLight3D` | Rotation X `-60°`, **Energy** `0.7`, Shadow **Enabled** |
| `Entorno` | `WorldEnvironment` | New Environment: cielo verde azulado oscuro, **Fog** activada con color verde azulado y **Density** `0.006` |
| `Suelo` | `MeshInstance3D` | **Mesh → New PlaneMesh**, tamaño `120 × 120`, Position Y `0.85`, material color arena |
| `Arena0` … `Arena8` | `patch-sand.glb` | Arrastra el archivo desde FileSystem a la escena. Nueve copias en cuadrícula: X `-8, 0, 8` y Z `-4, 2, 8`, Y `-0.1` |
| `Naufragio` | `ship-wreck.glb` | Position `(0.5, 0.3, -1)`, Rotation Y `25°` |
| `RocasA`, `RocasB` | `rocks-sand-a.glb`, `rocks-sand-b.glb` | Posiciones `(-5.5, 0, 3.5)` y `(6, 0, 4)` |
| `Cofre`, `Barril`, `Caja`, `Canon` | `chest.glb`, `barrel.glb`, `crate-bottles.glb`, `cannon.glb` | Repártelos delante del naufragio, entre Z `5` y `6.5` |

![El Inspector del SubViewport: vista previa del fondo marino, tamaño 1152 por 648, Update Mode Always y Own World 3D activado](../../assets/get-started/godot/es/agua-escena.jpg)

Ahora une las dos partes. Selecciona la raíz `Visor` y, en **Foto**, elige **New ViewportTexture**. Godot pregunta qué viewport: elige `SubViewport`. La raíz conserva `BajoElAgua` en **Nombre Shader**.

Pulsa **Play Scene**:

![Un fondo marino con un barco hundido, rocas, un cofre y un barril, con tono azul, bordes oscuros y una ondulación lenta](../../assets/get-started/godot/es/agua.gif)

El naufragio, las rocas y la arena son modelos normales de Godot. Todo lo que ves teñido, ondulando y oscurecido en los bordes es tu shader `BajoElAgua`, que recibió la imagen de la cámara como si fuera una foto.

Para volver al capítulo estándar, abre `visor.tscn`: sigue con `BajoElAgua` y el pez payaso en **Foto**.
:::

:::unity
## En Unity la textura y el sampler se declaran por separado

El plugin de Unity no admite `sampler2D`: si compilas el archivo tal como está, termina con `IR/HLSL texture mismatch`. Haz tres cambios en `MisShaders/BajoElAgua.cs`. Añade estos tres `using`; el paquete `YotsubaShader.HlslSyntax` se instala con `dotnet add MisShaders package YotsubaShader.HlslSyntax`:

```csharp
using YotsubaShader.HlslSyntax.Resources.Types;
using YotsubaShader.HlslSyntax.Types;
using static YotsubaShader.HlslSyntax.Methods.Intrinsic;
```

Sustituye la declaración de `Foto` por una textura y un sampler:

```csharp
[layout(0, 1)]
public Texture2D Foto;

[layout(0, 2)]
public SamplerState sampler_Foto;
```

Y sustituye la línea que leía la textura por esta:

```csharp
float4 foto = Foto.Sample(sampler_Foto, new float2(u, v));
```

El nombre `sampler_Foto` es obligatorio: así Unity aplica a ese sampler los ajustes de la imagen.

## Entregar la foto a Unity

Un shader no puede abrir archivos: el programa le entrega la imagen.

1. Copia `pez.jpg` dentro de `UnityGame/Assets/`.
2. Compila con `yotsuba compile`.
3. Selecciona `Visor`, escribe `BajoElAgua` en **Nombre Shader** y arrastra `pez` desde la ventana Project al campo **Foto**.

Pulsa **Play**. El pez aparece con ondas, tono azul y bordes oscuros:

![Unity en Play: un pez payaso con ondas, tono azul y bordes oscuros](../../assets/get-started/unity/pez.gif)

## Un extra para Unity: una escena 3D con el efecto de agua

La imagen que recibe el shader puede ser **lo que ve una cámara**. Este script construye un fondo marino con figuras básicas de Unity, lo dibuja en una `RenderTexture` y entrega esa textura al visor como foto.

> [!NOTE]
> Es un ejercicio **opcional**. Cuando termines, quita el componente y `BajoElAgua` vuelve a usar el pez.

Crea en Unity el script `Assets/FondoMarino.cs` y escríbelo en Rider:

```csharp title="UnityGame/Assets/FondoMarino.cs"
using UnityEngine;

// Dibuja una escena 3D en una textura y se la entrega al Visor como si fuera la foto.
[RequireComponent(typeof(Visor))]
public class FondoMarino : MonoBehaviour
{
    // La escena se construye lejos, para que la cámara principal no la vea.
    static readonly Vector3 Origen = new(1000f, 0f, 0f);

    void Awake()
    {
        var textura = new RenderTexture(1280, 720, 24);

        var camara = new GameObject("CamaraMarina").AddComponent<Camera>();
        camara.transform.position = Origen + new Vector3(0f, 6f, -13f);
        camara.transform.rotation = Quaternion.Euler(22f, 0f, 0f);
        camara.clearFlags = CameraClearFlags.SolidColor;
        camara.backgroundColor = new Color(0.05f, 0.3f, 0.4f);
        camara.targetTexture = textura;

        var arena = new Color(0.85f, 0.72f, 0.45f);
        var madera = new Color(0.45f, 0.26f, 0.12f);
        var roca = new Color(0.4f, 0.42f, 0.45f);

        Crear(PrimitiveType.Plane, new Vector3(0f, 0f, 4f), new Vector3(5f, 1f, 4f), Vector3.zero, arena);
        // El barco hundido: un casco inclinado y dos mástiles.
        Crear(PrimitiveType.Cube, new Vector3(0f, 1.2f, 3f), new Vector3(7f, 2f, 2.5f), new Vector3(0f, 25f, 12f), madera);
        Crear(PrimitiveType.Cylinder, new Vector3(-1.5f, 3.5f, 3.5f), new Vector3(0.3f, 2.5f, 0.3f), new Vector3(0f, 0f, 18f), madera);
        Crear(PrimitiveType.Cylinder, new Vector3(1.8f, 3f, 2.5f), new Vector3(0.25f, 2f, 0.25f), new Vector3(0f, 0f, -10f), madera);
        // Rocas, un cofre y un barril.
        Crear(PrimitiveType.Sphere, new Vector3(-6f, 0.5f, 1f), new Vector3(3f, 2f, 2.5f), Vector3.zero, roca);
        Crear(PrimitiveType.Sphere, new Vector3(6.5f, 0.4f, 2f), new Vector3(2.5f, 1.6f, 2f), Vector3.zero, roca);
        Crear(PrimitiveType.Cube, new Vector3(2.8f, 0.45f, -1.5f), new Vector3(1.4f, 0.9f, 0.9f), new Vector3(0f, -20f, 0f), new Color(0.75f, 0.55f, 0.1f));
        Crear(PrimitiveType.Cylinder, new Vector3(-3f, 0.7f, -1f), new Vector3(1f, 0.7f, 1f), Vector3.zero, madera);

        GetComponent<Visor>().foto = textura;
    }

    static void Crear(PrimitiveType tipo, Vector3 posicion, Vector3 escala, Vector3 giro, Color color)
    {
        GameObject objeto = GameObject.CreatePrimitive(tipo);
        objeto.transform.position = Origen + posicion;
        objeto.transform.localScale = escala;
        objeto.transform.rotation = Quaternion.Euler(giro);
        objeto.GetComponent<Renderer>().material.color = color;
    }
}
```

Selecciona `Visor`, pulsa **Add Component**, elige **Fondo Marino** y pulsa **Play**:

![Un fondo marino con un barco hundido, rocas, un cofre y un barril, con ondas y tono azul](../../assets/get-started/unity/agua.gif)
:::


:::raylib
## Entregarle la foto al visor

Un shader no puede abrir archivos por sí solo: tu programa le entrega la imagen. El visor del [capítulo del visor](visor.md) ya tiene las líneas para eso: si hay un archivo `pez.png` en la carpeta desde la que lo ejecutas, lo carga como textura y la pone sobre el rectángulo. raylib lee PNG, así que esta es la foto en ese formato:

![La foto del pez payaso en formato PNG](../../assets/get-started/pez.png)

1. Guarda la imagen como `pez.png`, dentro de la carpeta `Tutorial`.
2. Compila y ejecuta:

{{register BajoElAgua}}

Aparece el pez payaso ondulándose, teñido de azul y con los bordes oscuros, exactamente igual que en las otras rutas.

Estas son las dos líneas del visor que importan:

```csharp
Texture2D photo = File.Exists("pez.png") ? Raylib.LoadTexture("pez.png") : default;
// ...
Rlgl.SetTexture(photo.Id);
```

`Rlgl.SetTexture` deja la foto en la unidad de textura 0, que es de donde lee la `Foto` de tu shader (`sampler2D`).
:::

:::silknet
## Entregarle la foto al visor

Un shader no puede abrir archivos por sí solo: tu programa le entrega la imagen. El visor del [capítulo del visor](visor.md) ya tiene las líneas para eso: si hay un archivo `pez.jpg` en la carpeta desde la que lo ejecutas, lo carga, lo sube como textura y lo deja donde lee la `Foto` de tu shader.

1. Guarda la foto del pez payaso del comienzo de este capítulo como `pez.jpg`, dentro de la carpeta `Tutorial`.
2. Compila y ejecuta. WebGPU necesita antes un cambio, que se explica debajo de los comandos:

{{register BajoElAgua}}

Aparece el pez payaso ondulándose, teñido de azul y con los bordes oscuros, exactamente igual que en las otras rutas.

### Dónde cae la foto

El shader dice `[layout(0, 1)]` para `Foto`: grupo 0, número 1. Cada API tiene su propia forma de poner la imagen ahí. Esta es la línea del visor que lo hace:

```csharp tab="OpenGL"
gl.ActiveTexture(TextureUnit.Texture0);
gl.BindTexture(TextureTarget.Texture2D, photo);
```
```csharp tab="OpenGL ES"
gl.ActiveTexture(TextureUnit.Texture0);
gl.BindTexture(TextureTarget.Texture2D, photo);
```
```csharp tab="Vulkan"
bindings[0] = new DescriptorSetLayoutBinding { Binding = 0, DescriptorType = DescriptorType.UniformBuffer, /* ... */ };
bindings[1] = new DescriptorSetLayoutBinding { Binding = 1, DescriptorType = DescriptorType.CombinedImageSampler, /* ... */ };
```
```csharp tab="WebGPU"
layoutEntries[0] = new BindGroupLayoutEntry { Binding = 0, /* uniform block */ };
layoutEntries[1] = new BindGroupLayoutEntry { Binding = 1, /* texture */ };
layoutEntries[2] = new BindGroupLayoutEntry { Binding = 2, /* sampler */ };
```

- En **OpenGL** y **OpenGL ES** el sampler `Foto` lee la unidad de textura 0, así que el visor deja la foto ahí.
- En **Vulkan** el número 1 del set 0 es un `CombinedImageSampler`: la imagen y la forma de leerla van juntas. El número 0 es el reloj.
- En **WebGPU** la imagen y la forma de leerla son **dos recursos distintos**: la textura va en el número 1 y el sampler en el 2.

### WebGPU: la textura y su sampler

Como WebGPU los separa, el shader también tiene que declararlos por separado. En el estilo GLSL, `sampler2D` es un solo campo; en WGSL, son dos. Así que, para WebGPU, reemplaza `MisShaders/BajoElAgua.cs` por esta versión, escrita en el estilo WGSL. El efecto es el mismo, línea por línea; lo que cambia es cómo se declara y se lee `Foto`:

```csharp title="MisShaders/BajoElAgua.cs"
using YotsubaShader.WgslSyntax;
using YotsubaShader.WgslSyntax.Resources;
using YotsubaShader.WgslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.WgslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.WgslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace MisShaders;

public class BajoElAgua
{
    [uniform, @group(0), @binding(0)]
    public Reloj Tiempo;

    [@group(0), @binding(1)]
    public texture_2d<float> Foto;

    [@group(0), @binding(2)]
    public sampler MuestreoFoto;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{vertexType}} vertice)
    {
        Pixel pixel;
        pixel.Posicion = new vec4(vertice.{{pos}}.X, vertice.{{pos}}.Y, 0f, 1f);
        pixel.Uv = vertice.{{uv}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float t = Tiempo.Segundos;

        float u = pixel.Uv.X + sin(pixel.Uv.Y * 25f + t * 2f) * 0.012f;
        float v = pixel.Uv.Y + sin(pixel.Uv.X * 20f + t * 1.5f) * 0.012f;

        vec4<float> foto = textureSample(Foto, MuestreoFoto, new vec2<float>(u, v));

        vec3 original = new vec3(foto.X, foto.Y, foto.Z);
        vec3 azulMar = new vec3(foto.X * 0.2f, foto.Y * 0.7f, foto.Z * 1f + 0.1f);
        vec3 color = mix(original, azulMar, 0.6f);

        float sombra = Vineta(pixel.Uv.X, pixel.Uv.Y);

        return new vec4(color.X * sombra, color.Y * sombra, color.Z * sombra, 1f);
    }

    public static float Vineta(float u, float v)
    {
        float x = u * 2f - 1f;
        float y = v * 2f - 1f;
        float distancia = sqrt(x * x + y * y);
        return 1f - smoothstep(0.5f, 1.4f, distancia);
    }
}
```

Los dos campos nuevos son `texture_2d<float>` (la imagen) y `sampler` (cómo leerla, con filtrado), y `textureSample` recibe los dos. Compílalo y ejecútalo con el comando de WebGPU de arriba.
:::

> [!SCENE] far

## Mira lo lejos que llegaste

Lee el método `Fragment` otra vez. Hace diez líneas de cuentas, y cada una es algo que aprendiste en un capítulo:

| Línea | De dónde viene |
| --- | --- |
| `pixel.Uv.X`, `new vec4(...)` | Shader 1 |
| La función `Vineta` | Shader 2 |
| `sqrt`, `mix` | Shader 3 |
| `Tiempo.Segundos`, `sin(... + t)` | Shader 4 |
| `texture(Foto, ...)` | Este capítulo |

Casi todos los efectos que ves en un juego están hechos con estas mismas piezas: leer una imagen, desviar un poco de dónde se lee, mezclar colores y usar distancias.

> [!SCENE] play

## Juega con él

- Cambia `0.012f` por `0.05f` en las dos líneas. La foto se deforma mucho más.
- Quita el tinte azul devolviendo `original` en lugar de `color`. Te quedas solo con las ondas.
- Convierte la foto a blanco y negro: calcula `float gris = (foto.X + foto.Y + foto.Z) / 3f;` y devuelve `new vec4(gris, gris, gris, 1f)`.

> [!SCENE] learned

## Lo que aprendiste

- Una textura es una imagen que el shader puede leer. Se declara como un campo `sampler2D` con su `[layout(grupo, binding)]`.
- `texture(imagen, punto)` devuelve el color de la imagen en ese punto. El punto va de `0` a `1`, igual que `Uv`.
- Leer la imagen en un punto distinto al que toca es la base de casi todos los efectos de deformación.
- Multiplicar un color por un número lo oscurece. `smoothstep` hace que el paso de un valor a otro sea suave.

Ya terminaste los cinco shaders. Antes de cerrar, el capítulo [Cuando algo sale mal](debugging.md) reúne el método para encontrar errores y las preguntas que casi todo el mundo se hace.

---

Foto del pez payaso: Janderk, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Common_clownfish.jpg), dominio público.
