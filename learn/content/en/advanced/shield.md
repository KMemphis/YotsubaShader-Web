---
title: A shield with impacts
summary: Draw hexagons with distances, paint them on a sphere and make them react to the impact point.
order: 15
---

**What you want to achieve:** a sphere of energy that protects a character and shows where it took an impact.

**What it is for:** the player sees that they are protected, sees where the attacks come from and notices when the shield is about to fall.

## Divide the idea

| Part | Depends on | Function |
| --- | --- | --- |
| Bright rim | Whether the surface is sideways | `pow(1f - nv, 3f)` |
| Mesh of hexagons | The distance to the edge of the hexagon | `smoothstep` |
| Impact | The distance to the hit point | `exp(-abs(d))` |
| Colors that change | The angle and the thickness of a film | `cos` |

You already know how to do the first one and the third one. Two are left.

## The mesh of hexagons

**What do I need?** The distance from each point to the edge of the nearest hexagon. If that distance is almost zero, the point is on a line.

**And for that?** To know which is the center of the nearest hexagon. In a mesh of hexagons the centers are in rows, and every second row is shifted. Those are **two rectangular grids**: a normal one and another moved by half a step.

So:

1. Find the nearest center in the first grid. The result is `a`, the arrow from that center to the point.
2. Do the same in the second one. The result is `b`.
3. Keep the shorter one.

`floor(x + 0.5f)` rounds to the nearest whole number, and that is why it finds the closest center. To compare lengths we use `dot(a, a)`, which is the length multiplied by itself. It is faster than `length` and works just as well to compare.

The last calculation measures the distance to the edge. A hexagon has sides in three directions, and `abs` lets us check only two.

## Put the mesh on a sphere

Hexagons are flat and the sphere is not. If you use the UVs, they get squashed near the poles.

**What do I do?** The mesh is drawn from three sides: from the front, from above and from one side. At each point, the view that faces the surface counts more. The weights come from the position itself: on a sphere, the point and the normal have the same direction. Raising to `8` means that a single view almost always wins.

This technique is called **triplanar projection**. It also works to put rock or soil textures on models without UVs.

## The colors of the film

A soap bubble is transparent and has colors. This happens because light bounces on the outer face and also on the inner one. The two bounces join, and depending on the thickness, some colors are reinforced and others are cancelled.

The formula calculates how much further the second bounce travels. It divides that by the size of the wave of each color: `650` for red, `532` for green and `450` for blue. `cos` says whether they are reinforced or cancelled. Because each color has its own wave, each one gives a different result.

You do not need to know physics to use it. Remember this: **`cos` with a different number in each channel produces colors that change.**

## The shader

Create `Shield.cs`:

```csharp title="Shield.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct ShieldSettings
{
    public vec4 ImpactPoint;    // ui: -1..1 default 0.5, 0.4, 0.75, 0
    public float Impact;        // ui: 0..1 default 0.3
    public float Active;         // ui: 0..1 default 1
    public float Radius;          // ui: 0.5..2 default 1.25
    public float Cells;         // ui: 2..20 default 7
    public float Thickness;         // ui: 100..900 default 420
    public vec4 ShieldColor;     // ui: color default 0.15, 0.5, 1, 1
}

// Draw it on a Sphere, after the model and with Blending set to Add.
public class Shield : Scene
{
    protected const float Pi = 3.14159265f;

    [uniform, layout(0, 1)]
    protected ShieldSettings Settings;

    // How much light of each color the film reinforces. The thickness is in nanometers.
    protected static vec3 Interference(float cosine, float thickness)
    {
        float index = 1.33f;
        float sine2 = (1f - cosine * cosine) / (index * index);
        float cosineInside = sqrt(1f - sine2);
        float pathLength = 2f * index * thickness * cosineInside;

        vec3 waves = new vec3(650f, 532f, 450f);
        vec3 phase = new vec3(2f * Pi * pathLength) / waves + Pi;
        return cos(phase) * 0.5f + 0.5f;
    }

    // Distance to the edge of the nearest hexagon: 0 at the edge and 0.5 at the center.
    protected static float Hexagon(vec2 p)
    {
        vec2 stride = new vec2(1f, 1.7320508f);
        vec2 a = p - stride * floor(p / stride + 0.5f);
        vec2 q = p - stride * 0.5f;
        vec2 b = q - stride * floor(q / stride + 0.5f);
        vec2 near = mix(a, b, step(dot(b, b), dot(a, a)));

        vec2 side = abs(near);
        float distance = max(side.X, side.X * 0.5f + side.Y * 0.8660254f);
        return 0.5f - distance;
    }

    // Reads the hexagons from three sides and mixes them by the normal.
    protected static float Mesh(vec3 p, float cells)
    {
        vec3 weight = pow(abs(p), new vec3(8f));
        weight = weight / (weight.X + weight.Y + weight.Z);
        float x = 1f - smoothstep(0f, 0.06f, Hexagon(new vec2(p.Y, p.Z) * cells));
        float y = 1f - smoothstep(0f, 0.06f, Hexagon(new vec2(p.Z, p.X) * cells));
        float z = 1f - smoothstep(0f, 0.06f, Hexagon(new vec2(p.X, p.Y) * cells));
        return x * weight.X + y * weight.Y + z * weight.Z;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        vec3 direction = normalize(vertex.Position);
        Pixel pixel = Place(direction * Settings.Radius, direction, vertex);
        pixel.Local = direction;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 p = normalize(pixel.Local);
        float nv = abs(dot(normalize(pixel.Normal), ToCamera(pixel.Point)));
        float rim = pow(1f - nv, 3f);

        // The impact: a ring that moves away from the hit point and fades out.
        float remaining = (1f - Settings.Impact) * (1f - Settings.Impact);
        float distance = acos(clamp(dot(p, normalize(Three(Settings.ImpactPoint))), -1f, 1f));
        float ring = exp(-abs(distance - Settings.Impact * 2.5f) * 9f) * remaining;
        float zone = exp(-distance * 3.5f) * remaining;

        float mesh = Mesh(p, Settings.Cells);
        float thickness = Settings.Thickness + (Noise.Layers(p * 2f + Data.Time * 0.1f, 3) - 0.5f) * 300f;
        vec3 film = Interference(nv, thickness);

        vec3 color = Three(Settings.ShieldColor);
        vec3 light = color * (rim * 0.9f + mesh * (0.12f + rim * 0.8f));
        light += film * (rim * 0.3f + 0.015f);
        light += color * (mesh * (zone * 4f + ring * 7f) + ring * 0.8f);
        light += new vec3(1f) * (ring * mesh * 3f);

        // When it turns on, the shield grows from below.
        float height = p.Y * 0.5f + 0.5f + (Noise.Smooth(p * 8f) - 0.5f) * 0.15f;
        float limit = Settings.Active * 1.3f - 0.15f;
        float visible = step(height, limit);
        float brim = exp(-abs(height - limit) * 45f) * step(Settings.Active, 0.999f);
        light = light * visible + color * (brim * 5f);
        return new vec4(light, 1f);
    }
}
```

`Vertex` does not use the original shape: it calculates the direction from the center and multiplies it by `Radius`. This way any model becomes a sphere.

The distance to the impact uses `acos(dot(...))`. It gives the angle between two directions, which on a sphere is the distance measured **along the surface**.

The ring line makes the impact show on the mesh and not as a spot: `mesh * (zone * 4f + ring * 7f)`. It is the same idea as the veins with the pulse.

![The shield at rest, at the moment of the impact and with the wave advancing](../../assets/advanced/escudo.jpg)

## See it

1. Choose `Realistic` with the dragon and `ForScreen` at `0`.
2. Add `Shield`. In **Model**, choose **Sphere**. In **Drawing**, set **Blending** to **Add** and uncheck **Depth test**.
3. Add `Glow` and `Develop`, and move `Impact` from `0` to `1`.

![Add the shield to the dragon and move Impact from 0 to 1](../../assets/advanced/en/see-shield.mp4)

## In a game

- `ImpactPoint`: the direction from the center of the shield to the hit.
- `Impact`: from `0` to `1` after each hit.
- `Active`: from `0` to `1` when the shield turns on, and back to `0` when it turns off.
- `ShieldColor`: from blue to red depending on the resistance that is left.

## Challenges

1. Make some hexagons look broken. Hint: you need a different number per hexagon, and its center is `p - near`.
2. Change the hexagons to squares. How many grids do you need now?
3. Support two impacts at the same time. Which part of the code would you turn into a function?
