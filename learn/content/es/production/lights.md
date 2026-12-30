---
title: Quinientas lámparas
summary: Guarda la escena en imágenes, reparte las lámparas por zonas y calcula solo las que tocan cada pixel.
order: 4
---

**El problema:** quieres una batalla con cientos de luces: chispas, hechizos, faroles. Si cada pixel calcula las 512, la imagen necesita **472 millones** de cálculos de luz en una ventana de 1348 × 684. Y casi todos dan cero, porque la lámpara está lejos.

![512 lámparas, cada una con su color y su límite](../../assets/production/luces.jpg)

## La idea

Hay dos gastos diferentes, y cada uno tiene su solución.

**Primer gasto: calcular luz que nadie ve.** Si un objeto tapa a otro, la luz del que está detrás se calculó para nada. **¿Qué necesito?** Saber qué se ve antes de calcular la luz. **¿Y para eso?** Guardar los datos de cada pixel en imágenes y calcular la luz al final. Esto se llama **deferred rendering**, o luz diferida.

**Segundo gasto: probar lámparas que no llegan.** **¿Qué necesito?** Una lista corta para cada pixel. **¿Y para eso?** Dividir la vista en zonas y anotar qué lámparas tocan cada una. Esto se llama **clustered lighting**.

## Una lámpara con límite

Para descartar una lámpara, tiene que haber un lugar donde su luz sea **cero de verdad**. La luz real se divide entre la distancia al cuadrado: baja siempre, pero nunca llega a cero.

La solución es multiplicar por un número que baja hasta cero justo en el límite:

`limite = 1 - (distancia / alcance)⁴`, y ese número al cuadrado.

| Distancia, con alcance 1 | Límite | ¿Se nota? |
| --- | --- | --- |
| 0.25 | 0.99 | No |
| 0.5 | 0.88 | Casi nada |
| 0.75 | 0.47 | Sí |
| 1 | 0 | Se apaga sin dejar un borde |

Al usar la cuarta potencia, cerca de la lámpara casi no cambia nada. Todo el recorte ocurre al final.

## Las zonas

La vista se divide en 16 columnas, 9 filas y 24 capas de distancia: **3456 zonas**.

Las capas no miden lo mismo. Cerca de la cámara un metro ocupa media pantalla, y lejos ocupa unos pocos pixeles. Por eso cada capa es un 19 % más lejana que la anterior:

| Capa | Empieza en | Grosor |
| --- | --- | --- |
| 0 | 0.5 | 0.09 |
| 8 | 1.96 | 0.36 |
| 16 | 7.66 | 1.43 |
| 23 | 25.3 | 4.7 |

Un compute shader revisa todas las zonas, con un hilo para cada una. Cada zona se mete dentro de una esfera, y una lámpara también es una esfera: su centro y su alcance. **Dos esferas se tocan si la distancia entre sus centros es menor que la suma de sus radios.** Es una sola comparación.

La lista se guarda en un buffer. Cada zona tiene 64 casillas: la primera dice cuántas lámparas hay, y las otras 63 dicen cuáles.

```csharp title="Grupo.cs" for="msl spirv"
// Tu estilo no tiene un atributo para el tamaño del grupo.
// Lo declaras una vez, en este archivo. WorkgroupSizeMethod dice
// qué significa: cuántos hilos trabajan juntos en X, Y y Z.
using System;
using YotsubaShader.Concepts;
using YotsubaShader.Concepts.Compute;

namespace ShadersProduccion;

[AttributeUsage(AttributeTargets.Method)]
[WorkgroupSizeMethod]
public class tamano_grupo(uint x, uint y = 1, uint z = 1) : YotsubaShaderConcept;
```

