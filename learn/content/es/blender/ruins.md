---
title: Desgaste, roturas y ruinas
summary: Gasta una piedra, rompe una columna y derrumba un muro. Aprende a contar qué pasó, guarda los rincones en los vértices y haz crecer musgo con un shader.
order: 23
part: Entornos
---

**El problema:** quieres una ruina. Coges un edificio, borras trozos al azar y tiras unas piedras. El resultado parece un edificio sin terminar. ¿Qué le falta?

Le falta una historia. Cada cosa rota se rompió por algo y cayó en algún sitio. Hoy gastas una piedra, rompes una columna y derrumbas un muro. Al final, un shader cubre todo de musgo.

![La misma ruina, con el musgo creciendo](../../assets/blender/ruins-moss.jpg)

## Tres preguntas antes de romper nada

| Pregunta | En nuestro templo | Qué se ve |
| --- | --- | --- |
| ¿Qué pasó? | Un temblor empujó desde la derecha | Las columnas caen todas hacia la izquierda |
| ¿Cuánto tiempo hace? | Siglos | Las piedras viejas tienen los bordes gastados |
| ¿Quién vino después? | Nadie | Nadie ha recogido los trozos |

Con esas respuestas, ya no decides al azar. Tienes tres reglas:

- **Lo que falta arriba está abajo.** Si al muro le faltan diez bloques, hay un montón al pie.
- **Lo grande cae cerca y lo pequeño llega lejos.** Un bloque pesado se queda donde cae. Las esquirlas rebotan.
- **Lo que sostiene peso dura más.** Las esquinas y las columnas siguen en pie cuando el techo ya no está.

![Una columna caída en fila y un montón al pie del muro](../../assets/blender/ruins-falls.jpg)

Mira la columna del suelo. Sus trozos están en fila, en el orden en que estaban de pie, y cada rotura encaja con la siguiente. Nadie te lo explica, pero sabes que era una columna y hacia dónde cayó.

## Gastar y romper no son lo mismo

| | Gastar | Romper |
| --- | --- | --- |
| Cuánto tarda | Siglos | Un segundo |
| Dónde | En los bordes y donde se pisa | Por donde cede la piedra |
| Forma | Redonda y suave | Con esquinas vivas |
| Color | Gris, sucio | Claro: es piedra nueva por dentro |

Una ruina creíble tiene las dos cosas. Si todo está redondeado, parece jabón. Si todo está roto, parece que ha pasado ayer.

## Una piedra gastada

1. Añade un cubo de `1.4`, `0.7`, `0.6` en `0`, `0`, `0.3`. Llámalo `Stone`. Pulsa `Ctrl + A` y elige **All Transforms**.
2. Entra con `Tab` y pulsa `A`. Con `F3`, escribe `subdivide`. Abre el panel de abajo y pon **Number of Cuts** en `5`.
3. Con `F3`, escribe `randomize`. En el panel, pon **Amount** en `0.03`.
4. Pulsa `A`. Con `F3`, escribe `bisect`, y arrastra una línea que corte una esquina.
5. En su panel, marca **Fill** y **Clear Outer**. Sal con `Tab`.

![Subdividir, mover los puntos y cortar una esquina](../../assets/blender/clips/c23-stone.mp4)

**¿Qué hace cada uno?** `Subdivide` añade puntos: sin ellos no hay nada que mover. `Randomize` mueve cada uno en una dirección distinta. `Bisect` corta el modelo con un plano.

**¿Qué son Fill y Clear Outer?** El plano deja dos lados. **Clear Outer** borra el de fuera. **Fill** tapa el agujero.

**¿Por qué 0.03?** Son tres centímetros en una piedra de metro y medio. Con `0.1`, que es lo que pone Blender, la piedra parece papel arrugado. El desgaste casi no cambia la silueta.

Haz cuatro o cinco piedras distintas. Girándolas, parecen veinte.

## Una columna rota

Aquí no mueves los puntos de la columna. Haces un **molde de la rotura** y se lo restas.

1. Añade un cilindro de `0.84`, `0.84`, `4.6` en `0`, `0`, `2.3`. Llámalo `Column`.
2. Añade un cubo de `1.4`, `1.4`, `3` en `0`, `0`, `3.9`, con giro `0`, `14`, `0`. Llámalo `Break`. Pulsa `Ctrl + A` y elige **Scale**.
3. Entra con `Tab`. Haz `subdivide` con `9` cortes y `randomize` con `0.12`. Sal con `Tab`.
4. Elige la columna y añade un **Boolean**. En **Object**, elige `Break`.
5. Elige `Break` y pulsa `H`.

