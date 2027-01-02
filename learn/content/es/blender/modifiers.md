---
title: Modificadores
summary: Añade biseles, anillos, agujeros y copias que puedes cambiar en cualquier momento, y termina el telescopio.
order: 6
part: Fundamentos
---

**El problema:** el telescopio tiene las formas grandes, pero sus bordes son perfectos y le faltan los anillos. Podrías biselar cada pieza a mano, como hiciste con el farol. ¿Y si mañana quieres los bordes más finos? Tendrías que repetir las nueve piezas.

Un **modificador** hace ese trabajo por ti y te deja cambiar de idea.

![El telescopio en formas grandes y el telescopio terminado](../../assets/blender/telescope-steps.jpg)

## Qué es un modificador

Es una operación que Blender calcula sobre tu malla **sin cambiarla**. Tu cilindro sigue teniendo sus puntos de siempre. Lo que ves en pantalla es el resultado de la cuenta.

| | A mano | Con un modificador |
| --- | --- | --- |
| La malla original | Cambia para siempre | Queda igual |
| Cambiar un número una semana después | Hay que rehacerlo | Escribes otro número |
| Usarlo en nueve piezas | Nueve veces | Lo copias |
| Tocar un punto concreto del resultado | Se puede | No, hasta que lo conviertes en malla |

Cuándo usar cada uno: si la operación se puede decir con números, como «tres copias cada 13 centímetros», usa un modificador. Si depende de lo que ves en un punto concreto, hazlo a mano.

## Bordes que atrapan la luz

En la vida real casi ningún borde es una línea perfecta. Está un poco gastado, y esa franja estrecha refleja la luz. Un bisel pequeño es lo que más ayuda a que un objeto parezca de verdad.

Abre `telescope.blend`.

1. Elige la imagen de referencia y pulsa `H` para ocultarla.
2. Pulsa `A` para elegirlo todo, `Ctrl + A` y **Scale**.
3. Elige la parte de delante del tubo. En las propiedades, abre la pestaña de la llave inglesa: son los modificadores.
4. Pulsa **Add Modifier** (añadir modificador), escribe `bevel` y pulsa `Enter`.
5. En **Amount** (cantidad), escribe `0.004`. En **Segments** (segmentos), escribe `2`.

![Aplicar la escala, añadir el bisel y copiarlo a todas las piezas](../../assets/blender/clips/c06-bevel.mp4)

**¿Por qué hay que aplicar la escala?** El modificador trabaja con las medidas de la malla antes de escalarla. El tubo era un cilindro de 2 metros hecho pequeño. Sin aplicar la escala, el bisel también se encoge, y más en un sentido que en otro.

**¿Por qué 4 milímetros?** El tubo mide 14 centímetros de grosor. Un bisel de unos 3 de cada 100 se nota sin deformar la pieza. Si el objeto fuera una casa, usarías centímetros.

### Cópialo a las demás

1. Pulsa `A` para elegirlo todo.
2. Pulsa `Shift` y haz clic en la pieza que tiene el bisel. Así pasa a ser la **activa**: la del borde más claro.
3. Pulsa `F3`, escribe `copy modifiers` y pulsa `Enter`.

En Blender, la pieza activa es la que da, y las demás elegidas son las que reciben. Vas a ver esta regla muchas veces.

## Los anillos: Array

En el dibujo hay tres anillos iguales, separados 13 centímetros. **Array** (serie) repite un objeto las veces que le digas.

1. Añade un `mesh cylinder` de `0.124`, `0.124` y `0.02`. En **Location**, escribe `-0.13`, `0` y `1.35`. En **Rotation Y**, escribe `90`.
2. Pulsa `F3`, escribe `rotation scale` y pulsa `Enter`. Se aplican el giro y la escala.
3. Añade el modificador `array`.
4. En **Offset Method** (cómo se separan), elige **Offset**: la separación se escribe en metros.
5. En **Translation X**, escribe `0.13`. Mueve **Count** (cantidad) a `5` y vuelve a `3`.

![Un anillo repetido tres veces](../../assets/blender/clips/c06-array.mp4)