```csharp title="Luces.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct Lampara
{
    public vec4 Lugar;    // xyz: centro, w: hasta dónde llega
    public vec4 Luz;      // xyz: color, w: sin usar
}

public struct DatosLuces
{
    public float Time;
    public float Alcance;     // ui: 0.2..2 default 0.6
    public float Potencia;    // ui: 0..4 default 0.7
}

// Mueve 512 lámparas alrededor del modelo. Un hilo para cada una.
public class MoverLuces
{
    [uniform, layout(0, 0)] protected DatosLuces Datos;
    [buffer, layout(0, 1)] protected Lampara[] Luces;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        if (id.X >= 512u) { return; }
        float a = Ruido.Azar(new vec3((float)id.X, 3f, 1f));
        float b = Ruido.Azar(new vec3((float)id.X, 7f, 2f));
        float c = Ruido.Azar(new vec3((float)id.X, 11f, 5f));

        float giro = a * 6.2831853f + Datos.Time * (0.12f + 0.3f * b) * (c < 0.5f ? 1f : -1f);
        // Una de cada ocho sube alrededor del cuerpo. Las demás se quedan cerca del suelo.
        bool arriba = id.X % 8u == 0u;
        float lejos = arriba ? 0.55f + 0.7f * b : 0.8f + 5f * sqrt(b);
        float alto = arriba ? -0.85f + 1.8f * fract(c + Datos.Time * 0.06f) : -0.84f + 0.22f * c * c;
        alto += 0.05f * sin(Datos.Time * 1.7f + a * 40f);

        Lampara l;
        l.Lugar = new vec4(cos(giro) * lejos, alto, sin(giro) * lejos, Datos.Alcance * (0.6f + 0.8f * a));
        // Tres familias de color: violeta, celeste y algunas doradas.
        float familia = fract(c * 13f);
        vec3 tono = familia < 0.45f ? new vec3(0.42f, 0.08f, 1f) : (familia < 0.85f ? new vec3(0.03f, 0.5f, 1f) : new vec3(1f, 0.42f, 0.06f));
        l.Luz = new vec4(tono * ((0.5f + a) * Datos.Potencia), 0f);
        Luces[(int)id.X] = l;
    }
}

public struct DatosReparto
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
}

// La vista se divide en 16 x 9 x 24 zonas. Cada zona guarda la lista de las lámparas que la tocan.
public static class Zonas
{
    public const int PorZona = 63;
    public const float Cerca = 0.5f;
    public const float Fondo = 30f;

    // Las capas son finas cerca de la cámara y gruesas lejos.
    public static float Distancia(float capa)
    {
        return Cerca * pow(Fondo / Cerca, capa / 24f);
    }

    public static int Numero(vec2 clip, float distancia)
    {
        int x = (int)clamp((clip.X * 0.5f + 0.5f) * 16f, 0f, 15f);
        int y = (int)clamp((clip.Y * 0.5f + 0.5f) * 9f, 0f, 8f);
        int z = (int)clamp(log2(max(distancia, Cerca) / Cerca) / log2(Fondo / Cerca) * 24f, 0f, 23f);
        return x + y * 16 + z * 144;
    }
}

public class RepartirLuces
{
    [uniform, layout(0, 0)] protected DatosReparto Datos;
    [buffer, layout(0, 1)] protected ImmutableArray<Lampara> Luces;
    [buffer, layout(0, 2)] protected uint[] Listas;

    private vec3 Mirar(vec2 clip)
    {
        vec4 p = Datos.InverseViewProjection * new vec4(clip.X, clip.Y, 1f, 1f);
        return normalize(new vec3(p.X, p.Y, p.Z) / p.W - new vec3(Datos.CameraPosition.X, Datos.CameraPosition.Y, Datos.CameraPosition.Z));
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 3, 4)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        if (id.X >= 16u || id.Y >= 9u || id.Z >= 24u) { return; }
        vec3 camara = new vec3(Datos.CameraPosition.X, Datos.CameraPosition.Y, Datos.CameraPosition.Z);
        vec2 lugar = new vec2((float)id.X, (float)id.Y);
        vec2 trozo = new vec2(2f / 16f, 2f / 9f);
        float cerca = Zonas.Distancia((float)id.Z);
        float lejos = Zonas.Distancia((float)id.Z + 1f);

        // Una esfera que contiene la zona entera: centro y radio.
        vec3 centro = camara + Mirar((lugar + 0.5f) * trozo - 1f) * ((cerca + lejos) * 0.5f);
        float radio = 0f;
        for (int i = 0; i < 4; i++)
        {
            vec3 d = Mirar((lugar + new vec2((float)(i % 2), (float)(i / 2))) * trozo - 1f);
            radio = max(radio, max(distance(centro, camara + d * cerca), distance(centro, camara + d * lejos)));
        }

        // Dos esferas se tocan si la distancia entre centros es menor que la suma de los radios.
        int inicio = ((int)id.X + (int)id.Y * 16 + (int)id.Z * 144) * (Zonas.PorZona + 1);
        int cuantas = 0;
        for (int i = 0; i < 512; i++)
        {
            vec4 l = Luces[i].Lugar;
            float suma = radio + l.W;
            vec3 entre = new vec3(l.X, l.Y, l.Z) - centro;
            if (dot(entre, entre) < suma * suma && cuantas < Zonas.PorZona)
            {
                cuantas++;
                Listas[inicio + cuantas] = (uint)i;
            }
        }
        Listas[inicio] = (uint)cuantas;
    }
}
```

