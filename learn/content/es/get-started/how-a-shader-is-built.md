---
title: Cómo se construye un shader
summary: El recorrido que hacen los datos desde tu juego hasta la pantalla, antes de escribir una sola línea.
order: 2
---

> [!SCENE] intro

Ya sabes qué es un shader: una función que la GPU ejecuta muchísimas veces a la vez. Pero saber qué es no te dice cómo se hace uno. ¿Qué recibe esa función? ¿Qué tiene que devolver? ¿Quién la llama, y con qué datos?

> [!SCENE] journey

En este capítulo no vas a escribir código ni a instalar nada. Vas a ver, paso a paso, qué ocurre con los datos desde que tu juego los envía hasta que aparece el dibujo en la pantalla. Todo lo que escribas después en C# corresponde a uno de estos pasos, así que entenderlos te permite entender el código.

> [!SCENE] triangle

El dibujo que vamos a estudiar es este triángulo:

![Un triángulo con una esquina roja, una verde y una azul; por dentro los tres colores se mezclan poco a poco](../../assets/get-started/triangulo.png)

Tiene una esquina roja, una verde y una azul, y por dentro los colores se van mezclando. Parece poca cosa, pero para dibujarlo hacen falta todas las piezas que tiene un shader. Ni una menos.

## 1. Todo se dibuja con triángulos

> [!SCENE] shapes

La GPU sabe dibujar muy pocas figuras, y la que se usa para casi todo es el triángulo. Todo lo demás se arma juntando triángulos:

![Un triángulo con 3 vértices, un rectángulo hecho con 2 triángulos y una figura redonda hecha con 8](../../assets/get-started/triangulos.svg)

Un rectángulo son dos triángulos. Algo redondo son muchos triángulos pequeños. El personaje de un juego en 3D son miles.

A cada esquina de un triángulo se le llama **vértice**. Es una palabra que vas a leer todo el tiempo, y no significa nada más que eso: un punto, una esquina.

Fíjate en el rectángulo: tiene 4 vértices y no 6, porque los dos triángulos comparten dos esquinas.

> [!NOTE]
> ¿Por qué triángulos y no cuadrados o círculos? Porque es la figura más simple que tiene relleno: con tres puntos sale una figura plana, sin dobleces. Por eso la GPU puede rellenarla rápido, y con muchos triángulos se puede armar cualquier otra forma.

## 2. Tu juego manda una lista de vértices

> [!SCENE] list

Para dibujar el triángulo, tu juego le manda a la GPU una lista con sus tres vértices. Y de cada vértice manda los datos que tú decidas. En nuestro caso son dos: dónde está y de qué color es.

| Vértice | Posición | Color |
| --- | --- | --- |
| El de arriba | `(0, 0.8)` | rojo |
| El de abajo a la izquierda | `(-0.8, -0.7)` | verde |
| El de abajo a la derecha | `(0.8, -0.7)` | azul |

Hay dos cosas aquí que conviene tener claras desde ya:

- **Tú decides qué datos lleva cada vértice.** La GPU no te obliga a mandar un color. Podrías mandar solo la posición, o la posición y cinco datos más. Mandas lo que tu shader vaya a necesitar.
- **Para la GPU son solo números.** Ella no sabe que eso es "un color". Ve tres o cuatro números juntos y nada más. El significado se lo das tú dentro del shader.

### ¿Qué puede llevar un vértice?

> [!SCENE] carry

La posición y el color son lo que necesita este triángulo, pero un vértice puede llevar cualquier dato que quieras. Estos son los habituales:

| Dato | Tipo en C# | Para qué sirve |
| --- | --- | --- |
| Posición | `vec2`, `vec3` o `vec4` | dónde está el vértice |
| Color | `vec3` o `vec4` | el color del vértice; `vec4` añade opacidad |
| UV | `vec2` | qué punto de una textura le corresponde a este vértice |
| Normal | `vec3` | hacia dónde apunta la superficie, sirve para la iluminación |
| Tangente | `vec4` | dirección a lo largo de la superficie, sirve para efectos de relieve |
| Índices y pesos de huesos | `vec4` o `uint` | animan a un personaje |
| Datos propios | `float`, `int`, `uint` o un vector | una temperatura, una edad, una marca |

Cada dato es un `float`, un `int` o un `uint`, solo o en grupos de dos, tres o cuatro (`vec2`, `vec3`, `vec4` y sus versiones `int` y `uint`). Una matriz tiene más de cuatro números, así que ocupa varios números de `location`.

La GPU no sabe qué significa nada de esto. Un `vec4` son cuatro números, ya pongas un color o una posición. El significado solo existe en cómo lo usas dentro del shader.

