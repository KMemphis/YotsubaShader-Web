---
title: Un shader lento, paso a paso
summary: La misma nebulosa, de 125 a 4.5 milisegundos. Un cambio cada vez, y una medición después de cada uno.
order: 28
---

Vas a coger un shader que nadie podría usar en un juego y hacerlo casi 28 veces más rápido, con prácticamente la misma imagen. Los tiempos son de un Mac a 1348 × 684. Los tuyos serán distintos, pero el orden de los pasos es el mismo.

## El punto de partida

Esta es la nebulosa del capítulo 23, escrita sin pensar en el coste. Crea `NebulosaLenta.cs`:

```csharp title="NebulosaLenta.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// La misma nebulosa, escrita sin pensar en el coste.
public class NebulosaLenta : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesNubes Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Densidad(vec3 p, int detalle)
    {
        float forma = 1f - length(p * new vec3(0.62f, 1.05f, 0.62f));
        float n = Ruido.Capas(p * 2.4f + new vec3(0f, -Datos.Time * 0.08f, Datos.Time * 0.05f), detalle);
        return clamp((n - 1f + Ajustes.Cobertura + forma * 0.45f) * 2.6f, 0f, 1f) * smoothstep(0f, 0.35f, forma);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel, [gl_FragCoord] vec4 lugar)
    {
        vec2 q = Centrar(pixel.Uv);
        float giro = Datos.Time * 0.12f;
        vec2 o = Formas.Girar(new vec2(0f, -3.2f), giro);
        vec2 d = Formas.Girar(new vec2(q.X * 0.62f, 1f), giro);
        vec3 origen = new vec3(o.X, 0f, o.Y);
        vec3 rayo = normalize(new vec3(d.X, q.Y * 0.62f, d.Y));

        float paso = 3.4f / Ajustes.Pasos;
        // Cada pixel empieza en un punto distinto: las capas del volumen dejan de verse como escalones.
        float inicio = fract(52.9829f * fract(dot(new vec2(lugar.X, lugar.Y), new vec2(0.06711f, 0.00584f))));
        float t = 1.5f + (Ajustes.Azar == 1 ? inicio * paso : 0f);

        vec3 luzDir = normalize(new vec3(0.7f, 0.6f, -0.4f));
        vec3 suma = new vec3(0f);
        float pasa = 1f;
        for (int i = 0; i < Ajustes.Pasos; i++)
        {
            vec3 p = origen + rayo * t;
            float c = Densidad(p, 4);
            {
                float delante = Densidad(p + luzDir * 0.18f, 4) + Densidad(p + luzDir * 0.42f, 4);
                float luz = exp(-delante * 3f);
                vec3 dentro = mix(new vec3(0.1f, 0.25f, 0.9f), new vec3(1f, 0.25f, 0.55f), smoothstep(-0.4f, 0.5f, p.Y + 0.3f * p.X));
                vec3 color = dentro * dentro * 0.3f + new vec3(1f, 0.5f, 0.22f) * luz * 0.8f + new vec3(0.15f, 0.6f, 1f) * (exp(-dot(p, p) * 7f) * 3f);

                float queda = exp(-c * Ajustes.Densidad * paso * 5f);
                suma += color * (pasa * (1f - queda));
                pasa *= queda;
            }
            t += paso;
        }

        float estrella = step(0.9985f, Ruido.Azar(floor(new vec3(q.X * 130f, q.Y * 130f, 3f))));
        vec3 fondo = new vec3(0.012f, 0.014f, 0.035f) + estrella * 0.7f;
        return new vec4(Color.APantalla(suma + fondo * pasa), 1f);
    }
}
```

Con `96` pasos: **124.7 ms**. A 60 imágenes por segundo tienes 16.7. Harían falta más de siete imágenes para calcular una.

## Haz la cuenta antes de tocar nada

¿Cuántas veces se calcula el ruido en un pixel?

| Parte | Cuenta | Ruidos |
| --- | --- | --- |
| Pasos | 96 | |
| Medidas de densidad en cada paso | 1 aquí + 2 hacia la luz | 3 |
| Capas de ruido en cada medida | 4 | |
| **Total** | 96 × 3 × 4 | **1152** |

