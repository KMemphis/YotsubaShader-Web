---
title: Terreno
summary: Una isla con montañas hecha con una fórmula, cuatro materiales que se colocan solos y uniones que siguen a las piedras.
order: 9
---

**El problema:** el dragón y el personaje llegaron en un archivo. Un mundo es demasiado grande para eso. Hacen falta montañas, valles y playas, y el suelo tiene que verse bien de cerca y de lejos.

En este capítulo vas a construir una isla entera con dos imágenes y ningún modelo. La usarás también en los capítulos siguientes: ahí llegarán el agua, el cielo y la lluvia.

![La isla del capítulo: playa, hierba, roca y nieve](../../assets/production/terreno.jpg)

Divide el problema en tres preguntas:

1. **¿Qué altura tiene cada lugar?** De ahí sale la forma.
2. **¿Qué material va en cada lugar?** De ahí sale el color.
3. **¿Cómo se unen dos materiales?** De ahí sale que parezca real.

## La altura de cada lugar

**¿Qué necesito?** Una función que reciba un lugar del plano y devuelva una altura.

**¿Y para eso?** Un ruido suave. Ya lo conoces: `Ruido.Capas` suma varios ruidos, cada uno más pequeño y más débil. Pero con esa suma salen colinas redondas, y una montaña tiene crestas afiladas.

**¿Y cómo consigo una cresta?** El ruido pasa por 0.5 muchas veces. Si haces que 0.5 sea el punto más alto, en cada uno de esos pasos aparece una línea alta. La cuenta es `1 - abs(numero * 2 - 1)`, y después el cuadrado para afilarla:

| `numero` | `1 - abs(numero * 2 - 1)` | Al cuadrado |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.25 | 0.5 | 0.25 |
| 0.5 | 1 | 1 |
| 0.75 | 0.5 | 0.25 |
| 1 | 0 | 0 |

### Detalle solo donde hace falta

Si sumas ocho capas iguales, toda la isla queda llena de piedras, también los valles. En una montaña real, la cima es áspera y el valle es liso, porque el agua lleva tierra hacia abajo y lo rellena.

**¿Qué necesito?** Que cada capa sepa si está en un lugar alto. **¿Y para eso?** Multiplicarla por la capa anterior. Es la variable `anterior`:

| Cresta de la capa anterior | `anterior` | Detalle que se añade |
| --- | --- | --- |
| 0.9, una cima | 1 | Todo |
| 0.3, una ladera | 0.48 | La mitad |
| 0.05, un valle | 0.08 | Casi nada |

![La isla con 1, 2, 4 y 8 capas](../../assets/production/capas.jpg)

Quedan tres detalles que la hacen parecer natural:

- **Torcer el lugar.** Antes de leer el ruido, el lugar se mueve un poco con otro ruido. Las crestas rectas se curvan.
- **Girar cada capa.** El ruido se hace con una cuadrícula. Con un giro en cada capa, esa cuadrícula deja de verse.
- **Una mancha grande.** Un ruido muy ancho decide dónde hay montañas y dónde llanura. Sin él, toda la isla sería montaña.

Crea `Relieve.cs`:

```csharp title="Relieve.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// La forma del terreno: para cada lugar del plano, una altura.
public static class Relieve
{
    // Un número suave entre 0 y 1: mezcla los números al azar de las cuatro esquinas de la celda.
    public static float Valor(vec2 p)
    {
        vec2 celda = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3f - 2f * f);

        float a = Ruido.Azar(new vec3(celda.X, 7f, celda.Y));
        float b = Ruido.Azar(new vec3(celda.X + 1f, 7f, celda.Y));
        float c = Ruido.Azar(new vec3(celda.X, 7f, celda.Y + 1f));
        float d = Ruido.Azar(new vec3(celda.X + 1f, 7f, celda.Y + 1f));
        return mix(mix(a, b, u.X), mix(c, d, u.X), u.Y);
    }

    // Convierte la mitad del número en una cresta: vale 1 en 0.5 y baja hacia los dos lados.
    public static float Cresta(float numero)
    {
        float c = 1f - abs(numero * 2f - 1f);
        return c * c;
    }

    // Cuánta tierra hay: 1 en el centro de la isla y 0 en el mar, con una costa irregular.
    public static float Isla(vec2 p, float semilla)
    {
        float costa = Valor(p * 2.3f + semilla) * 0.4f + Valor(p * 6.1f + semilla) * 0.16f;
        return 1f - smoothstep(0.55f, 1f, length(p) / 1.42f + costa * 0.6f);
    }

    // La altura de un lugar. Más capas dan más detalle.
    public static float Altura(vec2 lugar, int capas, float semilla)
    {
        // Mover el lugar con otro ruido tuerce las crestas.
        vec2 p = lugar * 2.1f + semilla;
        p = p + (new vec2(Valor(p * 1.7f), Valor(p * 1.7f + 31.7f)) - 0.5f) * 0.7f;

        float suma = 0f;
        float fuerza = 0.5f;
        float anterior = 1f;
        for (int i = 0; i < capas; i++)
        {
            float cresta = Cresta(Valor(p));
            // Cada capa se multiplica por la anterior: el detalle aparece en lo alto y el valle queda liso.
            suma += cresta * fuerza * anterior;
            anterior = clamp(cresta * 1.6f, 0f, 1f);
            fuerza *= 0.5f;
            // Girar el lugar en cada capa esconde la cuadrícula del ruido.
            p = new vec2(p.X * 1.6f - p.Y * 1.2f, p.X * 1.2f + p.Y * 1.6f) + 5.3f;
        }

        // Una mancha grande decide dónde hay montañas y dónde llanura.
        float montana = smoothstep(0.3f, 0.75f, Valor(lugar * 1.5f + semilla * 1.7f));
        float isla = Isla(lugar, semilla);
        return isla * (0.11f + suma * (0.14f + 0.86f * montana * isla)) - 0.06f;
    }
}
```

La función no guarda nada. Con el mismo lugar y la misma semilla devuelve siempre la misma altura. Por eso puedes llamarla desde el vértice, desde el pixel y desde la sombra, y los tres están de acuerdo.

## La malla y la normal

La malla se hace con el número del vértice, sin ningún modelo. Son 256 por 256 cuadros, con 6 vértices cada uno: **393 216** vértices. De cada número salen el cuadro y la esquina, y de ahí el lugar.

Falta la normal. **¿Qué necesito?** Saber hacia dónde se inclina el suelo. **¿Y para eso?** Medir la altura un poco a la izquierda y un poco a la derecha, y restar. Aquí la distancia entre las dos medidas es 0.006:

| Izquierda | Derecha | Resta | Normal |
| --- | --- | --- | --- |
| 0.1 | 0.1 | 0 | 0, 1, 0: hacia arriba |
| 0.1 | 0.106 | -0.006 | -0.71, 0.71, 0: 45° hacia la izquierda |
| 0.106 | 0.1 | 0.006 | 0.71, 0.71, 0: 45° hacia la derecha |

La normal se calcula en cada pixel, no en cada vértice. Así una piedra más pequeña que un cuadro de la malla también recibe su luz.

## Qué material va en cada lugar

Nadie pinta la isla. **La forma decide.** Piensa qué pasa en un lugar real:

| Material | Regla | Por qué |
| --- | --- | --- |
| Arena | Altura cerca de 0 | La dejan las olas |
| Nieve | Altura mayor que `LineaNieve` | Arriba hace más frío |
| Roca | Suelo muy inclinado | La tierra y la nieve se caen |
| Hierba | Todo lo demás | Necesita tierra y poca pendiente |

La inclinación sale de la normal, con `1 - n.Y`:

| Ángulo del suelo | `1 - n.Y` |
| --- | --- |
| 0° | 0 |
| 30° | 0.13 |
| 45° | 0.29 |
| 60° | 0.5 |
| 90°, una pared | 1 |

`Inclinacion` vale 0.3. Entonces la roca empieza cerca de los 45 grados.

Con números exactos, cada límite sería una línea recta. Un ruido pequeño, sumado antes de comparar, mueve ese límite y lo vuelve irregular.

![La altura, la inclinación, el material elegido y el resultado](../../assets/production/mapas.jpg)

## Cuatro materiales en dos imágenes

Descarga las dos imágenes:

- [ground-color.jpg](/assets/production/ground-color.jpg)
- [ground-relief.jpg](/assets/production/ground-relief.jpg)

La primera guarda el color de la hierba, la roca, la arena y la nieve, una al lado de otra. La segunda guarda su relieve: en el rojo y el verde está la normal, y en el azul está la altura. Se hicieron con fotos de Rob Tuytel, Dario Barresi y Rico Cilliers, publicadas en Poly Haven con licencia CC0: puedes usarlas en tus juegos.