### ¿Qué significan los números de la posición?

> [!SCENE] coords

Tu pantalla puede medir 1920 píxeles de ancho, o 800, o 4000. Para que el mismo dibujo sirva en todas, la GPU no mide la pantalla en píxeles. Usa la misma regla, sea cual sea la pantalla:

![La pantalla vista por la GPU: el centro es (0, 0), la esquina de arriba a la izquierda es (-1, 1) y la de abajo a la derecha es (1, -1)](../../assets/get-started/coordenadas.svg)

- El centro de la pantalla es `(0, 0)`.
- El borde izquierdo es `-1` y el derecho es `1`.
- El borde de abajo es `-1` y el de arriba es `1`.

Así que el vértice `(0, 0.8)` está centrado a lo ancho y casi arriba del todo. Y `(-0.8, -0.7)` está a la izquierda y abajo.

> [!WARNING]
> Si ya programaste algo en 2D, estás acostumbrado a que la Y crece hacia abajo. Aquí es al revés: la Y crece hacia **arriba**.

## 3. La etapa Vertex: una vez por cada vértice

> [!SCENE] vertex

Aquí entra la primera función que escribes tú.

La GPU toma la lista y llama a tu función Vertex una vez por cada vértice. Tres vértices, tres llamadas. En cada llamada le entrega los datos de **un solo** vértice: no ve los otros dos.

Esa función tiene dos trabajos:

1. **Decir dónde queda ese vértice en la pantalla.** Esto es obligatorio. Sin una posición, la GPU no tiene nada que dibujar.
2. **Dejar pasar los datos que la siguiente etapa vaya a necesitar.** Esto es opcional, y tú decides cuáles. En nuestro caso, el color.

En el triángulo queda así:

| | Lo que recibe | Lo que devuelve |
| --- | --- | --- |
| Función Vertex | la posición y el color de un vértice | la posición final y el color |

### "Si la posición ya la mandó mi juego, ¿para qué la devuelvo otra vez?"

> [!SCENE] why

Es la pregunta lógica, porque en nuestro triángulo la función Vertex no cambia nada: recibe una posición y devuelve esa misma.

Pero en un juego de verdad los vértices casi nunca se mandan ya colocados. La forma de un personaje se manda una sola vez, y es la etapa Vertex la que lo mueve por el mapa, lo gira, o lo hace pequeño cuando está lejos de la cámara. Para eso existe: es el lugar donde se decide dónde cae cada punto.

Que en nuestro ejemplo la respuesta sea "donde ya estaba" no quita que alguien tenga que darla.

### La posición final tiene cuatro números, no dos

> [!SCENE] four

Tu juego mandó la posición con dos números, X e Y. Pero la GPU pide la posición final con cuatro:

| Número | Qué es | Qué ponemos en 2D |
| --- | --- | --- |
| 1º | X: izquierda o derecha | el tuyo |
| 2º | Y: abajo o arriba | el tuyo |
| 3º | Z: la profundidad, es decir, la distancia a la cámara | `0` |
| 4º | W: sirve para la perspectiva en 3D | `1` |

Los dos últimos solo importan en 3D. Mientras dibujes en 2D, quédate con esto: los dos primeros son tu X y tu Y, y los otros dos son `0` y `1`.

## 4. La GPU arma el triángulo

> [!SCENE] raster

Este paso no lo escribes tú. Lo hace la GPU sola.

Con las tres posiciones finales ya sabe dónde está el triángulo en la pantalla. Entonces averigua qué píxeles quedan dentro:

![Tres puntos pasan por Vertex, forman un triángulo, la GPU marca los píxeles que toca y Fragment los colorea](../../assets/get-started/etapas.svg)

Cuanto más grande sea la figura, más píxeles toca. Un triángulo pequeño puede tocar unos cientos. Un rectángulo que cubre toda una pantalla Full HD toca los dos millones.

## 5. La interpolación: de tres valores a miles

> [!SCENE] spread

Este paso casi nunca se explica y es necesario para entender todo lo demás.

La función Vertex devolvió tres colores, uno por vértice. Pero el triángulo tiene miles de píxeles. ¿Qué color le llega a cada uno?

La GPU calcula un valor para cada píxel a partir de los tres valores de los vértices. A este cálculo se le llama **interpolación**: cuanto más cerca está un píxel de un vértice, más pesa el valor de ese vértice en el resultado.

![A la izquierda, tres puntos de colores: lo que devolvió Vertex. A la derecha, el triángulo relleno con los colores mezclados: lo que recibe Fragment](../../assets/get-started/reparto.svg)

