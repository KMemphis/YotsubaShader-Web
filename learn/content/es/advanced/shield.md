---
title: Un escudo con impactos
summary: Dibuja hexágonos con distancias, píntalos sobre una esfera y haz que reaccionen al punto del impacto.
order: 15
---

**Lo que quieres conseguir:** una esfera de energía que protege a un personaje y muestra dónde ha recibido un impacto.

**Para qué sirve:** el jugador ve que está protegido, ve de dónde vienen los ataques y nota cuándo el escudo está a punto de caer.

## Divide la idea

| Parte | Depende de | Función |
| --- | --- | --- |
| Borde brillante | Si la superficie está de lado | `pow(1f - nv, 3f)` |
| Malla de hexágonos | La distancia al borde del hexágono | `smoothstep` |
| Impacto | La distancia al punto golpeado | `exp(-abs(d))` |
| Colores que cambian | El ángulo y el grosor de una película | `cos` |

La primera y la tercera ya las sabes hacer. Quedan dos.

## La malla de hexágonos

**¿Qué necesito?** La distancia de cada punto al borde del hexágono más cercano. Si esa distancia es casi cero, el punto está en una línea.

**¿Y para eso?** Saber cuál es el centro del hexágono más cercano. En una malla de hexágonos, los centros están en filas, y una fila de cada dos está desplazada. Eso son **dos cuadrículas rectangulares**: una normal y otra movida medio paso.

Entonces:

1. Busca el centro más cercano en la primera cuadrícula. El resultado es `a`, la flecha desde ese centro hasta el punto.
2. Haz lo mismo en la segunda. El resultado es `b`.
3. Quédate con la más corta.

`floor(x + 0.5f)` redondea al número entero más cercano, y por eso encuentra el centro más próximo. Para comparar largos se usa `dot(a, a)`, que es el largo multiplicado por sí mismo. Es más rápido que `length` y sirve igual para comparar.

La última cuenta mide la distancia al borde. Un hexágono tiene lados en tres direcciones, y `abs` permite comprobar solo dos.

## Poner la malla en una esfera

Los hexágonos son planos y la esfera no. Si usas las UV, se aplastan cerca de los polos.

**¿Qué hago?** Se dibuja la malla desde tres lados: de frente, desde arriba y desde un costado. En cada punto se usa más la vista que está de cara a la superficie. Los pesos salen de la propia posición: en una esfera, el punto y la normal tienen la misma dirección. Elevar a `8` hace que casi siempre gane una sola vista.

Esta técnica se llama **proyección triplanar**. También sirve para poner texturas de roca o tierra en modelos sin UV.

## Los colores de la película

Una pompa de jabón es transparente y tiene colores. Ocurre porque la luz rebota en la cara de fuera y también en la de dentro. Los dos rebotes se juntan, y según el grosor, unos colores se refuerzan y otros se anulan.

La fórmula calcula cuánto camino de más recorre el segundo rebote. Lo divide entre el tamaño de la onda de cada color: `650` para el rojo, `532` para el verde y `450` para el azul. `cos` dice si se refuerzan o se anulan. Como cada color tiene su onda, cada uno da un resultado distinto.

No necesitas saber física para usarla. Recuerda esto: **`cos` con un número distinto en cada canal produce colores que cambian.**

## El shader

Crea `Escudo.cs`:

```csharp title="Escudo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesEscudo
{
    public vec4 PuntoImpacto;    // ui: -1..1 default 0.5, 0.4, 0.75, 0
    public float Impacto;        // ui: 0..1 default 0.3
    public float Activo;         // ui: 0..1 default 1
    public float Radio;          // ui: 0.5..2 default 1.25
    public float Celdas;         // ui: 2..20 default 7
    public float Grosor;         // ui: 100..900 default 420
    public vec4 ColorEscudo;     // ui: color default 0.15, 0.5, 1, 1
}

// Se dibuja en una Sphere, después del modelo y con Blending en Add.
public class Escudo : Escena
{
    protected const float Pi = 3.14159265f;

    [uniform, layout(0, 1)]
    protected AjustesEscudo Ajustes;

    // Cuánta luz de cada color refuerza la película. El grosor está en nanómetros.
    protected static vec3 Interferencia(float coseno, float grosor)
    {
        float indice = 1.33f;
        float seno2 = (1f - coseno * coseno) / (indice * indice);
        float cosenoDentro = sqrt(1f - seno2);
        float camino = 2f * indice * grosor * cosenoDentro;

        vec3 ondas = new vec3(650f, 532f, 450f);
        vec3 fase = new vec3(2f * Pi * camino) / ondas + Pi;
        return cos(fase) * 0.5f + 0.5f;
    }

    // Distancia al borde del hexágono más cercano: 0 en el borde y 0.5 en el centro.
    protected static float Hexagono(vec2 p)
    {
        vec2 paso = new vec2(1f, 1.7320508f);
        vec2 a = p - paso * floor(p / paso + 0.5f);
        vec2 q = p - paso * 0.5f;
        vec2 b = q - paso * floor(q / paso + 0.5f);
        vec2 cerca = mix(a, b, step(dot(b, b), dot(a, a)));

        vec2 lado = abs(cerca);
        float distancia = max(lado.X, lado.X * 0.5f + lado.Y * 0.8660254f);
        return 0.5f - distancia;
    }

    // Lee los hexágonos desde tres lados y los mezcla según la normal.
    protected static float Malla(vec3 p, float celdas)
    {
        vec3 peso = pow(abs(p), new vec3(8f));
        peso = peso / (peso.X + peso.Y + peso.Z);
        float x = 1f - smoothstep(0f, 0.06f, Hexagono(new vec2(p.Y, p.Z) * celdas));
        float y = 1f - smoothstep(0f, 0.06f, Hexagono(new vec2(p.Z, p.X) * celdas));
        float z = 1f - smoothstep(0f, 0.06f, Hexagono(new vec2(p.X, p.Y) * celdas));
        return x * peso.X + y * peso.Y + z * peso.Z;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        vec3 direccion = normalize(vertice.Position);
        Pixel pixel = Colocar(direccion * Ajustes.Radio, direccion, vertice);
        pixel.Local = direccion;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 p = normalize(pixel.Local);
        float nv = abs(dot(normalize(pixel.Normal), HaciaLaCamara(pixel.Punto)));
        float contorno = pow(1f - nv, 3f);

        // El impacto: un anillo que se aleja del punto golpeado y se apaga.
        float resto = (1f - Ajustes.Impacto) * (1f - Ajustes.Impacto);
        float distancia = acos(clamp(dot(p, normalize(Tres(Ajustes.PuntoImpacto))), -1f, 1f));
        float anillo = exp(-abs(distancia - Ajustes.Impacto * 2.5f) * 9f) * resto;
        float zona = exp(-distancia * 3.5f) * resto;

        float malla = Malla(p, Ajustes.Celdas);
        float grosor = Ajustes.Grosor + (Ruido.Capas(p * 2f + Datos.Time * 0.1f, 3) - 0.5f) * 300f;
        vec3 pelicula = Interferencia(nv, grosor);

        vec3 color = Tres(Ajustes.ColorEscudo);
        vec3 luz = color * (contorno * 0.9f + malla * (0.12f + contorno * 0.8f));
        luz += pelicula * (contorno * 0.3f + 0.015f);
        luz += color * (malla * (zona * 4f + anillo * 7f) + anillo * 0.8f);
        luz += new vec3(1f) * (anillo * malla * 3f);

        // Al activarse, el escudo crece desde abajo.
        float altura = p.Y * 0.5f + 0.5f + (Ruido.Suave(p * 8f) - 0.5f) * 0.15f;
        float limite = Ajustes.Activo * 1.3f - 0.15f;
        float visible = step(altura, limite);
        float filo = exp(-abs(altura - limite) * 45f) * step(Ajustes.Activo, 0.999f);
        luz = luz * visible + color * (filo * 5f);
        return new vec4(luz, 1f);
    }
}
```

`Vertex` no usa la forma original: calcula la dirección desde el centro y la multiplica por `Radio`. Así cualquier modelo se convierte en una esfera.

La distancia al impacto usa `acos(dot(...))`. Da el ángulo entre dos direcciones, que en una esfera es la distancia medida **sobre la superficie**.

La línea del anillo hace que el impacto se vea en la malla y no como una mancha: `malla * (zona * 4f + anillo * 7f)`. Es la misma idea que las venas con el pulso.

![El escudo en reposo, en el momento del impacto y con la onda avanzando](../../assets/advanced/escudo.jpg)

## Míralo

1. Elige `Realista` con el dragón y `ParaPantalla` en `0`.
2. Añade `Escudo`. En **Model**, elige **Sphere**. En **Drawing**, pon **Blending** en **Add** y quita **Depth test**.
3. Añade `Resplandor` y `Revelar`, y mueve `Impacto` de `0` a `1`.

![Añadir el escudo al dragón y mover Impacto de 0 a 1](../../assets/advanced/es/see-shield.mp4)

## En un juego

- `PuntoImpacto`: la dirección desde el centro del escudo hasta el golpe.
- `Impacto`: de `0` a `1` después de cada golpe.
- `Activo`: de `0` a `1` al encender el escudo, y de vuelta a `0` al apagarlo.
- `ColorEscudo`: de azul a rojo según la resistencia que queda.

## Retos

1. Haz que algunos hexágonos estén rotos. Pista: necesitas un número distinto por hexágono, y su centro es `p - cerca`.
2. Cambia los hexágonos por cuadrados. ¿Cuántas cuadrículas necesitas ahora?
3. Admite dos impactos a la vez. ¿Qué parte del código convertirías en una función?
