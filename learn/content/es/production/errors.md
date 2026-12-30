---
title: Errores visuales
summary: Encuentra el pase que falla, entiende por qué falla y arréglalo. Nueve errores que vas a provocar tú.
order: 25
routes: true
---

> [!SCENE] intro

**El problema:** la imagen sale mal, y nadie te avisa. El proyecto compila, el juego se abre y la consola está vacía. Pero hay una mancha donde estaba el cristal.

Un shader no se detiene cuando una cuenta sale mal. Guarda el resultado, y el pase siguiente lo lee como si fuera bueno.

En este capítulo rompes el ataque nueve veces, a propósito. Cada vez haces lo mismo:

1. Buscas en qué pase nace el error.
2. Miras qué números tiene su imagen.
3. Encuentras la línea y la arreglas.

> [!SCENE] search

## Primero, ¿en qué pase?

**¿Qué necesito?** Saber qué línea está mal. **¿Y para eso?** Saber en qué pase está. **¿Y para eso?** Ver la imagen de cada pase, no solo la última.

Los pases van en fila. Cada uno lee la imagen del anterior, así que un error pasa de uno a otro:

| Pase | Su imagen |
| --- | --- |
| 0 `Escenario` | Bien |
| 1 `HuellaDelAtaque` | Bien |
| 2 `LuzDelAtaque` | Mal |
| 3 `OndaDeChoque` | Mal |
| 11 `ImagenDelAtaque` | Mal |

Tú ves el error en el pase 11, pero ese pase no tiene la culpa. **El culpable es el primero que sale mal.** Los demás solo repiten lo que leen.

Con doce pases puedes mirarlos todos. Si un día tienes cuarenta, empieza por el del medio. Si está mal, el error nació antes. Si está bien, nació después. Cada mirada quita la mitad: 40, 20, 10, 5, 3, 2, 1. Bastan seis miradas.

> [!SCENE] inspect

## Un pase que enseña a los demás

**¿Cómo veo la imagen de un pase?** Con otro pase. Lee esa imagen y la dibuja en la ventana.

Pero no basta con copiarla. La pantalla solo enseña números de 0 a 1, y tus imágenes guardan más cosas. Por eso tiene tres modos:

| Modo | Qué enseña | Para qué sirve |
| --- | --- | --- |
| 0, luz | El color, con la curva `x / (x + 1)` | Ver la imagen, también lo que pasa de 1 |
| 1, distancia | El alfa: negro es cerca, blanco son 20 metros | Saber si la distancia sigue ahí |
| 2, avisos | Un color para cada clase de número | Encontrar los números rotos |

En el modo de avisos, cada color contesta una pregunta:

| Color | Qué significa | ¿Es un error? |
| --- | --- | --- |
| Gris | Entre 0 y 1 | No |
| Naranja | Más de 1 | No. Es luz fuerte, y el resplandor la necesita |
| Azul | Menos de 0 | Sí. No existe la luz negativa |
| Rosa | No es un número, o es infinito | Sí |

Este es el shader. Primero, los avisos:

```csharp title="ShadersDelAtaque/Revisar.cs" part=true
    // Un número roto no es mayor ni menor que nada: las dos comparaciones fallan. El infinito falla en una.
    private static bool EsNumero(float x)
    {
        return x > -60000f && x < 60000f;
    }

    // Rosa: no es un número. Azul: es negativo. Naranja: pasa de 1. Gris: todo bien.
    private static vec3 Avisos(vec3 luz)
    {
        vec3 color = new vec3(0.1f + 0.4f * clamp(Color.Brillo(luz), 0f, 1f));
        if (max(luz.X, max(luz.Y, luz.Z)) > 1f) { color = new vec3(1f, 0.6f, 0.15f); }
        if (min(luz.X, min(luz.Y, luz.Z)) < 0f) { color = new vec3(0.2f, 0.45f, 1f); }

        bool bien = EsNumero(luz.X) && EsNumero(luz.Y) && EsNumero(luz.Z);
        if (!bien) { color = new vec3(1f, 0f, 0.7f); }
        return color;
    }
```

**¿Por qué `EsNumero` hace dos comparaciones?** Un número roto no se puede comparar. Si preguntas si es mayor, la respuesta es no. Si preguntas si es menor, también es no. Un número bueno contesta que sí a las dos preguntas de `EsNumero`.

El fragment elige el modo:

```csharp title="ShadersDelAtaque/Revisar.cs" part=true
    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 dato = textureLod(Imagen, pixel.Uv, 0f);
        vec3 luz = Tres(dato);

        // Luz: la curva mete en la pantalla lo que pasa de 1. Distancia: negro es cerca y blanco son 20 metros.
        vec3 color = Color.APantalla(Color.CurvaSimple(luz));
        if (Ajustes.Modo > 0.5f) { color = new vec3(clamp(dato.W / 20f, 0f, 1f)); }
        if (Ajustes.Modo > 1.5f) { color = Avisos(luz); }
        return new vec4(color, 1f);
    }
}
```

> [!SCENE] project

## Descarga el proyecto y mira

Es el proyecto del capítulo anterior con `Revisar` al final de la lista:

:::godot
```buttons
{{glsl: [GDScript](/assets/production/game/es/errors-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/es/errors-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/es/errors-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/es/errors-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/es/errors-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/es/errors-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/es/errors-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/es/errors-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/es/errors-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/es/errors-godot-spirv.zip)}}
```
:::

:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/errors-{{route}}-glsl.zip)}}
{{hlsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/errors-{{route}}-hlsl.zip)}}
{{msl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/errors-{{route}}-msl.zip)}}
{{wgsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/errors-{{route}}-wgsl.zip)}}
{{spirv: [Descargar el proyecto para {{engine}}](/assets/production/game/es/errors-{{route}}-spirv.zip)}}
```
:::

Compila los shaders con esta orden. **Repítela después de cada cambio en un shader:**

:::silknet
```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target wgsl
```

```bash
dotnet run --project Juego -c Release
```

También puedes ejecutar `yotsuba add` y abrir `Juego.sln` con tu editor.
:::

:::raylib
```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target glsl:330
```

```bash
dotnet run --project Juego -c Release
```

También puedes ejecutar `yotsuba add` y abrir `Juego.sln` con tu editor.
:::

:::xna
```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target spirv --target {{plugin}}
```

```bash
dotnet run --project Juego -c Release
```

También puedes ejecutar `yotsuba add` y abrir `Juego.sln` con tu editor.
:::

:::godot
```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target godot --output ../JuegoGodot/yotsuba_shaders
```

Después abre `JuegoGodot` con Godot y pulsa **Play** (`F5`).
:::

:::unity
```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target unity --output ../JuegoUnity/Assets/Resources
```

Copia otra vez los archivos de `JuegoUnity/Assets` en tu proyecto y pulsa **Play**.
:::

> [!SCENE] keys

Hay dos teclas nuevas:

| Tecla | Qué hace |
| --- | --- |
| `V` | Enseña la imagen del pase siguiente. Después del último, vuelve al juego |
| `B` | Cambia de modo: luz, distancia y avisos |

:::unity
El número y el nombre del pase se ven arriba a la izquierda. Pulsa `Espacio`, espera a que se dibuje el círculo y pulsa `P` para parar el tiempo. Ahora pulsa `V` varias veces:
:::

:::silknet raylib xna godot
El número y el nombre del pase se ven en el título de la ventana. Pulsa `Espacio`, espera a que se dibuje el círculo y pulsa `P` para parar el tiempo. Ahora pulsa `V` varias veces:
:::

![El juego, y el pase 2 en los tres modos: luz, distancia y avisos](../../assets/production/es/revisar.jpg)

Mira bien estas imágenes. **Así son cuando todo va bien**, y necesitas conocerlas para notar un cambio.

En la lista de pases, `Revisar` ocupa el último lugar. No sabe qué pase va a leer, así que pone `Elegido`, y `Fuente` lo cambia por el pase que has elegido con `V`:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
	# 12: la imagen de otro pase, para buscar un fallo.
	{shader = "Revisar", lee = {Imagen = ELEGIDO}, valores = {Modo = null}},

```

```csharp tab="C#" title="JuegoGodot/Ataque.cs" plain=true part=true
        // 12: la imagen de otro pase, para buscar un fallo.
        new("Revisar")
        {
            Lee = new[] { ("Imagen", Elegido) },
            Valores = new[] { new Valor("Modo") },
        },
```
:::

:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
        // 12: la imagen de otro pase, para buscar un fallo.
        new("Revisar")
        {
            Lee = new[] { ("Imagen", Elegido) },
            Valores = new[] { new Valor("Modo") },
        },
