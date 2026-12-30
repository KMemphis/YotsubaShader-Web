---
title: Huesos y viento
summary: Mueve el personaje dentro del shader, con las matrices de sus huesos, y añade viento en el pelo y en el abrigo.
order: 8
---

**El problema:** hasta ahora el personaje se movía porque el Shader Viewer lo movía antes de llamar a tu shader. En un juego, ese trabajo lo hace **tu shader**. Y si tienes otro movimiento, como el viento, también tiene que estar ahí.

## Qué es un hueso

Un modelo tiene 23 838 vértices. Nadie los mueve uno por uno. En su lugar se mueven unos pocos **huesos**, y cada vértice sigue a los suyos.

Un hueso no se ve. Es una **matriz**: dice cuánto se ha movido y girado una parte del cuerpo **desde la pose de origen**. Este personaje tiene 147.

**¿Por qué desde la pose de origen?** Porque los vértices están guardados en esa pose, con los brazos abiertos. Si un hueso no se ha movido, su matriz no cambia nada, y el vértice se queda donde estaba.

La animación solo cambia las matrices. Los vértices guardados son siempre los mismos.

## Un vértice con varios huesos

**¿Qué necesito?** Que el codo se doble sin romperse.

Si cada vértice siguiera un solo hueso, los del brazo irían con el brazo y los del antebrazo con el antebrazo. En el codo se abriría un hueco.

**¿Y para eso?** Que los vértices del codo sigan **a los dos**, un poco a cada uno. El modelo guarda dos datos más:

| Dato | Qué guarda | Ejemplo en el codo |
| --- | --- | --- |
| `Joints` | Los números de cuatro huesos | 12, 13, 0, 0 |
| `Weights` | Cuánto manda cada uno | 0.5, 0.5, 0, 0 |

Los cuatro pesos suman 1. Si suman menos, el vértice se acerca al origen y el modelo se encoge.

La matriz del vértice es la suma de las cuatro, cada una por su peso:

| Antebrazo girado 90° | Peso del brazo | Peso del antebrazo | El vértice gira |
| --- | --- | --- | --- |
| Lejos del codo, arriba | 1 | 0 | 0° |
| En el codo | 0.5 | 0.5 | 45° |
| Lejos del codo, abajo | 0 | 1 | 90° |

Con esa matriz mueves la posición. Y también **la normal**. Si la olvidas, el brazo gira y su sombra se queda como estaba.

## La lista de huesos

Las 147 matrices llegan en una lista. `ImmutableArray` quiere decir que el shader puede leerla y no puede escribir en ella. Las tarjetas gráficas lo piden así en el método `Vertex`.

El Shader Viewer busca el nombre `Bones` para entregar las matrices de la animación.

## El viento

El pelo y el abrigo no deberían moverse solo con el cuerpo. Vas a sumar un desplazamiento a cada vértice. Hazte tres preguntas.

**1. ¿Cuánto se mueve cada punto?** La raíz del pelo está pegada a la cabeza y la punta está suelta. `Color.W` guarda ese número. Al elevarlo al cuadrado, la parte de arriba se queda casi quieta:

| `Color.W` | Al cuadrado |
| --- | --- |
| 0 | 0 |
| 0.25 | 0.06 |
| 0.5 | 0.25 |
| 1 | 1 |

**2. ¿Cuándo se mueve?** Si todos los puntos se mueven a la vez, el abrigo entero se desplaza igual y parece rígido. El viento llega antes a un lado que al otro. `dot(punto, hacia)` dice qué tan lejos está un punto en la dirección del viento, y al restarle el tiempo, la onda **avanza**.

**3. ¿Por qué parece natural?** Por dos razones. Hay dos ondas con velocidades distintas, y su suma tarda mucho en repetirse. Y `rafaga` sube y baja despacio, porque el viento real no sopla siempre igual.

El desplazamiento es `hacia * (0.5 + onda)`. El 0.5 es importante: el viento **empuja** hacia un lado, y la onda va y viene alrededor de ese empuje.

