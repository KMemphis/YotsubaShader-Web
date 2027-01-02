---
title: "Proyecto: un estudio amueblado"
summary: Junta todo lo que has hecho en una habitación, dale una sola imagen de color y otra de sombras, y haz que el sol enseñe el polvo y que un libro se escriba solo.
order: 16
part: Fundamentos
---

**El problema:** tienes un farol, un telescopio, un sillón, un reloj, un globo, un cofre y varios libros. Cada uno está en su archivo, con sus materiales. Sueltos no cuentan nada. Y si los llevas así a un juego, son más de cien objetos y más de diez materiales para una sola habitación.

En este proyecto haces la habitación, traes las piezas y las conviertes en un solo modelo con un solo material. Después le pones luz, polvo y escritura con un shader.

![El estudio terminado](../../assets/blender/study-final.jpg)

Necesitas las piezas de los capítulos anteriores. Si te falta alguna, está al final, en **Archivos**. Guárdalas todas en una misma carpeta.

## Antes de empezar: ¿quién vive aquí?

Una habitación con muebles puestos al azar parece una tienda. Antes de modelar, contesta tres preguntas.

| Pregunta | Respuesta aquí | Qué cambia |
| --- | --- | --- |
| ¿Quién la usa? | Alguien que estudia las estrellas | Telescopio, mapa del cielo, globo |
| ¿Qué estaba haciendo? | Escribía de noche y salió un momento | Libro abierto, farol en la mesa |
| ¿Dónde mira quien entra? | A la mesa, que recibe el sol | La ventana apunta hacia allí |

**¿Por qué solo dos paredes?** Porque es un decorado que se mira desde fuera. En un juego donde se entra en la habitación harías las cuatro y el techo. Eso llega en el capítulo 19.

Todo está en metros de verdad. Una puerta mide 2 metros, una mesa 0.75 y un asiento 0.45. Si respetas eso, las piezas que hiciste hace diez capítulos encajan sin tocarlas.

## El suelo y las paredes

1. Empieza con un archivo nuevo y borra lo que trae.
2. Añade un `mesh cube` y dale el tamaño de un tablón: `4`, `0.336`, `0.08`. Ponlo en `0`, `-1.53`, `-0.04`. Aplica la escala y llámalo `Floor`.
3. Ponle un **Bevel** de `0.006` con `2` segmentos.
4. Añade un **Array** con **Count** en `10` y **Offset** en `0`, `0.34`, `0`.
5. Añade otros dos cubos para las paredes. Mira sus medidas en la tabla.

![Los tablones y las dos paredes](../../assets/blender/clips/c16-floor.mp4)

| Nombre | Tamaño | Posición |
| --- | --- | --- |
| `WallLeft` | `0.15`, `3.4`, `2.8` | `-2.075`, `0`, `1.4` |
| `WallBack` | `4.15`, `0.15`, `2.8` | `-0.075`, `1.775`, `1.4` |

**¿Por qué el tablón mide 0.336 y se repite cada 0.34?** Porque los 4 milímetros que faltan son la ranura entre dos tablones. Una línea oscura muy fina basta para que se lea como madera.

**¿Por qué el suelo está a -0.04?** Porque mide 0.08 de alto y el centro queda en medio. Así, la parte de arriba queda en 0. Todo lo que pongas con altura 0 estará apoyado.

## La ventana

1. Añade un cubo de `0.5`, `1.2`, `1.4` en `-2.075`, `-0.1`, `1.6`. Llámalo `Cut`. Atraviesa la pared.
2. Elige `WallLeft` y ponle un **Boolean**. Con el cuentagotas, haz clic en `Cut`.
3. Elige `Cut` y pulsa `H` para esconderlo. Aparece el hueco.
4. Busca `mesh plane`. Salen dos resultados: baja al segundo y pulsa `Enter`.
5. Dale `1.4` por `1.2`, ponlo en `-2.05`, `-0.1`, `1.6` y gíralo `0`, `90`, `0`. Aplica la escala y llámalo `Window`.
6. Entra con `Tab`. Con `Ctrl + R`, añade un corte en vertical y dos en horizontal.
7. Sal y ponle un **Wireframe**, con **Thickness** en `0.06`. Marca **Boundary**.

![El hueco y el marco de la ventana](../../assets/blender/clips/c16-window.mp4)

**¿Por qué Wireframe?** Convierte cada arista en un listón. El marco sale con seis caras dibujadas, y si mañana quieres tres cristales por fila, añades un corte y ya está.

