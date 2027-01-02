---
title: Manos y pies
summary: Haz una mano con una caja, dobla sus dedos por donde se doblan de verdad y guarda el grosor de la carne. El shader hace pasar la luz entre los dedos.
order: 37
part: Personajes y criaturas
---

**El problema:** tu personaje tiene una buena cara y unas manos que parecen guantes. Los dedos son iguales, salen en línea recta y el pulgar está pegado al lado.

Una mano tiene muchas piezas, pero todas siguen unas pocas medidas. Hoy las usas para hacer una mano, un pie y una luz que atraviesa los dedos.

![La misma mano en cuatro posturas](../../assets/blender/hands-poses.jpg)

## Las medidas de una mano

Pon tu mano delante de la cara. Mide desde la barbilla hasta la frente, casi hasta el pelo.

| Parte | Medida |
| --- | --- |
| Mano entera | Como la cara, unos 19 cm en un adulto |
| Palma | La mitad de la mano |
| Dedo corazón | La otra mitad |
| Cada trozo del dedo | Unos dos tercios del trozo anterior |
| Meñique | Llega a la última articulación del anular |

**¿Por qué no salen los dedos en línea recta?** Mira tu puño de frente. Los nudillos forman un arco: el del corazón es el más alto y el del meñique, el más bajo. Ese arco hace que una mano parezca una mano.

**¿Y el pulgar?** No sale del borde de arriba, como los otros. Sale de abajo, cerca de la muñeca, y mira hacia otro lado. Por eso puede tocar a los demás.

## Una mano desde una caja

En el capítulo anterior juntaste masas y las esculpiste. Aquí conviene otra forma: los dedos son finos y están muy juntos, y una caja con cortes los separa desde el principio.

1. Añade un `mesh cube` de `0.076` × `0.024` × `0.09` metros, a `0.045` de altura. Llámalo `Hand`.
2. Pulsa `Ctrl + A`, **All Transforms**.
3. Entra con `Tab`. Haz tres cortes a lo alto con `Ctrl + R` y la rueda. Ahora hay cuatro columnas, una por dedo.
4. Haz dos cortes a lo ancho.
5. Pulsa `3` y elige la cara de arriba de una columna. Pulsa `I`, `0.0015`, para dejar un borde.
6. Extruye tres veces con `E`. Después de cada una, hazla más pequeña con `S`.
7. Repite en las otras tres columnas.
8. Elige la punta del meñique, pulsa `Ctrl + Numpad +` cuatro veces y bájalo con `G`, `Z`, `-0.008`.
9. Para el pulgar, elige la cara de abajo del lado. Extruye, gira con `R`, `Y`, `-38`, y extruye dos veces más.
10. Sal y pulsa `Ctrl + 2`.

![Cuatro columnas, cuatro dedos y un pulgar](../../assets/blender/clips/c37-palm.mp4)

| Dedo | Primer trozo | Segundo | Tercero |
| --- | --- | --- | --- |
| Meñique | 0.031 | 0.021 | 0.017 |
| Anular | 0.042 | 0.028 | 0.021 |
| Corazón | 0.046 | 0.030 | 0.022 |
| Índice | 0.042 | 0.026 | 0.020 |

**¿Para qué sirve el borde de `0.0015`?** Sin él, dos dedos vecinos comparten la misma línea y salen pegados. Con él, cada dedo tiene su propia base y queda un hueco entre los dos.

**¿Qué hace `Ctrl + Numpad +`?** Añade a la selección las caras de al lado. Desde la punta, cada pulsación baja un trozo por el dedo. Si tu teclado no tiene números aparte, busca `select more` con `F3`.

## Doblar un dedo

Un dedo no se curva como una cuerda. Son tres trozos rectos que giran en tres sitios.

1. Pulsa `.` y elige **3D Cursor**. Ahora todo gira alrededor del cursor.
2. Pulsa `2` y elige el anillo del nudillo con `Alt` y clic.
3. Busca `cursor to selected` con `F3`. El cursor salta al centro del nudillo.
4. Pulsa `3`, elige la punta y pulsa `Ctrl + Numpad +` tres veces. Tienes el dedo entero.
5. Gira con `R`, `X`, `34`.
6. Repite en la segunda articulación con `38` grados y en la última con `24`.

![El cursor es el eje de cada giro](../../assets/blender/clips/c37-curl.mp4)

**¿Por qué no girar sin mover el cursor?** El dedo giraría alrededor de su propio centro. La base se saldría de la mano.

**¿Cuánto se dobla cada una?** La segunda es la que más se dobla. La última casi no se dobla sola: sigue a la segunda.