```csharp title="Movimiento.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// El personaje en su pose de origen, con los huesos que mueven cada vértice.
public struct VerticeConHuesos
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec4 Tangent;
    [location(5)] public uvec4 Joints;    // qué cuatro huesos lo mueven
    [location(6)] public vec4 Weights;    // cuánto manda cada uno: los cuatro suman 1
}

public struct AjustesViento
{
    public vec4 Viento;      // ui: -1..1 default 0.8,0,0.35,0
    public float Fuerza;     // ui: 0..0.15 default 0.08
    public float Rapidez;    // ui: 0..8 default 3
    public float Onda;       // ui: 0..12 default 5
}

public static class Movimiento
{
    // Una sola matriz con los cuatro huesos, cada uno con su peso.
    public static mat4 Mezclar(mat4 a, mat4 b, mat4 c, mat4 d, vec4 pesos)
    {
        return a * pesos.X + b * pesos.Y + c * pesos.Z + d * pesos.W;
    }

    // Cuánto se aparta un punto. El empuje es constante y la onda va y viene.
    public static vec3 Soplar(vec3 punto, float libre, float tiempo, AjustesViento v)
    {
        vec3 hacia = normalize(new vec3(v.Viento.X, v.Viento.Y, v.Viento.Z) + 0.0001f);

        // La onda recorre el modelo en la dirección del viento.
        float camino = dot(punto, hacia) * v.Onda - tiempo * v.Rapidez;
        float onda = sin(camino) * 0.6f + sin(camino * 2.3f + punto.Y * 4f) * 0.3f;

        // Las ráfagas: el viento sube y baja despacio.
        float rafaga = 0.6f + 0.4f * sin(tiempo * 0.7f) * sin(tiempo * 0.43f + 1f);

        // El cuadrado deja quieta la raíz y mueve mucho la punta.
        return (hacia * (0.5f + onda) + new vec3(0f, 0.25f * onda, 0f)) * (libre * libre * v.Fuerza * rafaga);
    }

    // El mismo vértice, ya colocado por los huesos y por el viento.
    public static VerticePersonaje Aplicar(VerticeConHuesos o, mat4 hueso, float tiempo, AjustesViento viento)
    {
        vec4 punto = hueso * new vec4(o.Position, 1f);
        vec4 normal = hueso * new vec4(o.Normal, 0f);
        vec4 suave = hueso * new vec4(o.Tangent.X, o.Tangent.Y, o.Tangent.Z, 0f);

        VerticePersonaje v;
        v.Position = new vec3(punto.X, punto.Y, punto.Z);
        v.Position += Soplar(v.Position, o.Color.W, tiempo, viento);
        v.Normal = normalize(new vec3(normal.X, normal.Y, normal.Z));
        v.Uv = o.Uv;
        v.Color = o.Color;
        v.Tangent = new vec4(suave.X, suave.Y, suave.Z, 1f);
        return v;
    }
}

public class PersonajeVivo : Cuerpo
{
    [buffer, layout(0, 5)] protected ImmutableArray<mat4> Bones;   // solo lectura
    [uniform, layout(0, 6)] protected AjustesViento Aire;

    [ShaderStage(Stage.Vertex)]
    public PixelPersonaje Vertex(VerticeConHuesos o)
    {
        mat4 hueso = Movimiento.Mezclar(Bones[(int)o.Joints.X], Bones[(int)o.Joints.Y], Bones[(int)o.Joints.Z], Bones[(int)o.Joints.W], o.Weights);
        return ColocarPersonaje(Movimiento.Aplicar(o, hueso, Datos.Time, Aire));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPersonajeIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec2 uv = mix(pixel.Uv, HundirIris(pixel.Uv, v), Es(pixel.Parte.X, 4f));
        vec3 total = PintarCuerpo(pixel, LeerColor(uv), n, v, HaciaLaLuz());
        if (Ajustes.Vista == 1) { total = new vec3(pixel.Parte.W); }
        return new vec4(total, 1f);
    }
}

// El contorno necesita el mismo movimiento. Si no, se separa del personaje.
public class ContornoVivo : Silueta
{
    [buffer, layout(0, 5)] protected ImmutableArray<mat4> Bones;   // solo lectura
    [uniform, layout(0, 6)] protected AjustesViento Aire;

    [ShaderStage(Stage.Vertex)]
    public PixelPersonaje Vertex(VerticeConHuesos o)
    {
        mat4 hueso = Movimiento.Mezclar(Bones[(int)o.Joints.X], Bones[(int)o.Joints.Y], Bones[(int)o.Joints.Z], Bones[(int)o.Joints.W], o.Weights);
        return Ensanchar(Movimiento.Aplicar(o, hueso, Datos.Time, Aire));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPersonajeIn pixel)
    {
        return PintarContorno(pixel);
    }
}
```

