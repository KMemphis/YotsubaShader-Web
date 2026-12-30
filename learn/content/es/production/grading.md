---
title: "Corrección de color: el ánimo de la escena"
summary: Cambia el color de toda la imagen con cinco operaciones, guárdalas en una tabla y pasa de un ánimo a otro sin gastar más.
order: 18
---

**El problema:** la escena está bien iluminada, pero siempre se siente igual. En un juego, el mismo patio puede ser tranquilo, triste o peligroso. No quieres cambiar 60 luces, el cielo y todos los materiales cada vez.

![El mismo patio con cuatro ánimos distintos](../../assets/production/animos.jpg)

Las cuatro imágenes tienen la misma luz y los mismos modelos. Solo cambia el último pase.

**¿Qué necesito?** Una regla que reciba un color y devuelva otro. **¿Y para eso?** Decidir qué quieres cambiar y buscar la cuenta para cada cosa.

## De una palabra a una cuenta

Empieza con una palabra: *frío*. Después pregunta qué se ve en una imagen fría. Hay más azul, los colores son más grises y las sombras no son negras. Cada respuesta es una operación:

| Lo que quieres ver | Qué cambias | Operación |
| --- | --- | --- |
| Más azul o más naranja | El equilibrio entre rojo y azul | Temperatura |
| Sombras más oscuras y luces más claras | La distancia al gris medio | Contraste |
| Sombras de un color y luces de otro | Cada zona por separado | Tres zonas |
| Colores más vivos o más grises | La distancia al gris | Saturación |
| Un solo color que destaca | La saturación de ese tono | Realce |

Todas se hacen con cantidades de luz, antes de la curva que prepara el color para la pantalla.

### Temperatura

Multiplica el rojo por un número y divide el azul entre el mismo número. Con `0.5`, el rojo se multiplica por 1.41 y el azul se divide entre 1.41: la imagen es más cálida. Con `-0.5` ocurre lo contrario.

Al hacer esto también cambia la cantidad de luz. Por eso el código divide entre `Color.Brillo(balance)`: cambia el tono, y la luz se conserva.

### Contraste

**¿Desde dónde mides?** Desde 0.18, el gris medio que ya usaste en la exposición. Divide entre 0.18, eleva el resultado a una potencia y multiplica otra vez por 0.18. Con contraste 1.5:

| Luz | Dividida entre 0.18 | Elevada a 1.5 | Resultado |
| --- | --- | --- | --- |
| 0.045 | 0.25 | 0.125 | 0.0225, la mitad |
| 0.18 | 1 | 1 | 0.18, igual |
| 0.72 | 4 | 8 | 1.44, el doble |

Lo oscuro baja, lo claro sube y el centro se queda en su sitio.

### Tres zonas

Muchas películas usan sombras azules y luces naranjas. **¿Qué necesito?** Saber si un color es sombra, medio o luz. **¿Y para eso?** Contar a cuántos pasos está del gris medio. Un paso es el doble de luz, o la mitad.

| Luz | Pasos | Sombra | Medio | Luz alta |
| --- | --- | --- | --- | --- |
| 0.02 | -3.2 | 0.96 | 0.04 | 0 |
| 0.05 | -1.8 | 0.42 | 0.58 | 0 |
| 0.18 | 0 | 0 | 1 | 0 |
| 1 | 2.5 | 0 | 0.11 | 0.89 |

Los tres números siempre suman 1, así que no hay saltos entre una zona y otra. Cada zona multiplica la luz por su propio color.

![Las zonas del patio: azul para las sombras, gris para los medios y amarillo para las luces](../../assets/production/zonas.jpg)

### Saturación y un solo color

El gris de un color es su brillo repetido tres veces. `mix(gris, luz, 0)` es gris, con 1 no cambia nada y con 2 el color se aleja del gris el doble.

Para que destaque un solo color, compara direcciones. Resta a cada color su media: lo que queda dice hacia dónde se aleja del gris. Si esa dirección se parece a la del color elegido, el producto escalar está cerca de 1. Así puedes dejar el patio en gris y conservar el violeta del dragón.

## Guardarlo todo en una tabla