| Postura | Nudillo | Segunda | Última |
| --- | --- | --- | --- |
| Mano relajada | 15 | 20 | 10 |
| Coger una bola | 35 | 40 | 25 |
| Puño | 85 | 100 | 65 |

**¿Están todos los dedos igual de doblados?** Nunca, en una mano relajada. El índice está casi recto y el meñique es el que más se cierra. Cuando copias el mismo ángulo en los cuatro, la mano parece un rastrillo.

## Pliegues y almohadillas

Abre [hand-start.blend](/assets/blender/files/hand-start.blend): es una mano lisa con muchos más vértices. Ahora sí toca esculpir.

1. Con `V`, sube las tres almohadillas: la del pulgar, la del lado del meñique y la que está debajo de los dedos.
2. Con `Shift + C`, marca la línea que rodea el pulgar.
3. Marca las dos líneas que cruzan la palma.
4. En cada dedo, marca un pliegue en cada articulación.
5. Da la vuelta a la mano. Con un pincel fino, sube un tendón desde cada nudillo hasta la muñeca.

![Las líneas están donde la mano se dobla](../../assets/blender/clips/c37-lines.mp4)

**¿Cómo sabes dónde va una línea?** Cierra la mano despacio y mírala. La piel se dobla siempre por el mismo sitio, y ahí se queda la marca. La línea del pulgar aparece cuando el pulgar cruza la palma.

**¿Por qué los dedos parecen más largos por detrás?** Por delante, la piel entre los dedos tapa casi la mitad del primer trozo. Por detrás, el dedo empieza en el nudillo.

## Las uñas

1. Añade un `mesh cube` de `0.0125` × `0.003` × `0.016` metros. Colócalo en la punta del dedo, con su misma inclinación.
2. Pulsa `Ctrl + A`, **Scale**.
3. Entra con `Tab` y busca `subdivide` dos veces.
4. Sal y añade un modificador **Simple Deform**. Elige **Bend**, el eje `Z` y `-75` grados.
5. Pulsa `Ctrl + 2` para redondear las esquinas.
6. Copia la uña en los otros dedos.

![Una placa pequeña, doblada sobre el dedo](../../assets/blender/clips/c37-nail.mp4)

**¿Por qué subdividir antes de doblar?** Un modificador solo mueve vértices. Una caja tiene ocho, todos en las esquinas. Sin vértices en el centro, no hay nada que doblar.

**¿Por qué no pintar la uña y ya está?** De lejos, basta con pintarla. De cerca, la uña tiene un borde, sobresale un poco y brilla de otra manera.

## El pie

El pie es una cuña: alto en el tobillo y bajo en los dedos. Por dentro tiene un arco que no toca el suelo.

1. Añade un `mesh cube` de `0.09` × `0.2` × `0.06` metros y aplícalo con `Ctrl + A`.
2. Haz cuatro cortes a lo largo y tres a lo ancho.
3. Mueve los cortes largos hacia el lado de fuera. La columna del dedo gordo tiene que ser la más ancha.
4. Baja la parte de delante: elige sus cinco caras, pulsa `S`, `Z`, `0.45`, y bájalas.
5. Elige las caras de arriba, detrás, y extruye dos veces. Es el tobillo.
6. Extruye los cinco dedos, del pequeño al gordo.
7. Sal y pulsa `Ctrl + 2`.

![Una cuña, un tobillo y cinco dedos](../../assets/blender/clips/c37-foot.mp4)

| Medida | Cuánto |
| --- | --- |
| Largo del pie | Como el antebrazo, del codo a la muñeca |
| Tobillo de dentro | Más alto que el de fuera |
| Dedos | Su línea baja hacia el pequeño |
| Talón | Sobresale por detrás de la pierna |

**¿Hay que hacer siempre los pies?** No. Si tu personaje lleva botas, haz las botas y borra el pie. Nadie lo va a ver, y son triángulos que puedes gastar en la cara.

## Con shaders: luz entre los dedos

Pon una linterna detrás de tu mano, a oscuras. Los dedos se ven rojos y la palma no. La luz entra en la carne, se reparte y pierde casi todo el color menos el rojo. Donde hay poca carne, sale por el otro lado.

El shader necesita saber cuánta carne hay en cada punto. No puede medirla mientras dibuja, pero Blender sí, una sola vez.

### Guardar el grosor

