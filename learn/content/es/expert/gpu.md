---
title: Cómo trabaja la tarjeta gráfica
summary: Miles de hilos a la vez, grupos de cuatro pixeles y una memoria lenta. Todo lo demás sale de aquí.
order: 2
---

Este capítulo no tiene shader. Tiene las cinco ideas que explican todas las técnicas del tutorial. Cuando algo te parezca raro más adelante, vuelve aquí: la razón casi siempre es una de estas cinco.

## 1. Muchos hilos hacen lo mismo a la vez

Un **hilo** es una ejecución de tu shader. Si la imagen tiene 1920 × 1080 pixeles, el método ⟦Fragment⟧ se ejecuta unos dos millones de veces por imagen, una vez por pixel.

La GPU no ejecuta esas llamadas de una en una. Las reparte en grupos, y **todos los hilos de un grupo ejecutan la misma línea al mismo tiempo**. Lo único distinto son los números.

Esto tiene una consecuencia importante. Mira este código:

```csharp
if (pixel.Uv.X > 0.5f)
{
    color = CalculoCaro(pixel);
}
```

Si en un grupo hay un solo hilo que cumple la condición, todo el grupo espera a que ese hilo termine. Un `if` ahorra trabajo cuando los pixeles cercanos toman la misma decisión. Ahorra poco cuando cada pixel decide algo diferente.

## 2. Cada hilo está solo

Un pixel no puede preguntar el color que está calculando otro pixel. Los dos trabajan a la vez, y ese color todavía no existe.

Entonces, ¿cómo se hace un desenfoque, que mezcla un pixel con sus vecinos? Con dos **pases**. El primero dibuja la escena en una textura. El segundo lee esa textura, que ya está terminada.

Recuerda esta regla, porque aparece en casi todo el tutorial: **para leer lo que hizo otro hilo, ese trabajo tiene que haber terminado.**

## 3. Los pixeles se calculan de cuatro en cuatro

Hay una excepción pequeña. ⟦Fragment⟧ siempre trabaja en bloques de 2 × 2 pixeles. Dentro del bloque, la GPU puede **restar** el valor de un pixel y el de su vecino. Esa resta se llama **derivada**, y dice cuánto cambia un número de un pixel al siguiente.

Con las derivadas se suavizan los bordes, se eligen los mipmaps y se calculan normales. El capítulo 4 está dedicado a ellas.

También tienen un precio. Si un triángulo toca un solo pixel del bloque, la GPU calcula los cuatro y tira tres. Por eso los triángulos muy pequeños salen caros.

## 4. El camino de un triángulo

| Paso | Quién lo hace | Qué sale |
| --- | --- | --- |
| Leer los datos del vértice | La GPU, o tu shader | Posición, normal, UV… |
| ⟦Vertex⟧ | Tu shader | Dónde cae cada vértice en la pantalla |
| Rasterizar | La GPU | Qué pixeles toca cada triángulo |
| Prueba de profundidad temprana | La GPU | Descarta los pixeles tapados |
| ⟦Fragment⟧ | Tu shader | El color de cada pixel |
| Mezclar | La GPU | El color final, unido al que ya había |

Los pasos de la GPU no se programan, pero sí se configuran. Y tu shader puede impedir que alguno funcione. La prueba de profundidad temprana, por ejemplo, evita calcular pixeles que nadie va a ver. En el capítulo 9 vas a comprobar que una sola línea de código la desactiva.

Un **compute shader** no sigue este camino. No recibe triángulos ni escribe en la pantalla: recibe un número de hilo y escribe donde tú le digas.

## 5. Calcular es rápido, leer memoria es lento

Una suma o una multiplicación tarda muy poco. Leer una textura o un buffer tarda mucho más, porque el dato está lejos del procesador.

La GPU guarda cerca los datos que leyó hace poco. Esa memoria pequeña y rápida se llama **caché**. Si el dato siguiente está junto al anterior, ya está en la caché. Si está en otro lugar, hay que ir a buscarlo.

| Lectura | Rapidez |
| --- | --- |
| Pixeles vecinos de una textura | Buena: están juntos en la memoria |
| Puntos al azar de una textura grande | Mala: cada lectura va a buscar un dato lejano |
| Una textura grande sin mipmaps, vista de lejos | Mala: entre un pixel y otro se saltan muchos texels |

## Las cinco ideas y lo que explican

| Idea | Técnicas que salen de ella |
| --- | --- |
| Muchos hilos hacen lo mismo | Salir antes de un bucle, evitar decisiones diferentes entre vecinos |
| Cada hilo está solo | Pases, ping-pong, barreras, contadores atómicos |
| Bloques de 2 × 2 | Bordes suaves, mipmaps, normales planas |
| El camino del triángulo | Early-Z, orden de dibujo, draw indirecto |
| Leer memoria es lento | Desenfoque en dos líneas, media resolución, datos compactos |

## Razona antes de seguir

1. Un compañero quiere que cada pixel lea el color final de su vecino en el mismo pase. ¿Por qué no puede?
2. Un modelo de un millón de triángulos se ve muy lejos y ocupa 100 pixeles. ¿Qué trabajo se está tirando?
3. Un `if` separa la mitad izquierda de la pantalla de la derecha. Otro separa los pixeles al azar. ¿Cuál ahorra más?

Las respuestas: el color del vecino todavía no existe; casi todo el trabajo de los vértices y tres de cada cuatro pixeles de cada bloque; el primero, porque casi todos los grupos quedan enteros en un lado.

## Explícalo tú

Explica con tus palabras, sin decir "paralelo", por qué una GPU puede calcular dos millones de pixeles en pocos milisegundos y, sin embargo, le cuesta que cada pixel haga algo diferente.