Faltan los remates. Una pared que toca el suelo sin nada en medio parece de papel. Añade estos cinco cubos, con un **Bevel** de `0.008`:

| Nombre | Tamaño | Posición |
| --- | --- | --- |
| `Sill`, repisa | `0.26`, `1.36`, `0.05` | `-2.03`, `-0.1`, `0.875` |
| `SkirtBack`, rodapié | `4`, `0.03`, `0.16` | `0`, `1.685`, `0.08` |
| `SkirtLeft`, rodapié | `0.03`, `3.4`, `0.16` | `-1.985`, `0`, `0.08` |
| `BeamBack`, viga | `4.15`, `0.1`, `0.14` | `-0.075`, `1.65`, `2.73` |
| `BeamLeft`, viga | `0.1`, `3.4`, `0.14` | `-1.95`, `0`, `2.73` |

## Una sola imagen de color

**¿Por qué una imagen para toda la habitación?** Cada vez que el juego cambia de material, tiene que parar y preparar el siguiente. Con diez materiales, para diez veces. Con uno solo, y todo unido, dibuja toda la habitación de una vez.

Una imagen compartida por muchas piezas se llama **atlas**. Descarga [study-atlas.png](/assets/blender/files/study-atlas.png).

![El atlas: cuatro filas de colores, el cofre y el mapa](../../assets/blender/study-atlas-map.jpg)

La mitad de arriba son cuadrados de un solo color. Abajo están las dos imágenes que ya pintaste: el cofre y el mapa del globo.

| Fila | Qué guarda |
| --- | --- |
| Primera | Maderas |
| Segunda | Metales |
| Tercera | Telas, pared y papel |
| Cuarta | Cosas que dan luz |

El orden importa. Más adelante, el shader sabrá de qué está hecha cada cosa con solo mirar la fila.

1. Elige el suelo. Crea un material llamado `Study`.
2. En el punto de **Base Color**, elige **Image Texture**. Pulsa **Open** y busca el atlas.
3. Ve a **UV Editing**. Con todo elegido, haz `Shift + clic derecho` en el cuadrado de madera clara, el tercero de la primera fila. El cursor se pone ahí.
4. Pulsa `Shift + S` y después `8`, **Selected to Cursor**. Todas las caras caen en ese punto.
5. Elige las paredes y, al final, el suelo. Pulsa `Ctrl + L` y **Link Materials**. Ya comparten el material.
6. Con las dos paredes en modo edición, llévalas al color de pared, el quinto de la tercera fila.

![El color del suelo y de las paredes](../../assets/blender/clips/c16-atlas.mp4)

**¿Se puede poner todo el UV en un punto?** Sí, si quieres un color liso. El punto cae en medio del cuadrado, así que nunca se mezcla con el de al lado. Lo que no puede tener es dibujo. La veta de la madera la pondrá el shader.

Haz lo mismo con los remates: `Ctrl + L` con el material, y el color oscuro, el segundo de la primera fila. Haz visible `Cut` un momento con el ojo de la lista, y dale también el material y el color de la pared. El interior del hueco sale de él.

## La librería

1. Añade un cubo de `0.04`, `0.32`, `2.1` en `0.57`, `1.53`, `1.05`. Es el lado, `Side`.
2. Ponle un **Array** de `2` con **Offset** `1.26`, `0`, `0`.
3. Añade el estante: `1.24`, `0.3`, `0.03` en `1.2`, `1.53`, `0.1`. Llámalo `Shelf`.
4. Ponle un **Array** de `6` con **Offset** `0`, `0`, `0.38`.

![Los lados y los estantes](../../assets/blender/clips/c16-case.mp4)

Añade el fondo, la cornisa y la base. Pon los lados, la cornisa y la base en madera oscura. Pon los estantes y el fondo en la primera madera.

| Nombre | Tamaño | Posición |
| --- | --- | --- |
| `CaseBack` | `1.26`, `0.02`, `2.1` | `1.2`, `1.68`, `1.05` |
| `Cornice` | `1.4`, `0.37`, `0.07` | `1.2`, `1.52`, `2.13` |
| `Foot` | `1.34`, `0.3`, `0.085` | `1.2`, `1.53`, `0.0425` |

## Traer una pieza de otro archivo

**Append** (añadir) copia algo de otro `.blend` al tuyo. La copia es tuya: si la cambias, el original no se entera.

