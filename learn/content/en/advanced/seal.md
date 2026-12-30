---
title: Draw with distances
summary: Build a magic circle without textures, only with distances, angles and repetitions.
order: 17
---

**What you want to achieve:** a magic seal on the floor, sharp at any size and animated.

**What it is for:** it marks the area of an ability, shows where something is going to appear or shows how long until the ability is ready.

## A single idea: the distance to the shape

To draw a line you only need to know **how far the pixel is from that line**. If the distance is almost zero, you paint it. The `Line` function does that for any shape, and it also adds a halo.

So drawing a new shape means finding its distance:

| Shape | Distance |
| --- | --- |
| Circle | `length(p) - radius` |
| Horizontal line | `p.Y` |
| Polygon | `length(p) * cos(angle) - radius` |

## The polygon

A triangle has three equal sides. If you divide the plane into three sectors, each sector contains a single side. **So you only have to solve one side**, and the other two come from repeating it.

1. `atan(p.Y, p.X)` gives the angle of the point.
2. `angle - sector * floor(angle / sector + 0.5f)` gives the angle measured from the center of its sector.
3. With that angle, `length(p) * cos(inside)` is the distance toward the side.

Two triangles, one turned relative to the other, form a star with six points.

## The marks

The marks of the ring are another repetition. The angle becomes a number from `0` to `40`. `floor` says **which mark** you are in and `fract` says **which part** of it. With the number of the mark you ask for a random value, and each one has a different width.

`floor` and `fract` together are the way to repeat something **and** make each repetition different. You will use it again with the particles.

## The shader

Create `Seal.cs`:

```csharp title="Seal.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct SealSettings
{
    public float Height;         // ui: -1.5..0 default -1
    public float Radius;          // ui: 0.5..3 default 1.7
    public float Appear;      // ui: 0..1 default 1
    public vec4 LineColor;      // ui: color default 0.3, 0.6, 1, 1
    public vec4 HaloColor;       // ui: color default 0.5, 0.15, 1, 1
}

// A magic circle on the floor. Draw it on a Rectangle.
public class Seal : Scene
{
    protected const float Turn = 6.2831853f;

    [uniform, layout(0, 1)]
    protected SealSettings Settings;

    // A bright line where the distance is 0, with a halo around it.
    protected static float Line(float distance, float thickness)
    {
        float d = abs(distance);
        return 1f - smoothstep(thickness * 0.3f, thickness, d) + 0.35f * exp(-d * 28f);
    }

    protected static vec2 Rotate(vec2 p, float angle)
    {
        float c = cos(angle);
        float s = sin(angle);
        return new vec2(c * p.X - s * p.Y, s * p.X + c * p.Y);
    }

    // Distance to the edge of a regular polygon with n sides.
    protected static float Polygon(vec2 p, float sides, float radius)
    {
        float sector = Turn / sides;
        float angle = atan(p.Y, p.X);
        float inside = angle - sector * floor(angle / sector + 0.5f);
        return length(p) * cos(inside) - radius;
    }

    // Short marks spread around a ring.
    protected static float Marks(vec2 p, float amount, float radius, float size)
    {
        float angle = atan(p.Y, p.X) / Turn * amount;
        float number = floor(angle);
        float side = abs(fract(angle) - 0.5f);
        float random = fract(sin(number * 12.9898f) * 43758.547f);
        float width = 0.08f + random * 0.3f;
        float inAngle = 1f - smoothstep(width, width + 0.04f, side);
        float inRadius = 1f - smoothstep(size, size + 0.006f, abs(length(p) - radius));
        return inAngle * inRadius;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // The rectangle lies down: its Y becomes the depth.
        vec3 flat = new vec3(vertex.Position.X, 0f, -vertex.Position.Y) * Settings.Radius;
        flat.Y = Settings.Height;
        Pixel pixel = Place(flat, new vec3(0f, 1f, 0f), vertex);
        pixel.Local = vertex.Position;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec2 p = new vec2(pixel.Local.X, pixel.Local.Y);
        float radius = length(p);
        float t = Data.Time;

        float drawing = Line(radius - 0.92f, 0.008f);
        drawing += Line(radius - 0.76f, 0.005f);
        drawing += Line(radius - 0.36f, 0.006f);
        drawing += Line(Polygon(Rotate(p, t * 0.25f), 3f, 0.37f), 0.006f) * step(radius, 0.76f);
        drawing += Line(Polygon(Rotate(p, t * 0.25f + 0.5236f * 2f), 3f, 0.37f), 0.006f) * step(radius, 0.76f);
        drawing += Line(Polygon(Rotate(p, -t * 0.4f), 4f, 0.25f), 0.005f) * step(radius, 0.36f);
        drawing += Marks(Rotate(p, -t * 0.15f), 40f, 0.84f, 0.045f) * 1.1f;
        drawing += Marks(Rotate(p, t * 0.3f), 12f, 0.56f, 0.02f);

        // A wave of light that leaves the center.
        float wave = fract(t * 0.35f);
        float ring = exp(-abs(radius - wave) * 22f) * (1f - wave);

        // The seal appears going around.
        float turn = atan(p.Y, p.X) / Turn + 0.5f;
        float visible = step(turn, Settings.Appear);

        vec3 color = Three(Settings.LineColor) * (drawing * (0.8f + ring * 4f));
        color += Three(Settings.HaloColor) * (exp(-radius * 2.6f) * 0.55f + ring * 0.7f);
        color = color * visible * (1f - smoothstep(0.93f, 1f, radius));
        return new vec4(color, 1f);
    }
}
```

In `Vertex`, the rectangle lies down so it stays on the floor. The original position is saved in `pixel.Local`, and `Fragment` draws with it.

Each `drawing` line adds a shape. `Rotate(p, t * 0.25f)` turns the point before measuring the distance: it is the trick of changing the input again. Some parts turn one way and others the opposite way, at different speeds.

![The seal appearing at three moments](../../assets/advanced/sello.jpg)

## See it

1. Choose `Seal`. In **Model**, choose **Rectangle**. In **Drawing**, set **Blending** to **Add**. Drag the image down with the mouse to see the seal from above.
2. Add `Glow` and `Develop`.
3. Move `Appear` from `0` to `1`.

![Prepare the seal and move Appear from 0 to 1](../../assets/advanced/en/see-seal.mp4)

## In a game

`Appear` is the casting time: from `0` to `1` while the ability is being prepared. The player sees how much is left without looking at any bar. `Radius` must match the real range of the attack.

## Challenges

1. Change the triangles to pentagons.
2. Design a seal of your own on paper, with circles, polygons and marks. Write the distance of each part and then the code.
3. Make a crosshair for a weapon: a circle, a dot at the center and four short lines.