**¿Por qué juntas?** Cada textura ocupa un lugar en el shader, y muchos motores solo dan 16. Cuatro materiales con tres imágenes cada uno serían 12. Así son 2.

Para leer un material hay que elegir su cuarta parte de la imagen. Y ahí aparece un problema: `texture` elige el nivel de la imagen con el cambio de la coordenada entre pixeles vecinos. Al repetir la imagen, la coordenada salta de 1 a 0, y en ese salto elegiría un nivel equivocado. Por eso lo calculas tú con `Nivel`, antes de repetir:

| Pixeles de la imagen en uno de la pantalla | `log2` | Nivel |
| --- | --- | --- |
| 1 | 0 | El original |
| 2 | 1 | La mitad |
| 4 | 2 | La cuarta parte |
| 8 | 3 | La octava parte |

### Esconder la repetición

Una imagen de suelo se repite muchas veces, y el ojo encuentra enseguida la misma piedra en cada copia.

**¿Qué necesito?** Que dos copias no se vean iguales. `SinRepetir` lee el material dos veces: una normal, y otra girada y con distinta medida. Una mancha grande elige entre las dos. Además, otro ruido muy ancho aclara unas zonas y oscurece otras.

## Unir dos materiales

La manera fácil de unir hierba y roca es mezclar los colores. El resultado es una zona borrosa, mitad verde y mitad gris, que no existe en ningún lugar.

Mira el suelo de un camino. La hierba llena los huecos, y las piedras altas quedan por encima. No hay mezcla: en cada punto **gana el más alto**.

`Gana` hace esa cuenta. A la altura de cada material le suma su peso, y compara:

| Peso de la roca | Alto de la roca | Alto de la hierba | Roca | Hierba | Se ve |
| --- | --- | --- | --- | --- | --- |
| 0.3 | 0.8 | 0.3 | 0.4 | 0.7 | Hierba |
| 0.5 | 0.8 | 0.3 | 0.8 | 0.3 | Roca |
| 0.5 | 0.2 | 0.6 | 0.2 | 0.6 | Hierba |
| 0.7 | 0.2 | 0.6 | 0.6 | 0.2 | Roca |

Con el mismo peso, 0.5, una piedra alta se ve y una grieta se llena de hierba. `Union` es la anchura del borde: con 1 vuelves a la mezcla borrosa.

![A la izquierda, colores mezclados. A la derecha, gana el más alto](../../assets/production/union.jpg)

Crea `Suelo.cs`. Hereda de `Material`, así que ya tiene las texturas y la luz de los primeros capítulos:

```csharp title="Suelo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Lo que se lee de un material del suelo.
public struct Capa
{
    public vec3 Color;
    public vec2 Bulto;
    public float Alto;
}

// Cuatro materiales guardados en dos imágenes: 0 hierba, 1 roca, 2 arena, 3 nieve.
public abstract class Suelo : Material
{
    // En qué parte de la imagen está ese material. El margen evita que se mezcle con el de al lado.
    private static vec2 EnLaImagen(int cual, vec2 uv)
    {
        vec2 dentro = fract(uv) * 0.875f + 0.0625f;
        return new vec2((dentro.X + (float)cual) * 0.25f, dentro.Y);
    }

    // Qué nivel de la imagen toca, según cuántos de sus pixeles caben en uno de la pantalla.
    protected static float Nivel(vec2 uv)
    {
        vec2 dx = dFdx(uv) * 896f;
        vec2 dy = dFdy(uv) * 896f;
        float cuantos = sqrt(max(length(dx) * length(dy), 0.0001f));
        return clamp(log2(cuantos), 0f, 5f);
    }

    protected Capa LeerCapa(int cual, vec2 uv, float nivel)
    {
        vec2 lugar = EnLaImagen(cual, uv);
        vec4 datos = textureLod(MapaNormal, lugar, nivel);

        Capa c;
        c.Color = Color.ALuz(Tres(textureLod(MapaColor, lugar, nivel)));
        c.Bulto = new vec2(datos.X, datos.Y) * 2f - 1f;
        // Las piedras pequeñas y claras sobresalen: el brillo añade detalle fino a la altura.
        c.Alto = Saturar(datos.Z * 0.6f + sqrt(Color.Brillo(c.Color)) * 0.8f);
        return c;
    }

    // Lee el material dos veces, con otra medida y otro giro, y elige con una mancha grande.
    protected Capa SinRepetir(int cual, vec2 uv, float nivel, float mancha)
    {
        Capa a = LeerCapa(cual, uv, nivel);
        if (mancha < 0.01f) { return a; }

        // Un giro de 37 grados y una medida de 0.62.
        vec2 otra = new vec2(uv.X * 0.495f - uv.Y * 0.373f, uv.X * 0.373f + uv.Y * 0.495f) + 0.37f;
        Capa b = LeerCapa(cual, otra, max(nivel - 0.69f, 0f));
        // El relieve de la segunda lectura también se gira.
        vec2 girado = new vec2(b.Bulto.X * 0.8f + b.Bulto.Y * 0.6f, b.Bulto.Y * 0.8f - b.Bulto.X * 0.6f);

        Capa c;
        c.Color = mix(a.Color, b.Color, mancha);
        c.Bulto = mix(a.Bulto, girado, mancha);
        c.Alto = mix(a.Alto, b.Alto, mancha);
        return c;
    }

    // Une dos materiales mirando su altura: el que sobresale tapa al otro.
    protected static float Gana(float peso, float altoNuevo, float altoViejo, float ancho)
    {
        float nuevo = altoNuevo + peso * 2f - 1f;
        float viejo = altoViejo + 1f - peso * 2f;
        return smoothstep(-ancho, ancho, nuevo - viejo);
    }

    protected static Capa Unir(Capa abajo, Capa arriba, float cuanto)
    {
        Capa c;
        c.Color = mix(abajo.Color, arriba.Color, cuanto);
        c.Bulto = mix(abajo.Bulto, arriba.Bulto, cuanto);
        c.Alto = mix(abajo.Alto, arriba.Alto, cuanto);
        return c;
    }

    // La luz del sol después de cruzar el aire. A media altura es blanca; baja, es más débil y más naranja.
    protected vec3 LuzDelSol()
    {
        float alto = HaciaLaLuz().Y;
        float camino = 1f / max(alto + 0.06f, 0.03f) - 2.34f;
        vec3 pasa = exp(new vec3(-0.04f, -0.1f, -0.22f) * camino);
        return Tres(Datos.LightColor) * pasa * smoothstep(-0.06f, 0.03f, alto);
    }
}
```

## La sombra de la montaña

Una montaña tapa el sol. En el tutorial experto guardaste la distancia de la luz en una imagen para saberlo. Aquí hay un camino más corto, porque **conoces la altura de cualquier lugar**.

**¿Qué necesito?** Saber si hay algo entre este punto y el sol. **¿Y para eso?** Avanzar hacia el sol paso a paso. En cada paso, compara la altura del camino con la altura del terreno:

| Altura del camino | Altura del terreno | Qué significa |
| --- | --- | --- |
| 0.4 | 0.2 | El camino pasa libre |
| 0.4 | 0.39 | Pasa rozando: sombra suave |
| 0.4 | 0.6 | El terreno tapa el sol: sombra |

Los pasos crecen con la distancia. Cerca hace falta precisión, y lejos basta con encontrar la montaña. Con 24 pasos llega a 0.94, casi un tercio de la isla.

## El shader completo

Falta juntarlo todo. `Paisaje.cs` tiene la malla, la elección de materiales y la luz. Es una clase abstracta, porque al final del capítulo vas a tener dos terrenos distintos que la heredan:

```csharp title="Paisaje.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesTerreno
{
    public float Altura;       // ui: 0..1.5 default 0.85
    public float Semilla;      // ui: 0..20 default 3
    public int Capas;          // ui: 1..8 default 8
    public float Repetir;      // ui: 1..12 default 8
    public float LineaNieve;   // ui: 0..1 default 0.3
    public float Inclinacion;  // ui: 0..1 default 0.3
    public float Union;        // ui: 0.02..1 default 0.2
    public float Variar;       // ui: 0..1 default 1
    public float Sol;          // ui: 0..10 default 5
    public int Vista;          // ui: 0..5 default 0
}

// El material que toca en un lugar del suelo.
public struct Zona
{
    public vec3 Color;
    public vec3 Normal;
    public float Rugosidad;
    public float Alto;
    public vec3 Marca;
}

// Lo que comparten todos los terrenos: la malla, los materiales y la luz.
public abstract class Paisaje : Suelo
{
    [uniform, layout(0, 1)] protected AjustesTerreno Ajustes;
    [layout(0, 7)] protected samplerCube Irradiancia;

    // La malla: 256 x 256 cuadros, cada uno con 6 vértices. El número del vértice dice su lugar.
    protected static vec2 LugarDe(int indice)
    {
        int cuadro = indice / 6;
        int esquina = indice % 6;
        float x = (float)(cuadro % 256);
        float z = (float)(cuadro / 256);
        if (esquina == 2 || esquina == 3 || esquina == 5) { x += 1f; }
        if (esquina == 1 || esquina == 4 || esquina == 5) { z += 1f; }
        return (new vec2(x, z) / 256f - 0.5f) * 3f;
    }

    protected Pixel Subir(vec2 lugar, float altura)
    {
        Vertice vertice;
        vertice.Position = new vec3(lugar.X, altura, lugar.Y);
        vertice.Normal = new vec3(0f, 1f, 0f);
        vertice.Uv = lugar;
        return Colocar(vertice);
    }

    // Elige los materiales según la altura y la inclinación.
    protected Zona Elegir(PixelIn pixel, vec3 n)
    {
        vec2 lugar = pixel.Uv;
        vec3 punto = pixel.Punto;
        vec2 uv = lugar * Ajustes.Repetir;
        float nivel = Nivel(uv);
        float nivelX = Nivel(new vec2(punto.Z, -punto.Y) * Ajustes.Repetir);
        float nivelZ = Nivel(new vec2(punto.X, -punto.Y) * Ajustes.Repetir);

        float inclinado = 1f - n.Y;

        // Dónde va cada material. Un ruido mueve los límites para que no sean líneas rectas.
        float ruido = Relieve.Valor(lugar * 9f) * 0.45f + Relieve.Valor(lugar * 37f) * 0.3f + Relieve.Valor(lugar * 140f) * 0.25f - 0.5f;
        float mancha = smoothstep(0.35f, 0.65f, Relieve.Valor(lugar * 5f + 3f)) * Ajustes.Variar;
        float arena = 1f - smoothstep(0f, 0.045f, punto.Y + ruido * 0.04f);
        float nieve = smoothstep(-0.09f, 0.09f, punto.Y - Ajustes.LineaNieve + ruido * 0.2f);
        nieve *= 1f - smoothstep(0.45f, 0.7f, inclinado);
        float roca = smoothstep(-0.16f, 0.16f, inclinado - Ajustes.Inclinacion + ruido * 0.3f) * (1f - nieve);

        // De abajo arriba: hierba, arena, roca y nieve.
        Capa suelo = SinRepetir(0, uv, nivel, mancha);
        // La hierba de la foto es amarilla: este color la lleva hacia el verde.
        suelo.Color = suelo.Color * new vec3(0.62f, 0.86f, 1.1f);
        vec3 marca = new vec3(0.1f, 0.5f, 0.08f);
        if (arena > 0f)
        {
            Capa capa = SinRepetir(2, uv, nivel, mancha);
            capa.Color = capa.Color * 1.7f;
            float gana = Gana(arena, capa.Alto, suelo.Alto, Ajustes.Union);
            suelo = Unir(suelo, capa, gana);
            marca = mix(marca, new vec3(0.9f, 0.7f, 0.25f), gana);
        }

        vec3 bulto = new vec3(suelo.Bulto.X, 0f, -suelo.Bulto.Y);
        if (roca > 0f)
        {
            // En una pared, la imagen se lee de lado. Cada lectura pesa según hacia dónde mira la normal.
            vec3 pesos = pow(abs(n), new vec3(4f));
            pesos = pesos / (pesos.X + pesos.Y + pesos.Z);
            Capa a = LeerCapa(1, new vec2(punto.Z, -punto.Y) * Ajustes.Repetir, nivelX);
            Capa b = LeerCapa(1, uv, nivel);
            Capa c = LeerCapa(1, new vec2(punto.X, -punto.Y) * Ajustes.Repetir, nivelZ);

            float alto = a.Alto * pesos.X + b.Alto * pesos.Y + c.Alto * pesos.Z;
            vec3 color = a.Color * pesos.X + b.Color * pesos.Y + c.Color * pesos.Z;
            vec3 bultoRoca = new vec3(0f, a.Bulto.Y, a.Bulto.X) * pesos.X + new vec3(b.Bulto.X, 0f, -b.Bulto.Y) * pesos.Y + new vec3(c.Bulto.X, c.Bulto.Y, 0f) * pesos.Z;

            float gana = Gana(roca, alto, suelo.Alto, Ajustes.Union);
            // La roca pierde un poco de color para que no compita con la hierba.
            vec3 piedra = mix(new vec3(Color.Brillo(color)), color, 0.45f) * 1.2f;
            suelo.Color = mix(suelo.Color, piedra, gana);
            suelo.Alto = mix(suelo.Alto, alto, gana);
            bulto = mix(bulto, bultoRoca, gana);
            marca = mix(marca, new vec3(0.35f, 0.3f, 0.3f), gana);
        }

        float rugosidad = 0.9f;
        if (nieve > 0f)
        {
            Capa capa = SinRepetir(3, uv, nivel, mancha);
            float gana = Gana(nieve, capa.Alto, suelo.Alto, Ajustes.Union);
            suelo.Color = mix(suelo.Color, capa.Color * 0.6f + 0.55f, gana);
            bulto = mix(bulto, new vec3(capa.Bulto.X, 0f, -capa.Bulto.Y) * 0.5f, gana);
            rugosidad = mix(rugosidad, 0.55f, gana);
            marca = mix(marca, new vec3(0.95f, 0.97f, 1f), gana);
        }

        Zona z;
        // Manchas grandes, más claras y más oscuras: de lejos esconden la repetición.
        z.Color = suelo.Color * mix(1f, 0.75f + 0.5f * Relieve.Valor(lugar * 3.1f + 11f), Ajustes.Variar);
        z.Normal = normalize(n + bulto * 0.8f);
        z.Rugosidad = rugosidad;
        z.Alto = suelo.Alto;
        z.Marca = marca;
        return z;
    }

    // Calcula la luz: la que llega del cielo y la que llega del sol.
    protected vec4 Iluminar(Zona z, vec3 punto, vec3 n, float sombra)
    {
        Superficie s;
        s.Color = z.Color;
        s.Normal = z.Normal;
        s.Rugosidad = Calmar(z.Normal, z.Rugosidad);
        s.Metal = 0f;

        vec3 l = HaciaLaLuz();
        // Las grietas del material reciben menos luz del cielo.
        float abierto = 0.55f + 0.45f * z.Alto;
        vec3 cielo = Tres(textureLod(Irradiancia, s.Normal, 0f)) * s.Color * abierto;
        vec3 directa = Directa(s, l, HaciaLaCamara(punto), LuzDelSol() * Ajustes.Sol, 0f) * sombra;

        if (Ajustes.Vista == 1) { return new vec4(new vec3(Saturar(punto.Y * 1.6f + 0.06f)), 1f); }
        if (Ajustes.Vista == 2) { return new vec4(n * 0.5f + 0.5f, 1f); }
        if (Ajustes.Vista == 3) { return new vec4(new vec3(1f - n.Y), 1f); }
        if (Ajustes.Vista == 4) { return new vec4(z.Marca, 1f); }
        if (Ajustes.Vista == 5) { return new vec4(new vec3(sombra), 1f); }
        // El cuarto número está libre: guarda la distancia a la cámara.
        return new vec4(cielo + directa, distance(punto, Tres(Datos.CameraPosition)));
    }

    // La normal y la sombra las trae cada terreno.
    protected vec4 Pintar(PixelIn pixel, vec3 n, float sombra)
    {
        return Iluminar(Elegir(pixel, n), pixel.Punto, n, sombra);
    }
}
```

