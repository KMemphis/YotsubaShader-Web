---
title: Superficies de subdivisión
summary: Haz formas blandas con pocos puntos, modela un sillón de orejas y vístelo de terciopelo.
order: 8
part: Fundamentos
---

**El problema:** quieres un sillón para el estudio. Tiene cojines, brazos blandos y un respaldo curvo. Con cubos queda duro como una caja. Si añades cientos de vértices para redondearlo, mover un brazo significa mover cientos de puntos.

La solución es trabajar con **pocos puntos** y dejar que Blender calcule la forma suave.

![El sillón en cajas y el sillón terminado](../../assets/blender/armchair-steps.jpg)

## Qué hace una subdivisión

El modificador **Subdivision Surface** (superficie de subdivisión) hace dos cosas: divide cada cara en cuatro y acerca los puntos entre sí para suavizar. La malla que tú mueves sigue siendo la pequeña. Se llama **cage** (jaula), porque rodea a la forma final.

Pruébalo en un archivo nuevo con el cubo que ya viene:

1. Pulsa `Ctrl + 1`. Aparece el modificador con un nivel.
2. Pulsa `Ctrl + 2` y `Ctrl + 3`. Cada nivel es más suave, y el cubo termina casi como una bola.
3. Pulsa `Tab`. Los puntos que mueves siguen siendo ocho.

![Un cubo con más niveles, y dos formas de controlarlo](../../assets/blender/clips/c08-cube.mp4)

Cada nivel multiplica las caras por cuatro. Estos son los triángulos del sillón que vas a hacer:

| Nivel | Triángulos |
| --- | --- |
| 0 | 712 |
| 1 | 2688 |
| 2 | 10 608 |
| 3 | 42 288 |

**¿Qué nivel elijo?** El más bajo que se vea bien desde donde lo va a ver el jugador. Para un mueble, casi siempre basta con 2.

## Cómo decidir dónde es duro

La subdivisión lo redondea todo. Tu trabajo es decir dónde quieres un borde más firme. Hay tres maneras:

| Manera | Cómo | Cuándo |
| --- | --- | --- |
| Un corte cerca del borde | `Ctrl + R` | Quieres decidir cuánto se redondea |
| Un pliegue (**Crease**) | `Shift + E` y `1` | Quieres un borde del todo duro |
| Un **Bevel** antes de la subdivisión | Modificador | Quieres lo mismo en todos los bordes |

**¿Por qué funciona el corte?** Porque la forma suave se queda cerca de los puntos. Si hay dos filas de puntos juntas, la curva solo tiene ese espacio para doblar. Cuanto más juntas, más firme es el borde.

## El cuerpo del sillón

Empieza en un archivo vacío y guárdalo como `armchair.blend`. No pienses todavía en lo blando: haz el sillón con cajas.

1. Añade un `mesh cube`. En **Dimensions**, escribe `0.82`, `0.76` y `0.22`. En **Location**, escribe `0`, `0` y `0.23`. Pulsa `Ctrl + A` y elige **Scale**.
2. Pulsa `Tab`. Pon el ratón sobre el borde de delante y pulsa `Ctrl + R`. Gira la rueda para tener **dos** cortes. Haz clic y pulsa `Esc` para dejarlos en su sitio.
3. Pulsa `S`, `X`, `1.83` y `Enter`. Los cortes se separan: a los lados quedan los brazos.
4. Pon el ratón sobre un borde del lado y pulsa `Ctrl + R`. Haz clic y pulsa `Esc`. Pulsa `G`, `Y`, `0.2` y `Enter`. Detrás queda el respaldo.
5. Pulsa `3` y elige las cinco caras de arriba que forman una U. Pulsa `E`, `0.2` y `Enter`.
6. Elige las tres caras del respaldo. Pulsa `E`, `0.36` y `Enter`.
7. Sin quitar la selección, pulsa `G`, `Y`, `0.06` y `Enter`. El respaldo se inclina hacia atrás.

![El cuerpo del sillón, hecho con cajas](../../assets/blender/clips/c08-frame.mp4)

**¿De dónde salen las medidas?** De una persona sentada. El asiento está a unos 50 centímetros del suelo, los brazos a unos 55 y la cabeza llega cerca del metro. Si no sabes cuánto mide un mueble, mide uno de tu casa.

## Las orejas

Los sillones antiguos tienen dos piezas a los lados de la cabeza. Servían para parar el aire frío y para guardar el calor de la chimenea.

