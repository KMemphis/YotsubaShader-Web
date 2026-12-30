---
title: Ahora te toca enseñar
summary: Cómo comprobar que dominas los shaders, un mapa para elegir técnicas y una forma de analizar cualquier efecto.
order: 29
---

Has llegado al final. Este capítulo no añade ninguna técnica. Te da tres herramientas para usar todas las que tienes, y una forma de comprobar que las entiendes.

## 1. Un mapa para elegir

Empieza por lo que quieres, no por la técnica:

| Quieres | Piensa en | Capítulo |
| --- | --- | --- |
| Una forma nítida a cualquier tamaño | Distancias en 2D | 5 |
| Formas que se funden o se repiten sin fin | Distancias en 3D | 6 y 7 |
| Que algo no parpadee de lejos | Derivadas y mipmaps | 4 y 8 |
| Líneas de cómic, o efectos que usan los datos de la escena | Varias salidas | 10 |
| Que un objeto tape la luz | Mapa de sombras | 11 |
| Cristal, humo o fuego | Mezcla, orden o sumas | 12 |
| Relieve sin más triángulos | Paralaje | 13 |
| Miles de cosas que se mueven | Compute | 14 a 16 |
| Que un punto dependa de sus vecinos y del tiempo | Ping-pong | 17 y 21 |
| Contar, o elegir algunos entre muchos | Operaciones atómicas y listas | 18 |
| Geometría que cambia | Vertex pulling | 19 |
| Muchísimos objetos | Culling y draw indirecto | 20 |
| Humo que reacciona | Advección y fluidos | 22 |
| Algo donde se puede entrar | Volúmenes | 23 |
| Más calidad de la que cabe en una imagen | Acumulación | 24 |

## 2. Cómo analizar un efecto que no conoces

Cuando veas algo que te asombre, hazte estas preguntas en orden:

1. **¿Qué se mueve?** ¿La forma, el color o las UV?
2. **¿Tiene memoria?** Si depende de lo que pasó antes, hay una textura o un buffer que recuerda.
3. **¿Reacciona a algo?** A la distancia, al ángulo, a un golpe, a la profundidad.
4. **¿Dónde se calcula?** Mira los bordes. Si el efecto sale de la silueta del modelo, es un pase de pantalla o hay más geometría.
5. **¿Cómo se mezcla?** Si solo aclara, es una suma. Si oscurece, es una mezcla.
6. **¿Qué número va de 0 a 1?** Casi todos los efectos de juego tienen uno, y alguien lo mueve desde el código.

Prueba con uno. Un personaje se deshace en ceniza que vuela con el viento:

| Pregunta | Respuesta | Técnica |
| --- | --- | --- |
| ¿Qué se mueve? | El modelo desaparece y nacen partículas | Recorte con ruido, y compute |
| ¿Tiene memoria? | Las partículas, sí | Un buffer |
| ¿Dónde nacen? | Justo donde se recorta el modelo | Lista con un contador atómico |
| ¿Cómo vuelan? | Con remolinos | Un campo sacado del ruido |
| ¿Cómo se mezclan? | La ceniza oscurece y las brasas aclaran | Mezcla y suma |

Nunca has escrito ese efecto. Y aun así acabas de diseñarlo.

## 3. Las cinco ideas, otra vez

Las técnicas cambian con los años. Las ideas de fondo, casi nada:

1. Muchos hilos hacen lo mismo a la vez.
2. Un hilo solo puede leer lo que ya está terminado.
3. Los pixeles van en bloques de 2 × 2, y por eso conocen su derivada.
4. La GPU descarta trabajo si tú no se lo impides.
5. Calcular es rápido y leer memoria es lento.

Cuando salga una técnica nueva, busca cuál de las cinco aprovecha. La entenderás en una tarde.

## Comprueba que lo dominas

Tapa la columna de la derecha y contesta en voz alta:

| Pregunta | Una buena respuesta incluye |
| --- | --- |
| ¿Por qué un desenfoque necesita dos pases? | Un pixel no puede leer lo que otro está calculando |
| ¿Cómo sabe la GPU qué mipmap usar? | Las derivadas de las UV |
| ¿Por qué `discard()` puede ser caro? | Impide decidir la profundidad antes |
| ¿Por qué hay manchas en un mapa de sombras? | Un pixel del mapa guarda una sola distancia para una zona |
| ¿Por qué la suma no necesita orden? | `a + b` es igual que `b + a` |
| ¿Por qué hacen falta dos buffers para los vecinos? | No hay orden entre hilos |
| ¿Qué devuelve `atomicAdd`? | El valor anterior: una casilla libre |
| ¿Por qué un draw indirecto? | El número lo sabe la GPU |
| ¿Por qué el agua guarda dos alturas? | La velocidad necesita dos momentos |
| ¿Por qué el azar cambia en cada imagen? | Para que el promedio reúna muestras distintas |

Si alguna te cuesta, vuelve a ese capítulo y haz su sección **Explícalo tú**.

## Cómo enseñarlo

- **Empieza por el problema.** Nadie necesita un mapa de sombras hasta que intenta hacer una sombra.
- **Pon números.** Una tabla con tres filas explica más que un párrafo.
- **Enseña lo que falla.** Quita el margen de las sombras y deja que se vean las manchas.
- **Pregunta antes de contestar.** "¿Qué necesitas para eso?" es la pregunta más útil que hay.
- **Di cuándo no usarla.** Quien solo conoce las ventajas todavía no conoce la técnica.

## El último reto

Crea un efecto que no esté en ninguno de los tres tutoriales. Después escribe una página que lo explique, con estas partes:

1. El problema.
2. La idea, dividida en preguntas.
3. Una tabla de cuentas.
4. El shader.
5. Cuánto cuesta y cuándo no usarlo.

Dásela a alguien que sepa menos que tú. Si consigue cambiar el efecto y hacer algo suyo, habrás terminado el tutorial.
