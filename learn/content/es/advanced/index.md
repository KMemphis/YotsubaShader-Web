---
title: Shaders avanzados
summary: Modelos 3D, varias texturas y matemáticas para que aprendas a idear y construir tus propios efectos con el Shader Viewer.
order: 0
---

En este tutorial vas a trabajar con modelos 3D: un dragón, una espada y una vasija. El dragón ya es llamativo y lo harás legendario. La espada y la vasija son objetos corrientes, y también acabarán siendo especiales.

![La espada de hierro con venas de energía, un aura, un círculo mágico y partículas](../../assets/advanced/final-espada.jpg)

Pero los efectos no son la meta. **La meta es que aprendas a inventar los tuyos.** Un efecto copiado te sirve una vez. Saber razonar te sirve siempre: ves una idea, la divides en partes, eliges las matemáticas de cada parte y la construyes.

## Qué vas a aprender

- A pasar de una idea a un shader, con cinco preguntas que se repiten en todos los capítulos.
- A usar un grupo pequeño de funciones matemáticas y a saber qué forma dibuja cada una.
- A leer varias texturas de un modelo y a calcular la luz con ellas.
- A mover vértices, crear ruido, disolver, congelar, proteger con un escudo y mirar dentro de un objeto.
- A diseñar **una** partícula y después a multiplicarla.
- A juntar varios shaders en una sola escena.

Todos los efectos sirven en un juego. Cada capítulo dice para qué se usa y qué valor cambia el juego para controlarlo.

## Cómo están escritos los capítulos

Cada capítulo empieza por lo que quieres conseguir. Después pregunta: **¿qué necesito para eso?** La respuesta son una o dos piezas más pequeñas. Si una de esas piezas también es grande, se hace la misma pregunta con ella. Cuando una pieza es tan pequeña que se entiende sola, la escribimos y volvemos atrás, hasta completar el efecto.

Ese orden es también la forma de trabajar que vas a usar con tus propias ideas.

Al final de cada capítulo hay una sección de **retos**. No los saltes: ahí es donde combinas las piezas por tu cuenta.

## Qué necesitas saber antes

Haber terminado [Get Started](../get-started/index.md), o conocer lo que explica: qué es un shader, qué hacen `Vertex` y `Fragment`, qué es una coordenada UV y cómo se usan `mix`, `clamp` y `smoothstep`.

```buttons
[Empezar](setup.md)
```