1. Pulsa `F3` y busca `append`.
2. Entra en `book.blend` con doble clic. Un `.blend` se abre como una carpeta.
3. Entra en `Object`, elige `Book` y pulsa **Append**.
4. Haz clic en el libro. Viene elegido, pero todavía no es el objeto activo, y los números que escribas irían a otro.
5. Ponlo de pie, con giro `90`, `0`, `90`, en `0.61`, `1.5`, `0.225`.
6. Duplícalo con `Shift + D`, ponlo al lado y cambia su escala: `1`, `1.1`, `1.3`.

![Un libro que viene de otro archivo](../../assets/blender/clips/c16-book.mp4)

Haz una fila de 14 libros. Cambia el alto entre 0.85 y 1.25 y el grosor entre 0.7 y 1.3. Haz seis con colores distintos, enlaza el material `Study` y lleva cada uno a su cuadrado. Los otros ocho son copias de esos seis con `Alt + D`.

Ahora llena los estantes:

1. En la lista de objetos, busca `book`. Pon el ratón encima y pulsa `A`. Quedan elegidos todos.
2. Con el ratón en la vista, pulsa `Alt + D`, `X`, `0.607` y `Enter`. Ya hay dos filas.
3. Repite con `Z` y un múltiplo de `0.38`, que es la distancia entre estantes.

![Los estantes se llenan](../../assets/blender/clips/c16-rows.mp4)

**¿Por qué Alt + D y no Shift + D?** Porque `Alt + D` no copia la malla: la comparte. Hay 98 libros y solo 6 mallas. El archivo pesa menos, y si arreglas una, se arreglan todas las copias.

**¿No se nota que se repiten?** Si dejas huecos, no. Deja un estante a medias para el reloj. Una librería llena del todo parece un dibujo pegado.

## Traer un mueble entero

El sillón son tres objetos. Si los traes uno a uno, hay que mover los tres. Trae su colección.

1. Busca `append` y entra en `armchair.blend`.
2. Entra en `Collection` y elige `Collection`.
3. A la derecha, marca **Instance Collections** (colecciones como una sola pieza).
4. Pulsa **Append**. Haz clic en el sillón y llámalo `Armchair`.
5. Ponlo en `1`, `-0.3`, `0.02` y gíralo `-42` en Z.

![El sillón entra como una sola pieza](../../assets/blender/clips/c16-chair.mp4)

Trae así las demás piezas:

| Archivo | Posición | Giro en Z |
| --- | --- | --- |
| `desk-wood` | `-0.35`, `1.3`, `0` | `0` |
| `globe` | `-0.83`, `1.36`, `0.75` | `-30` |
| `open-book-final` | `-0.3`, `1.14`, `0.75` | `6` |
| `writing-set-final` | `-0.02`, `1.42`, `0.75` | `-8` |
| `lantern-colors` | `0.24`, `1.18`, `0.75` | `20` |
| `clock-final` | `1.52`, `1.5`, `0.878` | `0` |
| `telescope-final` | `-1.2`, `-0.5`, `0` | `190` |
| `hanging-lantern-final` | `-1.63`, `1`, `1.5` | `0` |

El cofre es distinto. Su archivo guarda también las piezas con las que lo horneaste, y no las quieres. Trae solo el objeto `Chest`, como el libro. Ponlo en `-1.55`, `1.36`, `0.315` con giro `8`. Está a 0.315 porque su punto de origen no está en el fondo.

Quedan tres detalles que puedes hacer sin ayuda:

- **La alfombra:** cuatro cilindros muy bajos en `0.45`, `-0.45`. Radios de `1.1`, `1`, `0.95` y `0.35`. Cada uno es dos milímetros más alto que el anterior, para que se vean los cuatro colores.
- **El mapa del cielo:** dos cajas en la pared, encima de la mesa. El marco mide `1.1`, `0.04`, `0.78`, en `-0.35`, `1.685`, `1.78`. La tela mide `1.02`, `0.05`, `0.7`, en `-0.35`, `1.682`, `1.78`, y es azul.
- **Tres libros en el suelo**, al lado del sillón, cada uno con otro giro. Son lo que dice que alguien vive aquí.

## De piezas a objetos

Gira la vista y míralo todo antes de seguir. Mover un mueble ahora es fácil. Cuando todo sea un solo objeto, no.

1. Pulsa `A` para elegirlo todo.
2. Busca `make instances real`. Cada pieza se abre en sus objetos.

![Las piezas pasan a ser objetos](../../assets/blender/clips/c16-real.mp4)

