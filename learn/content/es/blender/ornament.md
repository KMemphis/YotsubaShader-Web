---
title: Adornos con una sola textura
summary: Esculpe siete tiras de adorno, hornéalas en dos imágenes y viste con ellas un portal entero. Después, un shader gasta el oro y hace correr una luz por las molduras.
order: 21
part: Entornos
---

**El problema:** el observatorio necesita una entrada que diga que dentro pasa algo importante. Estrellas, lunas, molduras, columnas con canales. Si modelas cada adorno en cada sitio, el portal tendrá cientos de miles de triángulos. Y cuando quieras cambiar una estrella, habrá que cambiarlas todas.

En este capítulo esculpes cada adorno **una vez**, en una lámina. Después colocas esa lámina sobre piezas muy simples.

![El portal de noche y de día](../../assets/blender/ornament-portal.jpg)

Este portal tiene 2 500 triángulos. La lámina de la que sale tiene más de 30 000, pero esos no llegan al juego.

## Antes de modelar

**¿Qué tienen en común los adornos de un edificio?** Casi todos son **tiras**: se repiten a lo largo. Una cornisa, un friso, el borde de un arco y los canales de una columna son dibujos que avanzan en una dirección.

**¿Qué pasa si pongo todas las tiras en una imagen?** Que una sola imagen sirve para todo el edificio. En inglés se llama **trim sheet**, una lámina de molduras. Cada tira ocupa todo el ancho, de lado a lado, y así puede repetirse sin fin.

**¿Cuánto mide la imagen?** Decídelo antes de empezar. Aquí, **2 metros por 2 metros**. Con esa regla, una moldura de 25 centímetros siempre usa una tira de 25 centímetros, y todo el detalle sale del mismo tamaño.

| Tira | Alto | Dónde se usa |
| --- | --- | --- |
| Cielo: estrellas y lunas | 0.5 | El friso y las bases |
| Óvalos | 0.25 | La cornisa y los capiteles |
| Anillos | 0.25 | El arco |
| Canales | 0.5 | Las columnas |
| Cuerda | 0.125 | Entre una pieza y otra |
| Escalones | 0.125 | Los bordes |
| Lisa | 0.25 | Todo lo demás |

Suma los altos: dan 2 metros justos. Deja siempre una tira lisa. La necesitarás más que ninguna.

## Esculpe las tiras

Trabaja sobre el suelo, mirando desde arriba. X es el largo de la tira y Z es el relieve.

1. Añade un `mesh plane`. Ya mide 2 por 2. Llámalo `Sheet`. Sobre él se va a hornear.
2. Añade otro plano un poco más grande, de `2.2` por `2.2`, en Z `-0.001`. Llámalo `Back`. Es el fondo del relieve.
3. Añade un `mesh cone`. Abre el panel **Add Cone**, abajo a la izquierda, y escribe `10` en **Vertices**, `0.15` en **Radius 1**, `0` en **Radius 2** y `0.05` en **Depth**.
4. Ponlo en `-0.75`, `0.75`, `0.025` y llámalo `Stars`.
5. Entra con `Tab`, pulsa `1` y haz `Alt + clic` en el borde de abajo. Pulsa `F3` y escribe `checker deselect`. Queda elegido un vértice sí y otro no.
6. Pulsa `S`, `0.42` y `Enter`. Sal con `Tab`. Ya es una estrella.
7. Añade un **Array**. Cambia el método a **Offset** y pon `1` en X.

![De un cono a una fila de estrellas](../../assets/blender/clips/c21-star.mp4)

**¿Por qué la última estrella se sale de la lámina?** A propósito. Lo que se corta en el borde derecho tiene que continuar en el izquierdo. Si cada adorno se repite cada 1, 0.5, 0.2 o 0.1 metros, siempre encaja, porque 2 se divide justo entre todos ellos.

**¿Cuánto relieve?** Entre 2 y 5 centímetros. Con menos, no se nota. Con más, el engaño falla de lado.

El resto sale de formas que ya conoces:

| Adorno | Cómo |
| --- | --- |
| Luna | Un cilindro menos otro, con **Boolean**, y un **Bevel** |
| Óvalo | Media esfera estirada, dentro de un `mesh torus` aplastado |
| Anillos | Un torus y dos esferas pequeñas |
| Canales | Un perfil con cinco medios círculos, estirado en X |
| Cuerda | Una esfera alargada y girada 40 grados, cada 10 centímetros |
| Escalones | Un perfil con dos peldaños y una curva |

Cuando acabes, pinta con **Vertex Paint**: de blanco lo que será de oro, y de negro lo demás.

## Tres datos en una imagen

El shader va a preguntar tres cosas en cada punto: ¿sobresale? ¿Es un hueco? ¿Lleva oro? Son tres números. Y una imagen guarda tres números en cada píxel: rojo, verde y azul. Caben en **una sola imagen**.

| Canal | Qué guarda |
| --- | --- |
| Rojo | La altura: 0 en el fondo, 1 a 6 centímetros |
| Verde | Lo abierto que está: 1 al aire, 0 en un rincón |
| Azul | El oro: 1 sí, 0 no |

Crea un material llamado `Data` y ponlo en todo el relieve:

![Los nodos del material Data](../../assets/blender/ornament-nodes.jpg)

- **Geometry** da la posición del punto. **Separate XYZ** se queda con la Z.
- **Map Range** convierte de 0 a 0.06 metros en de 0 a 1.
- **Ambient Occlusion** mide lo cerrado que está el sitio, hasta 6 centímetros alrededor.
- **Color Attribute** lee lo que has pintado.
- **Combine Color** junta los tres y **Emission** los muestra tal como son, sin luces ni sombras.

Ahora, hornéalo. Es como en el capítulo del cofre, pero con otro tipo:

1. Dale a `Sheet` un material llamado `Trim` con dos nodos **Image Texture**. Crea en ellos `trim-normal` y `trim-data`, de 1024, con **Color Space** en **Non-Color**. Deja elegido el segundo.
2. En **Render**, elige **Cycles**. Abre **Bake** y cambia **Bake Type** a **Emission**.
3. Marca **Selected to Active** y escribe `0.08` en **Extrusion**.
4. Haz clic en `Sheet`, que será el activo, y pulsa `A` para elegir todo.
5. Pulsa **Bake**.
6. Elige el nodo de `trim-normal`, cambia el tipo a **Normal** y pulsa **Bake** otra vez.
7. Guarda las dos imágenes con **Image > Save As**.

![El relieve pasa a la imagen](../../assets/blender/clips/c21-bake.mp4)

![El relieve y la imagen de datos](../../assets/blender/ornament-sheet.jpg)

**¿Por qué los colores son tan raros?** Porque no son colores. Son tres medidas guardadas juntas. El celeste es oro alto y abierto. El verde oscuro es un hueco sin oro.

**¿Por qué Emission?** Los demás tipos de horneado calculan algo concreto. **Emission** guarda lo que tú hayas preparado con nodos. Sirve para cualquier dato.

## Viste una pieza

Mientras trabajas conviene ver algo parecido al resultado. En `Trim`, añade un nodo **Mix Color** entre color piedra y color oro, con el azul de `trim-data` en **Factor**.

El friso es una caja:

1. Añade un cubo de `3.9`, `0.2`, `0.5` en Z `4.2`. Llámalo `Frieze`, aplica la escala y dale el material `Trim`.
2. Abre la pestaña **UV Editing** y pulsa `A`.
3. Con el ratón en la vista 3D, pulsa `F3` y escribe `cube projection`. Abre su panel y escribe `2` en **Cube Size**.
4. Lleva el ratón al editor de UV. Pulsa `A`, `G`, `Y`, `0.375` y `Enter`.

![La caja se pone sobre la tira del cielo](../../assets/blender/clips/c21-frieze.mp4)

**¿Por qué 2 en Cube Size?** Es la medida de tu imagen: 2 metros. Así, un metro de pieza ocupa medio ancho de imagen, siempre. No tienes que ajustar nada a ojo.

