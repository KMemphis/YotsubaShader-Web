---
title: Vértices, aristas y caras
summary: Abre un cubo, cambia sus partes y conviértelo en un farol con cuatro herramientas.
order: 3
part: Fundamentos
---

**El problema:** con cajas enteras puedes hacer una mesa, pero no un farol. Un farol tiene un techo inclinado, un marco y unos vidrios hundidos. Para eso necesitas cambiar **partes** de una caja.

![El farol terminado, hecho a partir de un cubo](../../assets/blender/lantern.jpg)

Mira el farol y busca las formas simples que tiene dentro:

- **¿Qué forma es la base?** Una caja muy baja.
- **¿Y el cuerpo?** Una caja más estrecha, que sale de la base.
- **¿Y el techo?** Una caja ancha cuya parte de arriba es más pequeña.
- **¿Y los vidrios?** Caras del cuerpo, un poco hundidas.

Cada pieza sale de una cara de la anterior. Por eso puedes hacer el farol entero sin añadir otro objeto.

## De qué está hecho un modelo

Un modelo 3D no es macizo. Es una superficie hecha con tres cosas:

| Parte | Qué es | Tecla |
| --- | --- | --- |
| **Vertex** (vértice) | Un punto | `1` |
| **Edge** (arista) | Una línea entre dos puntos | `2` |
| **Face** (cara) | Una superficie cerrada por aristas | `3` |

Un cubo tiene 8 vértices, 12 aristas y 6 caras. Son los mismos vértices que recibe el método `Vertex` de tus shaders. Cuando mueves un vértice en Blender, cambias el dato `Position` que llega al shader.

Pulsa `Tab` para entrar en **Edit Mode** (modo edición). Ahora las teclas actúan sobre las partes del objeto. Pulsa `Tab` otra vez para salir.

![Elegir un vértice, una arista y una cara](../../assets/blender/clips/c03-select.mp4)

`Shift` + clic añade otra parte a la elección. `A` elige todo y `Alt + A` no deja nada elegido.

## Cuatro herramientas

Con estas cuatro se hace la mayor parte de los objetos de este tutorial:

| Tecla | Herramienta | Qué hace | Cuándo la necesito |
| --- | --- | --- | --- |
| `E` | **Extrude** (extruir) | Saca una cara y crea paredes a su alrededor | La pieza continúa en una dirección |
| `I` | **Inset** (insertar) | Crea una cara más pequeña dentro de otra | Hay un marco, o la pieza se estrecha de golpe |
| `Ctrl + B` | **Bevel** (biselar) | Cambia una arista por una franja | Una esquina no es perfecta |
| `Ctrl + R` | **Loop Cut** (corte) | Divide el modelo todo alrededor | Falta una arista para poder cambiar algo |

Antes de cada paso, pregúntate: **¿la forma sale hacia fuera, se hace más pequeña, se ablanda o le falta una división?** La respuesta te dice la herramienta.

## La base y el cuerpo

Abre un archivo nuevo, borra todo y añade un `mesh cube`.

1. En **Dimensions**, escribe `0.2`, `0.2` y `0.03`. En **Location Z**, escribe `0.015`. Aplica la escala con `Ctrl + A`, **Scale**.
2. Pulsa `Tab` y después `3`. Haz clic en la cara de arriba.
3. Pulsa `I`, escribe `0.03` y pulsa `Enter`. Aparece un cuadrado más pequeño.
4. Pulsa `E`, escribe `0.2` y pulsa `Enter`. Sale el cuerpo.

![La base, la cara más pequeña y el cuerpo](../../assets/blender/clips/c03-body.mp4)

**¿Por qué `I` antes de `E`?** Si extruyes la cara entera, el cuerpo mide lo mismo que la base y la base deja de verse. `I` crea primero el borde que va a quedar abajo.

## El techo

La cara de arriba sigue elegida, así que puedes continuar sin hacer clic:

| Paso | Teclas | Qué sale |
| --- | --- | --- |
| 1 | `E`, `0.008`, `Enter` | Un poco más de pared |
| 2 | `S`, `1.5`, `Enter` | Esa pared se abre: es la parte de abajo del alero |
| 3 | `E`, `0.02`, `Enter` | El borde del alero |
| 4 | `E`, `0.06`, `Enter` y `S`, `0.35`, `Enter` | El techo inclinado |
| 5 | `E`, `0.025`, `Enter` | La pieza de arriba |

![El techo, hecho solo con dos teclas](../../assets/blender/clips/c03-roof.mp4)

El techo inclinado es la idea más útil del capítulo: **sacar una cara y después hacerla más pequeña** crea paredes inclinadas. Así se hacen también una torre, una botella o la hoja de una espada.

## Los vidrios

Cada vidrio está más adentro que su marco. Necesitas las cuatro caras del cuerpo a la vez.

1. Mantén `Alt` y haz clic en una arista vertical del cuerpo. Se eligen las cuatro caras que lo rodean.
2. Pulsa `I`, y después `I` otra vez. La primera hace un solo borde para todas. La segunda da a cada cara el suyo. Escribe `0.018` y pulsa `Enter`.
3. Pulsa `F3`, escribe `extrude faces along` y pulsa `Enter`. Escribe `-0.012` y pulsa `Enter`. Cada cara entra en su propia dirección.
4. Pulsa `P` y elige **Selection**. Los vidrios pasan a ser otro objeto.

![Los marcos, los vidrios hundidos y el borde del techo](../../assets/blender/clips/c03-glass.mp4)

**¿Por qué separar los vidrios?** Porque el metal y el vidrio se comportan distinto con la luz. En el capítulo 5, el shader va a necesitar saber qué parte es cada una.

## El borde del techo

En el mundo real ninguna esquina es perfecta. Hasta un borde de metal tiene una franja muy fina que recoge la luz. Sin esa franja, el objeto parece falso aunque la forma sea correcta.

1. Pulsa `2`, mantén `Alt` y haz clic en la arista de arriba del alero. Se elige la vuelta entera.
2. Pulsa `Ctrl + B`, escribe `0.006` y pulsa `Enter`.
3. Pulsa `Tab` para salir.

Guarda el archivo como `lantern.blend`.

## El corte

El farol no ha necesitado `Ctrl + R`, pero lo usarás en casi todas las piezas siguientes. Pruébalo en un cubo aparte:

![Añadir un corte, moverlo y añadir varios](../../assets/blender/clips/c03-loopcut.mp4)

1. Entra en el modo edición y pon el ratón sobre una arista.
2. Pulsa `Ctrl + R`. Una línea amarilla enseña por dónde pasará el corte.
3. Haz clic, mueve el ratón para colocarlo y haz clic otra vez.
4. Para hacer varios a la vez, gira la rueda antes del primer clic. Con `Esc`, los cortes quedan en el centro.

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Hay una sombra rara en una cara y no se deja elegir bien | Pulsaste `E` y luego `Esc`. La cara nueva existe, en el mismo lugar que la anterior | `Ctrl + Z`. Si ya es tarde: `A`, `F3` y `merge by distance` |
| El borde del bisel es más ancho en un lado | No aplicaste la escala | Sal con `Tab`, `Ctrl + A`, **Scale** |
| `Alt` + clic elige otra vuelta | La vuelta sigue la dirección de la arista en la que haces clic | Haz clic en una arista que vaya en la otra dirección |

## Retos

1. Haz una caja fuerte: una puerta hundida, un marco y las esquinas biseladas.
2. Haz una botella cuadrada usando solo `E` y `S`.
3. Cambia el farol para que tenga dos pisos de vidrios. ¿Qué herramienta te falta?

## Archivos

- [lantern.blend](/assets/blender/files/lantern.blend): el farol terminado.

## Explícalo tú

Mira un objeto que tengas cerca y di en voz alta los pasos para hacerlo: qué caja usarías al principio, qué cara sacarías y dónde harías un marco. No abras Blender todavía.
