---
title: "Geometry Nodes II: generadores"
summary: Dibuja una línea y conviértela en una valla, un camino de losas o una enredadera. El shader usa el orden a lo largo de la línea para que todo aparezca poco a poco.
order: 30
part: Entornos
---

**El problema:** haces una valla de veinte postes y queda bien. Luego el camino cambia de sitio. Tienes que mover los veinte postes, girarlos y rehacer los travesaños. ¿Cómo haces una valla que se adapte sola?

Guardas dos cosas por separado: una línea, que dice **por dónde** pasa, y un grupo de nodos, que dice **cómo** se construye. Si cambias la línea, la valla se vuelve a hacer.

![Un jardín hecho con líneas](../../assets/blender/generate-garden.jpg)

Eso es un **generador**: entra una forma sencilla y unos pocos números, y sale un objeto terminado.

## ¿Qué sale de una línea?

Mira cosas largas a tu alrededor y busca qué se repite:

| Cosa | La línea | Qué se repite | Qué es continuo |
| --- | --- | --- | --- |
| Valla | Por dónde pasa | Postes | Travesaños |
| Camino | El centro | Losas | Nada |
| Enredadera | El tallo | Hojas y flores | El tallo |
| Collar | El hilo | Cuentas | El hilo |

Casi todas son la suma de dos recetas: **algo repetido** y **algo continuo**. Hoy aprendes las dos.

## Lo repetido: los postes

Abre `garden.blend`. Las piezas sueltas están en la colección **Parts**: el poste, la hoja y la flor.

1. Dibuja una curva en el suelo con `Shift + A`, `bezier`. Llámala `Fence`.
2. Abre **Geometry Nodes** y pulsa **New**.
3. Suelta `curve to points` en el cable. Cambia **Count** por **Length** y pon `1.4`.
4. Suelta detrás `instance on points`. Añade `object info`, elige **Post** y lleva **Geometry** a **Instance**.
5. Añade `align rotation to vector` y pulsa `X`. Lleva **Tangent** a **Vector**, y su salida a **Rotation**.

![Un poste cada metro y medio, girado con la curva](../../assets/blender/clips/c30-posts.mp4)

**¿Qué es Tangent?** La dirección de la curva en cada punto: hacia dónde avanza. Si alineas con ella la X del poste, el poste gira con el camino y sigue de pie.

## Lo continuo: los travesaños

1. Haz sitio a la derecha y añade `join geometry`.
2. Añade `set position` y pon `0.8` en la Z de **Offset**. Sube la curva a la altura del travesaño.
3. Añade `quadrilateral`, de `0.05` por `0.1`. Es la forma del corte.
4. Añade `curve to mesh`. Le entran la curva subida y el corte, y sale el travesaño.
5. Une todo en **Join Geometry**.

![El corte recorre la curva](../../assets/blender/clips/c30-rails.mp4)

**Curve to Mesh** lleva un corte a lo largo de una curva. Con un cuadrado sale un tablón. Con un círculo sale un tubo. Si dibujas tú el corte, sale una moldura, una acera o un río.

## Los números, fuera

Un buen generador no obliga a abrir los nodos. Los números que vas a cambiar salen al modificador.

1. Lleva un cable desde **Length** hasta el círculo vacío de **Group Input**.
2. Ahora **Length** está en el modificador. Prueba `0.7` y `2`.
3. Entra en la curva con `Tab` y mueve el punto del centro. La valla va detrás.

![Cambia la distancia y mueve la curva](../../assets/blender/clips/c30-params.mp4)

**¿Qué números saco fuera?** Solo los que cambian de una valla a otra: la distancia entre postes y la altura. El grosor de la madera es igual en todas, así que se queda dentro.

En el jardín hay cuatro trozos de valla y un solo grupo de nodos. Si un día quieres postes más finos, los cambias una vez.

**¿Y si el último poste no llega al final?** Con **Length**, los postes van cada 1.4 metros y el último puede quedarse antes. En `garden.blend` se cuenta cuántos caben, se redondea y se usa **Count**. Así siempre hay un poste en cada punta.

## La enredadera: el tallo y su orden

Una planta crece desde la raíz. Para que el shader lo sepa, cada punto de la curva guarda en qué parte del tallo está.

1. En la curva de la enredadera, crea un grupo nuevo. Suelta `store named attribute` y llámalo `Order`.
2. Añade `spline parameter` y lleva **Factor** a **Value**.
3. Suelta detrás `curve to mesh`. Añade `curve circle`, con **Resolution** `6` y **Radius** `0.035`.
4. Añade `map range`. Entra **Factor**, con **To Min** `1` y **To Max** `0.2`. Lleva el resultado a **Scale**.

