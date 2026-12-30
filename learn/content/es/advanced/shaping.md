---
title: Funciones que dan forma
summary: Qué número entra en cada función, qué número sale y qué se ve en pantalla. Después, cómo combinarlas para crear formas nuevas.
order: 5
---

**Lo que quieres conseguir:** pensar en una forma y saber con qué función se dibuja.

**¿Qué necesitas?** Conocer seis funciones. No hace falta memorizar fórmulas. De cada una basta con saber **qué número entra, qué número sale y qué se ve**.

## Qué hace una función

Una función recibe un número y devuelve otro. El número que recibe es la **entrada**. El número que devuelve es la **salida**.

En `Taller`, la salida se enseña como un gris: `0` es negro, `1` es blanco y `0.5` es un gris medio.

`Fragment` se ejecuta una vez por cada pixel. Cada pixel tiene su propia entrada, así que cada uno obtiene su propia salida. **La forma que ves es el conjunto de todas esas respuestas.**

En este capítulo la entrada será casi siempre la altura, `p.Y`:

| Lugar del modelo | `p.Y` |
| --- | --- |
| Abajo del todo | -1 |
| En el centro | 0 |
| Arriba del todo | 1 |

## Cómo leer las gráficas

Cada función tiene una gráfica. Se lee así:

1. Busca la entrada abajo, en la línea horizontal.
2. Sube hasta la línea rosa.
3. Mira a la izquierda qué número hay a esa altura. Ese número es la salida.

Los puntos blancos son los valores que calcularemos a mano. La banda de grises de abajo es lo que verías en la pantalla.

Abre `Taller` con la vasija. En cada apartado dice qué número de **Prueba** tienes que elegir.

## ⟦step⟧: sí o no

**Entra** un número. **Sale** `0` o `1`, y nunca un valor intermedio.

`step(limite, x)` hace una sola pregunta: ¿`x` ha llegado al límite? Si no ha llegado, devuelve `0`. Si ha llegado o lo ha pasado, devuelve `1`.

![Gráfica de step: vale 0 hasta el límite y 1 a partir de él](../../assets/advanced/es/step.svg)

Con el límite en `0.3`:

| Altura del pixel | ¿Ha llegado a 0.3? | Sale | Se ve |
| --- | --- | --- | --- |
| -0.5 | No | 0 | Negro |
| 0.3 | Sí, justo | 1 | Blanco |
| 0.8 | Sí | 1 | Blanco |

Todos los pixeles por debajo de `0.3` son negros y todos los demás son blancos. Por eso aparece un corte.

**Pruébalo.** Pon **Prueba** en `3` y cambia **Mover**. Ese valor es el límite, así que el corte sube y baja.

![Prueba en 3 y los cambios en la vasija](../../assets/advanced/es/see-step.mp4)

**Úsala para** separar dos zonas con un borde duro.

## ⟦smoothstep⟧: un cambio poco a poco

**Entra** un número. **Sale** un valor entre `0` y `1` que cambia poco a poco.

`step` tiene un límite. `smoothstep(a, b, x)` tiene dos: `a` es donde empieza el cambio y `b` es donde termina.

- Antes de `a`, sale `0`.
- Después de `b`, sale `1`.
- Entre los dos, la salida sube de `0` a `1`.

![Gráfica de smoothstep: sube suavemente de 0 a 1 entre los dos límites](../../assets/advanced/es/smoothstep.svg)

Con `a = -0.3` y `b = 0.3`:

| Altura del pixel | Dónde está | Sale | Se ve |
| --- | --- | --- | --- |
| -0.5 | Antes de `a` | 0 | Negro |
| -0.15 | A un cuarto del camino | 0.16 | Gris muy oscuro |
| 0 | A la mitad del camino | 0.5 | Gris medio |
| 0.15 | A tres cuartos del camino | 0.84 | Gris claro |
| 0.5 | Después de `b` | 1 | Blanco |

Fíjate en el segundo valor: a un cuarto del camino sale `0.16`, y no `0.25`. La subida empieza despacio, acelera y vuelve a frenar. Por eso no se nota dónde empieza ni dónde termina.

**Pruébalo.** Pon **Prueba** en `4`. **Mover** cambia el centro del cambio. **Ancho** separa los dos límites: con un valor pequeño el borde es duro, y con uno grande es muy suave.

![Prueba en 4 y los cambios en la vasija](../../assets/advanced/es/see-smoothstep.mp4)

**Úsala para** bordes suaves y para cosas que aparecen poco a poco. Casi siempre es mejor que `step`, porque un borde duro se ve con dientes.

