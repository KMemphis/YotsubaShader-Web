---
title: Derivadas
summary: Cuánto cambia un número de un pixel al siguiente. Con eso haces bordes perfectos, líneas limpias y normales sin datos.
order: 4
---

**El problema:** un borde hecho con `step` tiene escalones. Un borde hecho con `smoothstep(0.3f, 0.32f, x)` se ve bien a una distancia, borroso de cerca y con escalones de lejos. Ese `0.02` no sirve para todos los tamaños.

## La idea

**¿Qué necesito?** Que el borde mida siempre **un pixel**, sin importar el tamaño de la forma.

**¿Y para eso?** Saber cuánto cambia mi número entre un pixel y el de al lado.

Eso es una **derivada**. La GPU la calcula restando los valores dentro de cada bloque de 2 × 2 pixeles:

| Función | Qué da |
| --- | --- |
| `dFdx(v)` | Cuánto cambia `v` al avanzar un pixel en horizontal |
| `dFdy(v)` | Cuánto cambia `v` al avanzar un pixel en vertical |
| `fwidth(v)` | La suma de los dos cambios, sin signo |

## Las cuentas

Supón que `d` es la distancia a un borde: negativa dentro, positiva fuera. Y supón que cambia `0.01` por pixel.

`d / fwidth(d)` convierte esa distancia en **pixeles**. Después se le da la vuelta y se corta entre 0 y 1:

| `d` | `d / fwidth(d)` | `0.5 - eso` | Entre 0 y 1 | Significa |
| --- | --- | --- | --- | --- |
| -0.02 | -2 | 2.5 | 1 | Dentro |
| -0.0025 | -0.25 | 0.75 | 0.75 | La forma cubre tres cuartos del pixel |
| 0 | 0 | 0.5 | 0.5 | El borde pasa por la mitad |
| 0.0025 | 0.25 | 0.25 | 0.25 | Cubre un cuarto |
| 0.02 | 2 | -1.5 | 0 | Fuera |

El resultado es **qué parte del pixel está cubierta**. Si acercas la forma, el cambio por pixel es menor y la división lo compensa. El borde siempre mide un pixel.

## Un suelo de líneas infinito

Este shader dibuja una rejilla que llega hasta el horizonte. Tiene tres métodos para que veas la diferencia. Crea `Reticula.cs`:

```csharp title="Reticula.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesReticula
{
    public int Metodo;      // ui: 0..2 default 2
    public float Grosor;    // ui: 0.005..0.2 default 0.04
}

// Un suelo infinito de líneas. 0: corte duro, 1: borde de un pixel, 2: además, desaparece antes de crear ruido.
public class Reticula : Lienzo
{
    [uniform, layout(0, 1)]
    protected AjustesReticula Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 p = Centrar(pixel.Uv);
        float bajada = max(0.25f - p.Y, 0.0005f);
        vec2 suelo = new vec2(p.X, 1f) / bajada * 1.5f + new vec2(0f, Datos.Time * 0.5f);

        // Cuánto cambia el suelo de un pixel al siguiente.
        vec2 paso = max(fwidth(suelo), new vec2(0.00001f));
        vec2 distancia = abs(fract(suelo - 0.5f) - 0.5f);
        vec2 linea = step(distancia, new vec2(Ajustes.Grosor * 0.5f));

        if (Ajustes.Metodo > 0)
        {
            linea = clamp((Ajustes.Grosor * 0.5f - distancia) / paso + 0.5f, new vec2(0f), new vec2(1f));
        }
        if (Ajustes.Metodo > 1)
        {
            // Cuando una línea ya es más fina que un pixel, se usa su valor medio.
            vec2 ancho = max(new vec2(Ajustes.Grosor), paso);
            linea = clamp((ancho * 0.5f - distancia) / paso + 0.5f, new vec2(0f), new vec2(1f)) * (Ajustes.Grosor / ancho);
            vec2 lejos = clamp(paso * 2f - 1f, new vec2(0f), new vec2(1f));
            linea = linea + (new vec2(Ajustes.Grosor) - linea) * lejos;
        }

        float l = max(linea.X, linea.Y);
        vec3 color = mix(new vec3(0.02f, 0.025f, 0.05f), new vec3(0.25f, 0.85f, 1f), l);
        vec3 cielo = new vec3(0.02f, 0.03f, 0.07f) + new vec3(0.1f, 0.25f, 0.4f) * exp(-abs(p.Y - 0.25f) * 6f);
        return new vec4(p.Y > 0.25f ? cielo : color + cielo * 0.4f, 1f);
    }
}
```

Léelo por partes:

1. **El suelo.** Un punto cerca del horizonte está más lejos. Por eso se divide entre lo que falta hasta el horizonte.
2. **La distancia a la línea.** `fract` repite de 0 a 1. Al restar 0.5 y quitar el signo, queda la distancia a la línea más cercana.
3. **Método 0.** `step` decide sí o no. Hay escalones, y al fondo aparecen puntos que parpadean.
4. **Método 1.** Usa `fwidth`. Los bordes quedan suaves, pero al fondo las líneas llenan toda la imagen.
5. **Método 2.** Cuando una línea mide menos que un pixel, se dibuja de un pixel de ancho y **más débil**, en la misma proporción. Al fondo, donde ya caben varias líneas en un pixel, se usa el color medio.

