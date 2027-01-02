---
title: Estanques, ríos y cascadas
summary: Pon agua en un cauce, dibuja una cascada que cae como en la realidad y guarda en el modelo la profundidad y la corriente. Con esos datos, el shader hace agua que corre, deja ver el fondo y levanta espuma.
order: 31
part: Entornos
---

**El problema:** pones un plano azul en el cauce. Es plano, todo del mismo color y termina en la orilla con una línea perfecta. Parece plástico. ¿Qué le falta al agua?

Le falta saber dos cosas: **cuánta agua hay debajo** de cada punto y **hacia dónde va**. Con la profundidad salen el color, el fondo y la espuma de la orilla. Con la corriente sale el movimiento.

![Un río que cae y llega a un estanque](../../assets/blender/river-view.jpg)

## Mira el agua de verdad

| Lo que ves | Por qué pasa | Qué dato hace falta |
| --- | --- | --- |
| En la orilla se ve el fondo; en el centro no | Cuanta más agua, menos luz llega | Profundidad |
| Una línea blanca en la orilla y en las piedras | Allí el agua choca | Profundidad casi cero |
| El río tiene rayas y el estanque no | El agua rápida se estira | Corriente |
| De lejos refleja el cielo; a tus pies, no | Depende del ángulo con que miras | Ninguno, lo sabe el shader |

Hoy preparas los dos primeros datos en Blender. El resto lo hace el shader.

## Un nivel para el agua

Abre `river.blend`. Es un trozo del valle con el cauce ya excavado, como en el capítulo del terreno. Apaga el ojo de **Water** y de **Waterfall**: las vas a hacer tú.

1. Añade un `mesh grid` de `90` por `130` y **Size** `36`. Estíralo con `S`, `Y`, `1.44`. Llámalo `Water`.
2. Súbelo con `G`, `Z`. El agua inunda el prado.
3. Bájalo. El estanque se encoge y aparecen piedras.
4. Déjalo en `0`, donde el cauce se llena bien.

![El terreno decide la forma de la orilla](../../assets/blender/clips/c31-surface.mp4)

**¿Por qué no dibujo la orilla?** Ya está dibujada: es donde el terreno corta el plano. Lo que sobra queda bajo tierra y no se ve. Si cambias el terreno, la orilla cambia sola.

**¿Por qué tantas divisiones?** Cada vértice va a guardar su profundidad y su corriente. Con vértices cada 40 centímetros, el shader distingue la orilla del centro.

Cuando termines, borra las caras que quedan bajo tierra. No se ven, pero cuestan.

El río de arriba es otro plano igual, nueve metros más alto.

## La cascada: cómo cae algo

Si haces la cascada recta, parece una cortina. El agua sale hacia delante y, al caer, va cada vez más deprisa. ¿Cuánto baja en cada momento?

| Momento | Avanza | Baja en ese momento | Lleva bajado |
| --- | --- | --- | --- |
| 1 | 0.45 m | 0.36 m | 0.36 m |
| 2 | 0.45 m | 1.08 m | 1.44 m |
| 3 | 0.45 m | 1.80 m | 3.24 m |
| 4 | 0.45 m | 2.52 m | 5.76 m |
| 5 | 0.45 m | 3.24 m | 9 m |

Avanza siempre lo mismo, pero cada vez baja más: una vez, tres veces, cinco, siete y nueve veces 0.36. Así cae todo en la realidad, también una pelota o un salto de tu personaje.

1. Pon un plano de `4.6` por `1` en el borde del río de arriba.
2. En edición, elige el lado de delante.
3. Extrúyelo cinco veces. En cada una, `E`, `Y`, `-0.45` y luego `G`, `Z` con el número de la tabla.
4. Sal, pulsa `Ctrl + 2` para suavizar y aplica `shade smooth`.

![Cinco pasos iguales hacia delante, cada vez más abajo](../../assets/blender/clips/c31-fall.mp4)

En la `V` de la cascada van los metros que ha bajado el agua, y en la `U`, el ancho. El archivo tiene dos láminas, una delante de otra, para que se vea grosor.

## La profundidad

¿Cómo sabe un vértice del agua a qué distancia está el fondo? Lanza un rayo hacia abajo y mide cuánto tarda en chocar.

1. En `Water`, crea un grupo de nodos. Suelta `store named attribute` y añade `combine color`.
2. Añade `object info` con **Ground**, y `raycast`. Lleva **Geometry** a **Target Geometry**.
3. Lleva **Hit Distance** a un `map range`, con **From Min** `4` y **From Max** `7`.
4. Añade `position` y `vector math add`, con `4` en la última casilla. Llévalo a **Source Position**.
5. Lleva el resultado de **Map Range** al azul. Guarda el color con el nombre `Color`.

