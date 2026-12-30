---
title: Repetir el espacio
summary: Con una resta y un redondeo, una sola columna se convierte en infinitas, casi por el mismo precio.
order: 7
---

**El problema:** quieres un templo con mil columnas. Si `Mundo` mide mil columnas, cada paso de cada rayo hace mil cuentas. No funciona.

## La idea

**¿Qué necesito?** La distancia a la columna **más cercana**. Las otras novecientas noventa y nueve no importan.

**¿Y para eso?** Saber en qué casilla está el punto. Si las columnas están colocadas cada 4 unidades, la más cercana es la de la casilla donde estoy.

Entonces no repito las columnas. **Repito las coordenadas.** Todas las casillas usan los mismos números, y en todas hay una columna en el cero.

```csharp
x = x - separacion * round(x / separacion);
```

`round(x / separacion)` es el número de la casilla. Al restar su centro, queda la posición **dentro** de ella:

| `x` | Casilla | `x` dentro de la casilla |
| --- | --- | --- |
| 0 | 0 | 0 |
| 1 | 0 | 1 |
| 3 | 1 | -1 |
| 4 | 1 | 0 |
| 9 | 2 | 1 |

Los puntos `1` y `9` dan lo mismo, así que ven la misma columna. Con una cuenta, la escena no tiene final.

## Con un ángulo también funciona

Si en lugar de `x` repites el **ángulo**, las copias quedan en círculo. En el capítulo 25 vas a hacer una sala redonda de diez columnas escribiendo solo una.

## El shader

Crea `Templo.cs`. Es la estatua del capítulo anterior con otro `Mundo`:

```csharp title="Templo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesTemplo
{
    public int Pasos;         // ui: 8..160 default 110
    public float Separacion;  // ui: 2..8 default 4
    public int Vista;         // ui: 0..2 default 0
}

// Una sola columna y un solo arco, repetidos sin fin. Vista 1: pasos gastados. Vista 2: normales.
public class Templo : Lienzo
{
    [uniform, layout(0, 1)]
    protected AjustesTemplo Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Mundo(vec3 p)
    {
        float s = Ajustes.Separacion;
        // El espacio se repite: cada celda vuelve a empezar en su centro.
        vec3 c = new vec3(p.X - s * round(p.X / s), p.Y, p.Z - s * round(p.Z / s));

        float columna = length(new vec2(c.X, c.Z)) - 0.34f - 0.02f * cos(atan(c.Z, c.X) * 14f);
        float base1 = Formas.Caja(new vec2(length(new vec2(c.X, c.Z)), abs(c.Y - 1.6f) - 1.6f), new vec2(0.5f, 0.16f), 0.04f);
        float techo = 3.2f + 0.45f * s - length(new vec2(max(abs(c.X), abs(c.Z)) - 0.5f * s, 0f)) * 0.2f - p.Y;
        float boveda = max(3.3f - p.Y, 0.46f * s - length(new vec2(0.5f * s - abs(c.X), p.Y - 3.3f)));
        float bovedaZ = max(3.3f - p.Y, 0.46f * s - length(new vec2(0.5f * s - abs(c.Z), p.Y - 3.3f)));
        float arcos = max(max(boveda, bovedaZ), p.Y - 6f);
        return min(min(min(columna, base1), arcos), min(p.Y, max(techo, 0.05f) + 2f)) * 0.85f;
    }

    // Avanza por el rayo hasta tocar algo. Devuelve la distancia recorrida, o "lejos" si no tocó nada.
    private float Marchar(vec3 origen, vec3 rayo, int pasos, float lejos)
    {
        float t = 0f;
        for (int i = 0; i < pasos; i++)
        {
            float d = Mundo(origen + rayo * t);
            if (d < 0.0005f + 0.001f * t) { return t; }
            t += d;
            if (t > lejos) { return lejos; }
        }
        return t;
    }

    // Hacia dónde crece la distancia: esa es la dirección que sale de la superficie.
    private vec3 Normal(vec3 p)
    {
        vec2 e = new vec2(0.002f, -0.002f);
        vec3 a = new vec3(e.X, e.Y, e.Y);
        vec3 b = new vec3(e.Y, e.Y, e.X);
        vec3 c = new vec3(e.Y, e.X, e.Y);
        vec3 d = new vec3(e.X, e.X, e.X);
        return normalize(a * Mundo(p + a) + b * Mundo(p + b) + c * Mundo(p + c) + d * Mundo(p + d));
    }

    // Cuánta luz llega: 1 si el camino está libre, 0 si algo lo tapa, y un valor medio si pasa cerca de algo.
    private float SombraSuave(vec3 p, vec3 luz, float dureza)
    {
        float s = 1f;
        float t = 0.04f;
        for (int i = 0; i < 32; i++)
        {
            float d = Mundo(p + luz * t);
            s = min(s, dureza * d / t);
            t += clamp(d, 0.03f, 0.6f);
            if (s < 0.01f || t > 9f) { break; }
        }
        return clamp(s, 0f, 1f);
    }

    // Cuánto espacio libre hay delante de la superficie. En un rincón hay poco.
    private float Hueco(vec3 p, vec3 n)
    {
        return clamp(0.3f + 0.7f * Mundo(p + n * 0.3f) / 0.3f, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 q = Centrar(pixel.Uv);
        vec3 origen = new vec3(Ajustes.Separacion * 0.5f, 1.5f, Datos.Time * 0.8f);
        float g = 0.25f * sin(Datos.Time * 0.2f);
        vec2 xz = Formas.Girar(new vec2(q.X, 1.5f), g);
        vec3 rayo = normalize(new vec3(xz.X, q.Y + 0.18f, xz.Y));

        float t = 0f;
        int usados = 0;
        for (int i = 0; i < Ajustes.Pasos; i++)
        {
            float d = Mundo(origen + rayo * t);
            if (d < 0.0015f * t + 0.0005f || t > 45f) { break; }
            t += d;
            usados++;
        }

        vec3 niebla = new vec3(0.42f, 0.2f, 0.11f);
        vec3 color = niebla;
        if (t < 45f)
        {
            vec3 p = origen + rayo * t;
            vec3 n = Normal(p);
            if (Ajustes.Vista == 2) { return new vec4(n * 0.5f + 0.5f, 1f); }
            vec3 luz = normalize(new vec3(0.75f, 0.55f, 0.5f));
            float sombra = SombraSuave(p + n * 0.01f, luz, 10f);
            float hueco = Hueco(p, n);
            vec3 piedra = new vec3(0.62f, 0.55f, 0.47f) * (0.75f + 0.25f * Ruido.Capas(p * 3f, 3));
            color = piedra * (new vec3(2.6f, 1.7f, 1f) * (max(dot(n, luz), 0f) * sombra) + new vec3(0.14f, 0.2f, 0.4f) * hueco * (0.6f + 0.4f * n.Y));
            color = mix(niebla, color, exp(-t * 0.05f));
        }
        if (Ajustes.Vista == 1)
        {
            float u = usados / (float)Ajustes.Pasos;
            return new vec4(u, 1f - abs(u * 2f - 1f), 1f - u, 1f);
        }
        return new vec4(Color.APantalla(color), 1f);
    }
}
```