```
:::

:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
        // 12: la imagen de otro pase, para buscar un fallo.
        new("Revisar")
        {
            Lee = new[] { ("Imagen", Elegido) },
            Valores = new[] { new Valor("Modo") },
        },
```
:::

:::silknet raylib monogame kni godot unity
> [!SCENE] nan
:::

:::fna
> [!SCENE] nan_fna
:::

## Error 1: un número que no es un número

:::silknet raylib monogame kni godot unity
Quieres que la luz del ataque sea más suave en la piedra. Una raíz sube los valores bajos: la raíz de 0.25 es 0.5. Parece buena idea. En `LuzDelAtaque`, cambia la línea de `cara` por esta:

```csharp title="ShadersDelAtaque/LuzDelAtaque.cs" part=true
float cara = sqrt(dot(n, hacia / sqrt(d2)));
```
:::

:::fna
Quieres que la luz del ataque se note más en los bordes de la piedra. Una división sube los valores bajos: 0.1 entre 0.5 es 0.2, y 0.1 entre 0.1 es 1. Parece buena idea. En `LuzDelAtaque`, cambia la línea de `cara` por esta:

```csharp title="ShadersDelAtaque/LuzDelAtaque.cs" part=true
float cara = 0.1f / max(dot(n, hacia / sqrt(d2)), 0f);
```
:::

Compila, abre el juego y lanza el ataque:

:::silknet raylib monogame kni godot unity
![A la izquierda, el cristal es una mancha negra con un borde blanco. A la derecha, el pase 2 en el modo de avisos: el cristal es rosa](../../assets/production/es/error-raiz.jpg)
:::

:::fna
![A la izquierda, el cristal es una mancha blanca con un borde blanco. A la derecha, el pase 2 en el modo de avisos: el cristal es rosa](../../assets/production/es/error-division.jpg)
:::

El cristal ha desaparecido. Busca el pase: el 1 está bien y el 2 tiene una zona rosa. El error nace en el 2, `LuzDelAtaque`, que es el que has cambiado.

:::silknet raylib monogame kni godot unity
**¿Por qué ahí?** `dot` es negativo cuando la superficie mira hacia el otro lado. Y la raíz de un número negativo no existe: ningún número por sí mismo da un resultado negativo. La tarjeta guarda un valor especial, **NaN**, que significa «no es un número».
:::

:::fna
**¿Por qué ahí?** `dot` es negativo cuando la superficie mira hacia el otro lado. `max` lo convierte en 0, y entonces divides entre 0. Ese resultado no existe. La tarjeta guarda un valor especial, **infinito**.
:::

Hay dos valores especiales. Estas cuentas dan un infinito o un **NaN**, que significa «no es un número»:

| Cuenta | Entrada | Sale |
| --- | --- | --- |
| `sqrt(x)` | -1 | NaN |
| `x / y` | 0 y 0 | NaN |
| `x / y` | 1 y 0 | Infinito |
| `pow(x, 0.5f)` | -2 | NaN |
| `log2(x)` | 0 | Menos infinito |
| `normalize(v)` | (0, 0, 0) | NaN |

:::fna
En FNA, las filas de `sqrt`, `pow` y `log2` son distintas: el formato de sus shaders quita el signo antes de la cuenta, y `sqrt(-1)` da 1. No hay mancha, pero el resultado tampoco es el que querías. Es peor, porque no lo ves.
:::

> [!SCENE] spread

Estos valores no se quedan quietos. Cualquier cuenta con un NaN da otro NaN: `NaN + 1` es NaN, y `NaN * 0` también. Un infinito más 1 sigue siendo infinito. Por eso pasan a todos los pases siguientes.

:::silknet raylib monogame kni godot unity
**¿Y el borde blanco?** Mira el pase 4, el primero del resplandor. El cristal ya no es rosa: es naranja. `BajarLuz` usa `min(luz, 60)`, y muchas tarjetas contestan 60 cuando el otro valor es un NaN. Un cristal entero con luz 60 brilla muchísimo, y el resplandor lo reparte alrededor. En otra tarjeta la mancha puede ser distinta. El error es el mismo.
:::

:::fna
**¿Y el borde blanco?** Mira el pase 4, el primero del resplandor. El cristal ya no es rosa: es naranja. `BajarLuz` usa `min(luz, 60)`, y 60 es menor que infinito. Un cristal entero con luz 60 brilla muchísimo, y el resplandor lo reparte alrededor.
:::