`MoverLuces` coloca las lámparas y `RepartirLuces` escribe las listas. `Zonas` contiene las cuentas que comparten los dos lados: quien escribe la lista y quien la lee **tienen que calcular la misma zona**. Si esa cuenta estuviera escrita dos veces, tarde o temprano una de las dos cambiaría.

## Guardar primero, iluminar después

¿Qué necesita la luz de un pixel? Color, normal, rugosidad, metal y el lugar en el mundo. Son 11 números, y caben en tres imágenes:

| Imagen | Primeros tres números | Cuarto número |
| --- | --- | --- |
| 1 | Color | Rugosidad |
| 2 | Normal | Metal |
| 3 | Punto del mundo | Distancia a la cámara |

El modelo y el suelo escriben en las mismas tres imágenes. No saben nada de lámparas.

Después, `CalcularLuz` cubre la pantalla una vez. Para cada pixel busca su zona, lee la lista y suma solo esas lámparas.

```csharp title="Diferido.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Lo que se guarda de cada pixel, para calcular su luz después.
public struct SalidaDatos
{
    [location(0)] public vec4 ColorYRugosidad;
    [location(1)] public vec4 NormalYMetal;
    [location(2)] public vec4 PuntoYDistancia;
}

public class GuardarModelo : Material
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaDatos Fragment(PixelIn pixel)
    {
        Superficie s = LeerSuperficie(pixel);
        SalidaDatos o;
        o.ColorYRugosidad = new vec4(s.Color, Calmar(s.Normal, s.Rugosidad));
        o.NormalYMetal = new vec4(s.Normal, s.Metal);
        o.PuntoYDistancia = new vec4(pixel.Punto, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        return o;
    }
}

public struct PixelSuelo
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
}

public struct PixelSueloIn
{
    [location(0)] public vec3 Punto;
}

// Un suelo de losas de 12 x 12, sin ningún modelo.
public class GuardarSuelo : Escena
{
    [ShaderStage(Stage.Vertex)]
    public PixelSuelo Vertex([gl_VertexIndex] int indice)
    {
        float x = indice == 1 || indice == 2 || indice == 4 ? 6f : -6f;
        float z = indice == 2 || indice == 4 || indice == 5 ? 6f : -6f;
        PixelSuelo o;
        o.Punto = new vec3(x, -0.98f, z);
        o.Pantalla = Datos.ViewProjection * new vec4(o.Punto, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaDatos Fragment(PixelSueloIn pixel)
    {
        vec2 q = new vec2(pixel.Punto.X, pixel.Punto.Z) * 1.4f;
        vec2 losa = floor(q);
        vec2 f = abs(fract(q) - 0.5f);
        float junta = smoothstep(0.47f, 0.49f, max(f.X, f.Y));
        float azar = Ruido.Azar(new vec3(losa.X, 1f, losa.Y));
        float mancha = Ruido.Capas(pixel.Punto * 2.4f + 5f, 4);

        SalidaDatos o;
        o.ColorYRugosidad = new vec4(mix(new vec3(0.16f, 0.17f, 0.2f) * (0.7f + 0.6f * azar), new vec3(0.03f), junta), mix(0.08f + 0.5f * mancha, 0.9f, junta));
        o.NormalYMetal = new vec4(normalize(new vec3((azar - 0.5f) * 0.05f, 1f, (fract(azar * 9f) - 0.5f) * 0.05f)), 0f);
        o.PuntoYDistancia = new vec4(pixel.Punto, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        return o;
    }
}

public struct AjustesDiferido
{
    public vec4 CameraPosition;
    public int Metodo;    // ui: 0..1 default 1
    public int Vista;     // ui: 0..4 default 0
}

// Un solo pase calcula la luz de toda la pantalla, con los datos guardados.
public class CalcularLuz : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesDiferido Ajustes;
    [layout(0, 2)] protected sampler2D ColorYRugosidad;
    [layout(0, 3)] protected sampler2D NormalYMetal;
    [layout(0, 4)] protected sampler2D PuntoYDistancia;
    [buffer, layout(0, 6)] protected ImmutableArray<Lampara> Luces;
    [buffer, layout(0, 7)] protected ImmutableArray<uint> Listas;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // La luz de una lámpara en un punto. Llega a cero justo en su límite.
    private static vec3 Sumar(Superficie s, vec3 punto, vec3 v, Lampara lampara)
    {
        vec3 camino = Tres(lampara.Lugar) - punto;
        float d2 = dot(camino, camino);
        float alcance2 = lampara.Lugar.W * lampara.Lugar.W;
        if (d2 >= alcance2) { return new vec3(0f); }

        float parte = d2 / alcance2;
        float limite = 1f - parte * parte;
        float fuerza = limite * limite / (d2 + 0.01f);

        vec3 l = camino * inversesqrt(d2 + 0.000001f);
        vec3 h = normalize(l + v);
        float nl = clamp(dot(s.Normal, l), 0f, 1f);
        float nv = max(dot(s.Normal, v), 0.02f);
        vec3 f = Pbr.Fresnel(clamp(dot(v, h), 0f, 1f), mix(new vec3(0.04f), s.Color, s.Metal));
        vec3 reflejo = f * (Pbr.Distribucion(clamp(dot(s.Normal, h), 0f, 1f), s.Rugosidad) * Pbr.Visibilidad(nl, nv, s.Rugosidad));
        vec3 difusa = s.Color * (new vec3(1f) - f) * ((1f - s.Metal) / 3.14159265f);
        return (difusa + reflejo) * Tres(lampara.Luz) * (nl * fuerza);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 lugar = textureLod(PuntoYDistancia, pixel.Uv, 0f);
        if (lugar.W < 0.001f) { return new vec4(0.002f, 0.003f, 0.007f, 1f); }

        vec4 a = textureLod(ColorYRugosidad, pixel.Uv, 0f);
        vec4 b = textureLod(NormalYMetal, pixel.Uv, 0f);
        Superficie s;
        s.Color = Tres(a);
        s.Rugosidad = a.W;
        s.Normal = normalize(Tres(b));
        s.Metal = b.W;

        vec3 punto = Tres(lugar);
        vec3 v = normalize(Tres(Ajustes.CameraPosition) - punto);
        vec3 total = s.Color * mix(new vec3(0.004f, 0.005f, 0.01f), new vec3(0.012f, 0.016f, 0.035f), s.Normal.Y * 0.5f + 0.5f);

        int inicio = Zonas.Numero(pixel.Clip, lugar.W) * (Zonas.PorZona + 1);
        int cuantas = Ajustes.Metodo == 0 ? 512 : (int)Listas[inicio];
        for (int i = 0; i < cuantas; i++)
        {
            int cual = i;
            if (Ajustes.Metodo == 1) { cual = (int)Listas[inicio + 1 + i]; }
            total += Sumar(s, punto, v, Luces[cual]);
        }

        if (Ajustes.Vista == 1) { return new vec4(s.Color, 1f); }
        if (Ajustes.Vista == 2) { return new vec4(s.Normal * 0.5f + 0.5f, 1f); }
        if (Ajustes.Vista == 3) { return new vec4(new vec3(s.Rugosidad), 1f); }
        if (Ajustes.Vista == 4)
        {
            float t = (float)cuantas / 63f;
            return new vec4(mix(new vec3(0.02f, 0.05f, 0.3f), new vec3(1f, 0.55f, 0.05f), t), 1f);
        }
        return new vec4(total, 1f);
    }
}

public struct AjustesPuntos
{
    public vec4 CameraPosition;
    public float Tamano;    // ui: 0..0.1 default 0.022
}

public struct PixelPunto
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec2 Uv;
    [location(1)] public vec3 Luz;
    [location(2)] public vec4 Lugar;
}

public struct PixelPuntoIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public vec3 Luz;
    [location(2)] public vec4 Lugar;
}

// Dibuja un punto brillante en cada lámpara, siempre de cara a la cámara.
public class VerLuces : Escena
{
    [uniform, layout(0, 1)] protected AjustesPuntos Ajustes;
    [layout(0, 2)] protected sampler2D PuntoYDistancia;
    [buffer, layout(0, 4)] protected ImmutableArray<Lampara> Luces;

    [ShaderStage(Stage.Vertex)]
    public PixelPunto Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        float x = indice == 1 || indice == 2 || indice == 4 ? 1f : -1f;
        float y = indice == 2 || indice == 4 || indice == 5 ? 1f : -1f;
        vec3 centro = Tres(Luces[cual].Lugar);
        vec3 v = HaciaLaCamara(centro);
        vec3 lado = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 arriba = cross(v, lado);
        vec3 punto = centro + (lado * x + arriba * y) * Ajustes.Tamano;

        PixelPunto o;
        o.Pantalla = Datos.ViewProjection * new vec4(punto, 1f);
        o.Uv = new vec2(x, y);
        o.Luz = Tres(Luces[cual].Luz);
        o.Lugar = new vec4(centro, distance(centro, Tres(Datos.CameraPosition)));
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPuntoIn pixel, [gl_FragCoord] vec4 lugar)
    {
        // El modelo tapa la lámpara si está más cerca de la cámara.
        vec4 delante = texelFetch(PuntoYDistancia, new ivec2((int)lugar.X, (int)lugar.Y), 0);
        if (delante.W > 0.001f && delante.W < pixel.Lugar.W) { return new vec4(0f); }
        float fuerza = exp(-dot(pixel.Uv, pixel.Uv) * 5f);
        return new vec4(pixel.Luz * (fuerza * 10f), 1f);
    }
}
```

