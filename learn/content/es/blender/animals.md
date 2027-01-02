---
title: "Otros animales: elefante, aves, perros y roedores"
summary: Cuatro cuerpos muy distintos con las mismas preguntas, y un shader que les pone lunares, rayas o parches.
order: 45
part: Personajes y criaturas
---

**El problema:** ya tienes un caballo y un felino. Tu valle necesita veinte animales más. Si cada uno te cuesta un capítulo entero, el valle se queda vacío.

Lo que necesitas son preguntas que sirvan para cualquier animal. Y una forma de darles color sin pintar cada pelo.

![Cuatro animales y un solo shader](../../assets/blender/animals-four.jpg)

## Cuatro preguntas para cualquier animal

Antes de abrir Blender, mira una foto del animal y responde:

| Pregunta | Elefante | Grulla | Perro | Ardilla |
| --- | --- | --- | --- | --- |
| ¿Cuánto pesa? | Mucho: patas como columnas | Casi nada: patas como palos | Poco | Casi nada |
| ¿Dónde está el talón? | Cerca del suelo | A media pata | A un palmo | En el suelo, al sentarse |
| ¿Qué parte es enorme? | La trompa y las orejas | El cuello y las patas | El hocico | La cola y los ojos |
| ¿Qué hace con la boca? | Nada: usa la trompa | Pica | Muerde | Roe |

**¿Por qué empezar por el peso?** Porque decide las patas. Un animal pesado las pone rectas, debajo del cuerpo. Si las doblara, tendría que hacer fuerza todo el tiempo. Uno ligero puede doblarlas y salir corriendo.

**¿Y la parte enorme?** Es la que se reconoce de lejos. Hazla primero, y un poco más grande que en la foto.

## El elefante: una trompa con una curva

La trompa es un tubo que se dobla y se afina. En el capítulo 7 ya hiciste tubos con curvas.

1. Abre [animals-start.blend](/assets/blender/files/animals-start.blend). El elefante no tiene trompa.
2. Mira de lado con `3`. Añade una `curve bezier` y borra sus puntos.
3. Con `Ctrl + clic derecho`, pon ocho puntos desde la frente hasta el suelo. Los dos últimos suben.
4. Pulsa `A`, `V` y elige **Automatic**. La curva se suaviza.
5. En **Geometry**, sube **Depth** a `0.1` y activa **Fill Caps**.
6. Elige cada punto y cambia su radio con `Alt + S`: de `0.87` cerca de la frente a `0.25` en la punta.

![Ocho puntos y ocho grosores](../../assets/blender/clips/c45-trunk.mp4)

**¿Por qué una curva y no esculpir?** Porque todavía puedes moverla. Cambia un punto, y la trompa coge una manzana. Conviértela en malla solo cuando la postura te guste.

**¿Cómo se une a la cara?** Con el menú **Object** ▸ **Convert** ▸ **Mesh**, y después un **Remesh**. Las arrugas van al final, con **Crease Polish**: líneas que dan la vuelta al tubo, más juntas donde se dobla.

## El ave: las manos son alas

Un ave parece el animal más raro de todos. Comprueba que no lo es: usa la persona de palitos.

1. Muestra la colección `Bird` y elige `Body`.
2. Lleva la cabeza arriba. El cuello se estira mucho.
3. Pon el talón a media pata. La rodilla queda escondida entre las plumas.
4. Junta la grupa, la cadera y la espalda: el tronco es pequeño y va inclinado.
5. Ahora el brazo. La mano va hacia atrás, hasta la cola: es la punta del ala plegada.
6. Divide el cuello con `F3`, **Subdivide**, y mueve el punto nuevo para hacer una S.

![Un brazo doblado es un ala cerrada](../../assets/blender/clips/c45-bird.mp4)

**¿Entonces la rodilla de un ave no dobla al revés?** No. Lo que ves doblarse es el talón, como en el caballo.

**¿Y el ala abierta?** Es el mismo brazo, estirado. La harás en el capítulo 48, pluma a pluma.

## El perro: una forma y muchas razas

Un perro es casi un felino con el hocico largo y las patas menos dobladas. Lo difícil no es el primero, sino los otros diez. Para eso hay un objeto nuevo: **Lattice** (una jaula de puntos). Mueves la jaula y todo lo que hay dentro se deforma.