Las cinco operaciones usan potencias y logaritmos en cada pixel. Pero el resultado solo depende del color que entra: el mismo color da siempre la misma respuesta.

**¿Y si calculas las respuestas una sola vez?** Haces una lista de colores, calculas el resultado de cada uno y lo guardas en una imagen. Después, cada pixel solo busca su respuesta. Esa imagen se llama **tabla de color**, o LUT.

**¿Cuántos colores guardas?** Con 32 valores de rojo, 32 de verde y 32 de azul hay 32768. Los colores que caen entre dos valores se mezclan.

**¿Cómo guardas tres números en una imagen, que solo tiene ancho y alto?** Haces 32 cuadros. Dentro de cada cuadro, el rojo va a lo ancho y el verde a lo alto. El número del cuadro es el azul. En 8 columnas y 4 filas, la imagen mide 256 × 128.

![A la izquierda, la tabla sin cambios; a la derecha, la del ánimo frío](../../assets/production/tabla.jpg)

### La luz no termina en 1

La luz de un efecto puede valer 20. Si repartes 32 valores por igual entre 0 y 65, el primero después del 0 es 2.1: todas las sombras caerían en el mismo sitio.

**¿Cómo se reparte mejor?** Por pasos, porque así ve el ojo. Un logaritmo cuenta los pasos:

| Luz | Lugar en la tabla, de 0 a 31 |
| --- | --- |
| 0 | 0 |
| 0.002 | 2.1 |
| 0.18 | 13.5 |
| 1 | 18.5 |
| 10 | 25.4 |
| 65 | 31 |

`HaciaTabla` hace esta cuenta y `DesdeTabla` hace la contraria.

Crea `Grado.cs`, con las cinco operaciones:

```csharp title="Grado.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public static class Grado
{
    // Multiplica por un color sin cambiar cuánta luz hay.
    private static vec3 Tinte(vec3 color, float fuerza)
    {
        vec3 parejo = color / max(Color.Brillo(color), 0.001f);
        return mix(new vec3(1f), parejo, fuerza);
    }

    // Más de 0: cálido. Menos de 0: frío.
    public static vec3 Temperatura(vec3 luz, float cuanto)
    {
        vec3 balance = exp2(new vec3(cuanto, 0f, -cuanto));
        return luz * balance / Color.Brillo(balance);
    }

    // Aleja o acerca cada valor a 0.18, el gris medio. El gris medio no cambia.
    public static vec3 Contraste(vec3 luz, float cuanto)
    {
        return pow(max(luz, new vec3(0f)) / 0.18f, new vec3(cuanto)) * 0.18f;
    }

    // Cuánto pertenece este valor a las sombras, a los medios y a las luces. Suman 1.
    public static vec3 Zonas(vec3 luz)
    {
        float pasos = log2((Color.Brillo(luz) + 0.0001f) / 0.18f);
        float sombras = 1f - smoothstep(-3.5f, -0.5f, pasos);
        float luces = smoothstep(0.5f, 3f, pasos);
        return new vec3(sombras, 1f - sombras - luces, luces);
    }

    // Cada zona recibe su propio color.
    public static vec3 TresZonas(vec3 luz, vec3 sombras, vec3 medios, vec3 luces, float fuerza)
    {
        vec3 parte = Zonas(luz) * fuerza;
        return luz * Tinte(sombras, parte.X) * Tinte(medios, parte.Y) * Tinte(luces, parte.Z);
    }

    // 0 es gris, 1 no cambia nada y 2 separa el color del gris el doble.
    public static vec3 Saturacion(vec3 luz, float cuanto)
    {
        vec3 gris = new vec3(Color.Brillo(luz));
        return max(mix(gris, luz, cuanto), new vec3(0f));
    }

    // De 0 a 1: cuánto se parece el tono de esta luz al tono elegido.
    public static float Parecido(vec3 luz, vec3 elegido)
    {
        vec3 a = luz - (luz.X + luz.Y + luz.Z) / 3f;
        vec3 b = elegido - (elegido.X + elegido.Y + elegido.Z) / 3f;
        float igual = dot(a, b) / max(length(a) * length(b), 0.00001f);
        return smoothstep(0.6f, 0.95f, igual);
    }
}
```