**El arreglo:** antes de una cuenta peligrosa, quita los valores que no admite.

:::silknet raylib monogame kni godot unity
```csharp title="ShadersDelAtaque/LuzDelAtaque.cs" part=true
float cara = sqrt(max(dot(n, hacia / sqrt(d2)), 0f));
```
:::

:::fna
```csharp title="ShadersDelAtaque/LuzDelAtaque.cs" part=true
float cara = 0.1f / max(dot(n, hacia / sqrt(d2)), 0.05f);
```
:::

La regla vale para toda la tabla: `max(x, 0f)` antes de una raíz o de `pow`, y `max(y, 0.0001f)` antes de dividir. Cuando lo hayas visto funcionar, deja la línea como estaba.

:::silknet raylib monogame kni godot unity
> [!SCENE] negative
:::

:::fna
> [!SCENE] negative_fna
:::

## Error 2: luz negativa

Durante la carga, la escena se oscurece. Una forma de oscurecer es restar. En `LuzDelAtaque`, cambia la línea de `apagado`:

```csharp title="ShadersDelAtaque/LuzDelAtaque.cs" part=true
vec3 apagado = color - Plan.Sombra(t) * (1f - brilla) * 0.2f;
```

:::silknet raylib monogame kni godot unity
![A la izquierda, la escena tiene negros duros y rojos demasiado fuertes. A la derecha, los avisos: casi toda la piedra es azul](../../assets/production/es/error-resta.jpg)

Los oscuros son negros sin detalle, y el cielo es demasiado rojo. En el modo de avisos, el pase 2 está lleno de azul.
:::

:::fna
![A la izquierda, la escena tiene zonas blancas y negras y rojos demasiado fuertes. A la derecha, los avisos: casi toda la piedra es azul](../../assets/production/es/error-resta-fna.jpg)

Los oscuros son negros o blancos, sin detalle, y el cielo es demasiado rojo. En el modo de avisos, el pase 2 está lleno de azul. Lo blanco aparece en la tabla de color: usa `log2`, que en FNA pierde el signo, y una luz muy negativa pasa por una luz muy fuerte.
:::

**¿Por qué?** Resta 0.2 a varios colores:

| Color de la escena | Restar 0.2 | Multiplicar por 0.3 |
| --- | --- | --- |
| (0.60, 0.40, 0.30) | (0.40, 0.20, 0.10) | (0.18, 0.12, 0.09) |
| (0.30, 0.12, 0.08) | (0.10, -0.08, -0.12) | (0.09, 0.036, 0.024) |
| (0.05, 0.04, 0.05) | (-0.15, -0.16, -0.15) | (0.015, 0.012, 0.015) |

La segunda fila explica el rojo: el verde y el azul se pierden, y solo queda el rojo. La tercera explica el negro: los tres se pierden.

**El arreglo:** la luz se quita **multiplicando** por un número entre 0 y 1. Así ningún color baja de 0, y los tres canales conservan su proporción. Eso hacía la línea original. Vuelve a ponerla.

> [!SCENE] gamma

## Error 3: demasiado pálida o demasiado oscura

La pantalla no espera una cantidad de luz. Espera el número que da `APantalla`. Esa conversión se hace **una vez**, al final. Prueba las dos maneras de equivocarse en `ImagenDelAtaque`. Primero, dos veces:

```csharp title="ShadersDelAtaque/ImagenDelAtaque.cs" part=true
vec3 color = Color.APantalla(Color.APantalla(Consultar(luz, cambio)));
```

Y después, ninguna:

```csharp title="ShadersDelAtaque/ImagenDelAtaque.cs" part=true
vec3 color = Consultar(luz, cambio);
```

![A la izquierda, la imagen con dos conversiones es pálida. En el centro, la correcta. A la derecha, sin conversión, es muy oscura](../../assets/production/es/error-curva.jpg)

Compara los números. El gris medio de la escena vale 0.18:

| Luz | Ninguna vez | Una vez | Dos veces |
| --- | --- | --- | --- |
| 0.02 | 0.02 | 0.17 | 0.45 |
| 0.18 | 0.18 | 0.46 | 0.70 |
| 0.50 | 0.50 | 0.73 | 0.87 |
| 1.00 | 1.00 | 1.00 | 1.00 |

