---
title: Pintar texturas
summary: Modela un globo terráqueo, pinta un mundo inventado directamente sobre la esfera, pon luces en sus ciudades y haz que el día y la noche lo recorran con un shader.
order: 13
part: Fundamentos
---

**El problema:** la madera se repite, así que una imagen sirve para muchas cosas. Un mapa no se repite. Cada costa está en un solo sitio, y nadie tiene una foto de un mundo que acabas de inventar.

Ese mapa lo pintas tú. En este capítulo haces un globo terráqueo para el estudio, pintas los continentes sobre la esfera y marcas sus ciudades. Al final, un shader hace que amanezca y que las ciudades se enciendan de noche.

![El globo entre el día y la noche](../../assets/blender/globe-shader.jpg)

## El globo

Un globo de mesa son tres cosas: la bola, un pie y un arco que la sujeta. La bola está inclinada 23.5 grados, lo mismo que la Tierra de verdad.

1. Añade `mesh uv sphere`. En el panel `N`, escribe `0.26` en las tres medidas, `0.25` en la altura y `23.5` en el giro Y. Busca `shade smooth` y llámala `Globe`.
2. Añade `curve circle` en la misma altura, con giro X de `90` y giro Y de `23.5`. Entra con `Tab`, pulsa `S` y escribe `0.155`.
3. Elige el punto de la izquierda y bórralo con `X`, **Vertices**. Busca `toggle cyclic` para abrir el círculo. Sal con `Tab`.
4. En la pestaña de la curva, abre **Geometry** y pon **Depth** en `0.005`. Llámalo `Arm`.

![La bola y el arco](../../assets/blender/clips/c13-ball.mp4)

**¿Por qué una esfera UV?** Porque ya trae su UV, y es la de un mapa de verdad. De izquierda a derecha da la vuelta al mundo, y de abajo arriba va de un polo al otro.

El pie son tres cilindros: el eje que atraviesa la bola, un poste y una base redonda.

| Pieza | Ancho | Alto | Altura del centro | Giro Y |
| --- | --- | --- | --- | --- |
| `Axis` | 0.007 | 0.318 | 0.25 | 23.5 |
| `Post` | 0.018 | 0.085 | 0.056 | 0 |
| `Foot` | 0.15 | 0.022 | 0.011 | 0 |

Aplica la escala de la base con `Ctrl + A`, **Scale**, y ponle un **Bevel** de `0.006` con 3 segmentos.

![El pie del globo](../../assets/blender/clips/c13-stand.mp4)

## Una imagen vacía

Para pintar hacen falta una UV y una imagen. La UV ya está. Falta la imagen.

¿De qué tamaño? La bola mide 0.82 metros alrededor. Con 2048 píxeles de ancho, cada milímetro tiene dos píxeles y medio. Es bastante para un objeto de mesa. El alto es la mitad, porque de un polo al otro hay media vuelta.

1. Haz clic en la bola y abre **Texture Paint**. Con el ratón sobre la bola, pulsa `/` en el teclado numérico: el resto desaparece y no estorba. Si no tienes teclado numérico, busca `local view` con `F3`.
2. Arriba, abre el menú que dice **Material** o el nombre de la imagen. Pulsa **+** y elige **Base Color**.
3. Escribe `Map` en **Name**, `2048` en **Width** y `1024` en **Height**. Quita **Alpha**, porque el mapa no es transparente.
4. En **Color**, escribe `2B5F78` en **Hex**. Es el mar. Pulsa **Add**.

![La imagen del mar](../../assets/blender/clips/c13-slot.mp4)

A la izquierda está la imagen plana. A la derecha, la bola. Son la misma imagen: lo que pintas en un lado aparece en el otro.

## Del tamaño grande al pequeño

¿Por dónde empiezas un mundo? Por lo que se ve desde lejos. Si empiezas por las montañas, las pintarás en un continente que después vas a mover.

| Orden | Qué pintas | Pincel | Tamaño |
| --- | --- | --- | --- |
| 1 | El agua poco profunda | **Paint Hard** | 60 |
| 2 | La costa y el interior | **Paint Hard** | 26 y 70 |
| 3 | El hielo de los polos | **Paint Hard** | 80 |
| 4 | Desiertos y bosques | **Paint Soft** | 90 y 70 |
| 5 | Las montañas | **Paint Hard** | 9 |

El color del pincel es el primer cuadro de arriba. El tamaño está en la pestaña de herramientas, a la derecha. También puedes pulsar `F` y mover el ratón.

1. Con el color `5E9CA8`, dibuja el contorno de un continente. Haz entradas y salidas: una costa recta parece falsa.
2. Cambia a `9C9A5B` y a un pincel más fino. Repasa el mismo contorno. Queda un borde claro alrededor, que es el agua poco profunda.
3. Sube el tamaño y rellena el interior.

