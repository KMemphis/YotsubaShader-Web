---
title: Conoce Blender
summary: Muévete por la escena, mira desde cualquier lado y encuentra cada cosa en la ventana.
order: 1
part: Fundamentos
---

**El problema:** en la pantalla ves una imagen plana, pero el modelo tiene tres dimensiones. Si no sabes girar alrededor de él, no puedes saber si algo está cerca o lejos, ni si dos piezas se tocan.

En este capítulo no vas a modelar nada. Vas a aprender a mirar, que es lo que más se hace en Blender.

Abre Blender. Si aparece una ventana de bienvenida, haz clic fuera de ella. Tienes delante una escena con un cubo, una cámara y una luz.

## Las partes de la ventana

| Parte | Dónde está | Para qué sirve |
| --- | --- | --- |
| **3D Viewport** (vista 3D) | El centro | Aquí ves y cambias los modelos |
| **Outliner** (lista de objetos) | Arriba a la derecha | La lista de todo lo que hay en la escena |
| **Properties** (propiedades) | Abajo a la derecha | Los números y ajustes del objeto elegido |
| **Timeline** (línea de tiempo) | Abajo | Las animaciones. No la usarás hasta el nivel 4 |

Las tres primeras muestran lo mismo de distinta manera. Si eliges el cubo en la vista 3D, se marca en la lista y sus números aparecen en las propiedades.

![Elegir un objeto, cambiar un número y deshacer](../../assets/blender/clips/c01-panels.mp4)

Pruébalo:

1. Haz clic en el cubo. Su borde se pone naranja: está **elegido**.
2. Haz clic en `Camera`, en la lista. Ahora la elegida es la cámara.
3. En las propiedades, haz doble clic en `Location Y`, escribe otro número y pulsa `Enter`. La cámara se mueve.
4. Pulsa `Ctrl + Z` para **deshacer**. Úsalo sin miedo: casi todo se puede deshacer.

## Muévete por la escena

Solo hay tres movimientos, y los tres usan el botón central del ratón, que es la rueda pulsada:

| Quiero | Ratón | Trackpad |
| --- | --- | --- |
| **Girar** alrededor | Botón central y arrastrar | Dos dedos |
| **Desplazar** la vista | `Shift` + botón central y arrastrar | `Shift` + dos dedos |
| **Acercar** o alejar | Rueda | Juntar o separar dos dedos |

![Girar, desplazar y acercar la vista](../../assets/blender/clips/c01-nav.mp4)

Fíjate en que el cubo no se mueve. Se mueve tu punto de vista. Los números de `Location` siguen en cero.

### ¿Y si me pierdo?

Les pasa a todos al principio: acercas de más y la pantalla queda gris. Elige un objeto en la lista, pon el ratón sobre la vista 3D y pulsa la tecla `.` del teclado numérico. La vista va hacia el objeto elegido.

Si tu teclado no tiene números a la derecha, pulsa `F3`, escribe `frame selected` y pulsa `Enter`.

> `F3` busca cualquier acción de Blender por su nombre en inglés. Si olvidas una tecla, búscala ahí: la lista también te dice qué tecla es.

## Mira de frente, de lado y desde arriba

**¿Por qué hacen falta estas vistas?** Porque al mirar en diagonal no puedes comparar tamaños: lo que está cerca se ve más grande. De frente y sin esa diferencia, dos cosas iguales se ven iguales.

En la esquina de arriba a la derecha de la vista 3D hay un dibujo con tres colores, llamado **gizmo**. Son los tres ejes:

| Eje | Color | Dirección |
| --- | --- | --- |
| X | Rojo | Hacia la derecha |
| Y | Verde | Hacia el fondo |
| Z | Azul | Hacia arriba |

Haz clic en la letra `Z` y verás la escena desde arriba. Con el teclado numérico es más rápido:

| Tecla | Vista |
| --- | --- |
| `1` numérico | De frente |
| `3` numérico | Desde la derecha |
| `7` numérico | Desde arriba |
| `5` numérico | Cambia entre las dos formas de ver |

![Vista desde arriba, de frente y otra vez en diagonal](../../assets/blender/clips/c01-views.mp4)

La tecla `5` merece una explicación. En la vista **Perspective** (perspectiva), lo lejano se ve pequeño, como en una foto. En la vista **Orthographic** (ortográfica), la distancia no cambia el tamaño. Usa la primera para ver cómo queda y la segunda para medir.

## Guarda tu trabajo

Pulsa `Ctrl + S`, elige una carpeta y ponle un nombre. Blender guarda todo en un archivo `.blend`.

Crea ahora una carpeta para este tutorial. Vas a guardar en ella un archivo por cada pieza, y los vas a volver a usar más adelante.

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Pulsas una tecla y no ocurre nada | El ratón está sobre otra parte de la ventana | Pon el ratón sobre la vista 3D y repite |
| La rueda ya no acerca más | La vista llegó a su centro | Elige el objeto y pulsa `.` numérico |
| Algo desapareció | Pulsaste `H`, que oculta | Pulsa `Alt + H` |

## Retos

1. Mira el cubo desde abajo y vuelve a la vista de frente sin usar el gizmo.
2. Elige la luz en la lista y haz que la vista vaya hacia ella.
3. Pon la vista desde arriba. ¿Qué color de eje no se ve, y por qué?

## Explícalo tú

Explica con tus palabras la diferencia entre mover un objeto y mover la vista. ¿Cómo puedes comprobar cuál de los dos cambió?
