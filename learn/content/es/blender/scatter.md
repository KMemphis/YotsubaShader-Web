---
title: "Geometry Nodes I: repartir"
summary: Haz un grupo de nodos que planta árboles, piedras y hierba en una ladera, siguiendo tus reglas. El shader quita plantas, cambia el color de cada una y llena lo bajo de niebla.
order: 29
part: Entornos
---

**El problema:** el valle necesita cientos de árboles y miles de matas de hierba. Si los pones a mano, tardas días. Y si después cambias una colina, hay que moverlos todos. ¿Cómo plantas un bosque que puedas cambiar?

No colocas plantas: escribes reglas. Por ejemplo, "árboles en lo llano, lejos del camino". Blender las aplica y, si cambias el suelo, las vuelve a aplicar.

![Una ladera plantada con reglas](../../assets/blender/scatter-hillside.jpg)

## ¿Qué reglas sigue un bosque?

Antes de tocar un nodo, piensa dónde crece cada cosa:

| Qué | Dónde | Dónde no |
| --- | --- | --- |
| Árboles | En lo llano, en grupos | En la pared de roca, en el camino, en el agua |
| Arbustos y helechos | Cerca de los árboles | En el camino |
| Piedras | En la pendiente fuerte | En lo llano |
| Hierba | Casi en todas partes | En la roca y en el camino |

Mira qué pasa sin reglas, a la izquierda, y con ellas, a la derecha:

![Sin reglas y con reglas](../../assets/blender/scatter-rules.jpg)

**¿Qué falla en la izquierda?** Hay árboles sobre el agua, en mitad del camino y en la roca. El ojo lo nota aunque no sepas decir por qué.

## Qué es un nodo

Un nodo es una caja que hace una sola cosa. Por la izquierda le entran datos y por la derecha salen. Los cables llevan el resultado de un nodo al siguiente.

Abre `hillside.blend`, que está al final de la página. Trae una ladera y cinco grupos de plantas y piedras. Quita el modificador **Scatter** con su `X`, porque vas a hacer el tuyo.

1. Elige la ladera y abre la pestaña **Geometry Nodes**, arriba.
2. Pulsa **New**. Aparecen dos nodos: lo que entra, **Group Input**, y lo que sale, **Group Output**.
3. Añade un nodo con `Shift + A` y `distribute points on faces`. Suéltalo encima del cable y se conecta solo.
4. Pon **Density** en `0.1`. Es un punto por cada diez metros cuadrados.
5. Cambia **Random** por **Poisson Disk** y pon **Distance Min** en `3`.
6. Añade `join geometry` en el cable de la derecha. Lleva a él otro cable desde **Group Input**.

![De la ladera salen puntos](../../assets/blender/clips/c29-points.mp4)

**¿Qué es Poisson Disk?** Un reparto con una distancia mínima. Con **Random**, dos árboles pueden salir en el mismo sitio. Con **Poisson Disk**, ninguno está a menos de tres metros de otro.

**¿Para qué sirve Join Geometry?** Al poner los puntos, la ladera desapareció, porque lo que salía eran solo los puntos. Este nodo junta las dos cosas: la ladera y lo que crece en ella.

## De un punto a un árbol

1. Suelta `instance on points` en el cable que sale de los puntos.
2. Añade `collection info` y elige la colección **Trees**.
3. Marca **Separate Children** y **Reset Children**.
4. Lleva su salida a **Instance**.
5. En **Instance on Points**, marca **Pick Instance**.

![Un árbol en cada punto](../../assets/blender/clips/c29-instance.mp4)

Sin **Pick Instance**, en cada punto salen los tres árboles a la vez. Con él, cada punto elige uno.

**¿Qué es una instancia?** Una copia que no guarda su propia malla: solo dice "aquí va el roble, así de girado y así de grande". Por eso Blender puede enseñarte miles sin ir lento.

## Que no haya dos iguales

1. Añade `random value` y cambia **Float** por **Vector**.
2. En **Max**, escribe `0.1`, `0.1` y `tau`. Llévalo a **Rotation**.
3. Añade otro `random value`, con **Min** `0.7` y **Max** `1.2`. Llévalo a **Scale**.