- Un píxel pegado al vértice rojo recibe casi todo rojo.
- Un píxel a mitad de camino entre el rojo y el verde recibe mitad de cada uno.
- Un píxel justo en el centro recibe un tercio de cada uno.

> [!SCENE] heat

La interpolación no es exclusiva de los colores. La GPU no sabe que son colores: para ella son números, e interpola **cualquier** número que la función Vertex devuelva. Si devuelves una temperatura, cada píxel recibe una temperatura calculada a partir de las tres.

> [!SCENE] important

Esta es la idea más importante del capítulo:

> [!IMPORTANT]
> Lo que devuelve la función Vertex **no es** lo que recibe la función Fragment. Vertex devuelve tres valores, uno por vértice. Fragment recibe miles, uno por píxel, cada uno calculado a partir de esos tres. El dato tiene el mismo nombre en las dos funciones, pero la GPU lo interpola entre una y otra.

En otras fuentes verás el nombre en inglés, *interpolation*.

## 6. La etapa Fragment: una vez por cada píxel

> [!SCENE] fragment

Esta es la segunda función que escribes tú.

La GPU la llama una vez por cada píxel que quedó dentro del triángulo, y en cada llamada le entrega los datos ya interpolados para **ese** píxel.

Tiene un solo trabajo: **devolver el color de ese píxel**.

Un color son cuatro números, y cada uno va de `0` (nada) a `1` (todo). No de 0 a 255:

| Color | Rojo | Verde | Azul | Opacidad |
| --- | --- | --- | --- | --- |
| Rojo | `1` | `0` | `0` | `1` |
| Blanco | `1` | `1` | `1` | `1` |
| Negro | `0` | `0` | `0` | `1` |
| Gris | `0.5` | `0.5` | `0.5` | `1` |
| Amarillo | `1` | `1` | `0` | `1` |

El cuarto número es la opacidad: `1` es un color sólido y `0` es totalmente transparente.

> [!SCENE] freedom

En nuestro triángulo, la función Fragment hace lo más simple posible: recibe el color ya interpolado y lo devuelve sin cambios. El degradado que se ve es el resultado de la interpolación.

Pero podría hacer lo que quisiera con él: oscurecerlo, ignorarlo y devolver rojo, o calcular otro color con una fórmula. En eso consiste escribir shaders, y es lo que harás en los cinco que vienen.

### Lo que una función Fragment no puede hacer

> [!SCENE] isolated

Como la GPU ejecuta la función para miles de píxeles al mismo tiempo, cada llamada es independiente de las demás:

- **No sabe nada de los otros píxeles.** No puede preguntar de qué color quedó el de al lado.
- **No recuerda nada.** Una variable que crees dentro de la función desaparece al terminar. No sirve para el siguiente píxel ni para el siguiente fotograma.
- **No hay un bucle que recorra los píxeles.** La GPU llama a tu función una vez por píxel. Tú escribes lo que se hace con uno solo.

Un píxel solo conoce los datos interpolados que recibe. Si necesita algo más, como el tiempo transcurrido o una foto, tu juego se lo tiene que enviar. Eso lo verás en los shaders 4 y 5.

## 7. Los números de `location`: cómo sabe cada etapa qué dato es cuál

> [!SCENE] slots

Hasta ahora hablamos de "la posición" y "el color" por su nombre. La GPU no usa los nombres: identifica cada dato con un **número**.

Tu juego declara: "la posición es el dato 0 y el color es el dato 1". La función Vertex declara: "leo la posición del dato 0 y el color del dato 1". Los dos coinciden porque usan el mismo número.

Ese número se llama *location*, que en inglés significa "ubicación".

El número de cada dato lo decides tú. La posición no tiene que ser el 0: podrías usar el 0 para el color y el 1 para la posición, siempre que tu juego haga lo mismo. La GPU solo ve el número y el tipo: el 0 son dos `float`; el 1 son cuatro `float`. Cada número admite hasta cuatro valores, y toda GPU ofrece al menos 16 para los datos de vértice. Si te equivocas de número no aparece ningún error: el shader lee otros datos y el dibujo sale mal.

En HLSL el número se escribe como una semántica, `TEXCOORD0` y `TEXCOORD1` en nuestro triángulo. Significa lo mismo con otro nombre.

> [!SCENE] doors

Lo que suele confundir es que **la numeración no es una sola. Hay tres, independientes entre sí.**

Los datos pasan de una parte a otra en tres momentos, y en cada uno la numeración empieza de nuevo:

![El recorrido completo: tu juego, la entrada, Vertex, el paso, Fragment, la salida y la pantalla. Cada conexión numera sus datos desde 0](../../assets/get-started/puertas.svg)

