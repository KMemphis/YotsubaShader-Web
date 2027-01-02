---
title: Esculpir
summary: Haz un búho de bronce con esferas, Remesh y cinco pinceles. Después, Blender pinta solo los huecos y el shader los usa para que el bronce envejezca.
order: 34
part: Personajes y criaturas
---

**El problema:** quieres un búho. Empiezas con un cubo, mueves vértices y a la hora tienes una caja con pico. Con las casas funcionaba. ¿Por qué aquí no?

Porque una casa está hecha de planos y un animal está hecho de bultos. Para un bulto no quieres elegir vértices uno a uno: quieres **empujar la superficie**, como si fuera barro. Eso es esculpir. Con este capítulo empieza el nivel de los personajes, y todos nacen así.

![El búho de bronce terminado](../../assets/blender/sculpt-owl.jpg)

## De grande a pequeño

¿Qué ves primero en un búho que está lejos? No son las plumas. Es la forma: un cuerpo de huevo, una cabeza ancha y dos puntas arriba.

![Volúmenes, unión, formas y plumas](../../assets/blender/sculpt-stages.jpg)

| Paso | Qué decides | Herramienta |
| --- | --- | --- |
| 1 | Los volúmenes | Esferas y conos |
| 2 | Una sola piel | Remesh |
| 3 | La forma de cada parte | Pinceles grandes |
| 4 | Las plumas | Pinceles pequeños |

**¿Por qué en este orden?** Mover una cabeza sin plumas cuesta un segundo. Mover una cabeza con cien plumas las estropea todas. Por eso, si el búho no se reconoce en el paso 1, las plumas no lo van a arreglar.

## Los volúmenes

Haz solo el cuerpo, la cabeza y el lado izquierdo. El otro lado lo hará Blender.

1. Añade un `mesh uv sphere` para el cuerpo. En el panel `N`, dale `0.2` × `0.18` × `0.3` metros y súbelo `0.185`.
2. Añade la cabeza: `0.19` × `0.165` × `0.155`, a `0.345` de altura.
3. Añade el ala, la pata y el ojo, siempre con una X negativa.
4. Añade dos conos: uno para la oreja y otro para el pico.
5. Selecciona todo con `A`, únelo con `Ctrl + J` y llámalo `Owl`.
6. Pulsa `Ctrl + 2` y aplica `shade smooth`.
7. Con `F3`, aplica `visual geometry to mesh`.
8. Con `Ctrl + A`, elige **All Transforms**.

![Siete piezas que ya parecen un búho](../../assets/blender/clips/c34-blocks.mp4)

**¿Por qué los pasos 6 y 7?** Una esfera de Blender tiene caras planas. Si la conviertes en barro así, el barro también tendrá caras planas. `Ctrl + 2` las redondea, y el paso 7 convierte el resultado en malla de verdad.

**¿Por qué el paso 8?** Por dos motivos. Con una escala distinta en cada eje, los pinceles dejan una marca ovalada. Y el origen tiene que quedar en el centro, porque la simetría se mide desde ahí.

## Una sola piel

Ahora tienes siete piezas que se atraviesan. Un pincel que pase del cuerpo al ala encontraría un corte.

1. Abre el espacio de trabajo **Sculpting**, en la barra de arriba.
2. Busca **Remesh** en la barra de herramientas. Si no se ve, pon el cursor encima y usa la rueda.
3. Pon **Voxel Size** en `0.004` y pulsa **Remesh**.
4. Abre el menú de simetría, junto a las letras X, Y y Z. En **Mirror**, activa la **X**.
5. Más abajo, pulsa **Symmetrize**.

![Las piezas se funden y aparece el otro lado](../../assets/blender/clips/c34-remesh.mp4)

**¿Qué hace Remesh?** Llena la forma de cubitos y vuelve a hacer la piel con los que quedan en el borde. Lo que había dentro desaparece. **Voxel Size** es el lado de cada cubito.

