---
title: Qué es lento y qué usar en su lugar
summary: Las causas que frenan un shader, ordenadas por importancia, y una alternativa para cada una.
order: 27
---

Hay miles de consejos para acelerar shaders. Casi todos salen de las cinco ideas del capítulo 2. Aquí están ordenados: **los primeros ahorran mucho y los últimos, poco.** Empieza siempre por arriba.

## 1. Calcular menos pixeles

El pixel más rápido es el que no se calcula.

| Lento | En su lugar |
| --- | --- |
| Dibujar lo que después se tapa | De cerca a lejos, sin `discard()` (capítulo 9) |
| Un efecto suave a tamaño completo | A la mitad del tamaño: cuatro veces menos pixeles |
| Partículas enormes y casi transparentes | Menos partículas, y recortadas a su forma |
| Un pase entero para un efecto de una esquina | Un rectángulo que cubra solo esa zona |

**Media resolución** es el ahorro más fácil que existe. Úsala en todo lo borroso: resplandor, humo, niebla, sombras suaves. No la uses en bordes nítidos ni en texto.

## 2. Leer menos memoria

Compara dos formas de desenfocar una imagen con radio 12.

**Lenta:** leer todos los vecinos de un cuadrado. Son `25 × 25 = 625` lecturas por pixel.

**Rápida:** un desenfoque horizontal y después otro vertical. El resultado es el mismo, porque el peso de cada vecino es una multiplicación: `peso(x) × peso(y)`. Se puede hacer primero una parte y después la otra.

Además, cada lectura se coloca **entre** dos pixeles. El sampler devuelve los dos ya mezclados por el precio de uno.

| Forma | Lecturas por pixel | Medido |
| --- | --- | --- |
| Cuadrado | 625 | 12.4 ms |
| Dos líneas, leyendo de dos en dos | 26 | 2.8 ms |
| Dos líneas, a la mitad del tamaño | 26, en la cuarta parte de los pixeles | 2.2 ms |

Son mediciones en un Mac a 1348 × 684. Los dos shaders están en `Desenfoque.cs`, del capítulo 25, para que lo compruebes.

![El cuadrado y las dos líneas dan la misma imagen con tiempos muy distintos](../../assets/expert/es/see-slow.mp4)

Otras formas de leer menos:

| Lento | En su lugar |
| --- | --- |
| Tres texturas con un solo canal cada una | Una textura con los tres canales |
| Una textura grande sin mipmaps | Con mipmaps |
| Textura sin comprimir | Formato comprimido: BC en escritorio, ASTC en teléfonos |
| `RGBA32F` para todo | El formato más pequeño que sirva: `RG16F`, `R8` |
| Leer lugares dispersos | Leer vecinos juntos |

## 3. Salir antes

Un bucle caro casi siempre tiene pixeles que no lo necesitan.

- **Termina cuando ya no cambia nada.** En las nubes, si `pasa` es menor que `0.01`, lo que queda detrás no se ve.
- **Pregunta lo barato primero.** Si la forma dice que aquí no hay nube, no calcules el ruido.
- **Empieza donde empieza el objeto.** Calcula dónde entra el rayo y dónde sale, y no des pasos en el vacío.

Recuerda la primera idea del capítulo 2: salir antes ayuda cuando los pixeles **vecinos** también salen.

## 4. Mover el trabajo a otro sitio

Ordena los lugares por cuántas veces se ejecutan:

| Lugar | Veces por imagen |
| --- | --- |
| C#, y se envía en ⟦uniform⟧ | 1 |
| ⟦Vertex⟧ | Miles |
| ⟦Fragment⟧ | Millones |

Cada cuenta debería estar **lo más arriba posible**. Si un valor es igual para todos los pixeles, como `sin(Time)` o una matriz ya multiplicada, calcúlalo en C#. Si cambia poco a poco sobre el modelo, calcúlalo en ⟦Vertex⟧.

Hay un cuarto lugar: **antes de que empiece el juego**. Un ruido que no cambia puede ser una textura.

## 5. Decisiones

"Nunca uses `if`" es un consejo viejo, y hoy es incorrecto. Depende de quién decide:

| La condición depende de | Coste |
| --- | --- |
| Un ⟦uniform⟧: todos deciden igual | Casi nada |
| Una zona grande de la imagen | Poco, y puede ahorrar mucho |
| Cada pixel por su cuenta | Se ejecutan las dos partes |

Cambiar un `if` por `mix` tampoco es gratis: `mix` calcula **siempre** los dos lados. Compensa si son baratos.

## 6. Las cuentas pequeñas

Esto es lo último, y solo se nota dentro de bucles largos.

| En lugar de | Escribe | Por qué |
| --- | --- | --- |
| `pow(x, 2f)` | `x * x` | Una multiplicación |
| `length(a) < length(b)` | `dot(a, a) < dot(b, b)` | Sin raíces |
| `x / 5f` dentro de un bucle | `x * 0.2f` | Dividir es más lento |
| `matriz * vector * numero` | `matriz * (vector * numero)` | Menos multiplicaciones |
| `atan` para girar | Una matriz con `sin` y `cos` ya calculados | `sin`, `cos` y `atan` son caras |

El compilador ya hace algunas. Por eso van al final: **escribe claro primero** y cambia solo lo que hayas medido.

En teléfonos, los números de 16 bits pueden ir el doble de rápido y gastar menos batería. Son suficientes para colores, pero no para posiciones.

## 7. Compute

| Lento | En su lugar |
| --- | --- |
| Grupos de `1` | Grupos de `64` |
| Un contador que todos comparten | Escribir cada uno en su casilla |
| Muchas barreras seguidas | Lanzar juntos los trabajos que no dependen entre sí |
| Traer datos al procesador en cada imagen | Dejar los datos en la GPU |

## Lo que nunca debes hacer

- **Optimizar sin medir.** Puedes hacer el código más difícil y no ganar nada.
- **Cambiar tres cosas a la vez.** No sabrás cuál funcionó.
- **Perder calidad que sí se nota.** Compara las dos imágenes a tamaño real y en movimiento.

## Razona antes de seguir

1. Un shader calcula `normalize(LightDirection)` en cada pixel. ¿Dónde debería estar?
2. Un resplandor tarda 5 ms. ¿Qué dos cambios pruebas primero?
3. Un `if` ahorra un cálculo de sombras en las zonas que miran al lado contrario de la luz. ¿Merece la pena?

Respuestas: en C#, porque es igual para todos los pixeles; dos líneas en lugar de un cuadrado, y media resolución; sí, porque son zonas grandes y las sombras son caras.

## Explícalo tú

Explica por qué calcular a media resolución ahorra cuatro veces y no dos.
