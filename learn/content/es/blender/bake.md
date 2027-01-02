---
title: Hornear el detalle
summary: Talla un cofre con 30 000 triángulos, pasa su relieve, sus huecos y su color a tres imágenes y ponlas en un cofre de 60. Después, una luz recorre el tallado con un shader.
order: 14
part: Fundamentos
---

**El problema:** quieres un cofre con tablas, flejes de latón, remaches y un sol tallado. Si modelas todo eso, son casi 30 000 triángulos. En una habitación con veinte objetos así, el juego dibuja 600 000 triángulos en cosas que el jugador apenas mira.

Hay otra forma: haces el cofre con todo el detalle, y a su lado otro muy sencillo. Después Blender mira el primero y guarda lo que ve en imágenes. El sencillo usa esas imágenes y parece tallado. Eso se llama **Bake** (hornear).

![El cofre de 60 triángulos con la luz encendida](../../assets/blender/chest-shader.jpg)

## Dos cofres en el mismo sitio

| | Cofre detallado | Cofre sencillo |
| --- | --- | --- |
| Triángulos | casi 30 000 | 60 |
| Para qué sirve | Para hornear | Para el juego |
| UV | No hace falta | Sí, sin caras encimadas |
| Se exporta | Nunca | Sí |

**¿Qué forma necesita el sencillo?** La silueta. Una imagen cambia la luz dentro de una cara, pero no cambia el borde del objeto. La tapa es redonda y eso se ve desde lejos, así que se modela. Los remaches sobresalen unos milímetros y nadie los ve en el borde: van en la imagen.

## El cofre sencillo

Empieza por la tapa. Sirve para los dos cofres.

1. Añade `mesh cube`. En el panel `N`, escribe `0.6`, `0.36` y `0.13` en las medidas y `0.315` en la altura. Aplica la escala con `Ctrl + A`, **Scale**. Llámalo `Lid`.
2. Entra con `Tab`, pulsa `2` y elige las dos aristas largas de arriba. Pulsa `Ctrl + B` y escribe `0.12`. Pulsa `S`, escribe `6` y confirma con `Enter`.
3. Sal con `Tab`. Haz una copia con `Shift + D` y `Enter`. Llámala `Chest`.
4. En la copia, elige la cara de abajo y bájala: `G`, `Z`, `-0.25`. Ya es un cofre entero. Sal y busca `shade auto smooth`.
5. Entra otra vez, pulsa `A` y busca `smart uv project`. Pon **Island Margin** en `0.02` y pulsa **Unwrap**.

![La tapa y el cofre sencillo](../../assets/blender/clips/c14-low.mp4)

**¿Por qué dejar espacio entre las piezas de la UV?** Porque el horneado pinta un poco más allá de cada pieza. Si están pegadas, el color de una entra en la otra.

## El cofre detallado

Las piezas del detallado pueden estar sueltas. No se exporta, así que no hay que unirlas ni ahorrar caras.

1. Copia `Chest` y dale medidas `0.045`, `0.378` y `0.38`, en X `-0.215` y altura `0.324`. Es un fleje, `Band`. Aplica la escala y añade un **Bevel** de `0.002` con 2 segmentos. Copia el fleje `0.43` metros en X.
2. Elige `Chest` y ocúltalo con `H`.
3. En la tapa, busca `shade auto smooth` y pon un **Bevel** de `0.004` con 3 segmentos.
4. Añade un cubo de `0.6`, `0.36` y `0.078`, a una altura de `0.04`. Es una tabla, `Board`. Aplica la escala, busca `shade auto smooth` y pon un **Bevel** de `0.005` con 3 segmentos.
5. Añade un **Array** de 3 a la tabla, en modo **Offset**, con `0.083` en Z. La tabla mide `0.078`, y por eso queda una ranura de cinco milímetros.
6. En el fleje, la tapa y la tabla, añade al final **Weighted Normal** (normal según el tamaño).
7. Añade un cubo `Core` de `0.57`, `0.33` y `0.3`, a una altura de `0.16`.

![Flejes, tapa y tablas](../../assets/blender/clips/c14-high.mp4)