La roca se lee desde tres lados, con la proyección triplanar del tutorial experto. Una pared vista desde arriba es muy estrecha, y la imagen se estiraría hacia abajo.

Los `if` evitan trabajo. Un pixel de playa no lee la roca ni la nieve.

`Terreno.cs` hereda todo eso y añade lo que depende de la fórmula: la altura, la normal y la sombra.

```csharp title="Terreno.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Una isla con montañas. La forma sale de una fórmula y los materiales salen de la forma.
public class Terreno : Paisaje
{
    protected float AlturaEn(vec2 lugar, int capas)
    {
        return Relieve.Altura(lugar, capas < Ajustes.Capas ? capas : Ajustes.Capas, Ajustes.Semilla) * Ajustes.Altura;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int indice)
    {
        vec2 lugar = LugarDe(indice);
        return Subir(lugar, AlturaEn(lugar, 7));
    }

    // Mide la altura a los dos lados. Si sube hacia la derecha, la normal se inclina hacia la izquierda.
    protected vec3 NormalEn(vec2 p)
    {
        float e = 0.003f;
        float x = AlturaEn(p - new vec2(e, 0f), 8) - AlturaEn(p + new vec2(e, 0f), 8);
        float z = AlturaEn(p - new vec2(0f, e), 8) - AlturaEn(p + new vec2(0f, e), 8);
        return normalize(new vec3(x, 2f * e, z));
    }

    // Avanza hacia la luz paso a paso. Si el terreno sube por encima del camino, hay sombra.
    protected float SombraDeMontana(vec2 lugar, vec3 l)
    {
        float inicio = AlturaEn(lugar, 4) + 0.004f;
        float libre = 1f;
        float t = 0.015f;
        for (int i = 0; i < 24; i++)
        {
            vec2 q = lugar + new vec2(l.X, l.Z) * t;
            float hueco = inicio + l.Y * t - AlturaEn(q, 4);
            libre = min(libre, hueco * 14f / t + 0.5f);
            t += 0.012f + t * 0.09f;
        }
        return smoothstep(0f, 1f, libre);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // Debajo del mar no se dibuja nada.
        if (pixel.Punto.Y < -0.035f) { discard(); }
        return Pintar(pixel, NormalEn(pixel.Uv), SombraDeMontana(pixel.Uv, HaciaLaLuz()));
    }
}
```

