---
title: De un dibujo a las formas grandes
summary: Usa una imagen de referencia y construye un telescopio empezando por lo que más se ve.
order: 4
part: Fundamentos
---

**El problema:** el farol salió de una lista de números que ya estaba hecha. Cuando inventes tus propios objetos, nadie te va a dar esa lista. Tienes que sacarla de una foto o de un dibujo.

Vas a hacer un telescopio antiguo a partir de esta imagen. Descárgala: [telescope-front.jpg](/assets/blender/telescope-front.jpg).

![El dibujo del telescopio, con una regla en el borde](../../assets/blender/telescope-front.jpg)

## Mira antes de modelar

No empieces por los anillos ni por los tornillos. Haz tres listas:

| Tamaño | Qué hay en el telescopio | ¿Se ve desde lejos? |
| --- | --- | --- |
| Grande | El tubo y las tres patas | Sí |
| Mediano | La columna, el centro de las patas y el ocular | Un poco |
| Pequeño | Los anillos y las puntas | No |

**¿Por qué en este orden?** Porque un error grande estropea todo lo que haces después. Si las patas están mal, da igual lo bonitos que sean los anillos. Y cambiar una caja cuesta un segundo, mientras que cambiar una pieza terminada cuesta una hora.

A este modelo de formas simples se le llama **blockout** (modelo de bloques). En este capítulo haces lo grande y lo mediano. Lo pequeño llega en el siguiente capítulo de modelado, el 6.

## Trae la imagen

1. En un archivo nuevo, borra todo. Pulsa `1` numérico para mirar de frente.
2. Pulsa `Shift + A`, escribe `reference` y pulsa `Enter`.
3. Elige `telescope-front.jpg` y pulsa el botón azul.

![Añadir la imagen de referencia](../../assets/blender/clips/c04-ref.mp4)

### Dale su tamaño verdadero

**¿Cuánto mide la imagen?** Búscale una medida conocida. Esta trae una regla que va de 0 a 2 metros, así que la imagen entera mide 2 metros. En una foto sin regla, busca algo que sepas cuánto mide: una puerta, una silla o una mano.

1. Con la imagen elegida, abre su pestaña en las propiedades: es la última, con el dibujo de una foto.
2. En **Size** (tamaño), escribe `2`.
3. En **Depth** (profundidad), elige **Back** (detrás). Así nunca tapa el modelo.
4. Marca **Opacity** (opacidad) y escribe `0.5`.
5. Pulsa `G`, `Z`, `1` y `Enter`. El suelo del dibujo queda en el suelo de la escena.

![Dar a la imagen su tamaño y su lugar](../../assets/blender/clips/c04-size.mp4)

## El tubo

El tubo del dibujo son cuatro cilindros en línea. Mídelos con la regla:

| Pieza | Grosor | Largo | Centro en X |
| --- | --- | --- | --- |
| Tubo principal | 0.11 | 0.7 | 0 |
| Parte de delante | 0.14 | 0.25 | 0.475 |
| Parte de atrás | 0.064 | 0.2 | -0.45 |
| Ocular | 0.04 | 0.08 | -0.59 |

1. Añade un `mesh cylinder`. En **Dimensions**, escribe `0.11`, `0.11` y `0.7`.
2. Pulsa `R`, `Y`, `90` y `Enter` para tumbarlo. Pulsa `G`, `Z`, `1.35` y `Enter` para subirlo.
3. Pulsa `Alt + Z`. Es **X-Ray** (rayos X): el modelo se vuelve transparente y ves el dibujo detrás.
4. Pulsa `Shift + D`, `X`, `0.475` y `Enter`. Cambia sus medidas a `0.14`, `0.14` y `0.25`.
5. Pulsa `Shift + D`, `X`, `-0.925` y `Enter`. Medidas: `0.064`, `0.064` y `0.2`.
6. Pulsa `Shift + D`, `X`, `-0.14` y `Enter`. Medidas: `0.04`, `0.04` y `0.08`.

![Los cuatro cilindros del tubo, sobre el dibujo](../../assets/blender/clips/c04-tube.mp4)

Al duplicar una pieza, la copia ya está girada y a la altura correcta. Solo cambias lo que es distinto.

## La columna y una pata

1. Añade otro cilindro de `0.07`, `0.07` y `0.19`. Súbelo 1.215.
2. Duplícalo, bájalo 0.13 y dale `0.15`, `0.15` y `0.07`. Es el centro de donde salen las patas.
3. Añade un `mesh cube` de `0.045`, `0.035` y `1.12`.
4. En **Location**, escribe `0.275`, `0` y `0.565`. En **Rotation Y**, escribe `-23.6`.

![La columna, el centro y la primera pata](../../assets/blender/clips/c04-stand.mp4)

**¿De dónde sale el 23.6?** La pata va del centro, a 0.05 del eje, hasta el suelo, a 0.5. Se abre 0.45 mientras baja 1.03. Ese es el ángulo de un triángulo con esos dos lados. Si no quieres hacer la cuenta, gira la pata con el ratón hasta que coincida con el dibujo: el resultado es el mismo.

## Las otras dos patas

Un trípode tiene tres patas iguales, separadas 120 grados. No hagas la segunda a mano: **gira una copia alrededor del centro**.

1. Pulsa `.` y elige **3D Cursor**. El punto rojo y blanco del centro de la escena pasa a ser el centro de los giros.
2. Pulsa `Shift + D` y, sin confirmar, `R`, `Z`, `120` y `Enter`.
3. Pulsa `Shift + R`. Blender repite la última acción, y aparece la tercera pata.
4. Pulsa `Alt + Z` para quitar la transparencia y gira la vista.

![Las tres patas, giradas alrededor del centro](../../assets/blender/clips/c04-legs.mp4)

Al terminar, pulsa `.` y vuelve a elegir **Median Point**, que es lo normal.

## Comprueba la silueta

**¿Cómo sé si va bien?** Mira solo la silueta, sin luces ni detalles. Si el objeto se reconoce así, las formas grandes están bien.

En la esquina de arriba a la derecha de la vista 3D, abre la flecha pequeña que hay junto a los cuatro círculos. En **Lighting** (iluminación), elige **Flat** (plana). Aléjate hasta que el telescopio se vea pequeño y hazte estas preguntas:

- ¿Se entiende qué es?
- ¿Hay una parte que parece demasiado gruesa o demasiado fina?
- ¿Se ve estable, o parece que se va a caer?

Vuelve a **Studio** al terminar. Guarda el archivo como `telescope.blend`.

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La imagen aparece torcida | No estabas mirando de frente al añadirla | Bórrala, pulsa `1` numérico y repite |
| Mueves la imagen sin querer | Es un objeto como los demás | Elige siempre el modelo, y deshaz si se mueve |
| De frente coincide, pero de lado no | Un dibujo de frente no dice cuánto mide el fondo | Mira otra foto, o decide tú y compruébalo girando la vista |

## Retos

1. Haz el modelo de bloques de una bicicleta en diez minutos. Usa un reloj y para cuando suene.
2. Busca una foto de una silla antigua y saca sus medidas a partir de la altura del asiento, que es de 0.45 m.
3. Cambia las proporciones del telescopio para que parezca de un niño. ¿Qué has cambiado?

## Archivos

- [telescope-front.jpg](/assets/blender/telescope-front.jpg): el dibujo.
- [telescope-blockout.blend](/assets/blender/files/telescope-blockout.blend): el telescopio en formas grandes.

## Explícalo tú

Explica por qué un telescopio con anillos perfectos y patas mal medidas se ve peor que uno sin anillos y con las medidas correctas.