1. Prepara el horneado del capítulo 23, con un atributo de color y un material con **Emission**.
2. En **Shading**, añade un nodo **Ambient Occlusion**. Marca **Inside** y pon **Distance** a `0.03`.
3. Añade **Invert Color**. Conecta **AO** con su **Color**, y su salida con el **Color** de **Emission**.
4. En **Layout**, elige **Active Color Attribute** como destino y pulsa **Bake**.

![Blanco donde la carne es fina](../../assets/blender/clips/c37-thick.mp4)

**¿Qué hace Inside?** El nodo lanza rayos desde cada punto y mira si chocan con algo. Normalmente los lanza hacia fuera. Con **Inside**, los lanza hacia dentro del modelo. Si chocan pronto con la otra pared, la carne es fina.

**¿Por qué `0.03`?** Es la distancia máxima, en metros. Un dedo mide menos de 2 centímetros y la palma, algo más. Con 3 centímetros, el nodo los distingue. Con un metro, toda la mano saldría igual.

![La luz desde la palma y desde el dorso](../../assets/blender/hands-light.jpg)

| Dato | Para qué |
| --- | --- |
| `U` igual a 0, 1 o 2 | Piel, uña o bola de fuego |
| Rojo | Lo fina que es la carne |
| Verde | Cuánto cielo ve |
| Azul | Dónde hay más sangre: nudillos y yemas |

Exporta como `hands.glb` y crea `Manos.cs`:

```csharp title="Manos.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesManos
{
    public float Fuego;         // ui: 0..1 default 0.7
    public float Contraluz;     // ui: 0..1 default 0.25
    public float Paso;          // ui: 0..1 default 0.7
    public float Sangre;        // ui: 0..1 default 0.6
    public float Grosor;        // ui: 0..1 default 0
    public vec4 ColorFuego;     // ui: color default 1,0.62,0.24
}

public class Manos : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesManos Ajustes;

    // Un metro en el visor.
    protected const float Metro = 3.10130f;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 n = normalize(pixel.Normal);
        vec3 ojo = HaciaLaCamara(P);
        vec3 fuego = Tres(Ajustes.ColorFuego);
        float fino = pixel.Color.X;
        float aire = pixel.Color.Y;
        float canto = 1f - Saturar(dot(n, ojo));

        // 1. El fuego de la bola tiembla un poco. Es una suma de ondas que no coinciden.
        float t = Datos.Time;
        float temblor = 0.86f + 0.08f * sin(t * 7.3f) + 0.06f * sin(t * 11.9f + 1.7f);
        float fuerza = Ajustes.Fuego * temblor;

        // 2. La bola: más clara en el centro que en el borde.
        if (pixel.Uv.X > 1.5f)
        {
            vec3 borde = fuego * 0.9f;
            vec3 corazon = new vec3(1f, 0.93f, 0.78f);
            vec3 bola = mix(corazon, borde, smoothstep(0.1f, 0.9f, canto));
            vec3 apagada = new vec3(0.1f, 0.09f, 0.1f);
            return new vec4(mix(apagada, bola, smoothstep(0f, 0.25f, fuerza)), 1f);
        }

        // 3. El color de la piel: más rojo en los nudillos y en las yemas. Las uñas, más claras.
        float una = step(0.5f, pixel.Uv.X);
        vec3 piel = new vec3(0.62f, 0.41f, 0.3f);
        vec3 roja = new vec3(0.66f, 0.27f, 0.21f);
        vec3 tonoUna = new vec3(0.72f, 0.48f, 0.42f);
        vec3 color = mix(piel, roja, pixel.Color.Z * Ajustes.Sangre);
        color = mix(color, tonoUna, una);

        // 4. El sol suave y el cielo.
        vec3 luz = HaciaLaLuz();
        float sol = Saturar(dot(n, luz) * 0.75f + 0.25f) * aire;
        float cielo = (0.6f + 0.4f * n.Y) * aire;
        vec3 luces = new vec3(0.42f, 0.38f, 0.36f) * sol + new vec3(0.07f, 0.1f, 0.17f) * cielo;

        // 5. La bola ilumina lo que mira hacia ella. De lejos, menos.
        vec3 sitio = new vec3(-0.0540f, -0.0103f, -0.0641f) * Metro;
        vec3 hacia = sitio - P;
        float lejos = length(hacia) / Metro;
        vec3 dir = hacia / max(length(hacia), 0.0001f);
        float cae = fuerza * 0.0042f / (lejos * lejos + 0.0006f);
        float mira = Saturar(dot(n, dir) * 0.85f + 0.15f) * aire;
        luces = luces + fuego * (mira * cae);

        // 6. La luz que entra por el otro lado: pasa donde la carne es fina y sale roja.
        vec3 carne = new vec3(1f, 0.16f, 0.06f);
        float detras = Saturar(0.35f - dot(n, dir));
        float pasa = pow(fino, 1.4f) * Ajustes.Paso;
        vec3 dentro = carne * fuego * (detras * pasa * cae * 5f);
        vec3 atras = normalize(new vec3(-0.35f, 0.3f, -1f));
        float mirando = pow(Saturar(dot(-ojo, atras)), 2f);
        float sale = Saturar(0.6f + dot(n, atras)) * pasa * Ajustes.Contraluz;
        vec3 porDetras = carne * (sale * (0.9f + 2.2f * mirando));
        float orilla = pow(canto, 3f) * Saturar(dot(n, atras) + 0.5f) * Ajustes.Contraluz;

        // 7. Todo junto. El brillo es ancho en la piel y estrecho en la uña.
        vec3 medio = normalize(luz + ojo);
        float brillo = pow(Saturar(dot(n, medio)), mix(22f, 90f, una)) * mix(0.09f, 0.35f, una) * aire;
        vec3 salida = color * luces + dentro + porDetras + new vec3(1f, 0.8f, 0.65f) * (orilla * 0.9f) + brillo;
        vec3 medida = mix(new vec3(0.01f, 0.015f, 0.09f), new vec3(1f, 0.55f, 0.05f), fino * fino);
        salida = mix(salida, medida, Ajustes.Grosor);
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | El fuego tiembla con dos ondas que no coinciden |
| 3 | El color de la piel y de las uñas |
| 5 | La luz de la bola en las caras que la miran |
| 6 | La luz que atraviesa: solo donde la carne es fina |

**¿Cómo sabe qué lado está detrás?** La normal mira hacia fuera. Si apunta lejos de la bola, `dot(n, dir)` es negativo. Ese punto no recibe luz de frente, así que la que le llega ha cruzado la carne.

**¿Por qué dividir entre la distancia al cuadrado?** Al alejarse, la misma luz se reparte en más superficie. Al doble de distancia llega la cuarta parte. El número pequeño que se suma evita dividir entre cero.

**¿Es así como funciona la luz en la piel?** No del todo. De verdad, la luz rebota muchas veces dentro. Esto es una aproximación, y cuesta muy poco. En el capítulo 39 harás la piel completa.

### Míralo

1. Elige **Manos** y arrastra `hands.glb`.
2. Gira el modelo hasta ver la bola desde detrás de la mano.
3. Baja `Paso` a 0. La mano se apaga y parece de madera.
4. Sube `Grosor` a 1. Azul es mucha carne y naranja es poca.
5. Baja `Fuego` a 0 y sube `Contraluz`. Ahora la luz viene de detrás de la escena.
6. Cambia `ColorFuego` a azul. ¿Por qué ya casi no pasa luz?

![La bola, el grosor y la luz de detrás](../../assets/blender/es/see-hands.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La mano parece un guante | Los dedos salen de una línea recta | Baja el meñique y sube el corazón |
| La mano parece un rastrillo | Los cuatro dedos tienen el mismo ángulo | Dobla más el meñique y menos el índice |
| El dedo se sale al girar | El giro no está en la articulación | **Cursor to Selected** y **3D Cursor** |
| Los dedos salen pegados | Falta el borde en la base | `I`, `0.0015`, antes de extruir |
| La uña no se dobla | La caja no tiene vértices en el centro | `subdivide` antes del modificador |
| Toda la mano sale del mismo gris | **Distance** es demasiado grande | `0.03`, y comprueba la escala |

## Retos

1. Haz una mano que coge una taza. ¿Qué dedo no la toca?
2. Haz la mano de un niño: palma más gruesa y dedos más cortos.
3. Cambia el rojo de la parte 6 por verde. ¿De qué criatura podría ser?
4. Haz que la bola se apague y se encienda cada tres segundos.

## Archivos

- [hand-box.blend](/assets/blender/files/hand-box.blend): la mano hecha con una caja.
- [hand-start.blend](/assets/blender/files/hand-start.blend): la mano lisa, lista para esculpir.
- [foot-box.blend](/assets/blender/files/foot-box.blend): el pie hecho con una caja.
- [hands.blend](/assets/blender/files/hands.blend): las tres manos, el pie y la bola.
- [hands.glb](/assets/blender/files/hands.glb): para el visor.

## Explícalo tú

Has hecho una hoja de árbol y quieres que la luz del sol la atraviese. ¿Qué datos de la mano te sirven, cuáles no, y qué color cambiarías?
