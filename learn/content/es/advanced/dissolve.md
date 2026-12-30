---
title: Desaparecer y aparecer
summary: Borra pixeles con ruido para que un objeto se disuelva, e invierte la idea para invocarlo.
order: 13
---

**Lo que quieres conseguir:** que un enemigo derrotado se deshaga con un borde ardiente, y que una criatura invocada aparezca desde el suelo.

**Para qué sirve:** quitar un objeto de golpe se ve como un fallo. Estos efectos explican qué ha pasado.

## Disolver

1. ¿Qué quiero ver? Agujeros irregulares que crecen hasta que no queda nada, con el borde encendido.
2. ¿De qué dependen los agujeros? De un dibujo irregular y de cuánto ha avanzado el efecto.
3. ¿Qué datos? El ruido y un valor `Avance` del juego.
4. ¿Qué función? Una comparación: el pixel se borra si `ruido < limite`.
5. ¿Qué hago con ella? Borrar con `discard()`.

La clave está en una resta:

```csharp
float resta = ruido - limite;
```

Ese número responde dos preguntas a la vez. **Si es negativo**, el pixel está borrado. **Si es positivo y pequeño**, el pixel está justo al lado de un agujero, y ahí va el borde encendido.

Guarda esta idea, porque sirve para muchos efectos: **una resta con un límite te dice en qué lado estás y a qué distancia del borde.**

Crea `Disolver.cs`:

```csharp title="Disolver.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesDisolver
{
    public float Avance;         // ui: 0..1 default 0.45
    public float Tamano;         // ui: 1..12 default 3.5
    public float Borde;          // ui: 0.005..0.2 default 0.05
    public vec4 ColorBorde;      // ui: color default 1, 0.35, 0.05, 1
}

public class Disolver : Material
{
    [uniform, layout(0, 1)]
    protected AjustesDisolver Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float ruido = Ruido.Capas(pixel.Local * Ajustes.Tamano, 4);
        float limite = mix(0.15f, 0.85f, Ajustes.Avance);
        float resta = ruido - limite;

        vec3 luz = Iluminar(pixel, LeerNormal(pixel, 1f));

        float cerca = 1f - smoothstep(0f, Ajustes.Borde, resta);
        luz += Tres(Ajustes.ColorBorde) * (cerca * cerca * 12f);

        if (resta < 0f)
        {
            discard();
        }

        return new vec4(luz, 1f);
    }
}
```

El límite va de `0.15` a `0.85`, y no de `0` a `1`, porque el ruido con varias capas casi nunca llega a los extremos. Así el efecto usa todo el recorrido de `Avance`.

`discard()` descarta el pixel: no escribe ni color ni profundidad, y se ve lo que hay detrás. Está al final porque `LeerNormal` usa `dFdx`, que necesita que los pixeles vecinos sigan calculándose.

El borde multiplica el color por `12`. Es mucho más que `1`, y por eso `Resplandor` lo detecta y lo extiende.

### Míralo en el Shader Viewer

1. Elige `Disolver` en la lista y pon el dragón en **Shape**.
2. Añade `Resplandor` y `Revelar` con **+**.
3. Pulsa `Disolver` en la fila **Passes**.
4. En **Uniforms**, lleva `Avance` de `0` a `1`.

![Disolver el dragón moviendo Avance](../../assets/advanced/es/see-dissolve.mp4)

![El dragón disolviéndose en tres momentos](../../assets/advanced/disolver.jpg)

## Materializar

Ahora vas a cambiar dos respuestas y a obtener otro efecto:

- **¿De qué depende?** De la altura, además del ruido. La criatura aparece de abajo arriba.
- **¿Qué hago con ella?** Dos cosas: cambiar la luz y mover los vértices. La parte que se está formando se infla.

`Energia` es la máscara principal. Vale `0` donde la criatura ya está formada, `1` donde todavía no hay nada, y un valor intermedio en la franja que se está creando.

Crea `Materializar.cs`:

```csharp title="Materializar.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesMaterializar
{
    public float Avance;         // ui: 0..1 default 0.55
    public float Franja;         // ui: 0.02..0.6 default 0.3
    public float Expansion;      // ui: 0..0.6 default 0.18
    public vec4 ColorEnergia;    // ui: color default 0.1, 0.65, 1, 1
}

public class Materializar : Material
{
    [uniform, layout(0, 1)]
    protected AjustesMaterializar Ajustes;

    // 0 debajo de la franja, 1 encima de ella y un cambio gradual en medio.
    protected float Energia(vec3 p)
    {
        float altura = mix(-1.3f, 1.3f, Ajustes.Avance);
        float desvio = (Ruido.Capas(p * 3f, 3) - 0.5f) * 0.4f;
        return smoothstep(altura - Ajustes.Franja, altura + Ajustes.Franja, p.Y + desvio);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        vec3 p = vertice.Position;
        float energia = Energia(p);
        float temblor = Ruido.Suave(p * 6f + new vec3(0f, Datos.Time * 1.5f, 0f));

        vec3 movida = p + vertice.Normal * (energia * temblor * Ajustes.Expansion);
        Pixel pixel = Colocar(movida, vertice.Normal, vertice);
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float energia = Energia(pixel.Local);
        float ruido = Ruido.Capas(pixel.Local * 7f + new vec3(0f, -Datos.Time * 0.4f, 0f), 3);
        float resta = ruido - energia * 0.85f;

        vec3 n = LeerNormal(pixel, 1f);
        vec3 luz = Iluminar(pixel, n);

        float nv = Saturar(dot(n, HaciaLaCamara(pixel.Punto)));
        float contorno = pow(1f - nv, 2f);
        float cerca = 1f - smoothstep(0f, 0.12f, resta);

        vec3 color = Tres(Ajustes.ColorEnergia);
        vec3 brillo = color * (cerca * cerca * 4f + contorno * 1.6f + 0.06f);
        luz = mix(luz, brillo, energia) + color * (cerca * cerca * 6f * Saturar(energia * 4f));

        if (resta < 0f)
        {
            discard();
        }

        return new vec4(luz, 1f);
    }
}
```

`Energia` se llama desde `Vertex` y desde `Fragment`. Las dos stages necesitan la misma respuesta, así que el cálculo va en una función.

Haz los mismos pasos con `Materializar`: el dragón en **Shape**, `Resplandor` y `Revelar` con **+**, y después mueve `Avance`.

![Formar el dragón moviendo Avance](../../assets/advanced/es/see-materialize.mp4)

![El dragón formándose desde abajo](../../assets/advanced/materializar.jpg)

## En un juego

| Momento | Shader | Qué hace el juego |
| --- | --- | --- |
| Un enemigo muere | `Disolver` | Lleva `Avance` de `0` a `1` y después elimina el objeto |
| Una criatura aparece | `Materializar` | Lleva `Avance` de `0` a `1` y después cambia a `Realista` |
| Un objeto se teletransporta | Los dos | Uno en el sitio de salida y otro en el de llegada |

## Retos

1. Disuelve desde el punto donde golpearon al enemigo. Pista: suma al ruido la distancia a ese punto.
2. Quema papel: cambia el borde a tres colores, amarillo, naranja y negro, según la `resta`.
3. Haz que el objeto se deshaga en cuadrados. Pista: redondea la posición con `floor(p * 20f) / 20f` antes de leer el ruido.