![Un cubo arrugado rompe la columna](../../assets/blender/clips/c23-snap.mp4)

**¿Por qué girar el cubo 14 grados?** Una columna empujada desde un lado no se parte recta. Se abre por ese lado y se astilla por el otro. La rotura queda inclinada, y el lado bajo dice desde dónde vino el golpe.

**¿Por qué aplicar la escala?** `Randomize` mide en el espacio del objeto. Sin aplicarla, movería más a lo largo que a lo ancho.

**¿Y el otro trozo?** Duplica la columna, y en su **Boolean** cambia **Difference** por **Intersect**. Sale justo la parte que faltaba, y las dos roturas encajan. Túmbala en el suelo.

## Un muro que se cae

Un muro roto no es un plano con un borde en zigzag. Está hecho de bloques, y se rompe **por las juntas**, porque la masa que los une es más débil que la piedra.

1. Haz el muro con bloques de `0.85`, `0.5`, `0.41`, en filas cada `0.43`. Mueve medio bloque las filas impares. Únelos con `Ctrl + J`.
2. Elige el muro y entra con `Tab`. Pulsa `A`, `P` y elige **By Loose Parts**. Sal con `Tab`.
3. Pulsa `A`. Con `F3`, escribe `origin to geometry`.
4. Con `F3`, escribe `randomize transform`. Pon `0.02` en los tres **Location** y `2` en los tres **Rotation**.
5. Elige con `Shift` los bloques de una esquina de arriba, en forma de escalera. Pulsa `X` y elige **Delete**.
6. Elige uno del borde. Pulsa `G`, `Y`, `-1.3` y `G`, `Z`, `-2.95`. Gíralo con `R`, `X`, `38` y `R`, `Z`, `25`.

![Los bloques se separan, se mueven un poco y caen](../../assets/blender/clips/c23-wall.mp4)

**¿Por qué en escalera?** Cada bloque se apoya en dos. Si quitas uno, los de encima pierden apoyo. Por eso un muro roto siempre baja en escalones, y nunca queda un bloque en el aire.

**¿Por qué mover el origen?** Al separarlos, los 56 bloques comparten el mismo punto de giro. Si giraras así, cada uno daría una vuelta alrededor del centro del muro. `Origin to geometry` pone el punto de cada uno en su centro.

**¿Por qué tan poco: 2 centímetros y 2 grados?** Es un muro que sigue en pie. Solo tiene que dejar de ser perfecto.

## Monta la ruina

Ahora tienes las piezas. Colócalas con las tres reglas.

1. **El suelo.** Losas de `0.87`, con 3 centímetros entre ellas. Quita una de cada diez. Inclina un poco más las de los bordes: la tierra de ahí cede.
2. **Lo que sigue en pie.** Tres columnas de un lado, con su viga. Es la parte que da altura.
3. **Lo que cayó.** La columna en fila, hacia la izquierda. Una viga con un extremo en el suelo y el otro apoyado en una columna.
4. **El montón.** Al pie de la esquina rota. Los bloques grandes dentro, los pequeños alrededor.
5. **Un hueco para pasar.** Deja un camino libre de un metro y medio. El jugador lo verá sin que se lo señales.

**¿Por qué está apoyada la viga?** Es una línea inclinada en un sitio lleno de líneas rectas. El ojo va a ella antes que a nada. Úsala una vez, cerca de lo que quieras que se vea.

## Con shaders: el musgo que crece

Podrías pintar el musgo en una textura. Pero entonces sería siempre el mismo. Un shader puede decidir en cada punto **si el musgo ya ha llegado**.

**¿Dónde empieza el musgo?** Piensa en un muro de verdad. En los rincones, porque guardan agua. Cerca del suelo. Encima de las cosas y no debajo. Y casi nunca en una rotura reciente.

**¿Qué sabe ya el shader?** La altura y hacia dónde mira cada punto. No sabe si un punto está en un rincón: solo ve ese punto, no sus vecinos. Eso lo calcula Blender una vez y lo guarda en el color del vértice.

