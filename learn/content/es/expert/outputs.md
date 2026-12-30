---
title: Varias salidas y contornos
summary: Un dibujo puede dejar varias imágenes a la vez. Con las normales y la distancia, dibujas líneas de cómic en toda la escena.
order: 10
---

**El problema:** quieres líneas negras alrededor de los objetos y en sus pliegues, como en un cómic. Un pixel sabe su propia normal, pero no la de su vecino. Sin compararlas no puede saber si está en un borde.

## La idea

**¿Qué necesito?** Comparar la normal y la distancia de este pixel con las de sus vecinos.

**¿Y para eso?** Que esos datos ya estén calculados, en una textura.

**¿Y para eso?** Un primer pase que los guarde. Pero también necesito el color. ¿Tengo que dibujar la escena dos veces?

No. ⟦Fragment⟧ puede devolver **varios valores a la vez**, y cada uno va a una imagen diferente. Se escribe una estructura donde cada campo dice a qué salida va:

```csharp
public struct SalidaGeometria
{
    [location(0)] public vec4 Color;
    [location(1)] public vec4 NormalYFondo;
}
```

El modelo se dibuja una vez y quedan dos imágenes. Esto se llama **MRT**, *multiple render targets*.

## Las cuentas del borde

Se leen cuatro vecinos en diagonal y se restan de dos en dos. Si el terreno es liso, las restas dan casi cero:

| Lugar | Diferencia de normales | Diferencia de distancia | ¿Línea? |
| --- | --- | --- | --- |
| Superficie lisa | 0 | 0 | No |
| Pliegue o arista | Grande | Pequeña | Sí, por la normal |
| Un brazo delante del cuerpo | Puede ser 0 | Grande | Sí, por la distancia |

Hacen falta **las dos** pruebas. La normal no ve el brazo si apunta hacia el mismo lado que el cuerpo. La distancia no ve una arista, porque ahí la distancia no salta.

La diferencia de distancia se divide entre la distancia misma. Así una separación de 10 centímetros importa de cerca, y de lejos no llena todo de líneas.

## El shader

Crea `Geometria.cs`. Contiene los dos pases:

```csharp title="Geometria.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct SalidaGeometria
{
    [location(0)] public vec4 Color;
    [location(1)] public vec4 NormalYFondo;   // xyz: normal, w: distancia a la cámara
}

// Un solo dibujo que deja dos imágenes: el color y los datos de la superficie.
public class Geometria : Escena
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaGeometria Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        float luz = max(dot(n, HaciaLaLuz()), 0f);
        float escalon = smoothstep(0.28f, 0.32f, luz) * 0.5f + smoothstep(0.7f, 0.74f, luz) * 0.3f + 0.2f;
        vec3 tono = mix(new vec3(0.25f, 0.2f, 0.65f), new vec3(1f, 0.75f, 0.55f), escalon);

        SalidaGeometria salida;
        salida.Color = new vec4(tono, 1f);
        salida.NormalYFondo = new vec4(n, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        return salida;
    }
}

public struct AjustesContorno
{
    public float Grosor;    // ui: 0.5..4 default 1.5
    public float Normales;  // ui: 0..2 default 0.8
    public float Fondo;     // ui: 0..20 default 8
    public int Vista;       // ui: 0..2 default 0
}

public class Contorno : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesContorno Ajustes;
    [layout(0, 2)] protected sampler2D ColorEscena;
    [layout(0, 3)] protected sampler2D DatosEscena;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Donde no hay modelo la distancia es 0: se cambia por una muy lejana.
    private static float Lejos(float distancia)
    {
        return distancia < 0.001f ? 20f : distancia;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 t = Ajustes.Grosor / Datos.Resolution;
        // Cuatro vecinos en diagonal: dos diferencias cruzadas.
        vec4 a = textureLod(DatosEscena, pixel.Uv + t, 0f);
        vec4 b = textureLod(DatosEscena, pixel.Uv - t, 0f);
        vec4 c = textureLod(DatosEscena, pixel.Uv + new vec2(t.X, -t.Y), 0f);
        vec4 d = textureLod(DatosEscena, pixel.Uv + new vec2(-t.X, t.Y), 0f);

        vec3 n1 = new vec3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
        vec3 n2 = new vec3(c.X - d.X, c.Y - d.Y, c.Z - d.Z);
        float normales = sqrt(dot(n1, n1) + dot(n2, n2));
        float cerca = min(min(Lejos(a.W), Lejos(b.W)), min(Lejos(c.W), Lejos(d.W)));
        float fondo = (abs(Lejos(a.W) - Lejos(b.W)) + abs(Lejos(c.W) - Lejos(d.W))) / cerca;

        float linea = clamp(max(smoothstep(0.4f, 1.4f, normales * Ajustes.Normales), smoothstep(0.2f, 0.9f, fondo * Ajustes.Fondo)), 0f, 1f);
        vec4 e = textureLod(ColorEscena, pixel.Uv, 0f);
        vec3 color = new vec3(e.X, e.Y, e.Z);
        if (Ajustes.Vista == 1) { vec4 m = textureLod(DatosEscena, pixel.Uv, 0f); return new vec4(m.X * 0.5f + 0.5f, m.Y * 0.5f + 0.5f, m.Z * 0.5f + 0.5f, 1f); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3(linea), 1f); }
        return new vec4(mix(color, new vec3(0.04f, 0.02f, 0.1f), linea), 1f);
    }
}
```

`Geometria` guarda la distancia en el cuarto número de la segunda salida. Una textura tiene cuatro números por pixel, así que caben una normal y una distancia. Aprovechar los cuatro ahorra una imagen entera.

![Los datos guardados, las líneas y el resultado](../../assets/expert/contornos.jpg)

## Míralo

1. Elige `Geometria` con el dragón.
2. Pulsa **+** y añade `Contorno`. En **Textures**, elige `1. Geometria` en `ColorEscena`, y `1. Geometria, output 2` en `DatosEscena`. El Shader Viewer cuenta las salidas desde 1: la segunda es la que en el código tiene el número `1`.
3. Cambia `Vista`: `1` muestra las normales guardadas y `2` solo las líneas.
4. Mueve `Grosor`, `Normales` y `Fondo`.

![Añadir el segundo pase, conectar las dos salidas y cambiar la vista](../../assets/expert/es/see-outputs.mp4)

## Lo que esta idea permite

Cuando la normal, la distancia y el color de toda la escena están guardados, cualquier efecto puede usarlos:

- **Muchas luces.** Se guardan los datos de cada pixel y la luz se calcula después, una vez por pixel. Es el *deferred rendering* que usan muchos motores.
- **Rincones oscuros en toda la escena** (*SSAO*): comparar la distancia de cada pixel con las de alrededor.
- **Reflejos en el suelo** (*SSR*): lanzar un rayo dentro de la propia imagen.
- **Niebla y enfoque** que dependen de la distancia.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| Varios efectos necesitan los mismos datos | Un solo efecto que ya puede calcular lo suyo |
| Contornos en toda la escena | Contorno de un solo objeto: es más barato dibujarlo dos veces, la segunda un poco más grande |

Cada imagen extra se escribe y se guarda. En un teléfono, cuatro salidas pueden costar más que el shader.

## Retos

1. Pinta las líneas del color del objeto, más oscuro, en lugar de negro.
2. Guarda también un número de objeto y dibuja líneas solo entre objetos distintos.
3. Haz que las líneas se vuelvan más finas con la distancia.

## Explícalo tú

Explica por qué el contorno necesita dos pases, usando la segunda idea del capítulo 2.