**¿Para qué sirve Weighted Normal?** Con un bisel y sombreado suave, la cara grande se ve un poco abombada. Este modificador hace que mande la cara más grande, y queda plana. Sin él, el abombado también se hornea.

**¿Para qué sirve el cubo de dentro?** Para cerrar las ranuras. Sin él, al mirar por una ranura se vería el otro lado del cofre, y eso saldría en la imagen.

Ahora el sol, en la cara de delante:

1. Añade `mesh uv sphere` con medidas `0.06`, `0.03` y `0.06`, en Y `-0.18` y altura `0.125`. Busca `shade smooth`. Llámala `Sun`.
2. Pulsa `Shift + S` y `2`, **Cursor to Selected**. El cursor queda en el centro del sol.
3. Añade `curve circle` en el mismo sitio, con giro X de `90`. En **Edit Mode**, `S` y `0.1`. En la pestaña de la curva, pon **Depth** en `0.006`. Cópialo con `Shift + D` y redúcelo con `S` y `0.45`.
4. Añade una esfera de `0.012`, `0.016` y `0.042`, a una altura de `0.197`. Es un rayo, `Rays`. Aplica la escala y busca `origin to 3d`: el origen pasa al centro del sol.
5. Añade un **Array** con forma de círculo y `16` copias.

![El sol tallado](../../assets/blender/clips/c14-sun.mp4)

Un remache es una esfera de `0.018`, `0.014` y `0.018`. Con un **Array** de 5, separados `0.05` en Z, llenas un fleje. Una copia a `0.43` metros llena el otro.

![Los remaches](../../assets/blender/clips/c14-rivet.mp4)

Solo faltan los colores. Pon un material `Wood`, de color `6B3D1E`, en una tabla. Elige todo con `A` y cópialo con `Ctrl + L`, **Link Materials**. Después pon `Brass`, de color `C08A3E`, en un fleje, y cópialo de la misma forma al otro fleje, al sol y a los remaches.

![Madera y latón](../../assets/blender/clips/c14-colors.mp4)

## Una imagen que espera

Blender necesita saber dónde guardar lo que ve. Lo guarda en la imagen del objeto activo, en el nodo que esté **elegido**.

1. Muestra todo con `Alt + H`. Los dos cofres están en el mismo sitio, así que escribe `Chest` en el buscador de la lista de objetos y haz clic en su fila.
2. Abre **Shading** y pulsa **New** en los nodos.
3. Añade `image texture` con `Shift + A`. Pulsa **New** en ese nodo. Llámala `chest-normal`, de `2048` por `2048`, sin **Alpha**.

![La imagen del relieve, vacía](../../assets/blender/clips/c14-image.mp4)

**¿Por qué 2048?** El cofre mide 0.6 metros, y la cara de delante ocupa la mitad de la imagen. Salen más o menos 1.7 píxeles por milímetro. Una ranura de 5 milímetros tiene ocho píxeles, que bastan para que se vea su borde.

## Hornear el relieve

Por cada píxel de la imagen, Blender busca su punto en el cofre sencillo. Desde ahí lanza una línea hacia dentro y mira qué toca en el detallado. Guarda hacia dónde mira esa superficie.

1. En el nodo de la imagen, cambia **Color Space** a **Non-Color**. Esta imagen guarda direcciones, no colores.
2. Vuelve a **Layout**. En la pestaña de render, cambia **Render Engine** a **Cycles**. Es el único que hornea. Pon **Max Samples** en `32`.
3. Abre **Bake** y elige **Normal** en **Bake Type**.
4. Marca **Selected to Active** (de lo elegido a lo activo). Ábrelo y escribe `0.03` en **Extrusion**.
5. Con `Chest` activo, pulsa `A` sobre la vista. Todo queda elegido y `Chest` sigue siendo el activo.
6. Pulsa **Bake** y espera unos segundos.

![El relieve pasa a la imagen](../../assets/blender/clips/c14-normal.mp4)

**¿Qué es Extrusion?** Es la distancia desde la que salen las líneas. Los remaches sobresalen del cofre sencillo unos 16 milímetros. Si las líneas salen de la cara, empiezan dentro del remache y no lo ven. Con 30 milímetros salen desde fuera y lo tocan todo.

