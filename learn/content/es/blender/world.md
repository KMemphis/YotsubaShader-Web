---
title: "Proyecto: un mundo entero"
summary: Reúne la calle, las ruinas, el valle y el cielo en una sola escena. Aprende a decidir qué ve el jugador, a juntar piezas que se hicieron por separado y a darles vida con un único shader.
order: 33
part: Entornos
---

**El problema:** tienes una calle, unas ruinas, un río, un observatorio y un cielo. Cada uno está en su archivo, con su tamaño, sus materiales y su shader. Por separado se ven bien. Los pones juntos y parece un montón de cosas sueltas.

¿Qué hace que un montón de piezas sea **un lugar**? Que el terreno las una, que la misma luz las toque y que, desde cada sitio, se vea adónde ir.

![La calle, el estanque, la cascada, las ruinas y el observatorio](../../assets/blender/world-view.jpg)

## Primero, qué ve el jugador

Antes de mover nada, escribe el recorrido. Una línea por parada:

| Parada | Qué ve | Qué quiere hacer |
| --- | --- | --- |
| La puerta | Una calle estrecha, y al fondo una torre | Seguir la calle |
| El final de la calle | El estanque y la cascada | Acercarse al agua |
| El estanque | Ruinas a la derecha, en alto | Subir |
| Las ruinas | El observatorio, más cerca | Buscar el camino |
| El observatorio | Todo lo que ha recorrido | Parar y mirar |

Fíjate en la torre: se ve casi todo el tiempo. Si el jugador se pierde, la busca y sabe hacia dónde va.

**¿Por qué una calle estrecha al principio?** Porque después viene un valle enorme. Si empiezas en un sitio abierto, el valle no sorprende a nadie.

## Trae las piezas

Cada pieza se queda en su archivo. En la escena pones una **colección** que la trae entera.

1. En el archivo nuevo, abre **File**, **Append**. Elige el archivo, entra en **Collection** y trae la que quieras.
2. En la colección de cada pieza, pon su punto cero en el suelo, en el centro.
3. En la escena, pulsa `Shift + A` y escribe `collection instance` y su nombre.
4. Colócala con `G` y números.

| Pieza | X | Y | Z |
| --- | --- | --- | --- |
| Calle | 2.5 | −39.5 | 0.6 |
| Ruinas | 25 | −10 | 6.2 |
| Observatorio | 14.5 | 50 | 9.7 |

![Tres piezas entran en el valle](../../assets/blender/clips/c33-pieces.mp4)

**¿Por qué colecciones y no objetos sueltos?** El observatorio tiene más de veinte objetos. Como colección, lo mueves con un solo clic y no dejas una puerta atrás.

## El terreno se adapta

Una casa necesita suelo plano, y una colina no lo es. Entonces, ¿se adapta la casa o el suelo? El suelo.

1. Entra en edición en el terreno y míralo desde arriba con `Numpad 7`.
2. Rodea con `B` los vértices que quedan debajo de la pieza.
3. Activa la edición proporcional con `O`.
4. Pulsa `S`, `Z`, `0` y gira la rueda hasta que el círculo mida unos 6 metros. Acepta con `Enter`.
5. Ajusta la altura con `G`, `Z`.

![El suelo se aplana debajo y se curva alrededor](../../assets/blender/clips/c33-flat.mp4)

**¿Por qué con edición proporcional?** Sin ella, queda un escalón recto alrededor. Con ella, los vértices cercanos se mueven un poco menos cada vez, y el prado llega suave hasta el muro.

Después, une las piezas con caminos. Un camino hace dos cosas: dice por dónde se va y evita que las plantas tapen el paso.

## Mira con una cámara

Lo que se ve bien desde arriba puede verse mal desde el suelo. Comprueba cada parada.

1. Añade una cámara.
2. Muévete hasta ponerte donde estaría el jugador.
3. Pulsa `Ctrl + Alt + Numpad 0`. La cámara viene a tu sitio.
4. Con `Numpad 0` entras y sales de ella.

![La torre aparece al final de la calle](../../assets/blender/clips/c33-view.mp4)

Hazte tres preguntas en cada parada:

- ¿Qué es lo más claro de la imagen? El ojo va ahí primero.
- ¿Hay algo cerca, algo a media distancia y algo lejos?
- ¿Algún árbol tapa lo importante?