Y `TablaDeColor.cs`, que las aplica a los 32768 colores:

```csharp title="TablaDeColor.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesTabla
{
    public float Pasos;          // ui: -4..4 step 0.1 default 0
    public float Temperatura;    // ui: -1..1 default 0
    public float Contraste;      // ui: 0.5..2 default 1
    public float Saturacion;     // ui: 0..2 default 1
    public vec4 Sombras;         // ui: color default 0.12,0.3,0.8
    public vec4 Medios;          // ui: color default 0.6,0.75,1
    public vec4 Luces;           // ui: color default 1,0.85,0.7
    public float Fuerza;         // ui: 0..1 default 0
    public vec4 Elegido;         // ui: color default 0.4,0.2,1
    public float Realce;         // ui: 0..3 default 1
}

// Lo que comparten el pase que escribe la tabla y el que la lee: 32 cuadros de 32 x 32 en 8 columnas y 4 filas.
public abstract class LienzoConTabla : Lienzo
{
    // De una cantidad de luz a un lugar de la tabla, de 0 a 1. Cada paso ocupa casi lo mismo.
    protected static vec3 HaciaTabla(vec3 luz)
    {
        return clamp((log2(luz + 0.002f) - log2(0.002f)) / 15f, new vec3(0f), new vec3(1f));
    }

    // Lo contrario: de un lugar de la tabla a una cantidad de luz.
    protected static vec3 DesdeTabla(vec3 lugar)
    {
        return (exp2(lugar * 15f) - 1f) * 0.002f;
    }
}

// Se dibuja en una imagen de 256 x 128: un pixel para cada uno de los 32768 colores.
public class TablaDeColor : LienzoConTabla
{
    [uniform, layout(0, 1)] protected AjustesTabla Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        // Qué pixel de la tabla es este: el rojo y el verde van dentro del cuadro, y el azul es el número del cuadro.
        vec2 p = floor(pixel.Uv * new vec2(256f, 128f));
        vec2 cuadro = floor(p / 32f);
        vec2 dentro = p - cuadro * 32f;
        vec3 luz = DesdeTabla(new vec3(dentro.X, dentro.Y, cuadro.Y * 8f + cuadro.X) / 31f);

        luz = Grado.Temperatura(luz * exp2(Ajustes.Pasos), Ajustes.Temperatura);
        luz = Grado.Contraste(luz, Ajustes.Contraste);
        luz = Grado.TresZonas(luz, Tres(Ajustes.Sombras), Tres(Ajustes.Medios), Tres(Ajustes.Luces), Ajustes.Fuerza);

        // El tono elegido puede tener su propia saturación.
        float parecido = Grado.Parecido(luz, Tres(Ajustes.Elegido));
        luz = Grado.Saturacion(luz, Ajustes.Saturacion * mix(1f, Ajustes.Realce, parecido));

        return new vec4(Color.CurvaTono(luz), 1f);
    }
}
```

## Leer la tabla

El rojo y el verde caen entre pixeles, y la tarjeta gráfica los mezcla sola. El azul cae entre dos cuadros: hay que leer los dos y mezclarlos tú.

| Azul en la tabla | Primer cuadro | Segundo cuadro | Mezcla |
| --- | --- | --- | --- |
| 13.5 | 13 | 14 | La mitad de cada uno |
| 18.25 | 18 | 19 | 75 % del primero |

## Cambiar de ánimo

Con dos tablas puedes pasar de una a otra: lees las dos y las mezclas con un número de 0 a 1. Eso es `Cambio`. En un juego, ese número puede ser la vida del jugador, la hora del día o el momento de un ataque.

## Los toques finales

El último pase hace cuatro cosas más. Todas son pequeñas:

- **Nitidez:** el pase TAA suaviza un poco la imagen. Aquí cada pixel se aleja de la media de sus cuatro vecinos. El resultado nunca sale de los colores que hay alrededor, así que no aparecen líneas claras en los bordes.
- **Esquinas:** reciben un poco menos de luz. La mirada va hacia el centro.
- **Grano:** un ruido muy débil que cambia en cada fotograma. Une las partes dibujadas con las partes lisas.
- **Bandas:** la pantalla solo tiene 256 niveles. En un cielo liso, el salto de un nivel al siguiente se ve como una línea. Un ruido de un solo nivel reparte ese salto y la línea desaparece.