![A la izquierda, sin distancia. A la derecha, con 0.03](../../assets/blender/chest-extrusion.jpg)

El color morado significa «recto». Cada color distinto es una inclinación hacia un lado.

## Hornear los huecos

La segunda imagen dice cuánto espacio libre tiene cada punto alrededor. Blanco es una cara abierta. Oscuro es un rincón. Se llama **Ambient Occlusion** (luz tapada por lo que hay cerca).

1. En **Shading**, añade un nodo **Normal Map**. Une el **Color** de la imagen con su **Color**, y su **Normal** con la **Normal** del material.
2. Añade otra `image texture` con una imagen nueva, `chest-ao`, también de `2048` y **Non-Color**. Queda elegida, así que recibirá el horneado.
3. Vuelve a **Layout**, cambia **Bake Type** a **Ambient Occlusion** y pulsa **Bake**.

![Los huecos pasan a la segunda imagen](../../assets/blender/clips/c14-ao.mp4)

## Hornear el color

La tercera imagen guarda de qué material es cada punto. Así el cofre sencillo necesita un solo material.

Antes, activa una opción que el exportador trae apagada. Abre **Edit**, **Preferences**, **Add-ons**. Abre **glTF 2.0 format** y marca **Shader Editor Add-ons**. Solo se hace una vez.

![La opción del exportador](../../assets/blender/clips/c14-pref.mp4)

1. Añade una tercera imagen, `chest-color`, de `2048`. Esta sí es un color: deja **Color Space** en **sRGB**.
2. En **Bake Type**, elige **Diffuse**. Quita **Direct** e **Indirect**, y deja solo **Color**. Pulsa **Bake**.
3. Haz clic en la fila de `Chest` y pulsa `Shift + H`. Desaparece todo lo demás.
4. En **Shading**, une el **Color** de `chest-color` con **Base Color**.
5. Añade el nodo `gltf material output`. Une el **Color** de `chest-ao` con **Occlusion**.

![El color y el cofre terminado](../../assets/blender/clips/c14-color.mp4)

**¿Por qué quitar la luz?** Porque si la horneas, las sombras quedan pintadas. Al mover la lámpara, la sombra no se movería.

**¿Por qué un nodo aparte para los huecos?** Porque el material de Blender no tiene una entrada para ellos, pero el archivo `.glb` sí. Ese nodo no cambia nada en Blender. Solo le dice al exportador dónde va la imagen.

![Las tres imágenes: relieve, huecos y color](../../assets/blender/chest-maps.jpg)

Busca `pack resources` con `F3`: las tres imágenes quedan dentro del `.blend`. Exporta como `chest.glb`, igual que en el capítulo 5, y esta vez marca también **Visible Objects** en **Include**. Así el detallado, que está oculto, no sale. El archivo pesa un megabyte y medio.

## Con shaders: el cofre que despierta

**¿Qué quiero ver?** El sol tallado se enciende. Su luz entra por las ranuras, da la vuelta al cofre y llega a la tapa.

- **¿Cómo sabe el shader dónde hay una ranura, si la malla es plana?** Por la imagen de los huecos. Donde es oscura, hay un hueco.
- **¿Cómo avanza la luz?** Mides la distancia de cada punto al sol. Un número va creciendo. Los puntos que están más cerca que ese número ya están encendidos.
- **¿Cómo sabe qué es latón?** Por la imagen de color. El latón tiene bastante verde y la madera tiene poco.
- **¿Y si quiero ver el truco?** Un control apaga el relieve. Entonces se ve el cofre de 60 triángulos.

Crea `Cofre.cs`:

```csharp title="Cofre.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesCofre
{
    public float Despertar;    // ui: 0..1 default 0.6
    public float Automatico;   // ui: 0..1 default 0
    public float Relieve;      // ui: 0..1 default 1
    public float Suciedad;     // ui: 0..1 default 0.7
    public vec4 ColorLuz;      // ui: color default 0.25,0.8,1
}

public class Cofre : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesCofre Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaColor;

    [layout(0, 3)]
    protected sampler2D MapaNormal;

    [layout(0, 4)]
    protected sampler2D MapaAO;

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

    // La dirección que horneaste, girada a la cara que se está dibujando.
    protected vec3 LeerNormal(vec3 n, vec3 punto, vec2 uv)
    {
        vec3 mapa = Tres(texture(MapaNormal, uv)) * 2f - new vec3(1f, 1f, 1f);
        vec3 puntoX = dFdx(punto);
        vec3 puntoY = dFdy(punto);
        vec2 uvX = dFdx(uv);
        vec2 uvY = dFdy(uv);
        vec3 ladoY = cross(puntoY, n);
        vec3 ladoX = cross(n, puntoX);
        vec3 t = ladoY * uvX.X + ladoX * uvY.X;
        vec3 b = ladoY * uvX.Y + ladoX * uvY.Y;
        float largo = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));
        float signo = sign(dot(puntoX, ladoY));
        vec3 inclinada = (t * mapa.X - b * mapa.Y) * (signo * Ajustes.Relieve / largo);
        return normalize(inclinada + n * mapa.Z);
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
        // 1. Las tres imágenes horneadas.
        vec3 pintura = Tres(texture(MapaColor, pixel.Uv));
        vec3 n = LeerNormal(normalize(pixel.Normal), pixel.Punto, pixel.Uv);
        float abierto = texture(MapaAO, pixel.Uv).X;
        float hueco = smoothstep(0.1f, 0.75f, 1f - abierto);

        // 2. El color separa los materiales: el latón tiene más verde que la madera.
        float laton = smoothstep(0.32f, 0.44f, pintura.Y);

        // 3. La veta de la madera: manchas muy largas, que siguen las tablas.
        vec3 estirado = new vec3(pixel.Punto.X * 1.5f, pixel.Punto.Y * 26f, pixel.Punto.Z * 1.5f);
        float veta = Manchas(estirado) * 0.6f + Manchas(estirado * 2.7f) * 0.4f;
        vec3 madera = pintura * pintura * (0.75f + veta * 1.5f);

        // 4. La suciedad se queda en los huecos.
        float limpio = 1f - (1f - abierto) * Ajustes.Suciedad;

        // 5. La luz normal: mate para la madera y un reflejo fuerte para el latón.
        vec3 luz = HaciaLaLuz();
        vec3 camara = HaciaLaCamara(pixel.Punto);
        vec3 medio = normalize(luz + camara);
        float suave = 0.3f + max(dot(n, luz), 0f) * 0.9f;
        float brillo = pow(max(dot(n, medio), 0f), 36f);
        float borde = pow(1f - max(dot(n, camara), 0f), 3f);
        vec3 deMadera = madera * suave + new vec3(1f, 0.9f, 0.8f) * (brillo * 0.12f);
        vec3 deLaton = new vec3(0.6f, 0.37f, 0.12f) * (suave * 0.75f) + new vec3(1f, 0.8f, 0.45f) * (brillo * 0.9f + borde * 0.25f);
        vec3 color = mix(deMadera, deLaton, laton) * limpio;

        // 6. La luz mágica sale del sol tallado y avanza. Cada punto se enciende según su distancia.
        vec3 sol = new vec3(0f, -0.217f, 0.63f);
        float distancia = length(pixel.Punto - sol);
        float ciclo = Saturar(sin(Datos.Time * 0.6f) * 0.75f + 0.5f);
        float avance = mix(Ajustes.Despertar, ciclo, step(0.5f, Ajustes.Automatico)) * 2.3f;
        float llegada = smoothstep(0f, 0.25f, avance - distancia);
        float frente = llegada * smoothstep(0.5f, 0f, avance - distancia);

        // 7. Solo se ve en los huecos, y late despacio.
        float latido = 0.8f + 0.2f * sin(Datos.Time * 2f - distancia * 6f);
        float magia = hueco * (llegada * latido + frente * 1.5f);

        // 8. Cerca de un hueco encendido, la madera también recibe un poco de luz.
        float cerca = (1f - abierto) * llegada * 0.35f;
        vec3 tono = Tres(Ajustes.ColorLuz);
        color = color + tono * (magia * 1.4f + cerca) + new vec3(1f, 1f, 1f) * (magia * magia * 0.3f);
        return new vec4(pow(color, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 1 | `hueco` es lo contrario de `abierto`. `smoothstep` quita los grises claros y deja solo lo hondo |
| 2 | La madera tiene 0.24 de verde y el latón 0.54. El corte está entre los dos |
| 3 | Multiplica la altura por 26 y el largo por 1.5. Las manchas salen muy estiradas, como la veta |
| 4 | Oscurece los rincones, donde nadie limpia |
| 5 | El latón refleja mucho más que la madera |
| 6 | `avance - distancia` es positivo donde la luz ya llegó. `frente` es una franja justo detrás del borde |
| 7 | Multiplicar por `hueco` deja la luz solo dentro del tallado |
| 8 | Usa el gris completo, sin recortar, para que la luz manche un poco la madera |

**¿De dónde sale `0f, -0.217f, 0.63f`?** Es el centro del sol dentro del visor. El visor centra el modelo y hace que su lado más largo mida 2. El cofre mide 0.6, así que todo crece 3.33 veces. El sol está 0.065 metros por debajo del centro, y `0.065 × 3.33` es 0.217. Hacia delante está a 0.189 metros, que son 0.63.

**¿Cómo llega cada imagen?** Por el nombre. `MapaNormal` contiene `norm`. `MapaAO` termina en `AO`, y el visor le da la imagen de los huecos. `MapaColor` recibe la de color.

### Míralo

1. Elige **Cofre** y arrastra `chest.glb`.
2. Mira debajo de **Model**: pone 60 triángulos. Abre **Mesh** para verlos y vuelve a **Shader**.
3. Baja `Relieve` y `Suciedad` a 0. Las tablas desaparecen y queda una caja pintada. Súbelos otra vez.
4. Lleva `Despertar` a 0 y súbelo despacio. Mira cómo la luz dobla la esquina y sigue por el lado.
5. Pon `Automatico` en 1 y gira el cofre.
6. Cambia `ColorLuz` a naranja. Parece que hay fuego dentro.

![El cofre se enciende en el Shader Viewer](../../assets/blender/es/see-chest.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| **No active image found** | El nodo de la imagen no está elegido, o el activo es otro objeto | Elige el nodo y haz clic en `Chest` antes de pulsar `A` |
| Faltan los remaches | Las líneas salen desde dentro de ellos | Sube **Extrusion** |
| La imagen sale toda morada | Falta **Selected to Active** | Marca la casilla y repite |
| No deja hornear | El detallado está oculto y no se puede elegir | Pulsa `Alt + H` y después `A` |
| El relieve se ve raro, con luces mal puestas | La imagen está en **sRGB** | Cámbiala a **Non-Color** |
| El horneado cayó en la imagen equivocada | Estaba elegido otro nodo | `Ctrl + Z`, elige el nodo y repite |
| El `.glb` tiene miles de triángulos | Salió también el detallado | Marca **Visible Objects** |

## Retos

1. Cambia el sol por una luna o por una letra. Solo tienes que modelar la pieza y repetir los tres horneados.
2. Hornea a 512 y compara. Mira las ranuras de cerca y decide si te bastaría.
3. Haz que la luz empiece en la tapa y baje. Cambia solo la cuenta de `distancia`.
4. Haz que el latón se enfríe: cuando pasa `frente`, que brille un momento.

## Archivos

- [chest-start.blend](/assets/blender/files/chest-start.blend): los dos cofres, sin hornear.
- [chest.blend](/assets/blender/files/chest.blend): el cofre terminado, con las tres imágenes dentro.
- [chest-normal.png](/assets/blender/files/chest-normal.png), [chest-ao.png](/assets/blender/files/chest-ao.png) y [chest-color.png](/assets/blender/files/chest-color.png): las tres imágenes.
- [chest.glb](/assets/blender/files/chest.glb): el modelo para el visor.

## Explícalo tú

Un amigo hornea una puerta con una aldaba que sobresale diez centímetros. De frente se ve perfecta. De lado, la aldaba desaparece. Explica por qué pasa y qué parte de la puerta tendría que modelar de verdad.