![El tallo es grueso en la raíz y fino en la punta](../../assets/blender/clips/c30-vine.mp4)

| Parte del tallo | `Factor` | Grosor |
| --- | --- | --- |
| Raíz | 0 | Entero |
| Mitad | 0.5 | 0.6 |
| Punta | 1 | 0.2 |

**¿Por qué guardo el orden lo primero?** Porque todo lo que sale de la curva lo hereda. El tallo, las hojas y las flores reciben `Order` sin hacer nada más.

## Las hojas

1. Añade `curve to points` con **Length** `0.05`, e `instance on points` con la pieza **Leaf**.
2. Une el resultado con el tallo. Todas las hojas miran igual: falta girarlas.
3. Añade `rotate rotation` y elige **Local**. Entra **Rotation**, que viene de los puntos.
4. Añade un `random value` de tipo **Vector**. En **Min** pon `-0.5`, `-0.9` y `-pi`. En **Max**, `0.5`, `-0.25` y `pi`.
5. Llévalo a **Rotate By**, y el resultado, al **Rotation** de las copias.

![Las hojas salen alrededor del tallo](../../assets/blender/clips/c30-leaves.mp4)

**¿Qué hace cada número?** El tercero, de −π a π, da una vuelta alrededor del tallo: las hojas salen por todos los lados. El segundo las inclina hacia la punta, que es hacia donde crece la planta. El primero solo las ladea un poco.

**¿Por qué Local?** En **Global**, todas girarían respecto al mundo. En **Local**, cada hoja gira respecto a su trozo de tallo, aunque el tallo suba, baje o dé vueltas.

Las flores son iguales, con la pieza **Bloom** y una cada medio metro.

Para terminar, añade **Realize Instances** y mete `Order` en el azul de `Color`, como hiciste con `Number` en el capítulo anterior.

## Con shaders: el jardín que se hace solo

Todo lo que nace de una línea tiene un orden. Con ese número, el shader puede construir el jardín delante del jugador: las losas suben, la valla se levanta y la planta trepa.

| Quieres | Qué usa el shader |
| --- | --- |
| Losas y postes, uno tras otro | El orden y la altura |
| El tallo avanza | El orden: no dibuja lo que aún no ha salido |
| Cada hoja se abre | El orden y la `V`, que va del tallo a la punta |
| Las hojas nuevas son más claras | Cuánto hace que salieron |

La parte entera de la `U` dice qué es cada cosa: 0 hoja, 1 tallo, 2 flor, 3 madera, 4 losa, 5 piedra, 6 suelo, 7 corte y 8 hierba.

Exporta como `garden.glb` y crea `Jardin.cs`:

```csharp title="Jardin.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesJardin
{
    public float Camino;        // ui: 0..1 default 1
    public float Crecer;        // ui: 0..1 default 1
    public float Florecer;      // ui: 0..1 default 1
    public float Viento;        // ui: 0..1 default 0.4
    public float Brillo;        // ui: 0..1 default 0.3
    public vec4 ColorFlor;      // ui: color default 0.62,0.3,0.95
}

public class Jardin : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesJardin Ajustes;

    // Un metro en el visor: 2 / 12.012.
    protected const float Metro = 0.16650f;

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

    // 1. El turno: 0 si aún no le toca, 1 si ya ha terminado.
    // Todo empieza en orden y cada punto tarda lo mismo.
    protected static float Turno(float orden, float avance, float tarda)
    {
        return Saturar((avance * (1f + tarda) - orden) / tarda);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        float tipo = floor(vertice.Uv.X);
        float flexible = vertice.Color.X;
        float orden = vertice.Color.Z;
        vec3 centro = new vec3(-0.006f, -0.032f, 1.305f);
        vec3 q = Ejes(vertice.Position) / Metro + centro;
        vec3 n = Ejes(vertice.Normal);
        float t = Datos.Time;

        // 2. Las losas suben desde la tierra y la valla crece a lo alto, por turnos.
        float sale = Turno(orden, Ajustes.Camino, 0.25f);
        float salto = sale + 0.25f * sin(sale * 3.1416f) * sale;
        if (tipo > 3.5f && tipo < 4.5f) { q = q - new vec3(0f, 0f, (1f - salto) * 0.25f); }
        if (tipo > 2.5f && vertice.Uv.X < 3.7f) { q = new vec3(q.X, q.Y, q.Z * salto - (1f - sale) * 0.05f); }

        // 3. El tallo: la parte que acaba de salir es más fina.
        float grosor = Turno(orden, Ajustes.Crecer, 0.18f);
        if (tipo > 0.5f && tipo < 1.5f) { q = q - n * (0.03f * (1f - orden * 0.8f) * (1f - grosor)); }

        // 4. El viento mueve lo que cuelga y la hierba.
        float racha = Manchas(new vec3(q.X * 0.4f - t * 0.9f, q.Y * 0.4f, t * 0.15f));
        float fuerza = Ajustes.Viento * (0.3f + racha * 1.2f);
        float fase = q.X * 3f + q.Y * 2f + q.Z * 4f;
        float dobla = flexible * fuerza * 0.05f;
        q = q + new vec3(dobla * (1f + sin(t * 3f + fase)), dobla * sin(t * 2.3f + fase * 1.3f), dobla * 0.6f * sin(t * 4.1f + fase));

        vec3 r = (q - centro) * Metro;
        Vertice copia = vertice;
        copia.Position = new vec3(r.X, r.Z, -r.Y);
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float tipo = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float orden = pixel.Color.Z;
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(-0.006f, -0.032f, 1.305f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float grano = Manchas(q * 9f);
        float capa = Capas(q * 2.2f);

        vec3 color = new vec3(0f, 0f, 0f);
        vec3 propia = new vec3(0f, 0f, 0f);
        float pasa = 0f;

        if (tipo < 0.5f)
        {
            // 5. La hoja se abre desde su tallo: largo va de 0 en el tallo a 1 en la punta.
            // El archivo .glb guarda la V al revés, por eso se resta de 1.
            float largo = 1f - uv.Y;
            float abre = Turno(orden, Ajustes.Crecer, 0.12f);
            if (largo > abre * 1.02f - 0.01f) { discard(); }
            float nervio = smoothstep(0.05f, 0.01f, abs(uv.X - 0.5f)) * (1f - largo);
            vec3 nueva = new vec3(0.36f, 0.5f, 0.1f);
            vec3 hecha = new vec3(0.09f, 0.24f, 0.07f);
            float edad = smoothstep(0f, 0.35f, Ajustes.Crecer * 1.3f - orden);
            color = mix(nueva, hecha, edad * (0.6f + 0.4f * grano));
            color = color * (1f + 0.6f * nervio);
            pasa = 0.5f;
        }
        else if (tipo < 1.5f)
        {
            // 6. El tallo no existe más allá del punto al que ha llegado.
            if (Turno(orden, Ajustes.Crecer, 0.18f) < 0.02f) { discard(); }
            color = mix(new vec3(0.28f, 0.34f, 0.12f), new vec3(0.24f, 0.16f, 0.1f), smoothstep(0.5f, 0.1f, orden));
        }
        else if (tipo < 2.5f)
        {
            // 7. La flor se abre cuando la planta ya ha pasado por ahí.
            float abre = Turno(orden, min(Ajustes.Florecer, Ajustes.Crecer), 0.08f);
            if (uv.X > abre || abre < 0.02f) { discard(); }
            vec3 flor = Tres(Ajustes.ColorFlor);
            vec3 centro = new vec3(1f, 0.85f, 0.35f);
            color = mix(centro, flor, smoothstep(0.1f, 0.35f, uv.X));
            propia = color * (Ajustes.Brillo * (1.2f + 0.5f * sin(Datos.Time * 1.6f + orden * 30f)));
            pasa = 0.5f;
        }
        else if (tipo < 3.5f)
        {
            float veta = Capas(new vec3(q.X * 3f, q.Y * 3f, q.Z * 14f));
            color = mix(new vec3(0.2f, 0.13f, 0.08f), new vec3(0.5f, 0.37f, 0.25f), veta);
        }
        else if (tipo < 5.5f)
        {
            vec3 piedra = mix(new vec3(0.33f, 0.31f, 0.29f), new vec3(0.68f, 0.64f, 0.57f), capa);
            vec3 musgo = new vec3(0.16f, 0.24f, 0.06f);
            float verde = smoothstep(0.62f, 0.85f, capa + 0.35f * n.Z * smoothstep(0.5f, 0f, q.Z));
            color = mix(piedra, musgo, verde * 0.8f) * (0.85f + 0.3f * grano);
        }
        else if (tipo < 6.5f)
        {
            vec3 tierra = mix(new vec3(0.2f, 0.14f, 0.09f), new vec3(0.38f, 0.29f, 0.19f), grano);
            vec3 hierba = mix(new vec3(0.1f, 0.19f, 0.05f), new vec3(0.22f, 0.33f, 0.07f), capa);
            color = mix(hierba, tierra, smoothstep(0.35f, 0.65f, uv.X + (grano - 0.5f) * 0.5f));
        }
        else if (tipo < 7.5f)
        {
            color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), Capas(new vec3(q.X * 2f, q.Y * 2f, q.Z * 7f)));
        }
        else
        {
            vec3 hierba = mix(new vec3(0.1f, 0.19f, 0.05f), new vec3(0.22f, 0.33f, 0.07f), capa);
            color = hierba * (0.6f + 1.1f * pixel.Color.X);
            pasa = 0.4f;
        }

        // 8. La luz. Lo fino deja pasar parte de la que llega por detrás.
        vec3 sol = new vec3(1.6f, 1.4f, 1.05f);
        vec3 cielo = new vec3(0.42f, 0.55f, 0.72f);
        float abierto = pixel.Color.Y;
        float directa = Saturar(dot(n, luz) * (1f - pasa * 0.4f) + pasa * 0.4f);
        float detras = pow(max(dot(-luz, ojo), 0f), 2f);
        vec3 salida = color * (sol * (directa * abierto) + cielo * (0.2f + 0.45f * abierto)) + color * new vec3(1.5f, 1.3f, 0.6f) * (detras * pasa) + propia;
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | Convierte el avance en el turno de cada punto |
| 2 | Sube las losas y estira la valla, con un pequeño rebote |
| 3 | Hace más fina la punta que crece |
| 5 | Abre la hoja desde el tallo y oscurece la que ya tiene tiempo |
| 6 | Quita el tallo que aún no ha salido |
| 7 | Abre la flor y le da luz propia |

**¿Cómo funciona `Turno`?** Es la pieza que mueve todo el jardín. Le das el orden de un punto, cuánto ha avanzado el efecto y cuánto tarda cada pieza:

| Avance | Orden 0 | Orden 0.5 | Orden 1 |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0.25 | 1 | 0 | 0 |
| 0.5 | 1 | 0.5 | 0 |
| 1 | 1 | 1 | 1 |

La tabla está hecha con `tarda` en 0.25. La primera pieza ya ha terminado cuando la del medio aún no ha empezado.

**¿Por qué `avance * (1 + tarda)`?** Sin ese añadido, con el avance en 1 la última pieza empezaría justo entonces y nunca acabaría. Así le da tiempo.

**¿Por qué estirar la valla y no subirla?** El suelo tiene poco grosor y los postes saldrían por debajo. Al multiplicar la altura por `salto`, el poste va de cero a su tamaño sin salir del suelo.

![Tres momentos del jardín](../../assets/blender/generate-grow.jpg)

### Míralo

1. Elige **Jardin** y arrastra `garden.glb`.
2. Baja `Camino` y `Crecer` a 0. Quedan las columnas y la tierra.
3. Sube `Camino` despacio. Salen las losas y la valla, una pieza tras otra.
4. Sube `Crecer`. La enredadera trepa, y las hojas nuevas son más claras.
5. Baja `Florecer` a 0 y súbelo. Las flores se abren desde la raíz hasta la punta.
6. Sube `Brillo` a 1 y cambia `ColorFlor`.

![El camino se construye y la planta trepa](../../assets/blender/es/see-generate.mp4)

**¿Dónde lo usarías?** Un puente que aparece al resolver un acertijo, raíces que cierran una puerta o un camino que se dibuja hacia el siguiente objetivo.

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Los postes están tumbados | Usan **Rotation**, con la Z a lo largo de la curva | **Align Rotation to Vector** con `X` y **Tangent** |
| El travesaño sale negro o del revés | El corte gira al revés | **Flip Faces** después de **Curve to Mesh** |
| No sale nada | La curva está vacía o **Length** es mayor que ella | Baja **Length** |
| La planta crece desde la punta | La curva se dibujó al revés | En edición, **Switch Direction** |
| Las hojas aparecen antes que el tallo | `Order` se guardó después de separarse | Guárdalo justo después de **Group Input** |

## Retos

1. Haz una cadena: la pieza es un eslabón y cada uno gira 90 grados respecto al anterior.
2. Haz un raíl de tren con traviesas y dos raíles.
3. Que la valla desaparezca en orden contrario. Pista: `1f - orden`.
4. Que la planta crezca desde las dos puntas hacia el centro.

## Archivos

- [garden.blend](/assets/blender/files/garden.blend): las curvas, las piezas y los tres grupos de nodos.
- [garden.glb](/assets/blender/files/garden.glb): para el visor.

## Explícalo tú

Tienes que hacer un puente colgante. Di cuál es la línea, qué se repite, qué es continuo, qué números sacas al modificador y qué guardas para el shader.
