---
title: "Proyecto: seis personajes y criaturas"
summary: Reúne en un claro a la niña, al ser diminuto, al búho, al fauno, al caballo con alas y al guardián. Aprende a elegir un reparto, a juntar piezas de archivos distintos y a despertarlos de la piedra con un solo shader.
order: 50
part: Personajes y criaturas
---

**El problema:** tienes seis seres terminados. Cada uno está en su archivo, con su shader y su número de triángulos. Ahora tienen que salir juntos en una escena: la niña entra en un claro lleno de estatuas, toca el aire, y las estatuas despiertan.

Un grupo no es una suma de modelos. Hay que distinguirlos de un vistazo, tienen que caber en el mismo presupuesto y la misma luz debe servir para todos.

![Los seis, despiertos](../../assets/blender/six-all.jpg)

## Primero, el reparto

Antes de juntar nada, escribe una línea por personaje. Si no sabes qué hace uno en la escena, sobra.

| Quién | Altura | Qué lo distingue | Qué hace aquí |
| --- | --- | --- | --- |
| Niña | 1.43 m | Falda y pelo corto | Llega y los despierta |
| Ser diminuto | 0.37 m | Gorro de bellota y capa | Despierta el primero |
| Búho | 0.5 m | Dos penachos y cuerpo redondo | Vigila desde la columna |
| Fauno | 1.66 m | Cuernos y patas de cabra | Hablará con ella |
| Caballo | 2.2 m | Alas | La llevará lejos |
| Guardián | 2.42 m | Ramas y hojas | Cuida el claro |

**¿Por qué tallas tan distintas?** Porque la altura es lo primero que se ve. Si los seis midieran lo mismo, tendrías que acercarte a cada uno para saber quién es.

**¿Por qué no hay otro caballo, o un ciervo?** Haría lo mismo que el primero. Dos personajes que se parecen y hacen lo mismo se convierten en uno en la memoria del jugador.

## Ponles nombres que se entiendan

El caballo tiene dieciséis objetos. En su archivo, las alas se llaman `Wing arm` o `Wing covers`. Cuando haya seis seres en la misma escena, ¿de quién será `Wing arm`?

1. Abre `wings.blend` y selecciona las piezas del caballo.
2. Pulsa `Ctrl + F2`. Se abre **Batch Rename** (cambiar nombres en grupo).
3. En **Find** escribe `Wing`. En **Replace** escribe `Horse wing`.
4. Pulsa **OK**. Abajo dice cuántos nombres han cambiado.

![Ocho nombres cambian a la vez](../../assets/blender/clips/c50-names.mp4)

Haz lo mismo con los demás: primero el nombre del ser y después el de la pieza. En la lista quedan juntos, y el código de un juego los encuentra.

## Trae a los seis

Abre `six-start.blend`. La niña y el ser diminuto ya están en el claro. Los otros cuatro esperan en sus colecciones.

1. Pulsa `Shift + A`, escribe `collection instance horse` y acepta con `Enter`.
2. Colócalo con `G`, el eje y el número de la tabla.
3. Repite con `guardian`, `faun` y `owl`.

| Ser | X | Y | Z |
| --- | --- | --- | --- |
| Caballo | −1.95 | 0.85 | 0.15 |
| Guardián | 0.1 | 1.35 | 0.15 |
| Fauno | 1.85 | 0.3 | 0.15 |
| Búho | 0.98 | 0.1 | 1.03 |

![Cuatro colecciones entran en el claro](../../assets/blender/clips/c50-place.mp4)

**¿De dónde salen esas posiciones?** De tres reglas. Los grandes van detrás y los pequeños delante, para que nadie tape a nadie. Entre uno y otro se ve el fondo. Y la niña queda delante, cerca del centro, porque la escena es suya.

**¿Por qué el pequeño está sobre un tocón?** En el suelo, la hierba lo taparía. El tocón lo sube treinta y cuatro centímetros y lo acerca a los ojos de la niña.

**¿Y las peanas?** Dicen que eran estatuas antes de que nadie lo explique. El tocón y la niña no tienen peana: a ella no la hizo nadie de piedra.

## La prueba de la silueta

Quita el color, la luz y los detalles. ¿Todavía sabes quién es cada uno?

1. En la lista, oculta la colección `Place` con el ojo.
2. Abre la flecha que está a la derecha de los modos de vista.
3. En **Lighting** elige **Flat** (luz plana).
4. En **Object** elige **Custom** (un color para todos).
5. Gira alrededor y busca el lado en el que peor se entienden.

