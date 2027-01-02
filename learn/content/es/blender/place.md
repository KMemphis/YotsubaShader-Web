---
title: Planea un lugar antes de construirlo
summary: Haz la maqueta de una ciudad con cajas, recórrela andando y encuentra los fallos antes de modelar.
order: 17
part: Entornos
---

**El problema:** has hecho un estudio. Ahora quieres la ciudad que lo rodea. Lo primero que apetece es modelar una casa preciosa. Dos semanas después tienes diez casas. Te pones en la calle, y la calle es estrecha, no se ve adónde ir y la plaza queda vacía. Hay que tirar trabajo.

En este capítulo haces la ciudad entera con cajas, en una tarde. Después la recorres con los ojos de una persona. Los fallos grandes salen aquí, cuando arreglarlos cuesta diez segundos.

![La maqueta de la ciudad](../../assets/blender/place-plan.jpg)

## Primero, en papel

Contesta a estas preguntas antes de abrir Blender:

- **¿Adónde va el jugador?** Al observatorio. Es la meta, y se tiene que ver desde el principio.
- **¿Por dónde va?** Entra por una puerta, sube por una calle, llega a una plaza y sube una escalera.
- **¿Qué siente en cada sitio?** La calle es estrecha y oscura. La plaza es ancha y clara. Ese cambio hace que llegar se note.
- **¿Qué se encuentra si se desvía?** Unas ruinas, detrás de las casas.

Con eso ya tienes cuatro zonas. Falta darles medidas.

### Todo se mide con una persona

| Cosa | Medida | Por qué |
| --- | --- | --- |
| Persona | 1.75 m de alto | Es la regla de todo lo demás |
| Altura de los ojos | 1.65 m | Desde ahí se mira el juego |
| Un piso de una casa | 3 m | Techo cómodo y el grosor del suelo |
| Calle antigua | 5 m de ancho | Caben un carro y dos personas |
| Plaza | 20 a 25 m | Se reconoce a alguien al otro lado |
| Andar | 1.5 m por segundo | Para contar el camino en tiempo |

**¿Cuánto dura un camino?** Divide los metros entre 1.5. De la puerta al observatorio hay unos 40 metros: 27 segundos. Un paseo de medio minuto sin nada que ver ya se hace largo. Por eso la ciudad es pequeña.

## Las zonas en el suelo

1. En un archivo nuevo, borra todo. Añade un `mesh cube` y pulsa `N`. Dale `56`, `64` y `0.4` en **Dimensions**, y ponlo en `0`, `0`, `-0.2`. Llámalo `Ground`.
2. Añade la calle: `5`, `19`, `0.04` en `-7`, `-18.5`, `0.02`. Llámala `Street`.
3. Añade la plaza: `24`, `20`, `0.04` en `2.5`, `1`, `0.02`. Llámala `Square`.
4. Añade la persona: `0.45`, `0.3`, `1.75` en `-7`, `-25`, `0.875`. Llámala `Person`.
5. Abre la flecha pequeña de arriba a la derecha de la vista. En **Color**, en la parte **Object**, elige **Random**. Marca **Shadow** más abajo.

![El suelo, la calle, la plaza y una persona](../../assets/blender/clips/c17-zones.mp4)

**¿Para qué sirve Random?** Da un color al azar a cada objeto. Con treinta cajas grises juntas no sabes dónde acaba una. No cambia el modelo, solo la vista.

**¿Por qué la persona desde el principio?** Porque una caja sin nada al lado puede ser una casa o una caja de zapatos. Con la persona delante, lo sabes.

## Una casa, y solo una

1. Añade un cubo de `5`, `6`, `6` en `0`, `0`, `3`. Son dos pisos. Llámalo `House`.
2. Añade el tejado: `5.5`, `6.5`, `1.8` en `0`, `0`, `6.9`.
3. Entra con `Tab`, pulsa `3` y elige la cara de arriba. Pulsa `S`, `X`, `0` y `Enter`. La cara se cierra y queda una línea.
4. Pulsa `M` y elige **By Distance**. Une los vértices que han quedado en el mismo sitio. Sal con `Tab`.
5. Con `Shift` pulsado, haz clic en la casa. Pulsa `Ctrl + J`.
6. Pulsa `Ctrl + A` y elige **All Transforms**.
7. Lleva la casa a `-12`, `-24`, `0`.

![Una casa de dos cajas](../../assets/blender/clips/c17-house.mp4)

