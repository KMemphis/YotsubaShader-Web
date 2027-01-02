---
title: Imágenes y texturas que se repiten
summary: Pon madera de verdad en una mesa con tres imágenes, haz que la veta siga cada pieza, borra la costura de una foto y cubre la mesa de polvo con un shader.
order: 12
part: Fundamentos
---

**El problema:** una mesa de 1,4 metros necesita madera en todas sus caras. Si haces una imagen solo para ella, tiene que ser muy grande. Y la silla, la puerta y el suelo también son de madera. ¿Haces una imagen para cada cosa?

No. Haces una imagen de un metro de madera que se pueda repetir y la usas en todo. En este capítulo la pones en la mesa del capítulo 2, y un shader la llena de polvo y la limpia.

![La mesa con polvo, a medio limpiar](../../assets/blender/desk-wood-shader.jpg)

## Qué guarda una imagen

Una imagen guarda tres números en cada píxel: rojo, verde y azul. Casi siempre son un color, pero pueden ser cualquier otra cosa. La madera usa tres imágenes:

| Imagen | Qué guarda | Color Space |
| --- | --- | --- |
| `wood-color.png` | El color de la madera, sin luz ni sombras | sRGB |
| `wood-rough.png` | Cuánto brilla cada punto: negro brilla, blanco es mate | Non-Color |
| `wood-normal.png` | Hacia dónde se inclina cada punto | Non-Color |

**¿Por qué la tercera es morada?** Porque guarda una dirección. El rojo dice cuánto se inclina a los lados, el verde cuánto hacia arriba o abajo, y el azul cuánto mira hacia fuera. Un punto plano vale 0.5, 0.5 y 1, y ese color es morado claro. Se llama **mapa de normales**. La mesa no gana vértices, pero la luz cambia como si tuviera ranuras.

**¿Qué es Color Space?** Las imágenes de color se guardan con una curva, para que se vean bien en la pantalla. Blender tiene que quitar esa curva antes de calcular la luz. Si los números no son un color, no hay curva que quitar: se marcan como **Non-Color**. Si te equivocas, los valores cambian y el brillo sale mal.

**¿Por qué el color no lleva sombras?** Porque la sombra la pone la luz del juego. Si la imagen ya trae una sombra, seguirá ahí aunque muevas la luz.

## La madera en la mesa

Las tres imágenes se conectan con un complemento que ya viene en Blender. Actívalo una sola vez: **Edit**, **Preferences**, **Add-ons**, busca `Node Wrangler` y marca su casilla.

1. Descarga las tres imágenes y ponlas en la misma carpeta. Abre la mesa del capítulo 2.
2. En la pestaña de materiales, quita los materiales que haya con el botón **−**. Pulsa **New** y llámalo `Wood`.
3. Abre la pestaña **Shading**, arriba. Abajo está el material por dentro: cajas unidas con cables. Cada caja es un **nodo**.
4. Haz clic en el nodo **Principled BSDF**. Con el ratón sobre los nodos, pulsa `Ctrl + Shift + T`.
5. Haz clic en `wood-color.png`. Con `Ctrl` pulsado, haz clic en `wood-normal.png` y en `wood-rough.png`. Pulsa el botón azul de abajo.
6. Pulsa `Home` con el ratón sobre los nodos, para verlos todos.

![Las tres imágenes conectadas de una vez](../../assets/blender/clips/c12-nodes.mp4)

**¿Cómo supo dónde va cada una?** Por el nombre del archivo. Busca palabras como `color`, `rough` y `normal`. Por eso importa poner buenos nombres.

Los nodos se leen de izquierda a derecha:

| Nodo | Qué hace |
| --- | --- |
| Texture Coordinate | Da la UV de cada punto |
| Mapping | Puede mover, girar o agrandar esa UV |
| Image Texture | Lee la imagen en esa UV |
| Normal Map | Convierte el morado en una dirección |
| Principled BSDF | Junta todo y calcula la luz |

Un shader hace lo mismo con código. Recibe la UV, lee la imagen y calcula la luz.

## El tamaño real

La madera ya se ve, pero está mal. El tablero está estirado y en las patas no mide lo mismo. La imagen es de un metro de madera, así que queremos que **1 en la UV sea 1 metro en la mesa**.

Una UV puede pasar de 1. Cuando pasa, la imagen empieza otra vez. En una mesa de 1,4 metros, U irá de 0 a 1.4.

