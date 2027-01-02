---
title: Mover, girar y medir
summary: Coloca objetos con números exactos, en metros, y haz tu primer mueble.
order: 2
part: Fundamentos
---

**El problema:** si haces una mesa a ojo, puede medir lo mismo que una casa. Sola se ve bien, pero cuando pongas una silla o una persona a su lado, nada va a encajar.

Vas a hacer un escritorio con medidas reales. Es el primer mueble del estudio, y lo volverás a usar en el capítulo 16.

![El escritorio terminado, con sus medidas](../../assets/blender/desk.jpg)

Antes de empezar, mira una mesa de tu casa y piensa en ella como cajas:

- **¿Cuántas cajas necesito?** Una para la tabla y cuatro para las patas.
- **¿Cuánto mide cada una?** Mídelo, no lo adivines.
- **¿Dónde va cada una?** Las patas, en las esquinas, y la tabla encima.

| Pieza | Ancho (X) | Fondo (Y) | Alto (Z) |
| --- | --- | --- | --- |
| Tabla | 1.4 m | 0.7 m | 0.05 m |
| Pata | 0.06 m | 0.06 m | 0.7 m |

La mesa entera mide 0.75 m de alto: 0.7 de la pata y 0.05 de la tabla. Es la altura normal de un escritorio.

## Las tres acciones

Todo lo que se puede hacer con un objeto entero cabe en tres acciones:

| Tecla | Acción | Ejemplo |
| --- | --- | --- |
| `G` | **Move** (mover) | `G`, `Z`, `1`, `Enter`: sube 1 metro |
| `R` | **Rotate** (girar) | `R`, `Z`, `90`, `Enter`: gira 90 grados |
| `S` | **Scale** (cambiar el tamaño) | `S`, `2`, `Enter`: el doble de grande |

Después de la tecla puedes escribir un eje y un número. Sin eje, el objeto se mueve en la dirección de tu ratón. Sin número, el ratón decide cuánto. `Enter` o un clic confirman, y `Esc` cancela.

## La tabla

Empieza con el cubo que trae Blender. Borra la cámara y la luz: elígelas, pulsa `X` y confirma.

1. Elige el cubo y pulsa `N` sobre la vista 3D. Se abre un panel con sus números.
2. Haz doble clic en el primer número de **Dimensions** (dimensiones). Escribe `1.4` y pulsa `Tab`, `0.7` y `Tab`, `0.05` y `Enter`.
3. Pulsa `G`, `Z`, escribe `0.725` y pulsa `Enter`.
4. Pulsa `Ctrl + A` y elige **Scale**.

![Dar las medidas a la tabla y subirla](../../assets/blender/clips/c02-desk.mp4)

**¿Por qué 0.725 y no 0.7?** Porque el número de `Location` es el centro de la tabla. La tabla mide 0.05 de alto, así que hay 0.025 desde su centro hasta su borde de abajo. 0.7 de la pata más 0.025 son 0.725.

### Por qué hay que aplicar la escala

Mira el panel antes y después del paso 4:

| | Scale X | Scale Y | Scale Z | Dimensions |
| --- | --- | --- | --- | --- |
| Antes | 0.7 | 0.35 | 0.025 | 1.4 × 0.7 × 0.05 |
| Después | 1 | 1 | 1 | 1.4 × 0.7 × 0.05 |

La tabla mide lo mismo. Lo que cambia es cómo lo guarda Blender. Antes era un cubo de 2 metros aplastado, y después es una caja con su medida verdadera.

Si no la aplicas, todo lo que hagas después también sale aplastado: un borde redondeado de 1 cm mediría 0.7 cm a lo ancho y 0.025 cm a lo alto. **Aplica la escala siempre que cambies el tamaño de un objeto.**

## Las patas

1. Pulsa `Shift + A`, escribe `mesh cube` y pulsa `Enter`. Aparece un cubo nuevo.
2. En **Dimensions**, escribe `0.06`, `0.06` y `0.7`.
3. En **Location**, escribe `0.64`, `0.29` y `0.35`.
4. Pulsa `Shift + D` para **duplicar**. Después, `X`, `-1.28` y `Enter`. Ya hay dos patas.
5. Mantén `Shift` y haz clic en la primera pata, para elegir las dos.
6. Pulsa `Shift + D`, `Y`, `-0.58` y `Enter`. Ya hay cuatro.

![Hacer una pata y duplicarla](../../assets/blender/clips/c02-legs.mp4)

Los números salen de las medidas. La tabla mide 1.4, así que su borde está a 0.7 del centro. A eso le restas 0.03, que es media pata, y otros 0.03 para que la pata quede un poco hacia dentro: 0.64. La otra pata está al mismo número pero negativo, así que la distancia entre las dos es 1.28.

> En el buscador de `Shift + A`, escribe `mesh cube` y no solo `cube`. Hay otro objeto parecido, hecho con bolas que se unen, que no sirve para modelar.

## El origen

Cada objeto tiene un punto naranja, llamado **Origin** (origen). Es el punto que se coloca en `Location`, y el objeto gira alrededor de él.

**¿Dónde lo necesito?** Piensa en cómo vas a usar el objeto. Un mueble se pone sobre el suelo, así que su origen debe estar abajo, en el centro. Una puerta gira por su bisagra, así que su origen debe estar en la bisagra.

1. Pulsa `A` para elegir todo.
2. Mantén `Shift` y haz clic en la tabla. Su borde queda más claro: es el objeto **activo**.
3. Pulsa `Ctrl + J`. Las cinco cajas quedan unidas en un solo objeto.
4. Pulsa `F3`, escribe `origin to 3d` y pulsa `Enter`. El origen va al centro de la escena, que está en el suelo.
5. Pulsa `Ctrl + A` y elige **All Transforms** (todo).
6. Pulsa `F2` y ponle el nombre `Desk`.

![Unir las piezas y poner el origen en el suelo](../../assets/blender/clips/c02-origin.mp4)

Compruébalo: pulsa `R`, `Z`, `30` y `Enter`. El escritorio gira sobre su centro, sin levantarse del suelo. Deshaz con `Ctrl + Z`.

Guarda el archivo con el nombre `desk.blend`.

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El objeto gira alrededor de un punto lejano | Su origen no está donde crees | `F3`, `origin to geometry`, y colócalo otra vez |
| `Shift + D` y `Esc` dejan dos objetos en el mismo lugar | `Esc` cancela el movimiento, pero la copia ya existe | `Ctrl + Z` hasta que desaparezca |
| Se mueve la pieza equivocada | Había otra cosa elegida | Mira la lista antes de pulsar `G` |

## Retos

1. Haz una silla con cajas. Mide una de verdad: casi siempre, el asiento está a 0.45 m del suelo.
2. Haz una estantería de 1.8 m con cinco tablas a la misma distancia. ¿Qué cuenta te da esa distancia?
3. Pon la silla junto al escritorio. ¿Caben las piernas de una persona?

## Archivos

- [desk.blend](/assets/blender/files/desk.blend): el escritorio terminado.

## Explícalo tú

Explica qué es el origen a alguien que nunca ha usado Blender. Di dónde lo pondrías en una puerta, en una lámpara de techo y en una espada, y por qué.