1152 ruidos por pixel, en más de 900 000 pixeles. Eso son unos mil millones por imagen. Ya sabes dónde está el trabajo: hay que bajar ese `1152`.

## Paso 1: no trabajes donde no hay nada

Si la densidad es casi cero, no hay luz que calcular. Y si `pasa` ya es casi cero, lo que falta no se ve.

```csharp
if (c > 0.005f) { /* calcular la luz */ }
if (pasa < 0.01f) { break; }
```

Además, para la luz bastan dos capas de ruido en lugar de cuatro. El detalle fino no se nota en una sombra.

Resultado: **33.6 ms**. Casi cuatro veces menos, y la diferencia en la imagen no se ve. Esta versión es la `Nebulosa` que ya tienes.

## Paso 2: empieza donde empieza la nube

La mayor parte del camino de cada rayo pasa por el vacío. La nube cabe dentro de una **elipse**, una esfera aplastada. Con una ecuación se sabe dónde entra el rayo y dónde sale:

- si no la toca, no hay ningún paso;
- si la toca, los pasos se reparten solo por dentro.

Y dentro de la densidad se pregunta primero lo barato. La forma es una resta y un `length`. El ruido es mucho más caro. Si la forma dice que no hay nube, se sale.

Resultado: **10.8 ms**. Ya cabe en una imagen.

## Paso 3: menos pasos

Antes, los 96 pasos se repartían entre el vacío y la nube. Ahora todos caen dentro, así que están más juntos de lo necesario. Con `32` casi no se distingue. Lo que falta lo tapa el inicio al azar.

Resultado: **8.0 ms**.

¿Por qué no baja a la tercera parte, si hay tres veces menos pasos? Porque los pixeles densos ya salían antes con `pasa`. Por eso hay que medir: la intuición habría dicho `3.6`.

## Paso 4: media resolución

La nube es borrosa. Se calcula a la mitad del ancho y del alto, y se amplía.

Resultado: **4.5 ms**. Aquí sí se pierde algo: las estrellas quedan más gruesas. En un juego se dibujarían aparte, a tamaño completo.

```csharp title="NebulosaRapida.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

// La misma nebulosa con el trabajo justo: solo dentro de la elipse, y forma antes que ruido.
public class NebulosaRapida : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesNubes Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Densidad(vec3 p, int detalle)
    {
        float forma = 1f - length(p * new vec3(0.62f, 1.05f, 0.62f));
        // Con esta forma, no hay densidad diga lo que diga el ruido: no hace falta calcularlo.
        if (forma < 0.02f) { return 0f; }
        float n = Ruido.Capas(p * 2.4f + new vec3(0f, -Datos.Time * 0.08f, Datos.Time * 0.05f), detalle);
        return clamp((n - 1f + Ajustes.Cobertura + forma * 0.45f) * 2.6f, 0f, 1f) * smoothstep(0f, 0.35f, forma);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel, [gl_FragCoord] vec4 lugar)
    {
        vec2 q = Centrar(pixel.Uv);
        float giro = Datos.Time * 0.12f;
        vec2 o = Formas.Girar(new vec2(0f, -3.2f), giro);
        vec2 d = Formas.Girar(new vec2(q.X * 0.62f, 1f), giro);
        vec3 origen = new vec3(o.X, 0f, o.Y);
        vec3 rayo = normalize(new vec3(d.X, q.Y * 0.62f, d.Y));

        // Dónde entra y dónde sale el rayo de la elipse que contiene la nebulosa.
        vec3 eo = origen * new vec3(0.62f, 1.05f, 0.62f);
        vec3 er = rayo * new vec3(0.62f, 1.05f, 0.62f);
        float qa = dot(er, er);
        float qb = dot(eo, er);
        float dentroDe = qb * qb - qa * (dot(eo, eo) - 1f);
        bool toca = dentroDe > 0f;
        float raiz = sqrt(max(dentroDe, 0f));
        float entrada = (-qb - raiz) / qa;
        float paso = 2f * raiz / qa / Ajustes.Pasos;
        // Cada pixel empieza en un punto distinto: las capas del volumen dejan de verse como escalones.
        float inicio = fract(52.9829f * fract(dot(new vec2(lugar.X, lugar.Y), new vec2(0.06711f, 0.00584f))));
        float t = entrada + (Ajustes.Azar == 1 ? inicio * paso : 0f);

        vec3 luzDir = normalize(new vec3(0.7f, 0.6f, -0.4f));
        vec3 suma = new vec3(0f);
        float pasa = 1f;
        for (int i = 0; i < Ajustes.Pasos && toca; i++)
        {
            vec3 p = origen + rayo * t;
            float c = Densidad(p, 4);
            if (c > 0.005f)
            {
                float delante = Densidad(p + luzDir * 0.18f, 2) + Densidad(p + luzDir * 0.42f, 2);
                float luz = exp(-delante * 3f);
                vec3 dentro = mix(new vec3(0.1f, 0.25f, 0.9f), new vec3(1f, 0.25f, 0.55f), smoothstep(-0.4f, 0.5f, p.Y + 0.3f * p.X));
                vec3 color = dentro * dentro * 0.3f + new vec3(1f, 0.5f, 0.22f) * luz * 0.8f + new vec3(0.15f, 0.6f, 1f) * (exp(-dot(p, p) * 7f) * 3f);

                float queda = exp(-c * Ajustes.Densidad * paso * 5f);
                suma += color * (pasa * (1f - queda));
                pasa *= queda;
                if (pasa < 0.01f) { break; }
            }
            t += paso;
        }

        float estrella = step(0.9985f, Ruido.Azar(floor(new vec3(q.X * 130f, q.Y * 130f, 3f))));
        vec3 fondo = new vec3(0.012f, 0.014f, 0.035f) + estrella * 0.7f;
        return new vec4(Color.APantalla(suma + fondo * pasa), 1f);
    }
}
```

