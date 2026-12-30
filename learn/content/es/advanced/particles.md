---
title: Muchas partículas
summary: Multiplica la partícula con instancias y dale a cada una su propio comportamiento.
order: 19
---

**Lo que quieres conseguir:** cientos de partículas que suben en espiral alrededor de un objeto.

**Para qué sirve:** subir de nivel, curarse, recoger un objeto valioso o cargar una habilidad.

Ya tienes lo difícil: una partícula bonita. Ahora hay que responder una sola pregunta: **¿en qué se diferencian unas de otras?**

## De una a muchas

Con instancias, la GPU dibuja el rectángulo todas las veces que quieras. `[gl_InstanceIndex]` da el número de cada copia: `0`, `1`, `2`…

Ese número es lo único que las diferencia. **Todo lo demás tiene que salir de él.** Para eso está `AzarDe(numero, semilla)`: con el mismo número y la misma semilla da siempre el mismo valor, y con otra semilla da otro distinto. Así cada partícula tiene sus propios valores, y no hay que guardarlos en ninguna parte.

| Semilla | Qué decide |
| --- | --- |
| 1 | A qué ritmo vive |
| 2 | En qué momento de su vida empieza |
| 3 | En qué ángulo está |
| 4 | A qué distancia del centro |
| 5 | Hasta qué altura sube |
| 6 | Qué tamaño tiene |

La semilla `2` es la más importante. Sin ella, todas nacerían a la vez y el efecto parpadearía.

## El comportamiento

El movimiento es una función de `vida`. No se guarda la posición anterior: se calcula **dónde está en este momento**.

«Suben en espiral y se acercan al centro» son tres frases:

- Suben: `altura` crece con `vida`.
- En espiral: `angulo` crece con `vida`, y la posición es `(cos(angulo), sin(angulo))` por el radio.
- Se acercan al centro: `radio` baja con `vida`.

## Muchas pequeñas y pocas grandes

El tamaño usa `azar * azar * azar`. Un número entre `0` y `1` multiplicado por sí mismo se acerca a `0`: con `0.5` da `0.125`. La mayoría queda pequeña y solo unas pocas son grandes. Se ve mucho más natural que repartir los tamaños por igual.

## El shader

Crea `Ascenso.cs`. Mira lo corto que es, porque el aspecto ya está en la clase base:

```csharp title="Ascenso.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesAscenso
{
    public float Tamano;         // ui: 0.005..0.3 default 0.05
    public float Radio;          // ui: 0.2..2 default 1.1
    public float Vueltas;        // ui: 0..4 default 1.2
    public float Velocidad;      // ui: 0..1 default 0.3
    public vec4 ColorJoven;      // ui: color default 0.45, 0.85, 1, 1
    public vec4 ColorViejo;      // ui: color default 0.6, 0.15, 1, 1
}

// Muchas partículas que suben en espiral. Se dibuja con Instances en 400 o más.
public class Ascenso : Particula
{
    [uniform, layout(0, 1)]
    protected AjustesAscenso Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelParticula Vertex(Vertice vertice, [gl_InstanceIndex] int numero)
    {
        float n = numero;
        float ritmo = Ajustes.Velocidad * mix(0.6f, 1.4f, AzarDe(n, 1f));
        float vida = fract(Datos.Time * ritmo + AzarDe(n, 2f));

        // Sube en espiral y se acerca al centro.
        float angulo = AzarDe(n, 3f) * 6.2831853f + vida * Ajustes.Vueltas * 6.2831853f;
        float radio = Ajustes.Radio * mix(0.35f, 1f, AzarDe(n, 4f)) * (1f - vida * 0.6f);
        float altura = -1f + vida * mix(1f, 2.4f, AzarDe(n, 5f));
        vec3 centro = new vec3(cos(angulo) * radio, altura, sin(angulo) * radio);

        // Muchas pequeñas y pocas grandes.
        float azar = AzarDe(n, 6f);
        float tamano = Ajustes.Tamano * mix(0.3f, 1.8f, azar * azar * azar);

        vec2 esquina = new vec2(vertice.Position.X, vertice.Position.Y);
        return MirarCamara(centro, esquina, tamano, n, vertice.Uv, new vec2(vida, azar));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelParticulaIn pixel)
    {
        vec3 luz = Aspecto(pixel.Uv, pixel.Vida.X, Tres(Ajustes.ColorJoven), Tres(Ajustes.ColorViejo));
        return new vec4(luz, 1f);
    }
}
```

![Treinta, doscientas y setecientas partículas alrededor de la vasija](../../assets/advanced/ascenso.jpg)

![Las partículas subiendo en espiral](../../assets/advanced/particulas.mp4)

## Míralo

1. Elige `Realista` con la vasija y `ParaPantalla` en `0`.
2. Añade `Ascenso`. En **Model**, elige **Rectangle**. En **Drawing**, pon **Blending** en **Add**, quita **Depth test** y escribe `700` en **Instances**. Elige `star_06.png` en `Forma`. Hasta que elijas la textura, la vasija no se ve.
3. Añade `Resplandor` y `Revelar`.

![Añadir Ascenso a la vasija y subir Instances de 30 a 700](../../assets/advanced/es/see-rise.mp4)

Empieza con `30` y sube poco a poco. Casi siempre hacen falta menos de las que crees.

## Cambia el comportamiento, no la partícula

Con el mismo aspecto puedes hacer efectos muy distintos. Solo cambian las líneas de `centro`:

**Explosión.** Cada partícula sale en una dirección y frena:

```csharp
vec3 direccion = normalize(new vec3(AzarDe(n, 3f), AzarDe(n, 4f), AzarDe(n, 5f)) - 0.5f);
vec3 centro = direccion * (sqrt(vida) * 1.5f);
```

**Lluvia.** La altura baja y el lugar no cambia:

```csharp
vec3 centro = new vec3(AzarDe(n, 3f) * 4f - 2f, 1.5f - vida * 3f, AzarDe(n, 4f) * 4f - 2f);
```

**Absorber energía.** Es la explosión al revés: el radio va de grande a cero.

```csharp
vec3 centro = direccion * ((1f - vida) * 1.5f);
```

## Retos

1. Haz luciérnagas: pocas, lentas, con un camino hecho de `sin` y `cos` a ritmos distintos.
2. Haz que las partículas de una explosión caigan. Pista: la gravedad resta `vida * vida` a la altura.
3. Inventa un movimiento con una frase de tres verbos. Escribe una línea para cada verbo.
