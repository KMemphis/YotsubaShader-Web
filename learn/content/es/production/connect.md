---
title: Lleva los pases a tu motor
summary: Tu programa crea las imágenes, envía los valores y dibuja cada pase. El ataque sale igual que en el Shader Viewer.
order: 23
routes: true
---

> [!SCENE] intro

**El problema:** el ataque funciona en el Shader Viewer, pero tu juego no lleva dentro el visor. Allí elegías un tamaño, conectabas una imagen con otra y movías un control. En tu juego, todo ese trabajo lo hace tu código.

![El ataque, dibujado por tu propio programa](../../assets/production/en-tu-juego.mp4)

En este capítulo escribes ese código para **{{engine}}**. Si usas otro motor, elígelo arriba. La lista de pases es la misma en todos. Solo cambia la parte que habla con el motor.

> [!SCENE] questions

## Qué hacía el visor por ti

**¿Qué necesito?** Que cada shader se dibuje en su orden, con sus datos. **¿Y para eso?** Saber qué es un pase cuando no hay botones.

Un pase es la respuesta a siete preguntas:

| Pregunta | En el visor | En tu juego |
| --- | --- | --- |
| ¿Qué shader? | El nombre de la lista | Un archivo que escribe el compilador |
| ¿Dónde dibuja? | `Draws on` | En una imagen tuya, o en la ventana |
| ¿De qué tamaño es la imagen? | `Resolution` | El número que elijas al crearla |
| ¿Qué guarda cada pixel? | 16 bits por canal | El formato que elijas al crearla |
| ¿Qué imágenes lee? | Los menús de imágenes | Las que llenaron otros pases |
| ¿Qué valores recibe? | Los controles | Números que envías en cada fotograma |
| ¿Qué forma dibuja? | Un triángulo que lo tapa todo | El mismo triángulo |

Si tu código responde a las siete, el pase sale igual. Un motor distinto usa otras palabras, pero las preguntas no cambian.

> [!SCENE] passes

## Los pases que viajan

Estos son los doce pases del ataque, y lo que hay en la imagen de cada uno en el momento del impacto:

![Las imágenes de los doce pases, en el segundo 3.36](../../assets/production/es/pases.jpg)

Fíjate en el pase 0. `Escenario` es una **escena de prueba**: un solo shader que dibuja un patio, ocho columnas y un cristal. Ocupa el lugar de tu juego. Así compruebas los pases sin cargar modelos, y si algo falla sabes que el fallo está en los pases.

Los otros pases le piden dos cosas a esa imagen:

- En el rojo, el verde y el azul, la **luz**, sin convertir a la pantalla.
- En el alfa, la **distancia** hasta la cámara. El cielo guarda 1000.

En el capítulo 26 pondrás ahí tu propia escena. También volverán los pases que dibujan modelos y copias, como `Fragmentos` y `Cenizas`.

> [!SCENE] project

## Descarga el proyecto y ejecútalo

El proyecto completo está en un archivo. Tiene los shaders de este tutorial y el programa que los dibuja. Primero ejecútalo y mira el resultado. Después lee cómo funciona.

**¿Y el dragón?** En este proyecto no aparece. El cristal de la escena de prueba ocupa su lugar, y el ataque ocurre a su alrededor.

:::godot
Hay dos versiones, y las dos dibujan lo mismo. Elige el lenguaje que uses en Godot:

```buttons
{{glsl: [GDScript](/assets/production/game/es/attack-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/es/attack-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/es/attack-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/es/attack-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/es/attack-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/es/attack-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/es/attack-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/es/attack-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/es/attack-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/es/attack-godot-spirv.zip)}}
```
:::
:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/attack-{{route}}-glsl.zip)}}
{{hlsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/attack-{{route}}-hlsl.zip)}}
{{msl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/attack-{{route}}-msl.zip)}}
{{wgsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/attack-{{route}}-wgsl.zip)}}
{{spirv: [Descargar el proyecto para {{engine}}](/assets/production/game/es/attack-{{route}}-spirv.zip)}}
```
:::

:::silknet
Descomprime el archivo. Dentro de la carpeta, este comando compila los shaders y le da a cada uno el método `ToWgsl`. Ese método entrega el shader en WGSL, el lenguaje de WebGPU:

```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target wgsl
```

Y este abre la ventana:

```bash
dotnet run --project Juego
```

La carpeta tiene una solución, `Juego.sln`, con dos proyectos: `Juego` es el programa y `ShadersDelAtaque` son los shaders. Si prefieres un editor como Rider o Visual Studio, ejecuta primero `yotsuba add`. Después abre la solución y pulsa el botón de ejecutar.
:::
:::raylib
Descomprime el archivo. Dentro de la carpeta, este comando compila los shaders y le da a cada uno el método `ToGlsl`. Ese método entrega el shader en GLSL 330, el que usa raylib:

```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target glsl:330
```

Y este abre la ventana:

```bash
dotnet run --project Juego
```

La carpeta tiene una solución, `Juego.sln`, con dos proyectos: `Juego` es el programa y `ShadersDelAtaque` son los shaders. Si prefieres un editor como Rider o Visual Studio, ejecuta primero `yotsuba add`. Después abre la solución y pulsa el botón de ejecutar.
:::
:::xna
Descomprime el archivo. Dentro de la carpeta, este comando compila los shaders y le da a cada uno el método `{{toMethod}}`:

```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target spirv --target {{plugin}}
```
:::
:::monogame
Verás algunos avisos sobre Vulkan. Son de otra versión de MonoGame, DesktopVK. Este proyecto usa DesktopGL.
:::
:::xna

Y este abre la ventana:

```bash
dotnet run --project Juego
```

La carpeta tiene una solución, `Juego.sln`, con dos proyectos: `Juego` es el programa y `ShadersDelAtaque` son los shaders. Si prefieres un editor como Rider o Visual Studio, ejecuta primero `yotsuba add`. Después abre la solución y pulsa el botón de ejecutar.
:::
:::godot
Descomprime el archivo. Desde esa carpeta, este comando compila los shaders dentro del proyecto de Godot:

```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target godot --output ../JuegoGodot/yotsuba_shaders
```

Abre la carpeta `JuegoGodot` con Godot y pulsa **Play** (`F5`).
:::
:::unity
1. En Unity Hub, crea un proyecto con la plantilla **3D (Built-In Render Pipeline)**. Llámalo `JuegoUnity`.
2. Descomprime el archivo. Copia los tres archivos de `JuegoUnity/Assets` en la carpeta `Assets` de tu proyecto, y pon la carpeta `ShadersDelAtaque` al lado de `JuegoUnity`.
3. Desde la carpeta que contiene a las dos, compila los shaders dentro del proyecto:

```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target unity --output ../JuegoUnity/Assets/Resources
```

4. Vuelve a Unity. Selecciona `Main Camera` y arrastra `MiJuego` hasta el Inspector.
5. Pulsa **Play**.
:::

> [!SCENE] keys

Pulsa `Espacio` y verás el ataque entero. Estas son las teclas:

| Tecla | Qué hace |
| --- | --- |
| `Espacio` | Lanza el ataque |
| `P` | Lo para y lo pone en marcha |
| `I` | Va al momento del impacto y se queda ahí |
| Flechas | Avanzan o retroceden 0.05 segundos |
:::unity

> [!NOTE]
> Este código lee el teclado con la clase `Input`. Si Unity avisa de que no está activa, abre **Edit > Project Settings > Player** y elige **Both** en `Active Input Handling`.
:::

> [!SCENE] rows

## ¿Dónde empieza una imagen?

Esta es la causa de casi todas las imágenes que salen al revés. Una imagen es una lista de filas, una detrás de otra. **¿Cuál es la primera?** Depende de quién la guarde:

| Quién | La primera fila es |
| --- | --- |
| Direct3D, Metal, Vulkan y WebGPU | La de arriba |
| OpenGL | La de abajo |

El Shader Viewer se ocupaba de esto. Ahora lo decides tú, y necesitas dos reglas:

1. **Una imagen que lee otro pase.** Lo que escribes con `Uv.Y = 0` se tiene que leer con `Uv.Y = 0`. Si no, cada pase da la vuelta a lo que hizo el anterior.
2. **La ventana.** Lo que está arriba en la escena tiene que salir arriba.

Cada regla necesita un signo. Por eso `Lienzo.cs` tiene dos números nuevos, `Filas` y `Ventana`. Tu programa rellena uno y deja el otro en 0:

| En {{engine}} | `Filas` | `Ventana` |
| --- | --- | --- |
:::silknet godot
| Los pases 0 a 10, que llenan una imagen | 1 | 0 |
| El pase 11, que dibuja en la ventana | 0 | -1 |
:::
:::raylib
| Los pases 0 a 10, que llenan una imagen | 1 | 0 |
| El pase 11, que dibuja en la ventana | 0 | 1 |
:::
:::xna
| Los pases 0 a 10, que llenan una imagen | -1 | 0 |
| El pase 11, que dibuja en la ventana | 0 | 1 |
:::
:::unity
| Los pases 0 a 10, con Direct3D, Metal o Vulkan | -1 | 0 |
| Los pases 0 a 10, con OpenGL | 1 | 0 |
| El pase 11, que dibuja en la ventana | 0 | 1 |
:::

:::unity
Unity te dice en qué caso estás: `SystemInfo.graphicsUVStartsAtTop` es verdadero cuando la primera fila es la de arriba. Si la cámara tiene un destino propio y no la ventana, el pase 11 llena una imagen y usa el signo de las imágenes.
:::
:::silknet
WebGPU pone la altura hacia arriba, y el compilador ya cambia ese signo por ti. Por eso la ventana lleva un -1.
:::

> [!SCENE] other

**¿Y en un motor que no conoces?** Prueba. Si la imagen final está del revés, cambia el signo de `Ventana`. Si el ataque no coincide con la escena, cambia el de `Filas`.

:::monogame kni fna
Hay otro cambio en este archivo. En {{engine}} el shader no puede preguntar qué número de vértice está calculando. **¿Qué hago entonces?** Enviarle el número como un dato del vértice. Por eso `Cubrir` recibe una `Esquina`:
:::
:::unity
Unity también necesita saber si tiene que convertir el color. Ese es el número `Lineal`, y lo verás más abajo.
:::

:::silknet raylib godot
```csharp title="ShadersDelAtaque/Lienzo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct PixelLienzo
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct PixelLienzoIn
{
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct DatosLienzo
{
    public vec2 Resolution;
    public float Time;
    public float Filas;      // el sentido de la altura al llenar una imagen: 1, -1 o 0
    public float Ventana;    // el sentido de la altura al dibujar en la ventana: 1, -1 o 0
}

public abstract class Lienzo
{
    [uniform, layout(0, 0)]
    protected DatosLienzo Datos;

    // Tres vértices sin ningún buffer: (-1,-1), (3,-1) y (-1,3).
    protected PixelLienzo Cubrir(int indice)
    {
        float x = indice == 1 ? 3f : -1f;
        float y = indice == 2 ? 3f : -1f;

        PixelLienzo pixel;
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;

        // En una imagen, la fila que tu motor lee con Uv.Y = 0 es la que se llena con Uv.Y = 0.
        // En la ventana, lo que está arriba en la escena sale arriba. Tu programa pone en 0 el caso que no usa.
        float alto = (pixel.Uv.Y * 2f - 1f) * Datos.Filas + y * Datos.Ventana;
        pixel.Pantalla = new vec4(x, alto, 0f, 1f);
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // El centro es 0 y la altura va de -1 a 1. Un círculo sale redondo en cualquier ventana.
    protected vec2 Centrar(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Datos.Resolution.X / Datos.Resolution.Y, p.Y);
    }

    // Un desplazamiento del lienzo, escrito como desplazamiento de UV.
    protected vec2 EnUv(vec2 v)
    {
        return new vec2(v.X * Datos.Resolution.Y / Datos.Resolution.X, v.Y) * 0.5f;
    }
}
```
:::
:::xna
```csharp title="ShadersDelAtaque/Lienzo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// El número de la esquina, 0, 1 o 2. Lo envía tu programa.
public struct Esquina
{
    [location(0)] public float Indice;
}

public struct PixelLienzo
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct PixelLienzoIn
{
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct DatosLienzo
{
    public vec2 Resolution;
    public float Time;
    public float Filas;      // el sentido de la altura al llenar una imagen: 1, -1 o 0
    public float Ventana;    // el sentido de la altura al dibujar en la ventana: 1, -1 o 0
}

public abstract class Lienzo
{
    [uniform, layout(0, 0)]
    protected DatosLienzo Datos;

    // Las tres esquinas de un triángulo que tapa la imagen: (-1,-1), (3,-1) y (-1,3).
    protected PixelLienzo Cubrir(Esquina esquina)
    {
        float x = esquina.Indice == 1f ? 3f : -1f;
        float y = esquina.Indice == 2f ? 3f : -1f;

        PixelLienzo pixel;
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;

        // En una imagen, la fila que tu motor lee con Uv.Y = 0 es la que se llena con Uv.Y = 0.
        // En la ventana, lo que está arriba en la escena sale arriba. Tu programa pone en 0 el caso que no usa.
        float alto = (pixel.Uv.Y * 2f - 1f) * Datos.Filas + y * Datos.Ventana;
        pixel.Pantalla = new vec4(x, alto, 0f, 1f);
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // El centro es 0 y la altura va de -1 a 1. Un círculo sale redondo en cualquier ventana.
    protected vec2 Centrar(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Datos.Resolution.X / Datos.Resolution.Y, p.Y);
    }

    // Un desplazamiento del lienzo, escrito como desplazamiento de UV.
    protected vec2 EnUv(vec2 v)
    {
        return new vec2(v.X * Datos.Resolution.Y / Datos.Resolution.X, v.Y) * 0.5f;
    }
}
```
:::
:::unity
```csharp title="ShadersDelAtaque/Lienzo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct PixelLienzo
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct PixelLienzoIn
{
    [location(0)] public vec2 Uv;      // para leer imágenes: de 0 a 1
    [location(1)] public vec2 Clip;    // para usar la cámara: de -1 a 1
}

public struct DatosLienzo
{
    public vec2 Resolution;
    public float Time;
    public float Filas;      // el sentido de la altura al llenar una imagen: 1, -1 o 0
    public float Ventana;    // el sentido de la altura al dibujar en la ventana: 1, -1 o 0
    public float Lineal;     // 1 si Unity convierte el color al dibujar en la ventana
}

public abstract class Lienzo
{
    [uniform, layout(0, 0)]
    protected DatosLienzo Datos;

    // Tres vértices sin ningún buffer: (-1,-1), (3,-1) y (-1,3).
    protected PixelLienzo Cubrir(int indice)
    {
        float x = indice == 1 ? 3f : -1f;
        float y = indice == 2 ? 3f : -1f;

        PixelLienzo pixel;
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;

        // En una imagen, la fila que tu motor lee con Uv.Y = 0 es la que se llena con Uv.Y = 0.
        // En la ventana, lo que está arriba en la escena sale arriba. Tu programa pone en 0 el caso que no usa.
        float alto = (pixel.Uv.Y * 2f - 1f) * Datos.Filas + y * Datos.Ventana;
        pixel.Pantalla = new vec4(x, alto, 0f, 1f);
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // El centro es 0 y la altura va de -1 a 1. Un círculo sale redondo en cualquier ventana.
    protected vec2 Centrar(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Datos.Resolution.X / Datos.Resolution.Y, p.Y);
    }

    // Un desplazamiento del lienzo, escrito como desplazamiento de UV.
    protected vec2 EnUv(vec2 v)
    {
        return new vec2(v.X * Datos.Resolution.Y / Datos.Resolution.X, v.Y) * 0.5f;
    }
}
```
:::

Los shaders del ataque heredan de `Lienzo`. Cambias un archivo y todos quedan bien.

:::unity
> [!SCENE] u_changes

## Lo que cambia en los shaders para Unity

Un material de Unity acepta números sueltos, grupos de cuatro números e imágenes. No acepta una matriz como ajuste. **¿Cómo la envío?** En cuatro partes: cada fila es un grupo de cuatro números.

Una matriz por un vector son cuatro productos escalares, uno con cada fila. Ya los conoces:

```csharp title="ShadersDelAtaque/LienzoConFondo.cs" part=true
    protected static vec4 PorFilas(vec4 filaX, vec4 filaY, vec4 filaZ, vec4 filaW, vec4 v)
    {
        return new vec4(dot(filaX, v), dot(filaY, v), dot(filaZ, v), dot(filaW, v));
    }
```

El resultado es el mismo que `matriz * vector`.

El segundo cambio es el lector de imágenes. Unity mira su **nombre** para saber cómo leer. `linear_clamp` significa dos cosas: mezcla los pixeles vecinos, y en el borde no repite la imagen.

El tercero es el color. Un proyecto de Unity en modo **Linear** convierte cada color antes de enseñarlo. Pero `ImagenDelAtaque` ya entrega el color de la pantalla. Con dos conversiones, la imagen queda pálida:

| Qué entrega el shader | Qué hace Unity | Qué ves |
| --- | --- | --- |
| 0.5, ya convertido | Lo convierte otra vez | 0.73: demasiado claro |
| 0.21, con la conversión deshecha | Lo convierte | 0.5: correcto |

`Color.DesdePantalla` hace la cuenta contraria a la de Unity. `Lineal` vale 1 cuando hace falta y 0 cuando el proyecto está en modo **Gamma**.
:::

> [!SCENE] list

## La lista, sin ningún motor

Doce pases tienen quince conexiones y más de cincuenta valores. Si los mezclas con las órdenes del motor, cambiar un pase significa buscar por todo el código.

**La idea:** escribe las siete respuestas en una lista de datos. El motor solo la recorre.

:::godot
Cada pase dice qué imágenes lee **por su número**. `Imagen` con un 3 es la imagen que llenó el pase 3:

```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
class_name Ataque

# El ataque entero: su reloj, su cámara y su lista de pases.
const DURACION := 8.0

# Un pase: el shader, las imágenes que lee, los valores que recibe y el tamaño de la imagen que llena.
# Los valores de la cámara llevan null: los escribe mirar_desde.
const PASES := [
	# 0: la escena. En tu juego, esta imagen la dibuja tu juego.
	{shader = "Escenario", lee = {}, valores = {InverseViewProjection = null, CameraPosition = null, Sol = 0.9, Cielo = 0.45}},

	# 1, 2 y 3: el ataque sobre la escena.
	{shader = "HuellaDelAtaque", lee = {Imagen = 0}, valores = {InverseViewProjection = null, CameraPosition = null,
		Radio = 2.7, Grietas = 2.1, Brillo = 9.0}},
	{shader = "LuzDelAtaque", lee = {Imagen = 1}, valores = {InverseViewProjection = null, CameraPosition = null,
		Tinte = Vector4(0.5, 0.28, 1, 1), Brillo = 4.0, Niebla = 0.35, Circulo = 4.0}},
	{shader = "OndaDeChoque", lee = {Imagen = 2}, valores = {ViewProjection = null, InverseViewProjection = null, CameraPosition = null,
		Tinte = Vector4(0.5, 0.28, 1, 1), Doblar = 0.16, Brillo = 5.0, Pilar = 10.0}},

	# 4 a 8: el resplandor. Cuatro copias, cada una la mitad de la anterior, y la suma.
	{shader = "BajarLuz", lee = {Imagen = 3}, escala = 0.5, valores = {Tope = 60.0}},
	{shader = "BajarLuz", lee = {Imagen = 4}, escala = 0.25, valores = {Tope = 60.0}},
	{shader = "BajarLuz", lee = {Imagen = 5}, escala = 0.125, valores = {Tope = 60.0}},
	{shader = "BajarLuz", lee = {Imagen = 6}, escala = 0.0625, valores = {Tope = 60.0}},
	{shader = "SumarLuz", lee = {Imagen = 3, Mitad = 4, Cuarto = 5, Octavo = 6, Dieciseis = 7}, valores = {Cantidad = 0.12, Ancho = 0.6}},

	# 9 y 10: las dos tablas de color, la de siempre y la del ataque.
	{shader = "TablaDeColor", lee = {}, fijo = Vector2i(256, 128), valores = {Pasos = 0.0, Temperatura = 0.0, Contraste = 1.0, Saturacion = 1.0,
		Sombras = Vector4(0.12, 0.3, 0.8, 1), Medios = Vector4(0.6, 0.75, 1, 1), Luces = Vector4(1, 0.85, 0.7, 1), Fuerza = 0.0,
		Elegido = Vector4(0.4, 0.2, 1, 1), Realce = 1.0}},
	{shader = "TablaDeColor", lee = {}, fijo = Vector2i(256, 128), valores = {Pasos = 0.0, Temperatura = 0.0, Contraste = 1.15, Saturacion = 1.15,
		Sombras = Vector4(0.35, 0.1, 0.9, 1), Medios = Vector4(0.8, 0.6, 1, 1), Luces = Vector4(1, 0.75, 0.95, 1), Fuerza = 0.6,
		Elegido = Vector4(0.4, 0.2, 1, 1), Realce = 1.0}},

	# 11: la imagen que ve la persona que juega.
	{shader = "ImagenDelAtaque", lee = {Luz = 8, Tabla = 9, TablaNueva = 10}, valores = {Nitidez = 0.3, Esquinas = 0.35, Grano = 0.15,
		Temblor = 0.022, Separar = 0.014, Destello = 1.0, Corte = 0.4}},
]
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs"
using System;
using System.Collections.Generic;
using System.Numerics;

// Un valor que recibe un shader: el nombre del campo y sus números.
public class Valor
{
    public readonly string Nombre;
    public readonly float[] Numeros;

    public Valor(string nombre, params float[] numeros)
    {
        Nombre = nombre;
        Numeros = numeros;
    }
}

// Un pase: el shader, las imágenes que lee, el tamaño de la imagen que llena y los valores que recibe.
public class Pase
{
    public string Shader;
    public (string Nombre, int Pase)[] Lee = Array.Empty<(string, int)>();
    public float Escala = 1f;                 // 1 es el tamaño de la ventana, 0.5 la mitad
    public (int Ancho, int Alto) Fijo;        // un tamaño que no depende de la ventana; 0 si no se usa
    public Valor[] Valores = Array.Empty<Valor>();

    public Pase(string shader) => Shader = shader;

    public (int Ancho, int Alto) Tamano(int ancho, int alto) =>
        Fijo.Ancho > 0 ? Fijo : (Math.Max(1, (int)(ancho * Escala)), Math.Max(1, (int)(alto * Escala)));
}

// El ataque entero: su reloj, su cámara y su lista de pases. Aquí no aparece ningún motor.
public class Ataque
{
    private const float Duracion = 8f;

    // Los valores de la cámara no llevan números aquí: los escribe MirarDesde.
    private static readonly Valor Vista = new("ViewProjection");
    private static readonly Valor Inversa = new("InverseViewProjection");
    private static readonly Valor Camara = new("CameraPosition");

    public static readonly Pase[] Pases =
    {
        // 0: la escena. En tu juego, esta imagen la dibuja tu juego.
        new("Escenario") { Valores = new[] { Inversa, Camara, new Valor("Sol", 0.9f), new Valor("Cielo", 0.45f) } },

        // 1, 2 y 3: el ataque sobre la escena.
        new("HuellaDelAtaque")
        {
            Lee = new[] { ("Imagen", 0) },
            Valores = new[] { Inversa, Camara, new Valor("Radio", 2.7f), new Valor("Grietas", 2.1f), new Valor("Brillo", 9f) },
        },
        new("LuzDelAtaque")
        {
            Lee = new[] { ("Imagen", 1) },
            Valores = new[] { Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Brillo", 4f), new Valor("Niebla", 0.35f), new Valor("Circulo", 4f) },
        },
        new("OndaDeChoque")
        {
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { Vista, Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },

        // 4 a 8: el resplandor. Cuatro copias, cada una la mitad de la anterior, y la suma.
        Bajar(3, 0.5f),
        Bajar(4, 0.25f),
        Bajar(5, 0.125f),
        Bajar(6, 0.0625f),
        new("SumarLuz")
        {
            Lee = new[] { ("Imagen", 3), ("Mitad", 4), ("Cuarto", 5), ("Octavo", 6), ("Dieciseis", 7) },
            Valores = new[] { new Valor("Cantidad", 0.12f), new Valor("Ancho", 0.6f) },
        },

        // 9 y 10: las dos tablas de color, la de siempre y la del ataque.
        Tabla(1f, 1f, new Valor("Sombras", 0.12f, 0.3f, 0.8f, 1f), new Valor("Medios", 0.6f, 0.75f, 1f, 1f), new Valor("Luces", 1f, 0.85f, 0.7f, 1f), 0f),
        Tabla(1.15f, 1.15f, new Valor("Sombras", 0.35f, 0.1f, 0.9f, 1f), new Valor("Medios", 0.8f, 0.6f, 1f, 1f), new Valor("Luces", 1f, 0.75f, 0.95f, 1f), 0.6f),

        // 11: la imagen que ve la persona que juega.
        new("ImagenDelAtaque")
        {
            Lee = new[] { ("Luz", 8), ("Tabla", 9), ("TablaNueva", 10) },
            Valores = new[]
            {
                new Valor("Nitidez", 0.3f), new Valor("Esquinas", 0.35f), new Valor("Grano", 0.15f), new Valor("Temblor", 0.022f),
                new Valor("Separar", 0.014f), new Valor("Destello", 1f), new Valor("Corte", 0.4f),
            },
        },
    };
```
:::
:::silknet raylib xna unity
Empieza por lo que se repite. Un **valor** es un nombre y sus números. Un **pase** es la respuesta a las siete preguntas:
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
using System;
using System.Collections.Generic;
using System.Numerics;

// Un valor que recibe un shader: el nombre del campo y sus números.
public class Valor
{
    public readonly string Nombre;
    public readonly float[] Numeros;

    public Valor(string nombre, params float[] numeros)
    {
        Nombre = nombre;
        Numeros = numeros;
    }
}

// Un pase: el shader, las imágenes que lee, el tamaño de la imagen que llena y los valores que recibe.
public class Pase
{
    public string Shader;
    public (string Nombre, int Pase)[] Lee = Array.Empty<(string, int)>();
    public float Escala = 1f;                 // 1 es el tamaño de la ventana, 0.5 la mitad
    public (int Ancho, int Alto) Fijo;        // un tamaño que no depende de la ventana; 0 si no se usa
    public Valor[] Valores = Array.Empty<Valor>();

    public Pase(string shader) => Shader = shader;

    public (int Ancho, int Alto) Tamano(int ancho, int alto) =>
        Fijo.Ancho > 0 ? Fijo : (Math.Max(1, (int)(ancho * Escala)), Math.Max(1, (int)(alto * Escala)));
}
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
using System;
using System.Collections.Generic;
using System.Numerics;

// Un valor que recibe un shader: el nombre del campo y sus números.
public class Valor
{
    public readonly string Nombre;
    public readonly float[] Numeros;

    public Valor(string nombre, params float[] numeros)
    {
        Nombre = nombre;
        Numeros = numeros;
    }
}

// Un pase: el shader, las imágenes que lee, el tamaño de la imagen que llena y los valores que recibe.
public class Pase
{
    public string Shader;
    public (string Nombre, int Pase)[] Lee = Array.Empty<(string, int)>();
    public float Escala = 1f;                 // 1 es el tamaño de la ventana, 0.5 la mitad
    public (int Ancho, int Alto) Fijo;        // un tamaño que no depende de la ventana; 0 si no se usa
    public Valor[] Valores = Array.Empty<Valor>();

    public Pase(string shader) => Shader = shader;

    public (int Ancho, int Alto) Tamano(int ancho, int alto) =>
        Fijo.Ancho > 0 ? Fijo : (Math.Max(1, (int)(ancho * Escala)), Math.Max(1, (int)(alto * Escala)));
}
```
:::
:::silknet raylib xna unity

Ahora la lista. Cada pase dice qué imágenes lee **por su número**: `("Imagen", 3)` es la imagen que llenó el pase 3.
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
// El ataque entero: su reloj, su cámara y su lista de pases. Aquí no aparece ningún motor.
public class Ataque
{
    private const float Duracion = 8f;

    // Los valores de la cámara no llevan números aquí: los escribe MirarDesde.
    private static readonly Valor Vista = new("ViewProjection");
    private static readonly Valor Inversa = new("InverseViewProjection");
    private static readonly Valor Camara = new("CameraPosition");

    public static readonly Pase[] Pases =
    {
        // 0: la escena. En tu juego, esta imagen la dibuja tu juego.
        new("Escenario") { Valores = new[] { Inversa, Camara, new Valor("Sol", 0.9f), new Valor("Cielo", 0.45f) } },

        // 1, 2 y 3: el ataque sobre la escena.
        new("HuellaDelAtaque")
        {
            Lee = new[] { ("Imagen", 0) },
            Valores = new[] { Inversa, Camara, new Valor("Radio", 2.7f), new Valor("Grietas", 2.1f), new Valor("Brillo", 9f) },
        },
        new("LuzDelAtaque")
        {
            Lee = new[] { ("Imagen", 1) },
            Valores = new[] { Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Brillo", 4f), new Valor("Niebla", 0.35f), new Valor("Circulo", 4f) },
        },
        new("OndaDeChoque")
        {
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { Vista, Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },

        // 4 a 8: el resplandor. Cuatro copias, cada una la mitad de la anterior, y la suma.
        Bajar(3, 0.5f),
        Bajar(4, 0.25f),
        Bajar(5, 0.125f),
        Bajar(6, 0.0625f),
        new("SumarLuz")
        {
            Lee = new[] { ("Imagen", 3), ("Mitad", 4), ("Cuarto", 5), ("Octavo", 6), ("Dieciseis", 7) },
            Valores = new[] { new Valor("Cantidad", 0.12f), new Valor("Ancho", 0.6f) },
        },

        // 9 y 10: las dos tablas de color, la de siempre y la del ataque.
        Tabla(1f, 1f, new Valor("Sombras", 0.12f, 0.3f, 0.8f, 1f), new Valor("Medios", 0.6f, 0.75f, 1f, 1f), new Valor("Luces", 1f, 0.85f, 0.7f, 1f), 0f),
        Tabla(1.15f, 1.15f, new Valor("Sombras", 0.35f, 0.1f, 0.9f, 1f), new Valor("Medios", 0.8f, 0.6f, 1f, 1f), new Valor("Luces", 1f, 0.75f, 0.95f, 1f), 0.6f),

        // 11: la imagen que ve la persona que juega.
        new("ImagenDelAtaque")
        {
            Lee = new[] { ("Luz", 8), ("Tabla", 9), ("TablaNueva", 10) },
            Valores = new[]
            {
                new Valor("Nitidez", 0.3f), new Valor("Esquinas", 0.35f), new Valor("Grano", 0.15f), new Valor("Temblor", 0.022f),
                new Valor("Separar", 0.014f), new Valor("Destello", 1f), new Valor("Corte", 0.4f),
            },
        },
    };
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
// El ataque entero: su reloj, su cámara y su lista de pases. Aquí no aparece ningún motor.
public class Ataque
{
    private const float Duracion = 8f;

    // Los valores de la cámara no llevan números aquí: los escribe MirarDesde.
    private static readonly Valor Vista = new("ViewProjection");
    private static readonly Valor Inversa = new("InverseViewProjection");
    private static readonly Valor Camara = new("CameraPosition");

    public static readonly Pase[] Pases =
    {
        // 0: la escena. En tu juego, esta imagen la dibuja tu juego.
        new("Escenario") { Valores = new[] { Inversa, Camara, new Valor("Sol", 0.9f), new Valor("Cielo", 0.45f) } },

        // 1, 2 y 3: el ataque sobre la escena.
        new("HuellaDelAtaque")
        {
            Lee = new[] { ("Imagen", 0) },
            Valores = new[] { Inversa, Camara, new Valor("Radio", 2.7f), new Valor("Grietas", 2.1f), new Valor("Brillo", 9f) },
        },
        new("LuzDelAtaque")
        {
            Lee = new[] { ("Imagen", 1) },
            Valores = new[] { Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Brillo", 4f), new Valor("Niebla", 0.35f), new Valor("Circulo", 4f) },
        },
        new("OndaDeChoque")
        {
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { Vista, Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },

        // 4 a 8: el resplandor. Cuatro copias, cada una la mitad de la anterior, y la suma.
        Bajar(3, 0.5f),
        Bajar(4, 0.25f),
        Bajar(5, 0.125f),
        Bajar(6, 0.0625f),
        new("SumarLuz")
        {
            Lee = new[] { ("Imagen", 3), ("Mitad", 4), ("Cuarto", 5), ("Octavo", 6), ("Dieciseis", 7) },
            Valores = new[] { new Valor("Cantidad", 0.12f), new Valor("Ancho", 0.6f) },
        },

        // 9 y 10: las dos tablas de color, la de siempre y la del ataque.
        Tabla(1f, 1f, new Valor("Sombras", 0.12f, 0.3f, 0.8f, 1f), new Valor("Medios", 0.6f, 0.75f, 1f, 1f), new Valor("Luces", 1f, 0.85f, 0.7f, 1f), 0f),
        Tabla(1.15f, 1.15f, new Valor("Sombras", 0.35f, 0.1f, 0.9f, 1f), new Valor("Medios", 0.8f, 0.6f, 1f, 1f), new Valor("Luces", 1f, 0.75f, 0.95f, 1f), 0.6f),

        // 11: la imagen que ve la persona que juega.
        new("ImagenDelAtaque")
        {
            Lee = new[] { ("Luz", 8), ("Tabla", 9), ("TablaNueva", 10) },
            Valores = new[]
            {
                new Valor("Nitidez", 0.3f), new Valor("Esquinas", 0.35f), new Valor("Grano", 0.15f), new Valor("Temblor", 0.022f),
                new Valor("Separar", 0.014f), new Valor("Destello", 1f), new Valor("Corte", 0.4f),
            },
        },
    };
```
:::
:::silknet raylib xna unity

`BajarLuz` se repite cuatro veces y `TablaDeColor` dos. Dos métodos cortos evitan copiar esas líneas:
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
    private readonly Dictionary<string, float[]> camara = new();

    public float Segundos { get; private set; }
    public bool Pausa { get; set; }

    private static Pase Bajar(int origen, float escala) =>
        new("BajarLuz") { Lee = new[] { ("Imagen", origen) }, Escala = escala, Valores = new[] { new Valor("Tope", 60f) } };

    private static Pase Tabla(float contraste, float saturacion, Valor sombras, Valor medios, Valor luces, float fuerza) =>
        new("TablaDeColor")
        {
            Fijo = (256, 128),
            Valores = new[]
            {
                new Valor("Pasos", 0f), new Valor("Temperatura", 0f), new Valor("Contraste", contraste), new Valor("Saturacion", saturacion),
                sombras, medios, luces, new Valor("Fuerza", fuerza), new Valor("Elegido", 0.4f, 0.2f, 1f, 1f), new Valor("Realce", 1f),
            },
        };
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
    private readonly Dictionary<string, float[]> camara = new();

    public float Segundos { get; private set; }
    public bool Pausa { get; set; }

    private static Pase Bajar(int origen, float escala) =>
        new("BajarLuz") { Lee = new[] { ("Imagen", origen) }, Escala = escala, Valores = new[] { new Valor("Tope", 60f) } };

    private static Pase Tabla(float contraste, float saturacion, Valor sombras, Valor medios, Valor luces, float fuerza) =>
        new("TablaDeColor")
        {
            Fijo = (256, 128),
            Valores = new[]
            {
                new Valor("Pasos", 0f), new Valor("Temperatura", 0f), new Valor("Contraste", contraste), new Valor("Saturacion", saturacion),
                sombras, medios, luces, new Valor("Fuerza", fuerza), new Valor("Elegido", 0.4f, 0.2f, 1f, 1f), new Valor("Realce", 1f),
            },
        };
```
:::

> [!SCENE] read

Lee un pase en voz alta: *«`LuzDelAtaque` lee la imagen del pase 1 y recibe un tinte, un brillo, una niebla y un círculo»*. Es lo mismo que veías en el panel del visor.

:::silknet raylib xna unity
Los valores van **en el mismo orden** que en la struct `Ajustes` de cada shader. En la lista no hay ninguna palabra de {{engine}}. Si un día cambias de motor, este archivo se queda igual.
:::
:::godot
El nombre de cada valor es el nombre del campo en la struct `Ajustes` del shader. En la lista no hay casi nada de Godot. Si un día cambias de motor, estos datos se quedan igual.
:::

> [!SCENE] clock

### Un reloj que espera

En el visor, el tiempo empezaba solo y se repetía. En un juego, el ataque empieza cuando la persona pulsa un botón. Por eso el ataque tiene **su propio reloj**:

| Momento | `Segundos` | Qué ves |
| --- | --- | --- |
| Nadie ha pulsado | 0 | El patio en calma |
| Pulsas `Espacio` | 0.0001, y crece | La carga |
| 3.3 segundos después | 3.3 | El impacto |
| Al llegar a 8 | Vuelve a 0 | El patio en calma |

Este es el reloj completo:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
# El reloj espera en 0. Lanzar lo pone en marcha, y al llegar a 8 vuelve a 0.
func lanzar() -> void:
	pausa = false
	segundos = 0.0001


func avanzar(delta: float) -> void:
	if pausa or segundos <= 0.0:
		return
	segundos += delta
	if segundos >= DURACION:
		segundos = 0.0


# Va a un momento exacto y se queda ahí. Sirve para mirar un fotograma con calma.
func ir_a(nuevo: float) -> void:
	segundos = clampf(nuevo, 0.0, DURACION)
	pausa = true
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs"
    // El reloj espera en 0. Lanzar lo pone en marcha, y al llegar a 8 vuelve a 0.
    public void Lanzar()
    {
        Pausa = false;
        Segundos = 0.0001f;
    }

    public void Avanzar(float delta)
    {
        if (Pausa || Segundos <= 0f) return;
        Segundos += delta;
        if (Segundos >= Duracion) Segundos = 0f;
    }

    // Va a un momento exacto y se queda ahí. Sirve para mirar un fotograma con calma.
    public void IrA(float segundos)
    {
        Segundos = Math.Clamp(segundos, 0f, Duracion);
        Pausa = true;
    }
```
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
    // El reloj espera en 0. Lanzar lo pone en marcha, y al llegar a 8 vuelve a 0.
    public void Lanzar()
    {
        Pausa = false;
        Segundos = 0.0001f;
    }

    public void Avanzar(float delta)
    {
        if (Pausa || Segundos <= 0f) return;
        Segundos += delta;
        if (Segundos >= Duracion) Segundos = 0f;
    }

    // Va a un momento exacto y se queda ahí. Sirve para mirar un fotograma con calma.
    public void IrA(float segundos)
    {
        Segundos = Math.Clamp(segundos, 0f, Duracion);
        Pausa = true;
    }
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
    // El reloj espera en 0. Lanzar lo pone en marcha, y al llegar a 8 vuelve a 0.
    public void Lanzar()
    {
        Pausa = false;
        Segundos = 0.0001f;
    }

    public void Avanzar(float delta)
    {
        if (Pausa || Segundos <= 0f) return;
        Segundos += delta;
        if (Segundos >= Duracion) Segundos = 0f;
    }

    // Va a un momento exacto y se queda ahí. Sirve para mirar un fotograma con calma.
    public void IrA(float segundos)
    {
        Segundos = Math.Clamp(segundos, 0f, Duracion);
        Pausa = true;
    }
```
:::

`Plan` da 0 en el segundo 0. Por eso puedes dejar los pases encendidos y no se nota ningún efecto. En el capítulo 24 los apagarás para no gastar tiempo.

> [!SCENE] camera

### La cámara

El visor también te daba la cámara. **¿Qué necesitan los pases de ella?** Tres cosas:

| Valor | Para qué |
| --- | --- |
| `ViewProjection` | Pasar un punto del mundo a la imagen |
| `InverseViewProjection` | Pasar un pixel de la imagen al mundo |
| `CameraPosition` | Saber de dónde sale cada rayo |

La primera sale de dos matrices: dónde está la cámara, y cuánto abarca. La segunda es su inversa:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
# Las matrices de la cámara, con las mismas cuentas que hace el Shader Viewer.
func mirar_desde(posicion: Vector3, objetivo: Vector3, aspecto: float) -> void:
	var lugar := Transform3D(Basis(), posicion).looking_at(objetivo)
	var vista := Projection.create_perspective(45.0, aspecto, 0.05, 100.0) * Projection(lugar.affine_inverse())
	_camara.ViewProjection = vista
	_camara.InverseViewProjection = vista.inverse()
	_camara.CameraPosition = Vector4(posicion.x, posicion.y, posicion.z, 1)


# El valor que está escrito en la lista de pases, o el de la cámara si la lista trae null.
func leer(nombre: String, valor: Variant) -> Variant:
	return _camara[nombre] if valor == null else valor
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs"
    // Las matrices de la cámara, con las mismas cuentas que hace el Shader Viewer.
    public void MirarDesde(Vector3 posicion, Vector3 objetivo, float aspecto)
    {
        Matrix4x4 vista = Matrix4x4.CreateLookAt(posicion, objetivo, Vector3.UnitY)
            * Matrix4x4.CreatePerspectiveFieldOfView(MathF.PI / 4f, aspecto, 0.05f, 100f);
        Matrix4x4.Invert(vista, out Matrix4x4 inversa);
        camara["ViewProjection"] = EnLista(vista);
        camara["InverseViewProjection"] = EnLista(inversa);
        camara["CameraPosition"] = new[] { posicion.X, posicion.Y, posicion.Z, 1f };
    }

    // Los números de un valor: los de la lista de pases, o los de la cámara si la lista no trae ninguno.
    public float[] Leer(Valor valor) => valor.Numeros.Length > 0 ? valor.Numeros : camara[valor.Nombre];

    private static float[] EnLista(Matrix4x4 m) => new[]
    {
        m.M11, m.M12, m.M13, m.M14, m.M21, m.M22, m.M23, m.M24,
        m.M31, m.M32, m.M33, m.M34, m.M41, m.M42, m.M43, m.M44,
    };
}
```
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
    // Las matrices de la cámara, con las mismas cuentas que hace el Shader Viewer.
    public void MirarDesde(Vector3 posicion, Vector3 objetivo, float aspecto)
    {
        Matrix4x4 vista = Matrix4x4.CreateLookAt(posicion, objetivo, Vector3.UnitY)
            * Matrix4x4.CreatePerspectiveFieldOfView(MathF.PI / 4f, aspecto, 0.05f, 100f);
        Matrix4x4.Invert(vista, out Matrix4x4 inversa);
        camara["ViewProjection"] = EnLista(vista);
        camara["InverseViewProjection"] = EnLista(inversa);
        camara["CameraPosition"] = new[] { posicion.X, posicion.Y, posicion.Z, 1f };
    }

    // Los números de un valor: los de la lista de pases, o los de la cámara si la lista no trae ninguno.
    public float[] Leer(Valor valor) => valor.Numeros.Length > 0 ? valor.Numeros : camara[valor.Nombre];

    private static float[] EnLista(Matrix4x4 m) => new[]
    {
        m.M11, m.M12, m.M13, m.M14, m.M21, m.M22, m.M23, m.M24,
        m.M31, m.M32, m.M33, m.M34, m.M41, m.M42, m.M43, m.M44,
    };
}
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
    // Las matrices de la cámara, con las mismas cuentas que hace el Shader Viewer.
    public void MirarDesde(Vector3 posicion, Vector3 objetivo, float aspecto)
    {
        Matrix4x4 vista = Matrix4x4.CreateLookAt(posicion, objetivo, Vector3.UnitY)
            * Matrix4x4.CreatePerspectiveFieldOfView(MathF.PI / 4f, aspecto, 0.05f, 100f);
        Matrix4x4.Invert(vista, out Matrix4x4 inversa);
        camara["ViewProjection"] = EnLista(vista);
        camara["InverseViewProjection"] = EnLista(inversa);
        camara["CameraPosition"] = new[] { posicion.X, posicion.Y, posicion.Z, 1f };
    }

    // Los números de un valor: los de la lista de pases, o los de la cámara si la lista no trae ninguno.
    public float[] Leer(Valor valor) => valor.Numeros.Length > 0 ? valor.Numeros : camara[valor.Nombre];

    private static float[] EnLista(Matrix4x4 m) => new[]
    {
        m.M11, m.M12, m.M13, m.M14, m.M21, m.M22, m.M23, m.M24,
        m.M31, m.M32, m.M33, m.M34, m.M41, m.M42, m.M43, m.M44,
    };
}
```
:::

En tu juego, pásale a este método la posición de **tu** cámara. Si la escena y el ataque usan cámaras distintas, el círculo se mueve sobre el suelo.

> [!SCENE] painter

## El pintor

El pintor recorre la lista y da las órdenes al motor. Hace tres trabajos, y cada uno ocurre en un momento distinto:

| Cuándo | Qué hace |
| --- | --- |
| Una vez, al empezar | Carga los shaders |
| Cuando cambia el tamaño de la ventana | Crea las imágenes |
| En cada fotograma | Envía los valores y dibuja los doce pases |

Crear una imagen es lento. Si creas once en cada fotograma, el juego va a saltos. Por eso las imágenes se guardan y se usan de nuevo.

Las imágenes guardan **16 bits con decimales** en cada canal. Con los 8 bits normales, la luz no puede pasar de 1 y el resplandor desaparece. Además, el alfa tiene que guardar una distancia, y con 8 bits solo tendría 256 valores.

:::silknet
> [!SCENE] p_silk

### En Silk.NET con WebGPU

WebGPU quiere saber **antes de dibujar** qué forma tiene todo. Estas son sus palabras:

| Palabra | Qué es |
| --- | --- |
| `RenderPipeline` | El shader, más el formato de la imagen que llena |
| `BindGroupLayout` | La forma de un grupo de recursos: «aquí va una imagen, aquí un bloque» |
| `BindGroup` | Los recursos de verdad, en esos lugares |
| `RenderPassEncoder` | Las órdenes de un pase |

**Primero, lo que guarda.** De cada pase: su pipeline, sus dos bloques de valores y su imagen.

```csharp title="Pintor.cs" plain=true part=true
// Dibuja con WebGPU la lista de pases de Ataque.cs.
public sealed unsafe class Pintor
{
    // 16 bits con decimales por canal: la luz puede pasar de 1 y el alfa puede guardar una distancia.
    private const TextureFormat ConLuz = TextureFormat.Rgba16float;
    private const TextureFormat Pantalla = TextureFormat.Bgra8Unorm;

    // Lo que la tarjeta necesita para dibujar un pase.
    private struct Listo
    {
        public RenderPipeline* Pipeline;
        public Buffer* Datos;      // tamaño, tiempo y sentido vertical
        public Buffer* Ajustes;    // los valores del pase
        public Texture* Imagen;
        public TextureView* Vista;
        public int Ancho, Alto;
    }

    // Un recurso que el shader declara: su grupo, su número dentro del grupo, su nombre y su tipo.
    private record Recurso(int Grupo, uint Numero, string Nombre, string Tipo);

    private readonly WebGPU wgpu = WebGPU.GetApi();
    private readonly List<Recurso>[] recursos = new List<Recurso>[Ataque.Pases.Length];
    private readonly nint[][] formas = new nint[Ataque.Pases.Length][];    // un BindGroupLayout por grupo
    private readonly nint[][] grupos = new nint[Ataque.Pases.Length][];    // un BindGroup por grupo
    private readonly Listo[] listos = new Listo[Ataque.Pases.Length];
    private readonly Instance* instancia;
    private readonly Surface* superficie;
    private readonly Device* tarjeta;
    private readonly Queue* cola;
    private readonly Sampler* lector;
    private int ancho, alto;
```

**Al empezar**, pide la tarjeta gráfica. También crea el lector de imágenes: mezcla los pixeles vecinos, y en el borde no repite la imagen.

```csharp title="Pintor.cs" plain=true part=true
    public Pintor(IWindow ventana)
    {
        instancia = wgpu.CreateInstance(new InstanceDescriptor());
        superficie = WindowSurface.Create(wgpu, instancia, ventana);

        Adapter* adaptador = null;
        Device* pedida = null;
        wgpu.InstanceRequestAdapter(instancia, new RequestAdapterOptions { CompatibleSurface = superficie },
            new PfnRequestAdapterCallback((_, a, _, _) => adaptador = a), null);
        wgpu.AdapterRequestDevice(adaptador, new DeviceDescriptor(),
            new PfnRequestDeviceCallback((_, d, _, _) => pedida = d), null);
        tarjeta = pedida;
        cola = wgpu.DeviceGetQueue(tarjeta);

        lector = wgpu.DeviceCreateSampler(tarjeta, new SamplerDescriptor
        {
            MagFilter = FilterMode.Linear,
            MinFilter = FilterMode.Linear,
            AddressModeU = AddressMode.ClampToEdge,
            AddressModeV = AddressMode.ClampToEdge,
            AddressModeW = AddressMode.ClampToEdge,
            MaxAnisotropy = 1,
        });

        for (int i = 0; i < listos.Length; i++) PrepararShader(i);
        Redimensionar(ventana.FramebufferSize.X, ventana.FramebufferSize.Y);
    }
```

**¿En qué número va cada recurso?** El compilador lo escribe en el texto WGSL, por ejemplo `@group(0) @binding(2) var Imagen`. `PrepararShader` lee esa línea. Así el shader y el programa no se pueden contradecir.

```csharp title="Pintor.cs" plain=true part=true
    private static bool EsElUltimo(int i) => i == Ataque.Pases.Length - 1;

    // El shader, la forma de sus recursos y sus dos bloques de valores. Se hace una vez.
    private void PrepararShader(int i)
    {
        Pase pase = Ataque.Pases[i];
        ref Listo listo = ref listos[i];

        // El backend de Metal ya usa el nombre VertexOutput: a la struct del shader le damos otro.
        string wgsl = Compilados.Leer(pase.Shader).Replace("VertexOutput", "VertexOut");
        var codigo = new ShaderModuleWGSLDescriptor
        {
            Chain = new ChainedStruct { SType = SType.ShaderModuleWgslDescriptor },
            Code = (byte*)SilkMarshal.StringToPtr(wgsl),
        };
        ShaderModule* modulo = wgpu.DeviceCreateShaderModule(tarjeta, new ShaderModuleDescriptor { NextInChain = (ChainedStruct*)&codigo });

        // El archivo dice el grupo y el número de cada recurso. Leerlos de ahí evita escribirlos dos veces.
        recursos[i] = Regex.Matches(wgsl, @"@group\((\d+)\) @binding\((\d+)\)\s*var(?:<uniform>)? (\w+): (\w+)")
            .Select(m => new Recurso(int.Parse(m.Groups[1].Value), uint.Parse(m.Groups[2].Value), m.Groups[3].Value, m.Groups[4].Value)).ToList();
        int cuantos = recursos[i].Max(r => r.Grupo) + 1;
        formas[i] = new nint[cuantos];
        grupos[i] = new nint[cuantos];
        for (int g = 0; g < cuantos; g++)
        {
            Recurso[] suyos = recursos[i].Where(r => r.Grupo == g).ToArray();
            var forma = new BindGroupLayoutEntry[suyos.Length];
            for (int n = 0; n < suyos.Length; n++)
            {
                forma[n] = new BindGroupLayoutEntry { Binding = suyos[n].Numero, Visibility = ShaderStage.Vertex | ShaderStage.Fragment };
                if (suyos[n].Tipo == "texture_2d") forma[n].Texture = new TextureBindingLayout { SampleType = TextureSampleType.Float, ViewDimension = TextureViewDimension.Dimension2D };
                else if (suyos[n].Tipo == "sampler") forma[n].Sampler = new SamplerBindingLayout { Type = SamplerBindingType.Filtering };
                else forma[n].Buffer = new BufferBindingLayout { Type = BufferBindingType.Uniform };
            }
            fixed (BindGroupLayoutEntry* e = forma)
                formas[i][g] = (nint)wgpu.DeviceCreateBindGroupLayout(tarjeta, new BindGroupLayoutDescriptor { EntryCount = (nuint)suyos.Length, Entries = e });
        }

        listo.Datos = CrearBloque(32);
        listo.Ajustes = CrearBloque(256);

        // El pipeline: el shader, la forma de sus recursos y el formato de la imagen que llena.
        PipelineLayout* todas;
        fixed (nint* f = formas[i]) todas = wgpu.DeviceCreatePipelineLayout(tarjeta, new PipelineLayoutDescriptor { BindGroupLayoutCount = (nuint)cuantos, BindGroupLayouts = (BindGroupLayout**)f });
        var destino = new ColorTargetState { Format = EsElUltimo(i) ? Pantalla : ConLuz, WriteMask = ColorWriteMask.All };
        var fragmento = new FragmentState { Module = modulo, EntryPoint = (byte*)SilkMarshal.StringToPtr("Fragment"), TargetCount = 1, Targets = &destino };
        listo.Pipeline = wgpu.DeviceCreateRenderPipeline(tarjeta, new RenderPipelineDescriptor
        {
            Layout = todas,
            Vertex = new VertexState { Module = modulo, EntryPoint = (byte*)SilkMarshal.StringToPtr("Vertex") },
            Primitive = new PrimitiveState { Topology = PrimitiveTopology.TriangleList, CullMode = CullMode.None },
            Multisample = new MultisampleState { Count = 1, Mask = ~0u },
            Fragment = &fragmento,
        });
    }
```

`Compilados.cs` une el nombre de la lista con el texto del shader. `add` escribió ese texto dentro del proyecto de shaders, así que el juego no busca ningún archivo:

```csharp title="Compilados.cs" plain=true
using ShadersProduccion;
using YotsubaShader;

// El texto WGSL de cada shader. Lo escribió el comando add.
public static class Compilados
{
    public static string Leer(string shader) => shader switch
    {
        "Escenario" => new Escenario().ToWgsl(),
        "HuellaDelAtaque" => new HuellaDelAtaque().ToWgsl(),
        "LuzDelAtaque" => new LuzDelAtaque().ToWgsl(),
        "OndaDeChoque" => new OndaDeChoque().ToWgsl(),
        "BajarLuz" => new BajarLuz().ToWgsl(),
        "SumarLuz" => new SumarLuz().ToWgsl(),
        "TablaDeColor" => new TablaDeColor().ToWgsl(),
        "ImagenDelAtaque" => new ImagenDelAtaque().ToWgsl(),
        _ => throw new ArgumentException($"No hay ningún shader llamado {shader}."),
    };
}
```

**Cuando cambia la ventana**, crea las imágenes. Cada una lleva dos permisos: un pase dibuja en ella (`RenderAttachment`) y otro la lee (`TextureBinding`). Después une cada recurso del shader con la imagen que le toca. Las imágenes son nuevas, y por eso hay que unirlas otra vez.

```csharp title="Pintor.cs" plain=true part=true
    // Las imágenes dependen del tamaño de la ventana: se crean de nuevo cada vez que cambia.
    public void Redimensionar(int nuevoAncho, int nuevoAlto)
    {
        if (nuevoAncho < 1 || nuevoAlto < 1) return;
        (ancho, alto) = (nuevoAncho, nuevoAlto);
        wgpu.SurfaceConfigure(superficie, new SurfaceConfiguration
        {
            Device = tarjeta,
            Format = Pantalla,
            Usage = TextureUsage.RenderAttachment,
            Width = (uint)ancho,
            Height = (uint)alto,
            PresentMode = PresentMode.Fifo,
            AlphaMode = CompositeAlphaMode.Auto,
        });

        for (int i = 0; i < listos.Length; i++)
        {
            ref Listo listo = ref listos[i];
            if (listo.Imagen != null)
            {
                wgpu.TextureViewRelease(listo.Vista);
                wgpu.TextureRelease(listo.Imagen);
            }

            (listo.Ancho, listo.Alto) = Ataque.Pases[i].Tamano(ancho, alto);
            if (EsElUltimo(i)) continue;
            listo.Imagen = wgpu.DeviceCreateTexture(tarjeta, new TextureDescriptor
            {
                Usage = TextureUsage.RenderAttachment | TextureUsage.TextureBinding,
                Dimension = TextureDimension.Dimension2D,
                Size = new Extent3D((uint)listo.Ancho, (uint)listo.Alto, 1),
                Format = ConLuz,
                MipLevelCount = 1,
                SampleCount = 1,
            });
            listo.Vista = wgpu.TextureCreateView(listo.Imagen, null);
        }

        for (int i = 0; i < listos.Length; i++) UnirRecursos(i);
    }

    // Une cada recurso del shader con su bloque o con la imagen que llenó otro pase.
    private void UnirRecursos(int i)
    {
        Pase pase = Ataque.Pases[i];
        ref Listo listo = ref listos[i];
        for (int g = 0; g < grupos[i].Length; g++)
        {
            if (grupos[i][g] != 0) wgpu.BindGroupRelease((BindGroup*)grupos[i][g]);
            Recurso[] suyos = recursos[i].Where(r => r.Grupo == g).ToArray();
            var entradas = new BindGroupEntry[suyos.Length];
            for (int n = 0; n < suyos.Length; n++)
            {
                entradas[n] = new BindGroupEntry { Binding = suyos[n].Numero };
                if (suyos[n].Tipo == "texture_2d") entradas[n].TextureView = listos[pase.Lee.First(x => x.Nombre == suyos[n].Nombre).Pase].Vista;
                else if (suyos[n].Tipo == "sampler") entradas[n].Sampler = lector;
                else if (suyos[n].Nombre == "Datos") { entradas[n].Buffer = listo.Datos; entradas[n].Size = 32; }
                else { entradas[n].Buffer = listo.Ajustes; entradas[n].Size = 256; }
            }
            fixed (BindGroupEntry* e = entradas)
                grupos[i][g] = (nint)wgpu.DeviceCreateBindGroup(tarjeta, new BindGroupDescriptor { Layout = (BindGroupLayout*)formas[i][g], EntryCount = (nuint)suyos.Length, Entries = e });
        }
    }
```

**En cada fotograma**, abre un pase, dibuja 3 vértices y lo cierra. Doce veces. Al final envía todas las órdenes juntas y enseña la ventana.

```csharp title="Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque)
    {
        SurfaceTexture actual;
        wgpu.SurfaceGetCurrentTexture(superficie, &actual);
        if (actual.Texture == null) return;
        TextureView* ventana = wgpu.TextureCreateView(actual.Texture, null);
        CommandEncoder* ordenes = wgpu.DeviceCreateCommandEncoder(tarjeta, null);

        for (int i = 0; i < listos.Length; i++)
        {
            ref Listo listo = ref listos[i];
            EscribirValores(i, ataque);

            var color = new RenderPassColorAttachment
            {
                View = EsElUltimo(i) ? ventana : listo.Vista,
                LoadOp = LoadOp.Clear,
                StoreOp = StoreOp.Store,
            };
            RenderPassEncoder* pase = wgpu.CommandEncoderBeginRenderPass(ordenes, new RenderPassDescriptor { ColorAttachmentCount = 1, ColorAttachments = &color });
            wgpu.RenderPassEncoderSetPipeline(pase, listo.Pipeline);
            for (int g = 0; g < grupos[i].Length; g++) wgpu.RenderPassEncoderSetBindGroup(pase, (uint)g, (BindGroup*)grupos[i][g], 0, null);
            wgpu.RenderPassEncoderDraw(pase, 3, 1, 0, 0);
            wgpu.RenderPassEncoderEnd(pase);
            wgpu.RenderPassEncoderRelease(pase);
        }

        CommandBuffer* lista = wgpu.CommandEncoderFinish(ordenes, null);
        wgpu.QueueSubmit(cola, 1, &lista);
        wgpu.SurfacePresent(superficie);
        wgpu.CommandBufferRelease(lista);
        wgpu.CommandEncoderRelease(ordenes);
        wgpu.TextureViewRelease(ventana);
        wgpu.TextureRelease(actual.Texture);
    }
```

**¿Dónde va cada valor dentro del bloque?** WebGPU tiene una regla: un `vec4` y una matriz empiezan en un múltiplo de 4. Mira el final de `TablaDeColor`:

| Valor | Lugares que ocupa |
| --- | --- |
| `Luces`, un `vec4` | 12 a 15 |
| `Fuerza`, un número | 16 |
| Nada | 17 a 19 |
| `Elegido`, un `vec4` | 20 a 23 |

`EscribirValores` deja ese hueco. Sin él, `Elegido` recibiría números de otro valor.

```csharp title="Pintor.cs" plain=true part=true
    private void EscribirValores(int i, Ataque ataque)
    {
        ref Listo listo = ref listos[i];

        // Tamaño, tiempo, y el sentido de la altura: uno para las imágenes y el contrario para la ventana.
        bool ventana = EsElUltimo(i);
        Escribir(listo.Datos, [listo.Ancho, listo.Alto, ataque.Segundos, ventana ? 0f : 1f, ventana ? -1f : 0f]);

        // Dentro de un bloque, un vec2 empieza en una posición par, y un vec3, un vec4 o una matriz, en un múltiplo de 4.
        var numeros = new List<float>();
        foreach (Valor valor in Ataque.Pases[i].Valores)
        {
            float[] suyos = ataque.Leer(valor);
            int salto = suyos.Length switch { 1 => 1, 2 => 2, _ => 4 };
            while (numeros.Count % salto != 0) numeros.Add(0f);
            numeros.AddRange(suyos);
        }
        Escribir(listo.Ajustes, numeros.ToArray());
    }

    private void Escribir(Buffer* bloque, float[] numeros)
    {
        fixed (float* p = numeros) wgpu.QueueWriteBuffer(cola, bloque, 0, p, (nuint)(numeros.Length * sizeof(float)));
    }

    private Buffer* CrearBloque(ulong bytes) =>
        wgpu.DeviceCreateBuffer(tarjeta, new BufferDescriptor { Usage = BufferUsage.Uniform | BufferUsage.CopyDst, Size = bytes });
}
```

La superficie de la ventana necesita unas líneas distintas en cada sistema. Están en `WindowSurface.cs`, y [la guía de Silk.NET](../engines/silknet-reference.md) las explica.

`Program.cs` abre la ventana y une las dos partes:

```csharp title="Program.cs" plain=true
using System.Numerics;
using Silk.NET.Input;
using Silk.NET.Maths;
using Silk.NET.Windowing;

var opciones = WindowOptions.Default with
{
    Size = new Vector2D<int>(960, 600),
    Title = "Espacio: lanzar el ataque",
    API = GraphicsAPI.None,
};

using IWindow ventana = Window.Create(opciones);
var ataque = new Ataque();
Pintor? pintor = null;

ventana.Load += () =>
{
    pintor = new Pintor(ventana);
    foreach (IKeyboard teclado in ventana.CreateInput().Keyboards) teclado.KeyDown += (_, tecla, _) => Pulsar(tecla);
};
ventana.FramebufferResize += tamano => pintor?.Redimensionar(tamano.X, tamano.Y);
ventana.Update += delta => ataque.Avanzar((float)delta);
ventana.Render += _ =>
{
    Vector2D<int> tamano = ventana.FramebufferSize;
    if (tamano.X < 1 || tamano.Y < 1) return;
    ataque.MirarDesde(new Vector3(0f, 0.0646f, 3.5858f), new Vector3(0f, -0.25f, 0.1f), (float)tamano.X / tamano.Y);
    pintor?.Dibujar(ataque);
};
ventana.Run();

void Pulsar(Key tecla)
{
    switch (tecla)
    {
        case Key.Space: ataque.Lanzar(); break;
        case Key.P: ataque.Pausa = !ataque.Pausa; break;
        case Key.I: ataque.IrA(3.36f); break;    // el impacto
        case Key.Right: ataque.IrA(ataque.Segundos + 0.05f); break;
        case Key.Left: ataque.IrA(ataque.Segundos - 0.05f); break;
        case Key.Escape: ventana.Close(); break;
    }
}
```
:::
:::raylib
> [!SCENE] p_ray

### En raylib

Las imágenes de `LoadRenderTexture` guardan 8 bits por canal, y raylib no envía bloques de uniforms. **¿Qué hago?** raylib dibuja con OpenGL, y puedes pedirle las funciones de OpenGL. `Gl.cs` las reúne con nombres cortos.

| Qué necesita el pase | Qué usa |
| --- | --- |
| Una imagen con decimales | Una textura `RGBA16F` y un marco (`Framebuffer`) para dibujar en ella |
| Los valores | Un bloque en la dirección 0 y otro en la 1 |
| Las imágenes que lee | Un número de unidad para cada `sampler2D` |
| El triángulo | `glDrawArrays` con 3 vértices y sin ningún dato |

**Al empezar**, carga los shaders y numera sus bloques y sus imágenes:

```csharp title="Pintor.cs" plain=true part=true
using Raylib_cs;
using YotsubaShader.Language;

// Dibuja la lista de pases de Ataque.cs con el OpenGL de raylib.
public class Pintor
{
    private readonly uint[] programas = new uint[Ataque.Pases.Length];
    private readonly uint[] imagenes = new uint[Ataque.Pases.Length];
    private readonly uint[] marcos = new uint[Ataque.Pases.Length];    // el marco 0 es la ventana
    private readonly uint datos = Gl.GenBuffer(), ajustes = Gl.GenBuffer(), sinVertices = Gl.GenVertexArray();
    private int ancho, alto;

    public Pintor()
    {
        for (int i = 0; i < programas.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            programas[i] = Raylib.LoadShaderFromMemory(Compilados.Leer(pase.Shader, Stage.Vertex), Compilados.Leer(pase.Shader, Stage.Fragment)).Id;
            if (!EsElUltimo(i)) marcos[i] = Gl.GenFramebuffer();

            Gl.UseProgram(programas[i]);
            Gl.NumerarBloques(programas[i]);
            for (int n = 0; n < pase.Lee.Length; n++) Gl.NumerarImagen(programas[i], pase.Lee[n].Nombre, n);
        }
    }

    private static bool EsElUltimo(int i) => i == Ataque.Pases.Length - 1;
```

`Compilados.cs` une el nombre de la lista con el texto del shader. `add` escribió ese texto dentro del proyecto de shaders, así que el juego no busca ningún archivo:

```csharp title="Compilados.cs" plain=true
using ShadersProduccion;
using YotsubaShader;
using YotsubaShader.Language;

// El texto GLSL de cada etapa de un shader. Lo escribió el comando add.
public static class Compilados
{
    public static string Leer(string shader, Stage etapa) => shader switch
    {
        "Escenario" => new Escenario().ToGlsl(etapa),
        "HuellaDelAtaque" => new HuellaDelAtaque().ToGlsl(etapa),
        "LuzDelAtaque" => new LuzDelAtaque().ToGlsl(etapa),
        "OndaDeChoque" => new OndaDeChoque().ToGlsl(etapa),
        "BajarLuz" => new BajarLuz().ToGlsl(etapa),
        "SumarLuz" => new SumarLuz().ToGlsl(etapa),
        "TablaDeColor" => new TablaDeColor().ToGlsl(etapa),
        "ImagenDelAtaque" => new ImagenDelAtaque().ToGlsl(etapa),
        _ => throw new ArgumentException($"No hay ningún shader llamado {shader}."),
    };
}
```

**Cuando cambia la ventana**, crea las imágenes y une cada una a su marco:

```csharp title="Pintor.cs" plain=true part=true
    // Las imágenes dependen del tamaño de la ventana: se crean de nuevo cada vez que cambia.
    private void Preparar(int nuevoAncho, int nuevoAlto)
    {
        if (nuevoAncho == ancho && nuevoAlto == alto) return;
        (ancho, alto) = (nuevoAncho, nuevoAlto);
        for (int i = 0; i < imagenes.Length - 1; i++)
        {
            if (imagenes[i] != 0) Gl.DeleteTexture(imagenes[i]);
            var (w, h) = Ataque.Pases[i].Tamano(ancho, alto);
            imagenes[i] = Gl.CrearImagen(w, h);
            Gl.UnirImagen(marcos[i], imagenes[i]);
        }
    }
```

**En cada fotograma**, elige dónde dibuja, envía los valores, conecta las imágenes y dibuja el triángulo:

```csharp title="Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, int ventanaAncho, int ventanaAlto)
    {
        Preparar(ventanaAncho, ventanaAlto);

        // raylib mezcla cada dibujo con lo que hay debajo. Un pase reemplaza la imagen entera, también el alfa.
        Gl.Disable(Gl.Blend);
        Gl.Disable(Gl.CullFace);    // raylib no dibuja un triángulo que está de espaldas
        Gl.BindVertexArray(sinVertices);

        for (int i = 0; i < programas.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            var (w, h) = pase.Tamano(ancho, alto);
            Gl.BindFramebuffer(marcos[i]);
            Gl.Viewport(w, h);
            Gl.UseProgram(programas[i]);

            // Tamaño, tiempo, y el sentido de la altura. En OpenGL la primera fila es la de abajo, también en la ventana.
            bool ventana = EsElUltimo(i);
            Gl.Escribir(datos, 0, [w, h, ataque.Segundos, ventana ? 0f : 1f, ventana ? 1f : 0f, 0f, 0f, 0f]);
            Gl.Escribir(ajustes, 1, EnBloque(pase, ataque));
            for (int n = 0; n < pase.Lee.Length; n++) Gl.BindTexture((uint)n, imagenes[pase.Lee[n].Pase]);

            Gl.DrawArrays(Gl.Triangles, 3);
        }

        // Deja todo como raylib lo espera.
        for (uint n = 5; n-- > 0;) Gl.BindTexture(n, 0);
        Gl.BindVertexArray(0);
        Gl.UseProgram(0);
        Gl.Enable(Gl.Blend);
        Gl.Enable(Gl.CullFace);
    }
```

Las últimas líneas de `Dibujar` son importantes. raylib recuerda cómo dejó OpenGL. Si tú lo cambias y no lo devuelves, su próximo dibujo sale mal. Fíjate también en `CullFace`: raylib no dibuja los triángulos que están de espaldas, y en algunos estilos de código el triángulo de un pase lo está. Por eso `Dibujar` apaga esa opción al empezar y la enciende al terminar.

**¿Dónde va cada valor dentro del bloque?** OpenGL tiene una regla: un `vec4` y una matriz empiezan en un múltiplo de 4. En `TablaDeColor`, `Fuerza` ocupa el lugar 16 y `Elegido`, que es un `vec4`, empieza en el 20. `EnBloque` deja vacíos los lugares 17, 18 y 19.

```csharp title="Pintor.cs" plain=true part=true
    // Dentro de un bloque, un vec2 empieza en una posición par, y un vec3, un vec4 o una matriz, en un múltiplo de 4.
    private static float[] EnBloque(Pase pase, Ataque ataque)
    {
        var numeros = new List<float>();
        foreach (Valor valor in pase.Valores)
        {
            float[] suyos = ataque.Leer(valor);
            int salto = suyos.Length switch { 1 => 1, 2 => 2, _ => 4 };
            while (numeros.Count % salto != 0) numeros.Add(0f);
            numeros.AddRange(suyos);
        }
        while (numeros.Count % 4 != 0) numeros.Add(0f);
        return numeros.ToArray();
    }
}
```

```csharp title="Gl.cs" plain=true
using System.Runtime.InteropServices;
using Raylib_cs;

// Las funciones de OpenGL que usa el pintor. raylib ya creó el contexto: solo le preguntamos dónde están.
public static unsafe class Gl
{
    public const uint Triangles = 0x0004, Blend = 0x0BE2, Texture2D = 0x0DE1, HalfFloat = 0x140B, Rgba = 0x1908, Rgba16f = 0x881A;
    public const uint MagFilter = 0x2800, MinFilter = 0x2801, WrapS = 0x2802, WrapT = 0x2803, Linear = 0x2601, ClampToEdge = 0x812F;
    public const uint Texture0 = 0x84C0, UniformBuffer = 0x8A11, DynamicDraw = 0x88E8, Framebuffer = 0x8D40, ColorAttachment0 = 0x8CE0;
    public const uint ActiveUniformBlocks = 0x8A36, CullFace = 0x0B44;

    private static void* Buscar(string nombre)
    {
        nint texto = Marshal.StringToHGlobalAnsi(nombre);
        void* direccion = Rlgl.GetProcAddress((sbyte*)texto);
        Marshal.FreeHGlobal(texto);
        return direccion;
    }

    private static readonly delegate* unmanaged<uint, void> enable = (delegate* unmanaged<uint, void>)Buscar("glEnable"), disable = (delegate* unmanaged<uint, void>)Buscar("glDisable"),
        useProgram = (delegate* unmanaged<uint, void>)Buscar("glUseProgram"), activeTexture = (delegate* unmanaged<uint, void>)Buscar("glActiveTexture"), bindVertexArray = (delegate* unmanaged<uint, void>)Buscar("glBindVertexArray");
    private static readonly delegate* unmanaged<int, uint*, void> genBuffers = (delegate* unmanaged<int, uint*, void>)Buscar("glGenBuffers"),
        genTextures = (delegate* unmanaged<int, uint*, void>)Buscar("glGenTextures"), deleteTextures = (delegate* unmanaged<int, uint*, void>)Buscar("glDeleteTextures"),
        genFramebuffers = (delegate* unmanaged<int, uint*, void>)Buscar("glGenFramebuffers"), genVertexArrays = (delegate* unmanaged<int, uint*, void>)Buscar("glGenVertexArrays");
    private static readonly delegate* unmanaged<uint, uint, void> bindBuffer = (delegate* unmanaged<uint, uint, void>)Buscar("glBindBuffer"),
        bindTexture = (delegate* unmanaged<uint, uint, void>)Buscar("glBindTexture"), bindFramebuffer = (delegate* unmanaged<uint, uint, void>)Buscar("glBindFramebuffer");
    private static readonly delegate* unmanaged<uint, uint, int, void> texParameter = (delegate* unmanaged<uint, uint, int, void>)Buscar("glTexParameteri");
    private static readonly delegate* unmanaged<uint, int, int, int, int, int, uint, uint, void*, void> texImage = (delegate* unmanaged<uint, int, int, int, int, int, uint, uint, void*, void>)Buscar("glTexImage2D");
    private static readonly delegate* unmanaged<uint, uint, uint, uint, int, void> framebufferTexture = (delegate* unmanaged<uint, uint, uint, uint, int, void>)Buscar("glFramebufferTexture2D");
    private static readonly delegate* unmanaged<uint, nint, void*, uint, void> bufferData = (delegate* unmanaged<uint, nint, void*, uint, void>)Buscar("glBufferData");
    private static readonly delegate* unmanaged<uint, uint, uint, void> bindBufferBase = (delegate* unmanaged<uint, uint, uint, void>)Buscar("glBindBufferBase"),
        uniformBlockBinding = (delegate* unmanaged<uint, uint, uint, void>)Buscar("glUniformBlockBinding");
    private static readonly delegate* unmanaged<uint, sbyte*, uint> blockIndex = (delegate* unmanaged<uint, sbyte*, uint>)Buscar("glGetUniformBlockIndex");
    private static readonly delegate* unmanaged<uint, sbyte*, int> uniformLocation = (delegate* unmanaged<uint, sbyte*, int>)Buscar("glGetUniformLocation");
    private static readonly delegate* unmanaged<uint, uint, int*, void> getProgram = (delegate* unmanaged<uint, uint, int*, void>)Buscar("glGetProgramiv");
    private static readonly delegate* unmanaged<int, int, void> uniform1 = (delegate* unmanaged<int, int, void>)Buscar("glUniform1i");
    private static readonly delegate* unmanaged<int, int, int, int, void> viewport = (delegate* unmanaged<int, int, int, int, void>)Buscar("glViewport");
    private static readonly delegate* unmanaged<uint, int, int, void> drawArrays = (delegate* unmanaged<uint, int, int, void>)Buscar("glDrawArrays");

    public static void Enable(uint que) => enable(que);
    public static void Disable(uint que) => disable(que);
    public static void UseProgram(uint programa) => useProgram(programa);
    public static void BindVertexArray(uint id) => bindVertexArray(id);
    public static void BindFramebuffer(uint id) => bindFramebuffer(Framebuffer, id);
    public static void Viewport(int ancho, int alto) => viewport(0, 0, ancho, alto);
    public static void DrawArrays(uint forma, int vertices) => drawArrays(forma, 0, vertices);
    public static void DeleteTexture(uint id) => deleteTextures(1, &id);
    public static uint GenBuffer() { uint id; genBuffers(1, &id); return id; }
    public static uint GenFramebuffer() { uint id; genFramebuffers(1, &id); return id; }
    public static uint GenVertexArray() { uint id; genVertexArrays(1, &id); return id; }

    public static void BindTexture(uint unidad, uint id)
    {
        activeTexture(Texture0 + unidad);
        bindTexture(Texture2D, id);
    }

    // Una imagen vacía con 16 bits con decimales por canal, que se lee mezclando pixeles vecinos y sin repetirse.
    public static uint CrearImagen(int ancho, int alto)
    {
        uint id;
        genTextures(1, &id);
        BindTexture(0, id);
        texImage(Texture2D, 0, (int)Rgba16f, ancho, alto, 0, Rgba, HalfFloat, null);
        texParameter(Texture2D, MinFilter, (int)Linear);
        texParameter(Texture2D, MagFilter, (int)Linear);
        texParameter(Texture2D, WrapS, (int)ClampToEdge);
        texParameter(Texture2D, WrapT, (int)ClampToEdge);
        return id;
    }

    public static void UnirImagen(uint marco, uint imagen)
    {
        BindFramebuffer(marco);
        framebufferTexture(Framebuffer, ColorAttachment0, Texture2D, imagen, 0);
    }

    // Escribe un bloque de uniforms y lo pone en su dirección.
    public static void Escribir(uint bloque, uint direccion, float[] numeros)
    {
        bindBuffer(UniformBuffer, bloque);
        fixed (float* p = numeros) bufferData(UniformBuffer, numeros.Length * sizeof(float), p, DynamicDraw);
        bindBufferBase(UniformBuffer, direccion, bloque);
    }

    // Cada bloque del shader lee de una dirección: 0 para los datos de la pantalla y 1 para los ajustes del pase.
    public static void NumerarBloques(uint programa)
    {
        int cuantos;
        getProgram(programa, ActiveUniformBlocks, &cuantos);
        fixed (byte* nombre = "DatosLienzo\0"u8)
        {
            uint datos = blockIndex(programa, (sbyte*)nombre);
            for (uint b = 0; b < cuantos; b++) uniformBlockBinding(programa, b, b == datos ? 0u : 1u);
        }
    }

    // El sampler con este nombre lee de esta unidad de textura.
    public static void NumerarImagen(uint programa, string nombre, int unidad)
    {
        nint texto = Marshal.StringToHGlobalAnsi(nombre);
        uniform1(uniformLocation(programa, (sbyte*)texto), unidad);
        Marshal.FreeHGlobal(texto);
    }
}
```

`Program.cs` abre la ventana y une las dos partes:

```csharp title="Program.cs" plain=true
using System.Numerics;
using Raylib_cs;

Raylib.SetConfigFlags(ConfigFlags.ResizableWindow | ConfigFlags.VSyncHint);
Raylib.InitWindow(960, 600, "Espacio: lanzar el ataque");

var ataque = new Ataque();
var pintor = new Pintor();

while (!Raylib.WindowShouldClose())
{
    if (Raylib.IsKeyPressed(KeyboardKey.Space)) ataque.Lanzar();
    if (Raylib.IsKeyPressed(KeyboardKey.P)) ataque.Pausa = !ataque.Pausa;
    if (Raylib.IsKeyPressed(KeyboardKey.I)) ataque.IrA(3.36f);    // el impacto
    if (Raylib.IsKeyPressed(KeyboardKey.Right)) ataque.IrA(ataque.Segundos + 0.05f);
    if (Raylib.IsKeyPressed(KeyboardKey.Left)) ataque.IrA(ataque.Segundos - 0.05f);
    ataque.Avanzar(Raylib.GetFrameTime());

    int ancho = Raylib.GetRenderWidth(), alto = Raylib.GetRenderHeight();
    ataque.MirarDesde(new Vector3(0f, 0.0646f, 3.5858f), new Vector3(0f, -0.25f, 0.1f), (float)ancho / alto);

    Raylib.BeginDrawing();
    pintor.Dibujar(ataque, ancho, alto);
    Raylib.EndDrawing();
}
Raylib.CloseWindow();
```
:::
:::xna
> [!SCENE] p_xna

### En {{engine}}

| Qué necesita el pase | Qué usa |
| --- | --- |
| El shader | Un `Effect` |
| Una imagen con decimales | Un `RenderTarget2D` con el formato `HalfVector4` |
| Los valores | `Parameters["Ajustes_Brillo"]`: el campo, una raya y el nombre |
| El triángulo | Tres `Esquina`, con `DrawUserPrimitives` |

El compilador quita los valores que un shader no usa. Entonces su parámetro no existe y vale `null`. Por eso el código escribe `?.SetValue`.
:::
:::fna

FNA tiene dos diferencias:

- Las imágenes no son parámetros. Van por número en `GraphicsDevice.Textures`, en el mismo orden en que el shader las declara.
- Las matrices se envían con `SetValueTranspose`.
:::
:::xna

> [!SCENE] xna_load

**Al empezar**, crea un `Effect` por pase. También define `Esquina`, el dato de cada vértice:

```csharp title="Pintor.cs" plain=true part=true
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

// Lo que viaja a la tarjeta por cada esquina del triángulo: su número.
public readonly struct Esquina(float indice) : IVertexType
{
    private static readonly VertexDeclaration Forma = new(
        new VertexElement(0, VertexElementFormat.Single, VertexElementUsage.TextureCoordinate, 0));

    public readonly float Indice = indice;

    VertexDeclaration IVertexType.VertexDeclaration => Forma;
}

// Dibuja la lista de pases de Ataque.cs.
public class Pintor
{
    private static readonly Esquina[] Triangulo = [new(0f), new(1f), new(2f)];

    private readonly GraphicsDevice tarjeta;
    private readonly Effect[] shaders = new Effect[Ataque.Pases.Length];
    private readonly RenderTarget2D?[] imagenes = new RenderTarget2D?[Ataque.Pases.Length];
    private int ancho, alto;

    public Pintor(GraphicsDevice tarjeta)
    {
        this.tarjeta = tarjeta;
        for (int i = 0; i < shaders.Length; i++) shaders[i] = new Effect(tarjeta, Compilados.Leer(Ataque.Pases[i].Shader));
    }

    private static bool EsElUltimo(int i) => i == Ataque.Pases.Length - 1;
```

**Cuando cambia la ventana**, crea las imágenes:

```csharp title="Pintor.cs" plain=true part=true
    // Las imágenes dependen del tamaño de la ventana: se crean de nuevo cada vez que cambia.
    private void Preparar(int nuevoAncho, int nuevoAlto)
    {
        if (nuevoAncho == ancho && nuevoAlto == alto) return;
        (ancho, alto) = (nuevoAncho, nuevoAlto);

        // HalfVector4 son 16 bits con decimales por canal: la luz puede pasar de 1 y el alfa puede guardar una distancia.
        for (int i = 0; i < imagenes.Length - 1; i++)
        {
            imagenes[i]?.Dispose();
            var (w, h) = Ataque.Pases[i].Tamano(ancho, alto);
            imagenes[i] = new RenderTarget2D(tarjeta, w, h, false, SurfaceFormat.HalfVector4, DepthFormat.None);
        }
    }
```

**En cada fotograma**, elige dónde dibuja, envía los valores, conecta las imágenes y dibuja el triángulo:
:::
:::monogame kni
```csharp title="Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, int ventanaAncho, int ventanaAlto)
    {
        Preparar(ventanaAncho, ventanaAlto);
        tarjeta.BlendState = BlendState.Opaque;
        tarjeta.DepthStencilState = DepthStencilState.None;
        tarjeta.RasterizerState = RasterizerState.CullNone;

        for (int i = 0; i < shaders.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            Effect shader = shaders[i];
            var (w, h) = pase.Tamano(ancho, alto);

            // El destino: su imagen, o la ventana si es el último pase.
            tarjeta.SetRenderTarget(imagenes[i]);

            // Tamaño, tiempo, y el sentido de la altura: uno para las imágenes y el contrario para la ventana.
            bool ventana = EsElUltimo(i);
            shader.Parameters["Datos_Resolution"]?.SetValue(new Vector2(w, h));
            shader.Parameters["Datos_Time"]?.SetValue(ataque.Segundos);
            shader.Parameters["Datos_Filas"]?.SetValue(ventana ? 0f : -1f);
            shader.Parameters["Datos_Ventana"]?.SetValue(ventana ? 1f : 0f);
            foreach (Valor valor in pase.Valores) Escribir(shader.Parameters[$"Ajustes_{valor.Nombre}"], ataque.Leer(valor));

            for (int n = 0; n < pase.Lee.Length; n++)
            {
                shader.Parameters[pase.Lee[n].Nombre]?.SetValue(imagenes[pase.Lee[n].Pase]);
                tarjeta.SamplerStates[n] = SamplerState.LinearClamp;
            }

            shader.CurrentTechnique.Passes[0].Apply();
            tarjeta.DrawUserPrimitives(PrimitiveType.TriangleList, Triangulo, 0, 1);
        }
    }

    // Un parámetro es null cuando el shader no usa ese valor: no hay nada que escribir.
    private static void Escribir(EffectParameter? parametro, float[] v)
    {
        switch (v.Length)
        {
            case 1: parametro?.SetValue(v[0]); break;
            case 4: parametro?.SetValue(new Vector4(v[0], v[1], v[2], v[3])); break;
            case 16: parametro?.SetValue(new Matrix(v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], v[11], v[12], v[13], v[14], v[15])); break;
        }
    }
}
```
:::
:::fna
```csharp title="Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, int ventanaAncho, int ventanaAlto)
    {
        Preparar(ventanaAncho, ventanaAlto);
        tarjeta.BlendState = BlendState.Opaque;
        tarjeta.DepthStencilState = DepthStencilState.None;
        tarjeta.RasterizerState = RasterizerState.CullNone;

        for (int i = 0; i < shaders.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            Effect shader = shaders[i];
            var (w, h) = pase.Tamano(ancho, alto);

            // El destino: su imagen, o la ventana si es el último pase.
            tarjeta.SetRenderTarget(imagenes[i]);

            // Tamaño, tiempo, y el sentido de la altura: uno para las imágenes y el contrario para la ventana.
            bool ventana = EsElUltimo(i);
            shader.Parameters["Datos_Resolution"]?.SetValue(new Vector2(w, h));
            shader.Parameters["Datos_Time"]?.SetValue(ataque.Segundos);
            shader.Parameters["Datos_Filas"]?.SetValue(ventana ? 0f : -1f);
            shader.Parameters["Datos_Ventana"]?.SetValue(ventana ? 1f : 0f);
            foreach (Valor valor in pase.Valores) Escribir(shader.Parameters[$"Ajustes_{valor.Nombre}"], ataque.Leer(valor));

            for (int n = 0; n < pase.Lee.Length; n++)
            {
                // En FNA las imágenes van por número, en el orden en que las declara el shader.
                tarjeta.Textures[n] = imagenes[pase.Lee[n].Pase];
                tarjeta.SamplerStates[n] = SamplerState.LinearClamp;
            }

            shader.CurrentTechnique.Passes[0].Apply();
            tarjeta.DrawUserPrimitives(PrimitiveType.TriangleList, Triangulo, 0, 1);
        }
    }

    // Un parámetro es null cuando el shader no usa ese valor: no hay nada que escribir.
    // FNA espera las matrices por columnas: SetValueTranspose las da la vuelta.
    private static void Escribir(EffectParameter? parametro, float[] v)
    {
        switch (v.Length)
        {
            case 1: parametro?.SetValue(v[0]); break;
            case 4: parametro?.SetValue(new Vector4(v[0], v[1], v[2], v[3])); break;
            case 16: parametro?.SetValueTranspose(new Matrix(v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], v[11], v[12], v[13], v[14], v[15])); break;
        }
    }
}
```
:::
:::xna

`BlendState.Opaque` es necesario. Con otro valor, la tarjeta mezcla el resultado con lo que había debajo y usa el alfa como transparencia. Pero aquí el alfa es una distancia.

`Compilados.cs` une el nombre de la lista con los bytes del shader:
:::
:::monogame
```csharp title="Compilados.cs" plain=true
using ShadersProduccion;
using YotsubaShader;

// Los bytes de cada shader. Los escribió el comando add.
public static class Compilados
{
    public static byte[] Leer(string shader) => shader switch
    {
        "Escenario" => new Escenario().ToMGFX(MonoGamePlatform.DesktopGL),
        "HuellaDelAtaque" => new HuellaDelAtaque().ToMGFX(MonoGamePlatform.DesktopGL),
        "LuzDelAtaque" => new LuzDelAtaque().ToMGFX(MonoGamePlatform.DesktopGL),
        "OndaDeChoque" => new OndaDeChoque().ToMGFX(MonoGamePlatform.DesktopGL),
        "BajarLuz" => new BajarLuz().ToMGFX(MonoGamePlatform.DesktopGL),
        "SumarLuz" => new SumarLuz().ToMGFX(MonoGamePlatform.DesktopGL),
        "TablaDeColor" => new TablaDeColor().ToMGFX(MonoGamePlatform.DesktopGL),
        "ImagenDelAtaque" => new ImagenDelAtaque().ToMGFX(MonoGamePlatform.DesktopGL),
        _ => throw new ArgumentException($"No hay ningún shader llamado {shader}."),
    };
}
```
:::
:::kni
```csharp title="Compilados.cs" plain=true
using ShadersProduccion;
using YotsubaShader;

// Los bytes de cada shader. Los escribió el comando add.
public static class Compilados
{
    public static byte[] Leer(string shader) => shader switch
    {
        "Escenario" => new Escenario().ToKNIWebGL_FX(),
        "HuellaDelAtaque" => new HuellaDelAtaque().ToKNIWebGL_FX(),
        "LuzDelAtaque" => new LuzDelAtaque().ToKNIWebGL_FX(),
        "OndaDeChoque" => new OndaDeChoque().ToKNIWebGL_FX(),
        "BajarLuz" => new BajarLuz().ToKNIWebGL_FX(),
        "SumarLuz" => new SumarLuz().ToKNIWebGL_FX(),
        "TablaDeColor" => new TablaDeColor().ToKNIWebGL_FX(),
        "ImagenDelAtaque" => new ImagenDelAtaque().ToKNIWebGL_FX(),
        _ => throw new ArgumentException($"No hay ningún shader llamado {shader}."),
    };
}
```
:::
:::fna
```csharp title="Compilados.cs" plain=true
using ShadersProduccion;
using YotsubaShader;

// Los bytes de cada shader. Los escribió el comando add.
public static class Compilados
{
    public static byte[] Leer(string shader) => shader switch
    {
        "Escenario" => new Escenario().ToFNA_FX(),
        "HuellaDelAtaque" => new HuellaDelAtaque().ToFNA_FX(),
        "LuzDelAtaque" => new LuzDelAtaque().ToFNA_FX(),
        "OndaDeChoque" => new OndaDeChoque().ToFNA_FX(),
        "BajarLuz" => new BajarLuz().ToFNA_FX(),
        "SumarLuz" => new SumarLuz().ToFNA_FX(),
        "TablaDeColor" => new TablaDeColor().ToFNA_FX(),
        "ImagenDelAtaque" => new ImagenDelAtaque().ToFNA_FX(),
        _ => throw new ArgumentException($"No hay ningún shader llamado {shader}."),
    };
}
```
:::
:::xna

`Program.cs` abre la ventana y une las partes:

```csharp title="Program.cs" plain=true
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

using var juego = new MiJuego();
juego.Run();

public class MiJuego : Game
{
    private readonly Ataque ataque = new();
    private Pintor pintor = null!;
    private KeyboardState antes;

    public MiJuego()
    {
        _ = new GraphicsDeviceManager(this)
        {
            GraphicsProfile = GraphicsProfile.HiDef,    // permite imágenes con decimales
            PreferredBackBufferWidth = 960,
            PreferredBackBufferHeight = 600,
        };
        Window.Title = "Espacio: lanzar el ataque";
        Window.AllowUserResizing = true;
    }

    protected override void LoadContent() => pintor = new Pintor(GraphicsDevice);

    protected override void Update(GameTime tiempo)
    {
        KeyboardState teclas = Keyboard.GetState();
        bool Pulsada(Keys tecla) => teclas.IsKeyDown(tecla) && antes.IsKeyUp(tecla);

        if (Pulsada(Keys.Space)) ataque.Lanzar();
        if (Pulsada(Keys.P)) ataque.Pausa = !ataque.Pausa;
        if (Pulsada(Keys.I)) ataque.IrA(3.36f);    // el impacto
        if (Pulsada(Keys.Right)) ataque.IrA(ataque.Segundos + 0.05f);
        if (Pulsada(Keys.Left)) ataque.IrA(ataque.Segundos - 0.05f);
        if (Pulsada(Keys.Escape)) Exit();

        antes = teclas;
        ataque.Avanzar((float)tiempo.ElapsedGameTime.TotalSeconds);
        base.Update(tiempo);
    }

    protected override void Draw(GameTime tiempo)
    {
        int ancho = GraphicsDevice.PresentationParameters.BackBufferWidth;
        int alto = GraphicsDevice.PresentationParameters.BackBufferHeight;
        ataque.MirarDesde(new(0f, 0.0646f, 3.5858f), new(0f, -0.25f, 0.1f), (float)ancho / alto);
        pintor.Dibujar(ataque, ancho, alto);
        base.Draw(tiempo);
    }
}
```
:::
:::godot
> [!SCENE] p_godot

### En Godot

En Godot no das una orden para cada pase. Colocas nodos, y Godot los dibuja en orden:

| Qué necesita el pase | Qué usa |
| --- | --- |
| Una imagen con decimales | Un `SubViewport` con `use_hdr_2d` |
| El shader | Un `ShaderMaterial` en un `MeshInstance2D` |
| Las imágenes que lee | `get_texture()` del `SubViewport` de otro pase |
| Los valores | `Ajustes_Brillo`: el campo, una raya y el nombre |

Dos detalles deciden si sale bien:

- **`transparent_bg`.** Sin él, Godot pone el alfa a 1 y pierdes la distancia.
- **`blend_disabled`.** Sin él, Godot usa el alfa como transparencia. El código añade esa línea al shader cuando lo carga.

**Al empezar**, crea los nodos y conecta las imágenes:

```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
class_name Pintor
extends Node2D

# Dibuja la lista de pases de ataque.gd. Cada pase es un SubViewport: una imagen que Godot llena en cada fotograma.
var _materiales: Array[ShaderMaterial] = []
var _triangulos: Array[MeshInstance2D] = []
var _imagenes: Array[SubViewport] = []


func _es_el_ultimo(i: int) -> bool:
	return i == Ataque.PASES.size() - 1


func _ready() -> void:
	var triangulo := _crear_triangulo()
	for i in Ataque.PASES.size():
		var suyo := ShaderMaterial.new()
		suyo.shader = _leer_shader(Ataque.PASES[i].shader)
		var dibujo := MeshInstance2D.new()
		dibujo.mesh = triangulo
		dibujo.material = suyo
		_materiales.append(suyo)
		_triangulos.append(dibujo)
		if _es_el_ultimo(i):
			add_child(dibujo)  # el último pase se dibuja en la ventana
			continue
		var imagen := SubViewport.new()
		imagen.use_hdr_2d = true  # 16 bits con decimales por canal
		imagen.transparent_bg = true  # conserva el alfa
		imagen.disable_3d = true
		imagen.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(imagen)
		imagen.add_child(dibujo)
		_imagenes.append(imagen)

	for i in Ataque.PASES.size():
		for nombre in Ataque.PASES[i].lee:
			_materiales[i].set_shader_parameter(nombre, _imagenes[Ataque.PASES[i].lee[nombre]].get_texture())
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs"
using Godot;

// Dibuja la lista de pases de Ataque.cs. Cada pase es un SubViewport: una imagen que Godot llena en cada fotograma.
public partial class Pintor : Node2D
{
    private readonly ShaderMaterial[] materiales = new ShaderMaterial[Ataque.Pases.Length];
    private readonly MeshInstance2D[] triangulos = new MeshInstance2D[Ataque.Pases.Length];
    private readonly SubViewport?[] imagenes = new SubViewport?[Ataque.Pases.Length];

    private static bool EsElUltimo(int i) => i == Ataque.Pases.Length - 1;

    public override void _Ready()
    {
        ArrayMesh triangulo = CrearTriangulo();
        for (int i = 0; i < Ataque.Pases.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            materiales[i] = new ShaderMaterial { Shader = LeerShader(pase.Shader) };
            triangulos[i] = new MeshInstance2D { Mesh = triangulo, Material = materiales[i] };
            if (EsElUltimo(i))
            {
                AddChild(triangulos[i]);    // el último pase se dibuja en la ventana
            }
            else
            {
                imagenes[i] = new SubViewport
                {
                    UseHdr2D = true,        // 16 bits con decimales por canal
                    TransparentBg = true,   // conserva el alfa
                    Disable3D = true,
                    RenderTargetUpdateMode = SubViewport.UpdateMode.Always,
                };
                AddChild(imagenes[i]);
                imagenes[i]!.AddChild(triangulos[i]);
            }
        }

        for (int i = 0; i < Ataque.Pases.Length; i++)
        {
            foreach (var (nombre, otro) in Ataque.Pases[i].Lee) materiales[i].SetShaderParameter(nombre, imagenes[otro]!.GetTexture());
        }
    }
```

Dos funciones le ayudan: una lee el shader y la otra crea el triángulo.

```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
# Godot mezcla cada dibujo con lo que hay debajo. Un pase reemplaza la imagen entera, también el alfa: blend_disabled.
func _leer_shader(archivo: String) -> Shader:
	var codigo := FileAccess.get_file_as_string("res://yotsuba_shaders/ShadersProduccion/%s.canvasitem.gdshader" % archivo)
	var shader := Shader.new()
	shader.code = codigo.replace("shader_type canvas_item;", "shader_type canvas_item;\nrender_mode blend_disabled, unshaded;")
	return shader


# Las tres esquinas que calcula Cubrir. Godot las necesita también aquí para saber qué zona ocupa el dibujo.
func _crear_triangulo() -> ArrayMesh:
	var datos := []
	datos.resize(Mesh.ARRAY_MAX)
	datos[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(-1, -1), Vector2(3, -1), Vector2(-1, 3)])
	var malla := ArrayMesh.new()
	malla.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, datos)
	return malla
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs"
    // Godot mezcla cada dibujo con lo que hay debajo. Un pase reemplaza la imagen entera, también el alfa: blend_disabled.
    private static Shader LeerShader(string nombre)
    {
        string codigo = Godot.FileAccess.GetFileAsString($"res://yotsuba_shaders/ShadersProduccion/{nombre}.canvasitem.gdshader");
        return new Shader { Code = codigo.Replace("shader_type canvas_item;", "shader_type canvas_item;\nrender_mode blend_disabled, unshaded;") };
    }

    // Las tres esquinas que calcula Cubrir. Godot las necesita también aquí para saber qué zona ocupa el dibujo.
    private static ArrayMesh CrearTriangulo()
    {
        var datos = new Godot.Collections.Array();
        datos.Resize((int)Mesh.ArrayType.Max);
        datos[(int)Mesh.ArrayType.Vertex] = new[] { new Vector2(-1, -1), new Vector2(3, -1), new Vector2(-1, 3) };
        var malla = new ArrayMesh();
        malla.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, datos);
        return malla;
    }
```

**En cada fotograma**, ajusta los tamaños y envía los valores. Dibujar es trabajo de Godot:

```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
func preparar(ataque: Ataque, ventana: Vector2i) -> void:
	for i in Ataque.PASES.size():
		var pase: Dictionary = Ataque.PASES[i]
		var lado := Ataque.tamano(pase, ventana)
		var en_ventana := _es_el_ultimo(i)
		if not en_ventana:
			_imagenes[i].size = lado

		# El shader coloca las esquinas entre -1 y 1. El nodo las lleva a pixeles: el centro y la mitad del tamaño.
		_triangulos[i].position = Vector2(lado) / 2.0
		_triangulos[i].scale = Vector2(lado) / 2.0

		# Tamaño, tiempo, y el sentido de la altura: uno para las imágenes y el contrario para la ventana.
		var suyo := _materiales[i]
		suyo.set_shader_parameter("Datos_Resolution", Vector2(lado))
		suyo.set_shader_parameter("Datos_Time", ataque.segundos)
		suyo.set_shader_parameter("Datos_Filas", 0.0 if en_ventana else 1.0)
		suyo.set_shader_parameter("Datos_Ventana", -1.0 if en_ventana else 0.0)
		for nombre in pase.valores:
			suyo.set_shader_parameter("Ajustes_" + nombre, ataque.leer(nombre, pase.valores[nombre]))
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs"
    public void Preparar(Ataque ataque, int ancho, int alto)
    {
        for (int i = 0; i < Ataque.Pases.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            var (w, h) = pase.Tamano(ancho, alto);
            if (imagenes[i] is { } imagen) imagen.Size = new Vector2I(w, h);

            // El shader coloca las esquinas entre -1 y 1. El nodo las lleva a pixeles: el centro y la mitad del tamaño.
            triangulos[i].Position = new Vector2(w, h) / 2f;
            triangulos[i].Scale = new Vector2(w, h) / 2f;

            // Tamaño, tiempo, y el sentido de la altura: uno para las imágenes y el contrario para la ventana.
            bool ventana = EsElUltimo(i);
            ShaderMaterial material = materiales[i];
            material.SetShaderParameter("Datos_Resolution", new Vector2(w, h));
            material.SetShaderParameter("Datos_Time", ataque.Segundos);
            material.SetShaderParameter("Datos_Filas", ventana ? 0f : 1f);
            material.SetShaderParameter("Datos_Ventana", ventana ? -1f : 0f);
            foreach (Valor valor in pase.Valores) material.SetShaderParameter($"Ajustes_{valor.Nombre}", Convertir(ataque.Leer(valor)));
        }
    }

    private static Variant Convertir(float[] v) => v.Length switch
    {
        1 => v[0],
        4 => new Vector4(v[0], v[1], v[2], v[3]),
        _ => new Projection(new Vector4(v[0], v[1], v[2], v[3]), new Vector4(v[4], v[5], v[6], v[7]),
            new Vector4(v[8], v[9], v[10], v[11]), new Vector4(v[12], v[13], v[14], v[15])),
    };
}
```

El orden de los `SubViewport` en el árbol es el orden de la lista. Así cada pase lee lo que se acaba de dibujar, y no la imagen del fotograma anterior.

El nodo principal une las dos partes:

```gdscript tab="GDScript" title="JuegoGodot/mi_juego.gd"
extends Node2D

var _ataque := Ataque.new()
var _pintor := Pintor.new()


func _ready() -> void:
	add_child(_pintor)
	get_window().title = "Espacio: lanzar el ataque"


func _process(delta: float) -> void:
	_ataque.avanzar(delta)
	var ventana := get_viewport_rect().size
	_ataque.mirar_desde(Vector3(0, 0.0646, 3.5858), Vector3(0, -0.25, 0.1), ventana.x / ventana.y)
	_pintor.preparar(_ataque, Vector2i(ventana))


func _unhandled_key_input(evento: InputEvent) -> void:
	if not evento.is_pressed() or evento.is_echo():
		return
	match evento.keycode:
		KEY_SPACE: _ataque.lanzar()
		KEY_P: _ataque.pausa = not _ataque.pausa
		KEY_I: _ataque.ir_a(3.36)  # el impacto
		KEY_RIGHT: _ataque.ir_a(_ataque.segundos + 0.05)
		KEY_LEFT: _ataque.ir_a(_ataque.segundos - 0.05)
		KEY_ESCAPE: get_tree().quit()
```

```csharp tab="C#" title="JuegoGodot/MiJuego.cs"
using Godot;

public partial class MiJuego : Node2D
{
    private readonly Ataque ataque = new();
    private readonly Pintor pintor = new();

    public override void _Ready()
    {
        AddChild(pintor);
        GetWindow().Title = "Espacio: lanzar el ataque";
    }

    public override void _Process(double delta)
    {
        ataque.Avanzar((float)delta);
        Vector2 tamano = GetViewportRect().Size;
        ataque.MirarDesde(new(0f, 0.0646f, 3.5858f), new(0f, -0.25f, 0.1f), tamano.X / tamano.Y);
        pintor.Preparar(ataque, (int)tamano.X, (int)tamano.Y);
    }

    public override void _UnhandledKeyInput(InputEvent evento)
    {
        if (evento is not InputEventKey { Pressed: true, Echo: false } tecla) return;
        switch (tecla.Keycode)
        {
            case Key.Space: ataque.Lanzar(); break;
            case Key.P: ataque.Pausa = !ataque.Pausa; break;
            case Key.I: ataque.IrA(3.36f); break;    // el impacto
            case Key.Right: ataque.IrA(ataque.Segundos + 0.05f); break;
            case Key.Left: ataque.IrA(ataque.Segundos - 0.05f); break;
            case Key.Escape: GetTree().Quit(); break;
        }
    }
}
```
:::
:::unity
> [!SCENE] p_unity

### En Unity

| Qué necesita el pase | Qué usa |
| --- | --- |
| El shader | Un `Material` |
| Una imagen con decimales | Una `RenderTexture` con el formato `ARGBHalf` |
| Los valores | `Ajustes_Brillo`: el campo, una raya y el nombre |
| El triángulo | `DrawProcedural` dentro de un `CommandBuffer` |

Unity no dibuja un triángulo que mira hacia atrás. Al cambiar el signo de `Filas`, el triángulo se da la vuelta. Por eso el código envía las esquinas en los dos sentidos: siempre hay uno que se ve.

```csharp title="Assets/Pintor.cs" plain=true part=true
using UnityEngine;
using UnityEngine.Rendering;

// Dibuja la lista de pases de Ataque.cs con un CommandBuffer: una lista de órdenes para la tarjeta.
public class Pintor
{
    private readonly Material[] materiales = new Material[Ataque.Pases.Length];
    private readonly RenderTexture[] imagenes = new RenderTexture[Ataque.Pases.Length];
    private readonly CommandBuffer ordenes = new() { name = "Ataque" };

    // El orden de las esquinas, en los dos sentidos: Unity no dibuja un triángulo que mira hacia atrás.
    private readonly GraphicsBuffer esquinas = new(GraphicsBuffer.Target.Index, 6, sizeof(int));
    private int ancho, alto;

    public Pintor()
    {
        esquinas.SetData(new[] { 0, 1, 2, 0, 2, 1 });
        for (int i = 0; i < materiales.Length; i++)
        {
            materiales[i] = new Material(Resources.Load<Shader>("ShadersProduccion/" + Ataque.Pases[i].Shader));
        }
    }

    private static bool EsElUltimo(int i) => i == Ataque.Pases.Length - 1;
```

**Cuando cambia la ventana**, crea las imágenes:

```csharp title="Assets/Pintor.cs" plain=true part=true
    // Las imágenes dependen del tamaño de la ventana: se crean de nuevo cada vez que cambia.
    private void Preparar(int nuevoAncho, int nuevoAlto)
    {
        if (nuevoAncho == ancho && nuevoAlto == alto) return;
        (ancho, alto) = (nuevoAncho, nuevoAlto);

        // ARGBHalf son 16 bits con decimales por canal: la luz puede pasar de 1 y el alfa puede guardar una distancia.
        for (int i = 0; i < imagenes.Length - 1; i++)
        {
            if (imagenes[i] != null) imagenes[i].Release();
            var (w, h) = Ataque.Pases[i].Tamano(ancho, alto);
            imagenes[i] = new RenderTexture(w, h, 0, RenderTextureFormat.ARGBHalf, RenderTextureReadWrite.Linear)
            {
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp,
            };
        }
    }
```

**En cada fotograma**, prepara las órdenes. Un `CommandBuffer` es una lista de órdenes. Primero escribes todas y después Unity las ejecuta juntas.

```csharp title="Assets/Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, RenderTexture ventana, int ventanaAncho, int ventanaAlto)
    {
        Preparar(ventanaAncho, ventanaAlto);
        ordenes.Clear();

        // En Direct3D, Metal y Vulkan la primera fila de una imagen es la de arriba. En OpenGL es la de abajo.
        float sentido = SystemInfo.graphicsUVStartsAtTop ? -1f : 1f;

        for (int i = 0; i < materiales.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            Material material = materiales[i];
            var (w, h) = pase.Tamano(ancho, alto);

            // Tamaño, tiempo, y el sentido de la altura: uno para las imágenes y otro para la ventana.
            bool enVentana = EsElUltimo(i);
            material.SetVector("Datos_Resolution", new Vector4(w, h, 0f, 0f));
            material.SetFloat("Datos_Time", ataque.Segundos);
            material.SetFloat("Datos_Filas", enVentana ? 0f : sentido);
            material.SetFloat("Datos_Ventana", !enVentana ? 0f : ventana == null ? 1f : sentido);
            material.SetFloat("Datos_Lineal", QualitySettings.activeColorSpace == ColorSpace.Linear ? 1f : 0f);
            foreach (Valor valor in pase.Valores) Escribir(material, valor.Nombre, ataque.Leer(valor));
            foreach (var (nombre, otro) in pase.Lee) material.SetTexture(nombre, imagenes[otro]);

            if (enVentana) ordenes.SetRenderTarget(ventana);
            else ordenes.SetRenderTarget(imagenes[i]);
            ordenes.DrawProcedural(esquinas, Matrix4x4.identity, material, 0, MeshTopology.Triangles, 6);
        }

        Graphics.ExecuteCommandBuffer(ordenes);
    }
```

Falta escribir un valor. Uno o cuatro números van directos. Una matriz va en cuatro filas:

```csharp title="Assets/Pintor.cs" plain=true part=true
    private static void Escribir(Material material, string nombre, float[] v)
    {
        if (v.Length == 1) material.SetFloat("Ajustes_" + nombre, v[0]);
        else if (v.Length == 4) material.SetVector("Ajustes_" + nombre, new Vector4(v[0], v[1], v[2], v[3]));
        else
        {
            // Una matriz viaja como cuatro filas. En la lista, los números de una misma fila están de cuatro en cuatro.
            string corto = nombre == "ViewProjection" ? "Vista" : "Inversa";
            for (int f = 0; f < 4; f++) material.SetVector("Ajustes_" + corto + "XYZW"[f], new Vector4(v[f], v[4 + f], v[8 + f], v[12 + f]));
        }
    }
}
```

`OnRenderImage` es el método que Unity llama cuando la cámara ha terminado. Ahí entran los pases:

```csharp title="Assets/MiJuego.cs" plain=true
using UnityEngine;

// Va en la cámara. Unity llama a OnRenderImage cuando la cámara termina su imagen.
[RequireComponent(typeof(Camera))]
public class MiJuego : MonoBehaviour
{
    private readonly Ataque ataque = new();
    private Pintor pintor;

    private void Start() => pintor = new Pintor();

    private void Update()
    {
        if (Input.GetKeyDown(KeyCode.Space)) ataque.Lanzar();
        if (Input.GetKeyDown(KeyCode.P)) ataque.Pausa = !ataque.Pausa;
        if (Input.GetKeyDown(KeyCode.I)) ataque.IrA(3.36f);    // el impacto
        if (Input.GetKeyDown(KeyCode.RightArrow)) ataque.IrA(ataque.Segundos + 0.05f);
        if (Input.GetKeyDown(KeyCode.LeftArrow)) ataque.IrA(ataque.Segundos - 0.05f);
        ataque.Avanzar(Time.deltaTime);
    }

    private void OnRenderImage(RenderTexture escena, RenderTexture ventana)
    {
        ataque.MirarDesde(new(0f, 0.0646f, 3.5858f), new(0f, -0.25f, 0.1f), (float)Screen.width / Screen.height);
        pintor.Dibujar(ataque, ventana, Screen.width, Screen.height);
    }
}
```
:::

> [!SCENE] check

## Comprueba que es la misma imagen

«Se parece» no es suficiente. Un error pequeño en un pase se hace grande cuando añades otros diez. Compara:

1. Esta es la imagen del Shader Viewer, con los mismos pases y la misma cámara, en el segundo 3.36:

![El segundo 3.36 en el Shader Viewer](../../assets/production/visor-impacto.jpg)

2. En tu programa, pulsa `I`. Va a ese mismo momento y se queda quieto.
3. Pon las dos imágenes juntas. Mira los bordes de la onda, el color del cielo y los anillos del suelo.

:::monogame kni fna godot unity silknet
Con {{engine}}, menos de 3 valores de cada 1000 son distintos. Están en el borde de las columnas, donde cada tarjeta redondea a su manera.

:::
> [!SCENE] wrong

Las dos imágenes tienen que ser iguales a simple vista.

Si algo no coincide, apaga los pases uno a uno desde el final. El primer pase que esté mal es el que tienes que revisar:

| Qué ves | Dónde mirar |
| --- | --- |
| Todo negro | Un shader sin compilar, o una imagen sin conectar |
| Todo del revés | `Ventana` |
| El círculo no está en el suelo | `Filas`, o la matriz de la cámara |
| No hay resplandor | El formato: 8 bits en lugar de 16 |
| El ataque no se tapa con las columnas | El alfa: la distancia se ha perdido |
| Colores pálidos | El color se convierte dos veces |

El capítulo 25 está dedicado a estos errores.

> [!SCENE] try

## Retos

1. Cambia `Tinte` en `LuzDelAtaque` y en `OndaDeChoque` por un verde. Solo tienes que tocar la lista.
2. Añade una tecla que lance el ataque al doble de velocidad. ¿Qué método cambias?
3. Quita `HuellaDelAtaque` de la lista. ¿Qué números tienes que cambiar en los pases que vienen detrás? Piensa cómo evitarlo con nombres en lugar de números.

## Explícalo tú

Explica qué son las siete preguntas de un pase, y responde a las siete para `SumarLuz`.