En esta escena, los árboles no pueden crecer entre la calle y la torre. Es la misma idea de los caminos: un atributo dice dónde no.

## ¿Cuánto puede costar?

| Parte | Triángulos |
| --- | --- |
| Terreno, árboles, hierba y flores | 212 000 |
| Seis casas | 28 000 |
| Observatorio | 24 000 |
| Ruinas | 20 000 |
| Nubes, montañas y cielo | 24 000 |
| Agua y cascada | 16 000 |
| Todo lo demás | 10 000 |
| **Total** | **334 000** |

Casi todo son plantas. Si va lento, empieza por ahí. Quitar la mitad de la hierba se nota poco y ahorra mucho. Quitar un barril no ahorra nada.

La hierba solo está cerca de los caminos. Lejos, el color del suelo es suficiente.

## La luz de los faroles

De noche, la calle necesita luz. Calcular cuatro faroles para cada píxel cuesta, y los faroles no se mueven. Entonces calcula una vez, en Blender, **cuánta luz le llega a cada vértice**.

1. Haz un objeto con un vértice en cada llama. Llámalo `Flames`.
2. En la calle, crea un grupo de nodos con `store named attribute` y `combine color`.
3. Añade `object info` con **Flames**, y `geometry proximity` en modo **Points**. Te da la distancia a la llama más cercana.
4. Añade `map range`: de `0` a `5.5` metros, el resultado va de `1` a `0`.
5. Llévalo al rojo y guárdalo como `Color`.

![Rojo cerca de cada farol, negro lejos](../../assets/blender/clips/c33-lamp.mp4)

En `world.blend` ya está guardado, también en las casas y los barriles.

## Un solo material para todo

Si cada pieza usa su shader, cada una tiene su sol y su niebla, y no encajan. Aquí todas usan el mismo. El número entero de la `U` dice qué es cada cosa:

| Número | Qué es |
| --- | --- |
| 0 a 9 | Plantas, piedras y suelo |
| 10 a 14 | Agua, cascada, gotas y nenúfares |
| 15 | Cielo |
| 16 a 22 | Pared, piedra, pintura, madera, cristal, teja y pavimento |
| 23 y 24 | Ruina y cobre |
| 25 y 26 | Montañas y nubes |

Y el color guarda lo que cada una necesita:

| Canal | En las plantas | En lo construido y el suelo |
| --- | --- | --- |
| Rojo | Cuánto se dobla | Cuánta luz de farol le llega |
| Verde | Cuánto cielo ve | Cuánto cielo ve |
| Azul | Su número | Su número |
| Alfa | **Altura sobre el suelo**, 1 = 16 m | No se usa |

El alfa es nuevo. Se calcula como la profundidad del agua: un rayo hacia abajo y una distancia.

## Con shaders: el valle cobra vida

Exporta como `world.glb` y crea `Mundo.cs`. Es largo, pero casi todo lo conoces: viene del prado, del río y del cielo.

