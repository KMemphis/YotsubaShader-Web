---
title: Todo junto
summary: Combina los shaders en una escena, ordena las pasadas y lleva el resultado a tu juego.
order: 20
---

**Lo que quieres conseguir:** una escena completa, donde cada shader hace una parte.

No vas a escribir código nuevo. Vas a **componer**: elegir qué partes usar, en qué orden y con cuánta fuerza.

## El orden

Cada pasada se dibuja encima de las anteriores, así que el orden decide qué tapa a qué:

1. El suelo: `Sello`.
2. La luz que rodea al objeto: `Aura`.
3. El objeto: `Venas`, `Galaxia` o `Materializar`.
4. Las partículas: `Ascenso`.
5. La imagen: `Resplandor` y `Revelar`.

Elige `Sello` y añade las demás en ese orden con **+**:

![Añadir las pasadas una a una sobre el sello](../../assets/advanced/es/see-scene.mp4)

![Las pasadas en el Shader Viewer](../../assets/advanced/es/viewer.jpg)

Si te equivocas de orden, pulsa la pasada en la fila **Passes** y muévela con las flechas. El botón del ojo la quita un momento, para que veas qué aporta:

![Mover una pasada con las flechas y ocultarla con el ojo](../../assets/advanced/es/see-order.mp4)

## La espada

| Pasada | Model | Drawing |
| --- | --- | --- |
| `Sello` | Rectangle | Add |
| `Aura` | sword.glb | Add, 16 instancias, sin Depth test |
| `Venas` | sword.glb | Sin cambios |
| `Ascenso` | Rectangle | Add, 700 instancias, sin Depth test |
| `Resplandor` | Sin cambios | Sin cambios |
| `Revelar` | Sin cambios | Sin cambios |

![La espada de hierro con todos los efectos en movimiento](../../assets/advanced/espada.mp4)

Compárala con la espada de [Metal y barro](realistic.md). El modelo es el mismo y no se ha tocado ni un triángulo.

## La vasija

Cambia `Venas` por `Galaxia` y quita `Aura`. Usa colores naranjas en `Sello` y en `Ascenso`, porque el violeta de la galaxia destaca más junto a su contrario.

![La vasija de barro con una galaxia en su interior](../../assets/advanced/final-vasija.jpg)

## El dragón

El dragón ya tiene mucho color y mucho detalle. Si pones todos los efectos al máximo, desaparece bajo la luz. Baja `Carga` a `0.6` y la `Fuerza` del aura a `0.4`.

![El dragón con aura, venas, sello y partículas](../../assets/advanced/final-dragon.jpg)

**Un modelo sencillo admite muchos efectos. Un modelo detallado necesita pocos y suaves.**

## El tiempo también se diseña

Una habilidad muy fuerte no muestra todo a la vez. Tiene tres momentos:

| Momento | Duración | Qué ocurre |
| --- | --- | --- |
| Anuncio | 0.5 s | Aparece el sello y las partículas se acercan |
| Golpe | 0.1 s | Todo brilla, `Onda` empieza y `Fuerza` del resplandor sube |
| Final | 1 s | La luz se apaga despacio y quedan unas pocas partículas |

El anuncio hace que el golpe parezca más fuerte. Sin él, el jugador no lo espera y casi no lo ve.

Puedes ensayarlo en el Shader Viewer: el rombo que hay junto a cada valor en **Uniforms** guarda una clave en ese instante. Con dos claves, el valor cambia solo de una a otra.

1. Pon `Aparicion` en `0` y pulsa su rombo. Aparece la fila **Timeline** con la primera clave.
2. Pulsa en un punto de esa fila, más a la derecha. Ese es el instante de la segunda clave.
3. Pon `Aparicion` en `1`. La clave se guarda sola.
4. Pulsa **Play**.

![Guardar dos claves de Aparicion y reproducir el resultado](../../assets/advanced/es/see-keys.mp4)

## Llévalo a tu juego

El botón **Export** abre las opciones de exportación:

![Abrir Export, elegir For an engine y el motor](../../assets/advanced/es/see-export.mp4)

- **Image**, **GIF** y **Video** guardan el resultado para enseñarlo.
- **For an engine** guarda el shader para tu engine. Para Unity, Godot, MonoGame, KNI o FNA necesitas el plugin de ese engine. Si falta, el Hub te lo dice, y lo instalas en **Plugins**.

En el juego, tu código hace el trabajo que aquí hacen los paneles: rellena `Datos` en cada fotograma, cambia los valores de `Ajustes`, dibuja las instancias y elige la mezcla. Los capítulos de [Get Started](../get-started/index.md) explican cómo conectar un shader a tu engine.

> [!NOTE]
> Estos shaders usan dos buffers uniformes: `Datos` y `Ajustes`. MonoGame con Vulkan solo admite uno por stage. Si lo usas, declara en tu shader una sola estructura que contenga los campos de los dos.

## Retos

1. Haz una versión de la escena con la mitad de los efectos. ¿Se entiende mejor?
2. Diseña los tres momentos de una habilidad de hielo con los shaders que ya tienes.