| Conexión | Qué datos pasan | Número 0 | Número 1 |
| --- | --- | --- | --- |
| **Entrada** | Lo que tu juego le envía a Vertex | la posición | el color |
| **Paso** | Lo que Vertex le pasa a Fragment | el color | nada |
| **Salida** | Lo que Fragment devuelve | el color del píxel | nada |

Cada conexión empieza a contar desde 0. Por eso el número 0 aparece tres veces con un dato distinto cada vez: en la entrada es la posición, en el paso es el color, y en la salida es el color final del píxel.

Para identificar un dato necesitas saber las dos cosas: a qué conexión pertenece **y** qué número tiene.

> [!IMPORTANT]
> Aquí es donde suelen aparecer las dudas la primera vez. Vas a ver un `0` junto a la posición en la etapa Vertex, y otro `0` junto al color en la etapa Fragment. No es un error ni significan lo mismo: pertenecen a conexiones distintas.

> [!SCENE] rules

Las reglas son tres:

1. **Dentro de una misma conexión no se repite un número.** No puede haber dos datos con el número 0 en la entrada.
2. **Los dos extremos de una conexión tienen que coincidir.** Si Vertex devuelve el color con el número 0, Fragment tiene que leer el color del número 0. Coinciden el número y el tipo de dato; el nombre da igual.
3. **Los números de conexiones distintas no tienen ninguna relación.**

### ¿Y la posición final? ¿Por qué no tiene número?

> [!SCENE] special

En el diagrama, además del color, el paso lleva otro dato marcado con una estrella en lugar de un número: la posición final.

No tiene número porque no es un dato para tu función Fragment. Es un dato para **la propia GPU**, que lo necesita en el paso 4 para formar el triángulo. Como siempre es obligatorio y siempre sirve para lo mismo, se marca con un nombre especial que la GPU reconoce.

Así que hay dos clases de datos saliendo de Vertex:

- **La posición final**, que usa la GPU.
- **Tus datos**, que llevan un número de `location`. Estos se interpolan y los recibe Fragment.

### ¿Por qué la salida tiene número, si solo sale un color?

Porque un shader puede pintar en varias imágenes a la vez, y el número dice en cuál. Es algo avanzado que no vas a necesitar en este tutorial. Casi siempre se pinta en una sola, y esa es la número `0`.

### Cinco estilos: tú eliges

> [!SCENE] styles

El número entre corchetes, `location`, es la forma de GLSL, el lenguaje de OpenGL y Vulkan. HLSL, el lenguaje de DirectX, indica lo mismo con una palabra y un índice, como `TEXCOORD0`. Metal, WebGPU y SPIR-V también usan sus propias palabras. ¿Cuál escribes? **El que ya conozcas.** Yotsuba Shader tiene cinco estilos: **GLSL, HLSL, MSL (Metal), WGSL (WebGPU) y SPIR-V**. Solo cambian las palabras de la interfaz; las operaciones y el C# son iguales. Usa el menú **Estilo**, arriba a la derecha de esta página, para ver todos los ejemplos en el estilo que prefieras.

:::godot
> [!IMPORTANT]
> **En la ruta Godot, la entrada de Vertex funciona por nombre, no por número.** Godot le entrega a cada vértice sus datos con nombres fijos: `VERTEX` (la posición), `NORMAL`, `UV`, `COLOR`... El plugin lee el **nombre de tu campo** para saber cuál le pides. Por eso en esta ruta `{{cornerType}}` siempre tiene **los 14** atributos de Godot, escritos exactamente como los escribe Godot (con sus mayúsculas), y usarás ese mismo struct desde el primer shader hasta el último. El número entre corchetes se sigue escribiendo porque la sintaxis lo pide, pero en la entrada Godot lo ignora. El paso y la salida sí funcionan con números, como se explica aquí.
>
> No necesitas usar los 14. Un shader que solo lee `VERTEX` y `UV` deja el resto quieto, y Godot rellena los demás con valores por defecto.
:::

:::unity
> [!NOTE]
> **En la ruta de Unity, el número de `[location]` elige un canal UV de la malla.** El campo con `[location(0)]` recibe los datos del canal UV 0, y el campo con `[location(1)]` los del canal UV 1. El visor escribe las posiciones en el primero y las coordenadas `Uv` en el segundo, así que el struct de vértice es el mismo que en el resto de las rutas.
:::

Nuestro `{{cornerType}}` en los cinco estilos:

```csharp style=glsl
public struct {{cornerType}}
{
    {{cornerFieldsColor glsl}}
}
```

```csharp style=hlsl
public struct {{cornerType}}
{
    {{cornerFieldsColor hlsl}}
}
```