![El primer continente](../../assets/blender/clips/c13-land.mp4)

Gira la bola y pinta otros dos. Mira también el lado vacío: un océano grande hace que los continentes se noten más.

![El resto del mundo y los polos](../../assets/blender/clips/c13-world.mp4)

**¿Por qué sobre la bola y no en la imagen plana?** Mira las islas en la imagen: las que están cerca de los polos salen estiradas. En la bola son redondas. Cerca de un polo, un trozo pequeño de la bola ocupa mucho ancho en la imagen. Si pintas en plano, tienes que calcular ese estirón. Si pintas en la bola, Blender lo calcula.

Ahora los detalles. Un desierto no termina en una línea, por eso usa **Paint Soft**, que se desvanece en el borde. Una cordillera sí es una línea: píntala en zigzag, corta y desigual.

![Desiertos, bosques y montañas](../../assets/blender/clips/c13-detail.mp4)

| Zona | Color |
| --- | --- |
| Desierto | `C9A66B` |
| Bosque | `5F7A45` |
| Montañas | `5A4230` |
| Hielo | `E8E6DC` |

**¿Por qué colores tan apagados?** Porque es un mapa impreso en papel viejo. Y porque la luz del shader los hará más fuertes. Si ya están al máximo, no les queda sitio para subir.

## Guardar lo que pintas

Lo que pintas está solo en la memoria. Si guardas el `.blend` y lo cierras, la pintura puede perderse, porque la imagen se guarda aparte. Al grabar este capítulo, el primer continente desapareció así.

En la parte de la imagen, abre el menú **Image** y elige **Pack**. La imagen queda dentro del `.blend`. Después guarda con `Ctrl + S`. Hazlo cada pocos minutos. Si ves un asterisco junto a **Image**, hay pintura sin guardar.

## El borde de la UV

Mira la parte de arriba de la imagen plana. Hay triángulos de mar entre los triángulos de hielo. Ninguna cara los usa, y por eso el pincel no los tocó.

Parecen no importar, pero sí importan. Cuando el objeto está lejos, la tarjeta gráfica usa una copia más pequeña de la imagen. En esa copia, cada píxel mezcla varios vecinos, y el mar se cuela en el hielo. Aparecen rayas azules en el polo.

La solución es pintar también fuera de las caras. Pasa un pincel de `90` por toda la franja de arriba y por la de abajo, esta vez en la imagen plana.

## Las luces de las ciudades

De noche, las ciudades brillan y el mar no. ¿Cómo lo sabe el shader? Con una segunda imagen: negra, con un punto blanco en cada ciudad. Se conecta a **Emission**, que es la luz que sale del propio objeto.

1. En la pestaña de materiales, abre **Emission** y pon **Strength** en `1`.
2. Haz clic en el círculo de **Color** y elige **Image Texture**. La bola se pone rosa: falta la imagen.
3. Pulsa **New**. Llámala `Lights`, de `2048` por `1024`, sin **Alpha**. Ya es negra.
4. Con el ratón sobre la bola, pulsa `Z` y `2` para ver el material.
5. Comprueba que arriba pone `Lights` y no `Map`. Con color blanco y tamaño `11`, haz un clic por cada ciudad.

![La franja de los polos y las ciudades](../../assets/blender/clips/c13-city.mp4)

**¿Dónde hay ciudades?** Piénsalo antes de hacer clic. En la costa, porque hay puertos. Cerca de los bosques, porque hay agua. Casi ninguna en el desierto ni en el hielo. Ponlas en grupos de dos o tres, con huecos entre los grupos.

**¿Por qué blanco y no naranja?** Porque esta imagen no guarda un color. Dice dónde hay luz y cuánta. El color lo pone el shader, y así puedes cambiarlo sin volver a pintar.

## Un solo objeto con tres partes

Falta decirle al shader qué es mundo, qué es latón y qué es madera. Se hace como en los otros capítulos, con el color de los vértices.

1. Sal del modo aislado con `/`, abre **Layout** y vuelve a **Object Mode**.
2. Pon un material `Wood` en la base, con color `4A2A16`. Pon otro `Brass` en el poste, con color `C08A3E`, **Metallic** en `1` y **Roughness** en `0.3`.
3. Elige el arco, el eje y, al final, el poste. Pulsa `Ctrl + L`, **Link Materials**. Busca `visual geometry`, une con `Ctrl + J` y llámalo `Stand`.
4. En **Vertex Paint**, llena con `Ctrl + X`: `Stand` de verde, `00FF00`. La base de rojo, `FF0000`, después de buscar `visual geometry`. La bola de negro, `000000`.
5. Con la bola elegida al final, pulsa `A` y `Ctrl + J`.

