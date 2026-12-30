---
title: Full screen without buffers
summary: Three vertices made up from the vertex number cover the whole image. No model and no data.
order: 3
---

**The problem:** many effects do not draw a model. They draw the whole screen: a blur, a sky, a map, a background. Until now you needed a rectangle stored in a buffer just to cover the pixels.

## The idea

**What do I need?** Every pixel of the screen must run ⟦Fragment⟧.

**And for that?** A triangle that covers the whole screen.

**And where do its vertices come from?** This is the new part: **from nowhere**. The ⟦Vertex⟧ method does not have to receive data. It can ask only for the number of the vertex it is calculating, `gl_VertexIndex`, and make up the position from it.

On the screen, `X` goes from `-1` (left) to `1` (right), and the vertical does the same. Three vertices are enough:

| Vertex number | x | y |
| --- | --- | --- |
| 0 | -1 | -1 |
| 1 | 3 | -1 |
| 2 | -1 | 3 |

The triangle is larger than the screen. The GPU cuts off what is outside, and what remains is the complete rectangle.

**Why one triangle and not two?** With two triangles there is a diagonal line where they meet. The blocks of 2 × 2 pixels that fall on that line are calculated twice, once for each triangle. With only one there is no line.

## The canvas

This class will be the base of every full-screen shader. Create `Canvas.cs`:

```csharp title="Canvas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct CanvasPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;
}

public struct CanvasPixelIn
{
    [location(0)] public vec2 Uv;
}

public struct CanvasData
{
    public vec2 Resolution;
    public float Time;
}

public abstract class Canvas
{
    [uniform, layout(0, 0)]
    protected CanvasData Data;

    // Three vertices without any buffer: (-1,-1), (3,-1) and (-1,3).
    protected static CanvasPixel Cover(int index)
    {
        float x = index == 1 ? 3f : -1f;
        float y = index == 2 ? 3f : -1f;

        CanvasPixel pixel;
        pixel.Screen = new vec4(x, y, 0f, 1f);
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;
        return pixel;
    }

    // The center is 0 and the height goes from -1 to 1. A circle is round in any window.
    protected vec2 Center(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Data.Resolution.X / Data.Resolution.Y, p.Y);
    }

    // An offset on the canvas, written as an offset in UV.
    protected vec2 InUv(vec2 v)
    {
        return new vec2(v.X * Data.Resolution.Y / Data.Resolution.X, v.Y) * 0.5f;
    }
}
```

`Cover` writes the table above with two questions: vertex 1 is the only one with `x = 3`, and vertex 2 is the only one with `y = 3`.

`Center` turns the UVs into coordinates that are easier to draw with:

| Place on the screen (1600 × 900) | UV | After `Center` |
| --- | --- | --- |
| Center | 0.5, 0.5 | 0, 0 |
| Top edge | 0.5, 1 | 0, 1 |
| Right edge | 1, 0.5 | 1.78, 0 |

Dividing by the height keeps shapes from being stretched. Without it, a circle would look oval in a wide window.

## Try it

To check the canvas, create a tiny shader that paints its own coordinates:

```csharp title="ShowCanvas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// Paints the coordinates of the canvas: red to the right, green up, and a circle every 0.25.
public class ShowCanvas : Canvas
{
    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 p = Center(pixel.Uv);
        vec3 color = new vec3(p.X * 0.5f + 0.5f, p.Y * 0.5f + 0.5f, 0.35f) * 0.7f;

        // Distance to the nearest circle, measured from the center.
        float circle = abs(fract(length(p) * 4f - 0.5f) - 0.5f);
        color += (1f - smoothstep(0.02f, 0.05f, circle)) * 0.5f;
        return new vec4(color, 1f);
    }
}
```

![The result: lines at a fixed distance, and circles that are round](../../assets/expert/lienzo.jpg)

## See it

1. Choose `ShowCanvas` in the list.
2. The **Model** section does not appear: the shader asks for no model.
3. In **Drawing**, **Vertices** is `3`. Change it to `2`: nothing is drawn, because one vertex is missing to form the triangle.
4. Change the size of the window. The circles are still round.

![Choosing ShowCanvas and changing the number of vertices](../../assets/expert/en/see-screen.mp4)

## What you just learned is bigger than it looks

The vertex number is data that the GPU gives you for free. With it you can calculate **any** position: a circle, a ribbon, a grid, a blade of grass. In chapters 16 and 19 you will draw thousands of objects with this same idea.

## When to use it

| Use it | Do not use it |
| --- | --- |
| Full-screen effects | Models made by an artist |
| Shapes calculated with a formula | Shapes where each vertex has its own data that no formula gives |

In your engine, the call is the one that draws without a vertex buffer, with 3 vertices. It is usually called `Draw(3)` or `DrawProcedural`.

## Challenges

1. Draw a square in the center with 6 vertices. Hint: write the table with the six pairs of numbers first.
2. Draw a circle with 32 triangles. Which vertices of each triangle are at the center? Hint: the remainder of dividing the number by 3 says which corner it is.
3. Make `Center` put `0, 0` at the bottom left corner. What would that be useful for?

## Explain it yourself

Explain why the triangle reaches `3` and not `1`. Make a drawing.