```csharp style=msl
public struct {{cornerType}}
{
    {{cornerFieldsColor msl}}
}
```

```csharp style=wgsl
public struct {{cornerType}}
{
    {{cornerFieldsColor glsl}}
}
```

```csharp style=spirv
public struct {{cornerType}}
{
    {{cornerFieldsColor spirv}}
}
```

> [!SCENE] dict

Se ven distintos porque cada lenguaje usa sus propias palabras para los mismos conceptos, y el compilador sabe a qué concepto corresponde cada palabra. Estos son los que has visto hasta ahora:

| Concepto | GLSL | HLSL | MSL | WGSL | SPIR-V |
| --- | --- | --- | --- | --- | --- |
| Número de un dato del vértice | `[location(0)]` | `[TEXCOORD(0)]` | `[attribute(0)]` | `[location(0)]` | `[Location(0)]` |
| La posición final | `[gl_Position]` | `[SV_Position]` | `[position]` | `[builtin_position]` | `[BuiltIn_Position]` |
| A dónde va el color (salida) | `[return: location(0)]` | `[return: SV_Target]` | `[return: color(0)]` | `[return: location(0)]` | `[return: Location(0)]` |

> [!SAY] Esta tabla muestra la equivalencia entre los cinco estilos. Cada fila es un concepto y cada columna, cómo se escribe en un estilo. El número de un dato del vértice se escribe location en GLSL y en WGSL, TEXCOORD en HLSL, attribute en Metal, y Location con L mayúscula en SPIR-V. La posición final es gl_Position en GLSL, SV_Position en HLSL, position en Metal, y así. Y el destino del color es location cero en casi todos, y SV_Target en HLSL. Son palabras distintas, pero para el compilador significan lo mismo.

Hay una diferencia que conviene saber. Con `location(0)` **tú eliges el número**. Con una semántica como `TEXCOORD`, **el compilador puede elegir el número** por ti, y conecta las dos etapas por el nombre: el `TEXCOORD(0)` que sale de Vertex es el que recibe Fragment. El resultado final es un dato numerado igual que en los otros estilos.

En el resto de este capítulo hablamos de "el número 0" sin indicar el estilo. Sea cual sea el tuyo, ese es el número que escribes con sus palabras.

## 8. Resumen de las decisiones

> [!SCENE] blueprint

Para construir **cualquier** shader, no solo este triángulo, tienes que decidir cinco cosas:

| | Lo que decides | En el triángulo |
| --- | --- | --- |
| 1 | Qué datos lleva cada vértice (entrada) | La posición en el número 0 y el color en el 1. |
| 2 | Qué le pasa Vertex a Fragment (paso) | La posición final y el color en el número 0. |
| 3 | Qué hace la función Vertex | Copia la posición y el color. |
| 4 | Qué hace la función Fragment | Devuelve el color que recibe. |
| 5 | A dónde va el color (salida) | Al número 0. |

> [!SAY] Esta tabla resume las cinco decisiones, una por fila. En la primera fila, cada vértice lleva su posición en el número cero y su color en el número uno. En la segunda, lo que Vertex le pasa a Fragment es la posición final y el color en el número cero. La tercera dice que la función Vertex solo copia la posición y el color. La cuarta, que Fragment devuelve el color que recibe. Y la quinta, que ese color sale por el número cero.

> [!SCENE] who

Y así se divide el trabajo entre los tres participantes:

| Quién | Qué hace |
| --- | --- |
| Tu juego | Manda la lista de vértices con sus datos. |
| Tú, en el shader | Escribes la función Vertex y la función Fragment, y declaras las tres conexiones. |
| La GPU | Llama a tus funciones, forma los triángulos, busca los píxeles e interpola los datos. |

> [!SAY] Y esta otra tabla divide el trabajo entre los tres participantes. Tu juego envía la lista de vértices con sus datos. Tú, en el shader, escribes las dos funciones y declaras las tres conexiones. Y la GPU hace todo lo demás: llama a tus funciones, forma los triángulos, busca los píxeles e interpola los datos.

Fíjate en lo que **no** tienes que escribir: ni el bucle sobre los vértices, ni el bucle sobre los píxeles, ni la interpolación. Todo eso lo hace la GPU.

## 9. El shader completo y lo que genera el compilador

> [!SCENE] whole

Este es el shader completo del triángulo, escrito en los cinco estilos. Elige el tuyo en el menú **Estilo**.