**¿De dónde sale 0.375?** La proyección deja la pieza en el centro de la imagen, en `0.5`. El centro de la tira del cielo está en `0.875`. La diferencia es `0.375`.

| Tira | Centro en V | Mueve |
| --- | --- | --- |
| Cielo | 0.875 | 0.375 |
| Óvalos | 0.6875 | 0.1875 |
| Anillos | 0.5625 | 0.0625 |
| Canales | 0.375 | -0.125 |
| Cuerda | 0.21875 | -0.28125 |
| Escalones | 0.15625 | -0.34375 |
| Lisa | 0.0625 | -0.4375 |

**¿Y si la pieza es más larga que la imagen?** Se sale por los lados y la imagen se repite. Para eso cada tira va de borde a borde.

## Una columna: gira la tira

Los canales de una columna van de abajo arriba, y en la imagen van de lado. Gira la UV.

1. Añade un cubo de `0.5`, `0.2`, `2.4` en `1.55`, `-0.1`, `2.2`. Llámalo `Shaft` y dale el material.
2. Haz la proyección igual que antes, con `2`.
3. En el editor de UV, pulsa `A`, `R`, `90` y `Enter`.
4. Pulsa `G`, `Y`, `-0.125` y `Enter`.

![La UV gira y los canales se ponen de pie](../../assets/blender/clips/c21-pillar.mp4)

## Un arco: endereza la curva

Aquí la proyección no sirve: la tira cruzaría el arco en línea recta. Lo que quieres es que la tira **doble** con él.

1. Haz el arco con un número impar de caras, para que haya una justo arriba. Dale el material.
2. En **UV Editing**, pulsa `3` y haz clic en la cara de arriba. Después pulsa `A`. Están todas elegidas, y la de arriba sigue siendo la **activa**: se ve más clara.
3. Pulsa `F3` y escribe `reset uvs`.
4. En el editor de UV, pulsa `S`, `X`, `0.086` y `Enter`. Después `S`, `Y`, `0.125` y `Enter`. Y `G`, `Y`, `0.0625` y `Enter`.
5. Con el ratón en la vista 3D, pulsa `F3` y escribe `follow active quads`. Pulsa **OK**.

![Las caras se ponen en fila](../../assets/blender/clips/c21-arch.mp4)

**¿Qué hace Follow Active Quads?** Toma la cara activa como modelo y coloca las demás a su lado, una tras otra. En el espacio la tira es un arco. En la imagen es una línea recta.

**¿De dónde salen esos números?** Son el tamaño de una cara dividido entre 2, que es la medida de la imagen. La cara mide `0.172` de ancho y `0.25` de alto.

## El portal

Con estas tres formas de colocar la tira se hace todo:

| Pieza | Medida | Tira |
| --- | --- | --- |
| Pared | 5 de ancho, 5.3 de alto | Lisa |
| Base de la columna | 0.62, 0.32, 0.5 | Cielo |
| Columna | 0.5, 0.2, 2.4 | Canales, girada |
| Capitel | De 0.5 a 0.72 | Óvalos |
| Arco | De 0.8 a 1.05 de radio | Anillos |
| Friso | 3.9, 0.2, 0.5 | Cielo |
| Cornisa | 4.3 de ancho, sale 0.5 | Óvalos |

Entre una pieza y otra pon una banda fina de cuerda o de escalones. Así cada pieza termina en algo. Bajo la cornisa hay una fila de cubos pequeños, con un **Array**.

**¿Qué hago cuando una pieza es más ancha arriba que abajo?** Es el caso del capitel. Abre también su UV: la parte de arriba, más ancha que la de abajo. A mí me pasó lo contrario. Dejé la UV rectangular, y cada óvalo salió con forma de corazón.

**¿Y qué modelo de verdad?** Lo que se ve de perfil: las cajas, la cornisa que sale, la bola de arriba. La estrella del centro del arco también es real, porque todo el mundo la mira.

