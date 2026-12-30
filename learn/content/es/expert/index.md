---
title: Shaders expertos
summary: Las técnicas que usan los motores y los grandes juegos, cuándo usar cada una y cómo hacer que todo sea rápido.
order: 0
---

En Get Started escribiste tu primer shader. En Shaders avanzados aprendiste a pasar de una idea a una fórmula. Aquí vas a aprender **cómo trabaja la tarjeta gráfica por dentro** y a usar sus herramientas más potentes.

![La escena que vas a construir en este tutorial](../../assets/expert/santuario.jpg)

## Qué vas a poder hacer

Al terminar vas a poder:

- mirar un efecto de cualquier juego y explicar con qué técnicas está hecho;
- elegir la técnica adecuada para una idea tuya, y decir por qué no elegiste otra;
- calcular cosas en la tarjeta gráfica que no son imágenes, con compute shaders;
- medir un shader lento, encontrar la causa y arreglarla;
- explicarle todo esto a otra persona.

El último punto importa. Si puedes explicar algo con palabras sencillas, es que lo entiendes. Por eso cada capítulo termina con una sección llamada **Explícalo tú**.

## El camino

| Parte | Capítulos | Qué aprendes |
| --- | --- | --- |
| La tarjeta gráfica | 2 a 4 | Qué hace en cada paso, cómo dibujar sin modelo y qué sabe un pixel de sus vecinos |
| Distancias | 5 a 7 | Formas, luz y mundos infinitos con una sola función |
| Imagen y profundidad | 8 a 13 | Mipmaps, early-Z, varias salidas, sombras, transparencia y relieve |
| Compute shaders | 14 a 18 | Desde el primer cálculo hasta listas que llenan miles de hilos a la vez |
| La GPU decide | 19 y 20 | Leer la geometría de un buffer y dibujar solo lo que se ve |
| Imágenes que recuerdan | 21 a 24 | Ping-pong, fluidos, volúmenes y acumulación |
| La escena final | 25 | Todo junto, con un orden que tiene sentido |
| Rendimiento | 26 a 28 | Medir, saber qué es lento y qué usar en su lugar |
| Enseñar | 29 | Cómo comprobar que dominas el tema |

## Cómo está escrito cada capítulo

1. **El problema.** Qué quieres hacer y por qué lo que ya sabes no alcanza.
2. **La idea.** Qué necesitas para resolverlo, dividido en partes pequeñas.
3. **Las cuentas.** Qué número entra y qué número sale, en una tabla.
4. **El shader.** Completo, probado y listo para copiar.
5. **Míralo.** Qué hacer en el Shader Viewer, con un vídeo.
6. **Cuándo usarla y cuándo no.** Todas las técnicas tienen un precio.
7. **Retos** y **Explícalo tú**.

> No memorices el código. Pregúntate siempre dos cosas: **¿qué problema resuelve?** y **¿qué cuesta?** Con esas dos respuestas puedes reconstruir cualquier shader.

## Qué necesitas saber antes

Conviene haber hecho [Shaders avanzados](../advanced/index.md). En este tutorial se usan sin volver a explicarlas estas ideas: las etapas ⟦Vertex⟧ y ⟦Fragment⟧, la herencia, `dot`, `smoothstep`, `mix`, `exp`, el ruido y los pases del Shader Viewer.

```buttons
[Empezar](setup.md)
```
