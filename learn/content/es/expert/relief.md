---
title: Texturas sin UV y relieve falso
summary: La proyección triplanar pone una textura en cualquier forma. El paralaje da profundidad a una superficie plana.
order: 13
---

Este capítulo resuelve dos problemas de las superficies: modelos que no tienen buenas UV, y paredes planas que deberían tener piedras.

## Parte 1: una textura sin UV

**El problema:** un terreno, una cueva generada por el juego o una roca estirada no tienen UV, o las tienen deformadas. La textura se ve estirada.

**¿Qué necesito?** Unas UV que no dependan del modelo.

**¿Qué tengo en cada punto?** Su posición. Si miras el modelo desde arriba, `X` y `Z` sirven como UV. Desde un costado, sirven `Z` e `Y`. De frente, `X` e `Y`.

Cada vista se ve bien en las caras que la miran de frente y estirada en las que quedan de lado. Entonces se leen las tres y se mezclan según la normal. Elevar los pesos a una potencia hace que casi siempre gane una:

| Normal | Pesos con potencia 1 | Con potencia 6 |
| --- | --- | --- |
| 0, 1, 0 | 0, 1, 0 | 0, 1, 0 |
| 0.6, 0.8, 0 | 0.43, 0.57, 0 | 0.15, 0.85, 0 |

Crea `Triplanar.cs`:

```csharp title="Triplanar.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesTriplanar
{
    public float Escala;    // ui: 0.3..4 default 1.2
    public float Nitidez;   // ui: 1..16 default 6
    public int Modo;        // ui: 0..2 default 1
}

// Una textura sobre un modelo sin usar sus UV. 0: con las UV, 1: tres planos, 2: el peso de cada plano.
public class Triplanar : Escena
{
    [uniform, layout(0, 1)] protected AjustesTriplanar Ajustes;
    [layout(0, 2)] protected sampler2D Roca;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    private vec3 Leer(vec2 uv)
    {
        vec4 c = texture(Roca, uv);
        return new vec3(c.X, c.Y, c.Z);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 p = pixel.Local * Ajustes.Escala;
        vec3 peso = pow(abs(n), new vec3(Ajustes.Nitidez));
        peso = peso / (peso.X + peso.Y + peso.Z);

        vec3 color = Leer(new vec2(p.Z, p.Y)) * peso.X + Leer(new vec2(p.X, p.Z)) * peso.Y + Leer(new vec2(p.X, p.Y)) * peso.Z;
        vec3 conUv = Leer(pixel.Uv * Ajustes.Escala);
        if (Ajustes.Modo == 0) { color = conUv; }
        if (Ajustes.Modo == 2) { color = peso; }

        float luz = max(dot(n, HaciaLaLuz()), 0f) * 1.1f + 0.25f;
        return new vec4(color * luz, 1f);
    }
}
```

![Las tres vistas mezcladas sobre la vasija, y el peso de cada una](../../assets/expert/triplanar.jpg)

**Lo que cuesta:** tres lecturas en lugar de una. Si el material tiene color, normal y aspereza, son nueve. Resérvala para lo que no puede tener UV.

## Parte 2: relieve en una superficie plana

**El problema:** quieres una pared de piedras. Un mapa de normales cambia la luz, pero al mirar de lado se nota que la pared es lisa: ninguna piedra tapa a otra.

**¿Qué necesito?** Saber qué piedra vería la cámara si el relieve existiera.

**¿Y para eso?** Seguir el rayo de la cámara **por dentro** de la superficie, hasta que quede por debajo de la altura de las piedras. Es la misma idea que el ray marching del capítulo 6, pero dentro de una capa fina.

La superficie se divide en capas. En cada paso se baja una capa y se avanza un poco de lado, según la inclinación de la vista:

| Paso | Profundidad del rayo | La piedra empieza en | ¿Tocó? |
| --- | --- | --- | --- |
| 0 | 0 | 0.4 | No |
| 1 | 0.25 | 0.35 | No |
| 2 | 0.5 | 0.3 | Sí |