1. Elige la cara de arriba del centro. Pulsa `G`, `Z`, `0.07` y `Enter`. El respaldo termina en arco.
2. Elige las dos caras de delante del respaldo que están a los lados, encima de los brazos. Pulsa `E`, `Y`, `-0.17` y `Enter`.
3. Pulsa `2` y elige el borde de arriba y de delante de cada oreja. Pulsa `G`, `Z`, `-0.06` y `Enter`.
4. Elige el borde de fuera de cada brazo. Pulsa `S`, `X`, `1.1` y `Enter`. Los brazos se abren un poco.

![Las orejas y los brazos abiertos](../../assets/blender/clips/c08-ears.mp4)

Tienes 52 puntos, y ya se reconoce el sillón. Si no se reconoce en cajas, tampoco se va a reconocer cuando sea suave.

## Hazlo blando

1. Sal con `Tab` y pulsa `Ctrl + 2`. Está demasiado blando: parece una masa. Pulsa `Ctrl + Z`.
2. Añade un modificador **Bevel** con **Amount** en `0.03` y **Segments** en `2`.
3. Pulsa `Ctrl + 2` otra vez. Ahora cada borde tiene varias filas de puntos juntas, y la forma se conserva.
4. Pulsa `F3`, escribe `shade smooth` y pulsa `Enter`.

![Primero demasiado blando, después con Bevel](../../assets/blender/clips/c08-soft.mp4)

**¿Por qué el Bevel va primero?** Porque la lista se lee de arriba abajo. El Bevel añade las filas de puntos y la subdivisión las usa. Al revés, el Bevel trabajaría sobre una malla que ya es redonda.

Cambia **Amount** a `0.06` y después a `0.015`. Con un solo número decides si el sillón es blando o firme.

## El cojín

1. Añade un `mesh cube` de `0.49`, `0.6` y `0.12`. En **Location**, escribe `0`, `-0.1` y `0.4`. Aplica la escala.
2. Pulsa `Tab` y `3`, y elige la cara de arriba. Pulsa `I`, `0.1` y `Enter`. Pulsa `G`, `Z`, `0.05` y `Enter`.
3. Sal con `Tab`. Añade un **Bevel** de `0.02` con `2` segmentos y pulsa `Ctrl + 2`.
4. Aplica `shade smooth` y llámalo `Cushion`.

![El cojín, con el centro más alto](../../assets/blender/clips/c08-cushion.mp4)

**¿Por qué sube el centro?** Un cojín está lleno, y el relleno empuja más donde la tela tiene más espacio. En los bordes, la costura la sujeta.

## Las patas

1. Añade un `mesh cube` de `0.035`, `0.035` y `0.13`. En **Location**, escribe `0.33`, `-0.3` y `0.065`. Aplica la escala.
2. Pulsa `/` numérico. Es la vista local: solo se ve la pata.
3. Pulsa `Tab` y `3`, y elige la cara de arriba. Pulsa `S`, `2` y `Enter`. Sal con `Tab` y pulsa `/` numérico para volver.
4. Añade un **Mirror**. En **Mirror Object**, elige el sillón. Marca **X** y también **Y**: una pata se convierte en cuatro.
5. Llámala `Legs`.

![Una pata y sus tres copias](../../assets/blender/clips/c08-legs.mp4)

Las patas no llevan subdivisión. Son de madera cortada, y sus bordes tienen que ser duros. La diferencia entre lo duro y lo blando es lo que hace que cada material se entienda.

## Con shaders: terciopelo

**¿Qué quiero ver?** Una tela que es oscura de frente y clara en los bordes, y que cambia de tono donde alguien la ha tocado.

- **¿Por qué el terciopelo se ve así?** Está hecho de pelos muy cortos que salen de la tela. De frente miras entre ellos, y ves el fondo oscuro. De lado ves las puntas, que reciben la luz.
- **¿Qué número dice si miro de frente o de lado?** El `dot` entre la normal y la dirección a la cámara: 1 de frente y 0 de lado. Es el mismo del borde de luz del farol.
- **¿Y si alguien pasa la mano?** Los pelos se inclinan. Puedo inclinar la normal antes de hacer el cálculo.
- **¿Qué le pido al modelo?** Normales suaves, porque el efecto depende de ellas. Es justo lo que da la subdivisión.

### Pinta las partes

Hay tres materiales. Como cada pieza lleva un solo color, puedes pintar sin convertir los modificadores.

| Pieza | Hex | Rojo | Verde |
| --- | --- | --- | --- |
| `Fabric`: el cuerpo | `000000` | 0 | 0 |
| `Cushion`: el cojín | `00FF00` | 0 | 1 |
| `Legs`: las patas | `FF0000` | 1 | 0 |

![Pintar las tres piezas](../../assets/blender/clips/c08-paint.mp4)

Mientras pintas, el sillón se ve más blando. Al volver a **Object Mode** recupera su forma.