```csharp style=glsl
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public class Triangle
{
    public struct {{cornerType}}
    {
        {{cornerFieldsColor glsl}}
    }

    public struct Pixel
    {
        [gl_Position] public vec4 Position;
        [location(0)] public vec4 Color;
    }

    public struct PixelIn
    {
        [location(0)] public vec4 Color;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{cornerType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{cornerPos}}.X, corner.{{cornerPos}}.Y, 0f, 1f);
        pixel.Color = corner.{{color}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return pixel.Color;
    }
}
```

```csharp style=hlsl
using YotsubaShader.HlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public class Triangle
{
    public struct {{cornerType}}
    {
        {{cornerFieldsColor hlsl}}
    }

    public struct Pixel
    {
        [SV_Position] public vec4 Position;
        [TEXCOORD(0)] public vec4 Color;
    }

    public struct PixelIn
    {
        [TEXCOORD(0)] public vec4 Color;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{cornerType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{cornerPos}}.X, corner.{{cornerPos}}.Y, 0f, 1f);
        pixel.Color = corner.{{color}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: SV_Target]
    public vec4 Fragment(PixelIn pixel)
    {
        return pixel.Color;
    }
}
```

```csharp style=msl
using YotsubaShader.MslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public class Triangle
{
    public struct {{cornerType}}
    {
        {{cornerFieldsColor msl}}
    }

    public struct Pixel
    {
        [position] public vec4 Position;
        [attribute(0)] public vec4 Color;
    }

    public struct PixelIn
    {
        [attribute(0)] public vec4 Color;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{cornerType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{cornerPos}}.X, corner.{{cornerPos}}.Y, 0f, 1f);
        pixel.Color = corner.{{color}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: color(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return pixel.Color;
    }
}
```

```csharp style=wgsl
using YotsubaShader.WgslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public class Triangle
{
    public struct {{cornerType}}
    {
        {{cornerFieldsColor glsl}}
    }

    public struct Pixel
    {
        [builtin_position] public vec4 Position;
        [location(0)] public vec4 Color;
    }

    public struct PixelIn
    {
        [location(0)] public vec4 Color;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{cornerType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{cornerPos}}.X, corner.{{cornerPos}}.Y, 0f, 1f);
        pixel.Color = corner.{{color}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return pixel.Color;
    }
}
```

```csharp style=spirv
using YotsubaShader.SpirvSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public class Triangle
{
    public struct {{cornerType}}
    {
        {{cornerFieldsColor spirv}}
    }

    public struct Pixel
    {
        [BuiltIn_Position] public vec4 Position;
        [Location(0)] public vec4 Color;
    }

    public struct PixelIn
    {
        [Location(0)] public vec4 Color;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{cornerType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{cornerPos}}.X, corner.{{cornerPos}}.Y, 0f, 1f);
        pixel.Color = corner.{{color}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: Location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return pixel.Color;
    }
}
```

Elijas el estilo que elijas, Yotsuba Shader genera las mismas salidas a partir de él: GLSL y GLSL ES, HLSL, Metal, SPIR-V y C++. Compilamos el shader con el compilador de este proyecto. Estos son los resultados de la etapa Vertex; la etapa Fragment funciona igual.

```csharp tab="C# · cualquier estilo"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public class Triangle
{
    public struct {{cornerType}}
    {
        {{cornerFieldsColor glsl}}
    }

    public struct Pixel
    {
        [gl_Position] public vec4 Position;
        [location(0)] public vec4 Color;
    }

    public struct PixelIn
    {
        [location(0)] public vec4 Color;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{cornerType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{cornerPos}}.X, corner.{{cornerPos}}.Y, 0f, 1f);
        pixel.Color = corner.{{color}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return pixel.Color;
    }
}
```

```glsl tab="GLSL / GLSL ES"
#version 450

struct Pixel
{
    vec4 Position;
    vec4 Color;
};

layout(location = 0) in vec2 corner_Position;
layout(location = 1) in vec4 corner_Color;
layout(location = 0) out vec4 _return_Color;

void main()
{
    Pixel pixel;
    pixel.Position = vec4(corner_Position.x, corner_Position.y, 0.0, 1.0);
    pixel.Color = corner_Color;
    gl_Position = pixel.Position;
    _return_Color = pixel.Color;
}
```

```hlsl tab="HLSL"
struct Pixel
{
    float4 Position;
    float4 Color;
};

static float4 gl_Position;
static float2 corner_Position;
static float4 corner_Color;
static float4 _return_Color;

struct SPIRV_Cross_Input
{
    float2 corner_Position : TEXCOORD0;
    float4 corner_Color : TEXCOORD1;
};

struct SPIRV_Cross_Output
{
    float4 _return_Color : TEXCOORD0;
    float4 gl_Position : SV_Position;
};

void Vertex_inner()
{
    Pixel pixel;
    pixel.Position = float4(corner_Position.x, corner_Position.y, 0.0f, 1.0f);
    pixel.Color = corner_Color;
    gl_Position = pixel.Position;
    _return_Color = pixel.Color;
}

SPIRV_Cross_Output Vertex(SPIRV_Cross_Input stage_input)
{
    corner_Position = stage_input.corner_Position;
    corner_Color = stage_input.corner_Color;
    Vertex_inner();
    SPIRV_Cross_Output stage_output;
    stage_output.gl_Position = gl_Position;
    stage_output._return_Color = _return_Color;
    return stage_output;
}
```