El orden importa: primero los huesos y después el viento. Si fuera al revés, al girar el personaje también giraría la dirección del viento.

### Por qué el contorno también

`ContornoVivo` repite el movimiento. El contorno es una segunda copia del modelo, y si esa copia se queda quieta, la línea se separa del personaje. Esta regla vale para todos los pases que dibujan el modelo: la sombra, la profundidad y los que vendrán.

Por eso `Aplicar` está en una clase aparte. Los dos shaders llaman a la misma función y no pueden dar resultados distintos.

## Míralo

1. Elige `PersonajeVivo` y arrastra `elf.glb`. Debajo de la imagen están los controles de la animación.
2. Cambia la animación de **Idle** a **Walk**. Ahora la mueve tu shader.
3. Añade `ContornoVivo`, con `elf.glb` en `Model`, `Draws on` en **The same scene, with its depth** y `Faces` en **Hide the front**. Añade `ImagenFinal` con `Curva` en 0.
4. Mueve `Fuerza` en `PersonajeVivo` y deja la del contorno como está: la línea se separa. Pon el mismo valor en los dos y vuelve a su sitio.
5. Pon `Vista` en 1: lo blanco es lo que más mueve el viento.
6. Baja `Rapidez` a 1 y sube `Onda` a 10. Después prueba al revés.

![El personaje camina, el viento crece y el contorno lo sigue](../../assets/production/es/see-motion.mp4)

![Sin viento, con viento y las zonas que se mueven](../../assets/production/viento.jpg)

## Cuánto cuesta

El método `Vertex` se ejecuta una vez por vértice **en cada pase**. Con el personaje y su contorno, cada vértice se mueve dos veces. Con una sombra, tres.

| Pases que dibujan al personaje | Vértices movidos |
| --- | --- |
| 1 | 23 838 |
| 2 | 47 676 |
| 4 | 95 352 |

Con muchos personajes, los juegos mueven los vértices **una vez** con un compute shader, guardan el resultado y todos los pases lo leen. Ya sabes escribirlo: es un hilo por vértice, igual que en [Tu primer compute shader](../expert/compute-first.md).

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Huesos en el `Vertex` | Uno o varios personajes con pocos pases | Con decenas de personajes y muchos pases: usa un compute shader |
| Viento en el shader | Pelo, ropa, hierba, banderas, hojas | Si la tela debe chocar con el cuerpo: eso necesita una simulación |

El viento no sabe dónde está el cuerpo. Con mucha `Fuerza`, el abrigo puede atravesar una pierna. Por eso el máximo es 0.15.

## Retos

1. El viento no cambia la normal. ¿Cómo la calcularías moviendo dos puntos vecinos?
2. Haz que el personaje cree su propio viento al caminar: el abrigo debe ir hacia atrás.
3. Añade `OjosSobrePelo` a este personaje. ¿Qué tienes que cambiar para que los ojos sigan a la cabeza?

## Explícalo tú

Explica qué pasaría en el codo si cada vértice siguiera a un solo hueso.
