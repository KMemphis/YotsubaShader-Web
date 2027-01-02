---
title: Piezas que se repiten y una calle de casas
summary: Haz siete piezas que encajan, monta con ellas tres casas distintas y cambia las cajas de la ciudad por casas de verdad.
order: 18
part: Entornos
---

**El problema:** la ciudad tiene catorce casas de cajas. Si modelas catorce casas de verdad, tardas un mes. Si modelas una y la copias, se nota a la primera mirada.

La solución es no modelar casas. Modelas **piezas**: un trozo de pared, una ventana, una puerta, una esquina. Con las mismas piezas en otro orden sale otra casa.

![La calle, hecha con siete piezas](../../assets/blender/modular-town.jpg)

## La regla antes que las piezas

Para que dos piezas encajen sin mirar, todas tienen que seguir las mismas medidas. Decídelas ahora:

| Regla | Valor | Por qué |
| --- | --- | --- |
| Ancho | 1 o 2 metros | La casa mide 6 por 5: siempre se puede llenar |
| Alto | 3 metros | Es un piso, como en el plano |
| Origen | Abajo a la izquierda, por fuera | La pieza en 2 empieza justo en 2 |
| Grosor | Hacia dentro | Por fuera, todas quedan en la misma línea |
| Adornos | Dentro de su cuadro | Así no pisan la pieza de al lado |

**¿Qué pasa si te saltas la última?** Mi primera ventana medía 1 metro y las contraventanas se salían por los lados. Sola quedaba bien. Junto a la puerta, la contraventana tapaba media puerta. La solución fue hacer la ventana de 2 metros, con las contraventanas dentro.

![Las siete piezas](../../assets/blender/modular-kit.jpg)

## La pared

1. En un archivo nuevo, borra todo. Añade un `mesh cube` de `1`, `0.2`, `3` en `0.5`, `0.1`, `1.5`. Llámalo `Wall`.
2. Pulsa `Ctrl + A` y elige **All Transforms**.

![La pieza más simple](../../assets/blender/clips/c18-wall.mp4)

El punto de origen ha ido al centro de la escena, que es la esquina de la pared. Es el mismo truco de la casa de cajas.

## Una pared con un agujero

Aparta `Wall` a un lado. En el estudio abriste la ventana con un **Boolean**. Aquí vas a usar otra forma, que deja la malla limpia: cortar la pared en cuadros y abrir el del centro.

1. Añade un cubo de `2`, `0.2`, `3` en `1`, `0.1`, `1.5`. Llámalo `Window` y aplica todo.
2. Entra con `Tab`. Pon el ratón en el borde de arriba y pulsa `Ctrl + R`. Escribe `2`, haz clic y pulsa `Esc`. Son dos cortes verticales.
3. Pulsa `S`, `X`, `1.35` y `Enter`. Los cortes se separan hasta 0.55 y 1.45.
4. Pon el ratón en el borde de la izquierda y repite `Ctrl + R`, `2`, clic y `Esc`. Pulsa `S`, `Z`, `1.5` y `Enter`. Después `G`, `Z`, `0.15` y `Enter`.
5. Pulsa `3`. Elige la cara del centro. Gira la vista y, con `Shift`, elige también la de detrás.
6. Pulsa `F3`, busca `bridge edge loops` y pulsa `Enter`. Sal con `Tab`.

![Dos cortes, otros dos, y el agujero](../../assets/blender/clips/c18-hole.mp4)

**¿Qué hace Bridge?** Une dos bordes con caras nuevas. Con dos caras elegidas, las borra y une sus bordes. El resultado es un túnel: el hueco de la ventana, con su grosor.

**¿Por qué 1.35?** `Ctrl + R` con 2 reparte los cortes en tres partes iguales: 0.67 y 1.33. Están a 0.33 del centro, y los quieres a 0.45. Divides 0.45 entre 0.33 y sale 1.35.

## El marco y el cristal

1. Añade un cubo de `0.9`, `0.12`, `1.5` en `1`, `0.08`, `1.65`. Llámalo `Frame`. Pulsa `Ctrl + A` y elige **Scale**.
2. Entra con `Tab`, pulsa `3` y elige la cara de delante y la de detrás.
3. Pulsa `I`, `0.08` y `Enter`. Cada cara tiene ahora otra más pequeña dentro.
4. Repite `bridge edge loops`. Ya es un marco. Sal con `Tab`.
5. Añade el cristal, `Glass`: `0.74`, `0.04`, `1.34` en `1`, `0.1`, `1.65`.
6. Añade un listón, `Bar`: `0.05`, `0.07`, `1.34` en `1`, `0.09`, `1.65`.