![Un rayo por vértice mide el fondo](../../assets/blender/clips/c31-depth.mp4)

**¿Por qué el rayo sale desde cuatro metros más arriba?** El plano sigue por debajo de la tierra. Si el rayo saliera de ahí, no chocaría con nada y Blender diría que el fondo está lejísimos. Saliendo desde arriba, siempre choca: con el fondo, con la orilla o con una piedra.

| El rayo choca a | Quiere decir | Azul |
| --- | --- | --- |
| Menos de 4 m | Hay tierra o una piedra por encima | 0 |
| 4 m | La orilla justa | 0 |
| 5.5 m | Metro y medio de agua | 0.5 |
| 7 m o más | Tres metros o más | 1 |

En `river.blend`, el rayo también ve las piedras. Por eso después tendrán espuma alrededor.

## La corriente

La corriente es una flecha en cada punto. No hace falta pintarla: dibuja una curva por el centro del río, en el sentido del agua. Está en el archivo y se llama `Current`.

Cada vértice busca el punto más cercano de la curva y copia su dirección.

1. Añade `object info` con **Current**, y `curve to points` con **Length** `0.5`.
2. Añade `sample nearest`. Le entran los puntos y dice cuál es el más cercano.
3. Añade `sample index` de tipo **Vector**. Entran los puntos, **Tangent** en **Value** e **Index** en **Index**.
4. Añade `vector math multiply add` y pon `0.5` en sus seis casillas.
5. Con `separate xyz`, lleva X al rojo e Y al verde.

![Cada punto del agua copia la dirección de la curva](../../assets/blender/clips/c31-flow.mp4)

**¿Por qué multiplico por 0.5 y sumo 0.5?** Una dirección va de −1 a 1, y un color, de 0 a 1. Así el −1 pasa a 0, el 0 pasa a 0.5 y el 1 se queda en 1. El shader hace la cuenta al revés.

| Dirección X | `× 0.5` | `+ 0.5` | En el shader: `(c − 0.5) × 2` |
| --- | --- | --- | --- |
| −1 | −0.5 | 0 | −1 |
| 0 | 0 | 0.5 | 0 |
| 1 | 0.5 | 1 | 1 |

En el archivo hay un paso más: cuanto más lejos está un punto de la curva, más corta es su flecha. Por eso el agua corre en el centro y está casi quieta en las orillas del estanque.

## Con shaders: agua que corre

El número entero de la `U` sigue diciendo qué es cada cosa. A las plantas y el suelo del capítulo de Geometry Nodes se añaden 10 agua, 11 cascada, 12 corte del agua, 13 gotas y 14 hojas de nenúfar.

Exporta como `river.glb` y crea `Rio.cs`:

```csharp title="Rio.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesRio
{
    public float Corriente;     // ui: 0..2 default 1
    public float Olas;          // ui: 0..1 default 0.5
    public float Espuma;        // ui: 0..1 default 0.7
    public float Claridad;      // ui: 0..1 default 0.6
    public float Viento;        // ui: 0..1 default 0.4
    public vec4 ColorAgua;      // ui: color default 0.03,0.22,0.24
}

public class Rio : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesRio Ajustes;

    // Un metro en el visor: 2 / 54.876.
    protected const float Metro = 0.03645f;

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

    // El suelo visto desde arriba: tierra y piedras. Sirve para la orilla y para el fondo del agua.
    protected static vec3 Lecho(vec3 q)
    {
        float grano = Manchas(new vec3(q.X * 3.2f, q.Y * 3.2f, 1f));
        float canto = smoothstep(0.55f, 0.75f, Manchas(new vec3(q.X * 1.7f, q.Y * 1.7f, 5f)));
        vec3 arena = mix(new vec3(0.24f, 0.18f, 0.11f), new vec3(0.5f, 0.4f, 0.27f), grano);
        return mix(arena, new vec3(0.33f, 0.33f, 0.32f) * (0.7f + 0.5f * grano), canto);
    }

    // Dos ruidos que avanzan con la corriente. Cuando uno se ha estirado demasiado, manda el otro.
    protected static float Arrastrar(vec2 p, vec2 flujo, float t)
    {
        float a = fract(t);
        float b = fract(t + 0.5f);
        vec2 pa = p - flujo * a;
        vec2 pb = p - flujo * b;
        float na = Capas(new vec3(pa.X, pa.Y, floor(t) * 3.7f));
        float nb = Capas(new vec3(pb.X, pb.Y, floor(t + 0.5f) * 3.7f + 50f));
        return mix(na, nb, abs(a * 2f - 1f));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        float tipo = floor(vertice.Uv.X);
        vec3 q = Ejes(vertice.Position) / Metro;
        float t = Datos.Time;

        // 1. El agua sube y baja un poco. En la orilla, casi nada.
        if (tipo > 9.5f && tipo < 10.5f)
        {
            float honda = vertice.Color.Z;
            float ola = sin(q.X * 1.3f + t * 1.7f) * 0.5f + sin(q.X * 0.6f - q.Y * 1.1f + t * 1.2f) * 0.5f;
            q = q + new vec3(0f, 0f, ola * 0.07f * Ajustes.Olas * smoothstep(0f, 0.3f, honda));
        }

        // 2. Las gotas salen de donde cae el agua, suben y vuelven a caer. Cada una a su hora.
        if (tipo > 12.5f && tipo < 13.5f)
        {
            float vida = fract(t * (0.7f + 0.4f * vertice.Color.Y) * (0.4f + 0.6f * Ajustes.Corriente) + vertice.Color.Z);
            float sube = (2.2f + 2.6f * vertice.Color.Y) * vida - 5.2f * vida * vida;
            q = q + new vec3((vertice.Color.X - 0.5f) * 2.4f * vida, -2.2f * vertice.Color.Y * vida, sube);
        }

        // 3. El viento mueve las plantas.
        float flexible = (tipo < 7.5f) ? vertice.Color.X : 0f;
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

        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(-0.882f, 0.728f, 7.032f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float mancha = Capas(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grano = Manchas(q * 3.5f);
        vec3 joven = new vec3(0.24f, 0.36f, 0.07f);
        vec3 vieja = new vec3(0.1f, 0.2f, 0.05f);
        vec3 prado = mix(vieja, joven, smoothstep(0.3f, 0.7f, mancha));

        float tono = fract(numero * 7.3f) - 0.5f;
        float claro = fract(numero * 13.7f) - 0.5f;
        vec3 varia = new vec3(1f + tono * 0.7f, 1f + tono * 0.15f, 1f - tono * 0.3f) * (1f + claro * 0.45f);

        vec3 color = new vec3(0f, 0f, 0f);
        float pasa = 0f;
        float abierto = pixel.Color.Y;
        vec3 propia = new vec3(0f, 0f, 0f);
        float solido = 1f;

        // 4. Las plantas, como en los capítulos anteriores.
        if (tipo < 0.5f)
        {
            float hoja = Ramita(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (hoja < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * varia;
            pasa = 0.5f;
        }
        else if (tipo < 1.5f)
        {
            color = prado * (0.45f + 0.8f * punta);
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
            // 5. El suelo: roca en lo empinado y arena mojada junto al agua.
            float inclinado = 1f - n.Z + (mancha - 0.5f) * 0.1f;
            vec3 roca = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.48f, 0.45f, 0.41f), Capas(new vec3(q.X * 0.5f, q.Y * 0.5f, q.Z * 1.9f)));
            vec3 tierra = Lecho(q);
            vec3 hierba = prado * (0.6f + 0.3f * grano);
            vec3 llano = mix(hierba, tierra, smoothstep(0.35f, 0.65f, uv.X + (grano - 0.5f) * 0.4f));
            color = mix(llano, roca, smoothstep(0.2f, 0.34f, inclinado));
            float mojado = smoothstep(0.45f, 0.02f, min(abs(q.Z), abs(q.Z - 9f)));
            color = color * (1f - 0.45f * mojado);
        }
        else if (tipo < 9.5f)
        {
            color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), Capas(new vec3(q.X, q.Y, q.Z * 3f)));
        }
        else if (tipo < 10.5f)
        {
            // 6. El agua. Del modelo llegan la corriente y la profundidad.
            vec2 flujo = new vec2(pixel.Color.X - 0.5f, pixel.Color.Y - 0.5f) * 2f;
            float fuerza = length(flujo);
            float hondo = pixel.Color.Z * 3f;
            float t = Datos.Time * 0.55f * max(Ajustes.Corriente, 0.15f);
            vec2 p = new vec2(q.X, q.Y);
            vec2 lleva = flujo * 2.6f + new vec2(0.25f, 0.1f);
            float h = Arrastrar(p * 0.9f, lleva, t);
            float hx = Arrastrar((p + new vec2(0.12f, 0f)) * 0.9f, lleva, t);
            float hy = Arrastrar((p + new vec2(0f, 0.12f)) * 0.9f, lleva, t);
            float rizo = (0.12f + 0.5f * fuerza) * (0.3f + 1.4f * Ajustes.Olas);
            vec3 nAgua = normalize(new vec3((h - hx) / 0.12f * rizo, (h - hy) / 0.12f * rizo, 1f));

            // 7. El fondo: el mismo suelo, desplazado por las ondas y teñido según la profundidad.
            vec3 visto = new vec3(q.X - nAgua.X * hondo * 0.8f, q.Y - nAgua.Y * hondo * 0.8f, 0f);
            vec3 fondo = Lecho(visto) * 0.8f;
            float luzRed = pow(1f - abs(Manchas(new vec3(visto.X * 1.6f, visto.Y * 1.6f, Datos.Time * 0.6f)) * 2f - 1f), 6f);
            fondo = fondo * (1f + 1.2f * luzRed * smoothstep(1.6f, 0.2f, hondo));
            float turbio = 1f - exp(-hondo * mix(3.2f, 0.5f, Ajustes.Claridad));
            vec3 dentro = mix(fondo, Tres(Ajustes.ColorAgua), turbio);

            // 8. El reflejo del cielo: poco si miras hacia abajo, mucho si miras de lado.
            float lado = pow(1f - Saturar(dot(nAgua, ojo)), 4f);
            vec3 rebota = reflect(-ojo, nAgua);
            vec3 cieloAgua = mix(new vec3(0.5f, 0.62f, 0.72f), new vec3(0.16f, 0.32f, 0.55f), Saturar(rebota.Z));
            float destello = pow(Saturar(dot(rebota, luz)), 160f);

            // 9. La espuma: en la orilla, alrededor de las piedras, donde corre y donde cae la cascada.
            float borde = smoothstep(0.24f, 0.02f, hondo + (h - 0.5f) * 0.5f);
            float rapido = smoothstep(0.55f, 0.72f, h) * smoothstep(0.55f, 0.95f, fuerza) * 0.6f;
            float cae = smoothstep(0.95f - uv.X * 1.1f, 1.05f - uv.X * 0.8f, h + 0.25f);
            float blanco = Saturar(borde * 0.7f + rapido + cae * smoothstep(0.02f, 0.3f, uv.X)) * Ajustes.Espuma * 1.3f;
            blanco = Saturar(blanco);

            propia = mix(dentro, cieloAgua, 0.06f + 0.75f * lado) + new vec3(1.6f, 1.45f, 1.1f) * destello;
            propia = mix(propia, new vec3(0.85f, 0.9f, 0.92f), blanco);
            solido = 0f;
        }
        else if (tipo < 11.5f)
        {
            // 10. La cascada: rayas estiradas que bajan cada vez más deprisa.
            float baja = pixel.Color.Z;
            float largo = 1f - pixel.Uv.Y;
            float corre = largo - Datos.Time * 5.5f * Ajustes.Corriente * 0.8f;
            float raya = Manchas(new vec3(uv.X * 16f, corre * 0.55f, 1f)) * 0.6f + Manchas(new vec3(uv.X * 41f, corre * 1.1f, 7f)) * 0.4f;
            float blanco = smoothstep(0.62f - baja * 0.3f, 0.8f - baja * 0.25f, raya + baja * 0.18f);
            float borde = min(uv.X, 1f - uv.X) * 5f;
            if (borde + raya < 0.75f || (baja > 0.06f && raya < 0.27f)) { discard(); }
            vec3 agua = mix(Tres(Ajustes.ColorAgua) * 1.6f, new vec3(0.3f, 0.5f, 0.58f), 0.5f);
            propia = mix(agua, new vec3(0.9f, 0.95f, 0.97f), blanco * (0.35f + 0.65f * Ajustes.Espuma));
            solido = 0f;
        }
        else if (tipo < 12.5f)
        {
            propia = mix(Tres(Ajustes.ColorAgua) * 0.45f, Tres(Ajustes.ColorAgua) * 1.3f, smoothstep(-2f, 0f, q.Z - ((q.Z > 5f) ? 9f : 0f)));
            solido = 0f;
        }
        else if (tipo < 13.5f)
        {
            propia = new vec3(0.9f, 0.95f, 0.97f);
            solido = 0f;
        }
        else
        {
            color = mix(new vec3(0.1f, 0.26f, 0.07f), new vec3(0.24f, 0.42f, 0.1f), uv.X) * (0.8f + 0.5f * numero);
            pasa = 0.2f;
        }

        // 11. La luz de lo que no es agua.
        vec3 sol = new vec3(1.6f, 1.4f, 1.05f);
        vec3 cielo = new vec3(0.42f, 0.55f, 0.72f);
        float directa = Saturar(dot(n, luz) * (1f - pasa * 0.4f) + pasa * 0.4f);
        float detras = pow(max(dot(-luz, ojo), 0f), 2f);
        vec3 salida = color * (sol * (directa * abierto) + cielo * (0.22f + 0.45f * abierto)) + color * new vec3(1.5f, 1.3f, 0.6f) * (detras * pasa * abierto);
        salida = salida * solido + propia;
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | Sube y baja el agua; en la orilla, casi nada |
| 2 | Lanza las gotas, con la misma caída que la cascada |
| 6 | Mueve el ruido con la corriente y saca de él las ondas |
| 7 | Dibuja el fondo dentro del agua |
| 8 | Refleja el cielo |
| 9 | Pone espuma en la orilla, en lo rápido y donde cae la cascada |
| 10 | Dibuja las rayas de la cascada |

### Mover un dibujo con la corriente

Lo fácil es restar `flujo * tiempo` a la posición. Funciona unos segundos. Después, como cada punto va a una velocidad distinta, el dibujo se estira hasta romperse.

`Arrastrar` lo arregla con dos dibujos. Cada uno se mueve un rato, vuelve al principio y empieza otra vez. Cuando uno está a punto de volver, solo se ve el otro:

| `fract(t)` | Primer dibujo | Segundo dibujo |
| --- | --- | --- |
| 0 | Acaba de volver: no se ve | Se ve entero |
| 0.25 | Se ve a medias | Se ve a medias |
| 0.5 | Se ve entero | Acaba de volver: no se ve |
| 0.75 | Se ve a medias | Se ve a medias |

El salto siempre ocurre cuando ese dibujo no se ve.

### El fondo sin transparencia

El agua transparente da problemas: hay que ordenar lo que se dibuja y cuesta más. Aquí no hace falta. El suelo lo pinta una función, `Lecho`, así que el agua llama a esa misma función y se pinta el fondo ella misma.

Después lo tiñe según la profundidad con `1f - exp(-hondo * ...)`:

| Profundidad | Con agua clara | Con agua turbia |
| --- | --- | --- |
| 0 m | 0 | 0 |
| 0.5 m | 0.22 | 0.80 |
| 1 m | 0.39 | 0.96 |
| 3 m | 0.78 | 1 |

Un 0 deja ver el fondo entero. Un 1 solo deja ver el color del agua. Nunca pasa de 1, por mucha agua que haya.

![El mismo estanque, claro y turbio](../../assets/blender/river-clear.jpg)

**¿Por qué muevo el fondo con la normal?** Cuando miras a través de una onda, el fondo parece moverse. Si sumas la inclinación de la onda a la posición, ocurre lo mismo. Y se nota más cuanto más hondo está.

### Míralo

1. Elige **Rio** y arrastra `river.glb`.
2. Baja `Corriente` a 0. El agua casi se para. Súbela a 2.
3. Baja `Espuma` a 0 y súbela a 1. Mira la orilla y las piedras.
4. Mueve `Claridad` de 0 a 1. Aparece el fondo, con la luz que se mueve sobre él.
5. Sube `Olas` y acércate al estanque.
6. Cambia `ColorAgua` a un verde oscuro: parece un pantano.

![La corriente, la espuma y el fondo](../../assets/blender/es/see-river.mp4)

![Sin movimiento ni espuma, y con ellos](../../assets/blender/river-foam.jpg)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La orilla parpadea | El agua y el suelo están a la misma altura en mucha superficie | Haz la orilla más inclinada |
| Hay espuma en medio del estanque | El fondo sube demasiado en ese punto | Baja el terreno, o acerca los vértices |
| El agua sube por el río | La curva va al revés | **Switch Direction** en la curva |
| El agua corre de lado en las esquinas | El punto más cercano es de otro tramo | Separa más las curvas del río |
| Se ve un latido en el agua | Los dos dibujos son iguales | Cada uno con su número, como en `Arrastrar` |

## Retos

1. Haz que llueva: círculos que crecen en el estanque. ¿Qué dato usas para que no salgan en el río rápido?
2. Congela el río. El hielo empieza en la orilla, donde hay poca agua.
3. Haz una cascada de dos saltos, con una repisa en medio.
4. Pon una hoja que baje por el río siguiendo la corriente.

## Archivos

- [river.blend](/assets/blender/files/river.blend): el terreno, el agua con sus nodos, la cascada y la curva.
- [river.glb](/assets/blender/files/river.glb): para el visor.

## Explícalo tú

Te piden un río de lava. Di qué datos del agua te sirven igual, cuál cambia de significado y qué harías en la orilla en vez de espuma.