## Míralo

1. Elige `Cielo` y abre `atardecer.hdr` en el menú del sol, igual que en el capítulo 3. Quita la marca de **Show it behind the model**.
2. Añade `Terreno` con **+** y ábrelo en la lista de pases. En la sección `Drawing`, escribe `393216` en `Vertices` y pon `Draws on` en **The same scene, with its depth**.
3. En `Textures`, elige `ground-color.jpg` en `MapaColor` y `ground-relief.jpg` en `MapaNormal`. Añade `ImagenFinal`.
4. En `LightDirection`, escribe 0.75, 0.32 y 0.3: un sol bajo hace sombras largas.
5. Mueve `Capas` de 1 a 8 y mira cómo aparece el detalle. Después mueve `Semilla`: cada número es otra isla.
6. Baja `LineaNieve` y sube `Inclinacion`. Los materiales cambian de lugar sin que nadie los pinte.
7. Cambia `Vista`: 1 es la altura, 2 la normal, 3 la inclinación, 4 el material y 5 la sombra.

![La isla crece capa por capa y los materiales siguen a la forma](../../assets/production/es/see-terrain.mp4)

## Cuánto cuesta

El Shader Viewer escribe los milisegundos al lado de cada pase. En el equipo donde se hizo este tutorial, `Terreno` tarda unos **13**. Un juego a 60 imágenes por segundo tiene 16.6 para todo, así que es demasiado.

¿Dónde se va el tiempo? Casi todo el trabajo es leer ruido. Cuenta las lecturas de un pixel:

| Parte | Alturas | Lecturas de ruido |
| --- | --- | --- |
| Normal | 4, con 8 capas | 52 |
| Sombra | 25, con 4 capas | 225 |
| Límites y manchas | — | 5 |
| **Total** | 29 | **282** |

La sombra es la parte más cara. Pregunta la altura 25 veces, y cada vez se calcula desde cero.

## Guárdalo una vez

**¿Qué necesito?** Preguntar la altura sin calcularla. **¿Y para eso?** Tenerla escrita en una imagen: el *mapa de alturas*.

La isla no cambia mientras juegas. Entonces un pase la calcula una vez y guarda cuatro números en cada pixel: la altura y la normal. Después, cada pregunta es una sola lectura de la imagen.

Crea `MapaAltura.cs`. `TerrenoGuardado` hereda de `Paisaje`, igual que `Terreno`, y solo cambia de dónde salen los datos:

```csharp title="MapaAltura.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesMapa
{
    public float Altura;       // ui: 0..1.5 default 0.85
    public float Semilla;      // ui: 0..20 default 3
    public int Capas;          // ui: 1..8 default 8
}

// Calcula la isla una vez y la guarda en una imagen: la altura en X y la normal en Y, Z y W.
public class GuardarAltura : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesMapa Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float AlturaEn(vec2 lugar)
    {
        return Relieve.Altura(lugar, Ajustes.Capas, Ajustes.Semilla) * Ajustes.Altura;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 p = (pixel.Uv - 0.5f) * 3f;
        float e = 0.003f;
        float x = AlturaEn(p - new vec2(e, 0f)) - AlturaEn(p + new vec2(e, 0f));
        float z = AlturaEn(p - new vec2(0f, e)) - AlturaEn(p + new vec2(0f, e));
        return new vec4(AlturaEn(p), normalize(new vec3(x, 2f * e, z)));
    }
}

// Lo que comparten los terrenos que leen la altura en vez de calcularla.
public abstract class PaisajeGuardado : Paisaje
{
    [layout(0, 6)] protected sampler2D MapaAltura;

    // La isla mide 3 y la imagen va de 0 a 1.
    protected vec4 Leer(vec2 lugar)
    {
        vec4 datos = textureLod(MapaAltura, lugar / 3f + 0.5f, 0f);
        return new vec4(Tres(datos), datos.W);
    }

    protected float SombraGuardada(vec2 lugar, float altura, vec3 l)
    {
        float libre = 1f;
        float t = 0.015f;
        for (int i = 0; i < 24; i++)
        {
            float hueco = altura + 0.004f + l.Y * t - Leer(lugar + new vec2(l.X, l.Z) * t).X;
            libre = min(libre, hueco * 14f / t + 0.5f);
            t += 0.012f + t * 0.09f;
        }
        return smoothstep(0f, 1f, libre);
    }
}

// El mismo terreno, con la altura guardada.
public class TerrenoGuardado : PaisajeGuardado
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int indice)
    {
        vec2 lugar = LugarDe(indice);
        return Subir(lugar, Leer(lugar).X);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        if (pixel.Punto.Y < -0.035f) { discard(); }
        vec4 datos = Leer(pixel.Uv);
        return Pintar(pixel, normalize(new vec3(datos.Y, datos.Z, datos.W)), SombraGuardada(pixel.Uv, datos.X, HaciaLaLuz()));
    }
}
```

1. Elige `GuardarAltura`. Verás la isla desde arriba: son los números guardados, vistos como colores.
2. Añade `Cielo` y abre `atardecer.hdr`, igual que antes.
3. Añade `TerrenoGuardado`. Repite los valores de `Drawing` y de `LightDirection`, y las imágenes de `Textures`.
4. En `MapaAltura`, elige el pase 1, `GuardarAltura`. Añade `ImagenFinal`.
5. Compara los milisegundos con los de antes.

![La misma isla, leída de una imagen](../../assets/production/es/see-stored.mp4)

| Pase | Milisegundos | Cuándo se hace en un juego |
| --- | --- | --- |
| `Terreno` | Unos 13 | En cada imagen |
| `GuardarAltura` | Entre 2 y 7 | Una vez, al cargar |
| `TerrenoGuardado` | Unos 3 | En cada imagen |

Los números cambian con el equipo, y la diferencia se mantiene: la isla se ve igual y cuesta **cuatro veces menos**. Usa `Terreno` para buscar la forma, porque cada cambio se ve al momento. Usa `TerrenoGuardado` en el juego.

La malla también se cuida. Un cuadro que está lejos ocupa menos de un pixel, y dibujarlo no sirve de nada. Los motores usan varias mallas: cerca de la cámara con cuadros pequeños, y más lejos con cuadros del doble, del cuádruple y así.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Altura con una fórmula | Para diseñar, mundos grandes, islas al azar, fondos | En un nivel donde cada piedra importa: ahí decide una persona |
| Materiales por altura e inclinación | Para llenar todo el terreno al empezar | En caminos y plazas: píntalos encima |
| Gana el más alto | Piedra, tierra, nieve, hojas | Entre dos materiales lisos, que no tienen piedras |
| Sombra paso a paso | Montañas y colinas | En cuevas: una altura por lugar no puede guardar un techo |

## Retos

1. Añade musgo: hierba oscura en la roca que mira hacia el lado contrario al sol.
2. Haz una isla volcánica. ¿Qué tienes que restar en el centro para que aparezca un cráter?
3. Haz que la línea de nieve baje poco a poco con `Time`, como al llegar el invierno.

## Explícalo tú

Explica por qué al multiplicar cada capa por la anterior quedan lisos los valles, y qué pasaría en la isla sin esa multiplicación.