![Los materiales, la máscara y la unión](../../assets/blender/clips/c13-parts.mp4)

**¿Por qué el pie lleva su propio material?** Si no tiene ninguno, al unirlo usa el de la bola, y el pie sale pintado de mapa.

Exporta como `globe.glb`, igual que en el capítulo 5. Pesa medio megabyte, con las dos imágenes dentro.

## Con shaders: el día y la noche

**¿Qué quiero ver?** El mundo gira despacio. En un lado es de día. En el otro es de noche, y se encienden las ciudades.

- **¿Cómo gira el mundo, si el modelo está quieto?** La imagen se mueve hacia un lado. Como da la vuelta entera, nunca se acaba.
- **¿Qué es de día?** Lo que mira hacia el sol. Es la misma cuenta que hace la luz: la normal con la dirección del sol.
- **¿Cómo sabe que el mar es mar?** No hay una imagen que lo diga, pero sí una pista. En el mar hay más azul que rojo. En la tierra hay más rojo que azul.
- **¿Y las nubes?** Manchas de números al azar, mezcladas, como el polvo del capítulo 12. Tapan el mapa, el reflejo y también las ciudades.

Crea `Planeta.cs`:

```csharp title="Planeta.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesPlaneta
{
    public float Giro;         // ui: 0..1 default 0.3
    public float Hora;         // ui: 0..1 default 0.3
    public float Luces;        // ui: 0..4 default 2
    public float Nubes;        // ui: 0..1 default 0.5
    public vec4 ColorLuces;    // ui: color default 1,0.62,0.22
}

public class Planeta : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPlaneta Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaColor;

    [layout(0, 3)]
    protected sampler2D Emision;

    protected static float Azar(vec3 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f + p.Z * 74.7f) * 4375.5f);
    }

    // Manchas suaves en el espacio: las ocho esquinas de un cubo, mezcladas.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), s.X);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), s.X);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(c, d, s.Y), s.Z);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 luz = HaciaLaLuz();
        vec3 camara = HaciaLaCamara(pixel.Punto);
        vec3 medio = normalize(luz + camara);
        float frente = max(dot(n, camara), 0f);

        // 1. El mundo gira: la imagen se mueve hacia un lado y el modelo sigue quieto.
        vec2 uv = new vec2(pixel.Uv.X - Datos.Time * Ajustes.Giro * 0.1f, pixel.Uv.Y);
        vec3 mapa = Tres(texture(MapaColor, uv));
        float ciudad = texture(Emision, uv).X;

        // 2. El mar es lo que tiene más azul que rojo.
        float mar = smoothstep(0.02f, 0.12f, mapa.Z - mapa.X);

        // 3. El sol del mapa da la vuelta con Hora. Donde llega, dia vale 1. Donde no, 0.
        float angulo = Ajustes.Hora * 6.2832f;
        vec3 sol = normalize(new vec3(sin(angulo), 0.25f, cos(angulo)));
        float solar = dot(n, sol);
        float dia = smoothstep(-0.12f, 0.25f, solar);

        // 4. Las nubes: dos tamaños de manchas que se mueven más despacio que el mundo.
        vec3 viento = new vec3(Datos.Time * 0.05f, 0f, Datos.Time * 0.03f);
        float mezcla = Manchas(n * 3f + viento) * 0.62f + Manchas(n * 9f + viento * 2f) * 0.38f;
        float nube = smoothstep(0.9f - Ajustes.Nubes * 0.55f, 1.18f - Ajustes.Nubes * 0.55f, mezcla + 0.12f);

        // 5. La parte de día: el mapa, el reflejo en el mar y las nubes encima.
        vec3 tierra = mapa * (mapa + new vec3(0.3f, 0.3f, 0.3f));
        float reflejo = pow(max(dot(n, normalize(sol + camara)), 0f), 60f) * mar * (1f - nube);
        vec3 claro = mix(tierra, new vec3(0.85f, 0.87f, 0.9f), nube * 0.85f) * (0.25f + max(solar, 0f) * 0.95f);
        claro = claro + new vec3(1f, 0.9f, 0.7f) * (reflejo * 0.7f);

        // 6. La parte de noche: casi nada de luz, y las ciudades que pintaste.
        vec3 oscuro = tierra * new vec3(0.05f, 0.07f, 0.14f);
        oscuro = oscuro + Tres(Ajustes.ColorLuces) * (ciudad * Ajustes.Luces * (1f - nube * 0.8f));

        // 7. El aire: un borde azul en el lado del día.
        vec3 mundo = mix(oscuro, claro, dia);
        mundo = mundo + new vec3(0.25f, 0.5f, 0.95f) * (pow(1f - frente, 3f) * (0.15f + dia * 0.75f));

        // 8. El pie: latón donde el color es verde y madera donde es rojo.
        float brillo = pow(max(dot(n, medio), 0f), 40f);
        float suave = 0.2f + max(dot(n, luz), 0f) * 0.8f;
        vec3 laton = new vec3(0.62f, 0.4f, 0.14f) * (suave * 0.8f) + new vec3(1f, 0.8f, 0.45f) * (brillo * 0.9f + pow(1f - frente, 3f) * 0.3f);
        vec3 madera = new vec3(0.2f, 0.09f, 0.04f) * suave + new vec3(1f, 0.9f, 0.8f) * (brillo * 0.25f);
        vec3 color = mix(mundo, laton, step(0.5f, pixel.Color.Y));
        color = mix(color, madera, step(0.5f, pixel.Color.X));
        return new vec4(pow(color, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 1 | Resta tiempo a la U. Las dos imágenes usan la misma `uv`, así que las ciudades viajan con su costa |
| 2 | `mapa.Z - mapa.X` es azul menos rojo. El hielo tiene casi lo mismo de los dos, y por eso no cuenta como mar |
| 3 | `dia` pasa de 0 a 1 en una franja suave. Esa franja es el amanecer |
| 4 | Dos tamaños de manchas: las grandes dan la forma y las pequeñas rompen el borde |
| 5 | El reflejo se multiplica por `mar`. La tierra no refleja el sol |
| 6 | La noche guarda muy poco color, un poco más azul. Encima van las ciudades |
| 7 | El aire se ve más en el borde, porque ahí lo miras de lado |
| 8 | La máscara elige: verde, latón; rojo, madera |

**¿Por qué el sol no usa la luz del visor?** Porque el globo es un objeto dentro de una habitación. La lámpara del estudio alumbra el latón, y el mapa tiene su propio sol. Así puedes mover la hora sin mover la lámpara.

**¿Cómo llega cada imagen?** Por el nombre, como en el capítulo 12. `Emision` contiene `emis`, y el visor le da la imagen de las luces. `MapaColor` recibe la de color.

### Míralo

1. Elige **Planeta** y arrastra `globe.glb`. El mundo empieza a girar.
2. Baja `Nubes` a 0, para ver bien el mapa.
3. Mueve `Hora` de 0 a 1 despacio. Mira cómo se encienden las ciudades cuando les llega la noche.
4. Vuelve a 0.05 y busca el reflejo del sol. Desaparece cuando pasa un continente.
5. Sube `Nubes` y fíjate en las ciudades: se apagan debajo.
6. Cambia `ColorLuces`. Con verde, el mundo parece de otro planeta.

![El día y la noche en el Shader Viewer](../../assets/blender/es/see-globe.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El pincel no pinta nada | Está elegida otra imagen, o el objeto no tiene | Mira el nombre en el menú de arriba |
| El color sale más claro en la bola | Estás viendo el brillo de la luz | Mira el color en la imagen plana |
| El trazo sale con puntos de colores | Elegiste **Blur** o **Sharpen** | Elige **Paint Hard** o **Paint Soft** |
| Hay rayas en los polos desde lejos | Falta pintar fuera de las caras | Pasa el pincel por la franja |
| Pinté las ciudades en el mapa | La ranura era `Map` | `Ctrl + Z`, y cambia a `Lights` |
| El continente desapareció al abrir | La imagen no se guardó | **Image**, **Pack**, y después guarda |

## Retos

1. Pinta rutas de barcos: líneas finas de puntos entre ciudades, en la imagen `Map`.
2. Añade un control que quite las nubes solo de noche.
3. Haz que el amanecer sea naranja. Busca los puntos donde `dia` está cerca de 0.5.
4. Pinta la tapa del libro del capítulo 11. Su UV ya está lista.

## Archivos

- [globe-start.blend](/assets/blender/files/globe-start.blend): el globo sin pintar.
- [globe.blend](/assets/blender/files/globe.blend): el globo terminado, con las dos imágenes dentro.
- [globe-map.png](/assets/blender/files/globe-map.png) y [globe-lights.png](/assets/blender/files/globe-lights.png): las dos imágenes pintadas.
- [globe.glb](/assets/blender/files/globe.glb): el modelo para el visor.

## Explícalo tú

Un amigo pinta una isla redonda en la imagen plana, muy cerca del borde de arriba, y en la bola sale aplastada. Después pinta ciudades de color naranja y quiere que de pronto sean azules. Explica qué pasó con la isla y cómo evitaría pintar las ciudades dos veces.
