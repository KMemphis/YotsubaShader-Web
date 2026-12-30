---
title: Dibujar con distancias
summary: Construye un círculo mágico sin texturas, solo con distancias, ángulos y repeticiones.
order: 17
---

**Lo que quieres conseguir:** un sello mágico en el suelo, nítido a cualquier tamaño y animado.

**Para qué sirve:** marca la zona de una habilidad, indica dónde va a aparecer algo o muestra cuánto falta para que termine de lanzarse.

## Una sola idea: la distancia a la forma

Para dibujar una línea solo necesitas saber **a qué distancia está el pixel de esa línea**. Si la distancia es casi cero, se pinta. La función `Linea` hace eso para cualquier forma, y además añade un halo.

Entonces, dibujar una forma nueva es encontrar su distancia:

| Forma | Distancia |
| --- | --- |
| Círculo | `length(p) - radio` |
| Línea horizontal | `p.Y` |
| Polígono | `length(p) * cos(angulo) - radio` |

## El polígono

Un triángulo tiene tres lados iguales. Si divides el plano en tres sectores, cada sector contiene un solo lado. **Así solo hay que resolver un lado**, y los otros dos salen repitiendo.

1. `atan(p.Y, p.X)` da el ángulo del punto.
2. `angulo - sector * floor(angulo / sector + 0.5f)` da el ángulo medido desde el centro de su sector.
3. Con ese ángulo, `length(p) * cos(dentro)` es la distancia hacia el lado.

Dos triángulos, uno girado respecto al otro, forman una estrella de seis puntas.

## Las marcas

Las marcas del anillo son otra repetición. El ángulo se convierte en un número de `0` a `40`. `floor` dice **en qué marca** estás y `fract` dice **en qué parte** de ella. Con el número de la marca se pide un valor al azar, y cada una tiene un ancho distinto.

`floor` y `fract` juntos son la manera de repetir algo **y** hacer que cada repetición sea diferente. Lo volverás a usar con las partículas.

## El shader

Crea `Sello.cs`:

```csharp title="Sello.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesSello
{
    public float Altura;         // ui: -1.5..0 default -1
    public float Radio;          // ui: 0.5..3 default 1.7
    public float Aparicion;      // ui: 0..1 default 1
    public vec4 ColorLinea;      // ui: color default 0.3, 0.6, 1, 1
    public vec4 ColorHalo;       // ui: color default 0.5, 0.15, 1, 1
}

// Un círculo mágico en el suelo. Se dibuja en un Rectangle.
public class Sello : Escena
{
    protected const float Vuelta = 6.2831853f;

    [uniform, layout(0, 1)]
    protected AjustesSello Ajustes;

    // Una línea brillante donde la distancia vale 0, con un halo alrededor.
    protected static float Linea(float distancia, float grosor)
    {
        float d = abs(distancia);
        return 1f - smoothstep(grosor * 0.3f, grosor, d) + 0.35f * exp(-d * 28f);
    }

    protected static vec2 Girar(vec2 p, float angulo)
    {
        float c = cos(angulo);
        float s = sin(angulo);
        return new vec2(c * p.X - s * p.Y, s * p.X + c * p.Y);
    }

    // Distancia al borde de un polígono regular de n lados.
    protected static float Poligono(vec2 p, float lados, float radio)
    {
        float sector = Vuelta / lados;
        float angulo = atan(p.Y, p.X);
        float dentro = angulo - sector * floor(angulo / sector + 0.5f);
        return length(p) * cos(dentro) - radio;
    }

    // Marcas cortas repartidas alrededor de un anillo.
    protected static float Marcas(vec2 p, float cantidad, float radio, float largo)
    {
        float angulo = atan(p.Y, p.X) / Vuelta * cantidad;
        float numero = floor(angulo);
        float lado = abs(fract(angulo) - 0.5f);
        float azar = fract(sin(numero * 12.9898f) * 43758.547f);
        float ancho = 0.08f + azar * 0.3f;
        float enAngulo = 1f - smoothstep(ancho, ancho + 0.04f, lado);
        float enRadio = 1f - smoothstep(largo, largo + 0.006f, abs(length(p) - radio));
        return enAngulo * enRadio;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // El rectángulo se tumba: su Y pasa a ser la profundidad.
        vec3 plano = new vec3(vertice.Position.X, 0f, -vertice.Position.Y) * Ajustes.Radio;
        plano.Y = Ajustes.Altura;
        Pixel pixel = Colocar(plano, new vec3(0f, 1f, 0f), vertice);
        pixel.Local = vertice.Position;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec2 p = new vec2(pixel.Local.X, pixel.Local.Y);
        float radio = length(p);
        float t = Datos.Time;

        float dibujo = Linea(radio - 0.92f, 0.008f);
        dibujo += Linea(radio - 0.76f, 0.005f);
        dibujo += Linea(radio - 0.36f, 0.006f);
        dibujo += Linea(Poligono(Girar(p, t * 0.25f), 3f, 0.37f), 0.006f) * step(radio, 0.76f);
        dibujo += Linea(Poligono(Girar(p, t * 0.25f + 0.5236f * 2f), 3f, 0.37f), 0.006f) * step(radio, 0.76f);
        dibujo += Linea(Poligono(Girar(p, -t * 0.4f), 4f, 0.25f), 0.005f) * step(radio, 0.36f);
        dibujo += Marcas(Girar(p, -t * 0.15f), 40f, 0.84f, 0.045f) * 1.1f;
        dibujo += Marcas(Girar(p, t * 0.3f), 12f, 0.56f, 0.02f);

        // Una onda de luz que sale del centro.
        float onda = fract(t * 0.35f);
        float anillo = exp(-abs(radio - onda) * 22f) * (1f - onda);

        // El sello aparece dando la vuelta.
        float giro = atan(p.Y, p.X) / Vuelta + 0.5f;
        float visible = step(giro, Ajustes.Aparicion);

        vec3 color = Tres(Ajustes.ColorLinea) * (dibujo * (0.8f + anillo * 4f));
        color += Tres(Ajustes.ColorHalo) * (exp(-radio * 2.6f) * 0.55f + anillo * 0.7f);
        color = color * visible * (1f - smoothstep(0.93f, 1f, radio));
        return new vec4(color, 1f);
    }
}
```

En `Vertex`, el rectángulo se tumba para que quede en el suelo. La posición original se guarda en `pixel.Local`, y `Fragment` dibuja con ella.

Cada línea de `dibujo` suma una forma. `Girar(p, t * 0.25f)` gira el punto antes de medir la distancia: es otra vez el truco de cambiar la entrada. Unas partes giran hacia un lado y otras hacia el contrario, y a distinta velocidad.

![El sello apareciendo en tres momentos](../../assets/advanced/sello.jpg)

## Míralo

1. Elige `Sello`. En **Model**, elige **Rectangle**. En **Drawing**, pon **Blending** en **Add**. Arrastra la imagen hacia abajo con el ratón para ver el sello desde arriba.
2. Añade `Resplandor` y `Revelar`.
3. Mueve `Aparicion` de `0` a `1`.

![Preparar el sello y mover Aparicion de 0 a 1](../../assets/advanced/es/see-seal.mp4)

## En un juego

`Aparicion` es el tiempo de lanzamiento: de `0` a `1` mientras se prepara la habilidad. El jugador ve cuánto falta sin mirar ninguna barra. `Radio` debe coincidir con el alcance real del ataque.

## Retos

1. Cambia los triángulos por pentágonos.
2. Diseña un sello propio en papel, con círculos, polígonos y marcas. Escribe la distancia de cada parte y después el código.
3. Haz una mira para un arma: un círculo, un punto en el centro y cuatro líneas cortas.