Ahora hay que llevar cada objeto al atlas. Empieza por el globo, que tiene tres materiales:

1. Elígelo, entra con `Tab` y pulsa `A`.
2. Pulsa `P` y elige **By Material** (por material). Se separa en tres objetos.
3. Llama `GlobeBrass` y `GlobeWood` a los dos que no tienen mapa.
4. Enlaza el material `Study` con la bola del mapa.
5. En **UV Editing**, pulsa `Shift + S`, `1`, para llevar el cursor a la esquina de abajo. Pulsa `.` y `6`, para escalar desde el cursor.
6. Pulsa `S`, `0.5`, `Enter`. Después `G`, `X`, `0.5`, `Enter`.

![El mapa del globo va a su cuarto de la imagen](../../assets/blender/clips/c16-globe.mp4)

**¿Por qué la mitad y mover medio?** Porque el mapa ocupaba la imagen entera, de 0 a 1. En el atlas ocupa de 0.5 a 1 a lo ancho. El cofre solo necesita la mitad: ya está en la esquina.

Lo demás son colores lisos. Hazlos por grupos, no uno a uno:

1. En la lista, busca `brass`. Pulsa `A` con el ratón encima: se eligen las cuatro piezas de latón.
2. En la vista, haz `Shift + clic` en el suelo y enlaza el material.
3. Vuelve a elegir solo el latón desde la lista, y abre **UV Editing**.
4. Pulsa `A`, después `U` y **Reset**. Lleva todo al primer cuadrado de la segunda fila.

![Todo el latón de una vez](../../assets/blender/clips/c16-brass.mp4)

**¿Para qué sirve Reset?** Alguna pieza no tenía UV. Con **Reset** todas tienen uno, y así `Shift + S` funciona en todas.

Repite con cada grupo:

| Busca | Color | Fila y cuadrado |
| --- | --- | --- |
| `metal`, `iron`, `wick`, `hour`, `minute`, `marks` | Hierro | 2, 2 |
| `legs`, `pen`, `GlobeWood` y la madera del reloj | Madera oscura | 1, 2 |
| `desk` y la madera del telescopio | Madera | 1, 1 |
| `fabric` | Verde | 3, 1 |
| `cushion` | Rojo | 3, 2 |
| `bottle` | Azul | 3, 3 |
| `candle`, `dial`, `rope` | Crema | 3, 4 |
| `marble` | Pared | 3, 5 |
| `openbook` | Papel | 3, 6 |
| `flame` y el cristal de los faroles | Llama | 4, 1 |
| El cristal del telescopio | Azul claro | 4, 2 |

## Un solo objeto

1. Pulsa `A`. Haz `Shift + clic` en el suelo, para que sea el activo.
2. Busca `convert mesh`. Los modificadores de todos se aplican a la vez.
3. Pulsa `Ctrl + J` para unirlos. Llámalo `Study`.
4. Quedan las cruces vacías que movían los muebles. Haz clic en el estudio, pulsa `Ctrl + I` para invertir la selección y bórralas. Borra también `Cut` desde la lista.
5. En la pestaña de la malla, abre **UV Maps**. Pulsa **+** y, con `Ctrl + clic`, llama al nuevo `Shadows`.
6. Entra con `Tab`, pulsa `A` y busca `smart uv project`. Pon **Island Margin** en `0.0015` y acepta.

![Todo en un objeto, con dos UV](../../assets/blender/clips/c16-join.mp4)

**¿Por qué dos UV?** Porque hacen trabajos contrarios. El primero junta mil caras en un mismo cuadrado de color, y eso está bien. El segundo guarda sombras, y cada trozo de la habitación tiene la suya. Ahí, dos caras no pueden compartir sitio.

Guarda el archivo con otro nombre antes de unir. Si un día quieres mover el sillón, lo necesitas separado.

## Las sombras de la habitación

Es el mismo horneado del capítulo 14, con dos cambios: la imagen es para todos los muebles y usa el segundo UV.

1. En **Shading**, añade un **Image Texture** y crea `study-shadows`, de `2048` por `2048`. Ponla en **Non-Color**.
2. Añade un nodo `uv map`. Quita **From Instancer** si está marcado y elige `Shadows`. Únelo a **Vector**.
3. Haz clic en el nodo de la imagen. Blender hornea en la que esté elegida.
4. En la pestaña de render, elige **Cycles**, con **Max Samples** en `64`.
5. En **Bake**, elige **Ambient Occlusion** y pulsa **Bake**. Tarda alrededor de medio minuto.

