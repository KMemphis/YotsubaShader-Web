---
title: Árboles
summary: Haz el esqueleto de un árbol con puntos, ponle grosor y cúbrelo con hojas dibujadas en tarjetas. El shader mueve el viento y hace que cada hoja cambie de color y caiga.
order: 27
part: Entornos
---

**El problema:** un roble tiene unas doscientas mil hojas. Si modelas cada una, un solo árbol pesa más que toda la ciudad. Si haces una bola verde, no parece un árbol. ¿Qué hay entre las dos cosas?

**Tarjetas:** cuadrados planos con un dibujo de varias hojas. El ojo ve miles de hojas y tu modelo solo tiene unos cientos de cuadrados. Hoy haces un roble, un pino y un abedul.

![Un roble, un abedul y un pino](../../assets/blender/trees-three.jpg)

## ¿En qué se diferencian los árboles?

Entrecierra los ojos y mira solo la silueta:

| Árbol | Silueta | Ramas | Tronco |
| --- | --- | --- | --- |
| Roble | Ancha y redonda | Pocas y gruesas, hacia los lados | Corto, se divide pronto |
| Abedul | Alta y estrecha | Muchas y finas, caen en la punta | Recto y blanco |
| Pino | Un triángulo | En pisos, alrededor del tronco | Recto hasta arriba |

**¿Por qué el roble es ancho y el pino es alto?** Los dos buscan luz. El roble la busca hacia los lados y el pino hacia arriba. Antes de hacer un árbol, decide hacia dónde crece.

**¿Y las hojas?** Nunca están repartidas por igual. Salen al final de las ramas, en grupos. Entre los grupos hay huecos por donde se ve el cielo.

## El esqueleto

1. Pulsa `1` del teclado numérico para mirar de frente. Añade un `mesh cube` y llámalo `Tree`.
2. Entra con `Tab`, pulsa `M` y elige **At Center**. Queda un solo punto.
3. Pulsa `E` y mueve el ratón hacia arriba. Haz clic. Repítelo: ya tienes el tronco.
4. Desde el último punto, saca tres ramas. De cada una, saca otra más fina.
5. Gira la vista. Está plano: mueve las puntas con `G`, `Y`, unas hacia delante y otras hacia atrás.

![Un punto crece hasta ser un esqueleto](../../assets/blender/clips/c27-trunk.mp4)

**¿Por qué las ramas salen en forma de Y?** Una rama que sale recta hacia el lado se rompe con su propio peso. Casi todas suben un poco.

**¿Nacen todas a la misma altura?** Casi nunca. En tu árbol, sube o baja un poco el punto donde nace cada una.

## El grosor

1. Añade el modificador **Skin** (piel). Rodea las líneas con una malla.
2. Pulsa `Ctrl + 2` para redondearla.
3. Entra con `Tab` y elige el punto de abajo. Pulsa `Ctrl + A` y escribe `1.6`.
4. Elige las puntas. Pulsa `Ctrl + A` y escribe `0.15`.
5. Elige los puntos del medio y dales `0.5`.

![Cada punto tiene su grosor](../../assets/blender/clips/c27-skin.mp4)

**¿Cuánto mide cada rama?** Una regla fácil: cuando una rama se divide, las hijas juntas tienen más o menos la misma madera que la madre. Si se divide en dos iguales, cada una mide unas 0.7 veces el ancho de la madre.

**¿Y las raíces?** Un tronco que entra recto en el suelo parece un poste. Saca cuatro o cinco puntos hacia los lados, a ras de suelo.

## Un grupo de hojas

1. Añade un `mesh cube` y llámalo `Leaves`. Redúcelo con `S`, `0.6`.
2. Entra con `Tab` y usa `subdivide` con `2` cortes.
3. Pulsa `Shift + Alt + S` y escribe `1`. El cubo se vuelve una bola.
4. Con `F3`, usa `edge split`. Ahora cada cuadrado está suelto.
5. Pulsa la tecla del punto y elige **Individual Origins**. Así cada cuadrado gira sobre su propio centro.
6. Pulsa `S`, `1.5`. Después `R`, `X`, `35` y `R`, `Y`, `25`.
7. Pulsa `U` y elige **Reset**. Cada cuadrado ocupa toda la imagen.

