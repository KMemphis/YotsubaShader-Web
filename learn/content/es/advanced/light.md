---
title: La luz
summary: Calcula cuánta luz recibe cada punto y qué parte rebota hacia la cámara.
order: 6
---

**Lo que quieres conseguir:** que el modelo tenga volumen, con zonas claras y zonas oscuras.

**¿Qué necesitas?** Saber dos cosas de cada pixel: cuánta luz recibe y cuánta luz rebota hacia la cámara.

## Cuánta luz recibe

Una superficie recibe más luz cuando mira hacia la lámpara, y menos cuando está de lado. Eso es una de las preguntas de la tabla: «¿la superficie mira a la luz?». El dato es `dot(n, l)`, donde `n` es la normal y `l` es la dirección hacia la luz.

Si la superficie mira al lado contrario, `dot` da un número negativo. La luz negativa no existe, así que usamos `max(..., 0f)` para que el mínimo sea `0`. Esta parte se llama luz **difusa**.

## Cuánta luz rebota hacia la cámara

En un objeto pulido se ve un punto muy claro: el **reflejo**. Aparece donde la luz que llega rebota justo hacia la cámara.

**¿Qué necesito para saber eso?** Una dirección que esté en medio de la luz y la cámara. Se llama `h`, y se calcula sumando las dos flechas y dejando el resultado con largo 1:

```csharp
vec3 h = normalize(l + v);
```

Si la normal coincide con `h`, la luz rebota hacia la cámara. Medir si dos flechas coinciden es otra vez `dot`: `dot(n, h)`.

El resultado es un degradado muy ancho, y un reflejo es pequeño. Ya conoces la función que hace más estrecho un degradado: `pow`. Cuanto mayor es el exponente, más pequeño y más duro es el punto claro.

## El shader

Crea `LuzBasica.cs`:

```csharp title="LuzBasica.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesLuz
{
    public vec4 ColorObjeto;     // ui: color default 0.9, 0.35, 0.25, 1
    public float Ambiente;       // ui: 0..1 default 0.15
    public float Reflejo;        // ui: 0..2 default 0.6
    public float Dureza;         // ui: 2..200 default 40
}

public class LuzBasica : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesLuz Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 l = HaciaLaLuz();
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 h = normalize(l + v);

        float difusa = max(dot(n, l), 0f);
        float reflejo = pow(max(dot(n, h), 0f), Ajustes.Dureza) * Ajustes.Reflejo * difusa;

        vec3 luz = Tres(Datos.LightColor);
        vec3 color = Tres(Ajustes.ColorObjeto) * (luz * difusa + Ajustes.Ambiente) + luz * reflejo;

        return new vec4(pow(color, new vec3(1f / 2.2f)), 1f);
    }
}
```

La línea del color junta las piezas:

- `luz * difusa` es la luz que llega.
- `Ajustes.Ambiente` es una cantidad pequeña que recibe todo el modelo. Sin ella, la parte trasera sería negra.
- `luz * reflejo` se **suma** al final, porque el reflejo es luz de la lámpara y no toma el color del objeto.

## Míralo en el Shader Viewer

1. Elige `LuzBasica` en la lista.
2. En **Model**, abre **Shape** y elige `jar.glb`.
3. En **Uniforms**, mueve `Ambiente`. Con `0`, la parte sin luz es negra.
4. Mueve `Reflejo` para dar más o menos brillo, y `Dureza` para hacer la mancha de luz más grande o más pequeña.

![Elegir LuzBasica con la vasija y mover Ambiente, Reflejo y Dureza](../../assets/advanced/es/see-light.mp4)

![La vasija solo con luz difusa, con luz ambiente y con reflejo](../../assets/advanced/luz.jpg)

## Por qué la última línea usa ⟦pow⟧

La pantalla no muestra los números tal como los calculas. Si le das `0.5`, muestra bastante menos de la mitad de la luz. Para compensarlo, se eleva el color a `1 / 2.2` justo antes de devolverlo.

Recuerda la regla: **calcula con cantidades de luz y convierte a color de pantalla una sola vez, al final.**

## En un juego

Este cálculo es rápido y sirve para objetos lejanos o para juegos con un estilo sencillo. El juego controla la dirección y el color de la luz.

## Retos

1. Convierte la luz en tres tonos planos, para un estilo de dibujo animado. Pista: `floor(difusa * 3f) / 3f`.
2. Haz que las zonas en sombra sean azuladas. Pista: `mix(colorSombra, colorLuz, difusa)`.
3. Añade luz de contorno: `pow(1f - max(dot(n, v), 0f), 3f)`. ¿Por qué ayuda a separar un personaje del fondo?