**¿Por qué aplicar también el giro?** El anillo se tumbó con un giro de 90 grados, y sus ejes giraron con él. Al aplicarlo, X vuelve a ser el eje X de la escena, y las copias salen a lo largo del tubo.

### También en círculo

Las patas necesitan tres puntas de metal. Es la misma idea, alrededor de un centro.

1. Añade un `mesh cone` de `0.04`, `0.04` y `0.07`. En **Location**, escribe `0.5`, `0` y `0.035`. En **Rotation X**, escribe `180` para que mire hacia abajo.
2. Pulsa `Ctrl + A` y elige **All Transforms**. El punto de origen se va al centro de la escena, que es el centro del trípode.
3. Añade el modificador `array` y, en **Shape** (forma), elige **Circle** (círculo).

![Tres puntas repartidas en círculo](../../assets/blender/clips/c06-tips.mp4)

Las tres copias giran alrededor del origen del objeto. Por eso había que llevarlo antes al centro.

## Los mandos: Mirror

El telescopio tiene un mando a cada lado para enfocar. **Mirror** (espejo) crea el otro lado.

1. Añade un `mesh cylinder` de `0.05`, `0.05` y `0.03`. En **Location**, escribe `0.2`, `-0.07` y `1.35`. En **Rotation X**, escribe `90`.
2. Pulsa `F3`, escribe `rotation scale` y pulsa `Enter`.
3. Añade el modificador `mirror`.
4. En **Mirror Object** (objeto espejo), pulsa el cuentagotas y haz clic en el tubo. El espejo queda en el centro del tubo.
5. En **Axis** (eje), marca **Y** y quita **X**.

![Un mando y su copia en el otro lado](../../assets/blender/clips/c06-mirror.mp4)

Lo vas a usar muchísimo con los personajes: modelas media cara, y la otra media se hace sola.

## El hueco del lente: Boolean

**Boolean** usa un objeto para cortar otro. La parte de delante es un cilindro macizo y necesita un hueco.

1. Añade un `mesh cylinder` de `0.115`, `0.115` y `0.1`. En **Location**, escribe `0.6`, `0` y `1.35`. En **Rotation Y**, escribe `90`. Es la pieza que corta.
2. Elige la parte de delante y añade el modificador `boolean`. Ya está en **Difference** (diferencia): quitar.
3. En **Object**, pulsa el cuentagotas y haz clic en la pieza que corta.
4. Elige la pieza que corta y pulsa `H`. El hueco aparece.

![Un cilindro corta el hueco del lente](../../assets/blender/clips/c06-boolean.mp4)

La pieza que corta tiene que seguir en el archivo. Si la borras, el hueco desaparece.

## El orden importa

Mira el borde del hueco. Está afilado, aunque la pieza tiene un bisel. ¿Por qué?

Blender calcula los modificadores **de arriba abajo**, y cada uno recibe el resultado del anterior.

| Orden | Qué pasa |
| --- | --- |
| Bevel, después Boolean | Se redondean los bordes y luego se corta: el corte queda afilado |
| Boolean, después Bevel | Se corta y luego se redondean todos los bordes, también los nuevos |

Abre la flecha del modificador **Boolean** y elige **Move to First** (mover al primero).

![El mismo modelo con los modificadores en otro orden](../../assets/blender/clips/c06-order.mp4)

Cuando un resultado no sea el que esperabas, lee la lista de arriba abajo y pregúntate qué recibe cada uno.

## El lente

Añade un `mesh uv sphere` de `0.03`, `0.115` y `0.115`. En **Location**, escribe `0.56`, `0` y `1.35`. Una esfera aplastada tiene la curva de un lente.

![El lente dentro del hueco](../../assets/blender/clips/c06-lens.mp4)

## Quita las caras planas

Los tubos parecen hechos de tiras. Son las caras del cilindro, y cada una se ilumina como si fuera plana. Con más caras se notaría menos, pero el modelo pesaría más. Hay otra solución: iluminar las caras vecinas como si fueran una sola superficie.

1. Pulsa `A`.
2. Pulsa `F3`, escribe `shade auto smooth` y pulsa `Enter`.

![Las tiras del tubo desaparecen](../../assets/blender/clips/c06-smooth.mp4)

