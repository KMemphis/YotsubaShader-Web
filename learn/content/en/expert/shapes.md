---
title: Shapes from distances
summary: A single distance function gives the shape, the edge, the shadow and the glow. This is called an SDF.
order: 5
---

**The problem:** you want an icon, a frame or a symbol that looks perfect at any size, with an edge, a shadow and a glow. With an image you need several textures, and when you get closer you see the pixels.

## The idea

Instead of storing the pixels of the shape, use a function that answers a single question: **how far is this point from the edge?**

- If the result is negative, the point is inside.
- If it is zero, it is exactly on the edge.
- If it is positive, it is outside.

That function is called a **signed distance function**, and that is why you will see it written as **SDF**.

The color of the shape is the least important part. What is valuable is that the number says **how much is left**, and everything else is built from that:

| You want | Calculation with `d` |
| --- | --- |
| To fill the shape | `d < 0` |
| An edge | `abs(d) - thickness` |
| To make it larger and rounder | `d - amount` |
| A glow around it | `exp(-d * strength)` |
| A shadow | The same function, at a shifted point |

## The numbers of a circle

The distance from a point to the center is `length(p)`. If you subtract the radius, you get the distance to the edge. With radius `0.3`:

| Point | `length(p)` | `length(p) - 0.3` | Where it is |
| --- | --- | --- | --- |
| 0, 0 | 0 | -0.3 | At the center |
| 0.3, 0 | 0.3 | 0 | On the edge |
| 0, 0.5 | 0.5 | 0.2 | Outside, 0.2 from the edge |

## The numbers of a box

**What do I need?** The distance to a rectangle.

1. The box is the same in its four corners. `abs(p)` takes any point to the top right corner, so you only have to solve one.
2. Subtract half the size. `q` says how far you are past the side in each direction.
3. Outside the box, the distance is the length of what you are past: `length(max(q, 0))`.
4. Inside, both numbers are negative. The nearest side is the larger one: `max(q.X, q.Y)`.

To round the corners, you make the box a little smaller and subtract that same amount at the end.

## Joining shapes

`min(a, b)` keeps the shorter distance, and that **joins** the two shapes. Other operations are just as easy:

| Operation | Calculation |
| --- | --- |
| Join | `min(a, b)` |
| Keep what they share | `max(a, b)` |
| Remove `b` from `a` | `max(a, -b)` |
| Join smoothly | `SmoothUnion(a, b, k)` |

`SmoothUnion` does the same as `min`, but when the two distances are similar, it lowers the result a little more. When the distance goes down, the shape grows, exactly in the area where they touch. `k` says how similar they have to be for that to happen.

Create `Shapes.cs`. You will use it in many chapters:

```csharp title="Shapes.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public static class Shapes
{
    public static float Circle(vec2 p, float radius)
    {
        return length(p) - radius;
    }

    public static float Box(vec2 p, vec2 halfSize, float corner)
    {
        vec2 q = abs(p) - halfSize + corner;
        return length(max(q, new vec2(0f))) + min(max(q.X, q.Y), 0f) - corner;
    }

    // Joins two shapes and rounds the area where they touch.
    public static float SmoothUnion(float a, float b, float k)
    {
        float h = max(k - abs(a - b), 0f) / k;
        return min(a, b) - h * h * k * 0.25f;
    }

    // How much of this pixel the shape covers, between 0 and 1.
    public static float Covers(float d)
    {
        return clamp(0.5f - d / fwidth(d), 0f, 1f);
    }

    public static vec2 Rotate(vec2 p, float angle)
    {
        float c = cos(angle);
        float s = sin(angle);
        return new vec2(p.X * c - p.Y * s, p.X * s + p.Y * c);
    }
}
```

`Covers` is the calculation from the previous chapter: it turns the distance into the part of the pixel that is covered.

## An emblem

You will draw a rotated frame, a circle and three gems that turn and melt into it. Everything comes from **one** function, `Distance`. Create `Emblem.cs`:

```csharp title="Emblem.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct EmblemSettings
{
    public float Blend;     // ui: 0.01..0.6 default 0.25
    public float Edge;     // ui: 0..0.06 default 0.02
    public float Shine;    // ui: 0..2 default 1
    public float Shadow;    // ui: 0..1 default 0.6
}

public class Emblem : Canvas
{
    [uniform, layout(0, 1)]
    protected EmblemSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // The whole image comes from this function: a rotated frame, a circle and three gems joined smoothly.
    private float Distance(vec2 p)
    {
        float frame = abs(Shapes.Box(Shapes.Rotate(p, 0.7854f), new vec2(0.52f), 0.1f)) - 0.03f;
        float center = Shapes.Circle(p, 0.22f);
        float angle = Data.Time * 0.6f;
        for (int i = 0; i < 3; i++)
        {
            float a = angle + i * 2.0944f;
            center = Shapes.SmoothUnion(center, Shapes.Circle(p - new vec2(cos(a), sin(a)) * 0.34f, 0.09f), Settings.Blend);
        }
        return min(frame, center);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 p = Center(pixel.Uv);
        float d = Distance(p);
        float shadow = Distance(p - new vec2(0.03f, -0.05f));

        vec3 color = new vec3(0.05f, 0.06f, 0.1f) * (1.2f - 0.4f * length(p));
        color *= 1f - Settings.Shadow * (1f - smoothstep(-0.02f, 0.12f, shadow));
        color += new vec3(1f, 0.35f, 0.12f) * (exp(-max(d, 0f) * 9f) * 0.55f * Settings.Shine);

        vec3 fill = mix(new vec3(0.75f, 0.12f, 0.1f), new vec3(1f, 0.72f, 0.3f), clamp(-d * 7f, 0f, 1f));
        color = mix(color, fill, Shapes.Covers(d));
        color = mix(color, new vec3(1f, 0.92f, 0.75f), Shapes.Covers(abs(d) - Settings.Edge * 0.5f) * step(0.001f, Settings.Edge));
        return new vec4(color, 1f);
    }
}
```

The order of the layers is the order in which you would paint them by hand: background, shadow, glow, fill and edge. Notice that `Distance` is called only twice, once for the shape and once for the shadow. The fill, the edge and the glow use the same number `d`.

![The emblem: a single distance, five layers](../../assets/expert/emblema.jpg)

## See it

1. Choose `Emblem` and press the play button.
2. Lower `Blend` to `0.01`: the gems separate. Raise it to `0.6`: they melt together.
3. Move `Edge`, `Shine` and `Shadow`.

![Moving Blend, Edge, Shine and Shadow on the emblem](../../assets/expert/en/see-shapes.mp4)

## In a game

- **Interface:** buttons, frames, health bars and cooldown circles, sharp at any resolution.
- **Text:** many engines store in a texture the distance to the edge of each letter. That way a small texture gives large, clean letters.
- **Marks on the ground:** attack areas and danger zones that change size.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| Simple shapes that change or are animated | A drawing with many details made by hand |
| Edges, glows and shadows that depend on the shape | An image that is always seen at the same size |

## Challenges

1. Draw a moon: a circle with another one removed from it.
2. Make a circular cooldown bar. Which part of the ring is seen at each time? Hint: `atan` gives the angle.
3. Turn the edge into a dotted line.

## Explain it yourself

Explain why an image that only says "inside" or "outside" cannot give you a glow, and a distance can.