El blanco no cambia nunca. Los oscuros cambian muchísimo. **Esa es la señal:** si el blanco está bien y los oscuros están grises o hundidos, cuenta las conversiones.

:::silknet
Tu código puede tener una sola y la imagen salir pálida. La segunda la hace la tarjeta: si el formato de la ventana lleva `Srgb` en el nombre, convierte cada pixel al guardarlo. Por eso `Pantalla` usa un formato que no lo lleva.
:::

:::raylib
Tu código puede tener una sola y la imagen salir pálida. La segunda la hace la tarjeta si alguien activa `GL_FRAMEBUFFER_SRGB`. raylib lo deja apagado, y este proyecto cuenta con eso.
:::

:::xna
Tu código puede tener una sola y la imagen salir pálida. La segunda la hace la tarjeta: un formato con `Srgb` en el nombre convierte cada pixel al guardarlo. Este proyecto usa el formato normal, `Color`, en la ventana.
:::

:::godot
Tu código puede tener una sola y la imagen salir pálida. La segunda la hace Godot si activas **Rendering > Viewport > HDR 2D** en los ajustes del proyecto: convierte la ventana entera al final. Este proyecto lo deja apagado.
:::

:::unity
Tu código puede tener una sola y la imagen salir pálida. La segunda la hace Unity cuando el proyecto usa el espacio de color `Linear`, que es el normal en los proyectos nuevos. Por eso el shader recibe `Datos.Lineal`: si vale 1, deshace antes la conversión que Unity va a repetir.
:::

> [!SCENE] flip

## Error 4: una imagen boca abajo

En el capítulo 23 diste a cada pase el sentido de la altura. Cambia el signo de las imágenes en el pintor:

:::silknet
```csharp title="Pintor.cs" plain=true part=true
Escribir(listo.Datos, [listo.Ancho, listo.Alto, ataque.Segundos, ventana ? 0f : -1f, ventana ? -1f : 0f]);
```
:::

:::raylib
```csharp title="Pintor.cs" plain=true part=true
Gl.Escribir(datos, 0, [w, h, ataque.Segundos, ventana ? 0f : -1f, ventana ? 1f : 0f, 0f, 0f, 0f]);
```
:::

:::xna
```csharp title="Pintor.cs" plain=true part=true
shader.Parameters["Datos_Filas"]?.SetValue(ventana ? 0f : 1f);
```
:::

:::godot
```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
suyo.set_shader_parameter("Datos_Filas", 0.0 if en_ventana else -1.0)
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs" plain=true part=true
material.SetShaderParameter("Datos_Filas", ventana ? 0f : -1f);
```
:::

:::unity
```csharp title="Assets/Pintor.cs" plain=true part=true
material.SetFloat("Datos_Filas", enVentana ? 0f : -sentido);
```
:::

![A la izquierda, el juego con colores que no existen y la escena boca abajo. Después, los pases 1 y 2: uno al revés y el otro con la luz en otro lugar](../../assets/production/es/error-altura.jpg)

Hay dos errores a la vez. Con `V` los separas:

| Lo que ves | Por qué |
| --- | --- |
| El pase 0 sale al revés | Llena las filas en el orden contrario |
| El pase 2 no tiene círculo, y la luz cae en otro lugar | Lee la distancia de la fila contraria, y calcula puntos falsos |
| Los colores del final son imposibles | La tabla de color también está al revés: el verde sale donde estaba lo oscuro |

**La señal:** cada pase da la vuelta a lo que lee. Con un número par de pases la imagen vuelve a estar derecha, y el error se esconde. No te fíes del final: mira el pase 0.

Devuelve el signo a su lugar. Solo hay dos números que revisar, `Filas` y `Ventana`, y están en una sola línea.

> [!SCENE] eight

## Error 5: la imagen no guarda lo que le das

Tus imágenes usan 16 bits con decimales en cada canal. El formato más común usa 8 bits, y ocupa la mitad. Cámbialo:

:::silknet
```csharp title="Pintor.cs" plain=true part=true
private const TextureFormat ConLuz = TextureFormat.Rgba8Unorm;
```
:::

:::raylib
```csharp title="Gl.cs" plain=true part=true
Rgba16f = 0x8058;    // 0x881A son 16 bits con decimales; 0x8058 son 8 bits
```
:::

:::xna
```csharp title="Pintor.cs" plain=true part=true
imagenes[i] = new RenderTarget2D(tarjeta, w, h, false, SurfaceFormat.Color, DepthFormat.None);
```
:::

