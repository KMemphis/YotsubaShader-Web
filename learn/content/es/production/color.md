---
title: Luz sin límite
summary: Una pantalla solo muestra valores hasta 1, pero la luz de un efecto puede valer 24. Aprende a convertir una en otra sin perder el color.
order: 1
---

**El problema:** quieres grietas de fuego naranja que brillen mucho. Subes la intensidad, y en lugar de un naranja más fuerte aparece **amarillo**. Si la subes más, aparece blanco. El color que elegiste se pierde justo donde más importa.

## Por qué se pierde el color

Un color son tres números. El naranja de este capítulo es `(1, 0.16, 0.02)`: mucho rojo, un poco de verde y casi nada de azul. Lo que hace que sea naranja es **la proporción** entre los tres.

Multiplícalo por 24:

| | Rojo | Verde | Azul |
| --- | --- | --- | --- |
| El color | 1 | 0.16 | 0.02 |
| Por 24 | 24 | 3.84 | 0.48 |
| Lo que cabe en la pantalla | **1** | **1** | 0.48 |

La pantalla no puede mostrar más de 1. El rojo y el verde se quedan los dos en 1, y rojo con verde da amarillo. La luz era correcta. El error está en **el último paso**, el que la convierte en un color de pantalla.

## La idea

**¿Qué necesito?** Que un valor de 24 quepa entre 0 y 1 sin perder su proporción.

**¿Y para eso?** Una función que reciba cualquier cantidad de luz y devuelva un número entre 0 y 1. Se llama **tone mapping**, y también *curva de tono*.

**¿Y para eso?** Que la luz llegue entera hasta ese paso. Si un pase anterior ya la cortó en 1, no queda nada que convertir.

Así aparece la regla de todo este tutorial:

> Todos los pases trabajan con **luz**. Solo el último pase trabaja con **color de pantalla**.

A una imagen que guarda valores mayores que 1 se le llama **HDR**. El Shader Viewer ya guarda así el resultado de cada pase, con 16 bits por canal.

## Luz y color de pantalla no son lo mismo

Una pantalla no interpreta 0.5 como la mitad de la luz. El número guardado en una imagen y la luz que sale están unidos por una potencia:

| Número de la imagen | Luz real: ⟦pow⟧(x, 2.2) |
| --- | --- |
| 0.25 | 0.05 |
| 0.5 | 0.22 |
| 0.75 | 0.53 |
| 1 | 1 |

¿Por qué importa? Porque la luz se suma. Dos lámparas iguales dan el doble de luz. Si sumas los números de la imagen, el resultado es falso:

| Sumar dos grises de 0.5 | Cuenta | Resultado |
| --- | --- | --- |
| Mal: se suman los números | 0.5 + 0.5 | 1, blanco |
| Bien: se suma la luz | 0.22 + 0.22 = 0.44, y ⟦pow⟧(0.44, 1 / 2.2) | 0.69, gris claro |

El orden correcto tiene tres pasos: la textura de color pasa a luz, se hacen todas las cuentas, y al final la luz pasa a la pantalla. Las normales, la rugosidad y el metal **no** se convierten, porque no son colores: son datos.

## Tres curvas

### Curva 1: dividir

`luz / (luz + 1)` nunca llega a 1. Con luz 1 da 0.5, y con luz 24 da 0.96. Es muy fácil, pero trata cada canal por separado:

| | Rojo | Verde | Azul |
| --- | --- | --- | --- |
| Luz | 24 | 3.84 | 0.48 |
| Curva 1 | 0.96 | 0.79 | 0.32 |

El verde ha pasado de ser la sexta parte del rojo a ser casi igual. Sigue saliendo amarillo.

### Curva 2: contraste

Es la que usaste en los tutoriales anteriores. Oscurece las sombras y aclara el centro, y la imagen gana fuerza. También trata cada canal por separado, así que cambia el tono de los colores muy intensos.

### Curva 3: conservar el tono

**¿Qué necesito?** Que la proporción no cambie. **¿Y para eso?** Comprimir un solo número y multiplicar los tres canales por lo mismo. Ese número es el canal mayor.

1. Si el mayor es menor que 0.6, no se toca nada.
2. Si es mayor, lo que sobra se comprime entre 0.6 y 1.
3. Los tres canales se multiplican por `nuevo / mayor`. La proporción queda igual.

Falta un detalle. Una luz muy intensa se ve blanca en el centro, y sin ese blanco se ve plana. Por eso la curva mezcla un poco de blanco, y más cuanto más sobra:

| | Rojo | Verde | Azul | Se ve |
| --- | --- | --- | --- | --- |
| Luz | 24 | 3.84 | 0.48 | |
| Solo proporción | 0.99 | 0.16 | 0.02 | Naranja plano |
| Con un 37 % de blanco | 0.99 | 0.46 | 0.38 | Naranja que brilla |

![Sin curva, con la curva 1 y con la curva 3](../../assets/production/curvas.jpg)

## El código

Crea `Color.cs`, con las conversiones y las tres curvas:

```csharp title="Color.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public static class Color
{
    // El color guardado en una imagen pasa a cantidad de luz.
    public static vec3 ALuz(vec3 color)
    {
        return pow(color, new vec3(2.2f));
    }

    // La cantidad de luz pasa al número que espera la pantalla.
    public static vec3 APantalla(vec3 luz)
    {
        return pow(clamp(luz, new vec3(0f), new vec3(1f)), new vec3(1f / 2.2f));
    }

    // Cuánta luz ve el ojo: el verde cuenta mucho y el azul muy poco.
    public static float Brillo(vec3 luz)
    {
        return dot(luz, new vec3(0.2126f, 0.7152f, 0.0722f));
    }

    // Curva 1: divide la luz entre ella misma más 1. Nunca llega a 1.
    public static vec3 CurvaSimple(vec3 luz)
    {
        return luz / (luz + 1f);
    }

    // Curva 2: con contraste. Aprieta los oscuros y los claros, y deja el centro casi recto.
    public static vec3 CurvaContraste(vec3 luz)
    {
        return luz * (luz * 2.51f + 0.03f) / (luz * (luz * 2.43f + 0.59f) + 0.14f);
    }

    // Curva 3: conserva el tono. Comprime solo el canal mayor y quita saturación al acercarse al blanco.
    public static vec3 CurvaTono(vec3 luz)
    {
        float mayor = max(luz.X, max(luz.Y, luz.Z));
        if (mayor < 0.6f) { return luz; }

        float sobra = mayor - 0.6f;
        float nuevo = 0.6f + 0.4f * sobra / (sobra + 0.4f);
        float haciaBlanco = 1f - 1f / (0.025f * (mayor - nuevo) + 1f);
        return mix(luz * (nuevo / mayor), new vec3(nuevo), haciaBlanco);
    }
}
```

Ahora un shader que da mucha luz. `Brasas` pone grietas de energía sobre un modelo oscuro:

```csharp title="Brasas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesBrasas
{
    public vec4 ColorEnergia;     // ui: color default 1,0.16,0.02
    public float Intensidad;      // ui: 0..60 default 24
    public float Cantidad;        // ui: 0..1 default 0.7
}

// Un modelo oscuro con grietas que dan mucha luz. La salida es luz, no color de pantalla.
public class Brasas : Escena
{
    [uniform, layout(0, 1)] protected AjustesBrasas Ajustes;
    [layout(0, 2)] protected sampler2D MapaColor;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 piel = Color.ALuz(Tres(texture(MapaColor, pixel.Uv)));

        // Luz normal de la escena: valores entre 0 y 1.
        float luz = max(dot(n, HaciaLaLuz()), 0f) * 0.55f + 0.05f;
        vec3 color = piel * piel * luz;

        // Las grietas: los lugares donde una capa de ruido pasa por 0.5. Una grande y otra pequeña.
        vec3 p = pixel.Punto * 4f + new vec3(0f, -Datos.Time * 0.1f, 0f);
        float grande = abs(Ruido.Capas(p, 4) - 0.5f);
        float pequena = abs(Ruido.Capas(p * 2.7f + 7.7f, 3) - 0.5f);
        float grieta = exp(-grande * 55f) + exp(-pequena * 70f) * 0.35f * exp(-grande * 14f);

        // Más energía abajo, y una onda que sube por el cuerpo.
        float zona = smoothstep(Ajustes.Cantidad + 0.35f, Ajustes.Cantidad - 0.55f, pixel.Punto.Y * 0.6f + 0.35f);
        float onda = 0.55f + 0.45f * sin(Datos.Time * 2f - pixel.Punto.Y * 4f);

        // Aquí la luz pasa de 1: 24 significa 24 veces más que un blanco normal.
        float borde = pow(1f - Saturar(dot(n, v)), 5f);
        float energia = (grieta * zona * (0.4f + onda) + borde * 0.08f) * Ajustes.Intensidad;
        color += Tres(Ajustes.ColorEnergia) * energia;

        return new vec4(color, 1f);
    }
}
```

Las grietas salen de una sola idea: una capa de ruido da números entre 0 y 1, y los lugares donde vale justo 0.5 forman líneas. `abs(ruido - 0.5f)` es la distancia a esa línea, y `exp` la convierte en un brillo que se apaga a los lados.

Observa la última línea: devuelve la luz tal como es. `Brasas` no sabe nada de la pantalla.

## El último pase

`ImagenFinal` recibe la luz y hace dos cosas: decide cuánta luz entra y aplica la curva.

La cantidad que entra se llama **exposición**. Se cuenta en pasos, y cada paso duplica la luz: `exp2(1)` es 2, `exp2(2)` es 4 y `exp2(-1)` es la mitad.