![Los seis con un solo color](../../assets/blender/clips/c50-silhouette.mp4)

De frente se distinguen todos. De lado, el fauno queda delante del guardián y los dos forman una sola mancha. Si la cámara va a pasar por ahí, separa a uno de los dos.

![La misma prueba en el visor](../../assets/blender/six-line.jpg)

**¿Qué arregla una silueta mala?** La forma grande, no el detalle. Abre un brazo, separa las piernas, gira la cabeza o aleja las orejas del pelo. Una tela con más hilos no cambia nada aquí.

## ¿Cuánto puede costar?

Por separado, cada ser podía gastar lo que quisiera. Juntos, se suman.

1. Abre la flecha de los dos círculos, arriba a la derecha de la vista.
2. Marca **Statistics** (estadísticas). Selecciona una pieza y lee **Triangles**.
3. Añade el modificador **Decimate** (reducir triángulos).
4. Escribe `0.5` en **Ratio** y mira la forma. Prueba también con `0.05`.

![El guardián con treinta mil, quince mil y mil quinientos](../../assets/blender/clips/c50-budget.mp4)

Con la mitad de los triángulos no se nota nada. Con `0.05` quedan mil quinientos y la corteza pierde los surcos. Elige el número más bajo en el que no veas el cambio **desde la cámara del juego**.

| Ser | Antes | Ahora | Qué se quitó |
| --- | --- | --- | --- |
| Niña | 37 500 | 37 500 | Nada: es quien más se mira |
| Ser diminuto | 47 100 | 33 100 | Triángulos de la ropa |
| Búho | 37 300 | 26 400 | Triángulos del cuerpo y el pico |
| Fauno | 338 400 | 182 500 | Capas de pelo |
| Caballo | 90 700 | 77 900 | Triángulos del cuerpo |
| Guardián | 82 300 | 48 300 | Triángulos de la corteza |
| **Los seis** | **633 300** | **405 700** | |

El claro añade 89 200 más. El total queda en unos 495 000.

**¿Por qué el fauno gasta tanto?** Su pelo son capas, y cada capa repite la piel. Con menos capas el pelo es un poco menos espeso. A dos metros no se ve.

**¿Y el pequeño?** Gastaba más que la niña y ocupa mucho menos en la pantalla. Siempre que juntes piezas, busca eso: algo pequeño que cuesta como algo grande.

## Un solo material para los seis

Cada ser tenía su tabla de números. El `2` era pelo en uno y melena en otro. Para usar un solo shader, el número tiene que decir dos cosas: **quién es** y **qué pieza es**.

```text
número = quién × 32 + pieza
```

| Quién | Número | Pieza | Número |
| --- | --- | --- | --- |
| Niña | 0 | Piel | 0 |
| Ser diminuto | 1 | Ojo | 1 |
| Fauno | 2 | Pelo | 2 |
| Caballo | 3 | Tela | 3 |
| Guardián | 4 | Pelaje | 4 |
| Búho | 5 | Pluma | 5 |
| El claro | 6 | Cuerno, casco o pico | 6 |

La lista de piezas sigue hasta el `14`: corteza, hoja, piedra, seta, plumas pequeñas, bellota, cuerpo bajo las plumas y hierba.

Prueba con el `100`. Divide entre 32: cabe tres veces, y sobran cuatro. El tres es el caballo y el cuatro es pelaje. El shader hace esa misma cuenta con `floor`.

**¿Por qué 32 y no 14?** Para tener sitio. Si mañana inventas una pieza nueva, le das el `15` y no cambias ningún número de los que ya existen.

## Con shaders: de la piedra a la vida

| Qué quieres | Qué guarda Blender | Qué hace el shader |
| --- | --- | --- |
| Que sean de piedra | Qué es piedra y qué no | Un solo material de piedra para todos |
| Que despierten en orden | Nada: usa la posición | Una onda que sale de la mano de la niña |
| Que crezcan el pelo y las hojas | El largo y la dirección | Los alarga cuando pasa la onda |
| Que cada uno se mueva a su modo | Quién es | Alas, cabeza y respiración por separado |

### La onda

Necesitas un número para cada punto que diga cuánto hace que despertó. Piensa en metros. Mide el camino desde la mano hasta el punto, y réstalo de lo que ha avanzado la onda:

```text
onda = avance − camino
```

Si sale negativo, la onda no ha llegado y el punto es de piedra. Si sale positivo, ya ha pasado. Cerca de cero está el borde, y ahí va la línea de luz.

Con **Vida** en `0.4`, la onda ha avanzado 2.2 metros:

| Ser | Camino | Avance − camino | Cómo está |
| --- | --- | --- | --- |
| Ser diminuto | 1.14 m | 1.06 | Despierto |
| Búho | 1.85 m | 0.35 | Despertando |
| Fauno | 2.58 m | −0.38 | De piedra |

Nadie ha escrito el orden. Sale de la distancia: si mueves al fauno más cerca, despierta antes.

**¿Por qué el borde no es un círculo perfecto?** Al resultado se le suma un ruido de pocos centímetros. Así la vida avanza con entrantes y salientes, y no parece un corte.

### Un cuerpo entero no se mueve a trozos

El color puede cambiar punto por punto. El movimiento no. Si el pecho del caballo ya respira y su lomo es de piedra, la malla se estira entre los dos.

Por eso hay dos números. `Onda` mide cada punto y decide el color. `VidaDe` mide el centro del cuerpo y da **un solo valor para todo el ser**. Con ese valor se multiplican las alas, la cabeza y la respiración.

Exporta como `six.glb` y crea `Reunion.cs`. Es largo, pero casi todo viene de capítulos anteriores:

```csharp title="Reunion.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesReunion
{
    public float Girar;        // ui: 0..1 default 0.06
    public float Vida;         // ui: 0..1 default 1
    public float Ancho;        // ui: 0..1 default 0.5
    public float Mover;        // ui: 0..1 default 0.4
    public float Musgo;        // ui: 0..1 default 0.5
    public float Silueta;      // ui: 0..1 default 0
    public vec4 ColorVida;     // ui: color default 1,0.72,0.28
    public vec4 ColorPelaje;   // ui: color default 0.6,0.38,0.17
}

public class Reunion : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesReunion Ajustes;

    protected const float Metro = 0.30769f;
    protected const float Suelo = -1.49270f;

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

    // 1. La tabla de la hoja de personajes: altura de los pies y altura de cada uno, en metros.
    protected static float Pies(float quien)
    {
        float enPeana = Es(quien, 2f) + Es(quien, 3f) + Es(quien, 4f);
        return Es(quien, 1f) * 0.34f + enPeana * 0.15f + Es(quien, 5f) * 1.03f;
    }

    protected static float Alto(float quien)
    {
        float dos = Es(quien, 0f) * 1.43f + Es(quien, 1f) * 0.37f + Es(quien, 2f) * 1.66f;
        return dos + Es(quien, 3f) * 2.2f + Es(quien, 4f) * 2.42f + Es(quien, 5f) * 0.5f + Es(quien, 6f);
    }

    // 2. Dónde está cada uno, para saber cuándo le llega la vida al cuerpo entero.
    protected static vec3 Sitio(float quien)
    {
        vec3 a = new vec3(0.8500f, -0.9927f, 1.2846f) * Es(quien, 1f) + new vec3(1.9000f, -0.4927f, -0.0654f) * Es(quien, 2f);
        vec3 b = new vec3(-1.9000f, -0.1927f, -0.6154f) * Es(quien, 3f) + new vec3(0.1500f, -0.1927f, -1.1155f) * Es(quien, 4f);
        return a + b + new vec3(1.0300f, -0.1927f, 0.1346f) * Es(quien, 5f);
    }

    // 3. La onda sale de la mano de la niña. Devuelve metros: negativo, aún es piedra. Positivo, ya ha pasado.
    protected float Onda(vec3 metros)
    {
        vec3 mano = new vec3(-0.2800f, -0.8127f, 1.2846f);
        float camino = length(metros - mano);
        float ruido = (Manchas(metros * 9f) - 0.5f) * 0.3f + (Manchas(metros * 31f) - 0.5f) * 0.1f;
        return Ajustes.Vida * 6f - 0.2f - camino + ruido;
    }

    protected float VidaDe(float quien)
    {
        float camino = length(Sitio(quien) - new vec3(-0.2800f, -0.8127f, 1.2846f));
        float llega = smoothstep(0.3f, 1.3f, Ajustes.Vida * 6f - 0.2f - camino);
        return max(llega, Es(quien, 0f));
    }

    protected static vec3 Gira(vec3 v, vec3 eje, float angulo)
    {
        float c = cos(angulo);
        return v * c + cross(eje, v) * sin(angulo) + eje * (dot(eje, v) * (1f - c));
    }

    // 4. El pelo sale de la piel: su largo también depende de la vida.
    protected static vec3 Salida(vec3 normal, vec3 hebra, float largo, float capa)
    {
        return (normal * 0.5f + hebra * (0.85f * capa)) * (largo * 0.027f * capa * Metro);
    }

    protected static float HayPelo(vec3 raiz, float capa)
    {
        vec3 p = raiz * 360f;
        vec3 celda = floor(p);
        float azar = Azar(celda);
        vec3 centro = new vec3(0.3f + 0.4f * azar, 0.3f + 0.4f * fract(azar * 7.7f), 0.3f + 0.4f * fract(azar * 13.3f));
        float mide = 0.45f + 0.55f * fract(azar * 31.7f);
        float grosor = 0.62f * (1f - 0.75f * capa / mide);
        return step(length(fract(p) - centro), grosor) * step(capa, mide);
    }

    protected static vec3 PintarOjo(vec3 n, vec3 frente, vec3 iris, float ancho)
    {
        vec3 derecha = normalize(cross(new vec3(0f, 1f, 0f), frente));
        vec3 arriba = cross(frente, derecha);
        float x = dot(n, derecha);
        float y = dot(n, arriba);
        float r = sqrt(x * x + y * y);
        float pupila = smoothstep(ancho, ancho + 0.07f, r);
        vec3 color = iris * (1.3f - 0.8f * smoothstep(0.35f, 0.85f, r)) * pupila;
        return mix(color, new vec3(0.012f, 0.009f, 0.008f), smoothstep(0.72f, 0.9f, r));
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        float numero = vertice.Uv1.X + 0.001f;
        float otro = 1f - vertice.Uv1.Y;
        float quien = floor(numero / 32f);
        float clase = floor(numero - quien * 32f);
        float valor = Saturar((numero - quien * 32f - clase) / 0.9f);
        float viva = VidaDe(quien) * (1f - Es(quien, 6f));
        vec2 uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        vec3 leida = Tres(vertice.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);
        vec3 lugar = vertice.Position;
        vec3 normal = vertice.Normal;
        float vida = Saturar(Onda(lugar / Metro) * 2f);

        // 5. El pelaje y las hojas esperan a que pase la onda.
        lugar = lugar + Salida(normal, hebra, valor * vida, otro) * Es(clase, 4f);
        lugar = lugar - hebra * (uv.Y * 0.1f * (1f - vida) * Metro * Es(clase, 8f));
        float hierba = Es(clase, 14f);
        float altura = lugar.Y / Metro - Suelo;
        lugar.Y = lugar.Y - altura * (0.75f - 0.75f * vida) * Metro * hierba;
        lugar.X = lugar.X + sin(Datos.Time * 2.2f + lugar.X * 7f) * 0.3f * altura * altura * Metro * hierba * vida;

        // 6. El ala del capítulo 48: gira alrededor del hombro y la punta llega tarde.
        float esAla = Es(quien, 3f) * (Es(clase, 5f) + Es(clase, 11f) + Es(clase, 13f));
        vec3 lomo = new vec3(-1.9460f, 0.1273f, -0.6540f) * Metro;
        vec3 frente = new vec3(0.7660f, 0.0000f, 0.6428f);
        vec3 lateral = new vec3(0.6428f, 0.0000f, -0.7660f);
        float lado = mix(-1f, 1f, step(0f, dot(lugar - lomo, lateral)));
        vec3 hombro = lomo + lateral * (lado * 0.1f * Metro);
        float batir = sin(Datos.Time * 2.4f - valor * 1.3f) * 0.34f - 0.14f;
        float angulo = batir * Ajustes.Mover * viva * (0.45f + 0.75f * valor) * lado;
        lugar = mix(lugar, hombro + Gira(lugar - hombro, frente, angulo), esAla);
        normal = mix(normal, Gira(normal, frente, angulo), esAla);

        // 7. El búho gira la cabeza, espera y vuelve. El cuerpo se queda quieto.
        vec3 cuello = new vec3(1.0300f, -0.1927f, 0.1346f) * Metro;
        float cabeza = smoothstep(0.27f, 0.34f, altura - Pies(5f)) * Es(quien, 5f);
        float espera = smoothstep(-0.25f, 0.25f, sin(Datos.Time * 0.9f)) * 2f - 1f;
        float giro = espera * 1.1f * cabeza * viva * step(0.01f, Ajustes.Mover);
        vec3 arriba = new vec3(0f, 1f, 0f);
        vec3 eje = new vec3(cuello.X, 0f, cuello.Z);
        lugar = mix(lugar, eje + Gira(lugar - eje, arriba, giro), Es(quien, 5f));
        normal = mix(normal, Gira(normal, arriba, giro), Es(quien, 5f));

        // 8. Todos respiran y se balancean. Los grandes, despacio, como en el capítulo 49.
        float alto = Alto(quien);
        float sube = (altura - Pies(quien)) * (1f - Es(quien, 6f));
        float ritmo = 3.4f / sqrt(alto);
        float vaiven = sin(Datos.Time * ritmo + quien * 1.7f) * 0.05f * sube * sube / alto;
        float aire = sin(Datos.Time * ritmo * 2f + quien) * 0.006f * sube;
        lugar = lugar + new vec3(vaiven, aire, 0f) * (Ajustes.Mover * viva * Metro);

        vec4 mundo = Datos.World * new vec4(lugar, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(Datos.World * new vec4(vertice.Position, 1f));
        pixel.Normal = Tres(Datos.World * new vec4(normal, 0f));
        pixel.Uv = uv;
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(numero, otro);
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
        float numero = pixel.Lados.X;
        float quien = floor(numero / 32f);
        float clase = floor(numero - quien * 32f);
        float valor = Saturar((numero - quien * 32f - clase) / 0.9f);
        float otro = pixel.Lados.Y;
        vec2 uv = pixel.Uv;
        vec3 metros = P / Metro;
        float abierto = pixel.Color.W;
        float esPelo = Es(clase, 2f);
        float esManto = Es(clase, 4f);
        float esPluma = Es(clase, 5f) + Es(clase, 11f);
        float esHoja = Es(clase, 8f) + Es(clase, 14f);
        float esPiedra = Es(clase, 9f) * (1f - Es(floor(valor * 3f + 0.5f), 2f)) * step(0.1f, valor);
        float esSuelo = Es(clase, 9f) * step(valor, 0.1f);
        float esTocon = Es(clase, 9f) * step(0.5f, valor);
        vec3 n = normalize(pixel.Normal);
        vec3 leida = Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);

        // 9. Cuánto hace que pasó la onda por este punto. La niña no fue nunca de piedra.
        float onda = mix(Onda(metros), 9f, Es(quien, 0f));
        float vida = smoothstep(0f, 0.08f + 0.6f * Ajustes.Ancho, onda);

        float capa = otro * esManto;
        float mechon = Manchas(new vec3(uv.X * 11f, otro * 57f, uv.Y * 1.5f));
        float borde = abs(uv.X - 0.5f) * 2f;
        float punta = max(smoothstep(0.55f, 1.05f, borde), smoothstep(0.55f, 1.05f, uv.Y));
        float animal = smoothstep(0.12f, 0.42f, uv.X + (Manchas(new vec3(metros.X * 46f, metros.Y * 13f, metros.Z * 46f)) - 0.5f) * 0.3f);
        float falta = step(HayPelo(metros, capa), 0.5f) + step(animal, capa * 0.9f + 0.05f) + step(onda, 0.02f);
        float sinHoja = Es(clase, 8f) * step(onda, 0.05f);
        if ((capa > 0.01f && falta > 0.5f) || (esPelo > 0.5f && mechon < punta - 0.02f) || sinHoja > 0.5f)
        {
            discard();
        }

        n = n * mix(1f, mix(-1f, 1f, step(0f, dot(n, ojo))), max(max(esPelo, esPluma), max(esHoja, step(quien, 1.5f))));
        float grande = Manchas(metros * 5f);
        float fino = Manchas(metros * 60f);

        // 10. Piel, tela, pelaje, pluma, asta y corteza: un color por clase, y a veces otro por personaje.
        vec3 piel = new vec3(0.56f, 0.3f, 0.2f) * (Es(quien, 0f) + Es(quien, 1f));
        vec3 rubor = new vec3(piel.X, piel.Y * 0.52f, piel.Z * 0.52f);
        piel = mix(piel, rubor, Saturar(pixel.Color.X * 0.6f + pixel.Color.Y * 0.8f) * step(0.9f, pixel.Color.Z));
        float pieza = floor(valor * 8f + 0.5f);
        vec3 chaleco = mix(new vec3(0.3f, 0.085f, 0.04f), new vec3(0.06f, 0.13f, 0.1f), Es(quien, 2f));
        vec3 tela = new vec3(0.52f, 0.47f, 0.38f) * Es(pieza, 0f) + new vec3(0.055f, 0.15f, 0.2f) * Es(pieza, 1f) + new vec3(0.36f, 0.05f, 0.045f) * Es(pieza, 2f);
        tela = tela + new vec3(0.15f, 0.1f, 0.055f) * Es(pieza, 3f) + chaleco * Es(pieza, 4f) + new vec3(0.11f, 0.21f, 0.05f) * Es(pieza, 5f);
        tela = tela + new vec3(0.14f, 0.13f, 0.125f) * Es(pieza, 6f) + new vec3(0.12f, 0.055f, 0.025f) * Es(pieza, 7f) + new vec3(0.7f, 0.45f, 0.16f) * Es(pieza, 8f);
        tela = tela * (0.82f + 0.36f * fino);

        vec3 caballo = Tres(Ajustes.ColorPelaje) * (0.72f + 0.5f * Manchas((metros - hebra * dot(metros, hebra) * 0.85f) * 170f));
        caballo = mix(caballo, caballo * 0.14f, Saturar(uv.X * 2f - 1f));
        vec3 marron = new vec3(0.24f, 0.13f, 0.065f);
        vec3 pielFauno = mix(new vec3(0.5f, 0.285f, 0.19f), marron, smoothstep(0f, 0.3f, uv.X) * 0.45f);
        vec3 fauno = mix(pielFauno, marron * ((0.45f + 0.9f * capa) * (0.75f + 0.5f * Azar(floor(metros * 360f)))), animal);
        vec3 manto = mix(fauno, caballo, Es(quien, 3f));

        vec3 crin = new vec3(0.17f, 0.065f, 0.022f) * Es(quien, 0f) + new vec3(0.45f, 0.4f, 0.33f) * Es(quien, 1f) + marron * 0.8f * Es(quien, 2f) + Tres(Ajustes.ColorPelaje) * 0.9f * Es(quien, 3f);
        crin = crin * ((0.45f + 0.65f * uv.Y) * (0.7f + 0.6f * mechon));

        float raquis = smoothstep(0.1f, 0.04f, borde) * smoothstep(1f, 0.7f, uv.Y);
        float barbas = sin(uv.Y * 60f - borde * 11f + otro * 6f) * 0.5f + 0.5f;
        float banda = smoothstep(0.35f, 0.65f, sin(uv.Y * 11f + otro * 2f) * 0.5f + 0.5f);
        vec3 buho = mix(new vec3(0.33f, 0.21f, 0.11f), new vec3(0.09f, 0.05f, 0.028f), banda * 0.45f);
        vec3 blanca = Tres(Ajustes.ColorPelaje) * 1.1f;
        float remate = smoothstep(0.55f, 0.9f, valor) * smoothstep(0.35f, 0.75f, uv.Y) * Es(clase, 5f);
        vec3 remera = mix(blanca, blanca * 0.05f, remate);
        vec3 pluma = mix(buho, remera, Es(quien, 3f));
        pluma = pluma * ((0.55f + 0.5f * uv.Y) * (0.8f + 0.24f * barbas) * (0.8f + 0.25f * otro)) + pluma * (raquis * 0.4f);

        vec3 asta = mix(new vec3(0.09f, 0.07f, 0.055f), new vec3(0.28f, 0.22f, 0.15f), valor) * (0.7f + 0.5f * fino);
        float veta = Manchas(new vec3(metros.X * 60f, metros.Y * 8f, metros.Z * 60f));
        vec3 corteza = new vec3(0.2f, 0.13f, 0.08f) * ((0.55f + 0.9f * veta) * (1f - 0.72f * smoothstep(0.42f, 0.85f, uv.X)));
        float anillos = sin(uv.X * 70f + grande * 3f) * 0.5f + 0.5f;
        vec3 tocon = mix(new vec3(0.15f, 0.1f, 0.065f) * (0.5f + veta), new vec3(0.4f, 0.28f, 0.16f) * (0.7f + 0.35f * anillos), step(0.985f, uv.Y));
        float nervio = smoothstep(0.1f, 0.03f, borde);
        vec3 hoja = mix(new vec3(0.07f, 0.14f, 0.02f), new vec3(0.24f, 0.3f, 0.06f), otro) * (0.55f + 0.6f * uv.Y) * (1f + 0.5f * nervio);
        float lunar = smoothstep(0.62f, 0.68f, Manchas(metros * 62f));
        vec3 sombrero = mix(new vec3(0.5f, 0.05f, 0.025f), new vec3(0.75f, 0.7f, 0.6f), lunar);
        vec3 seta = mix(new vec3(0.62f, 0.55f, 0.43f), sombrero, step(0.5f, valor) * step(0.81f, uv.Y));
        vec3 bellota = new vec3(0.24f, 0.13f, 0.055f) * (0.9f + 0.4f * sin(uv.X * 150f) * sin(uv.Y * 44f));
        vec3 prado = mix(new vec3(0.085f, 0.13f, 0.03f), new vec3(0.17f, 0.15f, 0.06f), smoothstep(0.35f, 0.7f, grande)) * (0.7f + 0.6f * fino);

        vec3 vivo = piel * Es(clase, 0f) + tela * Es(clase, 3f) + manto * esManto + crin * esPelo + pluma * esPluma + asta * Es(clase, 6f) + corteza * Es(clase, 7f) + hoja * esHoja;
        vec3 plumon = mix(buho, blanca, Es(quien, 3f)) * 0.7f;
        vivo = vivo + tocon * esTocon + seta * Es(clase, 10f) + bellota * Es(clase, 12f) + plumon * Es(clase, 13f) + prado * esSuelo;

        // 11. Los ojos miran hacia donde mira cada cuerpo.
        float mirar = Es(quien, 0f) * 0.454f - Es(quien, 1f) * 0.244f - Es(quien, 2f) * 0.28f - Es(quien, 5f) * 0.14f;
        float signo = (otro * 2f - 1f) * (Es(quien, 3f) * 5f + 0.24f);
        vec3 mira = normalize(new vec3(sin(mirar) + signo * 0.12f * (1f - Es(quien, 0f) - Es(quien, 1f)), 0.03f, cos(mirar)));
        vec3 iris = new vec3(0.1f, 0.05f, 0.02f) * (Es(quien, 0f) + Es(quien, 3f)) + new vec3(0.05f, 0.16f, 0.24f) * Es(quien, 1f) + new vec3(0.55f, 0.28f, 0.04f) * (Es(quien, 2f) + Es(quien, 5f)) + new vec3(0.9f, 0.5f, 0.1f) * Es(quien, 4f);
        vivo = vivo + PintarOjo(n, mira, iris, 0.45f) * Es(clase, 1f);

        // 12. La piedra: la misma para todos. Vetas, manchas de lluvia y musgo en lo que mira hacia arriba.
        float hilo = abs(Manchas(metros * 3.2f + new vec3(grande, fino * 0.2f, grande)) - 0.5f);
        vec3 piedra = new vec3(0.34f, 0.33f, 0.3f) * (0.75f + 0.3f * grande + 0.2f * fino) * (0.72f + 0.28f * smoothstep(0f, 0.05f, hilo));
        vec3 seco = mix(new vec3(0.2f, 0.17f, 0.11f), new vec3(0.13f, 0.115f, 0.085f), grande) * (0.7f + 0.6f * fino);
        vec3 antes = mix(piedra, seco, esSuelo + Es(clase, 14f));
        antes = mix(antes, vivo, esTocon + Es(clase, 10f));
        float humedo = n.Y * 0.45f + 0.75f * grande + 0.2f * fino;
        float musgo = smoothstep(1.2f - 0.6f * Ajustes.Musgo, 1.32f - 0.6f * Ajustes.Musgo, humedo) * step(0.01f, Ajustes.Musgo) * (1f - esSuelo) * (1f - esHoja);
        vec3 verde = new vec3(0.09f, 0.135f, 0.03f) * (0.6f + 0.8f * fino);
        antes = mix(antes, verde, musgo);
        vec3 queda = mix(antes, vivo, 1f - esPiedra);
        vec3 color = mix(antes, queda, vida);

        // 13. La luz, igual para los seis. Solo lo vivo y fino la deja pasar.
        float recta = dot(n, luz);
        float mirada = Saturar((recta + 0.14f) / 1.14f);
        float deja = (0.28f * Es(clase, 0f) + 0.5f * esHoja + 0.4f * esPluma) * vida;
        float pasa = Saturar(recta * 0.4f + 0.6f) * deja * 0.5f;
        float sombra = 0.16f + 0.84f * abierto;
        vec3 directa = new vec3(1.25f, 1.2f, 1.1f) * (mirada * sombra) + new vec3(0.9f, 0.5f, 0.3f) * (pasa * sombra);
        vec3 ambiente = new vec3(0.25f, 0.29f, 0.36f) * ((0.6f + 0.4f * n.Y) * abierto);
        vec3 medio = normalize(luz + ojo);
        float cruce = dot(hebra, medio);
        float brilloPelo = pow(sqrt(max(1f - cruce * cruce, 0f)), 40f) * (esPelo * 0.8f + esManto * 0.25f + esPluma * 0.2f) * mirada * vida;
        float punto = pow(Saturar(dot(n, medio)), 300f) * 1.4f * Es(clase, 1f) * vida + pow(Saturar(dot(n, medio)), 24f) * 0.1f * (Es(clase, 6f) + Es(clase, 10f));
        vec3 salida = color * (directa + ambiente) + (color * 1.4f + new vec3(0.03f, 0.03f, 0.03f)) * brilloPelo + new vec3(punto, punto, punto) * sombra;

        // 14. El frente de la onda: una línea de luz, y un resplandor en lo que acaba de despertar.
        float linea = smoothstep(-0.03f, 0.02f, onda) * smoothstep(0.07f, 0.02f, onda);
        float calor = smoothstep(-0.02f, 0.05f, onda) * smoothstep(0.7f, 0f, onda);
        float enMarcha = step(0.001f, Ajustes.Vida);
        salida = salida + Tres(Ajustes.ColorVida) * ((linea * 1.3f + calor * 0.12f) * enMarcha * (1f - 0.6f * esPiedra));
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        vec3 final_ = pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f));

        // 15. La prueba de la silueta: un solo color para todos y nada de detalle.
        float esSer = step(quien, 5.5f);
        vec3 plano = mix(new vec3(0.1f, 0.105f, 0.13f), new vec3(0.93f, 0.9f, 0.84f), esSer);
        return new vec4(mix(final_, plano, Ajustes.Silueta), 1f);
    }
}
```