:::godot
```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
imagen.use_hdr_2d = false
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs" plain=true part=true
UseHdr2D = false,
```
:::

:::unity
```csharp title="Assets/Pintor.cs" plain=true part=true
imagenes[i] = new RenderTexture(w, h, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear)
```
:::

![A la izquierda, el ataque ha perdido el círculo y el resplandor. A la derecha, el pase 0 en el modo de distancia: todo es negro](../../assets/production/es/error-ocho.jpg)

El ataque casi no está: no hay círculo ni resplandor. Pero el pase 0, en el modo de luz, parece normal. Pulsa `B`. En el modo de distancia todo es negro. En el de avisos ya no hay nada naranja.

**¿Por qué?** Ocho bits solo guardan 256 números, repartidos de 0 a 1. Lo demás se recorta:

| Lo que escribe el pase | Con 16 bits | Con 8 bits |
| --- | --- | --- |
| Luz 0.5 | 0.5 | 0.502 |
| Luz 0.001 | 0.001 | 0 |
| Luz de una vena, 24 | 24 | 1 |
| Distancia 3.4 | 3.4 | 1 |
| Distancia del cielo, 1000 | 1000 | 1 |

Todo está a 1 metro de la cámara, también el cielo. `LuzDelAtaque` busca el suelo, no lo encuentra y no dibuja el círculo. Y sin luz por encima de 1, el resplandor no tiene nada que repartir.

**La regla:** antes de elegir un formato, pregunta qué guarda cada canal. Si es luz o una distancia, necesita decimales. Si es un color entre 0 y 1, 8 bits bastan. Vuelve a poner el formato de 16 bits.

> [!SCENE] half

## Error 6: medio pixel

Este es pequeño, y muchos juegos lo tienen. En `LienzoConFondo`, quita la suma de `AlCentro`:

```csharp title="ShadersDelAtaque/LienzoConFondo.cs" part=true
return floor(uv * Datos.Resolution) / Datos.Resolution;
```

![Las mismas losas, ampliadas diez veces. A la izquierda, una línea oscura de un pixel. A la derecha, la misma línea, gris y de dos pixeles](../../assets/production/es/error-medio.jpg)

Nada se rompe. Pero la imagen es menos nítida: una línea oscura de un pixel ahora es gris y ocupa dos.

**¿Por qué?** Un pixel es un cuadro, y su color está en el centro. Mira una imagen de cuatro pixeles con los valores 10, 20, 80 y 40. Quieres leer el tercero:

| Lugar | Cuenta | Dónde cae | Qué lees |
| --- | --- | --- | --- |
| Con la suma | (2 + 0.5) / 4 = 0.625 | En el centro del tercero | 80 |
| Sin la suma | 2 / 4 = 0.5 | Entre el segundo y el tercero | 50, la mezcla de 20 y 80 |

Con el color pierdes nitidez. Con la distancia es peor: la mezcla de una columna a 6 metros y el cielo a 1000 es 503, un punto donde no hay nada.

Para encontrarlo, amplía la imagen y busca una línea fina. **El arreglo:** siempre `(numero + 0.5) / cuantos`. Vuelve a poner la suma.

> [!SCENE] order

## Error 7: un pase lee la imagen equivocada

