---
title: Herencia
summary: "Comparte recursos y métodos entre shaders con una clase base: qué se hereda y qué no."
order: 9
---

La clase de un shader puede derivar de otra clase. Pon en la clase base lo que comparten varios shaders: buffers uniformes, texturas, samplers y métodos auxiliares.

> [!IMPORTANT]
> Los recursos heredados necesitan una versión de la CLI y del analizador posterior a la 1.1.3. Con la 1.1.3, decláralos en la clase del shader.

## Una clase base con un recurso y un método

```csharp style=hlsl
using YotsubaShader.Language;
using YotsubaShader.HlslSyntax;
using YotsubaShader.HlslSyntax.Types;
using YotsubaShader.HlslSyntax.Resources;
using static YotsubaShader.HlslSyntax.Methods.Constructors;

public struct Material
{
    public float4 Tint;
}

// La comparten varios shaders. No tiene [ShaderStage], así que no es un shader por sí sola.
public class Tinted
{
    [cbuffer, register(RegisterPrefix.b, 0)]
    protected Material Params;

    protected float4 Apply(float4 color)
    {
        return color * Params.Tint;
    }
}

public class Orange : Tinted
{
    [ShaderStage(Stage.Fragment)]
    [return: SV_Target]
    public float4 Fragment()
    {
        return Apply(float4(1f, 0.5f, 0f, 1f));
    }
}
```
```csharp style=glsl
using YotsubaShader.Language;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax.Resources;
using static YotsubaShader.GlslSyntax.Methods.Constructors;

public struct Material
{
    public vec4 Tint;
}

// La comparten varios shaders. No tiene [ShaderStage], así que no es un shader por sí sola.
public class Tinted
{
    [uniform, layout(0, 0)]
    protected Material Params;

    protected vec4 Apply(vec4 color)
    {
        return color * Params.Tint;
    }
}

public class Orange : Tinted
{
    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment()
    {
        return Apply(vec4(1f, 0.5f, 0f, 1f));
    }
}
```
```csharp style=msl
using YotsubaShader.Language;
using YotsubaShader.MslSyntax;
using YotsubaShader.MslSyntax.Types;
using YotsubaShader.MslSyntax.Resources;
using static YotsubaShader.MslSyntax.Methods.Constructors;

public struct Material
{
    public float4 Tint;
}

// La comparten varios shaders. No tiene [ShaderStage], así que no es un shader por sí sola.
public class Tinted
{
    [constant, buffer(0)]
    protected Material Params;

    protected float4 Apply(float4 color)
    {
        return color * Params.Tint;
    }
}

public class Orange : Tinted
{
    [ShaderStage(Stage.Fragment)]
    public float4 Fragment()
    {
        return Apply(float4(1f, 0.5f, 0f, 1f));
    }
}
```
```csharp style=spirv
using YotsubaShader.Language;
using YotsubaShader.SpirvSyntax;
using YotsubaShader.SpirvSyntax.Types;
using YotsubaShader.SpirvSyntax.Resources;
using static YotsubaShader.SpirvSyntax.Methods.Constructors;

public struct Material
{
    public vec4 Tint;
}

// La comparten varios shaders. No tiene [ShaderStage], así que no es un shader por sí sola.
public class Tinted
{
    [Uniform] [DescriptorSet(0)] [Binding(0)]
    protected Material Params;

    protected vec4 Apply(vec4 color)
    {
        return color * Params.Tint;
    }
}

public class Orange : Tinted
{
    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment()
    {
        return Apply(vec4(1f, 0.5f, 0f, 1f));
    }
}
```
```csharp style=wgsl
using YotsubaShader.Language;
using YotsubaShader.WgslSyntax;
using YotsubaShader.WgslSyntax.Types;
using YotsubaShader.WgslSyntax.Resources;
using static YotsubaShader.WgslSyntax.Methods.Constructors;

public struct Material
{
    public vec4<float> Tint;
}

// La comparten varios shaders. No tiene [ShaderStage], así que no es un shader por sí sola.
public class Tinted
{
    [uniform, @group(0), @binding(0)]
    protected Material Params;

    protected vec4<float> Apply(vec4<float> color)
    {
        return color * Params.Tint;
    }
}

public class Orange : Tinted
{
    [ShaderStage(Stage.Fragment)]
    public vec4<float> Fragment()
    {
        return Apply(vec4f(1f, 0.5f, 0f, 1f));
    }
}
```