## Con shaders: oro viejo y una luz que corre

**¿Cómo envejece el oro?** El oro de un edificio es una capa muy fina. Desaparece donde se toca: lo que más sobresale. Y aguanta en los rincones. Necesitas la altura: canal rojo.

**¿Dónde se queda la suciedad?** Donde no llega la lluvia ni la mano: los huecos. Canal verde.

**¿Y la luz?** Quiero que suba por las columnas y luego cruce el friso, de los lados al centro. Para eso cada punto necesita un número: **cuánto camino hay hasta él**. Abajo es 0. Arriba de la columna es 0.6. En el centro del friso es 1. Después solo hay que comparar: si el camino es menor que lo avanzado, está encendido.

Prepara el modelo:

1. Pinta: la pared de `000000`, la piedra de `00FF00`, la puerta y la estrella de `0000FF`, la madera de `FFFF00` y el cristal de `FF0000`.
2. En `Trim`, conecta `trim-data` directamente a **Base Color**. El visor recibe la imagen que esté ahí. Deja `trim-normal` en su **Normal Map**.
3. Exporta como `portal.glb`.

Crea `Dorado.cs`:

```csharp title="Dorado.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesDorado
{
    public float Oro;          // ui: 0..1 default 1
    public float Desgaste;     // ui: 0..1 default 0.35
    public float Suciedad;     // ui: 0..1 default 0.7
    public float Relieve;      // ui: 0..1 default 1
    public float Despertar;    // ui: 0..1 default 0.75
    public float Noche;        // ui: 0..1 default 0.7
    public vec4 ColorLuz;      // ui: color default 0.35,0.75,1
}

public class Dorado : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesDorado Ajustes;

    // Rojo: altura. Verde: abierto o hueco. Azul: dónde va el oro.
    [layout(0, 2)]
    protected sampler2D MapaDatos;

    [layout(0, 3)]
    protected sampler2D MapaNormal;

    // Un metro en el visor: 2 / 5.625.
    protected const float Metro = 0.3556f;

    protected static float Azar(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

    // Manchas suaves en dos dimensiones.
    protected static float Manchas(vec2 p)
    {
        vec2 c = floor(p);
        vec2 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float a = mix(Azar(c), Azar(c + new vec2(1f, 0f)), x);
        float b = mix(Azar(c + new vec2(0f, 1f)), Azar(c + new vec2(1f, 1f)), x);
        return mix(a, b, y);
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
        // 1. El punto en metros, como en Blender, y el material según el color pintado.
        vec3 P = pixel.Punto;
        vec3 q = new vec3(P.X, -P.Z, P.Y) / Metro + new vec3(0f, -0.3f, 2.8125f);
        float rojo = step(0.5f, pixel.Color.X);
        float verde = step(0.5f, pixel.Color.Y);
        float azul = step(0.5f, pixel.Color.Z);
        float piedra = verde * (1f - rojo);
        float hierro = verde * rojo;
        float pintado = azul * (1f - rojo);
        float cristal = rojo * (1f - verde);

        // 2. Las dos imágenes. Solo la piedra tiene adornos.
        vec3 datos = Tres(texture(MapaDatos, pixel.Uv));
        vec3 lisa = normalize(pixel.Normal);
        vec3 tallada = LeerNormal(lisa, P, pixel.Uv);
        vec3 n = normalize(mix(lisa, tallada, piedra));
        float altura = mix(0.5f, datos.X, piedra);
        float abierto = mix(1f, datos.Y, piedra);

        // 3. El oro. Se gasta primero lo que más sobresale, con un borde irregular.
        float grano = Manchas(new vec2(q.X + q.Y, q.Z) * 22f) * 0.6f + Manchas(new vec2(q.X - q.Y, q.Z) * 55f) * 0.4f;
        float aguante = 1.25f - Ajustes.Desgaste * 1.25f;
        float gastado = smoothstep(aguante - 0.08f, aguante + 0.08f, altura * 0.7f + grano * 0.5f);
        float oro = step(0.5f, datos.Z) * piedra * (1f - gastado) * Ajustes.Oro;
        float estrella = pintado * step(3.1f, q.Z);
        oro = max(oro, estrella * Ajustes.Oro);

        // 4. La piedra y el resto, con manchas grandes y pequeñas.
        float manchas = Manchas(new vec2(q.X + q.Y, q.Z) * 1.7f) * 0.6f + Manchas(new vec2(q.X - q.Y, q.Z) * 9f) * 0.4f;
        vec3 color = new vec3(0.50f, 0.40f, 0.31f) * (0.75f + manchas * 0.4f);
        color = mix(color, new vec3(0.56f, 0.52f, 0.46f) * (0.7f + manchas * 0.45f), piedra);
        float veta = Manchas(new vec2(q.X * 45f, q.Z * 2.5f));
        color = mix(color, new vec3(0.07f, 0.17f, 0.19f) * (0.7f + veta * 0.6f), pintado * (1f - estrella));
        color = mix(color, new vec3(0.11f, 0.06f, 0.035f) * (0.7f + veta * 0.6f), hierro);

        // 5. La suciedad se queda en los huecos.
        float sucio = smoothstep(0.05f, 0.75f, 1f - abierto) * Ajustes.Suciedad;
        color = color * (1f - sucio * 0.85f);

        // 6. Dos luces: la luna desde arriba y el cielo.
        vec3 luz = HaciaLaLuz();
        vec3 camara = HaciaLaCamara(P);
        float suave = max(dot(n, luz), 0f);
        float brillo = pow(max(dot(n, normalize(luz + camara)), 0f), 40f);
        vec3 deDia = new vec3(1.25f, 1.15f, 0.98f);
        vec3 deNoche = new vec3(0.17f, 0.22f, 0.36f);
        vec3 tonoLuz = mix(deDia, deNoche, Ajustes.Noche);
        vec3 cielo = tonoLuz * (0.28f + 0.22f * n.Y);
        vec3 salida = color * (tonoLuz * suave + cielo * abierto);

        // 7. El oro no tiene color propio: refleja. Arriba ve el cielo y abajo la calle.
        vec3 r = reflect(-camara, n);
        vec3 reflejo = tonoLuz * (0.25f + 0.75f * smoothstep(-0.5f, 0.8f, r.Y)) + tonoLuz * (brillo * 2.5f);
        vec3 deOro = new vec3(1f, 0.62f, 0.2f) * (reflejo * (0.45f + 0.55f * abierto));
        salida = mix(salida, deOro, oro);

        // 8. El camino de la luz: sube por los lados y, arriba, va de las puntas al centro.
        float subida = q.Z / 3.9f * 0.6f;
        float cruce = 0.6f + 0.4f * (1f - Saturar(abs(q.X) / 2.1f));
        float camino = mix(subida, cruce, step(3.84f, q.Z));
        float falta = Ajustes.Despertar * 1.15f - camino;
        float encendido = smoothstep(0f, 0.06f, falta);
        float punta = encendido * (1f - smoothstep(0f, 0.14f, falta));

        // 9. ¿Qué tira de la imagen es? La V lo dice. En las estriadas brilla el fondo.
        float estrias = step(0.5f, pixel.Uv.Y) * step(pixel.Uv.Y, 0.75f) * piedra;
        float fondo = estrias * smoothstep(0.45f, 0.1f, altura) * 0.75f;
        float latido = 0.85f + 0.15f * sin(Datos.Time * 2f - camino * 14f);
        float luzPropia = max(oro, fondo) * (encendido * latido + punta * 2f);
        vec3 tono = Tres(Ajustes.ColorLuz);
        salida = salida + tono * (luzPropia * 0.9f) + new vec3(1f, 1f, 1f) * (luzPropia * luzPropia * 0.16f);

        // 10. Lo que está cerca del adorno recibe parte de esa luz.
        float alArco = abs(length(new vec2(q.X, max(q.Z - 2.3f, 0f))) - 0.93f);
        float aLosLados = abs(abs(q.X) - 1.55f);
        float cerca = exp(-min(alArco, aLosLados) * 3.2f) * step(q.Z, 3.84f) + exp(-abs(q.Z - 4.25f) * 3f) * 0.7f;
        salida = salida + (color + new vec3(0.03f, 0.03f, 0.03f)) * tono * (cerca * encendido * 0.55f * abierto);

        // 11. El cristal: dentro hay una lámpara.
        float calor = exp(-length(new vec2(q.X, q.Z - 2.35f)) * 1.6f);
        vec3 ventana = new vec3(1f, 0.58f, 0.22f) * (calor * (0.25f + Ajustes.Noche * 0.9f)) + cielo * 0.25f;
        salida = mix(salida, ventana, cristal);
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `MapaDatos` | Una sola lectura da los tres números: `X`, `Y` y `Z` |
| `LeerNormal` | La misma del cofre. Funciona aunque la UV esté girada |
| 3 | Suma la altura y un grano irregular. Si pasa de `aguante`, el oro se ha ido |
| 5 | El hueco se oscurece |
| 7 | El oro se pinta con lo que refleja: cielo arriba, calle abajo |
| 8 | El número del camino, y la comparación con lo avanzado |
| 9 | Pregunta en qué tira está, por su V |
| 10 | La pared cerca de un adorno encendido también se ilumina |

**¿Por qué la V de los canales va de 0.5 a 0.75, si en Blender va de 0.25 a 0.5?** Blender cuenta la V desde abajo. El archivo `.glb` la cuenta desde arriba. Si buscas una tira por su número, réstalo de 1.

**¿Por qué sirve preguntar por la tira?** Porque la imagen es la misma para todo el portal. La V dice qué adorno es, sin pintar nada más. Puedes hacer que solo las cuerdas brillen, o que solo el cielo se mueva.

### Míralo

1. Elige **Dorado** y arrastra `portal.glb`.
2. Mueve `Despertar` de 0 a 1, despacio. Sigue la luz.
3. Ponlo en 0 y baja `Noche` a 0. Ahora mira el oro.
4. Sube `Desgaste`. Se va primero del centro de las lunas y de los óvalos.
5. Baja `Relieve` a 0. Las piezas vuelven a ser cajas: todo ese relieve era la imagen.
6. Mueve `Suciedad` y cambia `ColorLuz`.

![La luz recorre el portal](../../assets/blender/es/see-ornament.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Se ve un corte cada 2 metros | Un adorno no continúa al otro lado | Repítelo cada 1, 0.5, 0.2 o 0.1 |
| La imagen sale negra | El rayo no encuentra relieve | Sube **Extrusion** y comprueba que hay un fondo |
| El relieve parece hundido | La imagen de normales está en **sRGB** | Ponla en **Non-Color** |
| Asoma la tira de al lado | La UV toca el borde de la tira | Encógela un poco: `S`, `Y`, `0.98` |
| El adorno es más grande en una pieza | **Cube Size** no es el mismo | Siempre `2` |
| Los óvalos se deforman | La cara es más ancha arriba y su UV no | Ensancha también la UV |

## Retos

1. Añade una cara al capitel para que tenga dos filas de óvalos.
2. Cambia la tira del cielo por hojas. ¿Cuántas piezas del portal cambian solas?
3. En el shader, haz que la luz baje en vez de subir. Solo cambia una cuenta.
4. Haz que `Desgaste` sea mayor cerca del suelo, donde la gente apoya la mano.

## Archivos

- [trim-sheet.blend](/assets/blender/files/trim-sheet.blend): el relieve, el material `Data` y las dos imágenes.
- [portal.blend](/assets/blender/files/portal.blend): el portal, con sus UV y sus colores.
- [portal.glb](/assets/blender/files/portal.glb): para el visor.

## Explícalo tú

Alguien te dice que para hacer un palacio hacen falta cien texturas. Explícale cómo lo harías con una, y por qué cada tira tiene que ir de borde a borde.