1. Muestra la colección `Dog`. Añade un `lattice` y llámalo `Cage`.
2. Escálalo hasta que el perro quepa dentro.
3. En sus propiedades, pon `2`, `3` y `4` en **Resolution**.
4. Elige el perro, añade el modificador **Lattice** y escribe `Cage` en **Object**.
5. Elige la jaula y entra en **Edit Mode**. Marca la fila de abajo con `B`.
6. Súbela con `G`, `Z`, `0.24`. Las patas se acortan.
7. Elige todo con `A` y alárgalo con `S`, `Y`, `1.3`.

![De pastor a perro salchicha](../../assets/blender/clips/c45-breed.mp4)

**¿Por qué no escalar las patas?** Al escalar una parte, aparece un borde donde empieza el cambio. La jaula reparte el cambio entre todos los puntos cercanos, y no se nota dónde empieza.

**¿Por qué tan pocos puntos?** Con pocos, la forma cambia suave. Con muchos, vuelves a mover vértices uno a uno.

## El roedor: la cabeza manda

Una ardilla sentada son tres bolas: cadera, pecho y cabeza. La cola es una cuarta, tan grande como el cuerpo.

| Parte | En un perro | En una ardilla |
| --- | --- | --- |
| Cabeza | Una de cuatro partes | Casi un tercio |
| Ojos | Pequeños, hacia delante | Grandes, a los lados |
| Brazos | Largos, apoyados | Cortos, recogidos |
| Muslo | Alargado | Redondo, contra la barriga |

**¿Por qué los ojos a los lados?** La ardilla es comida. Necesita ver quién viene por detrás. El perro y el felino cazan, y miran hacia delante. Mueve los ojos de un animal inventado, y cambia si da miedo o da pena.

## ¿De dónde salen las manchas?

Mira una cebra. Las rayas cruzan el lomo, pero en las patas van tumbadas, como anillos. Un tigre hace lo mismo. Las rayas siempre cruzan la parte del cuerpo en la que están.

Entonces el shader necesita saber en qué parte del cuerpo está. Tres números bastan:

| Número | Vale 0 | Vale 1 |
| --- | --- | --- |
| A lo largo | En el hocico | En la cola |
| Altura | En el suelo | En lo más alto |
| Punta | En el tronco | En las patas, la cola y las orejas |

Los dos primeros se hacen con un solo paso:

1. Mira al animal de lado con `3`. Tiene que estar en vista ortográfica.
2. Ve a **UV Editing**, elige todo con `A` y pulsa `U`.
3. Elige **Project from View (Bounds)**.

![La silueta cabe entera en el cuadrado](../../assets/blender/clips/c45-map.mp4)

**¿Qué hace Bounds?** Estira la proyección hasta llenar el cuadrado. Así, el hocico es siempre `0` y la cola siempre `1`, en un elefante y en una ardilla.

**¿Y el tercer número?** Píntalo, como pintaste el peso del viento en el capítulo 31: `1` en los pies y que baje poco a poco hacia el tronco. Va al segundo UV, junto con el número de cada animal.

![Rojo a lo largo, verde la altura, azul las puntas](../../assets/blender/animals-map.jpg)

## Con shaders: cuatro dibujos para todos

Cada dibujo sale de una cuenta distinta:

| Dibujo | La cuenta | Animal |
| --- | --- | --- |
| Lunares | La distancia al punto más cercano | Dálmata |
| Rosetas | La misma distancia, pero solo cerca del borde | Leopardo |
| Rayas | Un número que sube a lo largo y se repite | Cebra, tigre |
| Parches | Un ruido grande, cortado por la mitad | Vaca |

**¿Cómo se reparten los lunares?** Divide el espacio en cubos y pon un punto al azar en cada uno. Un píxel mira su cubo y los 26 que lo rodean, y se queda con el más cercano. El azar evita las filas, y los cubos evitan que dos puntos caigan juntos.

**¿Cómo cruzan las rayas una pata?** En el tronco, el shader usa el número a lo largo. En las puntas, usa la altura. En medio, mezcla los dos. Un ruido las tuerce para que no parezcan hechas con regla.

**¿Por qué el tamaño del animal divide la posición?** Porque una ardilla con lunares de elefante tendría uno solo. Al dividir, los dos llevan la misma cantidad.