**¿Qué tamaño eliges?** Divide el detalle más pequeño que quieras ver entre tres. Una ceja mide 1.5 centímetros, así que con 4 milímetros va bien. Las plumas vendrán después, con cubitos más pequeños.

**¿Por qué no poner 0.001 ya?** La mitad de tamaño son cuatro veces más caras. Blender iría lento y una superficie grande se llenaría de bultos.

## Empujar

Elige un pincel con su tecla y arrastra sobre la superficie.

| Tecla | Pincel | Para qué |
| --- | --- | --- |
| `G` | **Grab** (agarrar) | Mover un trozo entero |
| `K` | **Snake Hook** (gancho) | Estirar una punta |
| `C` | **Clay Strips** (tiras de barro) | Añadir volumen |
| `Shift + C` | **Crease Polish** (surco) | Hacer una línea hundida |
| `I` | **Inflate** (inflar) | Engordar |

Con `F` cambias el tamaño y con `Shift + F`, la fuerza. Con `Ctrl` pulsado, el pincel hace lo contrario. Con `Shift` pulsado, cualquier pincel alisa.

1. Con **Grab**, a `110` píxeles, saca la punta de la oreja hacia fuera.
2. Estrecha la cara por debajo de los ojos.
3. Mira de lado. Con **Snake Hook**, dobla la punta del pico hacia abajo.
4. Mira por detrás. Con **Grab**, baja la cola.
5. Pulsa `Ctrl + R` para repetir el Remesh.

![La oreja, la cara, el pico y la cola](../../assets/blender/clips/c34-grab.mp4)

**¿Por qué repetir el Remesh?** Al estirar una punta, sus caras se hacen largas y el siguiente pincel no tiene puntos que mover. Repítelo cada vez que estires mucho.

## Poner y quitar

La cara de un búho enfadado depende de dos cosas: la ceja, que sobresale, y el hueco del ojo, que se hunde.

1. Pulsa `C` y pon el tamaño en `55` y la fuerza en `0.9`.
2. Da cinco pasadas desde el pico hasta la oreja, cada una un poco más arriba.
3. Con `Ctrl` pulsado, hunde la zona de alrededor del ojo.
4. Con `Shift` pulsado, alisa donde las tiras se juntan.

![Una ceja hecha con cinco tiras](../../assets/blender/clips/c34-clay.mp4)

**¿Por qué varias pasadas y no una fuerte?** Con varias ves cómo crece la forma y paras a tiempo. Además, cada tira deja un borde que te enseña hacia dónde va la superficie.

**¿Dónde termina la ceja?** En la oreja. En un búho son la misma línea. Antes de esculpir, busca qué partes se continúan: es lo que hace que una cara parezca de una pieza.

## Las plumas

1. Haz un Remesh con **Voxel Size** `0.002`.
2. Pulsa `Shift + C` y pon el tamaño en `26`.
3. En el pecho, dibuja filas de letras U. Cada fila empieza en el centro de la U de arriba.
4. En el ala, dibuja líneas largas que se juntan abajo.
5. Pulsa `I` e infla el espacio entre dos líneas.

![Surcos en el pecho y plumas largas en el ala](../../assets/blender/clips/c34-feathers.mp4)

**¿Por qué inflar después del surco?** Un surco solo es un dibujo. Si además sube lo que hay entre dos surcos, la luz da en lo alto y deja sombra en lo bajo. Entonces son plumas.

**¿Por qué no llenas todo el búho?** El ojo necesita descansar. Nuestro búho tiene plumas en el pecho y en las alas, y la cabeza y las patas son lisas.

## Con shaders: el bronce envejece

Una estatua de bronce nueva es dorada. Con los años, la lluvia la vuelve verde. Pero no toda a la vez. ¿Dónde empieza?

- Donde el agua se queda: los huecos.
- Donde la gente toca, nunca: ahí siempre brilla.

El shader necesita saber qué es un hueco y qué sobresale. Ya lo has esculpido, solo falta guardarlo.