![Un marco hecho con la misma idea](../../assets/blender/clips/c18-frame.mp4)

Faltan tres cajas:

| Pieza | Medidas | Posición |
| --- | --- | --- |
| `BarAcross` | `0.74`, `0.07`, `0.05` | `1`, `0.09`, `1.95` |
| `Sill`, el alféizar | `1.1`, `0.26`, `0.09` | `1`, `-0.03`, `0.855` |
| `Lintel`, el dintel | `1.14`, `0.16`, `0.14` | `1`, `-0.02`, `2.47` |

**¿Por qué el alféizar sale hacia fuera?** En una casa de verdad aparta la lluvia de la pared. En tu modelo hace sombra, y esa sombra dice que la ventana tiene profundidad. Son 12 triángulos muy bien gastados.

## Las contraventanas

1. Añade un cubo de `0.43`, `0.05`, `1.5` en `0.315`, `-0.03`, `1.65`. Llámalo `Leaf`.
2. Añade un listón de `0.35`, `0.04`, `0.05` en `0.315`, `-0.07`, `1`. Llámalo `Slat` y aplica la escala.
3. Ponle un **Array** de `3` con **Offset** `0`, `0`, `0.65`.
4. Busca `visual geometry` con `F3`. Convierte el modificador en malla.
5. Con `Shift`, haz clic en `Leaf`. Pulsa `Ctrl + J` y llámalo `Shutter`.
6. Pulsa `Alt + D`, `X`, `1.37` y `Enter`.

![Una contraventana y su copia](../../assets/blender/clips/c18-shutter.mp4)

## Pinta y une

Pinta cada objeto en **Vertex Paint** antes de unir. Después sería más lento elegir las caras.

| Qué es | Color | Objetos |
| --- | --- | --- |
| Pared | `000000` | `Window`, `Wall` |
| Piedra | `00FF00` | `Sill`, `Lintel` |
| Madera | `FFFF00` | `Frame`, `Bar`, `BarAcross` |
| Pintado | `0000FF` | Las dos `Shutter` |
| Cristal | `FF0000` | `Glass` |

Antes de unir, duplica todo menos las contraventanas. Esa copia, unida, es otra pieza: `WindowPlain`.

1. Esconde las demás piezas y pulsa `A`.
2. Con `Shift`, haz clic en la pared. Ahora es el objeto activo.
3. Pulsa `Ctrl + J`.

![Nueve objetos pasan a ser uno](../../assets/blender/clips/c18-join.mp4)

**¿Por qué tiene que ser la pared la activa?** Porque el objeto unido se queda con el origen del activo. El de la pared está en la esquina. El del cristal está en el centro, y con él la pieza ya no encajaría.

## Las otras piezas

Ya sabes hacerlas todas. Estas son sus medidas:

| Pieza | Partes |
| --- | --- |
| `Door`, 1 m | Pared con un hueco de 0.05 a 0.95 y 2.3 de alto. Marco de madera de 0.09. Hoja pintada de `0.72`, `0.05`, `2.21` con cuatro cuadros de `0.24`, `0.04`, `0.7`. Escalón de piedra de `1`, `0.4`, `0.14`. Tejadillo de madera de `1`, `0.34`, `0.1` |
| `Corner` | Dos bloques de piedra, uno de `0.36`, `0.36`, `0.48` y otro de `0.3`, `0.3`, `0.52` encima. Un **Array** de 3, cada metro |
| `Ledge` | La línea entre dos pisos: piedra de `1`, `0.16`, `0.16` |
| `Base` | El zócalo: piedra de `1`, `0.14`, `0.7` |

Si te atascas con una, ábrela en [modular.blend](/assets/blender/files/modular.blend) y mira sus partes. Pon las piezas en fila, delante, y guárdalas en una colección llamada `Kit`.

## Monta la fachada