**¿Por qué la hago en el centro y luego la muevo?** Por el punto de origen. Al aplicar todo con la casa en el centro, el origen queda en el suelo, justo debajo. Así, con altura 0 la casa siempre pisa el suelo, y al estirarla crece hacia arriba.

## La calle se llena

1. Con la casa elegida, pulsa `Alt + D`, `Y`, `6.5` y `Enter`.
2. Pulsa `Shift + R` tres veces. Cada vez repite la última acción. Ya hay cinco casas.
3. Elige las tres primeras, con `Shift` y clic. Pulsa `Alt + D`, `X`, `10` y `Enter`. Es el otro lado de la calle.
4. Cambia la altura de cada casa. En **Dimensions Z**, escribe un número distinto en cada una.

![Una casa se convierte en una calle](../../assets/blender/clips/c17-rows.mp4)

| Lado | Alturas, desde la puerta |
| --- | --- |
| Izquierda | `7.8`, `9.6`, `7.8`, `11.4`, `8.5` |
| Derecha | `9.5`, `7.3`, `8.6` |

**¿Por qué Alt + D?** Porque las copias comparten la malla, como los libros del estudio. En el siguiente capítulo cambias la casa de cajas por una de verdad. Solo tocas una, y cambian todas.

**¿Por qué alturas distintas?** Con todas iguales, los tejados forman una línea recta y la calle parece una pared. Las alturas distintas dibujan un borde que se reconoce contra el cielo.

## Las casas de la plaza

Estas miran a la plaza, así que dos van giradas.

1. Elige la última casa de la derecha. Pulsa `Alt + D` y `Enter`. La copia queda encima.
2. Escribe su posición, `5.5`, `-12`, `0`. Pon **Rotation Z** en `90` y la altura en `8`.
3. Repite para la siguiente: `12`, `-12`, `0`, con altura `9.8`.
4. Añade otra en `17`, `-5`, `0`, sin girar y con altura `8`.

![Dos casas giradas hacia la plaza](../../assets/blender/clips/c17-square.mp4)

Añade también la muralla, con cinco cajas:

| Nombre | Tamaño | Posición |
| --- | --- | --- |
| `WallLeft` | `18`, `1.4`, `6` | `-19`, `-29`, `3` |
| `WallRight` | `31`, `1.4`, `6` | `12.5`, `-29`, `3` |
| `GateTop` | `5`, `1.6`, `2` | `-7`, `-29`, `5.5` |
| `GateLeft` | `2.4`, `2.4`, `8.5` | `-10.5`, `-29`, `4.25` |
| `GateRight` | `2.4`, `2.4`, `8.5` | `-3.5`, `-29`, `4.25` |

Y las ruinas: cinco cilindros de `0.9` de ancho, llamados `Column`. Todos tienen alturas distintas, porque están rotos.

| Posición en X, Y | Altura |
| --- | --- |
| `24`, `-6` | `4.5` |
| `24`, `-2` | `5` |
| `24`, `2` | `2.2` |
| `20.5`, `-6` | `5` |
| `20.5`, `2` | `1.4` |

## La meta

El observatorio es lo más alto de la ciudad. Ponlo en la esquina del fondo.

1. Añade la terraza: un cubo de `13`, `12`, `3` en `14.5`, `11.5`, `1.5`. Llámala `Terrace`.
2. Añade otro cubo de `4`, `6`, `3` en `11`, `2.5`, `1.5`. Llámalo `Ramp`.
3. Entra con `Tab`, pulsa `2` y elige la arista de arriba que está más lejos de la terraza. Pulsa `G`, `Z`, `-3` y `Enter`.
4. Pulsa `A`, `M` y **By Distance**. Sal con `Tab`. Ya es una rampa.
5. Añade un `mesh cylinder` de `7.2`, `7.2`, `12` en `14.5`, `12.5`, `9`. Llámalo `Tower`.
6. Añade un `mesh uv sphere` de `8`, `8`, `8` en `14.5`, `12.5`, `15`. Llámala `Dome`.

![La terraza, la rampa, la torre y la cúpula](../../assets/blender/clips/c17-tower.mp4)

**¿Por qué una rampa y no una escalera?** En la maqueta solo importa cuánto ocupa y cuánto sube: 3 metros en 6. Los escalones llegan en el capítulo 22. Muchos juegos dejan esta rampa, invisible, debajo de la escalera. Así el personaje sube sin dar saltos.

Desde arriba, todo parece estar bien. Ahora la prueba de verdad.

