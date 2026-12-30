---
title: Derivatives
summary: How much a number changes from one pixel to the next. It gives you perfect edges, clean lines and normals without data.
order: 4
---

**The problem:** an edge made with `step` has stairs. An edge made with `smoothstep(0.3f, 0.32f, x)` looks good at one distance, blurry up close and jagged from far away. That `0.02` does not work for every size.

## The idea

**What do I need?** The edge must always measure **one pixel**, whatever the size of the shape.

**And for that?** I need to know how much my number changes between one pixel and the one beside it.

That is a **derivative**. The GPU calculates it by subtracting the values inside each block of 2 × 2 pixels:

| Function | What it gives |
| --- | --- |
| `dFdx(v)` | How much `v` changes when you move one pixel horizontally |
| `dFdy(v)` | How much `v` changes when you move one pixel vertically |
| `fwidth(v)` | The sum of both changes, without sign |

## The numbers

Suppose `d` is the distance to an edge: negative inside, positive outside. And suppose it changes by `0.01` per pixel.

`d / fwidth(d)` turns that distance into **pixels**. Then you flip it and cut it between 0 and 1:

| `d` | `d / fwidth(d)` | `0.5 - that` | Between 0 and 1 | Meaning |
| --- | --- | --- | --- | --- |
| -0.02 | -2 | 2.5 | 1 | Inside |
| -0.0025 | -0.25 | 0.75 | 0.75 | The shape covers three quarters of the pixel |
| 0 | 0 | 0.5 | 0.5 | The edge goes through the middle |
| 0.0025 | 0.25 | 0.25 | 0.25 | It covers a quarter |
| 0.02 | 2 | -1.5 | 0 | Outside |

The result is **how much of the pixel is covered**. If you move closer to the shape, the change per pixel is smaller and the division makes up for it. The edge always measures one pixel.

## An infinite floor of lines

This shader draws a grid that reaches the horizon. It has three methods so that you can see the difference. Create `FloorGrid.cs`:

```csharp title="FloorGrid.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct GridSettings
{
    public int Method;      // ui: 0..2 default 2
    public float Thickness;    // ui: 0.005..0.2 default 0.04
}

// An infinite floor of lines. 0: hard cut, 1: one-pixel edge, 2: it also fades before it turns into noise.
public class FloorGrid : Canvas
{
    [uniform, layout(0, 1)]
    protected GridSettings Settings;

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
        float drop = max(0.25f - p.Y, 0.0005f);
        vec2 floorPoint = new vec2(p.X, 1f) / drop * 1.5f + new vec2(0f, Data.Time * 0.5f);

        // How much the floor changes from one pixel to the next.
        vec2 stride = max(fwidth(floorPoint), new vec2(0.00001f));
        vec2 distance = abs(fract(floorPoint - 0.5f) - 0.5f);
        vec2 line = step(distance, new vec2(Settings.Thickness * 0.5f));

        if (Settings.Method > 0)
        {
            line = clamp((Settings.Thickness * 0.5f - distance) / stride + 0.5f, new vec2(0f), new vec2(1f));
        }
        if (Settings.Method > 1)
        {
            // When a line is thinner than a pixel, its average value is used.
            vec2 width = max(new vec2(Settings.Thickness), stride);
            line = clamp((width * 0.5f - distance) / stride + 0.5f, new vec2(0f), new vec2(1f)) * (Settings.Thickness / width);
            vec2 far = clamp(stride * 2f - 1f, new vec2(0f), new vec2(1f));
            line = line + (new vec2(Settings.Thickness) - line) * far;
        }

        float l = max(line.X, line.Y);
        vec3 color = mix(new vec3(0.02f, 0.025f, 0.05f), new vec3(0.25f, 0.85f, 1f), l);
        vec3 sky = new vec3(0.02f, 0.03f, 0.07f) + new vec3(0.1f, 0.25f, 0.4f) * exp(-abs(p.Y - 0.25f) * 6f);
        return new vec4(p.Y > 0.25f ? sky : color + sky * 0.4f, 1f);
    }
}
```

Read it in parts:

1. **The floor.** A point near the horizon is farther away. That is why you divide by what is left to reach the horizon.
2. **The distance to the line.** `fract` repeats from 0 to 1. When you subtract 0.5 and remove the sign, you get the distance to the nearest line.
3. **Method 0.** `step` decides yes or no. There are stairs, and flickering dots appear in the distance.
4. **Method 1.** It uses `fwidth`. The edges are smooth, but in the distance the lines fill the whole image.
5. **Method 2.** When a line is thinner than a pixel, it is drawn one pixel wide and **weaker**, in the same proportion. In the distance, where several lines already fit in one pixel, it uses the average color.