1. Elige `Window` y pulsa `Alt + D` y `Enter`. Pon la copia en `0`, `0`, `0`.
2. Haz lo mismo con `Door`, en `2`, `0`, `0`. Y con `Wall`, en `3`, `0`, `0`.
3. Elige la primera ventana y pulsa `Alt + D`, `X`, `4` y `Enter`.
4. Pon un `Base` en cada metro, menos debajo de la puerta.

![El piso de abajo, pieza a pieza](../../assets/blender/clips/c18-front.mp4)

**¿Ves lo que no has hecho?** No has acercado la vista para juntar bordes. Todos los números son enteros: 0, 2, 3 y 4. Es lo que compras al respetar la regla.

### El piso de arriba, y cambiar una pieza

1. Pon un `Ledge` en `0`, `0`, `3` y cópialo cinco veces, cada metro.
2. Elige la primera ventana y pulsa `Alt + D`, `Z`, `3` y `Enter`.
3. Pulsa `Alt + D`, `X`, `2` y `Enter`. Después `Shift + R`.
4. Haz clic en la ventana del centro. Con `Shift`, haz clic en `WindowPlain`, la de la fila.
5. Pulsa `Ctrl + L` y elige **Link Object Data**.

![La ventana del centro cambia de malla](../../assets/blender/clips/c18-floor.mp4)

**Link Object Data** da a un objeto la malla de otro. El objeto no se mueve: solo cambia lo que es. Como las dos ventanas miden 2 metros, encajan igual. Así se cambia una fachada en segundos.

## Los otros lados

Las mismas piezas sirven para los cuatro lados. Solo las giras.

1. Copia `Wall` y ponla en `6`, `0`, `0`.
2. Pon **Rotation Z** en `90`. Ahora el ancho va hacia el fondo y el grosor, hacia dentro.
3. Pulsa `Alt + D`, `Y`, `1` y `Enter`.
4. Copia `Window`, ponla en `6`, `2`, `0` y gírala igual. Cierra con otra pared en `6`, `4`, `0`.
5. Pon una `Corner` en `6`, `0`, `0` y otra 3 metros más arriba.

![El lado derecho, con las piezas giradas](../../assets/blender/clips/c18-side.mp4)

| Lado | Empieza en | Giro |
| --- | --- | --- |
| Delante | `0`, `0` | `0` |
| Derecha | `6`, `0` | `90` |
| Detrás | `6`, `5` | `180` |
| Izquierda | `0`, `5` | `270` |

**¿Por qué va la esquina aparte?** Donde se juntan dos lados, las paredes se cruzan. La pieza de piedra lo tapa. En las casas antiguas está por la misma razón: es donde más golpes recibe la pared.

## El tejado

1. Añade un cubo de `6`, `5`, `2.2` en `3`, `2.5`, `7.1`. Llámalo `Gable` y aplica la escala.
2. Entra con `Tab`, pulsa `3` y elige la cara de arriba. Pulsa `S`, `Y`, `0` y `Enter`. Después `M` y **By Distance**.
3. Elige las dos caras inclinadas. Pulsa `Shift + D` y `Enter`, y después `P` y **Selection**. Sal con `Tab`.
4. Haz clic en el tejado. Si eliges `Gable`, haz clic otra vez en el mismo sitio: Blender pasa al que está debajo. Llámalo `Roof`.
5. Pulsa `S`, `1.12` y `Enter`. Después `G`, `Z`, `0.1` y `Enter`.
6. Añade un modificador **Solidify** con **Thickness** `0.2`.

![El tejado sale de las paredes](../../assets/blender/clips/c18-roof.mp4)

Pinta `Gable` de negro, como la pared, y `Roof` de `FF00FF`.

**¿Por qué sobresale el tejado?** Porque la sombra de ese borde separa la pared del tejado. Sin ella, la casa parece una caja con tapa.

## Una sola malla

Cada casa tiene 84 objetos. Para la ciudad quieres uno.

1. Esconde la colección `Kit`. Pulsa `A` y, con `Shift`, haz clic en el tejado.
2. Pulsa `Shift + D` y `Enter`. Trabajas sobre una copia, y las piezas sueltas se quedan para cambiar cosas después.
3. Busca `visual geometry` con `F3`. Pulsa `Ctrl + J` y llama al resultado `HouseA`.
4. Pulsa `Shift + H`. Esconde todo lo que no está elegido.
5. Pulsa `G`, `X`, `-3`, `Enter`, y `G`, `Y`, `-2.5`, `Enter`. Aplica todo con `Ctrl + A`.