Copiar una línea de la lista y olvidar un número es muy fácil. Haz que `LuzDelAtaque` lea la imagen 0:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
{shader = "LuzDelAtaque", desde = 0.0001, hasta = 7.8, lee = {Imagen = 0}, valores = {
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs" plain=true part=true
new("LuzDelAtaque")
{
    Desde = 0.0001f, Hasta = 7.8f,
    Lee = new[] { ("Imagen", 0) },
```
:::

:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
new("LuzDelAtaque")
{
    Desde = 0.0001f, Hasta = 7.8f,
    Lee = new[] { ("Imagen", 0) },
```
:::

:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
new("LuzDelAtaque")
{
    Desde = 0.0001f, Hasta = 7.8f,
    Lee = new[] { ("Imagen", 0) },
```
:::

![A la izquierda, el juego después del impacto, sin grietas. Después, el pase 1 con las grietas y el pase 2 sin ellas](../../assets/production/es/error-orden.jpg)

Lanza el ataque y para el tiempo después del impacto. No hay grietas en el suelo. Con `V`, el pase 1 las tiene y el pase 2 no.

**¿Por qué?** El pase 1 hizo su trabajo, pero nadie leyó su imagen. Esto pasa con cada número posible en el pase 2:

| Lee | Qué pasa |
| --- | --- |
| 1 | Bien: es el pase anterior |
| 0 | Se salta el pase 1, y su trabajo se pierde |
| 2 | Se lee a sí mismo mientras se llena. La tarjeta no lo permite, o sale basura |
| 3 | Ese pase aún no se ha dibujado. Lee su imagen del fotograma anterior |

**La señal:** un efecto entero desaparece, y su pase está bien cuando lo miras. Entonces el error está en quien lo lee. Devuelve el 1 a su lugar.

:::silknet raylib
> [!SCENE] value_place
:::

:::xna unity godot
> [!SCENE] value_name
:::

## Error 8: un valor que no llega

:::silknet raylib
En {{engine}}, los valores viajan en un bloque de números, uno detrás de otro. El shader los recoge **por su lugar**, no por su nombre. En la lista, cambia el orden de dos valores de `LuzDelAtaque`:

```csharp title="Ataque.cs" plain=true part=true
new Valor("Niebla", 0.35f), new Valor("Brillo", 4f), new Valor("Circulo", 4f)
```
:::

:::xna unity
En {{engine}}, cada valor viaja con su nombre. Si el nombre no existe en el shader, nadie se queja: el valor se pierde. En la lista, escribe mal un nombre de `LuzDelAtaque`:
:::

:::xna
```csharp title="Ataque.cs" plain=true part=true
new Valor("Brillo", 4f), new Valor("Niebla", 0.35f), new Valor("circulo", 4f)
```
:::

:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
new Valor("Brillo", 4f), new Valor("Niebla", 0.35f), new Valor("circulo", 4f)
```
:::

:::godot
En Godot, cada valor viaja con su nombre. Si el nombre no existe en el shader, nadie se queja: el valor se pierde. En la lista, escribe mal un nombre de `LuzDelAtaque`:

```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
Brillo = 4.0, Niebla = 0.35, circulo = 4.0
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs" plain=true part=true
new Valor("Brillo", 4f), new Valor("Niebla", 0.35f), new Valor("circulo", 4f)
```
:::

:::silknet raylib
![A la izquierda, una niebla violeta tapa todo. A la derecha, la imagen correcta](../../assets/production/es/error-valor-lugar.jpg)

El shader espera primero el brillo y después la niebla. Ahora el brillo vale 0.35 y la niebla vale 4: once veces más de lo que querías. Por eso el aire lo tapa todo.

**La señal:** un pase tiene todos sus valores, pero hace algo exagerado o absurdo. Compara el orden de la lista con el orden de los campos en la struct `AjustesLuzAtaque`. Deben ser iguales.
:::

:::xna unity godot
![A la izquierda, el suelo no tiene círculo. A la derecha, la imagen correcta](../../assets/production/es/error-valor-nombre.jpg)

El shader espera `Circulo`, con mayúscula, y no recibe nada. **Un valor que no llega vale 0.** El dibujo del suelo se multiplica por 0 y desaparece. La luz y el aire siguen ahí, porque usan otros valores.

**La señal:** falta una parte de un efecto, y cambiar su valor en la lista no hace nada. Compara el nombre con el campo de la struct `AjustesLuzAtaque`, letra por letra.
:::

Una prueba rápida sirve en todos los casos: pon un valor enorme, como 100. Si la imagen no cambia, el valor no llega. Deja la lista como estaba.

> [!SCENE] bands

## Error 9: bandas en el cielo

El último pase añade un poco de ruido. En `ImagenGraduada`, quítalo:

```csharp title="ShadersDelAtaque/ImagenGraduada.cs" part=true
protected vec3 PonerGrano(vec3 color, vec2 uv, float cuanto)
{
    return color;
}
```

![Un trozo de cielo con el contraste aumentado. A la izquierda, sin ruido, se ven bandas. A la derecha, con ruido, el cambio es continuo](../../assets/production/es/error-bandas.jpg)

En el cielo aparecen bandas: zonas de un solo color, con un borde entre una y otra. Se ven más en una habitación oscura. La imagen de arriba tiene más contraste para que las distingas.

**¿Por qué?** La ventana guarda 256 niveles en cada canal. Un cielo suave cambia muy poco:

| Dato | Cuenta | Resultado |
| --- | --- | --- |
| El cielo va de 0.30 a 0.34 | 0.34 - 0.30 | 0.04 |
| Cuántos niveles hay en medio | 0.04 × 255 | 10 |
| Cuánto mide cada banda, en 600 pixeles | 600 / 10 | 60 pixeles |

No puedes añadir niveles a la pantalla. **¿Qué hago entonces?** Mezclar dos niveles vecinos. Si un punto vale 80.5, la mitad de los pixeles guardan 80 y la otra mitad 81. El ojo junta los pixeles cercanos y ve 80.5.

Eso hace el ruido de un nivel: antes de guardar, suma a cada pixel un número al azar entre -0.5 y 0.5 niveles. Vuelve a ponerlo. **Va siempre en el último pase**, que es el que escribe en 8 bits.

> [!SCENE] tool

## Cuando `Revisar` no basta

`Revisar` enseña imágenes. No enseña qué valores ha recibido un shader. Para eso hay programas que graban un fotograma entero: cada pase, sus imágenes y sus valores.

:::unity
Unity trae el suyo. Abre **Window > Analysis > Frame Debugger**, pulsa **Play** y después **Enable**. A la izquierda está la lista de dibujos: los tuyos están dentro de `Ataque`, el nombre de tu `CommandBuffer`. Elige uno y a la derecha verás el shader, sus texturas y sus valores. Un valor que no llega aparece como 0.
:::

:::silknet raylib godot fna
En Windows y en Linux es [RenderDoc](https://renderdoc.org), gratuito y de código abierto. Abre tu juego desde RenderDoc, pulsa `F12` en el momento del error y abre la captura. A la izquierda está la lista de dibujos. Elige uno: **Texture Viewer** enseña la imagen que lee y la que llena, y **Pipeline State** enseña los números de cada bloque.
:::

:::monogame kni
El más usado es [RenderDoc](https://renderdoc.org), gratuito y de código abierto. Con OpenGL necesita un contexto «core», de la versión 3.2 o superior. Si te avisa de que no puede grabar tu juego, crea en Windows una copia del proyecto con el paquete de {{engine}} para Direct3D 11. Mientras tanto, escribe los valores de un pase en la consola: `ataque.Leer(valor)` te da los números que envías.
:::

Usa estas herramientas después de encontrar el pase, no antes. Con el pase claro, sabes qué dibujo abrir y qué número mirar.

> [!SCENE] table

## Del síntoma a la causa

Guarda esta tabla. Empieza por lo que ves:

| Lo que ves | Causa probable | Qué miras |
| --- | --- | --- |
| Manchas negras o blancas con borde brillante | NaN o infinito | Modo de avisos: rosa |
| Negros duros y colores demasiado fuertes | Luz negativa | Modo de avisos: azul |
| Todo pálido o todo hundido, con el blanco bien | Conversión de más o de menos | Cuántas veces pasa por `APantalla` |
| Boca abajo, o la luz en otro lugar | El signo de la altura | El pase 0 |
| Sin resplandor y sin círculo | Una imagen de 8 bits | Modo de distancia: negro |
| Menos nitidez, bordes con halo | Medio pixel | Una línea fina, ampliada |
| Falta un efecto entero | Un pase lee otra imagen | El número en `Lee` |
| Un efecto exagerado, o incompleto | Un valor que no llega o llega a otro lugar | Los nombres y el orden |
| Bandas en un color suave | Pocos niveles | El ruido del último pase |

Y cuando no sepas por dónde empezar, cambia **una sola cosa** y mira otra vez. Si cambias tres a la vez y la imagen mejora, no sabes cuál era.

> [!SCENE] try

## Retos

1. Pide a otra persona que cambie una línea de cualquier shader. Encuentra el pase sin mirar el código, y apunta cuántas miradas has necesitado.
2. Añade un cuarto modo a `Revisar`: que pinte de verde los pixeles en los que el alfa es menor que 0. ¿En qué lista tienes que escribir su nombre?
3. En `LuzDelAtaque`, la función `EnElAire` divide entre `lado`, y un `max` impide que valga 0. Quita ese `max`. ¿En qué lugar de la pantalla puede aparecer un infinito? ¿Por qué es tan difícil verlo?

## Explícalo tú

Explica por qué el cristal del primer error tiene un borde blanco, y por qué el pase que lo dibuja al final no tiene la culpa.