## El resumen

| Paso | Tiempo | Veces más rápido que al principio |
| --- | --- | --- |
| Lenta, 96 pasos | 124.7 ms | 1 |
| Salir antes y luz más barata | 33.6 ms | 3.7 |
| Solo dentro de la elipse | 10.8 ms | 11.5 |
| 32 pasos | 8.0 ms | 15.6 |
| Media resolución | 4.5 ms | 27.7 |

![La lenta y la rápida, lado a lado](../../assets/expert/nebulosas.jpg)

Mira lo que **no** hemos hecho. No hay trucos con las multiplicaciones ni se ha cambiado `pow` por nada. Los cuatro pasos responden a la misma pregunta: **¿qué trabajo no hace falta?**

## Míralo

1. Elige `NebulosaLenta` y pon `Pasos` en `96`. Mira el tiempo del pase.
2. Cambia a `Nebulosa` con los mismos ajustes, y después a `NebulosaRapida`.
3. Baja `Pasos` a `32`.
4. En **Drawing**, pon **Resolution** en **Half**.

![Los tiempos bajan en cada paso](../../assets/expert/es/see-faster.mp4)

> Si tu GPU es modesta, empieza con `Pasos` en `24` para que el visor no se detenga.

## Lo que queda por hacer

Con el capítulo 24 puedes bajar a `12` pasos y promediar. Y la mitad de los ruidos se podría leer de una textura 3D calculada una vez. Pruébalo y mide.

## La lista para tus shaders

1. Mide. ¿Cuántos milisegundos? ¿Cuántos puedo gastar?
2. Encuentra el bucle más caro y **haz la cuenta**: vueltas × lecturas × capas.
3. ¿Hay pixeles que no lo necesitan? Haz que salgan antes.
4. ¿Hay partes del bucle que no aportan? Limita dónde empieza y dónde termina.
5. ¿Puede ser más pequeño, o hacerse en varias imágenes?
6. Solo entonces, mira las cuentas pequeñas.
7. Mide otra vez y **compara las imágenes**.

## Retos

1. Aplica la lista al `Templo` del capítulo 7. Haz primero la cuenta.
2. Acelera `Santuario`. ¿Qué pixeles calculan un reflejo que casi no se ve?
3. Busca el shader más lento de tu juego. Escribe el tiempo antes y después de cada cambio.

## Explícalo tú

Cuenta esta historia, de 125 a 4.5, sin mirar la página. Si puedes explicar **por qué** funcionó cada paso, ya sabes optimizar.