El punto exacto está entre el paso 1 y el 2. Antes faltaba `0.1` y después sobra `0.2`, así que está a un tercio del camino. Esa corrección quita los escalones y permite usar menos capas.

Después se repite la idea hacia la luz. Si desde el punto encontrado el rayo choca con otra piedra, hay sombra.

### Las direcciones de la superficie

El rayo hay que medirlo **en la superficie**: cuánto va hacia donde crece `u`, cuánto hacia donde crece `v` y cuánto hacia dentro. Esas dos direcciones salen de las derivadas del capítulo 4. Se compara cómo cambia la posición y cómo cambian las UV al avanzar un pixel. Así el shader funciona en cualquier modelo con UV, sin guardar tangentes.

Crea `Paralaje.cs`:

```csharp title="Paralaje.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesParalaje
{
    public float Hondura;   // ui: 0..0.4 default 0.22
    public int Capas;       // ui: 4..96 default 48
    public float Repetir;   // ui: 1..10 default 5
    public int Vista;       // ui: 0..1 default 0
}

// La superficie es plana. El relieve sale de buscar en qué punto el rayo de la vista toca las piedras.
public class Paralaje : Escena
{
    [uniform, layout(0, 1)] protected AjustesParalaje Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    // La casilla de la piedra. Una fila de cada dos está desplazada media piedra.
    private static vec2 Casilla(vec2 uv)
    {
        float fila = floor(uv.Y);
        return new vec2(floor(uv.X + fract(fila * 0.5f)), fila);
    }

    // Cuánto hay que bajar para tocar algo: 0 es la parte más alta, 1 el fondo entre las piedras.
    private static float Bajada(vec2 uv)
    {
        vec2 casilla = Casilla(uv);
        vec2 p = new vec2(uv.X + fract(casilla.Y * 0.5f), uv.Y) - casilla - 0.5f;
        float azar = Ruido.Azar(new vec3(casilla.X, casilla.Y, 3f));
        float d = Formas.Caja(p, new vec2(0.44f, 0.42f), 0.16f);
        return 1f - smoothstep(0.02f, -0.12f, d) * (0.65f + 0.35f * azar);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec2 uv = pixel.Uv * Ajustes.Repetir;
        vec2 dx = dFdx(uv);
        vec2 dy = dFdy(uv);
        vec3 px = dFdx(pixel.Punto);
        vec3 py = dFdy(pixel.Punto);

        // Dos direcciones sobre la superficie: hacia dónde crece u y hacia dónde crece v.
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        float lado = sign(dot(n, cross(px, py))) * sign(dot(n, v));
        vec3 a = cross(py, n) * lado;
        vec3 b = cross(n, px) * lado;
        vec3 t = normalize(a * dx.X + b * dy.X);
        vec3 bt = normalize(a * dx.Y + b * dy.Y);

        // La vista y la luz, medidas con esas dos direcciones y la normal.
        vec3 cara = n * sign(dot(n, v));
        vec3 vista = new vec3(dot(v, t), dot(v, bt), max(dot(v, cara), 0.15f));
        vec3 l = HaciaLaLuz();
        vec3 luz = new vec3(dot(l, t), dot(l, bt), max(dot(l, cara), 0.05f));

        // Baja capa a capa hasta quedar por debajo de la piedra.
        float paso = 1f / Ajustes.Capas;
        vec2 avance = new vec2(vista.X, vista.Y) / vista.Z * Ajustes.Hondura * paso;
        float capa = 0f;
        float antes = 0f;
        float hay = Bajada(uv);
        for (int i = 0; i < Ajustes.Capas; i++)
        {
            if (capa >= hay) { break; }
            antes = hay - capa;
            uv = uv - avance;
            capa += paso;
            hay = Bajada(uv);
        }

        // El punto exacto está entre las dos últimas capas.
        float despues = max(capa - hay, 0f);
        float vuelve = despues / max(despues + antes, 0.0001f);
        uv = uv + avance * vuelve;
        capa -= paso * vuelve;

        // Desde ahí, sube hacia la luz. Si alguna piedra queda por encima del rayo, hay sombra.
        float sombra = 1f;
        vec2 sube = new vec2(luz.X, luz.Y) / luz.Z * Ajustes.Hondura;
        for (int i = 1; i <= 16; i++)
        {
            float s = capa * (1f - i / 16f);
            float tapa = s - Bajada(uv + sube * (capa - s));
            sombra = min(sombra, 1f - clamp(tapa * 8f, 0f, 1f));
        }

        // La normal sale de comparar la altura con la de los puntos vecinos.
        float h = Bajada(uv);
        float hx = Bajada(uv + new vec2(0.02f, 0f)) - h;
        float hy = Bajada(uv + new vec2(0f, 0.02f)) - h;
        vec3 relieve = normalize(new vec3(hx, hy, 0.02f / max(Ajustes.Hondura, 0.02f)));

        vec2 casilla = Casilla(uv);
        float azar = Ruido.Azar(new vec3(casilla.X, casilla.Y, 9f));
        vec3 piedra = mix(new vec3(0.2f, 0.22f, 0.3f), new vec3(0.42f, 0.36f, 0.32f), azar);
        piedra = piedra * (0.7f + 0.6f * Ruido.Capas(new vec3(uv * 7f, azar * 9f), 3));
        vec3 color = mix(piedra, new vec3(0.05f, 0.05f, 0.04f), smoothstep(0.7f, 1f, h));
        float directa = max(dot(relieve, normalize(luz)), 0f) * sombra;
        float brillo = pow(max(dot(relieve, normalize(normalize(vista) + normalize(luz))), 0f), 40f) * sombra * (1f - h);
        color = color * (directa * new vec3(2.4f, 2f, 1.6f) + new vec3(0.2f, 0.26f, 0.42f) * (1.1f - 0.8f * h)) + brillo * 0.4f;
        if (Ajustes.Vista == 1) { return new vec4(new vec3(1f - h), 1f); }
        return new vec4(Color.APantalla(color), 1f);
    }
}
```