`VerLuces` dibuja un punto brillante en cada lámpara. Usa la distancia guardada para esconder las que quedan detrás del dragón: otro pase aprovecha los mismos datos.

## Míralo

Son siete pases. Añádelos en este orden:

| Pase | Qué ajustar |
| --- | --- |
| `MoverLuces` | **Compute groups** 8, 1, 1. El buffer `Luces` con 512 |
| `RepartirLuces` | **Compute groups** 2, 3, 6. El buffer `Listas` con 221184 |
| `GuardarModelo` | `dragon.glb` |
| `GuardarSuelo` | **Vertices** 6. En **Draws on**, **The same scene, with its depth** |
| `CalcularLuz` | En las texturas, las tres salidas de `GuardarSuelo`, en orden |
| `VerLuces` | **Vertices** 6, **Instances** 512, **Blending** en **Add**, **Draws on** en **The previous image**. En la textura, la salida 3 de `GuardarSuelo` |
| `ImagenFinal` | Nada |

**The same scene, with its depth** hace que el suelo se dibuje en las mismas imágenes que el dragón, y que cada uno tape al otro donde corresponde.

El número 221184 sale de multiplicar: 3456 zonas por 64 casillas.

Después, en `CalcularLuz`:

1. Cambia `Vista`: 1 es el color guardado, 2 la normal y 3 la rugosidad.
2. Pon `Vista` en 4. Lo azul tiene pocas lámparas y lo naranja tiene muchas. Los cuadrados son las zonas.
3. Pon `Metodo` en 0 para calcular las 512 en cada pixel. **La imagen no cambia.** Lo que cambia es el tiempo.

