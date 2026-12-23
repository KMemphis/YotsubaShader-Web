---
title: Cuando algo sale mal
summary: Cómo encontrar el error en un shader que no funciona, y respuestas a las preguntas que casi todo el mundo se hace.
order: 17
---

> [!SCENE] intro

Tarde o temprano, tu shader mostrará una pantalla negra y no sabrás por qué. Le pasa a todo el mundo, incluso a quien lleva años haciendo shaders. La diferencia es que los que llevan años tienen un método para encontrar el problema. En este capítulo lo aprendes.

> [!SCENE] console

Hay una dificultad que conviene aceptar desde ya: **en un shader no puedes escribir en la consola**. No existe `Console.WriteLine`. Un shader corre en la GPU, miles de veces a la vez, y no tiene dónde imprimir. Lo que sí tienes es el color: *tu única forma de mirar dentro del shader es pintar lo que quieres ver*.

> [!SCENE] method

## El método: cuatro preguntas, en orden

Cuando algo no funciona, hazte estas preguntas **en este orden**. Casi siempre la respuesta está en una de las primeras.

1. **¿Compila?** Si `add` muestra un error, lo demás no importa todavía. Lee el mensaje.
2. **¿Se ejecuta mi shader?** Quizás estás mirando otro, o uno viejo.
3. **¿Llegan bien los datos?** El tamaño de la ventana, el tiempo, los `Uv`.
4. **¿Está bien mi cuenta?** Aquí entran las técnicas de pintar valores.

> [!SCENE] t1

## Técnica 1: un color sólido

Lo más simple y lo más útil. Pon esto como **primera línea** de `Fragment`:

```csharp
return new vec4(1f, 0f, 0f, 1f);
```

Si la ventana sale roja, tu shader se ejecuta, el rectángulo se dibuja y la GPU funciona. El problema está en tu cuenta, que viene después de esa línea. Si **no** sale roja, el problema es más profundo: mira la tabla de más abajo.

Esta técnica sirve para descartar causas. Cuando no sabes dónde está el fallo, lo primero es saber dónde **no** está.

> [!SCENE] t2

## Técnica 2: pintar el número

Imagina que tu shader dibuja una mancha de luz y sale todo negro. No sabes si la cuenta da `0`, o negativo, o algo enorme. Pintemos el número:

```csharp
float dx = pixel.Uv.X - 0.5f;
float dy = pixel.Uv.Y - 0.5f;
float luz = 1f - (dx * dx + dy * dy) * 40f;

// return new vec4(luz, luz, luz, 1f);
return new vec4(dx, dx, dx, 1f);
```

La línea original quedó comentada, y en su lugar se pinta `dx`. Ahora ves cómo se comporta: negro a la izquierda (valores negativos recortados) y claro a la derecha. Si ahí algo está mal, ya lo sabes. Si está bien, pinta `dy`, luego `dx * dx + dy * dy`, y así vas avanzando por la cuenta hasta encontrar el paso donde la imagen deja de ser lo que esperabas.

Dos cosas para recordar cuando interpretes lo que ves:

| Lo que ves | Qué significa |
|---|---|
| Todo negro | El valor es `0` o negativo (el negativo se recorta a `0`). |
| Todo blanco | El valor es `1` o mayor (también se recorta). |
| Franjas de color claras y oscuras | El valor cambia con la posición. Va por buen camino. |

> [!TIP]
> Para ver valores que se salen de `0`-`1`, **escálalos**: si sospechas que `x` va de `0` a `10`, pinta `x / 10f`. Si va de `-1` a `1`, pinta `x * 0.5f + 0.5f`. Así caben en el rango visible.

> [!SCENE] t3

## Técnica 3: dividir el shader a la mitad

Si tu shader tiene muchas líneas, no sabes cuál falla. Pon un `return` de color sólido **a la mitad**, y mira si se ve:

```csharp
float a = pixel.Uv.X * 2f - 1f;
float b = a * a;

return new vec4(b, b, b, 1f); // prueba aquí: ¿se ve bien b?

float c = 1f - b;
return new vec4(c, c, c, 1f);
```

Si `b` se ve bien, el problema está después. Si se ve mal, está antes. Mueve el `return` hacia arriba o hacia abajo y repite hasta encontrar la línea que falla.

C# te avisará de que hay "código inalcanzable" debajo del `return`. Es solo una advertencia, y en este caso es justo lo que queremos.

> [!SCENE] symptoms

## Síntomas y causas

Esta tabla reúne los problemas más comunes. Es la que más vas a consultar.