```cpp tab="Metal (MSL)"
#include <metal_stdlib>
#include <simd/simd.h>

using namespace metal;

struct Pixel
{
    float4 Position;
    float4 Color;
};

struct Vertex_out
{
    float4 _return_Color [[user(locn0)]];
    float4 gl_Position [[position]];
};

struct Vertex_in
{
    float2 corner_Position [[attribute(0)]];
    float4 corner_Color [[attribute(1)]];
};

vertex Vertex_out Vertex(Vertex_in in [[stage_in]])
{
    Vertex_out out = {};
    Pixel pixel;
    pixel.Position = float4(in.corner_Position.x, in.corner_Position.y, 0.0, 1.0);
    pixel.Color = in.corner_Color;
    out.gl_Position = pixel.Position;
    out._return_Color = pixel.Color;
    return out;
}
```

```text tab="SPIR-V"
; SPIR-V
; Version: 1.6
; Generator: Khronos; 0
; Bound: 41
; Schema: 0
               OpCapability Shader
          %1 = OpExtInstImport "GLSL.std.450"
               OpMemoryModel Logical GLSL450
               OpEntryPoint Vertex %Vertex "Vertex" %corner_Position %corner_Color %__return_Position %__return_Color
               OpEntryPoint Fragment %Fragment "Fragment" %pixel_Color %__return
               OpExecutionMode %Fragment OriginUpperLeft
               OpName %Vertex "Vertex"
               OpName %corner_Position "corner_Position"
               OpName %corner_Color "corner_Color"
               OpName %__return_Position "__return_Position"
               OpName %__return_Color "__return_Color"
               OpName %Fragment "Fragment"
               OpName %pixel_Color "pixel_Color"
               OpName %__return "__return"
               OpName %Pixel "Pixel"
               OpMemberName %Pixel 0 "Position"
               OpMemberName %Pixel 1 "Color"
               OpName %pixel "pixel"
               OpDecorate %corner_Position Location 0
               OpDecorate %corner_Color Location 1
               OpDecorate %__return_Position BuiltIn Position
               OpDecorate %__return_Color Location 0
               OpDecorate %pixel_Color Location 0
               OpDecorate %__return Location 0
       %void = OpTypeVoid
      %float = OpTypeFloat 32
    %v2float = OpTypeVector %float 2
%_ptr_Input_v2float = OpTypePointer Input %v2float
    %v4float = OpTypeVector %float 4
%_ptr_Input_v4float = OpTypePointer Input %v4float
%_ptr_Output_v4float = OpTypePointer Output %v4float
    %float_0 = OpConstant %float 0
    %float_1 = OpConstant %float 1
         %21 = OpTypeFunction %void
      %Pixel = OpTypeStruct %v4float %v4float
%_ptr_Function_Pixel = OpTypePointer Function %Pixel
%_ptr_Function_v4float = OpTypePointer Function %v4float
       %uint = OpTypeInt 32 0
     %uint_0 = OpConstant %uint 0
     %uint_1 = OpConstant %uint 1
%corner_Position = OpVariable %_ptr_Input_v2float Input
%corner_Color = OpVariable %_ptr_Input_v4float Input
%__return_Position = OpVariable %_ptr_Output_v4float Output
%__return_Color = OpVariable %_ptr_Output_v4float Output
%pixel_Color = OpVariable %_ptr_Input_v4float Input
   %__return = OpVariable %_ptr_Output_v4float Output
     %Vertex = OpFunction %void None %21
         %27 = OpLabel
      %pixel = OpVariable %_ptr_Function_Pixel Function
         %28 = OpAccessChain %_ptr_Function_v4float %pixel %uint_0
         %29 = OpLoad %v2float %corner_Position
         %30 = OpCompositeExtract %float %29 0
         %31 = OpLoad %v2float %corner_Position
         %32 = OpCompositeExtract %float %31 1
         %33 = OpCompositeConstruct %v4float %30 %32 %float_0 %float_1
               OpStore %28 %33
         %34 = OpAccessChain %_ptr_Function_v4float %pixel %uint_1
         %35 = OpLoad %v4float %corner_Color
               OpStore %34 %35
         %36 = OpLoad %Pixel %pixel
         %37 = OpCompositeExtract %v4float %36 0
               OpStore %__return_Position %37
         %38 = OpCompositeExtract %v4float %36 1
               OpStore %__return_Color %38
               OpReturn
               OpFunctionEnd
   %Fragment = OpFunction %void None %21
         %39 = OpLabel
         %40 = OpLoad %v4float %pixel_Color
               OpStore %__return %40
               OpReturn
               OpFunctionEnd
```

