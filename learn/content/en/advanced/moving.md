---
title: Move the surface
summary: Change the position of the vertices so a model reacts to a hit, and correct the light after moving it.
order: 11
---

**What you want to achieve:** an enemy that reacts when it is hit. The surface shakes in waves from the hit point and a ring of light moves away.

**What it is for:** the player needs to know that the attack landed. This effect says it without text.

## The five questions

1. What do I want to see? Waves that leave a point and fade out.
2. What do they depend on? On the distance to the hit and on the time that has passed.
3. What data gives them? `length(p - HitPoint)` and a value `Progress` that the game sends.
4. Which function? "Waves" is `sin`. "Fade out" is a multiplication by something that goes down: `exp` with distance, and `1 - Progress` with time.
5. What do I do with the number? Move the vertex along its normal.

## Move a vertex

```csharp
vec3 moved = p + n * height;
```

`n` is the direction and `height` is the amount. With a positive number the surface goes out, and with a negative one it goes in.

The height is a multiplication of three parts that you already know:

```csharp
float phase = distance * Settings.Frequency - Settings.Progress * 25f;
float strength = Settings.Height * Remaining() * exp(-distance * 1.5f);
float height = strength * sin(phase);
```

Subtracting `Progress` inside `sin` makes the waves **move away** from the hit. If you added it, they would go toward it.

## The problem of the normal

If you only move the vertices, the light does not change. The shader keeps using the old normal, from when the surface was smooth, and the waves can hardly be seen.

**What do I need?** The normal of the new surface. **And for that?** To know how much it tilts, that is, its **slope**: how much the height changes when you move a little.

The slope is calculated with the derivative of the function. You only need two rules:

- The slope of `sin(x * k)` is `k * cos(x * k)`. Where the wave is highest, the slope is zero: the surface is flat there.
- The slope of `exp(-x * k)` is `-k * exp(-x * k)`.

Our height multiplies both, so its slope has two parts that are added. It is the `slope` line of the code.

Then that slope becomes an arrow, `gradient`, that points to where the surface goes up. The part that goes in the direction of the normal is removed, and the rest is subtracted from the original normal. The more the surface goes up toward one side, the more the normal tilts to the other.

## The shader

Create `Hit.cs`:

```csharp title="Hit.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct HitSettings
{
    public vec4 HitPoint;      // ui: -1..1 default 0, 0.3, 0.5, 0
    public float Progress;         // ui: 0..1 default 0.25
    public float Height;         // ui: 0..0.3 default 0.08
    public float Frequency;     // ui: 1..40 default 16
    public vec4 HitColor;      // ui: color default 1, 0.25, 0.1, 1
}

// The model takes a hit: its surface moves in waves and shines for a moment.
public class Hit : Material
{
    [uniform, layout(0, 1)]
    protected HitSettings Settings;

    // How much of the hit is left: 1 at the start and 0 at the end.
    protected float Remaining()
    {
        float remaining = 1f - Settings.Progress;
        return remaining * remaining;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        vec3 p = vertex.Position;
        vec3 n = vertex.Normal;

        vec3 fromHit = p - Three(Settings.HitPoint);
        float distance = max(length(fromHit), 0.001f);

        // A wave that leaves the hit point and loses strength with distance.
        float phase = distance * Settings.Frequency - Settings.Progress * 25f;
        float strength = Settings.Height * Remaining() * exp(-distance * 1.5f);
        float height = strength * sin(phase);

        // The slope of the wave corrects the normal.
        float slope = strength * (Settings.Frequency * cos(phase) - 1.5f * sin(phase));
        vec3 gradient = fromHit / distance * slope;
        vec3 onSurface = gradient - n * dot(gradient, n);

        vec3 moved = p + n * height;
        vec3 normal = normalize(n - onSurface);
        Pixel pixel = Place(moved, normal, vertex);
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = ReadNormal(pixel, 1f);
        vec3 light = Illuminate(pixel, n);

        // A ring of light that moves away from the hit point.
        float distance = length(pixel.Local - Three(Settings.HitPoint));
        float ring = exp(-abs(distance - Settings.Progress * 2.2f) * 9f);
        float rim = pow(1f - Saturate(dot(n, ToCamera(pixel.Point))), 2f);

        vec3 color = Three(Settings.HitColor);
        light += color * ((ring * 2.4f + rim * 0.8f) * Remaining());
        light += new vec3(1f) * (ring * ring * 0.8f * Remaining());
        return new vec4(light, 1f);
    }
}
```

In `Vertex`, after `Place`, there is `pixel.Local = p`. This way `Fragment` receives the position **before it moved**, and the ring does not shake with the surface.

## See it in the Shader Viewer

1. Choose `Hit` in the list and set the dragon in **Shape**.
2. Add `Glow` and `Develop` with **+**.
3. Press `Hit` in the **Passes** row to see its values again.
4. In **Uniforms**, take `Progress` from `0` to `1`. Do it again with a bigger `Height`.

![Hit on the dragon: Progress goes from 0 to 1](../../assets/advanced/en/see-hit.mp4)

![The dragon an instant after the hit, with the ring advancing and at the end](../../assets/advanced/golpe.jpg)

The ring is a line of light, `exp(-abs(d))`, where `d` is the distance minus a radius that grows.

## In a game

When an attack lands:

1. Save the hit point, measured from the model, in `HitPoint`.
2. Take `Progress` from `0` to `1` in about `0.4` seconds.
3. When it reaches `1`, the effect is zero and the model looks normal.

## Challenges

1. Make a flag: the height depends on `p.X` and on time, and it is zero on the side of the pole. Hint: multiply by the distance to the pole.
2. Make an object breathe: `sin(Data.Time)` without any distance.
3. Make a hit that sinks the surface instead of making it swing. Which function do you remove?