Las piedras salen de `Formas.Caja`, del capítulo 5, y se repiten como en el capítulo 7. Cada una tiene su altura y su tono, porque `Azar` recibe el número de su casilla. En tu juego, `Bajada` puede leer una textura de alturas. Lo demás no cambia.

![La misma superficie plana: sin relieve y con relieve](../../assets/expert/paralaje.jpg)

## Míralo

1. Elige `Triplanar` con la vasija y una textura en `Roca`. Cambia `Modo` y `Nitidez`.
2. Elige `Paralaje`. En **Model**, elige la forma **Rectangle**. Gira la cámara: las piedras se tapan unas a otras.
3. Pon `Hondura` en `0`: vuelve a ser una pared lisa.
4. Baja `Capas` a `4` y mira de lado. Aparecen cortes.

![Girar la cámara y cambiar Hondura y Capas](../../assets/expert/es/see-relief.mp4)

## Cuándo usar cada una

| Quieres | Usa |
| --- | --- |
| Detalle pequeño: poros, tela, arañazos | Mapa de normales: una sola lectura |
| Piedras o ladrillos que se ven de cerca | Paralaje |
| Un relieve que cambia la silueta | Geometría de verdad. El paralaje no puede salirse del borde del modelo |

De lejos, el paralaje no se nota. Baja las capas con la distancia hasta llegar a cero.

## Retos

1. Haz que `Capas` dependa de la inclinación: pocas de frente y muchas de lado.
2. Llena de agua los huecos entre las piedras. Pista: es un límite máximo para `Bajada`.
3. Usa el triplanar con dos texturas: hierba en las caras que miran hacia arriba y roca en las demás.

## Explícalo tú

Explica qué tienen en común el ray marching y el paralaje, y qué cambia entre los dos.
