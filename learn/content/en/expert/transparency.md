---
title: Transparency
summary: Blending depends on the order. Learn to sort it, to avoid it, and to use an addition where the order does not matter.
order: 12
---

**The problem:** you have several pieces of glass, one in front of another. Depending on the order in which they are drawn, the image changes. And when you turn the camera, the colors jump.

## Why the order matters

Normal blending does this calculation with each piece of glass:

```csharp
color = glass * alpha + color * (1f - alpha);
```

Try it with one channel, red. Background `0`, one red glass (`1`) and one blue glass (`0` red), both with alpha `0.5`:

| Order | After the first | After the second |
| --- | --- | --- |
| Red and then blue | 0.5 | 0.25 |
| Blue and then red | 0 | 0.5 |

The same pieces of glass give twice as much red in one case as in the other. The correct one starts with the **farthest**.

Depth does not help either. If a piece of glass stores its distance, the ones behind it are dropped, and nothing is seen through the glass. That is why transparent objects **read** the depth, so that walls cover them, but **do not write it**.

## Three solutions

**1. Sort.** The game sorts the objects from far to near and draws them in that order. It is the most common. It fails when two objects cross each other or when one surrounds another.

**2. Do not blend.** With opacity `0.5`, one of every two pixels is dropped following a pattern. The pixels that remain are opaque and depth works. It is ideal for leaves, hair and characters that disappear near the camera. In exchange you see grain and you lose early-Z.

**3. Use a calculation where the order does not matter.** Addition is like that: `2 + 5` and `5 + 2` give the same.

## The weighted sum

**What do I need?** The average color of the pieces of glass in this pixel, and how much they cover together.

**The average color.** Add each color multiplied by its weight, and add the weights too. At the end, divide. What is near and what is opaque weighs more.

**How much they cover.** There is a difficulty here. Each glass lets through `1 - alpha` of the light, and to join them you have to **multiply**: two pieces of `0.5` let through `0.5 × 0.5 = 0.25`. But the GPU is adding.

The logarithm solves this, because it turns a multiplication into an addition:

| Glass | Lets through | `-log(lets through)` |
| --- | --- | --- |
| First | 0.5 | 0.693 |
| Second | 0.5 | 0.693 |
| Both | — | Sum: 1.386 |

And `exp(-1.386)` is `0.25`, exactly the multiplication. Remember this trick: **if you need to multiply and can only add, add logarithms.**

This technique is called *weighted blended order-independent transparency*. You will see it written as **OIT**.

## The shader

Create `Crystals.cs`. It has the usual way and the way with additions:

```csharp title="Crystals.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct CrystalsSettings
{
    public float Time;
    public float Opacity;  // ui: 0.05..0.95 default 0.6
    public int Count;     // ui: 1..32 default 9
    public int Order;       // ui: 0..1 default 0
}

// Places the crystals and calculates their color. Order 1 draws the same crystals, but starts with the last one.
public abstract class Glasses : Scene
{
    [uniform, layout(0, 1)] protected CrystalsSettings Settings;

    protected Pixel Put(VertexIn vertex, int copy)
    {
        int which = Settings.Order == 0 ? copy : Settings.Count - 1 - copy;
        float a = which * 2.39996f + Settings.Time * 0.4f;
        float r = 0.2f + 0.09f * which;
        vec3 p = vertex.Position * 0.4f + new vec3(cos(a) * r, sin(a * 1.7f + which) * 0.35f, sin(a) * r);
        Pixel pixel = Place(p, vertex.Normal, vertex);
        pixel.Uv = new vec2(which, 0f);
        return pixel;
    }

    // xyz: the color. w: the opacity.
    protected vec4 Glass(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        float edge = 1f - abs(dot(n, ToCamera(pixel.Point)));
        vec3 tone = 0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + pixel.Uv.X * 1.3f);
        vec3 color = tone * (0.6f + 0.6f * max(dot(n, ToLightSource()), 0f)) + pow(edge, 4f) * 0.5f;
        return new vec4(color, clamp(Settings.Opacity * (0.5f + edge), 0f, 0.95f));
    }
}

// The usual way: each crystal mixes with what is already there. The result depends on the order.
public class Crystals : Glasses
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex, [gl_InstanceIndex] int copy)
    {
        return Put(vertex, copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return Glass(pixel);
    }
}

public struct OutputCrystal
{
    [location(0)] public vec4 Covered;    // how much the background is covered
    [location(1)] public vec4 Sum;      // xyz: added colors, w: added weights
}

// Only additions. Adding in another order gives the same result.
public class AddCrystals : Glasses
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex, [gl_InstanceIndex] int copy)
    {
        return Put(vertex, copy);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputCrystal Fragment(PixelIn pixel)
    {
        vec4 glass = Glass(pixel);
        // What is near weighs more than what is far.
        float d = distance(pixel.Point, Three(Data.CameraPosition));
        float weight = clamp(80f / (d * d * d * d), 0.01f, 40f);

        OutputCrystal output;
        output.Sum = new vec4(glass.X, glass.Y, glass.Z, glass.W * weight);
        output.Covered = new vec4(new vec3(-log(1f - glass.W)), 1f);
        return output;
    }
}

// The last step: divides by the weights and lets the background show.
public class JoinCrystals : Canvas
{
    [layout(0, 1)] protected sampler2D Sum;
    [layout(0, 2)] protected sampler2D Covered;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 s = textureLod(Sum, pixel.Uv, 0f);
        float passing = exp(-textureLod(Covered, pixel.Uv, 0f).X);
        vec3 average = new vec3(s.X, s.Y, s.Z) / max(s.W, 0.0001f);

        vec2 p = Center(pixel.Uv);
        vec3 background = mix(new vec3(0.1f, 0.1f, 0.14f), new vec3(0.2f, 0.19f, 0.26f), step(0.5f, fract(floor(p.X * 5f) * 0.5f + floor(p.Y * 5f) * 0.5f)));
        if (s.W < 0.0001f) { return new vec4(background, 1f); }    // there is no crystal here
        return new vec4(mix(average, background, passing), 1f);
    }
}
```

`AddCrystals` returns two images, as in chapter 10, and both are drawn with **Add** blending. That blending multiplies the color by the alpha before adding it. That is why the weight goes in the alpha of `Sum`: the color arrives already multiplied and the weights add up on their own.

![Top, both orders with the usual blending; bottom, both orders with additions](../../assets/expert/cristales.jpg)

## See it

1. Choose `Crystals`. In **Model** choose **Cube**. In **Drawing**, set **Instances** to `9`, **Blending** to **Transparency**, and turn off **Depth test**.
2. Change `Order` from `0` to `1`. The image changes, even though the pieces of glass are in the same place.
3. Change to `AddCrystals`, with **Blending** at **Add**. Add `JoinCrystals`. For `Covered`, choose `1. AddCrystals`, and for `Sum`, `1. AddCrystals, output 2`.
4. Change `Order` again. Now the image does not change.

![Changing the order with both techniques](../../assets/expert/en/see-transparency.mp4)

In your engine, these two images must start at `0`, and they need a format that stores numbers larger than `1`, such as `RGBA16F`.

## When to use each one

| Technique | Good for | Bad for |
| --- | --- | --- |
| Sorting | Few objects: windows, water | Objects that cross each other |
| Dropping with a pattern | Vegetation, hair, fading characters | Clean glass |
| Weighted sum | Smoke, particles, many pieces of glass | A very opaque surface in front of others: the color behind shows too much |
| Only adding (**Add**) | Fire, sparks, magic | Anything that has to darken |

Look at the last row. Fire particles are drawn with **Add** because they are light, and that way they never have to be sorted.

## Challenges

1. Write the second solution: drop pixels with `Noise.Random` according to the alpha.
2. Change the power of the weight, `d * d * d * d`, to `d`. Which pieces of glass stand out more now?
3. Put an opaque model in the middle of the glass. Which pass has to go first?

## Explain it yourself

Explain to someone who cannot program why the order matters when you blend glass and does not matter when you add lights.