`Mundo` empieza repitiendo `X` y `Z`. No repite `Y`, porque no quieres un techo encima de otro.

Al final, todo se multiplica por `0.85`. Las columnas con ranuras y los arcos no dan una distancia exacta, sino una aproximación que a veces se pasa. Avanzar un poco menos evita que el rayo atraviese la piedra.

![El templo, y cuántos pasos gasta cada pixel: azul pocos, rojo muchos](../../assets/expert/templo.jpg)

## Míralo

1. Elige `Templo` y pulsa el botón de reproducir. La cámara avanza y nunca llega al final.
2. Cambia `Separacion`.
3. Pon `Vista` en `1`. El color muestra los pasos: los rayos que pasan rozando las columnas son los más caros.
4. Baja `Pasos` a `20`. Lo lejano desaparece, porque a esos rayos no les alcanza.

![Cambiar la separación, ver los pasos y bajarlos](../../assets/expert/es/see-repeat.mp4)

## El error que todos cometen

La copia más cercana **no siempre está en tu casilla**. Si la forma es grande o no está centrada, la del vecino puede estar más cerca. Entonces el rayo avanza de más y la forma aparece cortada.

| Solución | Precio |
| --- | --- |
| Hacer que la forma no pase del centro de su casilla | Ninguno |
| Medir también las casillas vecinas y quedarse con la menor | Varias veces más cuentas |

## Que no parezcan copias

El número de la casilla, `round(x / separacion)`, es distinto en cada copia. Úsalo con `Ruido.Azar` para cambiar la altura, el color o el giro de cada una. Así tienes infinitos objetos **y** todos diferentes.

## Cuándo usarla

| Úsala | No la uses |
| --- | --- |
| Columnas, ventanas, árboles lejanos, estrellas, baldosas | Objetos que tienen que estar en lugares concretos |
| Patrones de interfaz y fondos | Objetos con los que el jugador choca: el juego también necesita conocerlos |

## Retos

1. Da a cada columna una altura diferente. Vigila los cortes.
2. Repite solo 5 columnas. Pista: `clamp` al número de la casilla.
3. Haz una cuadrícula de círculos en 2D donde cada uno late a su ritmo.

## Explícalo tú

Explica por qué mil columnas cuestan casi lo mismo que una, y qué parte **sí** se vuelve más cara.