La forma es la misma. **Auto** quiere decir que solo suaviza donde las caras forman un ángulo pequeño, de menos de 30 grados. Los bordes de las patas siguen marcados. En el capítulo 9 vas a ver cómo funciona por dentro.

Guarda el archivo como `telescope-modifiers.blend`. Es tu versión para hacer cambios.

## Prepara las partes

El telescopio tiene tres materiales, y el shader necesita saber cuál es cuál. Para el siguiente paso trabaja en otra copia: usa **File**, **Save As** y llámala `telescope-final.blend`.

1. Pulsa `A`. Pulsa `F3`, escribe `visual geometry` y pulsa `Enter`. Blender convierte lo que ves en malla de verdad, y los modificadores desaparecen de la lista.
2. Elige el tubo principal y las tres patas. Pulsa `Ctrl + J`, llámalo `Wood` con `F2` y ocúltalo con `H`.
3. Elige el lente, llámalo `Glass` y ocúltalo.
4. Pulsa `A` y después `Shift` y clic en el centro del trípode. Une todo con `Ctrl + J` y llámalo `Brass`.
5. Pulsa `Alt + H` para verlo todo. Borra la imagen y la pieza que corta.

![Convertir en malla, unir por material y poner nombres](../../assets/blender/clips/c06-parts.mp4)

**¿Por qué convertir ahora?** Al unir varias piezas, solo quedan los modificadores de la activa. Los demás se perderían, y con ellos los anillos y los mandos.

### Un número para cada material

En el farol usaste blanco y negro: dos partes. Ahora son tres. El color tiene un número rojo, uno verde y uno azul, así que cada uno puede marcar una parte.

| Parte | Color | Rojo | Verde |
| --- | --- | --- | --- |
| Latón | Negro `000000` | 0 | 0 |
| Madera | Verde `00FF00` | 0 | 1 |
| Vidrio | Rojo `FF0000` | 1 | 0 |

1. Elige `Brass`, entra en **Vertex Paint** y pulsa `Ctrl + X`. Vuelve a **Object Mode**.
2. Elige `Wood` y entra en **Vertex Paint**. Haz clic en el primer color y escribe `00FF00` en **Hex**. Haz clic fuera y pulsa `Ctrl + X`.
3. Haz lo mismo con `Glass` y el color `FF0000`.

![Un color para cada material](../../assets/blender/clips/c06-paint.mp4)

Exporta como en el capítulo 5: **Remember Export Settings**, **Apply Modifiers** y **Use Vertex Color** en **Active**. Llámalo `telescope.glb`.

## Con shaders: un brillo que cruza el lente

**¿Qué quiero ver?** Latón que se puede pulir, madera barnizada y un lente que refleja una luz al pasar.

- **¿Qué cambia entre un latón viejo y uno pulido?** Uno viejo es oscuro y tiene un brillo ancho y débil. Uno pulido refleja lo que hay alrededor. El visor no tiene nada alrededor, así que lo invento: luz arriba y oscuridad abajo.
- **¿Cómo se mueve un reflejo por el lente?** El lente es curvo, y en cada punto la normal mira a un sitio distinto. Elijo una franja de normales y la muevo con el tiempo.
- **¿Qué le pido al modelo?** Las tres partes y unas normales suaves. Con caras planas, el brillo se vería a trozos.

Crea `Telescopio.cs` en el mismo proyecto:

```csharp title="Telescopio.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesTelescopio
{
    public float Pulido;      // ui: 0..1 default 0.6
    public float Destello;    // ui: 0..2 default 1
    public float Borde;       // ui: 0..2 default 0.6
    public vec4 Barniz;       // ui: color default 0.34,0.13,0.06
}

public class Telescopio : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesTelescopio Ajustes;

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
        float luz = max(dot(n, l), 0f);
        float reflejo = max(dot(n, normalize(l + v)), 0f);
        float borde = pow(1f - max(dot(n, v), 0f), 3f);
        vec3 noche = new vec3(0.25f, 0.4f, 0.8f) * (borde * Ajustes.Borde);

        // 1. Latón: el viejo es oscuro y apagado. El pulido refleja una luz clara arriba y nada abajo.
        vec3 r = reflect(-v, n);
        float entorno = smoothstep(-0.15f, 0.25f, r.Y) * (0.45f + r.Y * 0.55f);
        vec3 viejo = new vec3(0.20f, 0.15f, 0.08f) * (0.25f + luz) + new vec3(0.25f, 0.2f, 0.12f) * pow(reflejo, 6f);
        vec3 pulido = new vec3(0.85f, 0.56f, 0.2f) * (0.1f + luz * 0.3f + entorno * 0.75f)
                    + new vec3(1f, 0.88f, 0.6f) * pow(reflejo, 90f);
        vec3 laton = mix(viejo, pulido, Ajustes.Pulido) + noche;

        // 2. Madera: su color y un brillo suave de barniz.
        vec3 madera = Tres(Ajustes.Barniz) * (0.2f + luz)
                    + new vec3(1f, 0.9f, 0.8f) * (pow(reflejo, 24f) * 0.18f) + noche;

        // 3. Vidrio: una franja de normales se enciende y cruza el lente.
        float lugar = n.Y * 0.8f + n.Z * 0.6f;
        float paso = fract(Datos.Time * 0.25f) * 3f - 1.5f;
        float lejos = (lugar - paso) * 5f;
        float franja = exp(-lejos * lejos);
        vec3 vidrio = new vec3(0.03f, 0.06f, 0.11f) + new vec3(0.35f, 0.2f, 0.6f) * borde
                    + new vec3(0.75f, 0.9f, 1f) * (franja * Ajustes.Destello);

        // 4. El verde elige la madera y el rojo elige el vidrio. Lo demás es latón.
        vec3 color = mix(laton, madera, pixel.Color.Y);
        color = mix(color, vidrio, pixel.Color.X);
        return new vec4(color, 1f);
    }
}
```

Las dos últimas mezclas van en fila. La primera decide entre latón y madera, y la segunda pone el vidrio encima. Con el azul podrías añadir una cuarta parte de la misma manera.

### Míralo

1. En el Shader Viewer, elige **Telescopio** y arrastra `telescope.glb`.
2. Gira hasta ver el lente de frente. Cada cuatro segundos lo cruza una luz.
3. Mueve `Pulido` de 0 a 1 y mira los anillos.
4. Sube `Destello` a 2 y bájalo a 0.
5. Cambia `Barniz` a un azul oscuro. Solo cambia la madera.

![El telescopio en el Shader Viewer](../../assets/blender/es/see-telescope.mp4)

![El telescopio con el latón viejo, con el latón pulido y con otro barniz](../../assets/blender/telescope-shader.jpg)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El bisel sale más ancho por un lado | La escala no está aplicada | `Ctrl + A`, **Scale** |
| El bisel no crece aunque subas el número | Choca con otro borde y se detiene | Baja **Amount** o haz la pieza más grande |
| Las copias del Array se van en otra dirección | El objeto está girado | Aplica el giro |
| El hueco del Boolean no aparece | Falta el objeto que corta, o no se tocan | Revisa **Object** y mueve la pieza |
| Al unir piezas desaparecen los anillos | Solo quedan los modificadores de la activa | Convierte en malla antes de unir |
| Todo el telescopio es de latón en el visor | El color no se exportó | **Use Vertex Color** en **Active** |

## Retos

1. Abre `telescope-modifiers.blend` y cambia los tres anillos por seis más juntos. ¿Cuántos números has tocado?
2. Haz una escalera de mano con dos cubos y un Array. Cambia su altura cambiando un solo número.
3. Marca los anillos con azul en vez de negro y haz que el shader los convierta en plata.
4. Haz una rueda de carro: un Array en círculo para los radios.

## Archivos

- [telescope-modifiers.blend](/assets/blender/files/telescope-modifiers.blend): con todos los modificadores.
- [telescope-final.blend](/assets/blender/files/telescope-final.blend): convertido, unido y pintado.
- [telescope.glb](/assets/blender/files/telescope.glb): el modelo exportado.

## Explícalo tú

Tienes un cubo con un Array y un Bevel. Explica si cambia algo al poner uno antes que el otro, y cuál de los dos órdenes le da menos trabajo a Blender.