## Mira con los ojos del jugador

1. Añade una `camera`. Ponla en `-7`, `-33`, `1.65`, con giro `97`, `0`, `-4`. Llámala `Gate`.
2. En la pestaña de la cámara, pon **Focal Length** en `24`.
3. Pulsa `0` en el teclado numérico.

**¿Qué ves?** Una calle que no va a ningún sitio. El observatorio mide 19 metros, es lo más grande de la ciudad, y no aparece. Lo tapan las casas de la derecha.

**¿Qué puedes cambiar?** Hay tres opciones:

| Opción | Qué pasa |
| --- | --- |
| Hacer la torre más alta | Tendría que medir más del doble. Deja de parecer de esta ciudad |
| Bajar las casas | La calle deja de ser estrecha y oscura |
| Mover la torre | No cuesta nada |

Muévela al final de la calle:

4. Pulsa otra vez `0` numérico para salir de la cámara. Elige las cuatro piezas del observatorio, con `Shift` y clic.
5. Pulsa `G`, `X`, `-18` y `Enter`. Después `G`, `Y`, `5.5` y `Enter`.
6. Mira otra vez por la cámara.

![Antes no se ve la torre, y después sí](../../assets/blender/clips/c17-look.mp4)

Ahora la calle señala la torre, y la rampa queda en línea con la calle. Nadie tiene que explicarle al jugador adónde ir.

Este fallo no se ve desde arriba. Con la ciudad terminada, moverlo son días. Con cajas han sido dos movimientos.

El sitio que deja el observatorio está vacío. Ciérralo con tres casas: en `17`, `4` con altura `9.6`, en `16`, `11` con `8.2` y en `8.5`, `15` con `10.2`. Entre la primera y la que ya había queda un paso de dos metros y medio. Es el camino a las ruinas.

## Anda por la ciudad

1. Mira por la cámara `Gate`.
2. Pulsa `F3`, busca `walk navigation` y pulsa `Enter`.
3. Mantén pulsada la tecla `W` para avanzar. Mueve el ratón para mirar. `S`, `A` y `D` van hacia atrás y a los lados.
4. Pulsa `Esc` para volver. La cámara regresa a su sitio.

![Un paseo desde la puerta hasta la plaza](../../assets/blender/clips/c17-walk.mp4)

Avanzas hacia donde miras, así que si miras arriba, subes. Con la rueda del ratón cambias la velocidad. Pregúntate en cada esquina: **¿sé adónde ir?** Si la respuesta es no, falta algo que se vea.

### Una cámara en cada parada

Deja más cámaras fijas. Cuando cambies algo, las miras todas y sabes si has estropeado una vista.

1. Añade una cámara en `-7`, `-13`, `1.65`, con giro `103`, `0`, `-6` y lente de `24`. Llámala `Bend`.
2. Con ella elegida, pulsa `Ctrl + 0` en el teclado numérico. Ahora `0` mira por esa.
3. Haz una tercera, `Plaza`, en `4`, `-7`, `1.65`, con giro `100`, `0`, `17`.

![La cámara del final de la calle](../../assets/blender/clips/c17-cams.mp4)

![La puerta, el final de la calle y la plaza](../../assets/blender/place-views.jpg)

Mira las tres. En la primera, la torre es pequeña. En la segunda ocupa media imagen. En la tercera ves la rampa y cómo se sube. Cada parada te da un poco más.

## Ordena antes de seguir

Hay más de treinta objetos y vas a tener cientos. Las **colecciones** son las carpetas de Blender.

1. En la búsqueda de la lista, escribe `House`. Pon el ratón sobre la lista y pulsa `A`.
2. Con el ratón sobre la vista, pulsa `M`. Elige **New Collection**, escribe `Houses` y pulsa `Enter` dos veces.
3. Pulsa `Alt + A` para soltar todo. Borra la búsqueda.
4. Repite con `Column` y la colección `Ruins`.

![Las casas y las ruinas, en su colección](../../assets/blender/clips/c17-sort.mp4)

**¿Por qué Alt + A?** Porque la selección se queda aunque busques otra cosa. Sin soltarlas, las casas se irían con las ruinas.

Haz lo mismo con el observatorio y con la muralla. El ojo de cada colección la esconde entera. Guarda el archivo como `place.blend`. Es el plano de todo el nivel.

## Con shaders: mide el camino y la vista

**¿Qué quiero saber de mi plano?** Dos cosas que no se ven en una maqueta gris: cuánto se tarda en llegar a cada sitio, y si la meta destaca.