![De 84 objetos a uno](../../assets/blender/clips/c18-one.mp4)

**¿Por qué Shift + D y no Alt + D?** Con `Alt + D`, las copias comparten la malla con las piezas del kit. Al unirlas, romperías el kit. `Shift + D` copia también la malla.

Haz dos casas más con las mismas piezas: `HouseB`, con tres pisos, y `HouseC`, con la puerta en una punta. Las mías están en `modular.blend`, en la colección `Houses`.

## De las cajas a las casas

Abre `place.blend`, el plano del capítulo anterior.

1. Busca `append` con `F3`. Entra en `modular.blend`, en `Collection`, y trae `Houses`.
2. Elige las cajas que quieres cambiar, con `Shift`. La última, `HouseA`.
3. Pulsa `Ctrl + L` y **Link Object Data**.
4. Pulsa `Alt + S`. Devuelve la escala a 1.
5. Gira cada casa para que su puerta mire a la calle. En el lado izquierdo, `90`. En el derecho, `-90`.

![Las cajas se convierten en casas](../../assets/blender/clips/c18-town.mp4)

**¿Por qué quitar la escala?** En el plano estirabas la caja para cambiar su altura. Si estiras una casa de verdad, estiras también las ventanas. La altura ya no se cambia con la escala: se cambia con un piso más.

Repite con `HouseB` y `HouseC`. Son tres mallas para catorce casas. Mira por la cámara `Gate`: la calle sigue llevando a la torre.

## Con shaders: una ciudad que se enciende

**¿Qué quiero ver?** Las ventanas de noche, unas encendidas y otras no, y cada casa de un color.

Las tres casas son tres mallas con seis colores pintados. Nadie ha marcado qué ventana es cuál. ¿Cómo las distingue el shader?

- **¿Qué sé de cada ventana?** Dónde está. La regla del kit dice que los pisos miden 3 metros y que los centros de las ventanas caen en un número entero.
- **¿Cómo saco su dirección?** Divides la altura entre 3 y te quedas con la parte entera: es el piso. Redondeas el ancho: es la ventana.
- **¿Cómo decido si está encendida?** Con un número al azar que sale de su dirección. Siempre es el mismo para la misma ventana.
- **¿Y el color de la casa?** Igual, con el número de la casa.

Es la misma idea de las casillas de letras del estudio. Allí la cuadrícula la inventaba el shader. Aquí la has construido tú.

Para verlo de cerca usa [street.glb](/assets/blender/files/street.glb): las tres casas en fila, cada 6.5 metros, con el suelo y una persona. El suelo va pintado de `00FFFF` y la persona, de blanco.

Crea `Fachada.cs`:

```csharp title="Fachada.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesFachada
{
    public float Noche;        // ui: 0..1 default 0.8
    public float Encendidas;   // ui: 0..1 default 0.55
    public float Variedad;     // ui: 0..1 default 1
    public float Tejas;        // ui: 0..1 default 1
    public float Suciedad;     // ui: 0..1 default 0.6
    public vec4 Interior;      // ui: color default 1,0.66,0.28
}

public class Fachada : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesFachada Ajustes;

    // Cuánto mide un metro en el visor: 2 / 22.
    protected const float Metro = 0.0909f;

    // Un número entre 0 y 1 que siempre es el mismo para las mismas tres cifras.
    protected static float Azar(vec3 p)
    {
        return fract(sin(dot(p, new vec3(12.9898f, 78.233f, 37.719f))) * 43758.5453f);
    }

    // Manchas suaves: mezcla los números al azar de las ocho esquinas.
    protected static float Manchas(vec3 p)
    {
        vec3 c = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Azar(c), Azar(c + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Azar(c + new vec3(0f, 1f, 0f)), Azar(c + new vec3(1f, 1f, 0f)), s.X);
        float d = mix(Azar(c + new vec3(0f, 0f, 1f)), Azar(c + new vec3(1f, 0f, 1f)), s.X);
        float e = mix(Azar(c + new vec3(0f, 1f, 1f)), Azar(c + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(d, e, s.Y), s.Z);
    }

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

        // 1. Del visor a metros, como en Blender: X a la derecha, Y al fondo, Z arriba.
        vec3 m = new vec3(pixel.Punto.X, -pixel.Punto.Z, pixel.Punto.Y) / Metro + new vec3(0f, -2.5f, 5.62f);

        // 2. ¿Qué pieza es? Lo que pintaste en Blender.
        vec3 k = step(new vec3(0.5f, 0.5f, 0.5f), Tres(pixel.Color));
        float vidrio = k.X * (1f - k.Y) * (1f - k.Z);
        float piedra = k.Y * (1f - k.X) * (1f - k.Z);
        float postigo = k.Z * (1f - k.X) * (1f - k.Y);
        float madera = k.X * k.Y * (1f - k.Z);
        float tejado = k.X * k.Z * (1f - k.Y);
        float suelo = k.Y * k.Z * (1f - k.X);
        float persona = k.X * k.Y * k.Z;

        // 3. ¿Qué casa es? Hay una cada 6.5 metros.
        float casa = floor((m.X + 9.75f) / 6.5f);
        float suerte = Azar(new vec3(casa, 3f, 7f));
        vec3 muro = mix(new vec3(0.72f, 0.60f, 0.44f), new vec3(0.60f, 0.36f, 0.26f), step(0.45f, suerte) * Ajustes.Variedad);
        muro = mix(muro, new vec3(0.52f, 0.58f, 0.60f), step(0.8f, suerte) * Ajustes.Variedad);
        vec3 pintado = mix(new vec3(0.10f, 0.26f, 0.24f), new vec3(0.34f, 0.10f, 0.08f), step(0.5f, fract(suerte * 7f)) * Ajustes.Variedad);

        vec3 color = muro;
        color = mix(color, new vec3(0.42f, 0.40f, 0.37f), piedra);
        color = mix(color, pintado, postigo);
        color = mix(color, new vec3(0.17f, 0.10f, 0.06f), madera);
        color = mix(color, new vec3(0.20f, 0.19f, 0.18f), suelo);
        color = mix(color, new vec3(0.55f, 0.12f, 0.16f), persona);

        // 4. Las tejas: filas de 25 centímetros. Cada fila tapa un poco a la de abajo.
        float fila = m.Z / 0.25f;
        float columna = m.X / 0.3f + floor(fila) * 0.5f;
        float curva = abs(fract(columna) - 0.5f) * 2f;
        float sombraTeja = mix(1f, 0.55f + 0.45f * fract(fila), Ajustes.Tejas) * (1f - curva * curva * 0.45f * Ajustes.Tejas);
        float cocida = Azar(new vec3(floor(columna), floor(fila), casa));
        vec3 barro = mix(new vec3(0.40f, 0.14f, 0.08f), new vec3(0.58f, 0.26f, 0.15f), cocida * Ajustes.Tejas);
        color = mix(color, barro * sombraTeja, tejado);

        // 5. La suciedad: manchas, y más cerca del suelo.
        float mancha = Manchas(m * 1.3f) * 0.6f + Manchas(m * 5f) * 0.4f;
        float abajo = exp(max(m.Z, 0f) * -0.9f);
        color *= 1f - Ajustes.Suciedad * (1f - vidrio) * (mancha * 0.45f + abajo * 0.4f);

        // 6. La luz de fuera: del día a la noche.
        vec3 sol = normalize(new vec3(0.5f, 0.75f, 0.75f));
        vec3 dia = new vec3(0.42f, 0.46f, 0.55f) + new vec3(1.0f, 0.90f, 0.72f) * max(dot(n, sol), 0f);
        vec3 luna = new vec3(0.10f, 0.13f, 0.22f) + new vec3(0.16f, 0.21f, 0.36f) * max(dot(n, sol), 0f);
        color *= mix(dia, luna, Ajustes.Noche);

        // 7. Cada ventana tiene una dirección: casa, metro, piso y fachada.
        float largo = mix(m.X - (casa * 6.5f - 9.5f), m.Y + 2.5f, step(0.5f, abs(n.X)));
        vec3 direccion = new vec3(casa * 10f + floor(largo + 0.5f), floor(m.Z / 3f), floor(n.X * 2f + n.Z + 0.5f));
        float turno = Azar(direccion);
        float encendida = step(turno, Ajustes.Encendidas) * Ajustes.Noche;
        float alto = fract(m.Z / 3f);
        float cortina = smoothstep(0.20f, 0.24f, abs(largo - floor(largo + 0.5f)));
        vec3 dentro = Tres(Ajustes.Interior) * (0.7f + 0.9f * alto) * (1f - cortina * 0.5f) * (0.75f + 0.5f * fract(turno * 31f));
        vec3 v = HaciaLaCamara(pixel.Punto);
        float borde = pow(1f - max(dot(n, v), 0f), 3f);
        vec3 apagada = mix(new vec3(0.16f, 0.24f, 0.32f), new vec3(0.02f, 0.03f, 0.06f), Ajustes.Noche) * (0.5f + borde);
        vec3 cristal = mix(apagada, dentro, encendida);
        color = mix(color, cristal, vidrio);

        // 8. Lo que sale por las ventanas alumbra el suelo de delante.
        float delante = Saturar(-m.Y - 2.4f) * exp((m.Y + 2.5f) * 0.55f);
        color += Tres(Ajustes.Interior) * (suelo * delante * Ajustes.Encendidas * Ajustes.Noche * 0.30f);
        return new vec4(color, 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 1 | Pasa de las unidades del visor a los metros de Blender. El modelo mide 22 metros |
| 2 | `step` deja cada canal en 0 o 1. Cada pieza es una combinación |
| 3 | `casa` vale 0, 1 o 2. Con ese número se elige el color de la pared y el de la madera pintada |
| 4 | Las tejas son filas de 25 centímetros. `floor(fila) * 0.5` mueve las filas impares media teja |
| 5 | `exp` ensucia más cerca del suelo, donde salpica la lluvia |
| 7 | `direccion` junta casa, ventana, piso y lado. `turno` es su número al azar |
| 8 | Un poco de luz en el suelo, más fuerte junto a la pared |

**¿Por qué `step(turno, Encendidas)`?** Porque `turno` está entre 0 y 1. Si `Encendidas` vale 0.55, se encienden las que tienen un turno menor: algo más de la mitad. Al subir el ajuste se encienden más, y las que ya estaban no se apagan.

**¿Por qué no pintar las ventanas encendidas en Blender?** Porque las tres casas se repiten por la ciudad. Todas tendrían encendidas las mismas.

### Míralo

1. Elige **Fachada** y arrastra `street.glb`.
2. Mueve `Encendidas` de 0 a 1, despacio. Cada ventana tiene su momento.
3. Baja `Noche` a 0. Mira el color de cada casa.
4. Pon `Variedad` en 0. Las tres son iguales: así se vería sin ese truco.
5. Baja `Tejas` y `Suciedad`. Compara cuánto hace cada una.

![Las ventanas se encienden una a una](../../assets/blender/es/see-modular.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Queda una rendija entre dos piezas | El origen no está en la esquina | Une con la pared como objeto activo |
| La pieza girada se sale de la casa | El grosor va hacia fuera | La pared ocupa de `0` a `0.2` en Y |
| Al unir una casa cambian las demás | Uniste copias que comparten la malla | Duplica antes con `Shift + D` |
| `bridge edge loops` no hace nada | Solo hay una cara elegida | Elige también la de detrás |
| Las ventanas salen altas y estrechas | La casa conserva la escala de la caja | `Alt + S` |
| Una ventana se enciende a medias | Su centro no cae en un número entero | Ponla en su sitio de la cuadrícula |

## Retos

1. Haz una pieza nueva de 2 metros: un balcón, o una tienda con toldo. Cámbiala por una ventana.
2. Monta una casa de 8 metros sin modelar nada.
3. En el shader, apaga las ventanas de arriba a partir de cierta hora, como si la gente se fuera a dormir.
4. Busca una foto de una calle de tu ciudad. ¿Cuántas piezas distintas hay de verdad?

## Archivos

- [modular.blend](/assets/blender/files/modular.blend): el kit, las piezas montadas y las tres casas.
- [town.blend](/assets/blender/files/town.blend): la ciudad con sus casas.
- [street.blend](/assets/blender/files/street.blend) y [street.glb](/assets/blender/files/street.glb): las tres casas en fila.

## Explícalo tú

Un amigo ha modelado diez ventanas preciosas, cada una con un tamaño distinto. Ahora no le caben en ninguna pared. Explícale qué tendría que haber decidido antes y por qué esa decisión le ayuda también en el shader.
