---
title: La luz que llega de todas partes
summary: Ilumina un modelo con un cielo entero, usando solo tres lecturas de textura por pixel.
order: 3
---

**El problema:** el metal del capítulo anterior solo refleja tres lámparas. Entre ellas se ve negro. En la realidad un metal refleja el cielo, el suelo y todo lo que tiene alrededor. La luz llega **de todas partes**.

![El mismo dragón de metal, con un cielo alrededor](../../assets/production/cielo.jpg)

## La idea

**¿Qué necesito?** La luz que llega desde cualquier dirección. Eso cabe en una imagen de todo el entorno: el archivo `atardecer.hdr`.

**¿Y cuánta de esa luz llega a la cámara?** Habría que mirar cientos de direcciones, multiplicar cada una por la fórmula del material y sumarlas. En cada pixel. En cada imagen. Imposible.

**¿Entonces?** Hay que hacer la suma **antes**. La cuenta se divide en dos partes que no dependen una de la otra:

| Parte | De qué depende | Cuándo se calcula |
| --- | --- | --- |
| La luz del entorno, ya mezclada | De la dirección y la rugosidad | Una vez, al cargar el cielo |
| Cuánta refleja el material | Del ángulo y la rugosidad | En cada pixel, con una fórmula corta |

Este método se llama *split sum*: la suma dividida. Es el que usan casi todos los motores.

## La parte de la luz

### El reflejo

Una superficie lisa refleja una sola dirección. Una rugosa mezcla muchas direcciones cercanas, y el reflejo sale borroso.

Así que el entorno se guarda varias veces, cada vez más borroso, en los niveles de una misma textura. El shader elige el nivel con la rugosidad:

| Rugosidad | Nivel | Qué se ve |
| --- | --- | --- |
| 0 | 0 | El cielo nítido |
| 0.5 | 3 | Manchas de color |
| 1 | 6 | Un color suave |

Una lectura con ⟦textureLod⟧ sustituye a cientos.

La textura es un **cubo**: seis imágenes que rodean al modelo. No se lee con una UV. Se lee con una dirección. En el código su tipo es `samplerCube`.

### La luz suave

El barro no refleja una dirección: recibe la luz de toda la mitad del cielo que tiene delante. Eso se guarda en otro cubo muy pequeño, de 32 pixeles por lado. Se lee con la normal, y basta porque esta luz cambia muy despacio.

El Shader Viewer prepara los dos cubos al abrir un `.hdr`. A una textura que se llama `Irradiancia` le entrega la luz suave, y a las demás les entrega los reflejos.

## La parte del material

¿Cuánta de esa luz refleja la superficie? Depende de dos cosas:

- **El color del metal**, `f0`. De frente, cuenta mucho.
- **El borde.** De lado, casi todo se refleja, sea cual sea el color.

El resultado tiene la forma `f0 * A + B`. `B` es `Pbr.Borde`, y `A` es lo que queda hasta llegar a `Pbr.UnRebote`:

| Superficie | f0 | De frente | En el borde |
| --- | --- | --- | --- |
| Barro | 0.04 | Casi nada | Un reflejo claro |
| Oro | 1, 0.78, 0.45 | Reflejo dorado | Reflejo casi blanco |

Y la luz difusa recibe el resto: `1 - parte`. Lo que ya se reflejó no puede entrar.

## El código

`Cielo` dibuja el fondo. Cada pixel calcula hacia dónde mira y lee el cubo en esa dirección:

```csharp title="Cielo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct DatosCielo
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Nitidez;    // ui: 0..6 default 0
}

// El fondo: cada pixel mira en su dirección y lee la luz que llega de allí.
public class Cielo : Lienzo
{
    [uniform, layout(0, 1)] protected DatosCielo Camara;
    [layout(0, 2)] protected samplerCube Entorno;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 lejos = Camara.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 punto = Tres(lejos) / lejos.W;
        vec3 camara = Tres(Camara.CameraPosition);
        vec4 luz = textureLod(Entorno, normalize(punto - camara), Camara.Nitidez);
        return new vec4(Tres(luz), 1f);
    }
}
```

La matriz `InverseViewProjection` hace el camino contrario al de siempre: recibe un lugar de la pantalla y devuelve un punto del mundo.

`Ambiente` deriva de `Material`, así que ya sabe leer la superficie y calcular una lámpara:

```csharp title="Ambiente.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesAmbiente
{
    public vec4 TinteMetal;     // ui: color default 1,0.78,0.45
    public float Metal;         // ui: 0..1 default 0
    public float Rugosidad;     // ui: 0..1 default 0.5
    public float Sol;           // ui: 0..10 default 0
    public int Vista;           // ui: 0..4 default 0
}

// La luz de una lámpara y la luz que llega de todas partes, en el mismo material.
public class Ambiente : Material
{
    [uniform, layout(0, 1)] protected AjustesAmbiente Ajustes;
    // La primera tiene varios niveles, cada uno más borroso. La segunda guarda la luz que llega a cada lado.
    [layout(0, 6)] protected samplerCube Reflejos;
    [layout(0, 7)] protected samplerCube Irradiancia;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        Superficie s = LeerSuperficie(pixel);
        s.Color = mix(s.Color, Tres(Ajustes.TinteMetal), Ajustes.Metal);
        s.Metal = mix(s.Metal, 1f, Ajustes.Metal);
        s.Rugosidad = Calmar(s.Normal, clamp(s.Rugosidad + Ajustes.Rugosidad - 0.5f, 0.05f, 1f));

        vec3 v = HaciaLaCamara(pixel.Punto);
        float nv = clamp(dot(s.Normal, v), 0.02f, 1f);
        vec3 f0 = mix(new vec3(0.04f), s.Color, s.Metal);

        // Luz del entorno, parte 1: el reflejo. La rugosidad elige el nivel de la imagen.
        vec3 r = reflect(-v, s.Normal);
        vec3 llega = Tres(textureLod(Reflejos, r, s.Rugosidad * 6f));
        float borde = Pbr.Borde(nv, s.Rugosidad);
        float toda = Pbr.UnRebote(nv, s.Rugosidad);
        vec3 parte = f0 * max(toda - borde, 0f) + borde;
        // Un relieve inclinado puede reflejar algo que está dentro del modelo: ahí no llega luz.
        float libre = Saturar(1f + 1.3f * dot(r, normalize(pixel.Normal)));
        vec3 reflejo = llega * parte * Pbr.Recuperar(nv, s.Rugosidad, f0) * (libre * libre);

        // Parte 2: la luz que entra y vuelve a salir. Lo que ya se reflejó no entra.
        vec3 suave = Tres(textureLod(Irradiancia, s.Normal, 0f));
        vec3 difusa = suave * s.Color * (new vec3(1f) - parte) * (1f - s.Metal);

        vec3 directa = Directa(s, HaciaLaLuz(), v, Tres(Datos.LightColor) * Ajustes.Sol, 1f);

        if (Ajustes.Vista == 1) { return new vec4(reflejo, 1f); }
        if (Ajustes.Vista == 2) { return new vec4(difusa, 1f); }
        if (Ajustes.Vista == 3) { return new vec4(parte, 1f); }
        if (Ajustes.Vista == 4) { return new vec4(llega, 1f); }
        return new vec4(reflejo + difusa + directa, 1f);
    }
}
```

Hay una línea nueva que evita un error muy visible. Un relieve inclinado puede reflejar una dirección que apunta **hacia dentro** del modelo. De ahí no llega luz, pero la textura no lo sabe. `libre` compara el reflejo con la normal lisa y lo apaga en esos casos.

## Míralo

1. Elige `Cielo`. Abre el menú del sol, **HDRI environment**, y elige `atardecer.hdr`. Quita la marca de **Show it behind the model**: el fondo lo dibuja `Cielo`, y así también pasa por la curva.
2. Pulsa **+** y añade `Ambiente` con `dragon.glb`. En **Drawing**, cambia **Draws on** a **The previous image**.
3. Añade `ImagenFinal`.
4. Mueve **Turn** en el menú del sol. El cielo gira y la luz del dragón cambia con él.
5. Sube `Metal` a 1 y mueve `Rugosidad`. Verás el reflejo pasar de nítido a borroso.
6. Cambia `Vista`: 1 es el reflejo, 2 la luz suave, 3 la parte que refleja y 4 la luz que llega.

![Abrir el cielo, dibujar el dragón encima y cambiar su material](../../assets/production/es/see-environment.mp4)

![La luz suave, el reflejo y la suma de los dos](../../assets/production/entorno.jpg)

Observa el reflejo del dragón sin metal. Casi todo es negro, y solo se ilumina el contorno. Es Fresnel, y es la razón de que un objeto parezca estar **dentro** de la escena.

## Cuándo usarla y cuándo no

| Úsala | No la uses |
| --- | --- |
| Siempre que haya metales | Si tu juego tiene colores planos |
| Para que varios objetos parezcan del mismo lugar | Para el reflejo de un objeto cercano: el cubo solo conoce lo que está muy lejos |
| Como luz de relleno, con el sol calculado aparte | En una habitación cerrada con el cielo de fuera: cada lugar necesita su propio cubo |

En una ventana de 1348 × 684, con un chip Apple M5, `Ambiente` tarda 1.4 ms. Las tres lámparas con barniz del capítulo anterior tardan 1.2 ms. Por casi el mismo precio, aquí la luz llega de todas las direcciones, porque la suma difícil ya está hecha.

## Retos

1. Añade el barniz del capítulo 2 a `Ambiente`. Necesitas una lectura más. ¿De qué cubo y de qué nivel?
2. Pon `Sol` en 3 y mueve la luz hasta el sol del cielo. ¿Por qué se ve mal si la luz viene de otro lado?
3. Haz un cristal: sin luz difusa, y con el fondo leído en la dirección que da `refract`.

## Explícalo tú

Explica por qué un reflejo borroso se puede leer una sola vez, si en realidad mezcla cientos de direcciones.
