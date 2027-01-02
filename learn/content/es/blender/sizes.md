---
title: "Tamaños: seres muy altos y muy pequeños"
summary: Un gigante de casi cinco metros, una niña y un ser que cabe en una mano. Qué hace que algo parezca grande, y cómo mover, pintar y disolver a cada uno según su talla.
order: 49
part: Personajes y criaturas
---

**El problema:** quieres un gigante. Eliges a tu personaje, escribes `3` en la escala y le haces una foto. Parece la misma persona, un poco más cerca de la cámara.

El tamaño no se ve. Se deduce. Quien mira compara las partes del cuerpo entre sí, los detalles de la ropa, lo que hay alrededor y la velocidad con la que se mueve. Si todo eso crece a la vez, no queda nada con lo que comparar.

![El gigante, la niña y el ser diminuto](../../assets/blender/sizes-three.jpg)

## Cinco cosas que dicen el tamaño

| Qué se mira | Gigante | Ser diminuto |
| --- | --- | --- |
| Cabeza | Pequeña: cabe nueve veces en el cuerpo | Grande: cabe menos de cuatro |
| Manos y pies | Grandes y pesados | Grandes para su cuerpo, pero finos |
| Detalle | Mucho y muy pequeño | Poco y muy grande |
| Lo que lleva | Cosas enormes hechas con piezas normales | Cosas normales usadas de otra forma |
| Movimiento | Lento | Rápido |

**¿Por qué el gigante tiene la cabeza pequeña?** Un bebé mide cuatro cabezas y un adulto, unas siete y media. Aprendiste eso mirando gente toda tu vida. Si ves nueve cabezas, piensas que ese cuerpo ha crecido más que el de nadie.

**¿Y por qué es ancho?** Haz la cuenta con un cubo. Si mide el doble de lado, pesa ocho veces más, pero la base solo es cuatro veces mayor. Un ser grande necesita piernas más gruesas para aguantar su peso. Por eso un elefante no tiene patas de gacela.

## El gigante: crecer y cambiar

1. Abre [sizes-start.blend](/assets/blender/files/sizes-start.blend). En la colección `Giant` hay dos figuras iguales.
2. Elige `Giant`. Pulsa `S` y escribe `2.6`. Ya mide más de cuatro metros, pero es la misma persona.
3. Entra con `Tab` y quita la selección con `Alt + A`.
4. Pon el cursor sobre la cabeza y pulsa `L`. Elige toda la pieza.
5. Hazla más pequeña con `S` y `0.7`. Bájala con `G`, `Z`, `-0.16`.
6. Quita la selección. Con `L`, elige las dos manos y los dos pies.
7. Pulsa `.` y elige **Individual Origins** (cada uno desde su centro). Agrándalos con `S` y `1.35`.

![Primero crece, después cambia](../../assets/blender/clips/c49-giant.mp4)

**¿Qué hace L?** Elige todo lo que está unido a la cara que hay debajo del cursor. La figura está hecha de piezas sueltas, y por eso puedes cogerlas una a una.

**¿Por qué Individual Origins?** Sin eso, las cuatro piezas crecerían desde el punto medio de todas, y las manos se alejarían de los brazos.

**¿Y en el modelo terminado?** Es el hombre del capítulo 43 con otras medidas: nueve cabezas de alto, más músculo y más peso. La ropa se ajustó sola con el mismo método. Después se inclinó un poco hacia delante, porque quien mide eso pasa la vida mirando hacia abajo.

## El ser diminuto: no es un niño

1. Muestra la colección `Tiny` y elige la figura. Redúcela con `S` y `0.2`. Mide como una regla larga.
2. Acércate. A su lado hay una seta de verdad, de diecisiete centímetros.
3. Entra con `Tab`, elige la cabeza con `L` y agrándala con `S` y `1.9`. Súbela con `G`, `Z`, `0.016`.
4. Elige el pecho y la cadera. Hazlos más estrechos con `S`, `X`, `0.8`.
5. Elige los pies y agrándalos con **Individual Origins** y `1.4`.

![Cabeza grande, cuerpo estrecho, pies grandes](../../assets/blender/clips/c49-tiny.mp4)

**¿Cómo se evita que parezca un niño?** Un niño tiene la cabeza grande, las mejillas redondas y la nariz pequeña. Cambia una de esas cosas. Este tiene barba, arrugas y una postura de adulto, así que nadie duda.