![El horneado de las sombras](../../assets/blender/clips/c16-bake.mp4)

Empaqueta la imagen con `pack resources`. Si cierras sin hacerlo, la pierdes.

Por último, añade el nodo `gltf material output` y une el color de las sombras a **Occlusion**.

![Las sombras salen en el archivo](../../assets/blender/clips/c16-gltf.mp4)

Exporta `study.glb`, como siempre.

![Sin sombras horneadas y con ellas](../../assets/blender/study-shadows-compare.jpg)

Mira debajo de la mesa, entre los libros y detrás del cofre. Sin esas sombras, los muebles parecen flotar.

## Con shaders: polvo en la luz y un libro que se escribe

**¿Qué quiero ver?** Una franja de sol que cruza la habitación, con polvo dentro. Y tinta azul que aparece en el libro y en el mapa.

- **¿Qué es un rayo de luz en el aire?** El aire no se ve. Se ve el polvo que recibe sol. Si entre tu ojo y la pared hay mucho aire con sol, ves la franja.
- **¿Cómo lo cuento?** Desde el punto que se dibuja, camino hacia la cámara en 32 pasos. En cada paso pregunto: ¿aquí entra el sol? Si entra, sumo un poco.
- **¿Quién contesta a esa pregunta?** La función `PorLaVentana` del capítulo anterior. Sirve igual para la pared que para el aire.
- **¿Y las motas?** Divido el aire en cajas de 6 centésimas. En cada caja pongo una mota en un sitio al azar. Si la línea de mi mirada pasa cerca, brilla.
- **¿Cómo escribo sin una imagen de letras?** Divido la hoja en casillas. Cada casilla elige dos trazos al azar. De lejos parecen letras.
- **¿Cómo aparece poco a poco?** Cada casilla tiene un turno, de 0 a 1, en el orden en que se lee. Se ve si su turno ya ha pasado.

Crea `Estudio.cs`:

```csharp title="Estudio.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesEstudio
{
    public float Hora;         // ui: 0..1 default 0.35
    public float Sol;          // ui: 0..2 default 1
    public float Polvo;        // ui: 0..2 default 1
    public float Farol;        // ui: 0..2 default 1
    public float Cielo;        // ui: 0..2 default 1
    public float Sombras;      // ui: 0..1 default 1
    public float Escritura;    // ui: 0..1 default 1
}

// Lo mismo que Vertice, más el segundo UV.
public struct VerticeSala
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec2 Uv1;
}

public struct PixelSala
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec2 UvSombras;
}

public struct PixelSalaIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec2 UvSombras;
}

public class Estudio : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesEstudio Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaColor;

    [layout(0, 3)]
    protected sampler2D MapaAO;

    protected static float Azar(vec3 p)
    {
        vec3 q = fract(p * 0.1031f);
        q = q + new vec3(1f, 1f, 1f) * dot(q, new vec3(q.Y + 33.33f, q.Z + 33.33f, q.X + 33.33f));
        return fract((q.X + q.Y) * q.Z);
    }

    // De metros de Blender a unidades del visor: centro de la sala y escala 0.4808.
    protected static vec3 DeBlender(float x, float y, float z)
    {
        return new vec3(x + 0.08f, z - 1.36f, 0.075f - y) * 0.4808f;
    }

    // 1 donde entra el sol por la ventana y 0 donde hay pared o un listón.
    protected static float PorLaVentana(vec3 punto, vec3 haciaSol, float borde)
    {
        vec3 centro = DeBlender(-2.05f, -0.1f, 1.6f);
        vec3 choque = punto + haciaSol * ((centro.X - punto.X) / haciaSol.X);
        float ancho = (choque.Z - centro.Z) / 0.288f;
        float alto = (choque.Y - centro.Y) / 0.337f;
        float vertical = smoothstep(0.035f - borde, 0.035f + borde, abs(ancho));
        float horizontal = smoothstep(0.05f - borde, 0.05f + borde, abs(fract(alto * 1.5f) - 0.5f));
        float dentro = 1f - smoothstep(0.94f - borde, 0.94f + borde, max(abs(ancho), abs(alto)));
        return vertical * horizontal * dentro;
    }

    // La luz de un farol en este punto: más débil cuanto más lejos.
    protected static float Alcance(vec3 punto, vec3 n, vec3 farol)
    {
        vec3 lejos = farol - punto;
        float distancia = length(lejos);
        float mira = dot(n, lejos / distancia) * 0.7f + 0.3f;
        return max(mira, 0f) * 0.02f / (distancia * distancia + 0.02f);
    }

    // Renglones de letras: 1 en el trazo. Cada casilla elige su letra al azar.
    protected static float Letras(vec2 hoja, float escrito)
    {
        vec2 casilla = new vec2(floor(hoja.X), floor(hoja.Y));
        vec2 dentro = hoja - casilla;
        float a = Azar(new vec3(casilla.X, casilla.Y, 3f));
        float b = Azar(new vec3(casilla.X, casilla.Y, 8f));
        float palo = step(abs(dentro.X - 0.25f - a * 0.3f), 0.13f) * step(abs(dentro.Y - 0.5f), 0.3f);
        float raya = step(abs(dentro.Y - 0.3f - b * 0.4f), 0.1f) * step(abs(dentro.X - 0.45f), 0.35f);
        float hueco = step(0.16f, Azar(new vec3(casilla.X, casilla.Y, 5f)));
        float derecha = step(0f, casilla.X);
        float turno = (derecha * 8f + casilla.Y + (casilla.X + 9f - derecha * 9f) / 9f) / 17f;
        return max(palo, raya) * hueco * step(turno, escrito);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelSala Vertex(VerticeSala vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);

        PixelSala pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.UvSombras = vertice.Uv1;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelSalaIn pixel)
    {
        // 1. La pintura sale de la imagen común. El cuadrado dice también qué material es.
        vec3 pintura = Tres(texture(MapaColor, pixel.Uv));
        pintura = pintura * pintura;
        float paleta = step(pixel.Uv.Y, 0.5f);
        float fila = floor(pixel.Uv.Y * 8f);
        float columna = floor(pixel.Uv.X * 8f);
        float madera = paleta * step(fila, 0.5f);
        float metal = paleta * step(abs(fila - 1f), 0.5f);
        float luz = paleta * step(abs(fila - 3f), 0.5f);
        float papel = paleta * step(abs(fila - 2f), 0.5f) * step(abs(columna - 5f), 0.5f);

        vec3 punto = pixel.Punto;
        vec3 n = normalize(pixel.Normal);
        vec3 camara = HaciaLaCamara(punto);
        float abierto = mix(1f, texture(MapaAO, pixel.UvSombras).X, Ajustes.Sombras);

        // 2. La veta de la madera, dibujada con ruido estirado.
        float veta = sin(punto.Y * 190f + punto.Z * 160f + sin(punto.X * 21f) * 2.5f + sin(punto.X * 57f + punto.Z * 40f));
        pintura = pintura * (1f + veta * 0.1f * madera);

        // 3. El sol por la ventana.
        vec3 haciaSol = normalize(new vec3(-0.67f, mix(0.32f, 0.78f, Ajustes.Hora), 0.42f));
        vec3 colorSol = mix(new vec3(1f, 0.38f, 0.12f), new vec3(1f, 0.85f, 0.64f), Ajustes.Hora) * Ajustes.Sol;
        float deSol = max(dot(n, haciaSol), 0f) * PorLaVentana(punto, haciaSol, 0.04f) * (abierto * 0.4f + 0.6f);
        vec3 recibe = colorSol * (deSol * 3.4f);

        // 4. El cielo llega de todas partes, menos a los huecos.
        float arriba = n.Y * 0.3f + 0.7f;
        recibe = recibe + new vec3(0.24f, 0.33f, 0.58f) * (arriba * abierto * Ajustes.Cielo * 0.75f);

        // 5. Los dos faroles.
        float llama = Ajustes.Farol * (1f + 0.05f * sin(Datos.Time * 9f) + 0.04f * sin(Datos.Time * 23f));
        vec3 mesa = DeBlender(0.24f, 1.0f, 0.95f);
        vec3 pared = DeBlender(-1.5f, 0.85f, 1.62f);
        float cerca = Alcance(punto, n, mesa) + Alcance(punto, n, pared);
        recibe = recibe + new vec3(1f, 0.46f, 0.15f) * (cerca * llama * 2.6f * (abierto * 0.6f + 0.4f));

        // 6. El metal refleja el sol y los faroles con su color.
        vec3 medio = normalize(haciaSol + camara);
        float reflejo = pow(max(dot(n, medio), 0f), 40f) + cerca * 1.5f + pow(1f - Saturar(dot(n, camara)), 3f) * 0.3f;
        vec3 color = pintura * recibe * (1f - metal * 0.35f) + pintura * (reflejo * metal * (abierto * 0.7f + 0.3f));

        // 7. Lo que da luz no recibe: brilla solo.
        float cristal = step(0.5f, columna);
        color = mix(color, pintura * mix(2.6f * llama, 0.5f, cristal), luz);

        // 8. El polvo. Se recorre la línea entre el punto y la cámara en 32 pasos.
        float niebla = 0f;
        float motas = 0f;
        for (int i = 0; i < 32; i++)
        {
            vec3 aire = punto + camara * (((float)i + 0.5f) * 0.06f);
            float sala = step(aire.X, 1f) * step(aire.Z, 0.86f) * step(aire.Y, 0.69f) * step(-0.95f, aire.X);
            float sol = PorLaVentana(aire, haciaSol, 0.1f) * sala;
            niebla = niebla + sol;

            vec3 flota = aire + new vec3(Datos.Time * 0.006f, Datos.Time * -0.004f, sin(Datos.Time * 0.3f) * 0.01f);
            vec3 caja = floor(flota / 0.06f);
            vec3 mota = new vec3(Azar(caja), Azar(caja + new vec3(7f, 1f, 3f)), Azar(caja + new vec3(2f, 9f, 5f)));
            vec3 hasta = (caja + mota * 0.6f + new vec3(0.2f, 0.2f, 0.2f)) * 0.06f - flota;
            float lado = length(hasta - camara * dot(hasta, camara));
            motas = motas + sol * (1f - smoothstep(0.0006f, 0.0022f, lado)) * step(0.55f, mota.X);
        }
        color = color + colorSol * (Ajustes.Polvo * (niebla * 0.016f + motas * 0.5f));

        // 9. La escritura: en el libro abierto y en el mapa de estrellas.
        vec3 tinta = new vec3(0.25f, 0.75f, 1f);
        vec3 libro = (punto - DeBlender(-0.3f, 1.14f, 0.77f)) / 0.4808f;
        vec2 hoja = new vec2(libro.X * 0.9945f - libro.Z * 0.1045f, libro.X * 0.1045f + libro.Z * 0.9945f);
        float pagina = step(0.02f, abs(hoja.X)) * step(abs(hoja.X), 0.185f) * step(abs(hoja.Y), 0.125f) * step(abs(libro.Y), 0.06f);
        vec2 renglon = new vec2(hoja.X / 0.0222f, (hoja.Y + 0.125f) / 0.0312f);
        float escrito = Letras(renglon, Ajustes.Escritura * 1.05f) * pagina * papel * step(0.3f, n.Y);
        color = color * (1f - escrito * 0.8f) + tinta * (escrito * 1.6f);

        vec3 mapa = (punto - DeBlender(-0.35f, 1.65f, 1.78f)) / 0.4808f;
        float lienzo = step(abs(mapa.X), 0.5f) * step(abs(mapa.Y), 0.34f) * step(abs(mapa.Z), 0.02f);
        float radio = length(new vec2(mapa.X, mapa.Y));
        float giro = atan(mapa.Y, mapa.X) / 6.2832f + 0.5f;
        float anillos = step(abs(fract(radio / 0.085f) - 0.5f), 0.025f) * step(radio, 0.32f) * step(0.05f, radio);
        vec2 casa = new vec2(floor(mapa.X / 0.05f), floor(mapa.Y / 0.05f));
        vec2 estrella = new vec2(Azar(new vec3(casa.X, casa.Y, 1f)), Azar(new vec3(casa.X, casa.Y, 2f))) * 0.6f + new vec2(0.2f, 0.2f);
        float hasta2 = length(new vec2(mapa.X, mapa.Y) / 0.05f - casa - estrella);
        float estrellas = (1f - smoothstep(0.08f, 0.16f, hasta2)) * step(0.68f, Azar(new vec3(casa.X, casa.Y, 4f)));
        float dibujo = max(anillos * 0.6f * step(giro, Ajustes.Escritura), estrellas * step(radio, Ajustes.Escritura * 0.65f));
        color = color + tinta * (dibujo * lienzo * 1.4f);

        // 10. Bajar lo que pasa de 1, sin cortarlo.
        color = color / (color + new vec3(0.7f, 0.7f, 0.7f)) * 1.4f;
        return new vec4(pow(color, new vec3(0.5f, 0.5f, 0.5f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `VerticeSala` | Pide un dato más, `Uv1`. El visor pone ahí el segundo UV |
| `DeBlender` | Pasa de metros de Blender a unidades del visor. Así puedes copiar los números de Blender |
| 1 | `fila` y `columna` dicen en qué cuadrado estás. De ahí salen madera, metal, luz y papel |
| 2 | La veta: una onda estirada que tuerce otra onda |

| Parte | Qué hace |
| --- | --- |
| 3 a 5 | Las luces del capítulo 15, con dos faroles. `abierto` viene del segundo UV |
| 7 | La llama no recibe luz: la da |
| 8 | El paseo de 32 pasos. `sala` evita contar el aire de fuera |
| 9 | La hoja y el mapa. `anillos` y `estrellas` se dibujan desde el centro hacia fuera |

**¿De dónde sale 0.4808?** El visor encoge el modelo para que su lado más largo mida 2. La sala mide 4.16 metros de ancho, y `2 / 4.16` es 0.4808. El centro de la sala está en `-0.08`, `0.075`, `1.36`. Con eso, `DeBlender(-2.05f, -0.1f, 1.6f)` es la ventana, con los mismos números que escribiste al hacerla.

**¿Qué no hace este shader?** El sol pasa por la ventana, pero los muebles no lo tapan. La mesa no echa una sombra de sol en el suelo. Para eso hace falta guardar lo que ve el sol en otra imagen. Las sombras suaves que horneaste disimulan casi todo.

### Míralo

1. Elige **Estudio** y arrastra `study.glb`.
2. Gira hasta ver la franja de sol de lado. Sube `Polvo` a 2 y después a 0.
3. Mueve `Hora` de 0 a 1. El sol baja por la pared y cambia de color.
4. Baja `Escritura` a 0 y súbela despacio. Mira el libro y el mapa.
5. Pon `Sol` y `Polvo` a 0. Es de noche, y solo quedan los faroles.
6. Baja `Sombras` a 0 y vuelve a subirla.

![Polvo, hora y escritura en el Shader Viewer](../../assets/blender/es/see-study.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Escribo la posición y se mueve otra cosa | La pieza nueva no es el objeto activo | Haz clic en ella antes |
| Un objeto sale con rayas de colores | Su UV ocupa varios cuadrados | `A`, `Shift + S`, `8` en un solo cuadrado |
| Al unir, desaparecen los biseles | Solo se guardan los del objeto activo | `convert mesh` antes de `Ctrl + J` |
| Las sombras salen en sitios raros | El horneado usó el primer UV | Elige `Shadows` en la lista y en el nodo |
| Hay una sombra negra en la ventana | `Cut` sigue ahí y tapa la luz | Bórralo antes de hornear |
| El shader pone la ventana en otro sitio | Has cambiado el ancho de la sala | Calcula otra vez el centro y la escala |

## Retos

1. Cambia quién vive aquí: una médica, un músico o una niña. Mueve solo cinco cosas.
2. El reloj tiene 16 000 triángulos, más de una cuarta parte de la habitación. Abre su archivo, quítale detalle y mira cuándo empieza a notarse.
3. En el shader, haz que `Escritura` suba sola y vuelva a empezar cada diez segundos.
4. Cambia el color de la tinta cuando sea de noche.

## Archivos

- [study-atlas.png](/assets/blender/files/study-atlas.png): la imagen de color.
- [study-room.blend](/assets/blender/files/study-room.blend): la habitación con la librería llena, antes de traer los muebles.
- [study-placed.blend](/assets/blender/files/study-placed.blend): todos los muebles en su sitio, todavía separados.
- [study.blend](/assets/blender/files/study.blend): un solo objeto, con las sombras horneadas.
- [study.glb](/assets/blender/files/study.glb): el modelo para el visor.

Las piezas: [armchair](/assets/blender/files/armchair.blend), [book](/assets/blender/files/book.blend), [chest](/assets/blender/files/chest.blend), [clock-final](/assets/blender/files/clock-final.blend), [desk-wood](/assets/blender/files/desk-wood.blend), [globe](/assets/blender/files/globe.blend), [hanging-lantern-final](/assets/blender/files/hanging-lantern-final.blend), [lantern-colors](/assets/blender/files/lantern-colors.blend), [open-book-final](/assets/blender/files/open-book-final.blend), [telescope-final](/assets/blender/files/telescope-final.blend), [writing-set-final](/assets/blender/files/writing-set-final.blend).

## Explícalo tú

Has terminado el primer nivel. Un amigo tiene una cocina con cuarenta objetos y cuarenta materiales, y su juego va lento. Explícale en orden qué haría para dejarla en un solo material, y por qué necesita dos UV.