> [!IMPORTANT]
> El primer límite tiene que ser menor que el segundo. Si necesitas que baje de `1` a `0`, escribe `1f - smoothstep(a, b, x)`.

## ⟦exp⟧: una línea de luz

**Entra** una distancia. **Sale** `1` si la distancia es cero, y un número cada vez más pequeño cuanto mayor es la distancia.

Una línea de luz brilla mucho en su centro y se apaga hacia los lados. **¿Qué necesito para dibujarla?** Dos cosas: la distancia de cada pixel a la línea, y una función que baje cuando esa distancia crece.

**Primero, la distancia.** Si la línea está a la altura `0.2`, la resta `p.Y - 0.2f` dice cuánto falta para llegar:

- Un pixel a la altura `0.2` da `0`: está en la línea.
- Un pixel a la altura `0.7` da `0.5`: está por encima.
- Un pixel a la altura `-0.3` da `-0.5`: está por debajo.

Los dos últimos están igual de lejos, pero uno tiene signo negativo. `abs` quita el signo, y los dos valen `0.5`. Ya tenemos la distancia.

**Después, la función que baja.** `exp(-distancia * 4f)` hace ese trabajo. El signo menos es lo que hace que baje.

![Gráfica de exp: vale 1 en el centro y baja por los dos lados](../../assets/advanced/es/exp.svg)

| Distancia | `exp(-distancia * 4f)` | Se ve |
| --- | --- | --- |
| 0 | 1 | Blanco |
| 0.25 | 0.37 | Gris oscuro |
| 0.5 | 0.14 | Casi negro |
| 1 | 0.02 | Negro |

Baja deprisa al principio y despacio al final. Eso crea un centro muy claro y un halo suave alrededor.

El `4` decide el grosor. Con un número mayor, la salida baja antes y la línea es más fina. Con uno menor, la línea es más gruesa.

**Pruébalo.** Pon **Prueba** en `5`. **Mover** cambia la altura de la línea y **Ancho** cambia su grosor.

![Prueba en 5 y los cambios en la vasija](../../assets/advanced/es/see-exp.mp4)

**Úsala para** líneas de luz, halos, anillos y ondas. Solo tienes que cambiar la distancia: la distancia a una altura dibuja una franja, y la distancia a un círculo dibuja un anillo.

![Un corte con step, un cambio gradual con smoothstep y una línea de luz con exp, sobre la vasija](../../assets/advanced/taller2.jpg)

## ⟦pow⟧: hacer más estrecha la zona clara

**Entra** un número entre `0` y `1`. **Sale** un número igual o más pequeño.

`pow(x, 5f)` multiplica `x` por sí mismo cinco veces: `x * x * x * x * x`.

**¿Por qué baja el resultado?** Porque multiplicar por un número menor que `1` siempre da menos. La mitad de la mitad es un cuarto: `0.5 * 0.5 = 0.25`. Si sigues multiplicando, cada vez queda menos.

![Gráfica de pow con exponente 5: se queda cerca de 0 y sube al final](../../assets/advanced/es/pow.svg)

| Entra | `pow(x, 2f)` | `pow(x, 5f)` |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.5 | 0.25 | 0.03 |
| 0.9 | 0.81 | 0.59 |
| 1 | 1 | 1 |

El `0` sigue siendo `0` y el `1` sigue siendo `1`. Los valores de en medio se oscurecen. Solo queda clara la parte que ya estaba muy cerca de `1`, y por eso la zona clara se hace más estrecha.

**Pruébalo.** Pon **Prueba** en `6`. La entrada es `1f - frente`: vale `1` en el contorno del modelo y `0` donde la superficie mira a la cámara. Baja **Ancho** y el contorno se vuelve más fino.

![Prueba en 6 y los cambios en la vasija](../../assets/advanced/es/see-pow.mp4)

**Úsala para** brillos pequeños y contornos finos.

## ⟦fract⟧: repetir

**Entra** cualquier número. **Salen** solo sus decimales, así que la salida está siempre entre `0` y `1`.

`fract(2.3f)` quita el `2` y deja `0.3`.

![Gráfica de fract: sube de 0 a 1 y vuelve a empezar en cada número entero](../../assets/advanced/es/fract.svg)

| Entra | Sale |
| --- | --- |
| 0.3 | 0.3 |
| 0.9 | 0.9 |
| 1 | 0 |
| 1.3 | 0.3 |
| 2.3 | 0.3 |