```csharp title="ImagenFinal.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct PixelFinal
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;
    [location(1)] public float Medida;
}

public struct PixelFinalIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public float Medida;
}

public struct AjustesFinal
{
    public float Pasos;        // ui: -4..4 step 0.1 default 0
    public float Automatica;   // ui: 0..1 default 0
    public int Curva;          // ui: 0..3 default 3
    public int Vista;          // ui: 0..1 default 0
}

// El último pase: elige cuánta luz entra y convierte la luz en color de pantalla.
public class ImagenFinal : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesFinal Ajustes;
    [layout(0, 2)] protected sampler2D Luz;

    // Se ejecuta 3 veces por imagen. Aquí se mide la luz media con 64 lecturas del centro.
    [ShaderStage(Stage.Vertex)]
    public PixelFinal Vertex([gl_VertexIndex] int indice)
    {
        PixelLienzo esquina = Cubrir(indice);

        float suma = 0f;
        for (int i = 0; i < 64; i++)
        {
            vec2 lugar = (new vec2((float)(i % 8), (float)(i / 8)) + 0.5f) / 8f * 0.6f + 0.2f;
            suma += log2(Color.Brillo(Tres(textureLod(Luz, lugar, 0f))) + 0.001f);
        }

        PixelFinal o;
        o.Pantalla = esquina.Pantalla;
        o.Uv = esquina.Uv;
        o.Medida = suma / 64f;
        return o;
    }

    private vec3 Aplicar(vec3 luz)
    {
        if (Ajustes.Curva == 1) { return Color.CurvaSimple(luz); }
        if (Ajustes.Curva == 2) { return Color.CurvaContraste(luz); }
        if (Ajustes.Curva == 3) { return Color.CurvaTono(luz); }
        return luz;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelFinalIn pixel)
    {
        vec3 luz = Tres(textureLod(Luz, pixel.Uv, 0f));

        // Cada paso duplica la luz. La medida automática busca que la media quede en 0.18.
        float automatica = clamp(log2(0.18f) - pixel.Medida, -4f, 4f) * Ajustes.Automatica;
        luz = luz * exp2(Ajustes.Pasos + automatica);

        if (Ajustes.Vista == 1)
        {
            // Azul: cabe en la pantalla. Amarillo a rojo: pasa de 1.
            float m = max(luz.X, max(luz.Y, luz.Z));
            vec3 mapa = m < 1f ? mix(new vec3(0.01f, 0.02f, 0.08f), new vec3(0.1f, 0.35f, 1f), m) : mix(new vec3(1f, 0.85f, 0.1f), new vec3(1f, 0.05f, 0.05f), clamp(log2(m) / 5f, 0f, 1f));
            return new vec4(mapa, 1f);
        }

        return new vec4(Color.APantalla(Aplicar(luz)), 1f);
    }
}
```

### Una medida casi gratis

Con `Automatica` en 1, el shader mide la luz de la imagen y elige la exposición solo. Es lo que necesita un juego cuando sales de una cueva al sol.

¿Dónde se mide? Hacerlo en `Fragment` significa repetir 64 lecturas en cada pixel: en una pantalla de 1920 × 1080 son 132 millones. Pero la medida es **igual para toda la imagen**. El método `Vertex` se ejecuta solo 3 veces, así que ahí son 192 lecturas. El resultado viaja a los pixeles como cualquier otro dato.

> Si un cálculo da lo mismo en todos los pixeles, no lo hagas en cada pixel.

La media se hace con ⟦log2⟧ de cada valor. Con una media normal, un solo punto de luz 1000 cambiaría el resultado de toda la imagen. Con ⟦log2⟧, ese 1000 cuenta como 10.

## Míralo

1. Elige `Brasas` y arrastra `dragon.glb`.
2. Pulsa **+** y añade `ImagenFinal`.
3. Pon `Curva` en 0 y mira las grietas. Después prueba 1, 2 y 3.
4. Pon `Vista` en 1. Lo azul cabe en la pantalla. De amarillo a rojo, la luz pasa de 1: esa es la información que se perdería.
5. Con `Curva` en 3, sube `Intensidad` en `Brasas` hasta 60. El naranja se mantiene.
6. Cambia `ColorEnergia` a azul. El azul también se conserva.

![Añadir el último pase, comparar las curvas y cambiar el color de la energía](../../assets/production/es/see-color.mp4)

![A la izquierda, dónde la luz pasa de 1. A la derecha, el resultado](../../assets/production/mapa.jpg)

## Cuándo usar cada curva

| Curva | Úsala | No la uses |
| --- | --- | --- |
| 1, dividir | Para probar algo rápido | En la imagen final: quita contraste |
| 2, contraste | Escenas realistas, con poca energía de color | Efectos con colores muy intensos |
| 3, conservar el tono | Efectos, anime, colores elegidos por un artista | Si quieres que el fuego se vuelva amarillo, como en una foto |

La curva se aplica **una vez**, en el último pase. Dos curvas seguidas dan una imagen gris y sin fuerza. Es uno de los errores más comunes al añadir un pase nuevo.

## Retos

1. Añade una curva 4 que mezcle la 2 y la 3 a partes iguales. ¿Qué gana y qué pierde?
2. Haz que las grietas tengan dos colores: uno en el centro y otro en los lados. ¿Lo calculas antes o después de la curva?
3. `Automatica` cambia de golpe. ¿Qué dato necesitarías de la imagen anterior para que cambiara poco a poco?

## Explícalo tú

Explica por qué un naranja muy intenso se vuelve amarillo, usando solo tres números y la palabra «proporción».