![Cada árbol gira y mide distinto](../../assets/blender/clips/c29-random.mp4)

**¿Qué es tau?** Una vuelta completa, unos 6.283. Los nodos miden los giros en radianes, y Blender entiende la palabra `tau` en cualquier casilla.

**¿Por qué 0.1 en X e Y?** Es una inclinación de unos seis grados como mucho. Los árboles crecen hacia arriba, pero ninguno está del todo recto.

## La primera regla: solo en lo llano

¿Cómo sabe un nodo si el suelo es llano? Por la normal, la flecha que sale de cada cara. Si el suelo es llano, la flecha apunta hacia arriba y su Z vale 1. En una pared, su Z vale 0.

1. Añade `normal`, `separate xyz` y `map range`, a la izquierda.
2. Une **Normal** con **Vector**, y **Z** con **Value**.
3. En **Map Range**, pon **From Min** `0.85` y **From Max** `0.95`.
4. Lleva **Result** a **Density Factor**.

![Los árboles dejan la pared de roca](../../assets/blender/clips/c29-slope.mp4)

| Entra: Z de la normal | Cuánto inclina | Sale: cuántos árboles |
| --- | --- | --- |
| 1 | Llano | 1, todos |
| 0.95 | 18 grados | 1, todos |
| 0.9 | 26 grados | 0.5, la mitad |
| 0.85 | 32 grados | 0, ninguno |
| 0.5 | 60 grados | 0, ninguno |

**¿Por qué no un corte seco?** Con un solo número, el bosque acabaría en una línea exacta. Con dos, los árboles van faltando poco a poco, como en un monte.

## Más reglas: multiplicar

Cada regla da un número entre 0 y 1. Si multiplicas dos reglas, el árbol necesita las dos: un cero en cualquiera lo quita.

| Regla | Qué nodo la da |
| --- | --- |
| Llano | **Normal** y **Map Range** |
| Lejos del camino y del agua | El atributo `Path` del suelo, restado de 1 |
| En grupos, con claros | **Noise Texture** y **Map Range** |

`Path` ya viene en la ladera: vale 1 en el camino y en el agua, y 0 en la hierba. Es la misma máscara que pintaste en el capítulo del terreno.

En `hillside.blend` están las tres reglas, y se repiten para cinco grupos: árboles, arbustos, piedras, hierba y flores. Las piedras usan la regla de la pendiente al revés.

**¿Por qué no planto todo con el mismo grupo?** Porque cada planta tiene su distancia. Los árboles necesitan más de dos metros entre sí, y la hierba, veinte centímetros.

## Un número para cada planta

El shader recibe una sola malla. No sabe dónde acaba un árbol y empieza otro. Por eso le das a cada árbol un número al azar y lo guardas en todos sus vértices.

1. Haz sitio: lleva **Join Geometry** y **Group Output** hacia la derecha.
2. Suelta `store named attribute` después de **Instance on Points**. Cambia **Point** por **Instance** y llámalo `Number`.
3. Añade un `random value`, pon **Seed** en `7` y llévalo a **Value**.
4. Suelta después `realize instances`. Las copias pasan a ser malla de verdad.

![Cada árbol recibe un número](../../assets/blender/clips/c29-number.mp4)

**¿Por qué cambio Seed?** Con la misma semilla, el azar repite los mismos números. El número del árbol sería igual que su tamaño: los árboles grandes saldrían todos del mismo color.

**¿Por qué Instance?** En **Point**, el número iría a los puntos de la malla. En **Instance**, cada copia entera recibe uno.

El `.glb` lleva el color `Color`, pero no lleva `Number`. Hay que meter el número en el azul del color:

1. Suelta otro `store named attribute` después de **Realize Instances**. Elige **Color** y llámalo `Color`.
2. Añade dos `read named attribute`: uno lee `Color` y el otro `Number`.
3. Añade `separate color` y `combine color`. Une rojo con rojo y verde con verde.
4. Lleva el número al azul y el resultado a **Value**.

![El número va al azul del color](../../assets/blender/clips/c29-color.mp4)