Los números `0.3`, `1.3` y `2.3` dan el mismo resultado. **Por eso se repite:** la salida sube de `0` a `1`, salta a `0` y vuelve a empezar en cada número entero.

La altura del modelo solo va de `-1` a `1`, y ahí caben dos repeticiones. **¿Cómo consigo más?** Multiplicando la entrada. `p.Y * 4f` va de `-4` a `4`, y ahí caben ocho.

`floor` es su pareja. Devuelve la parte entera: `floor(2.3f)` es `2`. `fract` dice en qué punto de la repetición estás, y `floor` dice **en cuál** de ellas.

**Pruébalo.** Pon **Prueba** en `7` y baja **Ancho** para ver más repeticiones.

![Prueba en 7 y los cambios en la vasija](../../assets/advanced/es/see-fract.mp4)

**Úsala para** repetir una forma en el espacio, o un movimiento en el tiempo: `fract(Datos.Time)` va de `0` a `1` una vez por segundo.

## ⟦sin⟧: subir y bajar sin saltos

**Entra** cualquier número. **Sale** un número que sube y baja una y otra vez.

`fract` salta de `1` a `0`. `sin` no salta: sube despacio, llega arriba, baja y vuelve a subir.

Su salida va de `-1` a `1`, y nosotros queremos de `0` a `1`. Se arregla en dos pasos, los mismos que usaste para ver las normales:

1. `* 0.5f`: de `-1..1` pasa a `-0.5..0.5`.
2. `+ 0.5f`: de `-0.5..0.5` pasa a `0..1`.

![Gráfica de sin llevado a valores entre 0 y 1: sube y baja sin saltos](../../assets/advanced/es/sin.svg)

| Entra | `sin(x)` | `sin(x) * 0.5f + 0.5f` |
| --- | --- | --- |
| 0 | 0 | 0.5 |
| 1.57 | 1 | 1 |
| 3.14 | 0 | 0.5 |
| 4.71 | -1 | 0 |
| 6.28 | 0 | 0.5 |

En `6.28` vuelve a estar igual que en `0`, y todo se repite. Ese número es dos veces pi.

**Pruébalo.** Pon **Prueba** en `8` y cambia **Ancho**.

![Prueba en 8 y los cambios en la vasija](../../assets/advanced/es/see-sin.mp4)

**Úsala para** ondas y para luces que se encienden y se apagan con suavidad.

![Repetición con fract, una onda con sin y ruido, sobre la vasija](../../assets/advanced/taller3.jpg)

La tercera imagen es ruido. Tiene su propio capítulo más adelante.

## Cómo elegir la función

Describe lo que quieres ver y busca la frase que más se acerca:

| Quiero que… | Función |
| --- | --- |
| haya dos zonas con un corte | `step` |
| una zona pase a la otra poco a poco | `smoothstep` |
| algo brille en un lugar y se apague al alejarse | `exp(-abs(distancia))` |
| una zona clara sea más estrecha | `pow` |
| algo se repita y vuelva a empezar de golpe | `fract` |
| algo suba y baje sin parar | `sin` |

## Juntar dos resultados

Cada función da una máscara: un número entre `0` y `1` para cada pixel. Para crear una forma nueva puedes juntar dos máscaras con una operación.

Toma un solo pixel, donde la primera máscara vale `a = 0.8` y la segunda vale `b = 0.3`:

| Quiero | Operación | Cálculo | Sale |
| --- | --- | --- | --- |
| Que se vea solo donde están las dos | `a * b` | 0.8 × 0.3 | 0.24 |
| Que se vea donde está cualquiera de ellas | `max(a, b)` | La mayor | 0.8 |
| Lo contrario de `a` | `1f - a` | 1 − 0.8 | 0.2 |
| Quitar `b` de `a` | `a * (1f - b)` | 0.8 × 0.7 | 0.56 |
| Sumar las dos luces | `a + b` | 0.8 + 0.3 | 1.1 |

La multiplicación es la que más vas a usar. Si una de las dos vale `0`, el resultado es `0`. Es decir: **una máscara decide dónde se puede ver la otra.**

La suma puede pasar de `1`. En pantalla se ve blanco, pero más adelante usaremos esa luz de más para crear un resplandor.

### Un ejemplo completo

**Idea:** «líneas que suben, pero solo en el contorno».

La frase tiene dos partes, así que son dos máscaras.

**Primera máscara: líneas que suben.** Se repiten, así que empieza con `fract`:

```csharp
float subida = fract(p.Y * 4f - Datos.Time);
```