1. Cambia al modo **Vertex Paint**.
2. Con `F3`, busca `dirty vertex colors` (ensuciar los colores). Blender pinta oscuro lo hundido y claro lo que sobresale.
3. Vuelve a **Object Mode**.
4. Añade un modificador **Decimate** con **Ratio** `0.24`.

![Blender pinta los huecos y el modelo pierde peso](../../assets/blender/clips/c34-dirt.mp4)

**¿Cómo sabe qué es un hueco?** Mira el ángulo entre cada punto y sus vecinos. Si los vecinos están más altos, es un hueco.

**¿Para qué sirve Decimate?** Este búho tiene más de 300 mil triángulos. **Decimate** junta los que casi no se notan y deja la cuarta parte. Sigue siendo mucho. En el capítulo 38 harás una malla limpia con muchos menos.

Para la piedra de abajo, mueve sus UV con `G`, `X`, `1`. Exporta todo como `owl.glb` y crea `Bronce.cs`:

```csharp title="Bronce.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesBronce
{
    public float Anos;          // ui: 0..1 default 0.6
    public float Lluvia;        // ui: 0..1 default 0.5
    public float Manos;         // ui: 0..1 default 0.5
    public float Mirada;        // ui: 0..1 default 0.3
    public vec4 ColorPatina;    // ui: color default 0.16,0.42,0.36
}

public class Bronce : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesBronce Ajustes;

    // Un metro en el visor: 2 / 0.667.
    protected const float Metro = 2.99985f;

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

    // Lo que rodea al búho: cielo, horizonte, suelo y una fila de ventanas. Cuanto más áspero es el metal, más borroso se ve.
    protected static vec3 Alrededor(vec3 d, float aspero)
    {
        float borde = 0.03f + aspero * 0.6f;
        vec3 alto = mix(new vec3(0.95f, 0.85f, 0.7f), new vec3(0.28f, 0.45f, 0.75f), smoothstep(0f, 0.7f, d.Z));
        vec3 bajo = new vec3(0.14f, 0.11f, 0.09f);
        float ventana = smoothstep(0.35f - borde, 0.35f + borde, sin(atan(d.Y, d.X) * 7f)) * smoothstep(0.1f - borde, 0.1f + borde, d.Z) * smoothstep(0.55f + borde, 0.55f - borde, d.Z);
        vec3 fondo = mix(bajo, alto, smoothstep(-borde, borde, d.Z));
        return fondo + new vec3(0.9f, 0.8f, 0.6f) * (ventana * (1f - aspero * 0.7f));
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
        // 1. El punto en metros, las direcciones y lo que has pintado.
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(0.000f, 0.012f, 0.133f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        vec3 medio = normalize(luz + ojo);
        float piedra = step(0.5f, pixel.Uv.X);
        float llano = mix(0.03f, 0.17f, piedra);
        float pintado = pixel.Color.X / llano;
        float hueco = smoothstep(0.75f, 0.25f, pintado);
        float borde = smoothstep(1.3f, 2.8f, pintado);
        vec3 centro = new vec3(0.0385f * sign(q.X), -0.0735f, 0.352f);
        vec3 hacia = normalize(new vec3(0.2f * sign(q.X), -1f, 0.03f));
        vec3 desde = normalize(q - centro);
        float lejos = acos(clamp(dot(desde, hacia), -1f, 1f));
        float deOjo = step(length(q - centro), 0.0225f) * step(lejos, 0.98f);
        vec3 sol = new vec3(1.9f, 1.75f, 1.5f);
        vec3 cielo = new vec3(0.4f, 0.5f, 0.65f);
        float cara = max(dot(n, luz), 0f);
        float canto = pow(1f - Saturar(dot(n, ojo)), 5f);

        // 2. Dónde se queda el agua: en los huecos, en lo que mira hacia arriba y en los chorros que bajan.
        float chorro = Manchas(new vec3(q.X * 85f, q.Y * 85f, q.Z * 9f));
        float mancha = Manchas(q * 32f) * 0.6f + Manchas(q * 90f) * 0.4f;
        float agua = hueco * 0.6f + Saturar(n.Z) * 0.2f + smoothstep(0.45f, 0.8f, chorro) * Ajustes.Lluvia * 0.45f;

        // 3. Dónde toca la gente: lo que sobresale, y más en la cabeza y en el pico.
        float alcance = smoothstep(0.2f, 0.36f, q.Z) * smoothstep(0.02f, -0.06f, q.Y);
        float pulido = borde * (0.35f + alcance) * Ajustes.Manos;

        // 4. El verde crece con los años. El pulido lo quita.
        float turno = agua + mancha * 0.5f - pulido;
        float limite = 1.3f - Ajustes.Anos * 1.15f;
        float verde = smoothstep(limite - 0.06f, limite + 0.1f, turno);

        // 5. El metal: refleja lo que hay alrededor con su propio color.
        vec3 nuevo = new vec3(0.78f, 0.47f, 0.22f);
        vec3 viejo = new vec3(0.2f, 0.11f, 0.06f);
        vec3 tono = mix(nuevo, viejo, Saturar(Ajustes.Anos * 1.6f) * (1f - Saturar(pulido)));
        float aspero = mix(0.38f, 0.12f, Saturar(pulido));
        vec3 reflejo = Alrededor(reflect(-ojo, n), aspero);
        float destello = pow(max(dot(n, medio), 0f), mix(40f, 220f, Saturar(pulido))) * (0.6f + pulido * 2f);
        float tapado = mix(1f, 0.25f, hueco);
        vec3 brillo = tono + (1f - tono) * canto;
        vec3 metal = brillo * (reflejo * tapado + sol * (cara * 0.25f + destello));

        // 6. La pátina: es polvo, no brilla. Más clara donde es gruesa.
        vec3 color = Tres(Ajustes.ColorPatina);
        vec3 fina = color * 0.55f;
        vec3 gruesa = color * 1.5f + 0.06f;
        vec3 polvo = mix(fina, gruesa, mancha);
        vec3 patina = polvo * (sol * cara * 0.75f + cielo * (0.55f + 0.45f * n.Z) * tapado);
        vec3 salida = mix(metal, patina, verde * 0.95f);

        if (piedra > 0.5f)
        {
            // 7. La piedra: el agua verde del bronce cae por ella y deja marcas.
            float grano = Manchas(q * 260f) * 0.5f + Manchas(q * 60f) * 0.5f;
            vec3 gris = mix(new vec3(0.3f, 0.28f, 0.25f), new vec3(0.52f, 0.49f, 0.44f), grano);
            float cerca = smoothstep(0.1f, 0.03f, abs(abs(q.X) - 0.045f)) * smoothstep(0.02f, -0.1f, q.Y);
            float marca = smoothstep(0.5f, 0.75f, chorro * 0.7f + cerca * 0.35f) * cerca * Saturar(Ajustes.Anos * 1.5f) * Ajustes.Lluvia;
            vec3 sucio = color * 0.8f + 0.05f;
            gris = mix(gris, sucio, marca * 0.9f);
            gris = gris * mix(1f, 0.45f, hueco);
            salida = gris * (sol * cara * 0.8f + cielo * (0.55f + 0.45f * n.Z));
        }

        if (deOjo > 0.5f)
        {
            // 8. El ojo es cristal: una pupila negra, un iris ámbar y una luz que se puede encender.
            float pupila = smoothstep(0.34f, 0.38f, lejos);
            float rayas = Manchas(new vec3(atan(desde.X - hacia.X, desde.Z - hacia.Z) * 7f, lejos * 3f, 2f));
            vec3 iris = mix(new vec3(0.75f, 0.28f, 0.03f), new vec3(1f, 0.65f, 0.12f), rayas) * smoothstep(1.05f, 0.75f, lejos);
            vec3 cristal = iris * pupila * (0.35f + cara * 0.8f + Ajustes.Mirada * 2.2f) + Alrededor(reflect(-ojo, n), 0.03f) * (0.05f + canto * 0.9f) + sol * pow(max(dot(n, medio), 0f), 300f) * 2f;
            salida = cristal;
        }

        // 9. Lo muy claro se comprime en lugar de cortarse.
        salida = salida / (1f + salida * 0.45f);
        return new vec4(pow(salida * 1.12f, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué se divide el número pintado?** **Dirty Vertex Colors** estira los valores de cada objeto a su manera. En el búho, una zona llana vale 0.03, y en la piedra, 0.17. Al dividir, llano es siempre 1. Menos de 1 es hueco y más de 1 es borde.

| Parte | Qué hace |
| --- | --- |
| 2 | Suma lo que guarda agua: huecos, zonas que miran arriba y chorros |
| 3 | Lo que sobresale se pule, sobre todo en la cabeza |
| 4 | Un punto se vuelve verde cuando sus años pasan su límite |
| 5 | El metal no tiene color propio: tiñe lo que refleja |
| 6 | La pátina es polvo. No refleja nada |
| 7 | El agua verde cae y mancha la piedra |
| 8 | El ojo, sin pintarlo: solo su centro y un ángulo |

**¿Por qué el metal refleja un lugar que no existe?** Un metal sin nada alrededor se ve negro. `Alrededor` se inventa un cielo, un suelo y una fila de ventanas. Cuando el metal es áspero, sus bordes se vuelven borrosos.

**¿Cómo se hace el ojo?** Con un ángulo. El shader mide cuánto se aparta cada punto de la dirección en la que mira el búho. Cerca de cero es pupila, después iris y después nada.

![Nuevo, con unos años y muy viejo](../../assets/blender/sculpt-years.jpg)

### Míralo

1. Elige **Bronce** y arrastra `owl.glb`.
2. Lleva `Anos` de 0 a 1. Mira dónde aparece el primer verde.
3. Sube `Manos`. El pico y las cejas vuelven a brillar.
4. Sube `Lluvia` y busca las marcas de la piedra.
5. Acércate a la cara y sube `Mirada`.
6. Cambia `ColorPatina` a un marrón. Ahora es hierro oxidado.

![El bronce envejece y la gente lo pule](../../assets/blender/es/see-sculpt.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Solo cambia un lado | La simetría está apagada | Activa la **X** en **Mirror** |
| Salen dos picos | Has agarrado al lado del centro | Mira de lado y agarra justo la punta |
| El pincel deja marcas ovaladas | El objeto tiene escala | `Ctrl + A` y **All Transforms** |
| Todo desaparece con Remesh | **Voxel Size** es más grande que la pieza | Pon un número menor |
| El pincel hunde en lugar de subir | Las caras miran hacia dentro | `Shift + N` en modo edición |
| El color sale casi negro | Has usado **Dirty Vertex Colors** dos veces | Pinta todo de blanco y repite |

## Retos

1. Haz otro animal con cinco esferas: un gato sentado, un pez o una tortuga. ¿Se reconoce antes de esculpir?
2. Gira la cabeza del búho. Apaga la simetría y usa **Grab** con un pincel muy grande.
3. Haz que `Anos` sea mayor cerca del suelo. Pista: la altura es `q.Z`.
4. Cambia el bronce por plata. ¿De qué color es la suciedad de la plata?

## Archivos

- [owl-blocks.blend](/assets/blender/files/owl-blocks.blend): las siete piezas unidas, para empezar a esculpir.
- [owl.blend](/assets/blender/files/owl.blend): el búho terminado.
- [owl.glb](/assets/blender/files/owl.glb): para el visor.

## Explícalo tú

Una estatua de un pez lleva cien años dentro de una fuente, y los niños le tocan la cola. ¿Dónde está verde y dónde brilla? ¿Qué datos tiene que llevar el modelo para que el shader lo sepa?