Crea `ImagenConColor.cs`:

```csharp title="ImagenConColor.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesConColor
{
    public float Cambio;       // ui: 0..1 default 0
    public float Nitidez;      // ui: 0..1 default 0.3
    public float Esquinas;     // ui: 0..1 default 0.35
    public float Grano;        // ui: 0..1 default 0.15
    public int Comparar;       // ui: 0..1 default 0
    public int Vista;          // ui: 0..1 default 0
}

// Lo que hace cualquier imagen final: buscar cada color en la tabla y dar los últimos toques.
public abstract class ImagenGraduada : LienzoConTabla
{
    [layout(0, 2)] protected sampler2D Luz;
    [layout(0, 3)] protected sampler2D Tabla;
    [layout(0, 4)] protected sampler2D TablaNueva;

    // El lugar de este rojo y este verde dentro del cuadro de un azul.
    private static vec2 EnCuadro(vec3 p, float capa)
    {
        float fila = floor(capa / 8f);
        vec2 cuadro = new vec2(capa - fila * 8f, fila);
        return (cuadro * 32f + new vec2(p.X, p.Y) + 0.5f) / new vec2(256f, 128f);
    }

    // El azul cae entre dos cuadros: se leen los dos y se mezclan.
    protected vec3 Consultar(vec3 luz, float cambio)
    {
        vec3 p = HaciaTabla(luz) * 31f;
        float capa = min(floor(p.Z), 30f);
        vec2 abajo = EnCuadro(p, capa);
        vec2 arriba = EnCuadro(p, capa + 1f);
        float parte = p.Z - capa;
        vec3 una = Tres(textureLod(Tabla, abajo, 0f));
        vec3 siguiente = Tres(textureLod(Tabla, arriba, 0f));
        una = mix(una, siguiente, parte);
        vec3 otra = Tres(textureLod(TablaNueva, abajo, 0f));
        siguiente = Tres(textureLod(TablaNueva, arriba, 0f));
        otra = mix(otra, siguiente, parte);
        return mix(una, otra, cambio);
    }

    protected static float Azar(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

    // Se aleja de la media de los cuatro vecinos, sin salir de los colores que hay alrededor.
    protected vec3 Afilar(vec2 uv, float cuanto)
    {
        vec2 paso = new vec2(1f) / Datos.Resolution;
        vec3 centro = Tres(textureLod(Luz, uv, 0f));
        vec3 a = Tres(textureLod(Luz, uv + new vec2(paso.X, 0f), 0f));
        vec3 b = Tres(textureLod(Luz, uv - new vec2(paso.X, 0f), 0f));
        vec3 c = Tres(textureLod(Luz, uv + new vec2(0f, paso.Y), 0f));
        vec3 d = Tres(textureLod(Luz, uv - new vec2(0f, paso.Y), 0f));
        vec3 menor = min(centro, min(min(a, b), min(c, d)));
        vec3 mayor = max(centro, max(max(a, b), max(c, d)));
        return clamp(centro + (centro - (a + b + c + d) * 0.25f) * cuanto * 2f, menor, mayor);
    }

    // Las esquinas reciben menos luz.
    protected static vec3 Oscurecer(vec3 luz, vec2 uv, float cuanto)
    {
        vec2 p = uv * 2f - 1f;
        float borde = 1f + dot(p, p) * 0.5f * cuanto;
        return luz / (borde * borde);
    }

    // El grano cambia en cada fotograma y se nota más en los medios.
    // La pantalla solo tiene 256 niveles: un ruido de un nivel evita las bandas en el cielo.
    protected vec3 PonerGrano(vec3 color, vec2 uv, float cuanto)
    {
        vec2 punto = floor(uv * Datos.Resolution);
        float azar = Azar(punto + fract(Datos.Time) * 61f) - 0.5f;
        float medio = Color.Brillo(color);
        float nivel = (Azar(punto + 17f) - 0.5f) / 255f;
        return color + azar * cuanto * 0.25f * medio * (1f - medio) + nivel;
    }
}

// El último pase: cambia cada color por el que dice la tabla.
public class ImagenConColor : ImagenGraduada
{
    [uniform, layout(0, 1)] protected AjustesConColor Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec3 original = Tres(textureLod(Luz, pixel.Uv, 0f));
        if (Ajustes.Vista == 1)
        {
            // Azul: sombras. Gris: medios. Amarillo: luces.
            vec3 zona = Grado.Zonas(original);
            vec3 mapa = new vec3(0.08f, 0.2f, 0.9f) * zona.X + new vec3(0.35f) * zona.Y + new vec3(1f, 0.75f, 0.1f) * zona.Z;
            return new vec4(mapa, 1f);
        }

        vec3 luz = Oscurecer(Afilar(pixel.Uv, Ajustes.Nitidez), pixel.Uv, Ajustes.Esquinas);
        vec3 color = Consultar(luz, Ajustes.Cambio);
        if (Ajustes.Comparar == 1 && pixel.Uv.X < 0.5f)
        {
            color = Color.CurvaTono(original);
        }
        color = Color.APantalla(color);
        return new vec4(PonerGrano(color, pixel.Uv, Ajustes.Grano), 1f);
    }
}
```