- **¿Cómo enseño el tiempo?** Con una línea en el suelo cada 10 segundos de camino. La distancia es la velocidad por el tiempo.
- **¿Cómo sé si algo destaca?** Quitas la luz y el color, y dejas solo la distancia. Lo cercano es oscuro y lo lejano, claro. Si reconoces la torre así, la reconocerás siempre.
- **¿Qué necesita de Blender?** Saber qué es tejado, qué es camino y qué es la meta.

### Pinta las zonas

Guarda una copia como `place-final.blend`.

1. Elige las cuatro piezas del observatorio, pulsa `Ctrl + J` y llámalo `Observatory`. En **Vertex Paint**, llénalo de verde, `00FF00`, con `Ctrl + X`.
2. Elige una casa cualquiera. Llénala de negro.
3. Entra con `Tab`, pulsa `3`, haz clic en el tejado y pulsa `Ctrl + L`. Eso elige todo lo que está unido a esa cara. Sal con `Tab`.
4. Vuelve a **Vertex Paint** y pulsa `1`. Ahora solo pintas las caras elegidas. Llénalas de rojo, `FF0000`.
5. En la flecha de la vista, en **Color**, elige **Attribute**. Mira la ciudad.

![Pintas una casa y se pintan todas](../../assets/blender/clips/c17-paint.mp4)

Has pintado una casa y se han pintado las catorce. Es la ventaja de compartir la malla.

| Objeto | Color | Qué es |
| --- | --- | --- |
| `Street` y `Square`, unidas como `Route` | Azul, `0000FF` | Camino |
| `Person` | Blanco, `FFFFFF` | Persona |
| El resto, unido como `City` | Negro, `000000` | Suelo, muralla y ruinas |

Exporta como `place.glb`, con **Use Vertex Color** en **Active**, igual que siempre.

### El shader

Crea `Plano.cs`:

```csharp title="Plano.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesPlano
{
    public float Hora;         // ui: 0..1 default 0.35
    public float Lineas;       // ui: 0..1 default 1
    public float Velocidad;    // ui: 1..6 default 1.5
    public float SalidaX;      // ui: -28..28 default -7
    public float SalidaY;      // ui: -32..32 default -28
    public float Niebla;       // ui: 0..1 default 0.3
    public float Silueta;      // ui: 0..1 default 0
    public vec4 Meta;          // ui: color default 1,0.72,0.3
}

public class Plano : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPlano Ajustes;

    // Cuánto mide un metro de Blender en el visor: 2 / 64.
    protected const float Metro = 0.03125f;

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

        // 1. Cada zona con su color, según lo que pintaste en Blender.
        float tejado = pixel.Color.X * (1f - pixel.Color.Y);
        float meta = pixel.Color.Y * (1f - pixel.Color.X);
        float camino = pixel.Color.Z * (1f - pixel.Color.X);
        float persona = pixel.Color.X * pixel.Color.Y;
        vec3 color = mix(new vec3(0.30f, 0.31f, 0.33f), new vec3(0.42f, 0.16f, 0.10f), tejado);
        color = mix(color, new vec3(0.50f, 0.45f, 0.36f), camino);
        color = mix(color, Tres(Ajustes.Meta), meta);
        color = mix(color, new vec3(0.9f, 0.1f, 0.25f), persona);

        // 2. El sol cruza el cielo: sale por la derecha y se pone por la izquierda.
        float giro = mix(0.25f, 2.9f, Ajustes.Hora);
        vec3 sol = normalize(new vec3(cos(giro), sin(giro), 0.45f));
        float bajo = 1f - sol.Y;
        vec3 colorSol = mix(new vec3(1.1f, 1.05f, 0.95f), new vec3(1.2f, 0.6f, 0.3f), bajo * bajo);
        vec3 cielo = mix(new vec3(0.14f, 0.15f, 0.18f), new vec3(0.30f, 0.38f, 0.52f), n.Y * 0.5f + 0.5f);
        color *= cielo + colorSol * max(dot(n, sol), 0f);

        // 3. El tiempo: una línea por cada 10 segundos andando desde la salida.
        vec2 metros = new vec2(pixel.Punto.X, -pixel.Punto.Z) / Metro;
        float lejos = length(metros - new vec2(Ajustes.SalidaX, Ajustes.SalidaY));
        float tramo = Ajustes.Velocidad * 10f;
        float resto = lejos - tramo * floor(lejos / tramo + 0.5f);
        float linea = 1f - smoothstep(0.15f, 0.35f, abs(resto));
        float alto = pixel.Punto.Y / Metro + 9.3f;
        float suelo = smoothstep(0.6f, 0.8f, n.Y) * (1f - smoothstep(3.1f, 3.3f, alto));
        color = mix(color, new vec3(0.25f, 0.85f, 1f), linea * suelo * Ajustes.Lineas);

        // 4. La niebla: lo lejano pierde contraste.
        vec3 aire = mix(new vec3(0.42f, 0.5f, 0.6f), new vec3(0.75f, 0.45f, 0.32f), bajo * bajo);
        float distancia = length(Tres(Datos.CameraPosition) - pixel.Punto) / Metro;
        float niebla = 1f - exp(distancia * distancia * Ajustes.Niebla * -0.00012f);
        color = mix(color, aire, niebla);

        // 5. La silueta: sin luz ni color, solo la distancia.
        float centro = length(Tres(Datos.CameraPosition)) / Metro;
        vec3 recorte = mix(new vec3(0.02f, 0.03f, 0.05f), aire, smoothstep(-35f, 22f, distancia - centro));
        color = mix(color, recorte, Ajustes.Silueta);
        return new vec4(color, 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `Metro` | La ciudad mide 64 metros y el visor la deja en 2. Un metro es `2 / 64` |
| 1 | El blanco tiene rojo y verde. Por eso la persona es `X * Y`, y cada zona resta las otras |
| 2 | `giro` es el ángulo del sol. Cuando está bajo, la luz se vuelve naranja |
| 3 | `resto` es la distancia a la línea más cercana. Cerca de 0, pinta |
| 4 | `exp` de un número negativo: 1 al lado de la cámara y casi 0 lejos |
| 5 | Compara cada punto con el centro de la ciudad: delante, casi negro; detrás, del color del aire |

**¿Por qué dividir entre `Metro`?** Porque así piensas en metros, como en Blender. La salida está en `-7`, `-28`, los mismos números que ves en la barra lateral.

**¿Las líneas miden el camino?** Miden en línea recta, sin rodear las casas. El tiempo verdadero siempre es igual o mayor. Para una calle recta es exacto.

### Míralo

1. Elige **Plano** y arrastra `place.glb`.
2. Cuenta las líneas desde la puerta. La rampa empieza después de la segunda: más de 20 segundos.
3. Sube `Velocidad` a 4. Es alguien que corre. Las líneas se separan.
4. Mueve `SalidaX` y `SalidaY` hasta la plaza. Ahora mides desde allí.
5. Sube `Silueta` a 1 y baja la cámara. La torre se separa de las casas.
6. Baja `Silueta` y mueve `Hora`. Busca la hora en que la torre recibe la luz y la calle no.

![Las líneas de tiempo, la silueta y la hora](../../assets/blender/es/see-place.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La casa se hunde al cambiar su altura | El origen está en su centro | Ponla en el centro de la escena y aplica todo |
| `Shift + R` hace otra cosa | Repite lo último, sea lo que sea | Púlsala justo después de duplicar |
| Desde la cámara todo parece enorme | La cámara está por debajo de los ojos | Su altura es `1.65` |
| La ciudad parece de juguete | Las cosas no tienen medida de persona | Pon a `Person` al lado y compara |
| Un objeto sale blanco en el visor | No lo has pintado | Píntalo, aunque sea de negro |

## Retos

1. Añade una segunda meta pequeña en la plaza: una fuente. ¿Desde qué cámara se ve primero?
2. Haz que la calle tuerza a la mitad, y que la torre solo aparezca al girar. ¿Es mejor o peor?
3. En el shader, cuenta el tiempo de otra forma: pinta de verde todo lo que está a menos de 20 segundos.
4. Planea un pueblo de pescadores. Contesta primero a las cuatro preguntas, en papel.

## Archivos

- [place-hidden.blend](/assets/blender/files/place-hidden.blend): la ciudad con la torre mal puesta.
- [place.blend](/assets/blender/files/place.blend): el plano, con sus colecciones y sus tres cámaras.
- [place-final.blend](/assets/blender/files/place-final.blend): pintado para el shader.
- [place.glb](/assets/blender/files/place.glb): para el visor.

## Explícalo tú

Un amigo te enseña su castillo desde arriba y es precioso. Dice que los jugadores se pierden. Explica qué le pedirías que hiciera antes de tocar ninguna pared, y qué esperas encontrar.