```csharp title="Mundo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesMundo
{
    public float Hora;          // ui: 0..24 default 6.8
    public float Vida;          // ui: 0..1 default 1
    public float Viento;        // ui: 0..1 default 0.35
    public float Corriente;     // ui: 0..2 default 1
    public float Aire;          // ui: 0..1 default 0.5
    public vec4 ColorAlba;      // ui: color default 1,0.45,0.16
}

public class Mundo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesMundo Ajustes;

    // Un metro en el visor: 2 / 187.999.
    protected const float Metro = 0.01064f;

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

    // Del capítulo del cielo: el sol, el color del cielo, la luz directa y las estrellas.
    protected vec3 Sol()
    {
        float giro = (Ajustes.Hora - 6f) / 24f * 6.28318f;
        return normalize(new vec3(cos(giro) * 0.55f, cos(giro) * 0.83f, sin(giro) * 0.9f + 0.02f));
    }

    protected vec3 ColorCielo(vec3 mira)
    {
        vec3 sol = Sol();
        float dia = smoothstep(-0.12f, 0.3f, sol.Z);
        float alba = smoothstep(-0.28f, 0f, sol.Z) * smoothstep(0.42f, 0.05f, sol.Z);
        float alto = Saturar(mira.Z);
        float cerca = max(dot(mira, sol), 0f);

        vec3 arriba = mix(new vec3(0.01f, 0.018f, 0.06f), new vec3(0.09f, 0.26f, 0.62f), dia);
        vec3 abajo = mix(new vec3(0.045f, 0.075f, 0.17f), new vec3(0.5f, 0.68f, 0.85f), dia);
        vec3 color = mix(abajo, arriba, pow(alto, 0.5f));

        // Al amanecer, una franja de color junto al horizonte, más fuerte hacia el sol.
        vec3 tinte = Tres(Ajustes.ColorAlba);
        float franja = pow(1f - alto, 5f) * (0.35f + 0.65f * cerca);
        color = mix(color, tinte * 0.95f, alba * franja * 0.9f);
        color = color + tinte * (alba * pow(cerca, 6f) * 0.35f);
        color = color + new vec3(1f, 0.9f, 0.7f) * (dia * pow(cerca, 40f) * 0.3f);
        return color;
    }

    protected vec3 LuzDirecta()
    {
        float alto = Sol().Z;
        vec3 deDia = mix(Tres(Ajustes.ColorAlba) * 1.7f, new vec3(1.75f, 1.6f, 1.35f), smoothstep(0.02f, 0.4f, alto));
        return mix(new vec3(0.24f, 0.34f, 0.58f), deDia, smoothstep(-0.06f, 0.08f, alto));
    }

    protected float PintarEstrellas(vec3 mira)
    {
        vec3 p = mira * 42f;
        vec3 celda = floor(p);
        vec3 f = fract(p) - new vec3(0.5f, 0.5f, 0.5f);
        float suerte = Azar(celda);
        vec3 donde = new vec3(Azar(celda + new vec3(5f, 0f, 0f)), Azar(celda + new vec3(0f, 5f, 0f)), Azar(celda + new vec3(0f, 0f, 5f))) * 0.5f - new vec3(0.25f, 0.25f, 0.25f);
        float cerca = length(f - donde);
        float brilla = 0.65f + 0.35f * sin(Datos.Time * (1.5f + 3f * suerte) + suerte * 90f);
        return smoothstep(0.17f, 0.02f, cerca) * step(0.86f, suerte) * brilla * (suerte - 0.8f) * 6f;
    }

    // 1. Cuándo nace cada sitio: 0 aún no, 1 del todo. Empieza en el estanque y se aleja.
    protected float Nacer(vec3 q)
    {
        float lejos = length(new vec2(q.X - 3f, q.Y - 4f)) / 78f;
        float turno = lejos + (Manchas(new vec3(q.X * 0.12f, q.Y * 0.12f, 3f)) - 0.5f) * 0.16f;
        return smoothstep(turno, turno + 0.14f, Ajustes.Vida * 1.25f - 0.05f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        float tipo = floor(vertice.Uv.X);
        vec3 q = Ejes(vertice.Position) / Metro + new vec3(0.000f, 0.000f, 40.441f);
        float t = Datos.Time;

        // 2. Las plantas salen del suelo. El alfa dice a qué altura está cada punto.
        bool planta = tipo < 7.5f && (tipo < 5.5f || tipo > 6.5f);
        float crece = planta ? Nacer(q) : 1f;
        float altura = planta ? vertice.Color.W * 16f : 0f;
        q = q - new vec3(0f, 0f, altura * (1f - crece) + (1f - step(0.01f, crece)) * 0.5f);

        // 3. El viento: una racha que cruza el valle y un temblor de cada planta.
        float flexible = planta ? vertice.Color.X * crece : 0f;
        float racha = Manchas(new vec3(q.X * 0.1f - t * 0.6f, q.Y * 0.1f, t * 0.1f));
        float fuerza = Ajustes.Viento * (0.2f + racha * racha * 1.7f);
        float fase = q.X * 0.8f + q.Y * 0.6f;
        float dobla = flexible * fuerza * (0.24f + 0.18f * sin(t * 2.4f + fase));
        q = q + new vec3(dobla, dobla * 0.3f, 0f);

        // 4. El agua sube cuando nace el valle. Las gotas caen y las nubes dan la vuelta al cielo.
        float lleno = smoothstep(0.02f, 0.2f, Ajustes.Vida);
        if (tipo > 9.5f && tipo < 14.5f && abs(tipo - 11f) > 0.5f)
        {
            float ola = Manchas(new vec3(q.X * 0.7f, q.Y * 0.7f, t * 0.6f)) - 0.5f;
            q = q - new vec3(0f, 0f, (1f - lleno) * 2.6f - ola * 0.1f * smoothstep(0.05f, 0.3f, vertice.Color.Z));
        }
        if (tipo > 12.5f && tipo < 13.5f)
        {
            float vida = fract(t * (0.7f + 0.5f * vertice.Color.Y) * Ajustes.Corriente + vertice.Color.Z);
            float sube = (2.2f + 2f * vertice.Color.Y) * vida - 4.9f * vida * vida;
            q = q + new vec3((vertice.Color.X - 0.5f) * 2.4f * vida, -(0.3f + vertice.Color.Z) * 1.3f * vida, sube);
        }
        if (tipo > 25.5f)
        {
            float a = t * 0.01f * (0.3f + Ajustes.Viento);
            q = new vec3(q.X * cos(a) - q.Y * sin(a), q.X * sin(a) + q.Y * cos(a), q.Z);
        }

        Vertice copia = vertice;
        vec3 m = (q - new vec3(0.000f, 0.000f, 40.441f)) * Metro;
        copia.Position = new vec3(m.X, m.Z, -m.Y);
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
        float abierto = pixel.Color.Y;
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(0.000f, 0.000f, 40.441f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 sol = Sol();
        float noche = smoothstep(0.08f, -0.12f, sol.Z);
        vec3 haciaArriba = new vec3(0f, 0f, 1f);

        // 5. Desde fuera se ve el interior: no se dibujan las caras que hay entre la cámara y el centro.
        vec3 afuera = (tipo < 15.5f) ? normalize(q) : normalize(new vec3(q.X, q.Y, 0f));
        bool lejano = (tipo > 14.5f && tipo < 15.5f) || (tipo > 24.5f && tipo < 25.5f);
        if (lejano && dot(afuera, ojo) > 0f) { discard(); }

        if (tipo > 14.5f && tipo < 15.5f)
        {
            // 6. La bóveda, con el sol, la luna y las nubes altas del capítulo anterior.
            vec3 mira = normalize(q);
            vec3 cielo = ColorCielo(mira);

            float estrella = PintarEstrellas(mira) * noche * 0.9f * smoothstep(0.02f, 0.25f, mira.Z);
            cielo = cielo + new vec3(0.85f, 0.9f, 1f) * estrella;

            float disco = smoothstep(0.9982f, 0.9988f, dot(mira, sol));
            cielo = mix(cielo, new vec3(2.2f, 1.9f, 1.3f), disco * smoothstep(-0.1f, 0f, mira.Z));
            vec3 luna = new vec3(-sol.X, -sol.Y, -sol.Z * 0.75f);
            luna = normalize(luna);
            float enLuna = dot(mira, luna);
            float cara = smoothstep(0.9975f, 0.9981f, enLuna);
            float mancha = 0.75f + 0.35f * Manchas(mira * 60f);
            cielo = mix(cielo, new vec3(0.95f, 0.97f, 1f) * mancha, cara * noche);
            cielo = cielo + new vec3(0.1f, 0.13f, 0.2f) * (pow(max(enLuna, 0f), 90f) * noche);

            vec2 techo = new vec2(mira.X, mira.Y) / max(mira.Z + 0.12f, 0.05f);
            vec3 p = new vec3(techo.X * 1.1f + Datos.Time * 0.02f * Ajustes.Viento, techo.Y * 1.7f, 4f);
            float h = Capas(p) * 0.7f + Manchas(p * 9f) * 0.12f + 0.06f;
            float corte = 0.56f;
            float nube = smoothstep(corte, corte + 0.22f, h) * smoothstep(0.02f, 0.3f, mira.Z);
            vec3 colorNube = LuzDirecta() * 0.42f + ColorCielo(new vec3(0f, 0f, 1f)) * 0.7f;
            cielo = mix(cielo, colorNube, nube * 0.75f);
            return new vec4(pow(cielo, new vec3(0.62f, 0.62f, 0.62f)), 1f);
        }

        // 7. Cómo está este sitio: seco, naciendo o vivo.
        float vivo = Nacer(q);
        float frente = vivo * (1f - vivo) * 4f;
        float mancha2 = Capas(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grano = Manchas(q * 3.5f);
        vec3 prado = mix(new vec3(0.1f, 0.2f, 0.05f), new vec3(0.24f, 0.36f, 0.07f), smoothstep(0.3f, 0.7f, mancha2));
        float tono = fract(numero * 7.3f) - 0.5f;
        vec3 varia = new vec3(1f + tono * 0.6f, 1f + tono * 0.15f, 1f - tono * 0.3f);

        vec3 color = new vec3(0.5f, 0.5f, 0.5f);
        vec3 propia = new vec3(0f, 0f, 0f);
        float pasa = 0f;
        float solido = 1f;
        float farol = 0f;

        // 8. Las plantas.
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
            color = (tipo < 4.5f) ? corteza : new vec3(0.55f, 0.53f, 0.5f) * (0.5f + 0.5f * surco);
        }
        else if (tipo < 6.5f)
        {
            float capa = Capas(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 2.6f));
            vec3 piedra = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), capa);
            color = mix(piedra, new vec3(0.14f, 0.22f, 0.05f), smoothstep(0.6f, 0.95f, n.Z + capa * 0.4f - 0.2f) * 0.8f * vivo);
        }
        else if (tipo < 7.5f)
        {
            float fronda = Dientes(uv, 11f);
            if (fronda < 0f) { discard(); }
            color = new vec3(0.13f, 0.32f, 0.07f) * varia;
            pasa = 0.5f;
        }
        else if (tipo < 9.5f)
        {
            // 9. El suelo: tierra seca que se vuelve prado, roca en lo empinado y arena junto al agua.
            float inclinado = 1f - n.Z + (mancha2 - 0.5f) * 0.1f;
            vec3 roca = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.48f, 0.45f, 0.41f), Capas(new vec3(q.X * 0.5f, q.Y * 0.5f, q.Z * 1.9f)));
            vec3 tierra = Lecho(q);
            vec3 hierba = prado * (0.6f + 0.3f * grano);
            vec3 seco = mix(new vec3(0.2f, 0.17f, 0.14f), new vec3(0.36f, 0.31f, 0.25f), mancha2) * (0.75f + 0.4f * grano);
            vec3 campo = mix(seco, hierba, smoothstep(0.25f, 0.75f, vivo + (grano - 0.5f) * 0.4f));
            vec3 llano = mix(campo, tierra, smoothstep(0.35f, 0.65f, uv.X + (grano - 0.5f) * 0.4f));
            color = mix(llano, roca, smoothstep(0.2f, 0.34f, inclinado));
            propia = Tres(Ajustes.ColorAlba) * (frente * frente * grano * 0.55f);
            farol = punta;
        }
        else if (tipo < 10.5f)
        {
            // 10. El agua del capítulo del río. Ahora refleja el cielo de la hora que es.
            vec2 flujo = new vec2(pixel.Color.X - 0.5f, pixel.Color.Y - 0.5f) * 2f;
            float corre = length(flujo);
            float hondo = pixel.Color.Z * 3f;
            float t = Datos.Time * 0.55f * max(Ajustes.Corriente, 0.15f);
            vec2 p = new vec2(q.X, q.Y);
            vec2 lleva = flujo * 2.6f + new vec2(0.25f, 0.1f);
            float h = Arrastrar(p * 0.9f, lleva, t);
            float hx = Arrastrar((p + new vec2(0.12f, 0f)) * 0.9f, lleva, t);
            float hy = Arrastrar((p + new vec2(0f, 0.12f)) * 0.9f, lleva, t);
            float rizo = 0.1f + 0.45f * corre;
            vec3 nAgua = normalize(new vec3((h - hx) / 0.12f * rizo, (h - hy) / 0.12f * rizo, 1f));

            vec3 visto = new vec3(q.X - nAgua.X * hondo * 0.8f, q.Y - nAgua.Y * hondo * 0.8f, 0f);
            float turbio = 1f - exp(-hondo * 1.4f);
            vec3 luzAgua = LuzDirecta() * 0.35f + ColorCielo(haciaArriba) * 0.6f;
            vec3 dentro = mix(Lecho(visto), new vec3(0.03f, 0.2f, 0.22f), turbio) * luzAgua;

            vec3 rebota = reflect(-ojo, nAgua);
            vec3 haciaCielo = normalize(new vec3(rebota.X, rebota.Y, abs(rebota.Z) + 0.05f));
            float lado = pow(1f - Saturar(dot(nAgua, ojo)), 4f);
            float destello = pow(Saturar(dot(rebota, sol)), 220f) * smoothstep(-0.05f, 0.05f, sol.Z);
            float borde = smoothstep(0.24f, 0.02f, hondo + (h - 0.5f) * 0.5f);
            float rapido = smoothstep(0.55f, 0.72f, h) * smoothstep(0.55f, 0.95f, corre) * 0.6f;
            float cae = smoothstep(0.95f - uv.X * 1.1f, 1.05f - uv.X * 0.8f, h + 0.25f) * smoothstep(0.02f, 0.3f, uv.X);
            float blanco = Saturar(borde * 0.6f + rapido + cae);

            propia = mix(dentro, ColorCielo(haciaCielo), 0.08f + 0.8f * lado) + LuzDirecta() * (destello * 1.6f);
            propia = mix(propia, luzAgua * 0.95f, blanco * 0.9f);
            solido = 0f;
        }
        else if (tipo < 11.5f)
        {
            // 11. La cascada baja hasta donde ha llegado la vida.
            float baja = pixel.Color.Z;
            float largo = 1f - pixel.Uv.Y;
            float cinta = largo - Datos.Time * 4.4f * Ajustes.Corriente;
            float raya = Manchas(new vec3(uv.X * 16f, cinta * 0.55f, 1f)) * 0.6f + Manchas(new vec3(uv.X * 41f, cinta * 1.1f, 7f)) * 0.4f;
            float orilla = min(uv.X, 1f - uv.X) * 5f;
            bool falta = baja > smoothstep(0f, 0.15f, Ajustes.Vida) * 1.05f;
            if (falta || orilla + raya < 0.75f || (baja > 0.06f && raya < 0.27f)) { discard(); }
            float blanco = smoothstep(0.62f - baja * 0.3f, 0.8f - baja * 0.25f, raya + baja * 0.18f);
            vec3 luzAgua = LuzDirecta() * 0.4f + ColorCielo(haciaArriba) * 0.6f;
            propia = mix(new vec3(0.22f, 0.42f, 0.48f), new vec3(0.95f, 1f, 1f), blanco * 0.85f) * luzAgua;
            solido = 0f;
        }
        else if (tipo < 13.5f)
        {
            if (Ajustes.Vida < 0.15f) { discard(); }
            propia = LuzDirecta() * 0.35f + ColorCielo(haciaArriba) * 0.6f;
            solido = 0f;
        }
        else if (tipo < 14.5f)
        {
            if (vivo < 0.5f) { discard(); }
            color = mix(new vec3(0.1f, 0.26f, 0.07f), new vec3(0.24f, 0.42f, 0.1f), uv.X) * (0.8f + 0.5f * numero);
            pasa = 0.2f;
        }
        else if (tipo < 24.5f)
        {
            // 12. Lo construido. Cada número es un material que antes estaba en su propio archivo.
            farol = punta;
            float capa = Capas(q * 1.6f);
            if (tipo < 16.5f)
            {
                vec3 cal = mix(new vec3(0.72f, 0.64f, 0.5f), new vec3(0.66f, 0.5f, 0.4f), numero);
                color = cal * (0.8f + 0.3f * capa);
            }
            else if (tipo < 17.5f) { color = mix(new vec3(0.36f, 0.34f, 0.31f), new vec3(0.6f, 0.56f, 0.49f), capa); }
            else if (tipo < 18.5f) { color = mix(new vec3(0.1f, 0.24f, 0.28f), new vec3(0.34f, 0.12f, 0.08f), step(0.55f, numero)) * (0.7f + 0.5f * grano); }
            else if (tipo < 19.5f) { color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.3f, 0.19f, 0.11f), grano); }
            else if (tipo < 20.5f)
            {
                float enciende = smoothstep(0.03f, -0.07f, sol.Z + (numero - 0.5f) * 0.14f) * step(0.25f, numero);
                color = new vec3(0.06f, 0.08f, 0.1f);
                propia = new vec3(1.7f, 0.95f, 0.35f) * (enciende * (0.9f + 0.1f * sin(Datos.Time * 3f + numero * 40f)));
            }
            else if (tipo < 21.5f) { color = mix(new vec3(0.3f, 0.1f, 0.06f), new vec3(0.52f, 0.22f, 0.12f), grano) * (0.75f + 0.25f * smoothstep(0.1f, 0.3f, abs(fract(q.Z * 3.2f) - 0.5f))); }
            else if (tipo < 22.5f)
            {
                float fila = floor(q.Y * 2.2f);
                float losa = min(0.5f - abs(fract(q.Y * 2.2f) - 0.5f), 0.5f - abs(fract(q.X * 1.5f + fract(fila * 0.5f)) - 0.5f));
                color = mix(new vec3(0.25f, 0.23f, 0.21f), new vec3(0.48f, 0.44f, 0.38f), capa) * (0.5f + 0.5f * smoothstep(0.02f, 0.1f, losa));
            }
            else if (tipo < 23.5f)
            {
                // La ruina: piedra vieja, y musgo cuando el valle vive.
                vec3 vieja = mix(new vec3(0.24f, 0.23f, 0.22f), new vec3(0.5f, 0.47f, 0.42f), capa);
                color = mix(vieja, new vec3(0.62f, 0.56f, 0.47f), numero * 0.6f);
                float musgo = smoothstep(0.45f, 0.75f, n.Z * 0.5f + (1f - abierto) * 0.5f + (capa - 0.3f) * 0.6f) * vivo;
                color = mix(color, new vec3(0.13f, 0.24f, 0.05f) * (0.7f + 0.6f * grano), musgo * 0.9f);
            }
            else { color = mix(new vec3(0.13f, 0.3f, 0.27f), new vec3(0.3f, 0.5f, 0.43f), capa); }
        }
        else if (tipo < 25.5f)
        {
            float cumbre = Capas(new vec3(q.X * 0.2f, q.Y * 0.2f, q.Z * 0.5f));
            color = mix(new vec3(0.09f, 0.11f, 0.11f), new vec3(0.26f, 0.25f, 0.25f), cumbre);
            color = mix(color, new vec3(0.85f, 0.88f, 0.92f), smoothstep(16f, 24f, q.Z + (cumbre - 0.5f) * 14f) * 0.8f);
        }
        else
        {
            color = new vec3(0.9f, 0.9f, 0.92f) * (0.9f + 0.1f * grano);
            pasa = 0.7f;
        }

        // 13. Una sola luz para todo: el sol o la luna, el cielo y los faroles de noche.
        vec3 luz = (sol.Z > -0.03f) ? sol : normalize(new vec3(-sol.X, -sol.Y, -sol.Z * 0.75f));
        float directa = Saturar(dot(n, luz) * (1f - pasa * 0.5f) + pasa * 0.5f);
        vec3 ambiente = ColorCielo(haciaArriba) * 0.9f + ColorCielo(normalize(new vec3(n.X, n.Y, 0.25f))) * 0.5f;
        float rebote = smoothstep(-0.05f, 0.35f, sol.Z) * (0.75f - 0.25f * n.Z);
        ambiente = ambiente + new vec3(0.3f, 0.25f, 0.18f) * rebote;
        float detras = pow(max(dot(-luz, ojo), 0f), 3f) * pasa;
        vec3 calida = new vec3(1.9f, 1.05f, 0.42f) * (farol * smoothstep(0.03f, -0.05f, sol.Z));
        vec3 salida = color * (LuzDirecta() * (directa * abierto + detras) + ambiente * (0.25f + 0.5f * abierto) + calida);
        salida = salida * solido + propia;

        // 14. El aire, con el color del cielo que hay detrás.
        float delCentro = max(length(new vec2(q.X, q.Y)) - 8f, 0f);
        float hastaMi = length(Tres(Datos.CameraPosition) - P) / Metro;
        float distancia = min(delCentro, hastaMi);
        float aire = 1f - exp(-max(distancia - 12f, 0f) * 0.026f * Ajustes.Aire);
        aire = aire * smoothstep(75f, 8f, q.Z);
        salida = mix(salida, ColorCielo(normalize(new vec3(q.X, q.Y, 5f))), aire);
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

### Nacer desde el agua

`Nacer` decide cuándo llega la vida a cada sitio. Mide la distancia al estanque y la compara con `Vida`:

| Sitio | Distancia | Empieza con `Vida` | Termina con `Vida` |
| --- | --- | --- | --- |
| El estanque | 0 m | 0.04 | 0.15 |
| Las ruinas | 26 m | 0.31 | 0.42 |
| La calle | 43 m | 0.49 | 0.60 |
| Las esquinas del valle | 80 m | 0.86 | 0.97 |

El ruido que se suma hace que el borde no sea un círculo perfecto.

Todos usan esa misma función. El suelo la usa para pasar de tierra a prado. Las ruinas, para llenarse de musgo. Las plantas, para salir.

### Un árbol que sale del suelo

¿Cómo hace crecer un árbol el shader, si solo conoce un vértice cada vez? Con el alfa. Si un vértice está a 5 metros de altura y el árbol ha crecido un 40 %, le tocan 2 metros. Hay que bajarlo 3:

| Altura | Crece | Baja `altura * (1 - crece)` | Queda a |
| --- | --- | --- | --- |
| 5 m | 0 | 5 m | 0 m |
| 5 m | 0.4 | 3 m | 2 m |
| 5 m | 1 | 0 m | 5 m |
| 0 m | Cualquiera | 0 m | 0 m |

La base no se mueve nunca. Por eso parece que crece, y no que sube en un ascensor.

### Míralo

1. Elige **Mundo** y arrastra `world.glb`. Acércate con la rueda hasta entrar.
2. Baja `Vida` a 0. El valle está seco y el río, vacío.
3. Súbela despacio hasta 1. Mira el borde de luz que avanza.
4. Mueve `Hora` de 5 a 12, y luego a 20.5. Se encienden los faroles y las ventanas.
5. Sube `Viento` y `Corriente`.
6. Cambia `ColorAlba` y vuelve a las 6.5.

![El valle nace, amanece y se hace de noche](../../assets/blender/es/see-world.mp4)

![Seco, a la mitad y vivo](../../assets/blender/world-life.jpg)

![La misma calle a las 10 y a las 20:30](../../assets/blender/world-street.jpg)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Una casa es el doble que otra | Una pieza tiene la escala sin aplicar | `Ctrl + A`, **Scale** en su archivo |
| Una casa flota en una esquina | El terreno no está plano debajo | Rodea un poco más de suelo |
| Todo está lejos de todo | Falta medir el recorrido | Camina: 1.4 metros por segundo |
| Un árbol no crece, aparece de golpe | No tiene altura en el alfa | Revisa que el rayo choque con el terreno |
| Una pared sale negra de día | El bake tomó la sombra de las piezas que la tocan | Sube el verde de ese material |
| La escena va lenta | Demasiadas plantas lejos del camino | Limita la hierba a unos 20 metros |

## Retos

1. Cambia el punto donde nace la vida: que empiece en las ruinas.
2. Añade una sexta parada. ¿Qué se ve desde ella que no se viera antes?
3. Haz que el observatorio abra su cúpula de noche.
4. Construye tu propio lugar con estas piezas, pero con otra historia: un pueblo abandonado, una isla o una estación en la nieve.

![Las ruinas, con el observatorio detrás](../../assets/blender/world-ruins.jpg)

## Archivos

- [world.blend](/assets/blender/files/world.blend): la escena entera, con una colección por pieza.
- [world.glb](/assets/blender/files/world.glb): para el visor. Pesa 20 MB.

## Explícalo tú

Enseña tu escena a alguien y no le digas nada. Pregúntale adónde iría y por qué. Si no va donde querías, di qué cambiarías: la forma del camino, lo que tapa la vista o dónde está lo más claro.

## Lo que ya sabes hacer

Has terminado los entornos. Sabes planear un lugar, hacer piezas que encajan, compartir texturas, envejecer la piedra, levantar un terreno, llenarlo de plantas con reglas y darle agua y cielo. Y sabes qué datos guardar para que un shader lo mueva.

Lo siguiente son los habitantes: personas y criaturas.