Exporta como siempre con el nombre `armchair.glb`. El archivo usa el nivel de **Levels Viewport**, no el de **Render**: si quieres un modelo más ligero, baja ese número antes de exportar.

Crea `Terciopelo.cs`:

```csharp title="Terciopelo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesTerciopelo
{
    public float Pelusa;    // ui: 0..2 default 1
    public float Peinado;   // ui: -1..1 default 0.35
    public float Manchas;   // ui: 0..1 default 0.5
    public vec4 Tela;       // ui: color default 0.05,0.24,0.25
    public vec4 Cojin;      // ui: color default 0.42,0.09,0.13
}

public class Terciopelo : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesTerciopelo Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    // Un número suave entre 0 y 1 que cambia de un sitio a otro.
    protected static float Zonas(vec3 p)
    {
        float a = sin(p.X * 5f + sin(p.Y * 4f) * 1.3f);
        float b = sin(p.Y * 6f + sin(p.Z * 5f) * 1.7f);
        float c = sin(p.Z * 5f + sin(p.X * 6f) * 1.5f);
        return 0.5f + (a + b + c) / 6f;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 l = HaciaLaLuz();
        float luz = max(dot(n, l), 0f);

        // 1. Hacia dónde está peinada la tela: cambia un poco en cada zona.
        float zona = (Zonas(pixel.Punto) - 0.5f) * 2f * Ajustes.Manchas;
        vec3 pelo = normalize(n + new vec3(0f, Ajustes.Peinado + zona * 0.6f, 0f));

        // 2. De frente se ve el fondo oscuro. De lado se ven las puntas, que dan luz.
        float puntas = pow(1f - abs(dot(pelo, v)), 2f) * Ajustes.Pelusa;
        vec3 tela = mix(Tres(Ajustes.Tela), Tres(Ajustes.Cojin), pixel.Color.Y);
        vec3 claro = tela * 1.7f + new vec3(0.09f, 0.09f, 0.11f);
        vec3 terciopelo = tela * (0.22f + luz * 0.75f) + claro * (puntas * (0.35f + luz * 0.9f));

        // 3. La madera de las patas: un color y un brillo pequeño.
        float brillo = pow(max(dot(n, normalize(l + v)), 0f), 40f);
        vec3 madera = new vec3(0.26f, 0.12f, 0.05f) * (0.25f + luz) + new vec3(1f, 0.9f, 0.75f) * (brillo * 0.35f);

        return new vec4(mix(terciopelo, madera, pixel.Color.X), 1f);
    }
}
```

Lee dos líneas con calma:

- `pelo = normalize(n + …)` inclina la normal hacia arriba o hacia abajo. Con `Peinado` en 0 los pelos salen rectos.
- `pow(1 - abs(dot(pelo, v)), 2)` vale 0 de frente y 1 de lado. El `abs` hace falta porque, al inclinar los pelos, el `dot` puede ser negativo.

### Míralo

1. Elige **Terciopelo** y arrastra `armchair.glb`.
2. Baja `Pelusa` a 0. Es una tela normal, sin vida. Súbela a 1.
3. Mueve `Peinado` de -1 a 1. La zona clara cambia de sitio, como cuando pasas la mano.
4. Sube `Manchas` a 1. Hay zonas peinadas de otra manera.
5. Cambia el color de `Tela`. El cojín no cambia.

![El sillón de terciopelo en el Shader Viewer](../../assets/blender/es/see-armchair.mp4)

![Sin pelusa, con pelusa y con otros colores](../../assets/blender/armchair-shader.jpg)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Todo parece una masa | No hay filas de puntos cerca de los bordes | Añade un **Bevel** antes |
| El Bevel no cambia nada | Está debajo de la subdivisión | Llévalo arriba en la lista |
| Sale una arruga oscura | Hay dos caras en el mismo sitio, o puntos repetidos | `A`, `M` y **By Distance** |
| Se ven caras planas | Falta el sombreado suave | `shade smooth` |
| El modelo pesa mucho | El nivel es demasiado alto | Baja **Levels Viewport** |

## Retos

1. Haz una taza: un cilindro con pocas caras, una subdivisión y el mango con una curva.
2. Convierte el sillón en un sofá de tres plazas. ¿Qué puntos tienes que mover?
3. Haz un cojín pequeño para el respaldo, con las cuatro puntas finas.
4. Haz que `Peinado` cambie con el tiempo, como si alguien pasara la mano despacio.

## Archivos

- [armchair.blend](/assets/blender/files/armchair.blend): el sillón con sus modificadores y pintado.
- [armchair.glb](/assets/blender/files/armchair.glb): el modelo exportado.

## Explícalo tú

Quieres una almohada y un libro. Di en cuál usas una subdivisión y en cuál no, y qué harías para que los bordes de la almohada sean más finos que el centro.