**¿Qué ropa lleva?** La que encontraría. Un sombrero que es media cáscara de bellota y una capa verde. La bellota la conoce todo el mundo, y por eso dice la medida mejor que cualquier número.

![Una bellota, tres setas y un tocón](../../assets/blender/sizes-tiny.jpg)

## Un centímetro es un centímetro

Aquí está el error más común. Al agrandar un cuerpo, también crecen los hilos de su ropa, las manchas y los poros. Mira qué pasa con dos muros.

1. Muestra la colección `Bricks`. Hay dos cubos con el mismo material de ladrillo.
2. Pulsa `Z` y elige **Material Preview** (vista del material).
3. Elige `Big`, pulsa `S` y escribe `2.6`. Los ladrillos crecen con él. Parece el cubo pequeño visto de cerca.
4. Pulsa `Ctrl + A` y elige **Scale**. Los ladrillos vuelven a su medida y ahora hay muchos más.

![El muro crece de verdad cuando aplicas la escala](../../assets/blender/clips/c49-apply.mp4)

**¿Qué ha cambiado?** El cubo mide lo mismo antes y después. Lo que cambia es la regla. Sin aplicar la escala, el objeto lleva su propia regla, estirada con él. Al aplicarla, vuelve a medir en metros.

**¿Y si el material usa una imagen con UV?** Entonces no basta. Abre el **UV Editor**, elige todo y agranda las UV el mismo número, `2.6`. La imagen se repite más veces y cada hilo recupera su medida.

**¿Qué se añade al gigante?** Cosas que conoces y que no han crecido. Las hojas de sus hombros miden diez centímetros, como las de cualquier planta. En él parecen diminutas.

## Dónde pones la cámara

1. Muestra la colección `Camera` y pulsa `0` en el teclado numérico para mirar por la cámara.
2. Con la cámara elegida, bájala con `G`, `Z`, `-2.3`. Queda a treinta centímetros del suelo.
3. Acércala con `G`, `Y`, `6.2`.
4. Inclínala hacia arriba con `R`, `X`, `17`.
5. En **Object Data Properties**, cambia **Focal Length** de `52` a `24`.

![La misma escena, desde abajo y con otra lente](../../assets/blender/clips/c49-camera.mp4)

**¿Por qué desde abajo?** Es donde están tus ojos cuando algo es mucho más alto que tú. Las piernas quedan cerca y la cabeza lejos, y eso lo estira.

**¿Y para el ser diminuto?** Al revés de lo que parece: baja la cámara hasta su altura. Desde arriba es un muñeco en el suelo. Desde su altura, las setas son árboles.

## Con shaders: la talla en los números

| Qué quieres | Qué guarda Blender | Qué hace el shader |
| --- | --- | --- |
| Detalle de medida real | Nada: usa la posición | Trabaja en metros |
| Moverse según la talla | De quién es cada pieza | Divide la velocidad por la raíz de la altura |
| Disolver a los tres | De quién es cada pieza | Sube una frontera con ruido en centímetros |
| Luz que atraviesa la piel | De quién es cada pieza | Deja pasar más cuanto más pequeño |

**¿Por qué la raíz?** Cuelga una llave de un hilo corto y de un hilo cuatro veces más largo. El largo no tarda cuatro veces más en ir y volver. Tarda el doble, que es la raíz de cuatro. Las piernas y los brazos que se balancean siguen la misma regla.

**¿Cuánto más lento va el gigante?** Mide unas trece veces más que el ser diminuto. La raíz de trece es tres con seis. Por cada vez que se balancea el gigante, el pequeño lo hace casi cuatro.

**¿Por qué se apaga el detalle de lejos?** Un hilo de seis milímetros puede ser más pequeño que un píxel. Si lo dibujas, la pantalla se llena de puntos que tiemblan. El shader mide cuánto ocupa un píxel y quita lo que no cabe.

**¿Por qué el grano va en centímetros?** Si el ruido creciera con el cuerpo, los tres se romperían igual, y volverías al problema del principio. Con un grano fijo, el pequeño desaparece en unos pocos trozos. El gigante, en miles.

**¿Por qué el pequeño deja pasar más luz?** Pon la mano delante de una lámpara: los dedos se ven rojos y la palma no. Importa el grosor. Una oreja de cinco milímetros se enciende entera.

Exporta como `sizes.glb` y crea `Tallas.cs`:

```csharp title="Tallas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesTallas
{
    public float Girar;        // ui: 0..1 default 0.08
    public float Detalle;      // ui: 0..1 default 1
    public float Mover;        // ui: 0..1 default 0.3
    public float Ritmo;        // ui: 0..1 default 1
    public float Musgo;        // ui: 0..1 default 0.4
    public float Disolver;     // ui: 0..1 default 0
    public float Grano;        // ui: 0..1 default 0.5
    public float Borde;        // ui: 0..1 default 0.4
    public vec4 ColorBorde;    // ui: color default 1,0.45,0.12
}

public class Tallas : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesTallas Ajustes;

    protected const float Metro = 0.40816f;
    protected const float Bajo = -0.93571f;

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

    // 1. Lo que mide cada uno, en metros, y a qué altura tiene los pies.
    protected static float Alto(float quien)
    {
        return Es(quien, 0f) * 4.64f + Es(quien, 1f) * 1.43f + Es(quien, 2f) * 0.344f;
    }

    // 2. ¿Es parte de un cuerpo? La hierba, el tocón y las setas no se mueven ni se disuelven.
    protected static float EsCuerpo(float clase, float quien)
    {
        float ropa = step(clase, 13.5f) + Es(clase, 15f) + Es(clase, 17f);
        return ropa + Es(clase, 16f) * Es(quien, 0f);
    }

    // 3. Una mancha de un tamaño en metros. Si es más pequeña que un píxel, se apaga.
    protected static float Rasgo(vec3 lugar, float medida, float pixel)
    {
        float visible = 1f - smoothstep(0.3f, 0.9f, pixel / medida);
        return (Manchas(lugar / medida) - 0.5f) * visible;
    }

    // 4. Hilos que se cruzan, cada uno de la medida que digas.
    protected static float Trama(vec3 lugar, float medida, float pixel)
    {
        float visible = 1f - smoothstep(0.25f, 0.6f, pixel / medida);
        float a = sin(lugar.Y / medida * 6.2832f);
        float b = sin((lugar.X + lugar.Z * 0.8f) / medida * 6.2832f);
        return a * b * visible;
    }

    // El ojo: n ya está girada hacia donde mira la cara.
    protected static vec3 PintarOjo(vec3 n, vec3 iris)
    {
        float r = sqrt(n.X * n.X + n.Y * n.Y) / 0.5f;
        vec3 centro = iris * ((1.5f - 0.9f * smoothstep(0.5f, 1f, r)) * smoothstep(0.34f, 0.42f, r));
        float fuera = max(smoothstep(0.92f, 1.06f, r), step(n.Z, 0f));
        return mix(centro, new vec3(0.66f, 0.62f, 0.58f), fuera);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        float numero = vertice.Uv1.X + 0.001f;
        float quien = floor(numero / 20f);
        float clase = floor(numero - quien * 20f);
        float alto = Alto(quien);
        float cuerpo = EsCuerpo(clase, quien);
        vec3 lugar = vertice.Position;
        float altura = (lugar.Y - Bajo) / Metro - Es(quien, 2f) * 0.34f;

        // 5. Lo grande se mueve despacio. El tiempo de una oscilación crece con la raíz del tamaño.
        float porTalla = 3.4f / sqrt(alto + 0.001f);
        float velocidad = mix(2.6f, porTalla, Ajustes.Ritmo);
        float vaiven = sin(Datos.Time * velocidad + quien * 2f);
        float doblado = altura / (alto + 0.001f);
        lugar.X = lugar.X + vaiven * 0.085f * Ajustes.Mover * doblado * altura * Metro * cuerpo;
        lugar.Y = lugar.Y + sin(Datos.Time * velocidad * 2f) * 0.007f * Ajustes.Mover * altura * Metro * cuerpo;
        float hierba = Es(clase, 16f) * (1f - cuerpo);
        lugar.X = lugar.X + sin(Datos.Time * 2.4f + lugar.X * 6f) * 0.25f * altura * altura * Metro * hierba;

        vec4 mundo = Datos.World * new vec4(lugar, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(Datos.World * new vec4(vertice.Position, 1f));
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X, 1f - vertice.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 ojo = HaciaLaCamara(P);
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.75f, cos(vuelta)));
        float numero = pixel.Lados.X + 0.001f;
        float quien = floor(numero / 20f);
        float clase = floor(numero - quien * 20f);
        float otro = pixel.Lados.Y;
        float alto = Alto(quien);
        float cuerpo = EsCuerpo(clase, quien);
        float esCabeza = Es(clase, 0f);
        float esOjo = Es(clase, 1f);
        float esPelo = Es(clase, 2f);
        float esPiel = max(esCabeza, Es(clase, 3f));
        float esHoja = Es(clase, 16f);
        vec2 uv = pixel.Uv;
        vec3 metros = P / Metro;
        float altura = (P.Y - Bajo) / Metro - Es(quien, 2f) * 0.34f;
        vec3 n = normalize(pixel.Normal);

        // 6. Disolver en metros. El grano mide lo mismo en los tres, así que el gigante necesita muchos más.
        float grano = 0.012f + 0.16f * Ajustes.Grano * Ajustes.Grano;
        float ruido = Manchas(metros / grano) * 0.7f + Manchas(metros * 2.7f / grano) * 0.3f;
        float frontera = Ajustes.Disolver * (alto * 1.06f + grano * 2.6f) - grano * 1.3f;
        float falta = altura + (ruido - 0.5f) * grano * 2.6f - frontera;
        float mechon = Manchas(new vec3(uv.X * 22f, otro * 57f, uv.Y * 1.5f));
        float lado = abs(uv.X - 0.5f) * 2f;
        float puntas = max(smoothstep(0.35f, 1.05f, lado), smoothstep(0.45f, 1.05f, uv.Y));
        if ((cuerpo > 0.5f && falta < 0f) || (esPelo > 0.5f && mechon < puntas - 0.02f))
        {
            discard();
        }

        n = n * mix(-1f, 1f, step(0f, dot(n, ojo)));

        // 7. La medida del detalle. En 1, un centímetro es un centímetro. En 0, el detalle crece con el cuerpo.
        float estira = mix(alto / 1.5f, 1f, max(Ajustes.Detalle, 1f - cuerpo));
        vec3 lugar = metros / estira;
        float punto = length(dFdx(metros)) / estira;
        float grande = Rasgo(lugar, 0.16f, punto) + Rasgo(lugar + new vec3(5f, 2f, 1f), 0.065f, punto) * 0.7f;
        float chico = Rasgo(lugar, 0.02f, punto) + Rasgo(lugar, 0.0075f, punto) * 0.8f;
        float hilos = Trama(lugar, 0.006f, punto);

        // 8. La piel, con más manchas y surcos en el gigante: lleva siglos al sol.
        float viejo = Es(quien, 0f);
        vec3 piel = new vec3(0.56f, 0.3f, 0.2f) * Es(quien, 1f) + new vec3(0.33f, 0.2f, 0.14f) * viejo + new vec3(0.6f, 0.3f, 0.17f) * Es(quien, 2f);
        vec3 rubor = new vec3(piel.X * 1.02f, piel.Y * 0.55f, piel.Z * 0.55f);
        piel = mix(piel, rubor, Saturar(pixel.Color.X * 0.6f + pixel.Color.W * 0.8f) * esCabeza);
        piel = piel * (1f + grande * (0.2f + 0.5f * viejo) + chico * (0.25f + 0.6f * viejo));

        // 9. La ropa: un color para cada pieza y el mismo hilo para todos.
        vec3 lino = new vec3(0.5f, 0.45f, 0.36f);
        vec3 falda = new vec3(0.06f, 0.16f, 0.2f);
        vec3 cuero = new vec3(0.12f, 0.055f, 0.025f);
        vec3 pana = mix(new vec3(0.1f, 0.085f, 0.07f), new vec3(0.17f, 0.1f, 0.05f), Es(quien, 2f));
        vec3 chaleco = mix(new vec3(0.16f, 0.1f, 0.055f), new vec3(0.32f, 0.09f, 0.04f), Es(quien, 2f));
        vec3 capa = new vec3(0.12f, 0.22f, 0.05f);
        vec3 cinta = new vec3(0.36f, 0.05f, 0.05f);
        vec3 ropa = lino * Es(clase, 5f) + falda * Es(clase, 6f) + cinta * Es(clase, 7f) + pana * Es(clase, 8f) + chaleco * Es(clase, 9f);
        ropa = ropa + capa * Es(clase, 10f) + new vec3(0.16f, 0.15f, 0.14f) * (Es(clase, 11f) + Es(clase, 4f)) + cuero * Es(clase, 12f) + new vec3(0.7f, 0.45f, 0.16f) * Es(clase, 13f);
        ropa = ropa + new vec3(0.34f, 0.24f, 0.12f) * Es(clase, 15f);
        ropa = ropa * (1f + 0.3f * hilos + grande * (0.28f + 0.62f * viejo) + chico * 0.7f);

        // 10. Lo que hay alrededor: hoja, bellota, tocón, setas y suelo.
        vec3 hoja = mix(new vec3(0.07f, 0.13f, 0.02f), new vec3(0.2f, 0.28f, 0.06f), otro) * (0.5f + 0.6f * uv.Y);
        float escama = sin(uv.X * 150f + step(0.5f, fract(uv.Y * 7f)) * 3.1416f) * sin(uv.Y * 44f);
        vec3 bellota = new vec3(0.24f, 0.13f, 0.055f) * (0.9f + 0.4f * escama + chico);
        float anillos = sin(uv.X * 62f + grande * 5f) * 0.5f + 0.5f;
        float esTapa = step(0.985f, uv.Y);
        vec3 corteza = new vec3(0.13f, 0.085f, 0.055f) * (0.8f + 1.6f * Rasgo(new vec3(metros.X, metros.Y * 0.15f, metros.Z), 0.018f, punto) + grande);
        vec3 tocon = mix(corteza, new vec3(0.42f, 0.29f, 0.16f) * (0.7f + 0.35f * anillos), esTapa);
        float lunar = smoothstep(0.62f, 0.68f, Manchas(metros * 62f)) * step(0.5f, uv.X);
        vec3 seta = mix(new vec3(0.62f, 0.55f, 0.43f), new vec3(0.5f, 0.05f, 0.025f), step(0.5f, uv.X) * step(0.81f, uv.Y));
        seta = mix(seta, new vec3(0.75f, 0.7f, 0.6f), lunar * step(0.81f, uv.Y));
        float prado = Manchas(metros * 3f) * 0.6f + Manchas(metros * 17f) * 0.4f;
        vec3 suelo = mix(new vec3(0.09f, 0.13f, 0.035f), new vec3(0.19f, 0.15f, 0.075f), smoothstep(0.4f, 0.65f, prado)) * (0.8f + 0.8f * chico + 0.3f * prado);

        vec3 pelo = (new vec3(0.25f, 0.22f, 0.19f) * viejo + new vec3(0.16f, 0.06f, 0.02f) * Es(quien, 1f) + new vec3(0.45f, 0.4f, 0.33f) * Es(quien, 2f)) * (0.6f + 0.8f * mechon);
        vec3 color = mix(ropa, piel, esPiel) + pelo * esPelo + hoja * esHoja + bellota * Es(clase, 17f) + tocon * Es(clase, 18f) + seta * Es(clase, 19f) + suelo * Es(clase, 14f);

        // 11. El musgo crece donde el agua se queda: en lo que mira hacia arriba y casi no se mueve.
        float humedad = smoothstep(0.25f, 0.85f, n.Y + grande * 0.9f) * smoothstep(0f, 0.25f, Ajustes.Musgo + grande * 0.4f);
        float donde = (viejo * cuerpo * (1f - esOjo) * (1f - esPelo) * (1f - esHoja) * (1f - esCabeza) + Es(clase, 18f) * (1f - esTapa)) * Ajustes.Musgo * 2f;
        float musgo = Saturar(humedad * donde);
        color = mix(color, new vec3(0.1f, 0.15f, 0.03f) * (0.8f + 1.5f * chico + grande), musgo);

        float giro = Es(quien, 0f) * 0.14f - Es(quien, 1f) * 0.244f - Es(quien, 2f) * 0.07f;
        vec3 mira = new vec3(n.X * cos(giro) - n.Z * sin(giro), n.Y, n.X * sin(giro) + n.Z * cos(giro));
        vec3 iris = new vec3(0.1f, 0.16f, 0.12f) * viejo + new vec3(0.1f, 0.05f, 0.02f) * Es(quien, 1f) + new vec3(0.05f, 0.16f, 0.24f) * Es(quien, 2f);
        color = mix(color, PintarOjo(mira, iris), esOjo);

        // 12. La luz. Un cuerpo de treinta centímetros deja pasar mucha más que uno de cuatro metros.
        float conDireccion = max(esPelo, esHoja);
        float abierto = mix(pixel.Color.Y, pixel.Color.W, conDireccion);
        float deja = Saturar(0.17f / (alto + 0.02f)) * esPiel + 0.35f * esHoja;
        float recta = dot(n, luz);
        float mirada = Saturar((recta + 0.15f) / 1.15f);
        float roja = Saturar((recta + 0.15f + deja) / (1.15f + deja));
        float sombra = 0.18f + 0.82f * abierto;
        vec3 directa = new vec3(1.25f * mix(mirada, roja, esPiel + esHoja), 1.2f * mirada, 1.1f * mirada) * sombra;
        vec3 ambiente = new vec3(0.25f, 0.29f, 0.36f) * ((0.6f + 0.4f * n.Y) * abierto);
        vec3 medio = normalize(luz + ojo);
        float brillo = pow(Saturar(dot(n, medio)), 30f) * (0.06f * esPiel + 0.2f * Es(clase, 12f) + 0.3f * Es(clase, 19f)) + pow(Saturar(dot(n, medio)), 300f) * 1.5f * esOjo;
        vec3 hebra = normalize(Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f));
        float cruce = dot(hebra, medio);
        float banda = pow(sqrt(max(1f - cruce * cruce, 0f)), 40f) * esPelo * sombra;
        vec3 salida = color * (directa + ambiente) + (color * 1.4f + new vec3(0.04f, 0.04f, 0.04f)) * banda + new vec3(brillo, brillo, brillo) * sombra;

        // 13. El borde que arde. También mide lo mismo en los tres.
        float ancho = 0.004f + 0.05f * Ajustes.Borde;
        float arde = (1f - smoothstep(0f, ancho, falta)) * cuerpo * step(0.001f, Ajustes.Disolver);
        salida = salida * (1f - 0.8f * arde) + Tres(Ajustes.ColorBorde) * (arde * arde * 3.2f);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Dónde se ve la talla en el código?** En `Alto`, la función que dice los metros de cada uno. La usan el movimiento, la frontera y la luz. El detalle no la necesita: ya trabaja en metros.

**¿Qué hace estira?** Con **Detalle** en `1` vale uno y no cambia nada. Con `0`, divide los metros por la talla. Es lo mismo que escalar sin aplicar.

![El mismo gigante: el detalle que crece con él y el detalle de medida real](../../assets/blender/sizes-detail.jpg)

### Míralo

1. Elige **Tallas** y arrastra `sizes.glb`.
2. Acércate al pecho del gigante. Baja **Detalle** a `0` y súbelo a `1`. ¿En cuál parece más grande?
3. Aléjate. Sube **Mover** a `1` y compara a los tres.
4. Baja **Ritmo** a `0`. Ahora todos van igual. ¿Qué ha perdido el gigante?
5. Sube **Musgo** a `1`. ¿Dónde crece y dónde no?
6. Mueve **Disolver** despacio de `0` a `1`.
7. Déjalo en la mitad y cambia **Grano** y **Borde**.

![Detalle, ritmo, musgo y disolver](../../assets/blender/es/see-sizes.mp4)

![Grano fino y grano grueso](../../assets/blender/sizes-grain.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| El gigante parece una persona cercana | Solo has cambiado la escala | Cabeza menor, manos y pies mayores |
| Parece un juguete | Los hilos y las manchas son enormes | `Ctrl + A` ▸ **Scale**, o agranda las UV |
| Las manos se alejan al escalarlas | Crecen desde un centro común | Pulsa `.` y elige **Individual Origins** |
| El pequeño parece un niño | Tiene todos los rasgos de un niño | Cambia la cara, la postura o la ropa |
| El gigante parece ligero | Se mueve igual de rápido que los demás | Divide por la raíz de la altura |
| La tela tiembla de lejos | El hilo es menor que un píxel | Apágalo con la distancia |

## Retos

1. Haz un gigante de veinte metros. ¿Qué le pones encima para que se note: árboles, nidos, una casa?
2. Viste al ser diminuto con tres cosas de tu mesa.
3. Pon a la niña el ritmo del gigante. ¿Qué parece que le pasa?
4. Haz que la frontera baje desde la cabeza en lugar de subir.
5. Añade **Bruma**: que las partes altas del gigante se acerquen al color del cielo.

## Archivos

- [sizes-start.blend](/assets/blender/files/sizes-start.blend): las figuras, los muros y la cámara.
- [sizes.blend](/assets/blender/files/sizes.blend): los tres personajes terminados.
- [sizes.glb](/assets/blender/files/sizes.glb): para el visor.

## Explícalo tú

Busca una escena con un gigante en una película o un juego. Di cuáles de las cinco cosas usa. Después explica por qué un detalle que no crece hace que un cuerpo parezca mayor.