![The three methods: hard cut, one-pixel edge and line with its average brightness](../../assets/expert/reticula.jpg)

The idea of method 2 is useful for much more than lines: **when a detail is smaller than a pixel, do not draw it; draw its average.** Chapter 8 uses the same idea with textures.

## Normals without data

Derivatives also work with vectors. `dFdx(pixel.Point)` is the arrow that goes from the point of this pixel to the point of the next pixel. It is an arrow **on the surface**. `dFdy` gives another one. The direction perpendicular to both is the normal of the triangle, and `cross` calculates it.

```csharp title="Facets.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct FacetsSettings
{
    public float Flat;     // ui: 0..1 default 1
    public float Warp;   // ui: 0..1 default 0.6
}

public class Facets : Scene
{
    [uniform, layout(0, 1)]
    protected FacetsSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // Moves each vertex. The normal that came with the model no longer belongs to this shape.
        vec3 p = vertex.Position;
        float height = Noise.Smooth(p * 2.2f + 4f) + 0.4f * Noise.Smooth(p * 5f + 9f) - 0.7f;
        return Place(p * (1f + height * Settings.Warp), vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // Two directions on the triangle. The one perpendicular to both is the normal of the triangle.
        vec3 flat = normalize(cross(dFdx(pixel.Point), dFdy(pixel.Point)));
        vec3 v = ToCamera(pixel.Point);
        flat = flat * sign(dot(flat, v));

        vec3 n = normalize(mix(normalize(pixel.Normal), flat, Settings.Flat));
        float diffuse = max(dot(n, ToLightSource()), 0f);
        float highlight = pow(max(dot(n, normalize(ToLightSource() + v)), 0f), 60f);
        vec3 color = mix(new vec3(0.1f, 0.2f, 0.45f), new vec3(0.55f, 0.9f, 1f), n.Y * 0.5f + 0.5f);
        return new vec4(pow(color * (diffuse + 0.15f) + highlight, new vec3(1f / 2.2f)), 1f);
    }
}
```

The ⟦Vertex⟧ method also **deforms** the model: it moves each vertex out or in according to the noise. After that, the normals stored in the model are no longer valid, because they belong to the original shape. With `Flat` at `0` those normals are used, and the light falls as if the surface were still smooth. With `Flat` at `1` they are calculated from the real shape, and the light is correct.

That is the most important use: **if your shader changes the shape, derivatives give you the new normals for free.** Each triangle also gets a single color, the *low poly* style.

![The deformed sphere: with the stored normals and with the calculated normals](../../assets/expert/facetas.jpg)

The line with `sign` corrects the direction: the vertical of the screen does not grow toward the same side on every graphics card, and the normal could come out backwards. Since the face you see always looks at the camera, you only have to flip it when it points the other way.

## See it

1. Choose `FloorGrid` and move `Method` from `0` to `2`. Look at the horizon.
2. Press the play button. With `0`, the distance flickers. With `2`, it is still.
3. Choose `Facets`. In **Model**, choose the **Sphere** shape. Move `Warp` and then `Flat`.

![Changing the method of the grid and moving Flat on the deformed sphere](../../assets/expert/en/see-derivatives.mp4)

## Be careful with this

- **They only exist in ⟦Fragment⟧.** In ⟦Vertex⟧ and in a compute there are no blocks of 2 × 2.
- **Do not calculate them inside an `if`** that changes from one pixel to another. If the neighbor did not enter the `if`, its value does not exist and the result is garbage. Calculate them before and store them in a variable.
- **Jumps fool them.** `fract` jumps from 1 to 0, and there the change looks huge. That is why the code uses `fwidth(floorPoint)` and not `fwidth(fract(floorPoint))`.

## When to use them

| You want | Use |
| --- | --- |
| A clean edge at any size | `d / fwidth(d)` |
| A detail that does not flicker from far away | Compare its size with `fwidth` and move to the average |
| Flat normals, or normals that a model does not have | `cross(dFdx(p), dFdy(p))` |

## Challenges

1. Make every fifth line thicker. Which number do you need to divide?
2. Draw a circle with a ring that is exactly 3 pixels wide, at any size.
3. Mix flat and smooth normals according to the height of the model.

## Explain it yourself

Explain why `smoothstep(0f, fwidth(d), d)` looks good from near and from far, and `smoothstep(0f, 0.01f, d)` does not.