| Lo que ves | Causa probable | Qué hacer |
|---|---|---|
| La ventana sale **negra** y no cambia nada | Tu `Fragment` devuelve negro (como en `Plantilla`) o no llegó el cambio. | Ejecuta el ciclo completo, con `add`. Prueba la técnica del color sólido. |
| `No existe la clase MisShaders.X` | El nombre tras `--` no coincide con la clase. | Revisa mayúsculas y que el archivo declare esa clase. |
| La ventana muestra una versión **vieja** | Guardaste pero el shader no se tradujo de nuevo. | Ejecuta el ciclo completo cada vez, como dice el capítulo. |
| Todo **blanco** | Un valor se pasó de `1`. | Pinta el valor dividido (técnica 2). |
| Todo **negro** con una cuenta de luz | El valor es negativo o `0`. | Pinta el valor. Revisa signos y el orden de una resta. |
| El círculo sale **ovalado** | La ventana es más ancha que alta y el shader no lo tiene en cuenta. | Mira el capítulo de [coordenadas](coordinates.md). |
| El dibujo sale **al revés** | La `Y` crece hacia abajo. | Usa `1f - pixel.Uv.Y`. |
| Un valor es siempre `0` o siempre `1` | Dividiste dos enteros. | Escribe un decimal: `a / 6f`, no `a / 6`. |
| Se ve bien en el visor y mal en mi juego | Los datos que le entrega tu juego no coinciden. | Revisa que el vértice de tu juego tenga el orden de tu struct `Vertice`. |

:::godot
En Godot hay algunos casos más:

| Lo que ves | Causa probable | Qué hacer |
| --- | --- | --- |
| La ventana sale **gris** y no dibuja nada | El archivo `.gdshader` aún no existe o no se pudo cargar. | Revisa que `GodotGame/yotsuba_shaders/MisShaders/` tenga el archivo y usa **Project → Reload Current Project**. |
| Godot no ve un shader recién creado | El addon solo lee los archivos al abrir el editor o al recuperar el foco. | **Project → Reload Current Project** (pide detener el juego si está corriendo). |
| No se encuentra `dotnet` al pulsar Play | En macOS, Godot no siempre hereda el `PATH` de tu terminal. | Abre Godot desde una terminal donde `dotnet --version` funcione. |
| `yotsuba: command not found` | La herramienta no está instalada, o abriste la terminal antes de instalarla. | Ejecuta `dotnet tool install --global YotsubaShader.Compiler.CLI` y abre una terminal nueva. |
| Un shader con textura sale negro | El visor no tiene imagen en **Foto**. | Arrastra la imagen a la propiedad **Foto** del nodo `Visor`. |
:::

:::unity
En Unity hay algunos casos más:

| Lo que ves | Causa probable | Qué hacer |
| --- | --- | --- |
| La vista Game sale **negra** y la Console dice `No existe el shader` | El shader no se compiló o el nombre está mal escrito. | Ejecuta `yotsuba compile` y revisa las mayúsculas de **Nombre Shader**. |
| Unity muestra la versión anterior del shader | Compilaste y Unity aún no ha importado el archivo. | Haz clic en la ventana de Unity, o usa **Assets → Refresh**. |
| El rectángulo se ve de color magenta | Unity no pudo compilar el `.shader`. | Selecciona el archivo en `Assets/Shaders` y lee el error en el Inspector. |
| No se dibuja nada y no hay errores | El proyecto usa URP o HDRP. | Usa un proyecto con la plantilla **3D (Built-In Render Pipeline)**. |
| Un shader con textura sale negro | El campo **Foto** está vacío. | Arrastra la imagen al campo **Foto** del objeto `Visor`. |
:::

:::raylib silknet
En {{engine}} hay algunos casos más:

| Qué ves | Causa probable | Qué hacer |
| --- | --- | --- |
| `Could not find file '.../Degradado.Fragment.glsl'` (o `.spv`, `.wgsl`) | El shader no se compiló, o ejecutaste el visor desde otra carpeta. | Ejecuta el comando del ciclo desde la carpeta `Tutorial`. |
| La ventana sale **negra** y la consola muestra un error de shader | El driver rechazó el shader generado. | Lee la primera línea del error: apunta a una línea del archivo generado. Comprueba que el `--target` sea el de tu API. |
| Un shader con foto se dibuja **negro** | El visor no encontró la imagen. | Pon `pez.jpg` (`pez.png` en raylib-cs) dentro de la carpeta `Tutorial`. |
| El shader funciona pero ignora el tiempo o el tamaño | Declara un bloque de datos que el visor no conoce. | El visor llena `Entorno` (ancho, alto, segundos) y el `Reloj` que lleva solo los segundos. Conserva los nombres del tutorial. |
| `yotsuba: command not found` | La herramienta no está instalada, o abriste la terminal antes de instalarla. | Ejecuta `dotnet tool install --global YotsubaShader.Compiler.CLI` y abre una terminal nueva. |
:::

> [!SCENE] errors

## Errores de compilación frecuentes

`add` compila tu proyecto primero, así que verás errores de C# normal. Estos son los que más aparecen:

| Error | Qué pasó | Solución |
|---|---|---|
| `CS0664` (`Literal of type double...`) | Escribiste `0.5` en vez de `0.5f`. | Agrega la `f`. |
| `CS0019` (`Operator '+' cannot be applied...`) | Operaste dos vectores de distinto tamaño, como un `vec2` con un `vec3`. | Usa vectores del mismo tamaño, o construye el que falta: `new vec3(uv, 0f)`. |
| `CS0165` (`Use of unassigned local variable`) | Declaraste un `struct` y no llenaste todos sus campos. | Asigna cada campo antes de usarlo. |
| `CS1503` (`Argument 2: cannot convert from 'float' to 'vec3'`) | Le diste a un vector una cantidad de valores que ninguna de sus formas acepta, como `new vec4(1f, 0f)`. | Dale todos sus valores (`new vec4(1f, 0f, 0f, 1f)`), uno solo (`new vec4(0.5f)`), o un vector más pequeño y el resto (`new vec4(color, 1f)`). |
| `CS0234` tras renombrar una clase | `YotsubaShader.g.cs` nombra una clase que ya no existe. | Bórralo y vuelve a ejecutar `add`. |