1. Abre **UV Editing**. Con el ratón sobre la mesa, pulsa `Z`, `2` y después `A`.
2. Busca `cube projection` con `F3`. Mira cada cara de frente y copia su forma en la imagen.
3. Abajo a la izquierda aparece un panel cerrado. Ábrelo y escribe `1` en **Cube Size**.

**¿Qué es Cube Size?** Los metros que ocupa la imagen entera. Blender había puesto 1.4, lo que mide la mesa.

**¿No importa que las caras se pisen en la imagen?** Aquí no. Todas usan la misma madera. Solo importa cuando cada cara necesita su propio dibujo, como la tapa del libro.

## La veta sigue la pieza

Las líneas de la madera se llaman veta. En una mesa de verdad, la veta va a lo largo de cada pieza: en el tablero, de lado a lado, y en las patas, de arriba abajo. Aquí las patas tienen la veta cruzada.

1. Pulsa `Alt + A` y `3`. Pon el ratón sobre una pata y pulsa `L`, que elige todo lo que está unido. Haz lo mismo en las otras tres.
2. Pon el ratón sobre la imagen. Pulsa `R`, escribe `90` y pulsa `Enter`.
3. Pulsa `G`, `Y`, escribe `0.05` y pulsa `Enter`. Así ninguna pata cae sobre la línea entre dos tablas.
4. Sal con `Tab` y gira alrededor de la mesa.

![La escala y la dirección de la veta](../../assets/blender/clips/c12-uv.mp4)

Este detalle casi nadie lo nombra, pero todos lo notan. Cuando la veta está cruzada, la mesa parece de plástico con un dibujo.

## Borrar la costura de una foto

Las imágenes de la mesa ya se repiten bien. Una foto normal no. El borde derecho no coincide con el izquierdo, y al repetirla se ve una línea. Esa línea es la **costura**.

¿Cómo arreglas un borde, si al pintar solo ves el centro? Mueve la imagen la mitad de su ancho y de su alto. Lo que era borde queda en el centro, y los bordes nuevos ya coinciden, porque antes eran vecinos.

Abre `wood-seam-start.blend`. Es un plano con una foto de madera.

1. Abre **UV Editing**. Pon el ratón sobre la imagen y pulsa `A`, `S`, `2` y `Enter`. Con el ratón sobre el plano, pulsa `Tab`. La foto se repite dos veces y se ven las costuras.
2. Vuelve a entrar con `Tab`. Sobre la imagen, pulsa `A`, `S`, `0.5` y `Enter`.
3. Pulsa `G`, escribe `0.5`, pulsa `Tab`, escribe `0.5` y pulsa `Enter`. Las costuras forman una cruz en el centro del plano.
4. Abre **Texture Paint**. Pulsa `Z` y `2` con el ratón sobre el plano.
5. Elige la herramienta **Clone** (clonar), la del sello. Haz `Ctrl` y clic en una zona limpia: de ahí va a copiar. Después pinta sobre la costura horizontal.
6. Elige **Smear** (arrastrar), la del dedo. En la costura vertical, haz trazos cortos hacia los lados, siguiendo la veta.
7. Vuelve a **UV Editing** y repite el paso 1 para comprobarlo.

![Una foto que ya se puede repetir](../../assets/blender/clips/c12-seam.mp4)

**¿Por qué dos herramientas?** Clonar copia un trozo de otra parte. Va bien a lo largo de la veta. Si clonas de arriba abajo, cortas las líneas de la madera otra vez. Arrastrar las une.

**¿Cómo la guardo?** En el menú **Image**, elige **Save As**. Lo que pintas solo está en la memoria hasta que lo guardas. Un asterisco junto a **Image** te avisa.

**¿Basta con que no haya costura?** No. Si hay un nudo muy oscuro, lo verás una y otra vez, y el ojo encuentra la repetición. Una buena imagen para repetir no tiene nada que llame la atención.

## Exportar con imágenes

1. Busca `pack resources` con `F3` y guarda. Las imágenes quedan dentro del `.blend`, y no se pierden si cambias de carpeta.
2. Exporta la mesa como `desk-wood.glb`, igual que en el capítulo 5.

El `.glb` lleva las imágenes dentro. Junta la rugosidad y el metal en una sola: el verde es la rugosidad y el azul es el metal. Por eso el shader leerá `.Y`, el segundo número.

El archivo pesa 1,6 MB, y la mesa son 60 triángulos. Casi todo son las imágenes. Por eso conviene que muchos objetos usen las mismas.

## Con shaders: el polvo y el paño

