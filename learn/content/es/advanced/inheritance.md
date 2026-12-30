---
title: Escribe solo las stages
summary: Usa una clase base para declarar los recursos y las funciones una sola vez y compartirlos entre todos tus shaders.
order: 3
---

**Lo que quieres conseguir:** escribir muchos shaders sin repetir las mismas líneas en cada uno.

En el capítulo anterior, `Normales` tenía el buffer `Datos` y el código que lleva el vértice a la pantalla. El shader siguiente va a necesitar lo mismo. Y el otro también. Si copias esas líneas veinte veces, un cambio te obliga a corregir veinte archivos.

**¿Qué necesitas?** Un lugar donde escribir lo común una sola vez. En C# ese lugar es una **clase base**.

## Qué es la herencia

Una clase puede **derivar** de otra. La clase nueva recibe los campos y los métodos de la clase base, y solo añade lo que le falta. A eso se le llama herencia.

```csharp
public class Normales : Escena
```

Los dos puntos significan que `Normales` deriva de `Escena`. Todo lo que `Escena` declara como `protected` se puede usar dentro de `Normales`, sin volver a escribirlo.

## La clase base

Crea `Escena.cs`:

```csharp title="Escena.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public abstract class Escena
{
    [uniform, layout(0, 0)]
    protected DatosEscena Datos;

    // Lleva un vértice del modelo a la pantalla.
    protected Pixel Colocar(vec3 posicion, vec3 normal, Vertice vertice)
    {
        vec4 mundo = Datos.World * new vec4(posicion, 1f);

        Pixel pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Local = posicion;
        return pixel;
    }

    // Dirección desde un punto hacia la cámara.
    protected vec3 HaciaLaCamara(vec3 punto)
    {
        return normalize(Tres(Datos.CameraPosition) - punto);
    }

    // Dirección desde el modelo hacia la luz.
    protected vec3 HaciaLaLuz()
    {
        return normalize(Tres(Datos.LightDirection));
    }

    // Los tres primeros números de un vec4.
    protected static vec3 Tres(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // Un número entre 0 y 1.
    protected static float Saturar(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

Tiene un recurso y varias funciones:

- `Datos` es el buffer uniforme. Lo declaramos aquí y en ningún otro sitio.
- `Colocar` hace el trabajo del capítulo anterior: lleva un vértice a la pantalla.
- `HaciaLaCamara` y `HaciaLaLuz` devuelven direcciones. Restar dos puntos, `cámara - punto`, da la flecha que va del punto a la cámara. `normalize` deja esa flecha con largo 1.
- `Tres` se queda con los tres primeros números de un `vec4`.
- `Saturar` obliga a un número a quedarse entre `0` y `1`.

La palabra `abstract` significa que `Escena` no se usa sola. Como no tiene ningún método con `[ShaderStage]`, tampoco aparece en la lista del Shader Viewer.

## El shader, ahora corto

Reemplaza todo el contenido de `Normales.cs`:

```csharp title="Normales.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public class Normales : Escena
{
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
        return new vec4(n * 0.5f + 0.5f, 1f);
    }
}
```

La imagen es la misma. Lo que cambia es el archivo: solo quedan las dos **stages**, es decir, los métodos `Vertex` y `Fragment`. Cuando abras este archivo dentro de un mes, verás solo lo que hace especial a este shader.

## Cómo lo entiende el compilador

Al compilar `Normales`, Yotsuba Shader reúne los recursos de toda la cadena de clases: primero los de la base y después los de la clase derivada. El resultado es un shader completo, igual que si hubieras escrito todo en un solo archivo. El juego no nota ninguna diferencia, y no hay ningún coste al ejecutar.

Tres reglas que debes recordar:

- **Cada recurso necesita un {{glsl msl wgsl spirv: número}}{{hlsl: register}} distinto.** `layout(0, 0)` ya está ocupado por `Datos`. Los ajustes propios de cada shader usarán `layout(0, 1)` y las texturas, {{glsl msl wgsl spirv: del `2` en adelante}}{{hlsl: `register("t0")`, `register("t1")` y los siguientes}}. Si repites {{glsl msl wgsl spirv: un número}}{{hlsl: un register}} en la cadena, el compilador se detiene con el error `YS0302`.
- **Las stages no se heredan.** Cada shader escribe su propio `Vertex` y su propio `Fragment`. Si dos shaders comparten un cálculo, ese cálculo va en una función de la base y las stages la llaman.
- **No se pueden usar métodos `virtual`, `abstract` ni `override`** en el código del shader. Una GPU necesita saber desde el principio qué función se llama.

La página de [Herencia](../reference/inheritance.md) explica el resto de los detalles.

## El árbol que vas a construir

```text
Escena                 datos de la escena, Colocar, direcciones
├── Normales, LuzBasica, Taller, Aura, Escudo, Sello
├── Particula          textura de la partícula y su aspecto
│   └── UnaParticula, Ascenso
└── Modelo             las tres texturas del modelo
    ├── VerTexturas, Relieve
    └── Material       el cálculo de la luz
        └── Realista, Golpe, Disolver, Materializar, Venas, Galaxia, Hielo
```

Fíjate en `Hielo`: deriva de `Material`, que deriva de `Modelo`, que deriva de `Escena`. Recibe el buffer, las texturas y la luz sin declarar nada. Solo escribe el hielo.

## Cómo decidir qué va en la base

Hazte esta pregunta: **¿lo necesita más de un shader?** Si la respuesta es sí, va en la base. Si es no, se queda en el shader. No intentes adivinarlo antes: escribe la función en el shader, y muévela a la base cuando el segundo shader la necesite.

## Retos

1. Añade a `Escena` una función `protected static vec3 VerDireccion(vec3 v)` que devuelva `v * 0.5f + 0.5f`, y úsala en `Normales`.
2. Cambia `[uniform, layout(0, 0)]` por un campo nuevo dentro de `Normales` con el mismo número y lee el error. Después deshaz el cambio. Reconocer ese mensaje te ahorrará tiempo.
