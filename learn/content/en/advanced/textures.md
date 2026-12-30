---
title: A model with several textures
summary: What each texture of a model keeps, why there are several, and how to read them from a base class.
order: 7
---

**What you want to achieve:** give each part of the model its own color and its own material.

**What do you need?** A different value for each pixel of the model. That is exactly what a texture gives.

## A texture is a table of numbers

We usually think that a texture is a photo. For a shader it is a table: you give it a UV coordinate and it returns four numbers, `X`, `Y`, `Z` and `W`. Those numbers can be a color, and they can also be anything else.

The models of this tutorial bring three textures:

| Texture | What it keeps | Where the value is |
| --- | --- | --- |
| Color | The color of the surface | `X`, `Y`, `Z` |
| Normal | Where each small detail faces | `X`, `Y`, `Z` |
| Roughness and metal | Whether it is rough or smooth, and whether it is metal | `Y` is the roughness, `Z` is the metal |

**Roughness** goes from `0`, very polished, to `1`, very rough. **Metal** is usually `0` or `1`: something is metal or it is not.

## First, two color conversions

In the previous chapter you saw that you have to calculate with amounts of light. Color images are saved ready for the screen, so you have to convert them when you read them. Create `Color.cs`:

```csharp title="Color.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public static class Color
{
    // The color of an image becomes an amount of light, so we can calculate with it.
    public static vec3 ToLight(vec3 color)
    {
        return pow(color, new vec3(2.2f));
    }

    // The amount of light becomes a screen color, between 0 and 1.
    public static vec3 ToScreen(vec3 light)
    {
        vec3 x = light * 0.8f;
        vec3 curve = x * (x * 2.51f + 0.03f) / (x * (x * 2.43f + 0.59f) + 0.14f);
        return pow(clamp(curve, new vec3(0f), new vec3(1f)), new vec3(1f / 2.2f));
    }
}
```

`ToLight` undoes the conversion of the image. `ToScreen` goes the other way, and it also solves another problem: an effect can produce much more light than `1`, and the screen cannot show it. The curve leaves small values almost the same and compresses big ones, so the lightest areas do not become a white spot.

The normals, the roughness and the metal **are not converted**. They are not colors: they are measurements.

## The base class of the models

Create `Model.cs`. It derives from `Scene`, so it already has the scene data and the direction functions:

```csharp title="Model.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public abstract class Model : Scene
{
    [layout(0, 2)] protected sampler2D ColorMap;
    [layout(0, 3)] protected sampler2D NormalMap;
    [layout(0, 4)] protected sampler2D RoughnessMetalMap;

    protected vec3 ReadColor(vec2 uv)
    {
        return Color.ToLight(Three(texture(ColorMap, uv)));
    }

    protected float ReadRoughness(vec2 uv)
    {
        return max(texture(RoughnessMetalMap, uv).Y, 0.05f);
    }

    protected float ReadMetal(vec2 uv)
    {
        return texture(RoughnessMetalMap, uv).Z;
    }
}
```

{{glsl msl wgsl spirv: The textures use the numbers `2`, `3` and `4`, because `0` is `Data` and `1` stays free for the settings of each shader.}}{{hlsl: The textures use `t0`, `t1` and `t2`, because in HLSL they have their own count: the data goes apart, with `b0` for `Data` and `b1` for the settings of each shader.}}{{hlsl msl wgsl:  `Filter` is a sampler: it says how a texture is read when the point falls between two pixels of the image. The three textures use the same one.}}{{msl:  In Metal, reading a texture gives a `vec4<float>`, so the class adds another version of `Three` that accepts it.}}

`max(..., 0.05f)` avoids a roughness of zero. With zero, the highlight formula that you will see later would divide by zero.

## Look at the textures

Create `ViewTextures.cs`:

```csharp title="ViewTextures.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct ViewSettings
{
    public int Map;     // ui: 0..3 default 0
}

public class ViewTextures : Model
{
    [uniform, layout(0, 1)]
    protected ViewSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 color = Three(texture(ColorMap, pixel.Uv));

        if (Settings.Map == 1)
        {
            color = Three(texture(NormalMap, pixel.Uv));
        }
        if (Settings.Map == 2)
        {
            color = new vec3(ReadRoughness(pixel.Uv));
        }
        if (Settings.Map == 3)
        {
            color = new vec3(ReadMetal(pixel.Uv));
        }

        return new vec4(color, 1f);
    }
}
```

Choose it, set the dragon in **Shape** and move **Map**:

![Choose the shader with the dragon, move Map and look at the Textures column](../../assets/advanced/en/see-textures.mp4)

![The dragon with its color texture, its normal texture and its roughness](../../assets/advanced/texturas.jpg)

In the **Textures** column you will see that the Shader Viewer has connected each texture by its name. `NormalMap` receives the normal texture because it contains "Norm", and `RoughnessMetalMap` contains "Rough". If you use another name and it does not get it right, choose the texture in the **From the model** group.

## Reason before you go on

A texture is a value that you can use **for anything**. The fact that it is called roughness does not force you to use it for light:

- `ReadMetal(uv)` is a mask of the metal parts. Multiply an effect by it and only the metal will shine.
- The blue of the color texture, minus the red, is a mask of the blue parts.

This is how you make an effect respect the details of the model.

## Challenges

1. Show only the blue parts of the dragon: `Saturate(color.Z - color.X)`.
2. Paint the rough areas red and the smooth ones blue with `mix`.
3. Change the color of the golden parts without touching the rest. Which two channels are high in gold?