El rojo sigue diciendo cuánto se dobla cada punto, y el verde, cuánto cielo ve. El azul ahora es el número de la planta.

## Con shaders: la ladera en la niebla

Con un número por planta puedes hacer tres cosas que antes no podías:

| Quieres | Cómo lo sabe el shader |
| --- | --- |
| Más o menos plantas, sin volver a Blender | Quita las que tienen un número mayor que `Densidad` |
| Que cada árbol tenga su tono | El número cambia el color |
| Niebla en lo bajo | La altura de cada punto |

El número entero de la `U` dice qué es cada cosa: 0 hojas, 1 hierba, 2 pétalos, 3 agujas de pino, 4 y 5 cortezas, 6 piedra, 7 helecho, 8 suelo, 9 corte y 10 agua.

Exporta la ladera como `hillside.glb` y crea `Ladera.cs`:

```csharp title="Ladera.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesLadera
{
    public float Densidad;      // ui: 0..1 default 1
    public float Variedad;      // ui: 0..1 default 0.6
    public float Viento;        // ui: 0..1 default 0.4
    public float Niebla;        // ui: 0..1 default 0.5
    public float AltoNiebla;    // ui: 0..20 default 5
    public vec4 ColorNiebla;    // ui: color default 0.62,0.72,0.82
}

public class Ladera : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesLadera Ajustes;

    // Un metro en el visor: 2 / 47.067.
    protected const float Metro = 0.04249f;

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

    protected static float Capas(vec3 p)
    {
        return Manchas(p) * 0.5f + Manchas(p * 2.3f) * 0.3f + Manchas(p * 5.1f) * 0.2f;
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
            float hoja = (a > 0f && a < 1f) ? 0.2f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            mejor = max(mejor, hoja);
        }
        return mejor;
    }

    // Dientes a los dos lados de un nervio: sirve para el pino y para el helecho.
    protected static float Dientes(vec2 uv, float veces)
    {
        float y = abs(uv.Y * 2f - 1f);
        float raya = abs(fract(uv.X * veces - y * 2f) - 0.5f) * 2f;
        float borde = (0.97f - 0.7f * uv.X) * (0.5f + 0.5f * raya);
        return min(borde - y, 1f - uv.X - 0.1f * raya);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. El viento de los capítulos anteriores: rachas que cruzan la ladera.
        vec3 q = Ejes(vertice.Position) / Metro;
        float flexible = vertice.Color.X;
        float t = Datos.Time;
        float racha = Manchas(new vec3(q.X * 0.16f - t * 0.7f, q.Y * 0.16f, t * 0.1f));
        float fuerza = Ajustes.Viento * (0.2f + racha * racha * 1.6f);
        float fase = q.X * 0.8f + q.Y * 0.6f;
        float dobla = flexible * fuerza * (0.22f + 0.16f * sin(t * 2.4f + fase));
        vec3 r = q + new vec3(dobla, dobla * 0.3f, flexible * fuerza * 0.1f * sin(t * 3.1f + fase * 1.7f));

        Vertice copia = vertice;
        copia.Position = new vec3(r.X, r.Z, -r.Y) * Metro;
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float tipo = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float numero = pixel.Color.Z;
        float punta = pixel.Color.X;

        // 2. La densidad: cada planta tiene su número. Si es mayor que el ajuste, no se dibuja.
        if (tipo < 7.5f && numero > Ajustes.Densidad * 1.001f) { discard(); }

        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(-0.449f, -0.526f, 7.594f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float mancha = Capas(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grano = Manchas(q * 3.5f);
        vec3 joven = new vec3(0.24f, 0.36f, 0.07f);
        vec3 vieja = new vec3(0.1f, 0.2f, 0.05f);
        vec3 prado = mix(vieja, joven, smoothstep(0.3f, 0.7f, mancha));

        // 3. La variedad: el mismo número cambia el tono y la claridad de cada planta.
        float tono = fract(numero * 7.3f) - 0.5f;
        float claro = fract(numero * 13.7f) - 0.5f;
        vec3 varia = new vec3(1f + tono * 1.1f, 1f + tono * 0.25f, 1f - tono * 0.5f) * (1f + claro * 0.7f);
        varia = mix(new vec3(1f, 1f, 1f), varia, Ajustes.Variedad);

        vec3 color = new vec3(0f, 0f, 0f);
        float pasa = 0f;
        float abierto = pixel.Color.Y;
        float brillo = 0f;

        // 4. Las tarjetas: hojas, agujas y helechos. Lo que sobra se quita.
        if (tipo < 0.5f)
        {
            float hoja = Ramita(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (hoja < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * varia;
            pasa = 0.5f;
        }
        else if (tipo < 1.5f)
        {
            color = prado * (0.45f + 0.8f * punta) * mix(new vec3(1f, 1f, 1f), varia, 0.5f);
            pasa = 0.4f * punta;
        }
        else if (tipo < 2.5f)
        {
            color = (uv.X < 0.25f) ? new vec3(0.8f, 0.8f, 0.82f) : new vec3(0.7f, 0.06f, 0.03f);
            pasa = 0.4f;
        }
        else if (tipo < 3.5f)
        {
            float aguja = Dientes(uv, 9f);
            if (aguja < 0f) { discard(); }
            color = new vec3(0.04f, 0.13f, 0.065f) * varia;
            pasa = 0.15f;
        }
        else if (tipo < 5.5f)
        {
            float surco = Manchas(new vec3(uv.X * 14f, uv.Y * 2f, 1f));
            vec3 corteza = mix(new vec3(0.07f, 0.05f, 0.04f), new vec3(0.28f, 0.2f, 0.15f), surco);
            vec3 blanca = mix(new vec3(0.6f, 0.58f, 0.53f), new vec3(0.1f, 0.09f, 0.08f), smoothstep(0.62f, 0.7f, Manchas(new vec3(uv.X * 4f, uv.Y * 11f, 2f))));
            color = (tipo < 4.5f) ? corteza : blanca;
        }
        else if (tipo < 6.5f)
        {
            float capa = Capas(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 2.6f));
            vec3 piedra = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), capa);
            vec3 musgo = new vec3(0.14f, 0.22f, 0.05f);
            color = mix(piedra, musgo, smoothstep(0.6f, 0.95f, n.Z + capa * 0.4f - 0.2f) * 0.8f);
        }
        else if (tipo < 7.5f)
        {
            float fronda = Dientes(uv, 11f);
            if (fronda < 0f) { discard(); }
            color = new vec3(0.13f, 0.32f, 0.07f) * varia;
            pasa = 0.5f;
        }
        else if (tipo < 8.5f)
        {
            // 5. El suelo: las mismas reglas que usaron los nodos para repartir.
            float inclinado = 1f - n.Z + (mancha - 0.5f) * 0.1f;
            vec3 roca = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.48f, 0.45f, 0.41f), Capas(new vec3(q.X * 0.5f, q.Y * 0.5f, q.Z * 1.9f)));
            vec3 tierra = mix(new vec3(0.25f, 0.18f, 0.11f), new vec3(0.42f, 0.33f, 0.21f), grano);
            vec3 hierba = prado * (0.6f + 0.3f * grano);
            vec3 monte = mix(hierba, roca, smoothstep(0.14f, 0.24f, inclinado));
            color = mix(monte, tierra, smoothstep(0.35f, 0.65f, uv.X + (grano - 0.5f) * 0.4f));
        }
        else if (tipo < 9.5f)
        {
            color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), Capas(new vec3(q.X, q.Y, q.Z * 3f)));
        }
        else
        {
            color = new vec3(0.03f, 0.1f, 0.11f);
            brillo = 0.15f + 0.6f * pow(1f - Saturar(ojo.Z), 4f);
        }

        // 6. La luz.
        vec3 sol = new vec3(1.6f, 1.4f, 1.05f);
        vec3 cielo = new vec3(0.42f, 0.55f, 0.72f);
        float directa = Saturar(dot(n, luz) * (1f - pasa * 0.4f) + pasa * 0.4f);
        float detras = pow(max(dot(-luz, ojo), 0f), 2f);
        vec3 salida = color * (sol * (directa * abierto) + cielo * (0.22f + 0.45f * abierto)) + color * new vec3(1.5f, 1.3f, 0.6f) * (detras * pasa * abierto);
        vec3 reflejo = new vec3(0.55f, 0.68f, 0.82f);
        salida = mix(salida, reflejo, brillo);

        // 7. La niebla: llena lo bajo hasta una altura, con un borde que se mueve.
        float onda = Capas(new vec3(q.X * 0.09f - Datos.Time * 0.05f, q.Y * 0.09f, q.Z * 0.12f + Datos.Time * 0.03f));
        float nivel = Ajustes.AltoNiebla * (0.35f + 1.3f * onda);
        float dentro = smoothstep(nivel + 1.5f, nivel - 3.5f, q.Z);
        vec3 bruma = Tres(Ajustes.ColorNiebla) * (0.85f + 0.25f * onda);
        salida = mix(salida, bruma, dentro * Ajustes.Niebla * 0.92f);

        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | El viento, igual que en los dos capítulos anteriores |
| 2 | Quita plantas enteras según su número |
| 3 | De un número saca dos: el tono y la claridad |
| 4 | Recorta hojas, agujas y helechos |
| 5 | Pinta roca donde los nodos no plantaron |
| 7 | La niebla, con un borde que se mueve |

**¿Cómo salen dos números de uno?** `numero * 7.3` da un valor mayor que 1, y `fract` se queda con los decimales. Con `13.7` salen otros decimales. Así el tono y la claridad no van siempre juntos.

| `numero` | `fract(numero * 7.3)` | `fract(numero * 13.7)` |
| --- | --- | --- |
| 0.10 | 0.73 | 0.37 |
| 0.20 | 0.46 | 0.74 |
| 0.50 | 0.65 | 0.85 |

**¿Por qué el suelo repite la regla?** Si los nodos dejan vacía la pendiente y el suelo sigue siendo verde, parece que falta algo. Si el shader pinta roca con la misma regla, todo encaja.

**¿Por qué la niebla no es plana?** Si la altura fuera igual en todas partes, verías una línea recta en los árboles. El ruido sube y baja el nivel, y al sumarle el tiempo, la niebla pasa entre los troncos.

![Pocas plantas y mucha niebla](../../assets/blender/scatter-mist.jpg)

### Míralo

1. Elige **Ladera** y arrastra `hillside.glb`.
2. Baja `Densidad` a 0. Queda el suelo solo. Súbelo despacio y el bosque vuelve.
3. Baja `Variedad` a 0. Todos los robles son iguales, y se nota. Súbelo a 1.
4. Sube `Niebla` a 1 y mueve `AltoNiebla`. La niebla sube por la ladera.
5. Cambia `ColorNiebla` a un naranja claro: parece la primera hora del día.

![El bosque aparece y la niebla sube](../../assets/blender/es/see-scatter.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La ladera desaparece | Solo salen las plantas | **Join Geometry** con un cable desde **Group Input** |
| Sale toda la colección en cada punto | Falta elegir una | **Separate Children** y **Pick Instance** |
| Los árboles salen lejos de su punto | Guardan el sitio que tenían en la escena | **Reset Children** |
| El `.glb` no trae las plantas | Siguen siendo instancias | **Realize Instances** antes de salir |
| Todas las plantas tienen el mismo número | El atributo está en **Point** | Cámbialo a **Instance** |
| Blender va lento | Demasiada hierba mientras trabajas | Baja **Density** en el modificador |

## Retos

1. Añade una regla de altura: sin árboles por encima de 10 metros. Pista: `position` y **Separate XYZ**.
2. Haz que los árboles sean más pequeños cerca de la roca.
3. Planta setas solo debajo de los árboles. ¿De dónde salen esos puntos?
4. Haz que el bosque aparezca de un lado a otro, y no al azar.

## Archivos

- [hillside.blend](/assets/blender/files/hillside.blend): la ladera, las plantas y el grupo de nodos terminado.
- [hillside.glb](/assets/blender/files/hillside.glb): para el visor.

## Explícalo tú

Tienes que llenar de conchas una playa. Di qué reglas les pones, qué nodo da cada regla y qué número guardas para el shader.