![Una bola se deshace en 54 tarjetas](../../assets/blender/clips/c27-leaves.mp4)

**¿Por qué partir de una bola?** Porque las tarjetas quedan repartidas solas y miran hacia fuera. A mano tardarías mucho más.

**¿Por qué inclinarlas?** Si todas siguen la bola, ves una bola. Inclinadas, el borde queda roto, como en un árbol.

## Normales de una esfera

Mira la bola con luz: cada tarjeta tiene su propio brillo y parece papel arrugado. Una copa de verdad se ilumina **entera**: clara por el lado del sol y oscura por el otro.

La luz depende de la normal. Así que dale a cada tarjeta la normal de una esfera:

1. Añade un `mesh uv sphere` llamado `Volume`, aplica `shade smooth` y escóndela con `H`.
2. En `Leaves`, añade **Data Transfer** y elige `Volume` en **Source**.
3. Marca **Face Corner Data**, ábrelo y pulsa **Custom Normals**.
4. Con el ratón sobre el modificador, pulsa `Ctrl + A` para aplicarlo.

![Las tarjetas comparten la luz de una esfera](../../assets/blender/clips/c27-normals.mp4)

**¿Por qué aplicarlo antes de copiar?** El modificador busca la esfera en su sitio. Si mueves las hojas, cogería las normales equivocadas.

## La copa

1. Pon el primer grupo en la punta de una rama.
2. Pulsa `Alt + D` y `Esc`, y lleva la copia a otra rama. Gírala y cambia su tamaño.
3. Sigue hasta cubrir las puntas. El grupo de arriba es el más grande.

![Cinco grupos hacen una copa](../../assets/blender/clips/c27-crown.mp4)

**¿Cuántos grupos?** Nuestro roble tiene 31, con 5 400 triángulos en total. Para verlo de lejos bastan ocho.

**¿Y el pino?** No usa bolas. Cada rama lleva cuatro tarjetas largas, dobladas como un tejado. Hay unos 18 pisos, y cada uno es más corto que el de abajo.

## Con shaders: viento y otoño

**¿Qué se mueve cuando hay viento?** Mira un árbol un minuto. Hay tres movimientos a la vez:

| Qué | Cómo se mueve | De qué depende |
| --- | --- | --- |
| El tronco | Se inclina poco y despacio | De la altura |
| Las ramas | Van y vuelven | De lo finas que son |
| Las hojas | Tiemblan deprisa | Solo de ser hoja |

El shader necesita saber qué es cada cosa. Guárdalo así:

| Dato | Dónde |
| --- | --- |
| Cuánto se dobla: 0 en el tronco, 1 en la punta | Rojo de `Color` |
| Cuánto cielo ve | Verde |
| Un número al azar para cada tarjeta | Azul |
| Qué es: hoja, aguja, corteza, corteza blanca o suelo | El número entero de la `U`: 0, 1, 2, 3 o 4 |

**¿Cómo pintas un azul distinto en cada tarjeta?** En **Vertex Paint**, activa la máscara de caras, elige tarjetas sueltas con `L` y usa `Shift + K` con cinco o seis azules. No hace falta que sean todos distintos.

Une todo con `Ctrl + J` y exporta como `trees.glb`. Crea `Arboles.cs`:

```csharp title="Arboles.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesArboles
{
    public float Viento;        // ui: 0..1 default 0.45
    public float Rachas;        // ui: 0..1 default 0.6
    public float Temblor;       // ui: 0..1 default 0.5
    public float Otono;         // ui: 0..1 default 0
    public float Contraluz;     // ui: 0..1 default 0.6
    public vec4 ColorHoja;      // ui: color default 0.15,0.34,0.05
}

public class Arboles : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesArboles Ajustes;

    // Un metro en el visor: 2 / 15.314.
    protected const float Metro = 0.1306f;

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

    // Una ramita con ocho hojas. X: dentro (más de 0) o fuera. Y: distancia al nervio.
    protected static vec2 Ramita(vec2 uv)
    {
        float x = uv.X * 2f - 1f;
        float y = uv.Y * 2f - 1f;
        float mejor = 0.018f - abs(y) - max(x - 0.5f, 0f);
        float nervio = 1f;
        for (int i = 0; i < 8; i++)
        {
            float lado = (i % 2 == 0) ? 1f : -1f;
            float giro = (i == 7) ? 0f : lado * (1.05f - i * 0.06f);
            float desdeX = x + 0.86f - i * 0.2f;
            float largo = 0.66f - abs(i - 3f) * 0.05f;
            float a = (desdeX * cos(giro) + y * sin(giro)) / largo;
            float b = abs(y * cos(giro) - desdeX * sin(giro));
            float hoja = (a > 0f && a < 1f) ? 0.2f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            if (hoja > mejor)
            {
                mejor = hoja;
                nervio = b;
            }
        }
        return new vec2(mejor, nervio);
    }

    // Una rama de pino: agujas inclinadas y un borde con dientes.
    protected static vec2 Agujas(vec2 uv)
    {
        float y = abs(uv.Y * 2f - 1f);
        float raya = abs(fract(uv.X * 13f - y * 3.2f) - 0.5f) * 2f;
        float borde = (0.95f - 0.75f * uv.X) * (0.55f + 0.45f * raya);
        float punta = 1f - uv.X - 0.1f * raya;
        return new vec2(min(borde - y, punta), 1f - raya);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. El punto en metros, con los ejes de Blender, y lo que guarda cada vértice.
        vec3 q = Ejes(vertice.Position) / Metro + new vec3(0.17f, 0.106f, 4.2f);
        float flexible = vertice.Color.X;
        float turno = vertice.Color.Z;
        float esHoja = step(vertice.Uv.X, 1f);
        float deRama = step(vertice.Uv.X, 4f);
        float t = Datos.Time;

        // 2. Las rachas: manchas grandes que avanzan con el viento.
        float racha = Manchas(new vec3(q.X * 0.3f - t * 0.9f, q.Y * 0.3f, t * 0.15f));
        float fuerza = Ajustes.Viento * mix(0.6f, racha * 1.5f, Ajustes.Rachas);

        // 3. Tres movimientos: el árbol se inclina, las ramas se balancean y las hojas tiemblan.
        float alto = max(q.Z, 0f) / 9f;
        float inclina = alto * alto * fuerza * (1f + 0.35f * sin(t * 1.3f + q.X * 0.2f)) * 1.1f;
        float fase = q.X * 0.9f + q.Y * 0.7f + q.Z * 0.5f;
        float balanceo = flexible * fuerza * 0.34f * sin(t * 2.3f + fase);
        float sube = flexible * fuerza * 0.2f * sin(t * 1.9f + fase * 1.3f);
        float tiembla = esHoja * Ajustes.Temblor * (0.25f + fuerza) * 0.12f * sin(t * 8f + turno * 40f) * vertice.Uv.X;
        vec3 mueve = new vec3(inclina + balanceo, (inclina + balanceo) * 0.35f, sube + tiembla) * deRama;

        // 4. El otoño: cada hoja cae cuando le toca y se queda en el suelo.
        float cae = esHoja * smoothstep(0.42f + turno * 0.45f, 0.58f + turno * 0.45f, Ajustes.Otono * 1.05f);
        float vuela = cae * (1f - cae) * 4f;
        vec3 r = q + mueve * (1f - cae);
        float suelo = 0.06f + 0.1f * turno + 0.08f * vertice.Uv.Y;
        float caeX = r.X * (1f - 0.06f * cae) + vuela * 0.5f * sin(cae * 9f + turno * 40f);
        float caeY = r.Y * (1f - 0.06f * cae) + vuela * 0.4f * cos(cae * 7f + turno * 30f);
        float caeZ = mix(r.Z, suelo, cae);

        Vertice copia = vertice;
        copia.Position = new vec3(caeX - 0.17f, caeZ - 4.2f, 0.106f - caeY) * Metro;
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 5. Qué es: el número entero de la U lo dice.
        float tipo = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(0.17f, 0.106f, 4.2f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float abierto = pixel.Color.Y;
        float turno = pixel.Color.Z;
        vec3 sol = new vec3(1.55f, 1.4f, 1.1f);
        vec3 cielo = new vec3(0.42f, 0.55f, 0.72f);
        vec3 salida = new vec3(0f, 0f, 0f);

        if (tipo < 1.5f)
        {
            // 6. El dibujo de la tarjeta. Lo que queda fuera de las hojas se quita.
            vec2 dibujo = (tipo < 0.5f) ? Ramita(uv) : Agujas(uv);
            if (dibujo.X < 0f) { discard(); }

            // 7. El color: un verde distinto en cada tarjeta, y el otoño por turnos.
            vec3 verde = Tres(Ajustes.ColorHoja) * (0.75f + 0.5f * turno);
            vec3 pino = new vec3(0.035f, 0.12f, 0.06f) * (0.7f + 0.6f * turno);
            vec3 seca = mix(new vec3(0.5f, 0.07f, 0.015f), new vec3(0.62f, 0.34f, 0.03f), fract(turno * 7f));
            float cambia = smoothstep(turno * 0.4f, turno * 0.4f + 0.14f, Ajustes.Otono);
            vec3 hoja = (tipo < 0.5f) ? mix(verde, seca, cambia) : pino;
            hoja = hoja * (0.8f + 0.35f * smoothstep(0f, 0.05f, dibujo.Y));

            // 8. La luz: la directa, la del cielo y la que atraviesa la hoja.
            float directa = Saturar(dot(n, luz) * 0.7f + 0.3f);
            float detras = pow(max(dot(-luz, ojo), 0f), 2f) * 0.7f + 0.3f * Saturar(-dot(n, luz));
            vec3 dorada = hoja * new vec3(1.6f, 1.35f, 0.5f);
            float pasa = detras * Ajustes.Contraluz * ((tipo < 0.5f) ? 1f : 0.3f);
            salida = hoja * (sol * (directa * abierto * 1.05f) + cielo * (0.2f + 0.6f * abierto) * (0.7f + 0.3f * n.Z)) + dorada * (pasa * (0.3f + 0.7f * abierto));
        }
        else
        {
            vec3 color = new vec3(0f, 0f, 0f);
            if (tipo < 3.5f)
            {
                // 9. La corteza: surcos a lo largo. En el abedul, blanca con marcas a lo ancho.
                float vuelta = abs(uv.X - 0.47f) * 2f;
                float surco = Manchas(new vec3(vuelta * 9f, uv.Y * 1.6f, 1f)) * 0.6f + Manchas(new vec3(vuelta * 20f, uv.Y * 4f, 5f)) * 0.4f;
                vec3 oscura = mix(new vec3(0.06f, 0.04f, 0.03f), new vec3(0.3f, 0.22f, 0.16f), smoothstep(0.25f, 0.75f, surco));
                float marca = smoothstep(0.62f, 0.72f, Manchas(new vec3(vuelta * 2.5f, uv.Y * 13f, 2f)));
                vec3 clara = mix(new vec3(0.62f, 0.6f, 0.55f), new vec3(0.07f, 0.06f, 0.06f), marca);
                color = (tipo < 2.5f) ? oscura : clara;
            }
            else
            {
                // 10. El suelo: hierba con manchas. El corte, tierra.
                float mancha = Manchas(q * 0.8f) * 0.6f + Manchas(q * 7f) * 0.4f;
                vec3 hierba = mix(new vec3(0.07f, 0.14f, 0.03f), new vec3(0.2f, 0.27f, 0.07f), mancha);
                color = (tipo < 4.5f) ? hierba : new vec3(0.17f, 0.11f, 0.07f) * (0.7f + 0.6f * mancha);
            }
            float directa = Saturar(dot(n, luz));
            salida = color * (sol * (directa * abierto) + cielo * (0.25f + 0.5f * abierto));
        }

        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 2 | Una mancha grande cruza el bosque. Donde pasa, hay más viento |
| 3 | Los tres movimientos, sumados |
| 4 | Cada hoja baja al suelo cuando le toca |
| 6 | Dibuja la rama y quita lo que sobra con `discard` |
| 7 | Cada tarjeta cambia de color en su turno |
| 8 | La luz que atraviesa la hoja: más amarilla |
| 9 | Surcos a lo largo, o marcas negras a lo ancho |

**¿Por qué el tronco usa `alto * alto`?** Un palo clavado en el suelo no se dobla igual en todas partes: abajo casi nada y arriba mucho. Al multiplicar la altura por sí misma, la curva empieza despacio y crece.

**¿Por qué la fase sale de la posición?** Si usaras un número al azar, dos hojas vecinas irían en direcciones contrarias y la rama se rompería. Con la posición, las vecinas se mueven casi igual.

**¿Cómo se dibuja una hoja con matemáticas?** Recorres la hoja de 0 a 1. El ancho es `sin(3.14 * a)`: cero en los dos extremos y máximo en el centro. Con `pow(a, 0.75)` el máximo se acerca al tallo. Repites eso ocho veces, girado a un lado y a otro.

**¿Por qué las hojas brillan a contraluz?** Una hoja es fina y deja pasar la luz. Si el sol está detrás, la ves más clara y más amarilla que si está delante.

![Octubre, noviembre y diciembre](../../assets/blender/trees-autumn.jpg)

### Míralo

1. Elige **Arboles** y arrastra `trees.glb`.
2. Sube `Viento` a 1 y luego `Rachas`. Mira cómo la racha cruza de un árbol a otro.
3. Pon `Viento` en 0.2 y `Temblor` en 1. Es una brisa.
4. Sube `Otono` muy despacio hasta 1. El pino no cambia.
5. Gira hasta tener la luz detrás y mueve `Contraluz`.
6. Cambia `ColorHoja` a rosa. Ya tienes un cerezo.

![El viento, el otoño y la caída](../../assets/blender/es/see-trees.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| **Skin** no muestra nada | El objeto no tiene aristas | Empieza con `E` desde un punto |
| La rama se retuerce | Dos puntos están casi en el mismo sitio | `M` y **By Distance** |
| Las hojas parecen papel | Cada tarjeta tiene su normal | **Data Transfer** |
| Hay hojas negras en una copia | El modificador no estaba aplicado | `Ctrl + A` antes de copiar |
| El tronco se mueve desde el suelo | El rojo no es 0 abajo | Píntalo de negro en rojo |
| Todas las hojas caen a la vez | El azul es igual en todas | Da un azul a cada grupo |

## Retos

1. Haz un sauce: ramas que suben y después caen hasta el suelo.
2. Haz un árbol seco sin tarjetas. ¿Qué cambia en la silueta?
3. Dibuja otra hoja en `Ramita`: más larga, o con cinco puntas.
4. Une este capítulo con el anterior: que la nieve cubra lo que mira hacia arriba.

## Archivos

- [trees.blend](/assets/blender/files/trees.blend): los tres árboles y el suelo.
- [trees.glb](/assets/blender/files/trees.glb): para el visor.

## Explícalo tú

Tienes que hacer una palmera. ¿Cómo es su silueta, dónde salen las hojas, qué dibujo pones en la tarjeta y qué parte se dobla con el viento?