## Recursos

Todos los campos de recurso de la cadena de herencia forman parte del shader. Funcionan varios niveles, las clases `abstract` y las clases base genéricas. Los campos `private` también cuentan, pero solo los métodos de la clase base pueden leerlos.

```csharp
using YotsubaShader.Language;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax.Resources;
using static YotsubaShader.GlslSyntax.Methods.Constructors;

public struct Camera { public vec4 Color; }

public abstract class Scene
{
    [uniform, layout(0, 0)]
    protected Camera Frame;
}

public abstract class Surface<T> : Scene where T : struct
{
    [uniform, layout(0, 1)]
    protected T Settings;
}

public struct Paint { public vec4 Color; }

public class Wall : Surface<Paint>
{
    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment()
    {
        return Frame.Color * Settings.Color;   // bindings 0 y 1, los dos heredados
    }
}
```

Si una clase derivada oculta un campo con `new`, solo se usa el campo de la clase derivada.

Un campo sin atributos en una clase base, por ejemplo un valor que solo usas desde C#, no se notifica como `YS0310`. No se envía a la GPU.

## Los bindings se comparten en toda la cadena

La clase base y la derivada usan las mismas ranuras, así que cada recurso necesita la suya:

```csharp
using YotsubaShader.Language;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax.Resources;
using static YotsubaShader.GlslSyntax.Methods.Constructors;

public struct Data { public vec4 Color; }

public class Base
{
    [uniform, layout(0, 0)] public Data First;
}

public class Derived : Base
{
    [uniform, layout(0, 0)] public Data Second;   // error YS0302: la misma ranura que First

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment() { return First.Color + Second.Color; }
}
```

```text
error YS0302: 'Second' y 'First' usan el mismo set 0 y binding 0.
```

## Métodos

Los métodos heredados, `base.Metodo()` y los métodos ocultos con `new` funcionan.

```csharp
using YotsubaShader.Language;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax.Resources;
using static YotsubaShader.GlslSyntax.Methods.Constructors;

public class Base
{
    public vec4 Color() { return vec4(1f, 0f, 0f, 1f); }
}

public class Darker : Base
{
    public new vec4 Color() { return base.Color() * 0.5f; }   // la llamada se resuelve al compilar

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment() { return Color(); }
}
```

`virtual`, `abstract` y `override` no: en la GPU no hay despacho dinámico.

```csharp
using YotsubaShader.Language;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax.Resources;
using static YotsubaShader.GlslSyntax.Methods.Constructors;

public class Base
{
    public virtual vec4 Color() { return vec4(1f, 0f, 0f, 1f); }   // error YS0405
}

public class Green : Base
{
    public override vec4 Color() { return vec4(0f, 1f, 0f, 1f); }

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment() { return Color(); }
}
```

```text
error YS0405: 'Color' es virtual; en la GPU solo hay llamadas directas a métodos concretos.
```

## Las etapas no se heredan

Un método con `[ShaderStage]` pertenece a la clase que lo declara. Escribe las etapas en la clase que quieres compilar.

```csharp
using YotsubaShader.Language;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax.Resources;
using static YotsubaShader.GlslSyntax.Methods.Constructors;

public class Base
{
    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment() { return vec4(1f, 0f, 0f, 1f); }
}

// No compila nada: Derived no tiene etapas propias. Solo se compila Base.
public class Derived : Base { }
```

## Clases base en otro proyecto o en una DLL

Los campos de recurso se heredan desde un proyecto referenciado (`ProjectReference`) y desde una DLL compilada. En una DLL solo cuentan los campos con un atributo de Yotsuba Shader, como `[uniform, layout(0, 0)]`.

> [!WARNING]
> Todavía no se admiten los métodos de una clase base que esté fuera del proyecto del shader. Deja en su propio proyecto los métodos que llame tu shader.

## Ver también

- [Diagnósticos de recursos](diagnostics-resources.md)
- [Diagnósticos de métodos](diagnostics-methods.md)
