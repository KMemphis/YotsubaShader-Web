---
title: Rocas, nieve y hielo
summary: Haz una roca con cortes, un acantilado con copias de esa roca, y una cascada helada. Con un solo ajuste, el shader lleva la escena del invierno a la primavera.
order: 26
part: Entornos
---

**El problema:** haces una roca con una esfera y ruido. Sale una patata. Pones más ruido y sale una patata con bultos. ¿Por qué no parece piedra?

Porque la piedra no crece ni se hincha: **se parte**. Una parte rota es plana y termina en un borde duro. Hoy haces rocas a base de cortes, las cubres de nieve y congelas una cascada.

![La cascada helada](../../assets/blender/rocks-icefall.jpg)

## Mira antes de modelar

| Material | Cómo se forma | Qué forma tiene |
| --- | --- | --- |
| Roca | Se parte | Caras planas y bordes duros |
| Piedra de río | El agua la gasta | Redonda, sin bordes |
| Nieve | Cae desde arriba | Blanda, solo sobre lo llano |
| Hielo que cuelga | Agua que gotea y se congela | Ancho arriba, punta abajo |
| Cascada helada | Agua que cae y se congela | Columnas juntas, más anchas al pie |

**¿Para qué sirve esta tabla?** Cada material necesita una herramienta distinta. Si sabes cómo se forma, ya sabes cómo se modela: lo que se parte se corta, lo que cae se pone encima.

![Las tres partes: roca gris, nieve blanca y hielo azul](../../assets/blender/rocks-parts.jpg)

## Una roca con siete cortes

1. Añade un `mesh cube` de 2.4 × 1.8 × 1.6 metros. Súbelo `0.8` y llámalo `Rock`. Con `Ctrl + A`, elige **All Transforms**.
2. Entra con `Tab` y selecciona todo con `A`.
3. Con `F3`, escribe `bisect`. Arrastra una línea que corte una esquina.
4. Abre el panel y marca **Fill** y **Clear Outer**. La esquina desaparece y el hueco se tapa.
5. Repite: `A`, `bisect` y otra línea. Blender recuerda las dos casillas.
6. Gira la vista después de cada dos cortes. Con siete es suficiente.
7. Sal y añade un **Bevel** de `0.05` con un solo segmento.

![Siete cortes convierten un cubo en una roca](../../assets/blender/clips/c26-rock.mp4)

**¿Por qué girar la vista?** El corte va en la dirección en la que miras. Si no giras, todos los cortes salen iguales y la roca parece una moneda.

**¿Cuánto hay que cortar?** Mezcla: dos cortes grandes, tres medianos y dos pequeños. Si todos miden lo mismo, parece un dado.

**¿Por qué un Bevel tan pequeño?** Un borde de verdad siempre está un poco gastado, y esa franja recoge la luz. Con un segmento se ve rota. Con cinco parecería jabón.

## Un acantilado con una sola roca

1. Elige la roca y pulsa `Alt + D`, `X`, `2.2`.
2. Gírala con `R`, `Z`, `90` y agrándala con `S`, `1.25`.
3. Haz lo mismo tres veces más. Pon dos copias encima, un poco más atrás.
4. Una copia pequeña va al pie.

![Seis rocas que son la misma](../../assets/blender/clips/c26-cliff.mp4)

**¿Se nota que es la misma?** No, si cada copia enseña otro lado. Por eso se gira cada una. Nuestro acantilado usa más de treinta bloques, pero con cinco rocas distintas ya puedes hacer uno.

**¿Por qué van hacia atrás al subir?** Una pared vertical se cae. Cada piso se apoya en el de abajo, y además deja un escalón donde cabe la nieve.

**¿Por qué no van todas a la misma altura?** El acantilado se rompió por capas. Mantén tres pisos reconocibles, pero mueve cada bloque un poco.

## La nieve cae desde arriba

1. Elige la roca, entra con `Tab` y pulsa `3`.
2. Selecciona las caras que miran hacia arriba.
3. Pulsa `Shift + D` y `Esc`. Las caras se han duplicado en su sitio.
4. Pulsa `P` y elige **Selection**. Ya son otro objeto: llámalo `Snow` y quítale el **Bevel**.
5. Añade **Solidify** con **Thickness** `0.2` y **Offset** `1`.
6. Añade **Remesh** con **Voxel Size** `0.05` y marca **Smooth Shading**.
7. Añade **Smooth** con **Repeat** `10`.