**¿Qué quiero ver?** Una mesa olvidada, con polvo encima. Un paño pasa y la madera vuelve a brillar.

- **¿Dónde se posa el polvo?** En lo que mira hacia arriba. La normal lo dice: su Y vale 1 en el tablero y 0 en las patas.
- **¿Dónde se junta antes?** En las ranuras. Son la parte oscura de la imagen de color.
- **¿Qué cambia el polvo?** Las tres cosas que guardan las imágenes. Tapa el color, quita el brillo y llena el relieve.
- **¿Cómo pasa el paño?** Cada punto tiene su turno, como en el libro. Son cuatro pasadas: una va a la derecha y la siguiente vuelve.

Crea `Polvo.cs`:

```csharp title="Polvo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesPolvo
{
    public float Cantidad;     // ui: 0..1 default 0.75
    public float Limpio;       // ui: 0..1 default 0.6
    public float Automatico;   // ui: 0..1 default 1
    public float Relieve;      // ui: 0..2 default 1
    public vec4 ColorPolvo;    // ui: color default 0.46,0.42,0.36
}

public class Polvo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPolvo Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaColor;

    [layout(0, 3)]
    protected sampler2D MetalRugoso;

    [layout(0, 4)]
    protected sampler2D MapaNormal;

    protected static float Azar(vec2 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f) * 4375.5f);
    }

    // Manchas suaves: un número al azar en cada esquina y una mezcla entre las cuatro.
    protected static float Manchas(vec2 p)
    {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 s = f * f * (new vec2(3f, 3f) - f * 2f);
        float abajo = mix(Azar(i), Azar(i + new vec2(1f, 0f)), s.X);
        float arriba = mix(Azar(i + new vec2(0f, 1f)), Azar(i + new vec2(1f, 1f)), s.X);
        return mix(abajo, arriba, s.Y);
    }

    // La dirección de la superficie con el relieve de la imagen.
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
        // 1. Las tres imágenes que vienen dentro del modelo.
        vec3 plana = normalize(pixel.Normal);
        vec3 madera = Tres(texture(MapaColor, pixel.Uv));
        float rugoso = texture(MetalRugoso, pixel.Uv).Y;
        vec3 veta = LeerNormal(plana, pixel.Punto, pixel.Uv);

        // 2. Dónde puede quedarse el polvo: en lo que mira hacia arriba.
        float arriba = smoothstep(0.5f, 0.9f, plana.Y);

        // 3. Dónde se junta antes: en lo oscuro, que son las ranuras, y en algunas manchas.
        float gris = dot(madera, new vec3(0.33f, 0.34f, 0.33f));
        float ranura = smoothstep(0.3f, 0.05f, gris);
        vec2 mesa = new vec2(pixel.Punto.X, pixel.Punto.Z);
        float mancha = Manchas(mesa * 5f) * 0.65f + Manchas(mesa * 23f) * 0.35f;
        float antes = ranura * 0.55f + mancha * 0.45f;

        // 4. El paño: cuatro pasadas, una hacia la derecha y la siguiente hacia la izquierda.
        float pasada = Saturar(mesa.Y + 0.5f) * 3.999f;
        float fila = floor(pasada);
        float vuelta = step(0.5f, fract(fila * 0.5f));
        float ancho = Saturar(mesa.X * 0.5f + 0.5f);
        float camino = mix(ancho, 1f - ancho, vuelta);
        float turno = (fila + camino) * 0.25f;
        float ciclo = Saturar(fract(Datos.Time * 0.06f) * 1.5f - 0.15f);
        float avance = mix(Ajustes.Limpio, ciclo, step(0.5f, Ajustes.Automatico)) * 1.02f;
        float limpio = smoothstep(0f, 0.012f, avance - turno);
        float borde = smoothstep(0.1f, 0.02f, min(fract(pasada), 1f - fract(pasada)));
        float quitado = limpio * (1f - borde * 0.35f * mancha);

        // 5. Cuánto polvo hay en este punto, de 0 a 1.
        float capa = smoothstep(0f, 0.6f, Ajustes.Cantidad * 1.45f - (1f - antes));
        float polvo = capa * arriba * (1f - quitado);

        // 6. El polvo cambia las tres cosas: el color, el brillo y el relieve.
        vec3 tono = madera * (madera + new vec3(0.25f, 0.25f, 0.25f));
        vec3 color = mix(tono, Tres(Ajustes.ColorPolvo), polvo * 0.75f);
        float brillo = (1f - rugoso) * (1f - polvo);
        vec3 n = normalize(mix(veta, plana, polvo * 0.8f));

        // 7. La luz: una parte mate y el reflejo de una ventana, que depende del brillo.
        float mate = 0.25f + max(dot(n, HaciaLaLuz()), 0f) * 0.95f;
        vec3 ventana = normalize(new vec3(-0.9f, 0.7f, -0.8f));
        vec3 medio = normalize(ventana + HaciaLaCamara(pixel.Punto));
        float reflejo = pow(max(dot(n, medio), 0f), 30f + brillo * 160f) * brillo;
        vec3 final = color * mate + new vec3(0.75f, 0.85f, 1f) * (reflejo * 0.8f);
        return new vec4(pow(final, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 1 | `texture` lee una imagen en una UV. `LeerNormal` inclina la normal con la imagen morada |
| 2 | Con Y menor que 0.5 no hay polvo. Con más de 0.9, todo el que pueda haber |
| 3 | `antes` es mayor en las ranuras y en algunas manchas, para que no quede igual en todas partes |
| 4 | `vuelta` vale 0 o 1. Con `mix`, las pasadas impares van al revés |
| 5 | Al subir `Cantidad`, primero se llenan los sitios con `antes` alto |
| 6 | El mismo número, `polvo`, cambia el color, el brillo y la normal |
| 7 | Sin brillo no hay reflejo. Por eso la ventana solo se ve donde está limpio |

**¿Cómo encuentra el visor las imágenes?** Por el nombre de la variable. Si contiene `normal`, pone el mapa de normales. Si contiene `metal` o `rough`, la rugosidad. Las demás reciben el color.

### Míralo

1. Elige **Polvo** y arrastra `desk-wood.glb`. El paño empieza a limpiar.
2. Baja `Automatico` a 0 y `Limpio` a 0. Mueve `Cantidad` de 0 a 1 y fíjate en qué se llena primero.
3. Sube `Limpio` poco a poco. Sigue el camino del paño.
4. Mueve `Relieve` a 0. La madera queda lisa. Súbelo a 2.
5. Gira la mesa y mira el reflejo de la ventana.
6. Cambia `ColorPolvo`. Con blanco parece harina, y con gris oscuro parece ceniza.

![El polvo en el Shader Viewer](../../assets/blender/es/see-dust.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La mesa sale de color rosa | Blender no encuentra la imagen | Búscala con **File**, **External Data**, **Find Missing Files** |
| `Ctrl + Shift + T` no hace nada | **Node Wrangler** está apagado, o el nodo no está elegido | Actívalo y haz clic en **Principled BSDF** |
| El relieve se ve raro o muy fuerte | El mapa de normales está en **sRGB** | Cambia **Color Space** a **Non-Color** |
| Los bultos parecen huecos | El verde de la imagen va al revés | Usa la versión **OpenGL** de la imagen, no la **DirectX** |
| Se nota la repetición | Hay algo que llama la atención | Bórralo con **Clone** |
| Lo que pinté desapareció | No guardaste la imagen | **Image**, **Save** antes de cerrar |

## Retos

1. Pon la misma madera en el marco y las patas del sillón del capítulo 8. Haz que la veta siga cada pieza.
2. Cambia el shader para que el polvo vuelva a caer poco a poco después de limpiar.
3. Haz que el paño deje una zona circular limpia en el centro, como si hubiera estado ahí un plato.
4. Haz una foto de una pared o de un suelo, córtala en cuadrado y borra sus costuras.

## Archivos

- [wood-color.png](/assets/blender/files/wood-color.png), [wood-rough.png](/assets/blender/files/wood-rough.png) y [wood-normal.png](/assets/blender/files/wood-normal.png): un metro de madera.
- [desk.blend](/assets/blender/files/desk.blend): la mesa del capítulo 2.
- [desk-wood.blend](/assets/blender/files/desk-wood.blend): la mesa con su madera.
- [desk-wood.glb](/assets/blender/files/desk-wood.glb): el modelo exportado, con las imágenes dentro.
- [wood-seam-start.blend](/assets/blender/files/wood-seam-start.blend): la foto con costuras.
- [wood-seam.blend](/assets/blender/files/wood-seam.blend): la foto que ya se repite.

## Explícalo tú

Un amigo pone una foto de ladrillos en una pared de diez metros. Se ven líneas cada metro, los ladrillos son enormes y la pared brilla como el plástico. Explica las tres causas y qué cambias en cada una.