![Montar los siete pases y comparar los dos métodos](../../assets/production/es/see-lights.mp4)

![El color guardado, la normal guardada y cuántas lámparas tiene cada zona](../../assets/production/guardado.jpg)

## Cuánto se gana

En una ventana de 1348 × 684, con un chip Apple M5:

| | Repartir las lámparas | Calcular la luz |
| --- | --- | --- |
| Todas las lámparas en cada pixel | — | 11.7 ms |
| Solo las de su zona | 0.35 ms | 3.1 ms |

La imagen es idéntica, pixel por pixel. Con 11.7 ms solo para la luz, el juego casi no tendría tiempo para nada más.

## Cuándo usarla y cuándo no

| | Úsala | No la uses |
| --- | --- | --- |
| Luz diferida | Muchas luces, o varios efectos que leen la normal y la distancia | Con objetos transparentes: cada pixel guarda una sola superficie. Dibújalos después, con la luz normal |
| Zonas | Más de unas 20 lámparas en la pantalla | Con 4 lámparas, el reparto cuesta más de lo que ahorra |

En un teléfono, tres imágenes por pixel son mucha memoria que mover. Ahí se suelen usar las zonas sin luz diferida: cada objeto lee la lista mientras se dibuja. `Zonas` sirve igual para los dos caminos.

## Retos

1. Pon `Alcance` en 2. ¿Qué le pasa a `Vista` 4? ¿Qué se rompe cuando una zona necesita más de 63 lámparas?
2. El punto del mundo ocupa una imagen entera. ¿Cómo lo calcularías solo con la distancia y la dirección en la que mira el pixel?
3. Une este capítulo con el anterior: añade la luz del cielo a `CalcularLuz`.

## Explícalo tú

Explica por qué se puede ignorar una lámpara sin que la imagen cambie, y qué tiene que cumplir esa lámpara.
