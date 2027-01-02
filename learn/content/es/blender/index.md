---
title: Blender y Shaders
summary: Haz tus propios modelos en Blender y dales vida con tus shaders, desde el primer cubo hasta una escena animada.
order: 0
---

En los cuatro tutoriales anteriores escribiste shaders sobre modelos que ya estaban hechos. Aquí vas a hacer **tus propios modelos**: objetos, calles, ruinas, un valle, personas, animales y criaturas. Y cada vez que termines uno, lo vas a probar en Yotsuba Shader Hub con un shader tuyo.

![Un farol hecho en Blender, apagado y encendido por un shader](../../assets/blender/lantern-shader.jpg)

## Por qué aprender las dos cosas

Un shader solo puede usar los datos que trae el modelo. Si el modelo no dice qué parte es vidrio, el shader no puede encender solo el vidrio.

Cuando el modelo es tuyo, tú decides qué datos lleva. Puedes marcar qué hojas mueve el viento, por dónde se rompe una piedra o en qué orden crece una planta. Por eso, en cada pieza vas a hacerte dos preguntas:

1. **¿Qué forma necesito?** De ahí salen los pasos en Blender.
2. **¿Qué necesita saber el shader?** De ahí salen los datos que preparas en el modelo.

## Qué vas a construir

El tutorial tiene su propio mundo: un observatorio en una ciudad antigua, unas ruinas y un valle donde todo empieza a crecer.

| Nivel | Capítulos | Qué construyes |
| --- | --- | --- |
| Fundamentos | 1 a 16 | Un farol, un telescopio y el estudio donde se usan |
| Entornos | 17 a 33 | Una calle, unas ruinas y un valle con agua y árboles |
| Personajes | 34 a 50 | Personas de varias edades, animales y criaturas |
| Animación y producción | 51 a 65 | **Próximamente:** movimiento, escenas y todo ordenado para un juego |

Cada capítulo usa lo que aprendiste en el anterior. Si ya conoces una parte, puedes descargar el archivo del final de un capítulo y seguir desde ahí.

## Qué necesitas

- **Blender 5.2 LTS** o superior. Es gratis y se descarga en [blender.org](https://www.blender.org/download/).
- **Yotsuba Shader Hub 1.4.2** o superior. En [Prepara el Hub y el proyecto](../advanced/setup.md) están los enlaces.
- **Un ratón con tres botones.** Con el trackpad también se puede, pero el ratón es más cómodo.

Para modelar no hace falta saber dibujar ni haber usado antes un programa 3D. Para los shaders, conviene haber hecho [Shaders avanzados](../advanced/index.md).

## Cómo leer los pasos

Blender está en inglés en todo el tutorial, porque casi toda la ayuda que vas a encontrar en internet está en inglés. La primera vez que aparece una palabra de Blender, su traducción va al lado: **Extrude** (extruir).

Las teclas se escriben así: `G`, `Shift + A`. En Mac puedes usar `Cmd` donde dice `Ctrl`, y la tecla `Alt` se llama `Option`.

Muchas acciones son una tecla, un eje y un número. Por ejemplo, `G`, `Z`, `0.5` y `Enter` significa: pulsa `G`, después `Z`, escribe 0.5 y confirma con `Enter`.

```buttons
[Empezar](interface.md)
```