**¿Por qué la niña no cambia?** En el fragment, su onda vale siempre `9`. Es un número positivo y grande: para ella, la onda pasó hace mucho.

**¿Cómo se convierte en piedra una hoja?** No se convierte. Una estatua con miles de hojas finas no parece de piedra. El shader las esconde, y nacen cuando pasa la onda.

![De piedra, a medio despertar y vivos](../../assets/blender/six-wave.jpg)

### Míralo

1. Elige **Reunion** y arrastra `six.glb`.
2. Sube **Silueta** a `1`. ¿Los reconoces a todos? Vuelve a `0`.
3. Baja **Vida** a `0` y súbela despacio hasta `1`. Di en voz alta el orden en que despiertan.
4. Para en `0.46` y acércate al fauno. Busca el pelo que empieza a salir.
5. Cambia **Ancho**. ¿Prefieres una vida que llega de golpe o poco a poco?
6. Con **Vida** en `1`, sube **Mover**. El guardián se balancea más despacio que el pequeño.
7. Elige otro **ColorVida** y repite el despertar.

![Silueta, onda y movimiento](../../assets/blender/es/see-six.mp4)

![El caballo, el guardián a medias y el fauno vivo](../../assets/blender/six-near.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| Un ser aparece enorme o diminuto | Su archivo usaba otra escala | Aplica la escala en su archivo y trae la colección otra vez |
| La colección entra lejos de donde la pones | Su punto cero no está a sus pies | Cambia el punto en **Object** ▸ **Collection** |
| El pelo sale con color de tela | Dos piezas comparten número | Revisa la tabla: quién por 32, más la pieza |
| Un cuerpo se rompe al despertar | Cada punto se mueve a su tiempo | Usa un solo valor para todo el cuerpo |
| La punta del ala sigue siendo de piedra | La onda no llega tan lejos | Mide el punto más lejano y aumenta el avance |
| Dos seres se confunden | Sus siluetas se tocan | Separa a uno o cambia su postura |

## Retos

1. Cambia al fauno por el ciervo del capítulo 48. ¿Pasa la prueba de la silueta?
2. Haz que la onda salga del guardián. Solo tienes que cambiar un punto.
3. Haz que vuelvan a ser de piedra, empezando por el más lejano.
4. Deja un ser sin despertar. ¿Qué historia cuenta eso?
5. Baja el total a 250 000 triángulos sin que se note desde la primera imagen.

## Archivos

- [six-start.blend](/assets/blender/files/six-start.blend): el claro, la niña, el ser diminuto y cuatro colecciones listas para colocar. Tiene menos triángulos, para que vaya rápido.
- [six.blend](/assets/blender/files/six.blend): los seis, colocados y con sus datos.
- [six.glb](/assets/blender/files/six.glb): para el visor.

## Explícalo tú

Explica por qué el color usa un número para cada punto y el movimiento usa uno para cada cuerpo. Después di qué número sale para el ojo del búho.

## Lo que ya sabes hacer

Has terminado los personajes. Sabes medir un cuerpo, hacer una cara, unas manos, pelo y ropa, y cambiar proporciones para tener gente distinta. Sabes construir animales, mezclar dos en uno, y hacer pelaje, plumas, alas y cuernos. Y sabes reunirlos con una sola escala, un solo material y un presupuesto.

Todavía les falta algo: la niña no puede levantar un brazo ni el fauno dar un paso. Lo siguiente es el movimiento, y empieza en el capítulo 51 con los huesos.