> [!SCENE] faq

## Preguntas que todo el mundo se hace

> [!SCENE] q_plus

### ¿Puedo sumar dos vectores con `+`?

Sí. Los tipos `vec2`, `vec3` y `vec4` tienen los operadores `+`, `-`, `*` y `/`, igual que en GLSL o HLSL. La operación se hace componente por componente:

```csharp
vec3 suma = a + b;            // (a.X + b.X, a.Y + b.Y, a.Z + b.Z)
vec3 doble = a * 2f;          // cada componente por 2
```

Con ellos, mezclar dos luces queda así:

```csharp
vec3 rojo = new vec3(1f, 0f, 0f);
vec3 verde = new vec3(0f, 1f, 0f);
vec3 mezcla = rojo * pixel.Uv.X + verde * pixel.Uv.Y;
return new vec4(mezcla, 1f);
```

En el tutorial verás muchas operaciones escritas componente por componente. También son correctas: hacen lo mismo y muestran cada cálculo.

> [!SCENE] q_f

### ¿Por qué hay que poner la `f` en los números?

Porque en C# un número con decimales, como `0.5`, es un `double`, otro tipo de número que ocupa más memoria. Y las GPU trabajan con `float`. La `f` le dice a C# "este es un `float`". Sin ella no compila.

> [!SCENE] q_kinds

### ¿Qué diferencia hay entre los datos del vértice, un uniform y el `Uv`?

Es la pregunta más repetida en los foros de shaders, y la confusión es lógica: los tres son "datos que entran al shader", pero llegan de formas distintas.

| | De dónde viene | Cuántas veces cambia | Ejemplo |
|---|---|---|---|
| **Dato de vértice** | La lista de vértices que manda el juego | Uno por cada vértice | `[location(0)] public vec2 Posicion;` en `Vertice` |
| **Uniform** | El programa, antes de dibujar | **Uno solo** para todo el dibujo | `[uniform, layout(0, 0)] public Entorno Datos;` |
| **Dato interpolado** | La GPU, entre `Vertex` y `Fragment` | Uno distinto **por cada píxel** | `[location(0)] public vec2 Uv;` en `Pixel` |

La regla para decidir dónde poner un dato: ¿cambia de un vértice a otro? Va en el vértice. ¿Es igual para todo el dibujo (el tiempo, el tamaño, un color elegido)? Es un uniform. ¿Quieres que `Fragment` lo reciba interpolado? Pásalo de `Vertex` a `Fragment`, como hiciste con el `Uv`.

> [!SCENE] q_neigh

### ¿Puedo preguntarle a un píxel vecino qué color tiene?

No. Cada píxel se calcula por separado y a la vez que los demás, así que no hay un "primero" ni un "después" entre ellos. Si necesitas algo que dependa de los vecinos (un desenfoque, por ejemplo), se hace en dos pasadas: primero se dibuja una imagen completa, y luego otro shader la **lee** como textura. Es un tema avanzado, y no lo necesitas para empezar.

> [!SCENE] q_zero

### ¿Qué pasa si divido entre cero?

En C# normal, dividir un `float` entre cero da infinito, o un valor que no es un número (`NaN`). En la GPU no se sabe qué va a salir, y suele verse como un píxel negro o un parpadeo. Si un divisor puede llegar a ser cero, protégelo:

```csharp
float razon = 0f;
if (ancho > 0f)
{
    razon = alto / ancho;
}
```

> [!SCENE] q_slow

### ¿Mi shader es lento?

Primero asegúrate de que funciona. La velocidad se mide, no se adivina. Como guía: los bucles con muchas vueltas y los `if` muy complejos son lo que más cuesta, porque cada píxel los ejecuta. Si notas que va lento, empieza reduciendo las vueltas de un bucle y comprueba si mejora.

> [!SCENE] q_tool

### Quiero un depurador de verdad

Existen depuradores gráficos, como **RenderDoc**, que permiten congelar un fotograma y mirar qué recibió y qué dibujó la GPU. Son útiles cuando el problema es de datos, no de cuentas. Para lo que haces en este tutorial no los necesitas todavía.

> [!SCENE] learned

## Lo que aprendiste

- En un shader no se puede imprimir: **se pinta el valor** para verlo.
- Un color sólido al inicio de `Fragment` te dice si el problema está en tu cuenta o en otra parte.
- Divide el shader: un `return` a la mitad te dice si el fallo está antes o después.
- Para ver valores fuera de `0`-`1`, escálalos.
- La mayoría de los errores de compilación tienen una causa conocida y una solución rápida.

Siguiente: [La línea de comandos](cli.md).