Exporta como `animals.glb` y crea `Animales.cs`:

```csharp title="Animales.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesAnimales
{
    public float Girar;            // ui: 0..1 default 0.08
    public float Patron;           // ui: 0..4 default 0
    public float Medida;           // ui: 0..1 default 0.5
    public float Contraste;        // ui: 0..1 default 0.9
    public float Panza;            // ui: 0..1 default 0.6
    public float Detalle;          // ui: 0..1 default 0.7
    public float VerCuerpo;        // ui: 0..1 default 0
    public vec4 ColorClaro;        // ui: color default 0.42,0.24,0.1
    public vec4 ColorOscuro;       // ui: color default 0.03,0.02,0.016
}

public class Animales : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesAnimales Ajustes;

    protected const float Metro = 0.67304f;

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

    // Vale 1 cuando la pieza es de esta clase y 0 en las demás.
    protected static float Es(float clase, float numero)
    {
        return step(abs(clase - numero), 0.5f);
    }

    // 1. Las hebras del capítulo 44: la media de nueve puntos a lo largo del pelo.
    protected static float Peinar(vec3 punto, vec3 hebra, float fino)
    {
        vec3 q = punto * fino;
        float suma = 0f;
        for (int i = 0; i < 9; i++)
        {
            float paso = (i - 4f) * 0.8f;
            suma += Manchas(q + hebra * paso);
        }
        return Saturar((suma / 9f - 0.5f) * 2.6f + 0.5f);
    }

    // 2. Lunares: cada cubo del espacio guarda un punto. Devuelve la distancia al más cercano, medida en radios.
    protected static float Lunar(vec3 p)
    {
        vec3 celda = floor(p);
        float cerca = 9f;
        for (int i = 0; i < 27; i++)
        {
            float x = i - 3f * floor(i / 3f) - 1f;
            float y = floor(i / 3f) - 3f * floor(i / 9f) - 1f;
            float z = floor(i / 9f) - 1f;
            vec3 otra = celda + new vec3(x, y, z);
            float a = Azar(otra);
            float b = Azar(otra + new vec3(17f, 3f, 5f));
            float c = Azar(otra + new vec3(7f, 29f, 11f));
            vec3 centro = otra + new vec3(0.2f + 0.6f * a, 0.2f + 0.6f * b, 0.2f + 0.6f * c);
            float radio = 0.24f + 0.26f * fract(a * 7.3f + b);
            cerca = min(cerca, length(p - centro) / radio);
        }
        return cerca;
    }

    // 3. Rayas: bandas que cruzan el cuerpo. Un ruido las tuerce, y se afinan al acercarse a la barriga.
    protected static float Rayas(float aLoLargo, float altura, vec3 punto)
    {
        float torcida = aLoLargo + (Manchas(punto * 0.9f) - 0.5f) * 1.5f + (Manchas(punto * 2.6f) - 0.5f) * 0.45f;
        float banda = abs(fract(torcida) - 0.5f) * 2f;
        float ancho = 0.3f + 0.28f * smoothstep(0.3f, 0.95f, altura);
        return smoothstep(ancho + 0.07f, ancho - 0.07f, banda);
    }

    // 4. Parches: un ruido grande, cortado por la mitad.
    protected static float Parches(vec3 punto)
    {
        float forma = Manchas(punto) * 0.75f + Manchas(punto * 2.7f) * 0.25f;
        return smoothstep(0.47f, 0.5f, forma);
    }

    // 5. Plumas: filas de puntas redondas. Cada fila tapa el principio de la siguiente.
    protected static float Plumas(vec2 q)
    {
        float luz = 0f;
        float fila = floor(q.X);
        float mitad = 0.5f * (fila - 2f * floor(fila * 0.5f));
        float x = fract(q.X);
        float y = fract(q.Y + mitad) - 0.5f;
        float punta = 0.95f - 1.5f * y * y;
        float dentro = step(x, punta);
        float borde = smoothstep(0.16f, 0f, abs(x - punta));
        float raquis = smoothstep(0.05f, 0.01f, abs(y)) * dentro;
        luz = mix(0.45f, 0.62f + 0.3f * x, dentro);
        return luz + borde * 0.22f - raquis * 0.14f;
    }

    // 6. Piel de elefante: las líneas donde un ruido cruza su punto medio.
    protected static float Arrugas(vec3 punto)
    {
        float grande = abs(Manchas(punto * new vec3(30f, 46f, 30f)) - 0.5f);
        float chica = abs(Manchas(punto * new vec3(95f, 130f, 95f)) - 0.5f);
        return smoothstep(0f, 0.09f, grande) * 0.45f + smoothstep(0f, 0.2f, chica) * 0.55f;
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X + 0.001f, 1f - vertice.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 ojo = HaciaLaCamara(P);
        vec3 n = normalize(pixel.Normal);
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.75f, cos(vuelta)));

        // 7. Las coordenadas del cuerpo: cuánto hay desde el hocico, cuánto desde el suelo y si es una punta.
        float clase = floor(pixel.Lados.X);
        float punta = Saturar((pixel.Lados.X - clase) / 0.9f);
        float aLoLargo = pixel.Uv.X;
        float altura = pixel.Uv.Y;
        float tono = pixel.Lados.Y;
        float abierto = pixel.Color.W;
        float esElefante = Es(clase, 0f);
        float esPerro = Es(clase, 1f);
        float esGrulla = Es(clase, 2f);
        float esArdilla = Es(clase, 3f);
        float esOjo = Es(clase, 4f);
        float esTronco = Es(clase, 5f);
        float esSuelo = Es(clase, 6f);
        float esAnimal = step(clase, 3.5f);
        vec3 metros = P / Metro;

        // 8. Un animal pequeño necesita dibujos pequeños: su tamaño en metros divide la posición.
        float tam = 1.5f * esElefante + 0.85f * esPerro + 0.7f * esGrulla + 0.26f * esArdilla + 1f - esAnimal;
        vec3 lugar = metros / tam;
        float cuantos = mix(16f, 5f, Ajustes.Medida);

        // 9. El color propio de cada uno.
        float borroso = (Manchas(lugar * 7f) - 0.5f) * 0.12f + (Manchas(lugar * 24f) - 0.5f) * 0.07f;
        float silla = smoothstep(0.50f, 0.56f, altura + borroso) * step(aLoLargo, 0.86f) * smoothstep(0.24f, 0.34f, aLoLargo + borroso);
        vec3 perro = mix(new vec3(0.34f, 0.17f, 0.065f), new vec3(0.03f, 0.022f, 0.018f), silla);
        vec3 elefante = new vec3(0.2f, 0.18f, 0.17f) * (0.8f + 0.4f * Manchas(lugar * 6f));
        float pecas = smoothstep(0.52f, 0.66f, Manchas(metros * 38f)) * punta * step(0.35f, altura);
        elefante = mix(elefante, new vec3(0.44f, 0.25f, 0.2f), pecas * 0.55f);
        float alaNegra = punta * step(0.35f, altura) * step(0.4f, aLoLargo);
        vec3 grulla = mix(new vec3(0.42f, 0.44f, 0.47f), new vec3(0.05f, 0.05f, 0.06f), max(alaNegra, step(altura, 0.43f) * punta * 0.8f));
        vec3 ardilla = new vec3(0.38f, 0.12f, 0.035f) * (1f - 0.45f * punta * step(0.5f, aLoLargo) * Manchas(lugar * 9f));
        vec3 propio = elefante * esElefante + perro * esPerro + grulla * esGrulla + ardilla * esArdilla;

        // 10. Los dibujos que puedes poner a cualquiera.
        float patron = floor(Ajustes.Patron + 0.5f);
        float lunar = Lunar(lugar * cuantos);
        float puntos = smoothstep(1.06f, 0.94f, lunar);
        float anillo = smoothstep(0.3f, 0.16f, abs(lunar - 0.95f)) * step(0.3f, Manchas(lugar * cuantos * 2.2f));
        float dentro = smoothstep(1f, 0.8f, lunar) * 0.35f;
        float roseta = mix(max(anillo, dentro), puntos, smoothstep(0.35f, 0.75f, punta));
        float eje = mix(aLoLargo * 1.5f, altura, smoothstep(0.25f, 0.6f, punta));
        float rayas = Rayas(eje * cuantos * 1.3f, mix(altura, 0.8f, punta), lugar * cuantos * 0.55f);
        float parche = Parches(lugar * cuantos * 0.42f);
        float dibujo = puntos * Es(patron, 1f) + roseta * Es(patron, 2f) + rayas * Es(patron, 3f) + parche * Es(patron, 4f);
        vec3 pintado = mix(Tres(Ajustes.ColorClaro), Tres(Ajustes.ColorOscuro), dibujo * Ajustes.Contraste);
        vec3 color = mix(propio, pintado, step(0.5f, patron));

        // 11. La barriga clara: depende de la altura y de si la superficie mira hacia abajo.
        float abajo = smoothstep(0.1f, -0.65f, n.Y) * step(0.2f, altura) * (1f - 0.8f * esElefante) * (1f - esGrulla);
        float pecho = esArdilla * smoothstep(0.25f, -0.2f, aLoLargo - 0.2f) * smoothstep(0.66f, 0.55f, altura) * (1f - punta);
        color = mix(color, color * 0.3f + new vec3(0.42f, 0.37f, 0.3f), Saturar(max(abajo, pecho)) * Ajustes.Panza);

        // 12. Lo que pintaste a mano va encima: nariz, pico y colmillos.
        color = mix(color, new vec3(0.016f, 0.012f, 0.011f), Saturar(tono * 2f - 1f));
        color = mix(color, new vec3(0.55f, 0.48f, 0.36f), Saturar(1f - tono * 2f));
        float corona = esGrulla * smoothstep(0.945f, 0.955f, altura) * step(aLoLargo, 0.34f) * step(0.16f, aLoLargo);
        color = mix(color, new vec3(0.45f, 0.03f, 0.02f), corona);

        // 13. El detalle fino: pelo, arrugas o plumas.
        vec3 leida = Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);
        float pelo = Peinar(metros, hebra, 260f / (0.35f + 0.65f * tam));
        float plumas = Plumas(new vec2(aLoLargo * 15f, altura * 44f));
        float cuello = step(0.64f, altura);
        plumas = mix(plumas, 0.5f + 0.5f * pelo, max(cuello, step(altura, 0.43f)));
        float detalle = mix(0.6f + 0.8f * pelo, 0.35f + 0.8f * Arrugas(metros), esElefante);
        detalle = mix(detalle, 0.3f + 1.05f * plumas, esGrulla);
        color = color * mix(1f, detalle, Ajustes.Detalle * esAnimal);

        // 14. Los ojos, el tocón y el suelo.
        float quien = floor(punta * 5f);
        vec3 iris = mix(new vec3(0.03f, 0.016f, 0.01f), new vec3(0.5f, 0.1f, 0.02f), Es(quien, 2f));
        float mira = Saturar(dot(n, normalize(new vec3(sign(n.X), 0f, 0.5f))));
        color = mix(color, iris * smoothstep(0.97f, 0.9f, mira), esOjo);
        float corteza = Manchas(new vec3(metros.X * 55f, metros.Y * 7f, metros.Z * 55f));
        vec3 madera = new vec3(0.13f, 0.085f, 0.055f) * (0.45f + 1.1f * corteza);
        vec2 alCentro = new vec2(metros.X + 0.480f, metros.Z - 0.926f);
        float anillos = 0.75f + 0.25f * sin(length(alCentro) * 420f + Manchas(metros * 30f) * 4f);
        madera = mix(madera, new vec3(0.42f, 0.28f, 0.15f) * anillos, smoothstep(0.7f, 0.9f, n.Y) * step(length(alCentro), 0.152f));
        color = mix(color, madera, esTronco);
        float tierra = Manchas(metros * 9f) * 0.6f + Manchas(metros * 31f) * 0.4f;
        color = mix(color, new vec3(0.2f, 0.19f, 0.12f) * (0.5f + 0.7f * tierra), esSuelo);

        // 15. La luz, con el brillo de hilo del capítulo 44 en los que tienen pelo.
        float mirada = Saturar((dot(n, luz) + 0.15f) / 1.15f);
        float sombra = 0.12f + 0.88f * abierto;
        vec3 directa = new vec3(1.25f, 1.2f, 1.1f) * (mirada * sombra);
        vec3 cielo = new vec3(0.27f, 0.31f, 0.4f) * ((0.6f + 0.4f * n.Y) * abierto * abierto);
        vec3 medio = normalize(luz + ojo);
        vec3 movida = normalize(hebra + n * ((pelo - 0.5f) * 0.5f));
        float cruce = dot(movida, medio);
        float conPelo = esPerro + esArdilla;
        float hilo = pow(sqrt(max(1f - cruce * cruce, 0f)), 24f) * conPelo * mirada * sombra * pow(Saturar(dot(n, medio)), 3f);
        float brillo = pow(Saturar(dot(n, medio)), 300f) * 1.5f * esOjo + pow(Saturar(dot(n, medio)), 14f) * 0.05f * esElefante;
        float canto = pow(1f - Saturar(dot(n, ojo)), 3f) * esAnimal;
        vec3 salida = color * (directa + cielo) + (color * 1.4f + new vec3(0.03f, 0.03f, 0.03f)) * (hilo * 0.6f);
        salida = salida + new vec3(brillo, brillo, brillo) * sombra + (color + new vec3(0.05f, 0.05f, 0.06f)) * (canto * 0.4f * abierto);

        // 16. Para revisar las coordenadas: rojo a lo largo, verde hacia arriba, azul en las puntas.
        vec3 mapa = new vec3(aLoLargo, altura, punta) * (0.35f + 0.65f * mirada);
        salida = mix(salida, mapa, Ajustes.VerCuerpo * esAnimal);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué casi todos tienen la barriga clara?** La luz viene de arriba: el lomo brilla y la barriga queda en sombra. Una barriga clara lo compensa, y el animal se ve plano, más difícil de encontrar. El shader lo hace con dos datos: la normal hacia abajo y la altura.

**¿Por qué el pelo, las plumas y las arrugas no llevan textura?** Salen de la posición y del mapa del cuerpo. El mismo shader sirve para el siguiente animal sin pintar otra imagen.

![Lunares, rosetas, rayas y parches](../../assets/blender/animals-patterns.jpg)

### Míralo

1. Elige **Animales** y arrastra `animals.glb`.
2. Sube **VerCuerpo** a `1`. Busca dónde es azul.
3. Vuelve a `0`. Pon **Patron** en `1`, `2`, `3` y `4`.
4. Con las rayas, mueve **Medida**. ¿Cuántas necesita un tigre? ¿Y una cebra?
5. Cambia **ColorClaro** a blanco y **ColorOscuro** a negro.
6. Vuelve a **Patron** `0` y baja **Panza** a `0`. Mira el perro.
7. Baja **Detalle** a `0`. Sin pelo ni arrugas, parecen de plástico.

![El mapa, los cuatro dibujos y la barriga](../../assets/blender/es/see-animals.mp4)

![De cerca: pelo, arrugas y plumas](../../assets/blender/animals-near.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| El elefante parece de goma | Las patas están dobladas | Ponlas rectas, debajo del cuerpo |
| La trompa tiene esquinas | Los tiradores no son automáticos | `V` ▸ **Automatic** |
| El perro no sigue a la jaula | El modificador no tiene objeto | Escribe `Cage` en **Object** |
| Una parte se sale al deformar | Está fuera de la jaula | Haz la jaula más grande antes de atar |
| Las rayas bajan por las patas | Falta pintar las puntas | `1` en los pies, `0` en el tronco |
| El mapa sale torcido | La vista no era de lado | `3`, y comprueba que pone **Orthographic** |

## Retos

1. Haz un perro de patas largas y cuerpo corto con la misma jaula.
2. Convierte la ardilla en un ratón. ¿Qué dos partes cambias?
3. Haz una cebra con el caballo del capítulo 44 y este shader.
4. Añade un quinto dibujo: una sola raya oscura en el lomo. Pista: usa la altura.
5. Inventa un animal que viva en una cueva. Responde antes a las cuatro preguntas.

## Archivos

- [animals-start.blend](/assets/blender/files/animals-start.blend): el elefante sin trompa, los palitos con la guía del ave y el perro.
- [animals.blend](/assets/blender/files/animals.blend): los cuatro animales terminados.
- [animals.glb](/assets/blender/files/animals.glb): para el visor.

## Explícalo tú

Explica por qué las rayas de una cebra cambian de dirección al llegar a las patas. ¿Qué número usa el shader en cada sitio? Después piensa en un pez: ¿cuál de los tres números no necesitaría?