```cpp tab="C++"
// This C++ shader is autogenerated by spirv-cross.
#include "spirv_cross/internal_interface.hpp"
#include "spirv_cross/external_interface.h"
#include <array>
#include <stdint.h>

using namespace spirv_cross;
using namespace glm;

namespace Impl
{
    struct Shader
    {
        struct Pixel
        {
            vec4 Position;
            vec4 Color;
        };
        
        struct Resources : VertexResources
        {
            internal::StageInput<vec2> corner_Position__;
#define corner_Position __res->corner_Position__.get()
            
            internal::StageInput<vec4> corner_Color__;
#define corner_Color __res->corner_Color__.get()
            
            internal::StageOutput<vec4> _return_Color__;
#define _return_Color __res->_return_Color__.get()
            
            inline void init(spirv_cross_shader& s)
            {
                VertexResources::init(s);
                s.register_stage_input(corner_Position__, 0);
                s.register_stage_input(corner_Color__, 1);
                s.register_stage_output(_return_Color__, 0);
            }
        };
        
        Resources* __res;
        
        inline void main()
        {
            struct Pixel pixel;
            pixel.Position = vec4(corner_Position.x, corner_Position.y, 0.0f, 1.0f);
            pixel.Color = corner_Color;
            gl_Position = pixel.Position;
            _return_Color = pixel.Color;
        }
        
    };
}

spirv_cross_shader_t *spirv_cross_construct(void)
{
    return new VertexShader<Impl::Shader, Impl::Shader::Resources>();
}

void spirv_cross_destruct(spirv_cross_shader_t *shader)
{
    delete static_cast<VertexShader<Impl::Shader, Impl::Shader::Resources>*>(shader);
}

void spirv_cross_invoke(spirv_cross_shader_t *shader)
{
    static_cast<VertexShader<Impl::Shader, Impl::Shader::Resources>*>(shader)->invoke();
}

static const struct spirv_cross_interface vtable =
{
    spirv_cross_construct,
    spirv_cross_destruct,
    spirv_cross_invoke,
};

const struct spirv_cross_interface *spirv_cross_get_interface(void)
{
    return &vtable;
}
```

> [!SAY] Hemos compilado este shader y cada salida tiene su propia pestaña: el C# original y los cinco resultados, que son GLSL, HLSL, Metal, SPIR-V y C++. Puedes cambiar de pestaña para ver con tus propios ojos lo que el compilador generó a partir del mismo C#.

También compilamos el mismo shader escrito en cada uno de los cinco estilos: los archivos de GLSL, GLSL ES, Metal y C++ salen idénticos, carácter por carácter. HLSL y SPIR-V conservan los nombres que escribiste, así que en esos dos las únicas diferencias son los nombres elegidos, por ejemplo el `"TEXCOORD0"` que SPIR-V recuerda en una línea `UserSemantic` cuando escribes en estilo HLSL.

> [!NOTE]
> El compilador convierte tu C# primero a SPIR-V, y desde ahí genera los otros lenguajes. Por eso un nombre como `TEXCOORD` y un número como `location(0)` pueden significar lo mismo para él: en SPIR-V los dos acaban siendo el mismo número.

> [!SCENE] learned

## Lo que aprendiste

- Todo se dibuja con triángulos, y cada esquina es un vértice.
- Tu juego manda los vértices, cada uno con los datos que tú decidas.
- Para la GPU la pantalla va de `-1` a `1`, con el `(0, 0)` en el centro y la Y hacia arriba.
- La función Vertex se ejecuta una vez por vértice. Devuelve la posición final y deja pasar datos.
- La GPU interpola esos datos entre los píxeles. Por eso cada píxel recibe un valor distinto.
- La función Fragment se ejecuta una vez por píxel y devuelve su color: cuatro números de `0` a `1`.
- Los datos se identifican con números de `location`, y cada una de las tres conexiones tiene su propia numeración, que empieza en 0.

En el siguiente capítulo dejas preparado el proyecto, y en el que viene después escribes estas cinco cosas en C#. Vas a ver que cada una son muy pocas líneas.

Siguiente: [Prepara tu proyecto](setup.md).