| Canal | Qué guarda |
| --- | --- |
| Rojo | 1 en las roturas |
| Verde | 1 al aire libre, 0 en un rincón |
| Azul | 1 en la tierra |

Se llama **Ambient Occlusion** (oclusión ambiental). Desde cada punto, Blender mira en muchas direcciones y cuenta cuántas están libres.

1. En cada objeto, llama `Mask` a su atributo de color. Pinta la piedra de `00FF00`, las roturas de `FFFF00` y la tierra de `00FFFF`.
2. Añade otro atributo de color, de tipo **Vertex**. Llámalo `Color` y déjalo elegido.
3. Crea un material `Mix` y ponlo en todos los objetos. En **Shading**, añade un **Color Attribute** con `Mask` y un **Separate Color**.
4. Añade un **Ambient Occlusion** con **Distance** `1.2`, y un **Combine Color**.
5. Conecta el rojo con el rojo y el azul con el azul. En el verde, conecta **AO**. Lleva el resultado a un **Emission**, y este a la salida.
6. En la pestaña **Render**, elige **Cycles**. En **Bake**, pon **Bake Type** en **Emission**. En **Output**, cambia **Target** a **Active Color Attribute**.
7. Elige todos los objetos con `A` y pulsa **Bake**.

![Blender guarda los rincones en los vértices](../../assets/blender/clips/c23-bake.mp4)

**¿Por qué no en una imagen?** Una imagen necesita una UV sin repetir, y aquí hay 275 piedras. Un rincón es algo suave: basta un dato por vértice. Sale gratis, porque el modelo ya guarda ese color.

**¿Por qué 1.2 metros?** Es hasta dónde mira. Con 10 centímetros solo salen las juntas. Con 10 metros, el templo entero queda en sombra. Un metro es el tamaño de los huecos que importan aquí.

Conecta `Color` a **Base Color** en el material final y exporta como `ruins.glb`.

Crea `Musgo.cs`:

```csharp title="Musgo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesMusgo
{
    public float Crecer;        // ui: 0..1 default 0.6
    public float Humedad;       // ui: 0..1 default 0.5
    public float Flores;        // ui: 0..1 default 0.5
    public float Brillo;        // ui: 0..1 default 0.25
    public float Tarde;         // ui: 0..1 default 0.5
    public vec4 ColorMusgo;     // ui: color default 0.24,0.42,0.1
}

public class Musgo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesMusgo Ajustes;

    // Un metro en el visor: 2 / 17.2.
    protected const float Metro = 0.11628f;

    protected static float Azar(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Manchas suaves en el espacio: las ocho esquinas de un cubo, mezcladas.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    // Del visor a los metros de Blender.
    protected static vec3 EnMetros(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y) / Metro + new vec3(0f, 0f, 2.844f);
    }

    // Cuándo llega el musgo a un punto: 0 al principio, 1 al final.
    protected static float Turno(vec3 q, float arriba, float abierto)
    {
        float sombra = 1f - abierto;
        float alto = Saturar(q.Z / 6f);
        float suerte = Manchas(q * 0.9f) * 0.6f + Manchas(q * 2.6f) * 0.4f;
        return Saturar(0.78f + alto * 0.3f - sombra * 0.7f - arriba * 0.12f + (suerte - 0.5f) * 1.5f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. El musgo tiene grosor: lo que ya ha crecido sube unos centímetros.
        vec3 q = EnMetros(vertice.Position);
        float turno = Turno(q, 0.5f, vertice.Color.Y);
        float grueso = smoothstep(0f, 0.3f, Ajustes.Crecer * 1.12f - turno) * 0.035f;
        Vertice copia = vertice;
        copia.Position = vertice.Position + new vec3(0f, grueso * Metro, 0f);
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 2. Lo que Blender ha guardado en los vértices.
        vec3 P = pixel.Punto;
        vec3 q = EnMetros(P);
        vec3 n = normalize(pixel.Normal);
        float rota = smoothstep(0.3f, 0.7f, pixel.Color.X);
        float abierto = pixel.Color.Y;
        float tierra = smoothstep(0.3f, 0.7f, pixel.Color.Z);

        // 3. La piedra: por fuera, gris y con manchas. Por dentro, clara y nueva.
        float grandes = Manchas(q * 0.7f);
        float medianas = Manchas(q * 3.1f);
        float finas = Manchas(q * 17f);
        float piel = grandes * 0.45f + medianas * 0.35f + finas * 0.2f;
        vec3 vieja = new vec3(0.42f, 0.4f, 0.36f) * (0.55f + piel * 0.8f);
        vec3 nueva = new vec3(0.72f, 0.64f, 0.5f) * (0.75f + finas * 0.4f);
        vec3 color = mix(vieja, nueva, rota * 0.85f);
        color = mix(color, new vec3(0.17f, 0.13f, 0.08f) * (0.6f + medianas * 0.5f + finas * 0.3f), tierra);

        // 4. Los líquenes: manchas pálidas donde da el aire.
        float liquen = smoothstep(0.66f, 0.72f, Manchas(q * 5.3f + new vec3(4f, 7f, 1f))) * abierto * (1f - tierra) * (1f - rota);
        color = mix(color, new vec3(0.62f, 0.6f, 0.42f), liquen * 0.55f);

        // 5. La humedad oscurece: lo más bajo y los rincones.
        float mojado = Ajustes.Humedad * Saturar(0.35f + (1f - abierto) * 0.9f - q.Z * 0.08f);
        color = color * (1f - mojado * 0.5f);

        // 6. ¿Ha llegado el musgo? Compara el turno de este punto con lo que ha crecido.
        float turno = Turno(q, max(n.Y, 0f), abierto) + (finas - 0.5f) * 0.12f + tierra * 0.05f;
        float falta = Ajustes.Crecer * 1.12f - turno - rota * 0.18f;
        float musgo = smoothstep(0f, 0.05f, falta);
        float espeso = smoothstep(0f, 0.35f, falta);

        // 7. El musgo por dentro: matas pequeñas, oscuras abajo y claras arriba.
        float matas = Manchas(q * 9f) * 0.5f + Manchas(q * 24f) * 0.5f;
        vec3 verde = Tres(Ajustes.ColorMusgo);
        vec3 hondo = verde * 0.16f;
        vec3 claro = verde * 0.95f + new vec3(0.04f, 0.04f, 0f);
        vec3 deMusgo = mix(hondo, claro, matas * (0.4f + espeso * 0.6f));
        deMusgo = mix(deMusgo, deMusgo * new vec3(1.7f, 1.15f, 0.5f), smoothstep(0.4f, 0.8f, medianas) * 0.8f);
        color = mix(color, deMusgo, musgo);
        float pasoX = Manchas((q + new vec3(0.02f, 0f, 0f)) * 24f) - Manchas((q - new vec3(0.02f, 0f, 0f)) * 24f);
        float pasoY = Manchas((q + new vec3(0f, 0.02f, 0f)) * 24f) - Manchas((q - new vec3(0f, 0.02f, 0f)) * 24f);
        n = normalize(n - new vec3(pasoX, 0f, -pasoY) * (musgo * 0.9f));

        // 8. Las flores: un punto en cada casilla, solo sobre musgo espeso y mirando al cielo.
        vec3 casilla = floor(q * 9f);
        vec3 centro = casilla + new vec3(0.3f + 0.4f * Azar(casilla), 0.3f + 0.4f * Azar(casilla + new vec3(5f, 1f, 2f)), 0.5f);
        vec2 hasta = new vec2(q.X * 9f - centro.X, q.Y * 9f - centro.Y);
        float abre = step(1f - Ajustes.Flores * 0.45f * smoothstep(0.45f, 0.75f, grandes), Azar(casilla + new vec3(2f, 8f, 3f))) * smoothstep(0.25f, 0.5f, falta) * step(0.6f, pixel.Normal.Y);
        float petalos = smoothstep(0.24f, 0.18f, length(hasta) * (1f + 0.35f * cos(atan(hasta.Y, hasta.X) * 5f))) * abre;
        float corazon = smoothstep(0.09f, 0.06f, length(hasta)) * abre;
        vec3 deFlor = mix(new vec3(0.85f, 0.82f, 0.95f), new vec3(1f, 0.7f, 0.12f), corazon);
        color = mix(color, deFlor, max(petalos, corazon));

        // 9. La luz: un sol bajo, el cielo, y un poco de luz que atraviesa el musgo.
        vec3 luz = HaciaLaLuz();
        vec3 camara = HaciaLaCamara(P);
        vec3 deSol = mix(new vec3(1.15f, 1.12f, 1.05f), new vec3(1.5f, 0.92f, 0.5f), Ajustes.Tarde);
        vec3 deCielo = mix(new vec3(0.42f, 0.5f, 0.6f), new vec3(0.32f, 0.33f, 0.48f), Ajustes.Tarde);
        float directa = max(dot(n, luz), 0f);
        float suave = mix(directa, Saturar(dot(n, luz) * 0.6f + 0.4f), musgo);
        float hueco = abierto * abierto;
        vec3 salida = color * (deSol * suave * (0.35f + 0.65f * hueco) + deCielo * (0.35f + 0.35f * n.Y) * hueco);
        float brilla = pow(max(dot(n, normalize(luz + camara)), 0f), 30f) * mojado * (1f - musgo);
        salida = salida + deSol * (brilla * 0.5f);

        // 10. El borde que avanza brilla un poco.
        float frente = musgo * (1f - smoothstep(0f, 0.1f, falta));
        salida = salida + (verde * 1.6f + new vec3(0.02f, 0.16f, 0.06f)) * (frente * Ajustes.Brillo);
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `Turno` | Da a cada punto un número: cuándo le toca. Un rincón, pronto. Una viga alta, tarde |
| 1 | Levanta 3 centímetros lo que ya tiene musgo |
| 3 | Dos piedras: la vieja por fuera y la nueva en las roturas |
| 5 | El agua oscurece. También donde hay rincones |
| 6 | Compara `Crecer` con el turno. Lo que sobra es lo espeso que está |
| 7 | Matas claras y oscuras, y una normal que se mueve con ellas |
| 8 | Flores solo donde el musgo es espeso y mira al cielo |
| 10 | Una línea más clara en el borde que avanza |

**¿Por qué un turno y no un sí o un no?** Con un sí o un no, tendrías una sola foto. Con un turno tienes todas: mueves un número, y el musgo avanza siempre por el mismo camino. Esta idea sirve para mucho más: nieve que cuaja, óxido, fuego que quema un papel.

**¿Para qué sirve el azar?** Sin él, el borde seguiría la forma exacta de los rincones, y se vería el cálculo. Las manchas lo desordenan.

**¿Por qué la luz atraviesa el musgo?** Son hojas muy finas. Por eso, donde hay musgo, la parte en sombra nunca queda negra.

### Míralo

1. Elige **Musgo** y arrastra `ruins.glb`.
2. Lleva `Crecer` a 0 y súbelo despacio. Mira por dónde empieza.
3. Mueve `Humedad`. La piedra se oscurece desde abajo.
4. Mueve `Flores`.
5. Sube `Brillo`. El borde del musgo se enciende.
6. Cambia `ColorMusgo` a un rojo oscuro. Ahora es otra planta, y otro mundo.

![El musgo avanza por la ruina](../../assets/blender/es/see-ruins.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La ruina parece un edificio sin acabar | Faltan trozos arriba y no hay nada abajo | Pon en el suelo lo que quitaste |
| Hay un bloque que flota | Le quitaste los de debajo | Quítalo también |
| La piedra parece papel arrugado | **Amount** es muy alto | Baja a 0.03 |
| Al girar los bloques, el muro explota | Todos giran alrededor del mismo punto | `Origin to geometry` antes de girar |
| El **Bake** dice que falta una imagen | **Target** sigue en **Image Textures** | Elige **Active Color Attribute** |
| El musgo sale igual por todas partes | El verde vale 1 en todo el modelo | Mira el color en la vista: los rincones deben ser oscuros |

## Retos

1. Cuenta otra historia: un incendio. ¿Qué falta primero? ¿Qué color tienen las paredes?
2. Convierte el musgo en nieve. Pista: solo te importa hacia dónde mira el punto.
3. Haz que el musgo crezca desde un punto, por ejemplo una fuente. Suma al turno la distancia hasta ella.
4. Haz que `Crecer` suba solo con `Time`, y que vuelva a 0 cada veinte segundos.

## Archivos

- [ruins.blend](/assets/blender/files/ruins.blend): la ruina, con el material `Mix` listo para el **Bake**.
- [ruins.glb](/assets/blender/files/ruins.glb): para el visor.

## Explícalo tú

Un amigo ha llenado su castillo de grietas, piedras y musgo, todo repartido por igual. Dice que aun así no parece antiguo. ¿Qué tres preguntas le harías?