## Míralo

1. Abre la escena del capítulo anterior y quita `ImagenFinal`.
2. Añade `TablaDeColor`. En `Resolution`, elige `256 × 128, for a color table`.
3. Añade `TablaDeColor` otra vez, con la misma resolución. Será el segundo ánimo.
4. Añade `ImagenConColor`. En `Textures`, elige `SumarLuz` en `Luz`, la primera tabla en `Tabla` y la segunda en `TablaNueva`.
5. Pon `Vista` en 1 para ver las zonas. Vuelve a 0.
6. Sube `Cambio` a 1 para ver la segunda tabla y selecciónala. Pon `Temperatura` en -0.35, `Contraste` en 1.15, `Saturacion` en 0.75 y `Fuerza` en 0.6.
7. En `ImagenConColor`, baja `Cambio` a 0 y súbelo otra vez a 1. El patio pasa de cálido a frío.
8. Pon `Comparar` en 1. A la izquierda está la imagen sin corregir.
9. En la segunda tabla, baja `Saturacion` a 0.1 y sube `Realce` a 3. Solo queda el violeta.

![Se añaden las dos tablas, se ajusta el ánimo y se pasa de uno a otro](../../assets/production/es/see-grading.mp4)

## Cuánto cuesta

| Pase | Tiempo |
| --- | --- |
| `TablaDeColor` | **0.01** ms cada una |
| `ImagenConColor` | **0.08** ms |

El tiempo de `ImagenConColor` no cambia si añades más operaciones: solo se calculan en los 32768 colores de la tabla. En un juego, la tabla se calcula una vez y se guarda. Solo la repites cuando cambias un ajuste.

## Cómo elegir los valores

- **Cambia una cosa cada vez.** Pon `Comparar` en 1 y mira los dos lados.
- **Protege la piel y los colores importantes.** Si el jugador reconoce una poción por su color, ese color no puede cambiar.
- **Revisa las sombras.** Con mucho contraste, un enemigo oscuro desaparece.
- **Mira la imagen en gris.** Si no se entiende sin color, el problema está en la luz.

| Ánimo | Temperatura | Contraste | Saturación | Zonas |
| --- | --- | --- | --- | --- |
| Tranquilo | 0.25 | 1.1 | 1.15 | Sombras rojizas, luces doradas |
| Frío | -0.35 | 1.15 | 0.75 | Sombras azules, luces crema |
| Recuerdo | 0 | 1.35 | 0.12 | Solo destaca un color |
| Poder | 0 | 1.3 | 1.3 | Sombras violetas, luces rosas |

## Retos

1. Haz una tabla para un personaje con poca vida: gris, con mucho contraste y con el rojo muy vivo.
2. Cambia `Cambio` según la distancia al centro de la pantalla. El centro tiene un ánimo y los bordes otro.
3. Escribe `Vista` 2: muestra la imagen en gris para revisar la luz.

## Explícalo tú

Explica por qué la tabla guarda los colores contando pasos y no en partes iguales.
