---
title: Inheritance
summary: "Share resources and methods between shaders with a base class: what is inherited and what is not."
order: 9
---

A shader class can derive from another class. Put in the base class what several shaders share: uniform buffers, textures, samplers and helper methods.

> [!IMPORTANT]
> Inherited resources need a version of the CLI and of the analyzer newer than 1.1.3. With 1.1.3, declare them in the shader class.

## A base class with a resource and a method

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

// Shared by several shaders. It has no [ShaderStage], so it is not a shader by itself.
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

// Shared by several shaders. It has no [ShaderStage], so it is not a shader by itself.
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

// Shared by several shaders. It has no [ShaderStage], so it is not a shader by itself.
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

// Shared by several shaders. It has no [ShaderStage], so it is not a shader by itself.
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

// Shared by several shaders. It has no [ShaderStage], so it is not a shader by itself.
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

## Resources

Every resource field of the whole chain is part of the shader. Several levels, `abstract` classes and generic base classes work. `private` fields count too, but then only the methods of the base class can read them.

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
        return Frame.Color * Settings.Color;   // bindings 0 and 1, both inherited
    }
}
```

If a derived class hides a field with `new`, only the field of the derived class is used.

A field without attributes in a base class, such as a value you only use from C#, is not reported as `YS0310`. It is not sent to the GPU.

## Bindings are shared by the whole chain

The base class and the derived class use the same slots, so each one needs its own:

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
    [uniform, layout(0, 0)] public Data Second;   // error YS0302: same slot as First

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment() { return First.Color + Second.Color; }
}
```

```text
error YS0302: 'Second' and 'First' use the same set 0 and binding 0.
```

## Methods

Inherited methods, `base.Method()` and methods hidden with `new` work.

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
    public new vec4 Color() { return base.Color() * 0.5f; }   // the call is resolved at compile time

    [ShaderStage(Stage.Fragment)]
    public vec4 Fragment() { return Color(); }
}
```

`virtual`, `abstract` and `override` do not: the GPU has no dynamic dispatch.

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
error YS0405: 'Color' is virtual; on the GPU there are only direct calls to concrete methods.
```

## Stages are not inherited

A method with `[ShaderStage]` belongs to the class that declares it. Write the stages in the class you want to compile.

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

// Compiles nothing: Derived has no stage of its own. Only Base is compiled.
public class Derived : Base { }
```

## Base classes in another project or in a DLL

Resource fields are inherited from a referenced project (`ProjectReference`) and from a compiled DLL. In a DLL, only fields with a Yotsuba Shader attribute count, such as `[uniform, layout(0, 0)]`.

> [!WARNING]
> Methods of a base class that lives outside the shader project are not supported yet. Keep the methods your shader calls in its own project.

## See also

- [Resource diagnostics](diagnostics-resources.md)
- [Method diagnostics](diagnostics-methods.md)
