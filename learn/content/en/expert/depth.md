---
title: Depth and early-Z
summary: The GPU can skip the pixels nobody will see. Learn not to get in its way.
order: 9
---

**The problem:** in a scene, some objects cover others. If you first draw a mountain and then a wall in front of it, the GPU calculated the mountain for nothing.

## The idea

Beside the image there is another one of the same size that stores one number per pixel: **how far away the thing seen there is**. It is the **depth buffer**. Before writing a color, the GPU compares:

- if the new point is nearer, it writes it and stores its distance;
- if it is farther, it drops it.

What matters is **when** it compares. It can do it after ⟦Fragment⟧ or before. If it does it before, it does not run your shader on the covered pixels. That is called **early-Z**, and the GPU does it by itself whenever it can.

## When it cannot

The GPU can only compare first if your shader is not going to change the result of the comparison. Two things prevent it:

| In ⟦Fragment⟧ | Why it prevents it |
| --- | --- |
| `discard()` | The pixel could disappear. Until the end, nobody knows whether its distance must be stored |
| Writing the depth by hand | The distance is not known until the shader finishes |

Notice that it is enough for the `discard()` **to be written**. Even if it never happens, the GPU cannot know that.

## Check it

This shader draws 24 layers that cover the whole screen, one behind another. Only the first one is seen. Create `Layers.cs`:

```csharp title="Layers.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct LayersSettings
{
    public int Count;     // ui: 1..64 default 24
    public int Order;       // ui: 0..1 default 0
    public int Work;     // ui: 1..12 default 6
}

public struct LayerPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;
    [location(1)] public float Which;
}

public struct LayerPixelIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public float Which;
}

// Many opaque layers, one behind another. Order 0: the nearest first. Order 1: the farthest first.
public abstract class LayerStack
{
    [uniform, layout(0, 0)] protected LayersSettings Settings;

    protected LayerPixel Put(int vertex, int which)
    {
        float x = vertex == 1 || vertex == 2 || vertex == 4 ? 1f : -1f;
        float y = vertex == 2 || vertex == 4 || vertex == 5 ? 1f : -1f;
        int slot = Settings.Order == 0 ? which : Settings.Count - 1 - which;
        float background = (slot + 1f) / (Settings.Count + 1f);

        LayerPixel o;
        o.Screen = new vec4(x, y, background, 1f);
        if (which >= Settings.Count) { o.Screen = new vec4(0f, 0f, 0f, 0f); }
        o.Uv = new vec2(x, y);
        o.Which = slot;
        return o;
    }

    // Expensive on purpose.
    protected vec4 Paint(LayerPixelIn pixel)
    {
        float n = Noise.Layers(new vec3(pixel.Uv.X * 4f, pixel.Uv.Y * 4f, pixel.Which), Settings.Work);
        vec3 tone = 0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + pixel.Which * 0.7f);
        return new vec4(tone * n, 1f);
    }
}

public class Layers : LayerStack
{
    [ShaderStage(Stage.Vertex)]
    public LayerPixel Vertex([gl_VertexIndex] int vertex, [gl_InstanceIndex] int which)
    {
        return Put(vertex, which);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(LayerPixelIn pixel)
    {
        return Paint(pixel);
    }
}

// The same, with a discard that never happens. The GPU cannot know that before running the shader.
public class LayersWithDiscard : LayerStack
{
    [ShaderStage(Stage.Vertex)]
    public LayerPixel Vertex([gl_VertexIndex] int vertex, [gl_InstanceIndex] int which)
    {
        return Put(vertex, which);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(LayerPixelIn pixel)
    {
        vec4 color = Paint(pixel);
        if (color.X > 100f) { discard(); }
        return color;
    }
}
```

`Layers` and `LayersWithDiscard` give **exactly the same image**. The only difference is one line that never happens.

These are the milliseconds measured on a Mac with the Shader Viewer, at 1348 × 684:

| Shader | Time |
| --- | --- |
| A single layer | 1.3 ms |
| 24 layers, without `discard()` | 1.4 ms |
| 24 layers with `discard()`, nearest first | 9.8 ms |
| 24 layers with `discard()`, farthest first | 12.4 ms |

Without `discard()`, drawing 24 layers costs almost the same as drawing one. With `discard()`, it costs seven times more. Your numbers will be different, but the proportion will be similar.

## See it

1. Choose `Layers`. In **Drawing**, set **Vertices** to `6`, **Instances** to `24` and turn on **Depth test**.
2. Look at the GPU time beside the name of the pass.
3. Change to `LayersWithDiscard` with the same settings. The image is the same and the time goes up.
4. Set `Order` to `1`: now the farthest is drawn first.

![Comparing the time of Layers and LayersWithDiscard](../../assets/expert/en/see-depth.mp4)

> On some graphics cards, the order also matters without `discard()`: if you draw what is far first, each new layer is nearer than the previous one and nothing is dropped. Apple GPUs and those in phones solve that before painting, and that is why it does not show here.

## What to do in a game

1. **Draw opaque objects from near to far.** That way what is near covers the rest from the start.
2. **Leave the objects with `discard()` for the end**: leaves, fences, the dissolve effect.
3. **Do not write `discard()` in a shader that almost never uses it.** Make two versions: a normal one and one that cuts, and use the second only while the effect lasts.
4. **If the shader is very expensive, do a pass before it.** First draw the whole scene storing only the depth, without color. Then draw it again with the expensive shader: each pixel is calculated only once.

## Depth numbers are not spread evenly

With a perspective camera, the stored value changes a lot up close and very little far away. That is why, in the distance, two surfaces that are very close together can flicker: their distances are rounded to the same number.

Two remedies: do not place the near plane of the camera too close, and use **reversed depth**, with `1` near and `0` far. Decimal numbers have more precision near zero, and that makes up for it.

## Challenges

1. Raise `Work` to `12`. Which of the two shaders gets worse? Why?
2. Look for a `discard()` in one of your shaders. Could you make two versions?
3. A depth pass draws all the triangles twice. In which scene is it not worth it?

## Explain it yourself

Explain why a line that **never** runs can make a shader seven times slower.