`p.Y * 4f` crea ocho repeticiones. Restar el tiempo las mueve hacia arriba. Pero `fract` da degradados anchos, y queremos líneas finas. La función que hace más estrecha una zona clara es `pow`:

```csharp
float lineas = pow(subida, 8f);
```

Donde `subida` valía `0.5`, ahora hay `0.004`. Donde valía `0.9`, hay `0.43`. Solo queda el final de cada degradado: una línea.

**Segunda máscara: el contorno.** `frente` vale `1` donde la superficie mira a la cámara. Queremos lo contrario, y más estrecho:

```csharp
float contorno = pow(1f - frente, 2f);
```

**Junta las dos.** «Solo en el contorno» significa que tienen que estar las dos, así que se multiplican:

```csharp
float numero = lineas * contorno;
```

Comprueba el resultado con dos pixeles que están en la misma línea:

| Pixel | `lineas` | `frente` | `contorno` | `numero` |
| --- | --- | --- | --- | --- |
| Cerca del contorno | 0.43 | 0.2 | 0.64 | 0.28 |
| En el centro | 0.43 | 0.9 | 0.01 | 0.004 |

La línea se ve en el contorno y desaparece en el centro. En un juego, este efecto marca un objeto que el jugador puede usar.

## Cambiar lo que entra

Hasta ahora has cambiado la salida. También puedes dejar la función igual y cambiar **la entrada**. Así la forma se mueve, cambia de tamaño o se deforma.

Partimos de una franja de luz en el centro del modelo:

```csharp
float franja = exp(-abs(p.Y) * 8f);
```

Brilla donde la entrada vale `0`, y ahora mismo eso ocurre a la altura `0`. Para saber qué hace cualquier cambio, hazte siempre la misma pregunta: **¿dónde vale 0 la entrada ahora?**

**Moverla.** La entrada es `p.Y - 0.5f`. Vale `0` cuando `p.Y` es `0.5`. La franja sube a la altura `0.5`.

**Hacer que suba sola.** La entrada es `p.Y - Datos.Time`. En el segundo `0` vale `0` a la altura `0`. Medio segundo después, vale `0` a la altura `0.5`. La franja sube con el tiempo.

**Hacerla más fina.** La entrada es `p.Y * 3f`. Sigue valiendo `0` en el centro, así que no se mueve. Pero a la altura `0.2` antes entraba `0.2`, y ahora entra `0.6`. La función recibe una distancia tres veces mayor y se apaga tres veces antes.

**Ondularla.** La entrada es esta:

```csharp
float entrada = p.Y + sin(p.X * 10f) * 0.1f;
float franja = exp(-abs(entrada) * 8f);
```

Ahora la entrada también depende de `p.X`, que dice cuánto está el pixel a un lado u otro. Mira dónde vale `0`:

- Donde `sin` vale `0`, a la altura `0`.
- Donde `sin` vale `1`, la entrada es `p.Y + 0.1f`, y vale `0` a la altura `-0.1`.
- Donde `sin` vale `-1`, la entrada es `p.Y - 0.1f`, y vale `0` a la altura `0.1`.

En cada lugar de `X`, la franja está a una altura distinta. Por eso deja de ser recta y se vuelve ondulada.

Este último cambio es el más útil del capítulo. **Muchos efectos complejos son una forma sencilla con la entrada deformada.** Las venas de energía que harás más adelante salen de esta idea.

## Resumen

- Una función recibe un número y devuelve otro. Cada pixel hace esa cuenta con su propio número.
- Para elegir una función, describe con palabras lo que quieres ver.
- Para juntar dos formas, usa una operación. La multiplicación deja solo lo que está en las dos.
- Para mover o deformar una forma, cambia lo que entra y pregunta dónde vale `0` ahora.

## Retos

Hazlos en `Taller`, añadiendo un `if` con un número nuevo de prueba. Antes de guardar, calcula a mano la salida de dos pixeles.

1. **Una franja que sube y vuelve a empezar abajo.** ¿Qué función vuelve a empezar? Pista: su salida va de `0` a `1`, y la altura va de `-1` a `1`.
2. **Un anillo** alrededor del punto `(0, 0.3, 0.5)`. Pista: `length(p - punto) - radio` vale `0` justo en el anillo.
3. **Un anillo que crece y vuelve a empezar.** ¿Qué parte de la entrada tiene que cambiar con el tiempo?
4. **Franjas inclinadas.** Pista: en lugar de `p.Y`, usa `p.Y + p.X`. ¿Dónde vale `0` esa suma?
5. Junta el anillo con las franjas de tres maneras distintas, y explica en una frase qué hace cada una.
