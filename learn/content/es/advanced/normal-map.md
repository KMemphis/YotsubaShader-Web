---
title: Relieve sin más triángulos
summary: Usa el mapa de normales para que una superficie lisa tenga grietas, escamas y golpes.
order: 8
---

**Lo que quieres conseguir:** que se vean los detalles pequeños, sin añadir triángulos al modelo.

**¿Qué necesitas?** La luz depende de la normal. Si cambias la normal de un pixel, cambia su luz, y el ojo ve un relieve. Así que necesitas **una normal distinta para cada pixel**. Está guardada en la textura de normales.

## El problema: la textura no sabe cómo está girado el modelo

La textura guarda cada normal con tres números, medidos respecto a la superficie:

- `X`: cuánto se inclina hacia la derecha de la imagen.
- `Y`: cuánto se inclina hacia arriba de la imagen.
- `Z`: cuánto sale recta hacia fuera.

Pero «la derecha de la imagen» apunta a un sitio distinto en cada parte del modelo. Entonces, **¿qué necesito?** Saber, en cada pixel, qué dirección del mundo es la derecha de la imagen y cuál es su arriba. Se llaman `t` y `b`.

## Cómo encontrar esas direcciones

**¿Qué necesito para encontrarlas?** Ver cómo cambian dos datos entre un pixel y el de al lado: el punto del mundo y la coordenada UV.

La GPU tiene dos funciones para eso. `dFdx(valor)` dice cuánto cambia un valor al pasar al pixel de la derecha. `dFdy(valor)` dice cuánto cambia al pasar al pixel vecino en vertical.

Si al movernos un pixel el punto cambia en una dirección, y a la vez la `U` aumenta, esa dirección es la derecha de la imagen. Con los dos cambios se obtienen las dos direcciones exactas.

`cross(a, b)` también aparece aquí. Recibe dos flechas y devuelve otra que forma un ángulo recto con las dos. Sirve para que `t` y `b` queden pegadas a la superficie, sin salirse de ella.

## El código

Añade esta función al final de la clase `Modelo`:

```csharp title="Modelo.cs"
    // La normal de la superficie, corregida con el mapa de normales.
    protected vec3 LeerNormal(PixelIn pixel, float fuerza)
    {
        vec3 mapa = Tres(texture(MapaNormal, pixel.Uv)) * 2f - 1f;

        vec3 n = normalize(pixel.Normal);

        // Cuánto cambian el punto y la coordenada UV de un pixel al siguiente.
        vec3 puntoX = dFdx(pixel.Punto);
        vec3 puntoY = dFdy(pixel.Punto);
        vec2 uvX = dFdx(pixel.Uv);
        vec2 uvY = dFdy(pixel.Uv);

        // Con esos cambios salen las dos direcciones de la imagen sobre el modelo.
        vec3 ladoY = cross(puntoY, n);
        vec3 ladoX = cross(n, puntoX);
        vec3 t = ladoY * uvX.X + ladoX * uvY.X;
        vec3 b = ladoY * uvX.Y + ladoX * uvY.Y;
        float largo = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));

        // La vertical de la pantalla crece hacia arriba en unas APIs gráficas y hacia abajo en otras.
        // Este signo hace que el relieve sea el mismo en todas.
        float signo = sign(dot(puntoX, ladoY));

        vec3 inclinada = (t * mapa.X - b * mapa.Y) * (signo * fuerza / largo);
        return normalize(inclinada + n * mapa.Z);
    }
```

Léela por partes:

1. La textura da valores de `0` a `1`. `* 2f - 1f` los pasa a `-1..1`. Es la operación contraria a la que usaste para ver las normales.
2. Se calculan los cambios del punto y de la UV.
3. Salen `t` y `b`. `largo` las ajusta para que el tamaño del modelo no afecte al relieve. `signo` vale `1` o `-1`, y hace que el relieve salga hacia el mismo lado en todas las APIs gráficas.
4. Se suma todo: un poco de `t`, un poco de `b` y el resto de la normal original.

`b` se resta porque en estos archivos la coordenada `V` crece hacia abajo, y la textura guarda el arriba.

`fuerza` multiplica solo la inclinación. Con `0` el relieve desaparece y con `2` se exagera.

> [!NOTE]
> Muchos programas guardan esas direcciones dentro del modelo, con el nombre de tangentes. Calcularlas en el shader tiene una ventaja: funciona con cualquier modelo, aunque no las traiga. Los de este tutorial no las traen.

## Pruébalo

Crea `Relieve.cs`:

```csharp title="Relieve.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesRelieve
{
    public float Fuerza;     // ui: 0..3 default 1
}

public class Relieve : Modelo
{
    [uniform, layout(0, 1)]
    protected AjustesRelieve Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = LeerNormal(pixel, Ajustes.Fuerza);
        vec3 l = HaciaLaLuz();
        vec3 h = normalize(l + HaciaLaCamara(pixel.Punto));

        float difusa = max(dot(n, l), 0f);
        float reflejo = pow(max(dot(n, h), 0f), 60f) * difusa;

        vec3 luz = LeerColor(pixel.Uv) * (difusa * 2f + 0.2f) + reflejo;
        return new vec4(Color.APantalla(luz), 1f);
    }
}
```

1. Elige `Relieve` en la lista y pon la vasija en **Shape**.
2. En **Uniforms**, baja `Fuerza` a `0`. La superficie queda lisa.
3. Sube `Fuerza` poco a poco y gira la vasija para ver cómo cambia la luz.

![Mover Fuerza de 0 a su valor máximo y girar la vasija](../../assets/advanced/es/see-relief.mp4)

![La vasija sin relieve, con el relieve normal y con el relieve exagerado](../../assets/advanced/relieve.jpg)

La forma de la vasija es la misma en las tres imágenes. Solo cambia la normal, y con ella la luz. Fíjate en el borde del modelo: sigue siendo liso, porque ningún triángulo se ha movido.

## Retos

1. Haz que la fuerza dependa de la altura, para que el relieve sea mayor abajo.
2. Anima la fuerza con `sin(Datos.Time)`. ¿En qué efecto te serviría?
3. Inclina la normal con una función tuya en lugar de la textura: suma `new vec3(sin(pixel.Local.Y * 40f) * 0.3f, 0f, 0f)` antes de `normalize`. Acabas de crear un relieve con matemáticas.