![Las caras de arriba se convierten en nieve](../../assets/blender/clips/c26-snow.mp4)

| Modificador | Qué hace aquí |
| --- | --- |
| Solidify | Da 20 centímetros de grosor |
| Remesh | Vuelve a hacer la malla con cuadros iguales |
| Smooth | Redondea los bordes |

**¿Por qué Remesh antes de Smooth?** `Smooth` mueve puntos. La capa solo tenía puntos en las esquinas, así que no había nada que redondear. `Remesh` crea cientos.

**¿Qué caras eliges?** Las que tienen menos de unos 45 grados de inclinación. En las demás, la nieve resbala.

## El hielo

Una cascada helada es una cortina con columnas.

1. Añade un `mesh grid` de `12` por `16`. Gíralo con `R`, `X`, `90`. En el panel `N`, dale 3 × 6 metros y súbelo `3`.
2. Entra con `Tab` y pulsa `2`. Con `Alt + clic`, elige una línea vertical.
3. Con `Shift + Alt + clic`, añade una línea sí y otra no.
4. Pulsa `G`, `Y`, `-0.35`. Ya hay columnas.
5. Elige solo dos de ellas y sácalas un poco más.
6. Sal, pulsa `Ctrl + 2` y aplica `shade smooth`.

![Líneas alternas salen hacia delante](../../assets/blender/clips/c26-fall.mp4)

**¿Por qué dos columnas más gruesas?** Por donde caía más agua, se congeló más. Si todas son iguales, parece una cortina de tela.

Después, ensancha las últimas filas: al pie, el agua salpicaba y el hielo se acumuló.

**¿Y los carámbanos?** Son conos de siete lados, con la punta abajo. Ponlos donde termina la nieve: el sol la derrite, el agua llega al borde y gotea. Haz grupos de tres a seis con largos distintos.

## Con shaders: del invierno a la primavera

Quieres que la escena se descongele con un solo ajuste. ¿Qué tiene que saber el shader?

| Pregunta | Dónde lo guardas |
| --- | --- |
| ¿Es hielo? | Rojo de `Mask` |
| ¿Cuánto cielo ve? | Verde, con el **Bake** del capítulo 23 |
| ¿Es nieve? | Azul |
| ¿Es un carámbano? | En su UV |

**¿Por qué la UV?** Ya no quedan canales libres y un carámbano no usa textura. En el **UV Editor**, mueve los suyos con `G`, `X`, `2`. El shader mira si `U` es mayor que 1.5.

Exporta como `icefall.glb`. Crea `Hielo.cs`:

```csharp title="Hielo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesHielo
{
    public float Frio;          // ui: 0..1 default 1
    public float Hondo;         // ui: 0..1 default 0.5
    public float Grietas;       // ui: 0..1 default 0.6
    public float Escarcha;      // ui: 0..1 default 0.4
    public float Chispas;       // ui: 0..1 default 0.6
    public vec4 ColorHielo;     // ui: color default 0.16,0.5,0.62
}

public class Hielo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesHielo Ajustes;

    // Un metro en el visor: 2 / 20.28.
    protected const float Metro = 0.09864f;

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

    // Líneas finas: donde la mancha vale justo la mitad.
    protected static float Grieta(vec3 p)
    {
        float cerca = abs(Capas(p) - 0.5f);
        return smoothstep(0.03f, 0f, cerca);
    }

    // Cuánto se ha helado un punto. Arriba el agua cae deprisa y necesita más frío.
    protected float Helado(vec3 q)
    {
        float turno = 0.25f + 0.3f * Capas(q * 0.55f) + 0.02f * q.Z;
        return smoothstep(turno - 0.04f, turno + 0.04f, Ajustes.Frio * 1.1f - 0.1f);
    }

    protected static vec3 Cielo(vec3 d)
    {
        vec3 alto = new vec3(0.25f, 0.42f, 0.7f);
        vec3 bajo = new vec3(0.75f, 0.82f, 0.9f);
        return mix(bajo, alto, Saturar(d.Z * 1.3f));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. Al deshelarse, la nieve de las rocas se hunde y los carámbanos entran en la pared.
        Vertice copia = vertice;
        float calor = 1f - smoothstep(0.2f, 0.6f, Ajustes.Frio);
        float alto = vertice.Position.Y / Metro + 3.295f;
        float nieve = step(0.5f, vertice.Color.Z) * step(0.75f, alto);
        float carambano = step(1.5f, vertice.Uv.X);
        copia.Position = vertice.Position + new vec3(0f, -0.45f * nieve, -1.1f * carambano) * (calor * Metro);
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 2. El punto en metros, las direcciones y lo que has pintado.
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(-0.071f, -2.316f, 3.295f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float deHielo = step(0.5f, pixel.Color.X);
        float aire = pixel.Color.Y;
        float deNieve = smoothstep(0.35f, 0.65f, pixel.Color.Z);
        float frio = smoothstep(0.1f, 0.7f, Ajustes.Frio);
        float grano = Manchas(q * 9f);
        vec3 sol = new vec3(1.45f, 1.36f, 1.2f);
        vec3 cielo = new vec3(0.42f, 0.55f, 0.75f);
        vec3 salida = new vec3(0f, 0f, 0f);

        if (deHielo > 0.5f)
        {
            // 5. El hielo. Mira en tres capas por debajo de la superficie.
            float charco = step(0.9f, n.Z);
            float arruga = Manchas(q * 3f) - 0.5f;
            vec3 m = normalize(n + new vec3(arruga, arruga * 0.6f, -arruga) * 0.12f);
            vec3 dentro = refract(-ojo, m, 0.76f);
            vec3 color = Tres(Ajustes.ColorHielo);
            float vetas = 0f;
            float burbujas = 0f;
            float peso = 1f;
            for (int i = 0; i < 3; i++)
            {
                float hondo = (i + 0.3f) * 0.45f * (0.2f + Ajustes.Hondo * 1.6f);
                vec3 r = q + dentro * hondo;
                vetas = vetas + Grieta(r * 0.75f + new vec3(i * 7f, i * 3f, 0f)) * peso;
                burbujas = burbujas + smoothstep(0.62f, 0.85f, Manchas(new vec3(r.X * 6f, r.Y * 6f, r.Z * 1.6f))) * peso;
                peso = peso * 0.55f;
            }
            float nubes = Capas((q + dentro * 0.5f) * new vec3(1.3f, 1.3f, 0.35f));
            float canto = pow(1f - Saturar(dot(m, ojo)), 3f);
            vec3 honda = color * mix(0.42f, 0.18f, Ajustes.Hondo);
            vec3 clara = color * 1.1f + new vec3(0.25f, 0.28f, 0.28f);
            vec3 cuerpo = mix(honda, clara, smoothstep(0.2f, 0.85f, nubes) * 0.7f + canto * 0.25f);
            cuerpo = cuerpo + new vec3(0.5f, 0.6f, 0.62f) * (vetas * Ajustes.Grietas * 0.5f) + new vec3(0.3f, 0.36f, 0.38f) * (burbujas * 0.35f);
            float detras = pow(max(dot(-luz, ojo), 0f), 3f);
            vec3 hielo = cuerpo * (sol * (0.35f + 0.5f * max(dot(m, luz), 0f)) + cielo * 0.6f) * (0.45f + 0.55f * aire) + color * (detras * 0.8f);
            float blanco = smoothstep(0.75f - Ajustes.Escarcha * 0.75f, 1f - Ajustes.Escarcha * 0.45f, Capas(q * 1.1f) * 0.7f + grano * 0.25f + (1f - charco) * m.Z * 0.5f);
            vec3 capa = new vec3(0.78f, 0.84f, 0.9f) * (sol * (0.25f + 0.5f * max(dot(n, luz), 0f)) + cielo * 0.4f);
            hielo = mix(hielo, capa, blanco * 0.8f);

            // 6. El agua que hay cuando no está helado: cae en la cascada y se mueve en el estanque.
            float caida = Datos.Time * 5f;
            float tiras = Manchas(new vec3(q.X * 7f, 1f, q.Z * 1.1f + caida)) * 0.6f + Manchas(new vec3(q.X * 17f, 4f, q.Z * 2.3f + caida * 1.6f)) * 0.4f;
            float espuma = smoothstep(0.35f, 0.75f, tiras + 0.25f * smoothstep(1.2f, 0f, q.Z));
            vec3 cayendo = mix(new vec3(0.1f, 0.25f, 0.3f), new vec3(0.85f, 0.92f, 0.95f), espuma);
            float onda = Manchas(new vec3(q.X * 1.5f, q.Y * 1.5f + Datos.Time * 0.5f, Datos.Time * 0.4f)) - 0.5f;
            vec3 w = normalize(new vec3(onda * 0.18f, onda * 0.12f, 1f));
            float espejo = 0.03f + 0.97f * pow(1f - Saturar(dot(w, ojo)), 5f);
            vec3 quieta = mix(new vec3(0.03f, 0.1f, 0.11f), Cielo(reflect(-ojo, w)), espejo);
            float choque = smoothstep(3.2f, 0.6f, length(new vec3(q.X + 0.1f, (q.Y + 1.4f) * 1.3f, 0f))) * espuma;
            vec3 cascada = cayendo * (sol * 0.45f + cielo * 0.5f);
            vec3 estanque = quieta + new vec3(0.5f, 0.55f, 0.58f) * choque;
            vec3 agua = mix(cascada, estanque, charco);

            // 7. Cada punto se hiela en su momento.
            float helado = Helado(q);
            salida = mix(agua, hielo, helado);
            vec3 medio = normalize(luz + ojo);
            float brillo = pow(max(dot(m, medio), 0f), 140f) * 1.6f * (1f - blanco * 0.8f);
            float refleja = (0.03f + 0.6f * pow(1f - Saturar(dot(m, ojo)), 5f)) * helado * (1f - blanco);
            vec3 visto = Cielo(reflect(-ojo, m));
            salida = mix(salida, visto, refleja) + sol * brillo;
        }
        else
        {
            // 3. La roca: capas, grietas y grano. Su relieve sale de comparar sitios vecinos.
            float alto = Capas(new vec3(q.X * 0.7f, q.Y * 0.7f, q.Z * 2.1f)) + Capas(q * 2.4f) * 0.5f;
            float pasoX = Capas(new vec3(q.X * 0.7f + 0.06f, q.Y * 0.7f, q.Z * 2.1f)) + Capas(q * 2.4f + new vec3(0.2f, 0f, 0f)) * 0.5f - alto;
            float pasoZ = Capas(new vec3(q.X * 0.7f, q.Y * 0.7f, q.Z * 2.1f + 0.18f)) + Capas(q * 2.4f + new vec3(0f, 0f, 0.2f)) * 0.5f - alto;
            vec3 m = normalize(n - new vec3(pasoX, 0f, pasoZ) * 2.2f);
            vec3 roca = mix(new vec3(0.11f, 0.11f, 0.13f), new vec3(0.36f, 0.33f, 0.31f), smoothstep(0.45f, 1f, alto));
            roca = roca * (0.8f + 0.35f * grano);

            // 4. La escarcha se pega a lo que mira arriba y a los bordes. Y la nieve tapa lo demás.
            float pega = Saturar(m.Z * 0.9f + 0.25f) * (0.5f + grano) + Capas(q * 1.7f) * 0.5f;
            float escarcha = smoothstep(1.25f - Ajustes.Escarcha, 1.55f - Ajustes.Escarcha, pega) * frio;
            roca = mix(roca, new vec3(0.45f, 0.5f, 0.58f), escarcha * 0.7f);
            float suelo = step(q.Z, 0.95f) * deNieve;
            vec3 tierra = mix(new vec3(0.12f, 0.15f, 0.05f), new vec3(0.2f, 0.15f, 0.09f), smoothstep(0.4f, 0.65f, Capas(q * 0.8f)));
            float queda = mix(1f, Helado(q + new vec3(3f, 5f, 0f)), suelo) * deNieve;
            tierra = tierra * (0.6f + 0.7f * grano);
            vec3 debajo = mix(roca, tierra, suelo);
            vec3 color = mix(debajo, new vec3(0.5f, 0.55f, 0.64f), queda);
            m = normalize(mix(m, n + new vec3(grano - 0.5f, 0.5f - grano, 0f) * 0.1f, deNieve));
            float directa = max(dot(m, luz), 0f);
            vec3 rebote = new vec3(0.35f, 0.55f, 0.95f) * (queda * 0.16f * (1f - directa));
            salida = color * (sol * directa * (0.3f + 0.7f * aire) + cielo * (0.35f + 0.5f * aire) * (0.6f + 0.4f * m.Z) + rebote);

            // 8. Las chispas de la nieve: cristales que miran justo hacia ti.
            vec3 casilla = floor(q * 38f);
            vec3 cristal = normalize(new vec3(Azar(casilla) - 0.5f, Azar(casilla + new vec3(3f, 1f, 7f)) - 0.5f, Azar(casilla + new vec3(9f, 4f, 2f)) - 0.1f));
            float chispa = pow(max(dot(cristal, normalize(luz + ojo)), 0f), 90f) * (queda + escarcha * 0.5f);
            salida = salida + new vec3(1.6f, 1.7f, 1.9f) * (chispa * Ajustes.Chispas);
        }

        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

**¿Por qué el hielo parece hondo si es una cortina fina?** Porque el shader mira dentro. `refract` dobla el rayo de la cámara al entrar. Después el rayo avanza tres veces, y en cada parada pregunta si hay una grieta. Las grietas de dentro se mueven menos que las de fuera cuando giras, y eso se entiende como profundidad.

| Parte | Qué hace |
| --- | --- |
| 1 | Sin frío, la nieve se hunde y los carámbanos entran en la pared |
| 3 | Roca en capas casi horizontales |
| 4 | La escarcha se pega a lo que mira hacia arriba |
| 5 | Tres paradas dentro del hielo, cada una más débil |
| 6 | El agua que había antes: cae y hace espuma |
| 7 | Cada punto cambia en su momento |
| 8 | Cristales que brillan solo cuando miran hacia ti |

**¿Por qué no mezclar agua y hielo a la vez en toda la escena?** Sería un fundido de vídeo. Aquí cada punto tiene su **turno**: un número sacado de una mancha suave. Cuando `Frio` supera ese número, el punto se congela. El hielo avanza en islas que se juntan.

**¿Por qué la nieve tiene sombras azules?** La luz del sol no llega allí, pero la del cielo sí, y el cielo es azul.

![Sin frío, a medias y con mucha escarcha](../../assets/blender/rocks-thaw.jpg)

### Míralo

1. Elige **Hielo** y arrastra `icefall.glb`.
2. Baja `Frio` despacio hasta 0. Busca qué se descongela antes.
3. Súbelo otra vez a 1. Acércate al hielo y gira la vista.
4. Mueve `Hondo` y `Grietas`.
5. Sube `Escarcha` y `Chispas`.
6. Cambia `ColorHielo` a un verde apagado. Parece un lago con algas.

![El invierno se va y vuelve](../../assets/blender/es/see-rocks.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La roca queda hueca | Falta **Fill** | Márcalo en el panel de Bisect |
| Desaparece el lado equivocado | Has arrastrado al revés | Usa **Clear Inner** en lugar de **Clear Outer** |
| La nieve flota | **Offset** es positivo, pero las caras están al revés | `Shift + N` en modo edición |
| Blender va muy lento | **Voxel Size** es demasiado pequeño | Empieza con `0.1` |
| El hielo parece plástico azul | Un solo color, sin nada dentro | Sube `Hondo` y `Grietas` |
| La nieve está quemada | Su color es casi 1 y además le das luz | Un blanco de 0.5 con sol ya se ve blanco |

## Retos

1. Haz una piedra de río con los mismos cortes: añade **Remesh** y **Smooth** al final.
2. Haz una cueva de hielo: la cortina por dentro de un arco de rocas.
3. Anima `Frio` con `sin(Time)` para que el año se repita.
4. Cambia el orden del deshielo: que empiece por abajo. Pista: la altura es `q.Z`.

## Archivos

- [icefall.blend](/assets/blender/files/icefall.blend): la escena completa.
- [icefall.glb](/assets/blender/files/icefall.glb): para el visor.

## Explícalo tú

Te piden un tronco partido, una duna y una vela derretida. ¿Cómo se ha formado cada cosa, y qué herramienta usarías para empezar?
