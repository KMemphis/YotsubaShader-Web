---
title: Hierba, flores y arbustos
summary: Haz un prado con una brizna, una flor, un helecho y un arbusto. El shader lo mueve con el viento, lo hace crecer desde la tierra y aparta la hierba cuando alguien la pisa.
order: 28
part: Entornos
---

**El problema:** pintas el suelo de verde y parece una alfombra. Pones hierba por igual en todo el suelo y parece un cepillo. ¿Por qué un prado de verdad no cansa?

Porque no es igual en ninguna parte. Hay hierba alta y baja, zonas sin nada, flores que salen juntas y un camino por donde se pisa. Hoy haces cuatro plantas y aprendes a repartirlas.

![Un prado con margaritas y amapolas](../../assets/blender/meadow-flowers.jpg)

## ¿Cuánto detalle necesita cada planta?

Una brizna se ve un segundo, pero hay diez mil. Una flor se mira más, pero hay cien.

| Planta | Cuántas | Triángulos de cada una |
| --- | --- | --- |
| Brizna | 10 000 | 3 |
| Margarita | 56 | unos 80 |
| Helecho | 4 | 160 |
| Arbusto | 1 | unos 600 |

**¿Cómo se decide?** Multiplica. Un triángulo de más en la brizna son diez mil triángulos de más. Uno de más en el arbusto es solo uno.

## Una brizna

1. Añade un `mesh grid` de `1` por `3` y **Size** `0.3`. Llámalo `Blade`.
2. Levántala con `R`, `X`, `90` y súbela con `G`, `Z`, `0.15`. Hazla estrecha con `S`, `X`, `0.1`. Aplica todo con `Ctrl + A`.
3. Entra con `Tab`, elige los dos puntos de arriba y únelos con `M`, **At Center**.
4. Lleva la punta hacia un lado con `G`, `Y`, `0.11`, y el tramo de abajo con `0.035`.
5. Sal y aplica `shade smooth`.

![Un rectángulo se convierte en una brizna](../../assets/blender/clips/c28-blade.mp4)

**¿Por qué el origen está en la raíz?** Porque la brizna gira y crece desde ahí. Si estuviera en el centro, al girarla la raíz saldría de la tierra.

**¿Por qué curvada?** La punta pesa y la hierba es blanda. Una brizna recta parece un clavo.

## De una brizna a una mata y a un trozo de prado

El modificador **Array** repite. Y en cada copia puede girar, encoger y cambiar al azar.

1. Añade **Array** con **Count** `7`. En **Offset Method**, elige **Offset** y pon `0.012`.
2. En **Rotation Z**, pon `137`. En **Scale**, `0.94`. Ya es una mata.
3. Añade otro **Array** con **Count** `8` y una distancia de `0.13` en X. Es una fila.
4. Abre **Randomize**. Pon `0.06` en **Offset** X e Y, `8`, `8` y `180` en **Rotation**, y `0.35` en **Scale**.
5. Añade un tercero igual, pero con la distancia en Y.

![Tres Array: la mata, la fila y el prado](../../assets/blender/clips/c28-tuft.mp4)

**¿Por qué 137 grados?** Muchas plantas sacan cada hoja girada unos 137 grados respecto a la anterior. Con ese giro, ninguna hoja queda justo encima de otra, y a todas les llega luz.

**¿Por qué 180 al azar?** El azar va de −180 a 180. Así cada mata mira a un lado distinto.

Este trozo de un metro sirve para probar. Para llenar todo el valle usarás Geometry Nodes, en el próximo capítulo.

## Una flor

1. Añade un `mesh grid` de `2` por `2` y **Size** `0.06`. Llámalo `Petal`. Muévelo con `G`, `X`, `0.045`, hazlo estrecho con `S`, `Y`, `0.45` y aplica todo.
2. Entra con `Tab`. Junta los dos puntos de dentro con `S`, `Y`, `0.3`, y los de fuera con `0.5`.
3. Sube la punta con `G`, `Z`, `0.012`.
4. Sal y añade **Array**. En **Shape**, elige **Circle** y pon **Count** `11`.
5. El centro es una esfera aplastada. El tallo, un cilindro de `6` lados y `0.005` de radio.