![Los tres métodos: corte duro, borde de un pixel y línea con su brillo medio](../../assets/expert/reticula.jpg)

La idea del método 2 sirve para mucho más que líneas: **cuando un detalle es más pequeño que un pixel, no lo dibujes; dibuja su promedio.** El capítulo 8 usa la misma idea con las texturas.

## Normales sin datos

Las derivadas también funcionan con vectores. `dFdx(pixel.Punto)` es la flecha que va del punto de este pixel al del pixel vecino. Es una flecha **sobre la superficie**. `dFdy` da otra. La dirección perpendicular a las dos es la normal del triángulo, y eso lo calcula `cross`.

```csharp title="Facetas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesFacetas
{
    public float Planas;     // ui: 0..1 default 1
    public float Deformar;   // ui: 0..1 default 0.6
}

public class Facetas : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesFacetas Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // Mueve cada vértice. La normal que traía el modelo ya no es la de esta forma.
        vec3 p = vertice.Position;
        float altura = Ruido.Suave(p * 2.2f + 4f) + 0.4f * Ruido.Suave(p * 5f + 9f) - 0.7f;
        return Colocar(p * (1f + altura * Ajustes.Deformar), vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // Dos direcciones sobre el triángulo. La perpendicular a las dos es la normal del triángulo.
        vec3 plana = normalize(cross(dFdx(pixel.Punto), dFdy(pixel.Punto)));
        vec3 v = HaciaLaCamara(pixel.Punto);
        plana = plana * sign(dot(plana, v));

        vec3 n = normalize(mix(normalize(pixel.Normal), plana, Ajustes.Planas));
        float difusa = max(dot(n, HaciaLaLuz()), 0f);
        float reflejo = pow(max(dot(n, normalize(HaciaLaLuz() + v)), 0f), 60f);
        vec3 color = mix(new vec3(0.1f, 0.2f, 0.45f), new vec3(0.55f, 0.9f, 1f), n.Y * 0.5f + 0.5f);
        return new vec4(pow(color * (difusa + 0.15f) + reflejo, new vec3(1f / 2.2f)), 1f);
    }
}
```

El método ⟦Vertex⟧ además **deforma** el modelo: aleja o acerca cada vértice según el ruido. Después de eso, las normales guardadas en el modelo ya no sirven, porque pertenecen a la forma original. Con `Planas` en `0` se usan esas normales, y la luz cae como si la superficie siguiera lisa. Con `Planas` en `1` se calculan a partir de la forma real, y la luz es correcta.

Ese es el uso más importante: **si tu shader cambia la forma, las derivadas te dan las normales nuevas gratis.** De paso, cada triángulo queda con un solo color, el estilo *low poly*.

![La esfera deformada: con las normales guardadas y con las normales calculadas](../../assets/expert/facetas.jpg)

La línea del `sign` corrige la dirección: la vertical de la pantalla no crece hacia el mismo lado en todas las tarjetas gráficas, y la normal podría salir al revés. Como la cara que ves siempre mira hacia la cámara, basta con darle la vuelta cuando apunta hacia el otro lado.

## Míralo

1. Elige `Reticula` y mueve `Metodo` de `0` a `2`. Fíjate en el horizonte.
2. Pulsa el botón de reproducir. Con `0`, el fondo parpadea. Con `2`, está quieto.
3. Elige `Facetas`. En **Model**, elige la forma **Sphere**. Mueve `Deformar` y después `Planas`.

![Cambiar el método de la rejilla y mover Planas en la esfera deformada](../../assets/expert/es/see-derivatives.mp4)

## Cuidado con esto

- **Solo existen en ⟦Fragment⟧.** En ⟦Vertex⟧ y en un compute no hay bloques de 2 × 2.
- **No las calcules dentro de un `if`** que cambia de un pixel a otro. Si el vecino no entró en el `if`, su valor no existe y el resultado es basura. Calcúlalas antes y guárdalas en una variable.
- **Los saltos las engañan.** `fract` salta de 1 a 0, y ahí el cambio parece enorme. Por eso el código usa `fwidth(suelo)` y no `fwidth(fract(suelo))`.

## Cuándo usarlas

| Quieres | Usa |
| --- | --- |
| Un borde limpio a cualquier tamaño | `d / fwidth(d)` |
| Un detalle que no parpadee de lejos | Compara su tamaño con `fwidth` y pasa al promedio |
| Normales planas, o normales que un modelo no trae | `cross(dFdx(p), dFdy(p))` |

## Retos

1. Haz que cada quinta línea sea más gruesa. ¿Qué número necesitas dividir?
2. Dibuja un círculo con un anillo de exactamente 3 pixeles de ancho, a cualquier tamaño.
3. Mezcla las normales planas y las suaves según la altura del modelo.

## Explícalo tú

Explica por qué `smoothstep(0f, fwidth(d), d)` se ve bien de cerca y de lejos, y `smoothstep(0f, 0.01f, d)` no.
