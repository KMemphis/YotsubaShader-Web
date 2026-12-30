---
title: Medir antes de cambiar
summary: Cuántos milisegundos tienes, cuánto cuesta cada pase y cómo saber dónde está el problema.
order: 26
---

**El problema:** el juego va lento. Lo primero que apetece es cambiar el shader que parece más complicado. Muchas veces no es el culpable.

Esta es la regla de los tres últimos capítulos: **mide, cambia una cosa, vuelve a medir.**

## Cuánto tiempo tienes

| Imágenes por segundo | Tiempo por imagen |
| --- | --- |
| 30 | 33.3 ms |
| 60 | 16.7 ms |
| 120 | 8.3 ms |

En ese tiempo cabe **todo**: sombras, escena, efectos, interfaz. Un efecto que gasta 4 ms a 60 imágenes por segundo se lleva la cuarta parte.

Usa milisegundos, nunca imágenes por segundo. Pasar de 60 a 50 parece lo mismo que pasar de 200 a 190. No lo es:

| Cambio | Coste real |
| --- | --- |
| De 200 a 190 | 0.26 ms |
| De 60 a 50 | 3.3 ms |

## Mira el tiempo de cada pase

El Shader Viewer muestra los milisegundos de GPU junto a cada pase. Con la escena final puedes ver qué parte pesa más.

1. Abre la escena del capítulo 25 y pulsa reproducir.
2. Mira el tiempo de cada pase.
3. Haz la ventana el doble de grande. ¿Qué pases suben y cuáles no?

![Los milisegundos de cada pase en el Shader Viewer](../../assets/expert/es/see-measure.mp4)

> El tiempo cambia un poco en cada imagen. Espera unos segundos y fíjate en el valor que más se repite. Cierra otros programas que usen la GPU.

## Encuentra la causa con tres pruebas

No hace falta entender el shader para saber qué lo frena. Cambia una cosa y mira el tiempo:

| Prueba | Si el tiempo baja mucho | Entonces el problema es |
| --- | --- | --- |
| Baja la resolución a la mitad | A una cuarta parte | ⟦Fragment⟧: demasiado trabajo por pixel |
| Cambia las texturas por otras de 1 × 1 | Bastante | Las lecturas de textura |
| Usa un modelo con pocos triángulos | Bastante | ⟦Vertex⟧, o triángulos muy pequeños |
| Ninguna cambia nada | Nada | La GPU está esperando al procesador |

La última fila sorprende a mucha gente. Si el procesador tarda 20 ms en preparar la imagen, da igual que tu shader tarde 2 ms o 1 ms.

## Dibuja el coste

Un número dice **cuánto**. Una imagen dice **dónde**. En el capítulo 7, la vista `1` de `Templo` pintaba los pasos de cada rayo: azul pocos, rojo muchos. Puedes hacer lo mismo con cualquier bucle:

```csharp
return new vec4(mix(azul, rojo, usados / (float)maximo), 1f);
```

Para saber cuántas veces se pinta el mismo pixel, devuelve un color muy oscuro con **Blending** en **Add**. Donde la imagen brilla, muchas capas se dibujan una encima de otra. Con las partículas te llevarás una sorpresa.

## Herramientas para tu juego

| Herramienta | Dónde |
| --- | --- |
| RenderDoc | Windows, Linux y Android: ver cada dibujo paso a paso |
| Xcode, *Metal Debugger* | Mac y iPhone: coste por línea de shader |
| PIX | Windows con Direct3D 12 |
| NVIDIA Nsight y AMD Radeon GPU Profiler | Tiempos detallados de cada marca |

Mide siempre en **el aparato más débil** en el que se va a jugar. Una GPU de escritorio puede esconder un problema que en un teléfono es enorme.

## Razona antes de seguir

1. Un efecto tarda 6 ms a 1920 × 1080 y 1.5 ms a 960 × 540. ¿Dónde está el trabajo?
2. Mejoras un pase de 0.4 ms y ahora tarda la mitad. Tu imagen tarda 20 ms. ¿Ha merecido la pena?
3. Quitas todas las luces y el tiempo no cambia. ¿Qué miras después?

Respuestas: en los pixeles, porque hay cuatro veces menos y tarda cuatro veces menos; casi nada, has ganado el 1 %; el procesador, o un pase que no usa luces.

## Explícalo tú

Explica por qué "bajó 10 imágenes por segundo" no dice si el cambio fue grande o pequeño.