![Un pétalo repetido en círculo](../../assets/blender/clips/c28-flower.mp4)

Con ese método haces casi cualquier flor. Solo cambian cuatro números:

| Flor | Pétalos | Ancho del pétalo | Cuánto sube |
| --- | --- | --- | --- |
| Margarita | 11 | Estrecho | Casi nada |
| Amapola | 5 | Más ancho que largo | Mucho |
| Espiga azul | 4, en nueve flores pequeñas | Medio | Mucho |

**¿Por qué la amapola parece más frágil?** Sus pétalos son grandes y se tapan unos a otros. Los de la margarita no se tocan.

## Un helecho

1. Haz una hoja con dos puntas: un `mesh grid` de `1` por `2`, estrecho, con los dos puntos de cada lado unidos.
2. Añade **Array** y en **Shape** elige **Transform**. Pon **Count** `16` y **Translation X** `0.07`.
3. Pon **Rotation Y** en `7`. La fila se curva.
4. Pon **Scale** en `0.94`. Cada hoja es más pequeña que la anterior.
5. Levántalo con `R`, `Y`, `-65`.

![Cada copia gira y encoge un poco más](../../assets/blender/clips/c28-fern.mp4)

**¿En qué se diferencia Transform de Line?** En **Line**, las copias siguen una recta. En **Transform**, cada copia sale de la anterior: si una gira 7 grados, la siguiente ya empieza girada. Por eso aparece la curva.

Para el prado, dibuja el helecho en una tarjeta doblada, como las hojas de los árboles. De cerca usa este; de lejos, la tarjeta.

El **arbusto** ya sabes hacerlo: son seis grupos de hojas del capítulo anterior, apoyados en el suelo.

## Repartir

| Regla | Por qué |
| --- | --- |
| Cada flor crece cerca de otras iguales | Las semillas caen junto a la planta |
| La hierba es más baja junto al camino | Allí se pisa |
| Los helechos van junto a piedras y arbustos | Buscan sombra |
| Deja zonas casi vacías | El ojo necesita descansar |

**¿Cuántas flores?** Menos de las que crees. Con flores por todas partes, ninguna destaca. En nuestro prado ocupan siete sitios y el resto es hierba.

## Con shaders: un prado que vive

Quieres cuatro cosas: que se mueva con el viento, que crezca, que las flores se abran y que la hierba se aparte. Cada una necesita saber algo:

| Efecto | Qué necesita | Dónde está |
| --- | --- | --- |
| Viento | Cuánto se dobla cada punto | Rojo de `Color`: 0 en la raíz, 1 en la punta |
| Crecer | La altura y el turno de la planta | La posición, y el azul |
| Abrirse | Hacia dónde mira cada pétalo | La normal |
| Apartarse | Dónde está el pie | Un punto que calcula el shader |

El número entero de la `U` dice qué es cada cosa: 0 arbusto, 1 hierba, 2 pétalo, 3 centro, 4 suelo, 5 corte, 6 piedra y 7 helecho. En el verde va cuánto cielo ve cada punto: poco en la raíz y todo en la punta.

**¿Y las normales de la hierba?** Haz que miren hacia arriba, como las del suelo. Con sus normales de verdad, unas briznas quedan negras y otras blancas, y el prado parece sucio. Usa **Data Transfer** desde el suelo.

Une las plantas, el suelo y las piedras, y exporta como `meadow.glb`. Crea `Prado.cs`:

```csharp title="Prado.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesPrado
{
    public float Viento;        // ui: 0..1 default 0.5
    public float Crecer;        // ui: 0..1 default 1
    public float Abrir;         // ui: 0..1 default 1
    public float Pisar;         // ui: 0..1 default 0
    public vec4 ColorHierba;    // ui: color default 0.2,0.36,0.06
    public vec4 ColorFlor;      // ui: color default 0.72,0.05,0.03
}

public class Prado : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPrado Ajustes;

    // Un metro en el visor: 2 / 9.3062.
    protected const float Metro = 0.21491f;

    protected static float Azar(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Manchas suaves en el espacio.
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

    // Una dirección del visor en los ejes de Blender.
    protected static vec3 Ejes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // Una ramita con ocho hojas, como en el capítulo de los árboles.
    protected static float Ramita(vec2 uv)
    {
        float x = uv.X * 2f - 1f;
        float y = uv.Y * 2f - 1f;
        float mejor = 0.018f - abs(y) - max(x - 0.5f, 0f);
        for (int i = 0; i < 8; i++)
        {
            float lado = (i % 2 == 0) ? 1f : -1f;
            float giro = (i == 7) ? 0f : lado * (1.05f - i * 0.06f);
            float desdeX = x + 0.86f - i * 0.2f;
            float a = (desdeX * cos(giro) + y * sin(giro)) / 0.6f;
            float b = abs(y * cos(giro) - desdeX * sin(giro));
            float hoja = (a > 0f && a < 1f) ? 0.18f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            mejor = max(mejor, hoja);
        }
        return mejor;
    }

    // Una hoja de helecho: dientes a los dos lados de un nervio.
    protected static float Helecho(vec2 uv)
    {
        float y = abs(uv.Y * 2f - 1f);
        float a = uv.X;
        float ancho = 0.95f * sin(3.1416f * pow(a, 0.55f)) + 0.03f;
        float diente = abs(fract(a * 17f - y * 1.1f) - 0.5f) * 2f;
        return max(min(ancho - y, 0.86f - diente * (0.35f + 0.65f * y / max(ancho, 0.05f))), 0.06f * (1f - a) - y);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. El punto en metros, lo que guarda cada vértice y qué es.
        vec3 q = Ejes(vertice.Position) / Metro + new vec3(0.0284f, 0.0089f, 0.1858f);
        vec3 n = Ejes(vertice.Normal);
        float flexible = vertice.Color.X;
        float planta = vertice.Color.Z;
        float tipo = floor(vertice.Uv.X);
        float crece = (tipo < 3.5f || tipo > 6.5f) ? 1f : 0f;
        float petalo = (tipo > 1.5f && tipo < 2.5f) ? 1f : 0f;
        float especie = floor(fract(vertice.Uv.X) * 4f);
        float t = Datos.Time;

        // 2. Las flores se abren: cada pétalo va de estar levantado a estar tendido.
        float largo = (especie < 0.5f) ? 0.062f : ((especie < 1.5f) ? 0.085f : 0.03f);
        vec3 fuera = normalize(new vec3(n.X, n.Y, 0.001f));
        float abierta = smoothstep(planta * 0.5f, planta * 0.5f + 0.5f, Ajustes.Abrir);
        vec3 cierra = new vec3(-fuera.X * 0.85f, -fuera.Y * 0.85f, 0.9f) * (largo * vertice.Uv.Y * (1f - abierta));
        q = q + cierra * petalo;

        // 3. El viento: una ola que cruza el prado. La raíz no se mueve.
        float ola = Manchas(new vec3(q.X * 0.55f - t * 1.1f, q.Y * 0.55f - t * 0.3f, t * 0.1f));
        float dobla = flexible * flexible * Ajustes.Viento * (0.05f + 0.34f * ola * ola + 0.03f * sin(t * 5f + planta * 30f));
        float altura = max(q.Z, 0f);
        vec3 mueve = new vec3(dobla, dobla * 0.3f, -dobla * dobla * 1.2f) * min(altura * 3f, 1.3f);

        // 4. Alguien camina en círculo: la hierba se aparta, baja y recibe menos luz.
        vec3 pie = new vec3(2f * cos(t * 0.6f), 2f * sin(t * 0.6f), 0f);
        vec3 lejos = new vec3(q.X - pie.X, q.Y - pie.Y, 0f);
        float cerca = smoothstep(0.95f, 0.15f, length(lejos)) * Ajustes.Pisar * flexible;
        mueve = mueve + normalize(lejos + new vec3(0.001f, 0f, 0f)) * (cerca * 0.35f) - new vec3(0f, 0f, cerca * altura * 0.75f);

        // 5. El prado crece desde el centro: cada planta sale de la tierra cuando le toca.
        float turno = length(new vec3(q.X, q.Y, 0f)) * 0.14f + planta * 0.2f;
        float sale = smoothstep(turno, turno + 0.16f, Ajustes.Crecer);
        mueve = mueve * sale - new vec3(0f, 0f, (1f - sale) * (altura + 0.08f));
        vec3 r = q + mueve * crece;

        Vertice copia = vertice;
        copia.Color = new vec4(flexible, vertice.Color.Y * (1f - 0.65f * cerca), planta, 1f);
        copia.Position = new vec3(r.X - 0.0284f, r.Z - 0.1858f, 0.0089f - r.Y) * Metro;
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float tipo = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float especie = floor(uv.X * 4f);
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(0.0284f, 0.0089f, 0.1858f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float punta = pixel.Color.X;
        float planta = pixel.Color.Z;
        float pasa = 0f;
        float mancha = Manchas(new vec3(q.X * 0.9f, q.Y * 0.9f, 3f)) * 0.65f + Manchas(new vec3(q.X * 3f, q.Y * 3f, 7f)) * 0.35f;

        // 6. La hierba y el suelo comparten color: así no se ve dónde acaba uno y empieza el otro.
        vec3 joven = Tres(Ajustes.ColorHierba);
        vec3 vieja = joven * new vec3(0.5f, 0.62f, 0.55f);
        vec3 prado = mix(vieja, joven, smoothstep(0.3f, 0.7f, mancha));
        vec3 color = prado;

        if (tipo < 0.5f)
        {
            // 7. El arbusto y el helecho son tarjetas: lo que sobra se quita.
            float hoja = Ramita(uv);
            if (hoja < 0f) { discard(); }
            color = joven * (new vec3(0.45f, 0.62f, 0.7f) * (0.7f + 0.6f * planta)) * (0.75f + 0.5f * smoothstep(0f, 0.1f, hoja));
            pasa = 0.35f;
        }
        else if (tipo < 1.5f)
        {
            // 8. Una brizna: oscura en la raíz, más clara y amarilla en la punta.
            color = prado * (0.45f + 0.75f * punta) + new vec3(0.1f, 0.08f, 0.01f) * (punta * punta * (0.4f + planta));
            pasa = 0.5f * punta;
        }
        else if (tipo < 2.5f)
        {
            // 9. Los pétalos: tres especies, con el centro de otro tono.
            float cuerpo = smoothstep(0f, 0.5f, uv.Y);
            vec3 blanca = mix(new vec3(0.75f, 0.68f, 0.4f), new vec3(0.82f, 0.82f, 0.85f), cuerpo);
            vec3 roja = Tres(Ajustes.ColorFlor) * (0.25f + 0.85f * cuerpo + 0.2f * planta);
            vec3 azul = mix(new vec3(0.5f, 0.35f, 0.7f), new vec3(0.2f, 0.16f, 0.62f), cuerpo);
            color = (especie < 0.5f) ? blanca : ((especie < 1.5f) ? roja : azul);
            pasa = 0.5f;
        }
        else if (tipo < 3.5f)
        {
            color = (especie < 0.5f) ? new vec3(0.75f, 0.42f, 0.03f) : new vec3(0.05f, 0.05f, 0.04f);
        }
        else if (tipo < 4.5f)
        {
            // 10. El suelo: el camino de tierra y, al lado, el mismo verde de la hierba.
            float grano = Manchas(q * 14f);
            vec3 tierra = mix(new vec3(0.2f, 0.14f, 0.08f), new vec3(0.42f, 0.32f, 0.2f), mancha * 0.6f + grano * 0.4f);
            vec3 verde = prado * (0.45f + 0.3f * grano);
            color = mix(verde, tierra, smoothstep(0.4f, 0.6f, uv.X + (grano - 0.5f) * 0.5f));
            float crecido = smoothstep(0.02f, 0.2f, Ajustes.Crecer - length(new vec3(q.X, q.Y, 0f)) * 0.14f - 0.1f);
            color = mix(tierra * 0.8f, color, crecido);
        }
        else if (tipo < 6.5f)
        {
            float capa = Manchas(new vec3(q.X * 3f, q.Y * 3f, q.Z * 9f)) * 0.6f + Manchas(q * 17f) * 0.4f;
            vec3 corte = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), capa);
            vec3 piedra = mix(new vec3(0.2f, 0.2f, 0.19f), new vec3(0.5f, 0.48f, 0.44f), capa);
            color = (tipo < 5.5f) ? corte : piedra;
        }
        else
        {
            float fronda = Helecho(uv);
            if (fronda < 0f) { discard(); }
            color = joven * new vec3(0.6f, 0.85f, 0.7f) * (0.5f + 0.7f * punta);
            pasa = 0.5f;
        }

        // 11. La luz. Lo que es fino deja pasar parte de la luz que llega por detrás.
        vec3 sol = new vec3(1.6f, 1.42f, 1.08f);
        vec3 cielo = new vec3(0.42f, 0.55f, 0.72f);
        float abierto = pixel.Color.Y;
        float directa = Saturar(dot(n, luz) * 0.8f + 0.2f);
        float detras = pow(max(dot(-luz, ojo), 0f), 2f);
        vec3 salida = color * (sol * (directa * abierto) + cielo * (0.2f + 0.5f * abierto)) + color * new vec3(1.5f, 1.3f, 0.6f) * (detras * pasa * abierto);

        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 2 | Lleva la punta de cada pétalo hacia dentro y hacia arriba |
| 3 | Una ola de viento. `flexible * flexible` deja quieta la raíz |
| 4 | Empuja la hierba lejos del pie y la baja |
| 5 | Baja cada planta bajo tierra hasta que le toca |
| 6 | El mismo color para el suelo y la hierba |
| 8 | Oscura abajo y clara arriba |
| 11 | La luz que atraviesa lo fino |

**¿Por qué crecer es bajar?** Lo fácil sería escalar cada planta desde su raíz, pero el shader no sabe dónde está la raíz. En cambio, sí sabe la altura de cada punto. Si la resta entera, la planta queda escondida bajo el suelo. Al quitar la resta poco a poco, la planta sube.

**¿Por qué la ola se multiplica por sí misma?** `ola` va de 0 a 1. Al multiplicarla por sí misma, los valores medios bajan mucho y los altos casi no. Quedan franjas de viento separadas por calma, que es lo que se ve en un campo.

**¿Por qué el suelo tiene el color de la hierba?** Entre las briznas siempre se ve el suelo. Si es marrón, el prado parece vacío y necesitas el doble de hierba. Si es verde oscuro, parece que hay más hierba debajo.

![El prado crece desde el centro](../../assets/blender/meadow-grow.jpg)

### Míralo

1. Elige **Prado** y arrastra `meadow.glb`.
2. Baja `Crecer` a 0 y súbelo despacio. El prado sale del centro hacia fuera.
3. Baja `Abrir` a 0. Las flores se cierran, como de noche.
4. Sube `Pisar` a 1. Alguien invisible camina en círculo.
5. Sube `Viento` a 1 y mira pasar las olas.
6. Cambia `ColorHierba` a un amarillo seco y `ColorFlor` a blanco.

![El prado crece, se abre y se aparta](../../assets/blender/es/see-meadow.mp4)

![La hierba se aparta alrededor del pie](../../assets/blender/meadow-step.jpg)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La hierba parece un cepillo | Todas miden y miran igual | **Randomize** en giro y tamaño |
| Las briznas flotan | El origen no está en la raíz | Aplica la posición antes de repetir |
| El prado parpadea de lejos | Las briznas son más finas que un píxel | Hazlas más anchas lejos, o pon menos |
| Las flores se cierran mal | La normal del pétalo mira hacia arriba | Debe mirar hacia fuera de la flor |
| Blender va lento | El tercer **Array** multiplica todo | Apaga el ojo del modificador mientras trabajas |

## Retos

1. Haz un girasol con el método del pétalo. ¿Cuántos pétalos y qué centro?
2. Haz un prado seco: menos hierba, más suelo y otro color.
3. Que el prado crezca desde el camino y no desde el centro. Pista: cambia `turno`.
4. Que el pie siga una línea recta y la hierba tarde un poco en levantarse.

## Archivos

- [meadow.blend](/assets/blender/files/meadow.blend): todas las plantas, el suelo y las piedras.
- [meadow.glb](/assets/blender/files/meadow.glb): para el visor.

## Explícalo tú

Vas a hacer un campo de trigo. ¿Cuántos triángulos le das a cada planta, cómo las repartes, qué se mueve con el viento y qué color pones en el suelo?
