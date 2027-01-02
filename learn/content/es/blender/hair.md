---
title: Pelo y barba
summary: Dibuja mechones sobre la cabeza y conviértelos en tiras. El shader corta cada tira en hebras y les da el brillo del pelo de verdad.
order: 40
part: Personajes y criaturas
---

**El problema:** una persona tiene unos cien mil pelos. Un juego no puede dibujarlos uno a uno. Y si haces el pelo como un bloque liso, parece un casco.

La solución es dibujar grupos. Cada grupo es una tira plana con muchas hebras pintadas encima. Con unas doscientas tiras, la cabeza queda cubierta.

![Cuatro peinados hechos con tiras](../../assets/blender/hair-four.jpg)

## Piensa en capas

Antes de dibujar, mira a alguien con el pelo corto. Nace en la cabeza, sigue su forma y después cae. El de arriba tapa al de abajo.

| Capa | Para qué sirve | Cuántas tiras |
| --- | --- | --- |
| Gorra | Que no se vea piel entre dos mechones | Una malla pegada a la cabeza |
| Abajo | El contorno y el largo | 70 |
| En medio | El volumen | 80 |
| Arriba | El peinado que se ve | 60 |

## La gorra

1. Abre [hair-start.blend](/assets/blender/files/hair-start.blend). La cabeza trae un grupo de vértices, `Scalp` (cuero cabelludo).
2. Elige la cabeza, entra con `Tab` y quita la selección con `Alt + A`.
3. En **Object Data Properties**, elige `Scalp` y pulsa **Select**.
4. Pulsa `Shift + D` y después `Esc`: la copia queda en el mismo sitio.
5. Pulsa `P` y elige **Selection**. Sal con `Tab`.
6. Elige la pieza nueva y llámala `Cap`.
7. Entra con `Tab`, pulsa `A`, después `Alt + S`, y escribe `0.002`.

![La gorra sale de la propia cabeza](../../assets/blender/clips/c40-cap.mp4)

**¿Por qué `Alt + S` y no `S`?** `S` agranda desde el centro. `Alt + S` mueve cada vértice hacia donde mira, así que la gorra se separa lo mismo en todas partes.

## Dibujar los mechones

Una curva es perfecta para un mechón: unos pocos puntos y una dirección. Y Blender deja dibujarla encima de otra malla.

1. Añade una `curve bezier`. Entra con `Tab`, pulsa `A`, `X`, y elige **Vertices**. Queda un objeto vacío.
2. Elige la herramienta **Draw** (dibujar), a la izquierda.
3. Arriba, cambia **Cursor** por **Surface**. Ahora dibuja sobre la cabeza.
4. Abre el menú de los tres puntos. Pon **Offset** a `0.004` y marca **Absolute Offset**.
5. Dibuja desde la raíz hasta la punta.

![Cada trazo es un mechón](../../assets/blender/clips/c40-draw.mp4)

**¿Importa por dónde empiezas?** Mucho. El principio de la curva es la raíz. El shader usará ese orden para oscurecer la raíz, cortar la punta y mover el pelo con el viento.

**¿Desde dónde salen todos?** De un punto, la coronilla, o de una línea, la raya. Decídelo antes. Si cada mechón sale de un sitio cualquiera, el peinado no se entiende.

## De curva a tira

1. Elige las curvas y abre **Geometry Nodes**. Pulsa **New**.
2. Añade **Resample Curve** (repartir puntos). Con **Count** a `10`, todas las tiras tendrán diez puntos.
3. Añade **Curve to Mesh** al final.
4. Añade **Curve Line**. Pon **Start** en `0`, `-0.013`, `0` y **End** en `0`, `0.013`, `0`. Es el ancho de la tira.
5. Únelo a **Profile Curve** (perfil).

![Las tiras salen, pero de canto](../../assets/blender/clips/c40-strip.mp4)

**¿Qué ha pasado?** Hay tiras, pero muchas están de canto, como las hojas de un libro abierto. La curva sabe hacia dónde va, y no sabe qué lado es «arriba».

La cabeza sí lo sabe. Su superficie mira hacia fuera en cada punto. Pregúntaselo:

1. Añade **Object Info** y elige `Head`.
2. Añade **Sample Nearest Surface** (leer la superficie más cercana) y cambia el tipo a **Vector**.
3. Añade **Normal** y únelo a **Value**.
4. Pon **Set Curve Normal** entre **Resample Curve** y **Curve to Mesh**. Cambia el modo a **Free**.
5. Une el resultado a **Normal**.

![Cada tira se acuesta sobre la cabeza](../../assets/blender/clips/c40-flat.mp4)

**¿Por qué funciona aunque el pelo cuelgue lejos?** Porque siempre hay un punto de la cabeza que es el más cercano. El pelo que cae junto al cuello mira hacia fuera, como el cuello.

## Lo que necesita el shader

El grupo completo está en [hair-curves.blend](/assets/blender/files/hair-curves.blend). Añade cuatro cosas más, y todas se guardan con **Store Named Attribute**, como en el capítulo 30:

| Dato | De dónde sale | Para qué |
| --- | --- | --- |
| `U` | **Spline Parameter** del perfil | En qué lugar del ancho está cada hebra |
| `V` | **Spline Parameter** de la curva | `0` en la raíz y `1` en la punta |
| Color | **Curve Tangent** | Hacia dónde va el pelo |
| Ancho | **Float Curve** | Más estrecha en la punta |

**¿Por qué guardar una dirección en un color?** Un color son tres números, y una dirección también. La dirección va de `-1` a `1` y el color de `0` a `1`, así que se multiplica por `0.5` y se suma `0.5`. El shader hace lo contrario.

**¿Y por qué se cambia el orden?** En Blender, la altura es Z. En el visor es Y. Blender convierte las posiciones al exportar, pero no sabe que ese color es una dirección. Guárdala ya como `X`, `Z`, `-Y`.

Abre el archivo y enciende las capas una a una:

![Abajo, en medio y arriba](../../assets/blender/clips/c40-layers.mp4)

Cuando te guste, elige las curvas y busca `convert mesh`. Así se exportan como malla.

## Una barba que se pinta

Dibujar mil pelos cortos uno a uno sería una tortura. Para la barba, pinta dónde crece y deja que los nodos la repartan. Es el prado del capítulo 29 en una cara.

1. Abre [beard-start.blend](/assets/blender/files/beard-start.blend). La cabeza ya trae un modificador, `Beard`.
2. Cambia al modo **Weight Paint** (pintar pesos).
3. Activa la **X** de la simetría y pon **Size** a `46`.
4. Pinta el mentón, el bigote y los lados.

![La barba crece donde pintas](../../assets/blender/clips/c40-beard.mp4)

**¿Qué hace el modificador?** Cuatro pasos que ya conoces: reparte puntos según lo pintado, pone una tira corta en cada uno, la gira para que salga de la piel y después la inclina hacia abajo.

**¿Las cejas y las pestañas?** También son tiras cortas. Las cejas salen hacia arriba cerca de la nariz y se tumban hacia fuera. Las pestañas son una sola tira que sigue el anillo del párpado.

## Con shaders: de tira a pelo

Mira la misma cabeza sin cortar las tiras y con las hebras:

![Sin cortar y con hebras](../../assets/blender/hair-cut.jpg)

**¿Cómo se corta una tira?** Cada hebra recibe un número al azar entre 0 y 1. En el centro se quedan todas. Hacia los lados y la punta, `falta` sube y se borran las que tienen un número menor. Por eso el borde es irregular y nunca se ve el rectángulo.

**¿Por qué el brillo del pelo es una banda?** Una bola brilla en un punto. Un pelo es un cilindro muy fino: brilla en toda su vuelta, pero solo a una altura. Con miles de pelos juntos, esas alturas forman una banda.

Para una superficie, el brillo usa la normal. Para un pelo, usa la dirección de la hebra:

| | Superficie | Pelo |
| --- | --- | --- |
| Qué compara | Normal y `medio` | Hebra y `medio` |
| Brilla cuando | Apuntan al mismo lado | Forman un ángulo recto |
| Fórmula | `dot(n, medio)` | `sqrt(1 - dot(hebra, medio)²)` |

`medio` es la dirección que está justo entre la luz y tú. La conoces del capítulo 10.

Exporta como `hair.glb` y crea `Pelo.cs`:

```csharp title="Pelo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesPelo
{
    public float Girar;        // ui: 0..1 default 0.1
    public float Hebras;       // ui: 0..1 default 0.6
    public float Brillo;       // ui: 0..1 default 0.6
    public float Desorden;     // ui: 0..1 default 0.5
    public float Raiz;         // ui: 0..1 default 0.6
    public float Canas;        // ui: 0..1 default 0
    public float Tinte;        // ui: 0..1 default 0
    public vec4 ColorTinte;    // ui: color default 0.1,0.45,0.5
    public float Viento;       // ui: 0..1 default 0.3
}

public class Pelo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPelo Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaNormal;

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
        vec3 inclinada = (t * mapa.X - b * mapa.Y) * (signo / largo);
        return normalize(inclinada + n * mapa.Z);
    }

    // El brillo de un pelo: un cilindro muy fino brilla donde la luz y la mirada forman un ángulo recto con él.
    protected static float BrilloDePelo(vec3 hebra, vec3 medio, float dureza)
    {
        float cruce = dot(hebra, medio);
        float recto = sqrt(max(1f - cruce * cruce, 0f));
        return pow(recto, dureza) * smoothstep(-1f, 0f, cruce);
    }

    protected vec3 PintarPelo(vec3 n, vec3 hebra, vec3 ojo, vec3 luz, vec2 uv, float aire, float quien, float azar, float mechon)
    {
        // 1. El color de cada persona, y un tono algo distinto en cada mechón y en cada hebra.
        vec3 tono = mix(new vec3(0.36f, 0.13f, 0.045f), new vec3(0.035f, 0.022f, 0.018f), step(0.5f, quien));
        tono = mix(tono, new vec3(0.13f, 0.068f, 0.034f), step(1.5f, quien));
        float gris = max(Ajustes.Canas, step(2.5f, quien));
        vec3 cana = new vec3(0.62f, 0.6f, 0.58f);
        tono = mix(tono, cana, step(azar * 0.7f + mechon * 0.3f, gris * 1.01f - 0.005f));
        vec3 tinte = Tres(Ajustes.ColorTinte);
        tono = mix(tono, tinte, Ajustes.Tinte * smoothstep(0.25f, 0.75f, uv.Y));
        vec3 color = tono * ((0.7f + 0.35f * mechon) * (0.7f + 0.6f * azar));

        // 2. La raíz está más oscura: ahí llega menos luz.
        float raiz = smoothstep(0f, 0.45f, uv.Y);
        color = color * mix(1f, 0.45f + 0.55f * raiz, Ajustes.Raiz);

        // 3. La luz rodea un pelo fino, así que la sombra es suave.
        float directa = Saturar((dot(n, luz) + 0.35f) / 1.35f) * (0.25f + 0.75f * aire);
        vec3 cielo = new vec3(0.3f, 0.32f, 0.4f) * ((0.6f + 0.4f * n.Y) * aire);

        // 4. Dos brillos, uno al lado del otro. El primero es blanco; el segundo entra en el pelo y sale con su color.
        vec3 medio = normalize(luz + ojo);
        float salto = (azar - 0.5f) * Ajustes.Desorden * 0.8f;
        vec3 primera = normalize(hebra + n * (salto - 0.08f));
        vec3 segunda = normalize(hebra + n * (salto + 0.16f));
        float cara = Saturar(dot(n, luz) * 3f + 0.3f) * aire;
        float blanco = BrilloDePelo(primera, medio, 130f) * 0.22f;
        float propio = BrilloDePelo(segunda, medio, 26f);
        vec3 brillos = (new vec3(1f, 0.95f, 0.88f) * blanco + tono * propio * 1.5f) * (cara * Ajustes.Brillo * 1.6f);

        // 5. Con la luz detrás, los bordes se encienden.
        float detras = pow(Saturar(dot(-ojo, luz)), 3f) * pow(1f - abs(dot(n, ojo)), 2f);
        return color * (directa * 1.5f + cielo) + brillos + tono * (detras * 2.5f);
    }

    // La cara del capítulo 39, en corto: relieve, sangre, labios y luz que pasa a la sombra.
    protected vec3 PintarCara(vec3 n, vec3 fina, vec3 ojo, vec3 luz, vec4 datos, float quien)
    {
        float tono = 0.35f + step(0.5f, quien) * 2.3f - step(1.5f, quien) * 1.7f - step(2.5f, quien) * 0.35f;
        vec3 color = new vec3(pow(0.86f, 1f + tono * 2.4f), pow(0.64f, 1f + tono * 1.25f), pow(0.52f, 1f + tono * 1.1f));
        color = color * mix(new vec3(1f, 1f, 1f), new vec3(0.98f, 0.55f, 0.55f), max(datos.X * 0.7f, datos.W));
        float rojo = Saturar((dot(normalize(fina + n * 2f), luz) + 0.28f) / 1.28f);
        float azul = Saturar((dot(fina, luz) + 0.07f) / 1.07f);
        vec3 directa = new vec3(rojo, mix(azul, rojo, 0.3f), azul) * (datos.Y * 1.35f);
        vec3 cielo = new vec3(0.19f, 0.19f, 0.24f) * datos.Y;
        float brillo = pow(Saturar(dot(fina, normalize(luz + ojo))), 30f) * 0.14f * datos.Y;
        return color * (directa + cielo) + new vec3(1f, 1f, 1f) * brillo;
    }

    protected vec3 PintarOjo(vec3 n, vec3 ojo, vec3 luz, float aire, float quien)
    {
        float r = length(new vec2(n.X, n.Y)) / 0.56f;
        vec3 iris = mix(new vec3(0.1f, 0.24f, 0.3f), new vec3(0.12f, 0.06f, 0.03f), step(0.5f, quien));
        iris = mix(iris, new vec3(0.1f, 0.2f, 0.11f), step(1.5f, quien));
        iris = mix(iris, new vec3(0.17f, 0.23f, 0.29f), step(2.5f, quien));
        iris = iris * (1.6f - r) * smoothstep(0.36f, 0.44f, r);
        vec3 color = mix(iris, new vec3(0.72f, 0.68f, 0.65f), smoothstep(0.9f, 1.05f, r));
        float punto = smoothstep(0.9955f, 0.9985f, dot(n, normalize(luz + ojo)));
        return color * ((Saturar(dot(n, luz)) * 1.4f + 0.35f) * aire) + new vec3(1f, 1f, 1f) * (punto * 1.5f);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        // 6. El viento mueve la punta, no la raíz. Y solo lo que cuelga: el pelo pegado a la cabeza se queda.
        vec3 P = vertice.Position;
        float cuelga = fract(vertice.Uv1.X) * step(7.5f, vertice.Uv1.X);
        float punta = vertice.Uv.Y;
        punta = 1f - punta;
        float fuerza = cuelga * punta * punta * Ajustes.Viento * 0.09f;
        float turno = vertice.Uv1.Y * 4f;
        P = P + new vec3(sin(Datos.Time * 1.9f + turno + P.Y * 6f), 0f, 0.6f * sin(Datos.Time * 1.3f + turno * 1.7f)) * fuerza;

        vec4 mundo = Datos.World * new vec4(P, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X, 1f - vertice.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 n = normalize(pixel.Normal);
        vec3 ojo = HaciaLaCamara(P);
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.6f, cos(vuelta)));
        vec3 fina = LeerNormal(n, P, pixel.Uv);
        float clase = floor(pixel.Lados.X / 4f + 0.001f);
        float quien = floor(pixel.Lados.X - clase * 4f + 0.001f);

        // 7. Cada tira se divide en hebras. En los lados, en la raíz y en la punta faltan algunas.
        vec2 uv = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float mechon = pixel.Lados.Y;
        float ondas = (Manchas(new vec3(uv.Y * 3f, mechon * 91f, 2f)) - 0.5f) * 0.25f;
        float azar = Manchas(new vec3((uv.X + ondas) * 22f, mechon * 57f, uv.Y * 1.5f));
        float lado = abs(uv.X - 0.5f) * 2f * step(uv.X, 1.01f);
        float esPelo = step(1.5f, clase);
        float falta = max(smoothstep(0.35f, 1.05f, lado), smoothstep(0.45f, 1.05f, uv.Y));
        falta = max(falta, 1f - smoothstep(0f, 0.1f, uv.Y));
        if (esPelo > 0.5f && azar < falta * (0.25f + 0.75f * Ajustes.Hebras) - 0.02f)
        {
            discard();
        }

        // 8. La tira se ve por los dos lados: por detrás, la normal se da la vuelta.
        vec3 hacia = n * mix(-1f, 1f, step(0f, dot(n, ojo)));
        vec3 hebra = normalize(Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1f));
        vec3 pelo = PintarPelo(hacia, hebra, ojo, luz, uv, pixel.Color.W, quien, azar, mechon);
        vec3 cara = PintarCara(n, fina, ojo, luz, pixel.Color, quien);
        vec3 globo = PintarOjo(n, ojo, luz, pixel.Color.Y, quien);
        vec3 persona = mix(cara, globo, step(0.5f, clase));
        vec3 salida = mix(persona, pelo, esPelo);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué dos brillos?** Parte de la luz rebota fuera del pelo y sale blanca. Otra parte entra, rebota en la pared del fondo y sale con el color del pelo, un poco más abajo. En el pelo rubio se ve mucho el segundo. En el negro, casi solo el primero.

**¿Para qué sirve Desorden?** Con todas las hebras iguales, la banda es una línea perfecta y parece plástico. El shader sube o baja un poco cada hebra.

![Con las hebras iguales y con desorden](../../assets/blender/hair-shine.jpg)

**¿Cómo sabe qué pelo cuelga?** El segundo UV lo dice. Su parte entera es quién es, como en el capítulo 39. La parte decimal es cuánto cuelga: casi nada en el moño y mucho en la melena. El viento multiplica ese número por la distancia a la raíz.

![La misma técnica en una barba corta y en una larga](../../assets/blender/hair-beard.jpg)

### Míralo

1. Elige **Pelo** y arrastra `hair.glb`.
2. Mueve **Girar**. La banda de brillo sube y baja por la cabeza.
3. Baja **Hebras** a `0`. ¿Ves las tiras?
4. Sube **Brillo** a `1` y baja **Desorden** a `0`.
5. Sube **Viento**. ¿Qué se mueve y qué no?
6. Sube **Canas** poco a poco: cada hebra cambia en un momento distinto.
7. Sube **Tinte** y elige un color.

![Brillo, viento, canas y tinte](../../assets/blender/es/see-hair.mp4)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| Las tiras están de canto | La curva no sabe hacia dónde mirar | **Set Curve Normal** con la normal de la cabeza |
| Se ve piel entre los mechones | Falta la gorra, o hay pocas tiras abajo | Oscurece la gorra y llena la capa de abajo |
| La punta está oscura y la raíz clara | La curva se dibujó al revés | En **Edit Mode**, busca `switch direction` |
| El brillo cruza el pelo en vez de rodearlo | La dirección no usa los ejes del visor | Guarda `X`, `Z`, `-Y` |
| El pelo parece un casco | Todas las tiras acaban a la misma altura | Varía el largo y el ancho |
| El viento mueve el pelo pegado a la cabeza | Todo cuelga lo mismo | Da un valor pequeño a lo que está pegado |

## Retos

1. Haz una trenza: tres mechones que se cruzan. ¿Qué forma tiene la curva de cada uno?
2. Dibuja un peinado con la raya a un lado y otro con flequillo recto.
3. Añade **Mojado**: el pelo más oscuro, menos hebras sueltas y más brillo.
4. Haz que el tinte suba desde la punta con un control.
5. Pinta una barba de tres días: mucha densidad y tiras muy cortas.

## Archivos

- [hair-start.blend](/assets/blender/files/hair-start.blend): la cabeza de la niña, con el grupo `Scalp`.
- [hair-curves.blend](/assets/blender/files/hair-curves.blend): sus tres capas de curvas y el grupo de nodos completo.
- [beard-start.blend](/assets/blender/files/beard-start.blend): la cabeza del hombre, lista para pintar la barba.
- [hair.blend](/assets/blender/files/hair.blend): las cuatro personas, ya como mallas.
- [hair.glb](/assets/blender/files/hair.glb): para el visor.

## Explícalo tú

Tienes que hacer un caballo. Su crin es larga, y su cuerpo tiene pelo de medio centímetro. ¿Usarías tiras en los dos sitios? Explica por qué.
